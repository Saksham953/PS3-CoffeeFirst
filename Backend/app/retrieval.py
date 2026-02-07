from typing import List, Dict
import numpy as np
import re
from sklearn.metrics.pairwise import cosine_similarity

try:
    from sentence_transformers import SentenceTransformer
    _TRANSFORMERS_AVAILABLE = True
except ImportError:
    _TRANSFORMERS_AVAILABLE = False

try:
    import nltk
    from nltk.stem import WordNetLemmatizer
    from nltk.tokenize import word_tokenize
    # Mandatory data for advanced tokenization and lemmatization
    for resource in ['punkt', 'punkt_tab', 'wordnet', 'omw-1.4', 'stopwords']:
        try:
            nltk.download(resource, quiet=True)
        except Exception:
            pass
    _NLTK_AVAILABLE = True
except ImportError:
    _NLTK_AVAILABLE = False

class SimpleRetriever:
    def __init__(self, documents: List[Dict], chunk_size: int = 400, chunk_overlap: int = 50):
        self.documents = documents
        # Adjusted chunking for ~200-500 tokens (mapped to character count)
        self.chunk_size = chunk_size * 5 # Approx char count
        self.chunk_overlap = chunk_overlap * 5
        self.chunks = self._chunk_documents(documents)
        self.chunk_texts = [c['text'] for c in self.chunks]
        
        self.lemmatizer = WordNetLemmatizer() if _NLTK_AVAILABLE else None
        
        if _TRANSFORMERS_AVAILABLE and self.chunk_texts:
            print("Initializing Semantic Embeddings (all-MiniLM-L6-v2)...")
            self.model = SentenceTransformer('all-MiniLM-L6-v2')
            self.doc_vectors = self.model.encode(self.chunk_texts, show_progress_bar=False)
        else:
            from sklearn.feature_extraction.text import TfidfVectorizer
            self.model = TfidfVectorizer()
            if self.chunk_texts:
                self.doc_vectors = self.model.fit_transform(self.chunk_texts)
            else:
                self.doc_vectors = None

    def _preprocess(self, text: str):
        """Advanced Preprocessing: Normalization and Lemmatization."""
        text = text.lower()
        if self.lemmatizer:
            words = word_tokenize(text)
            return " ".join([self.lemmatizer.lemmatize(w) for w in words if len(w) > 2])
        return text

    def _chunk_documents(self, documents):
        chunks = []
        for doc in documents:
            filename = doc['filename']
            pages = doc['pages']
            
            for page_obj in pages:
                page_text = page_obj['text'].strip()
                page_num = page_obj['page']
                
                # Cleanup noise before chunking
                page_text = re.sub(r'Page \d+ of \d+|[^\x00-\x7F]+', ' ', page_text)
                
                # Split by actual sentence boundaries or logical breaks
                # Avoid splitting mid-sentence by using a lookbehind
                sections = re.split(r'(?<=[.!?])\s+|\n\n', page_text)
                
                current_chunk = ""
                for section in sections:
                    section = section.strip()
                    if not section: continue
                    
                    if len(current_chunk) + len(section) < self.chunk_size:
                        current_chunk += section + " "
                    else:
                        if len(current_chunk) > 100:
                            chunks.append({"text": current_chunk.strip(), "filename": filename, "page": page_num})
                        current_chunk = section + " "
                            
                if len(current_chunk) > 50:
                    chunks.append({"text": current_chunk.strip(), "filename": filename, "page": page_num})
                            
        return chunks

    def retrieve(self, query: str, top_k: int = 10):
        """
        PRECISION-FOCUSED RETRIEVAL:
        Prioritizes chunks that directly match the query with high semantic similarity.
        """
        if self.doc_vectors is None or not query.strip():
            return []
            
        # --- Step 1: Core Semantic Matching ---
        if _TRANSFORMERS_AVAILABLE:
            query_vec = self.model.encode([query.lower()], show_progress_bar=False)
            semantic_scores = cosine_similarity(query_vec, self.doc_vectors)[0]
        else:
            query_vec = self.model.transform([query.lower()])
            semantic_scores = cosine_similarity(query_vec, self.doc_vectors)[0]
        
        # --- Step 2: Query Term Matching ---
        proc_query = self._preprocess(query)
        query_terms = [t for t in proc_query.split() if len(t) > 2]
        
        # Extract key phrases (2-3 word combinations) from query
        query_words = query.lower().split()
        query_phrases = []
        for i in range(len(query_words) - 1):
            phrase = f"{query_words[i]} {query_words[i+1]}"
            if len(phrase) > 6:  # Meaningful phrases only
                query_phrases.append(phrase)
        
        final_scores = []
        for i, chunk_text in enumerate(self.chunk_texts):
            chunk_lower = chunk_text.lower()
            
            # A. Semantic Score (PRIMARY - 70%)
            base_score = semantic_scores[i]
            
            # B. Exact Phrase Matching (HIGH PRIORITY - 20%)
            phrase_bonus = 0
            for phrase in query_phrases:
                if phrase in chunk_lower:
                    phrase_bonus += 0.3  # Strong boost for phrase matches
            phrase_bonus = min(phrase_bonus, 0.6)  # Cap at 0.6
            
            # C. Keyword Density (10%)
            keyword_matches = sum(1 for term in query_terms if term in chunk_lower)
            keyword_density = (keyword_matches / max(1, len(query_terms))) * 0.1
            
            # D. Quality Filter - penalize very short or fragmented chunks
            quality_penalty = 0
            if len(chunk_text) < 100:
                quality_penalty = -0.2
            elif not chunk_text.strip().endswith(('.', '!', '?', ':')):
                quality_penalty = -0.1
            
            # Final Score: Semantic (70%) + Phrases (20%) + Keywords (10%)
            combined = (base_score * 0.7) + phrase_bonus + keyword_density + quality_penalty
            final_scores.append(combined)

        # Filter out very low scores (below 0.15 threshold)
        top_indices = np.argsort(final_scores)[::-1]
        results = []
        for idx in top_indices:
            if final_scores[idx] < 0.15:  # Minimum quality threshold
                continue
            results.append({
                "chunk": self.chunk_texts[idx],
                "score": float(final_scores[idx]),
                "semantic_score": float(semantic_scores[idx]),
                "filename": self.chunks[idx]['filename'],
                "page": self.chunks[idx].get('page', 1),
                "chunk_id": int(idx)
            })
            if len(results) >= top_k:
                break
        
        return results

    def get_missed_relevant_chunks(self, query: str, retrieved_ids: List[int], threshold: float = 0.3, limit: int = 5):
        """Detect what RAG left behind by scanning all non-retrieved chunks."""
        if self.doc_vectors is None or not query.strip():
            return []
        
        if _TRANSFORMERS_AVAILABLE:
            query_vec = self.model.encode([query], show_progress_bar=False)
        else:
            query_vec = self.model.transform([query])
            
        scores = cosine_similarity(query_vec, self.doc_vectors)[0]
        
        missed = []
        for idx, score in enumerate(scores):
            if idx not in retrieved_ids and score >= threshold:
                missed.append({
                    "chunk": self.chunk_texts[idx],
                    "score": float(score),
                    "filename": self.chunks[idx]['filename'],
                    "page": self.chunks[idx].get('page', 1),
                    "chunk_id": int(idx)
                })
        
        missed.sort(key=lambda x: x['score'], reverse=True)
        return missed[:limit]

    def get_all_chunks(self):
        return self.chunks
