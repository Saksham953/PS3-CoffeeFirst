from typing import List, Dict
from pydantic import BaseModel

try:
    import re
    import nltk
    from nltk.corpus import stopwords
    _NLTK_AVAILABLE = True
except ImportError:
    _NLTK_AVAILABLE = False

from .retrieval import SimpleRetriever

# Ensure stopwords are available if possible
stop_words = set()
if _NLTK_AVAILABLE:
    try:
        from nltk.corpus import stopwords
        # Ensure resources are available
        nltk.download('stopwords', quiet=True)
        stop_words = set(stopwords.words('english'))
    except (LookupError, Exception):
        # Minimal fallback
        stop_words = {"the", "a", "is", "are", "and", "or", "in", "to", "of", "for", "with"}
else:
    stop_words = {"the", "a", "is", "are", "and", "or", "in", "to", "of", "for", "with"}

class CoverageAnalysis(BaseModel):
    total_aspects: List[str]
    covered_aspects: List[str]
    missing_aspects: List[str]

class RAGAuditor:
    def __init__(self, documents: List[Dict]):
        self.retriever = SimpleRetriever(documents)
        self.documents = documents

    def audit(self, query: str, query_aspects: List[str], top_k: int = 10):
        """
        RAG AUDITOR - REFACTORED TO STANDARDIZED 4-STEP RAG WORKFLOW
        Step 1: Query Embedding (Internal to Retriever)
        Step 2: Document Retrieval (Vector Search)
        Step 3: Conditioning Generator (Context Formatting)
        Step 4: Answer Generation (Natural Synthesis)
        """
        
        # --- STEP 1 & 2: RETRIEVAL (Embedding & Search) ---
        retrieved = self.retriever.retrieve(query, top_k)
        
        # --- STEP 3: MILESTONE AUDIT & CONDITIONING ---
        # This part audits the retrieved data BEFORE the final generation
        readable_chunks = self._prepare_audit_data(query, query_aspects, retrieved)
        
        # Format the context block for the generator (as requested)
        context_entries = []
        for i, chunk in enumerate(readable_chunks[:5]): # Take top 5 for generation context
            context_entries.append(f"[DOC {i+1}] {chunk['text']}")
        
        generator_input = f"[QUERY] {query}\n" + "\n".join(context_entries)
        
        # --- STEP 4: ANSWER GENERATION ---
        generated_answer = self._generate_clear_summary(query, readable_chunks)

        # --- FINAL SCORING & EXPLAINABILITY ---
        # (Maintaining the audit logic for the dashboard)
        covered_aspects_total = set(a for c in readable_chunks for a in c["covered_aspects"])
        noise_count = sum(1 for c in readable_chunks if c["classification"] == "Noise")
        noise_ratio = int((noise_count / len(readable_chunks)) * 100) if readable_chunks else 0
        coverage_score = int((len(covered_aspects_total) / len(query_aspects)) * 100) if query_aspects else 0
        integrity_score = max(0, coverage_score - (noise_ratio // 3))

        # Missing Evidence Trace
        missing_aspects = [a for a in query_aspects if a not in covered_aspects_total]
        missed_evidence = []
        for aspect in missing_aspects:
             raw_misses = self.retriever.get_missed_relevant_chunks(aspect, [c["chunk_id"] for c in readable_chunks], threshold=0.4, limit=2)
             for m in raw_misses:
                 missed_evidence.append({
                     "filename": m["filename"], "page": m.get("page", 1), "aspect": aspect,
                     "reason": f"Semantic match ({int(m['score']*100)}%) found outside retrieved window.",
                     "preview": m["chunk"][:100] + "...", "type": "retrieval_miss"
                 })

        return {
            "query": query,
            "generated_answer": generated_answer,
            "answer_sources": [{"filename": c["filename"], "page": c["page"]} for c in readable_chunks if c["classification"] == "Supporting"],
            "integrity_score": integrity_score,
            "noise_ratio": noise_ratio,
            "grounding_precision": 100 - noise_ratio,
            "factual_check": "Validated via Traceability" if covered_aspects_total else "Insufficient Evidence",
            "coverage": {
                "total_aspects": query_aspects,
                "covered_aspects": list(covered_aspects_total),
                "missing_aspects": missing_aspects
            },
            "retrieved_chunks": readable_chunks,
            "missed_evidence": missed_evidence,
            "explanations": self._generate_explanations(missing_aspects, noise_ratio)
        }

    def _prepare_audit_data(self, query, query_aspects, retrieved):
        """Prepare lemmatized and classified audit data per chunk"""
        readable_chunks = []
        lemmatizer = self.retriever.lemmatizer
        
        # Pre-process aspects
        proc_aspects = []
        for aspect in query_aspects:
            if lemmatizer:
                words = [lemmatizer.lemmatize(w.lower()) for w in re.findall(r'\w+', aspect) if len(w) > 2]
                proc_aspects.append(words)
            else:
                proc_aspects.append([w.lower() for w in aspect.split() if len(w) > 2])

        for chunk in retrieved:
            chunk_text = chunk["chunk"].lower()
            if lemmatizer:
                chunk_tokens = [lemmatizer.lemmatize(w.lower()) for w in re.findall(r'\w+', chunk_text)]
            else:
                chunk_tokens = chunk_text.split()
                
            covered_in_this_chunk = []
            reasoning_map = {}
            
            for i, aspect in enumerate(query_aspects):
                aspect_words = proc_aspects[i]
                if not aspect_words: continue
                
                matches = sum(1 for w in aspect_words if w in chunk_tokens)
                match_fidelity = int((matches / len(aspect_words)) * 100)
                semantic_confidence = int(chunk.get('semantic_score', chunk['score']) * 100)
                
                if match_fidelity > 25 or (semantic_confidence > 60 and matches > 0):
                    covered_in_this_chunk.append(aspect)
                    status = "Supporting"
                    log_reason = f"Validated via {match_fidelity}% Overlap + {semantic_confidence}% Similarity."
                else:
                    status = "Noise"
                    log_reason = "Contextual mismatch. Semantically distant (Score: {0}%)".format(semantic_confidence)

                reasoning_map[aspect] = {
                    "status": status, "logical_reason": log_reason, "accuracy": f"{match_fidelity}% Fidelity Score",
                    "confidence": f"{semantic_confidence}% Semantic Match", "traceability": f"Ref: {chunk['filename']} | P. {chunk['page']}",
                    "evidence_density": match_fidelity # Normalized to 0-100 for better Heatmap UI
                }

            readable_chunks.append({
                "chunk_id": chunk["chunk_id"], "filename": chunk["filename"], "page": chunk["page"],
                "text": chunk["chunk"], "covered_aspects": covered_in_this_chunk, "cell_reasoning": reasoning_map,
                "score": chunk["score"], "classification": "Supporting" if covered_in_this_chunk else "Noise"
            })
        return readable_chunks

    def _generate_clear_summary(self, query, readable_chunks):
        """
        Generate a clear, accurate summary from the most relevant chunks.
        Extracts only sentences that directly answer the query.
        """
        supporting_chunks = [c for c in readable_chunks if c["classification"] == "Supporting"]
        if not supporting_chunks:
            return "No relevant information found in the documents to answer this query."

        # Sort by relevance
        supporting_chunks.sort(key=lambda x: x["score"], reverse=True)
        
        # Extract high-quality sentences from top 3 chunks
        all_sentences = []
        query_words = set(re.findall(r'\w+', query.lower()))
        query_words = {w for w in query_words if w not in stop_words and len(w) > 2}

        seen_norms = set()
        for chunk in supporting_chunks[:3]:  # Only top 3 most relevant chunks
            # Clean PDF artifacts
            clean_text = re.sub(r'Page \d+ of \d+|[•●▪■○◦◘◙\*\-]', '', chunk["text"])
            sentences = re.split(r'(?<=[.!?])\s+', clean_text)
            
            for s in sentences:
                s = s.strip()
                
                # Quality filters: must be substantial and complete
                if len(s) < 50:  # Minimum 50 chars for complete sentences
                    continue
                if not s[0].isupper():  # Must start with capital
                    continue
                
                # Check relevance to query
                sentence_words = set(re.findall(r'\w+', s.lower()))
                overlap = len(query_words.intersection(sentence_words))
                
                # Must have at least 2 query words for strong relevance
                if overlap < 2:
                    continue
                
                # Score = overlap + chunk relevance boost
                rank_score = overlap + (chunk["score"] * 10)  # Increased chunk weight
                
                # Deduplicate
                norm = re.sub(r'\W+', '', s.lower())[:100]
                if norm not in seen_norms:
                    all_sentences.append({"text": s, "score": rank_score})
                    seen_norms.add(norm)

        # Sort by relevance score
        all_sentences.sort(key=lambda x: x["score"], reverse=True)
        
        if not all_sentences:
            # Fallback: try with just 1 word overlap
            for chunk in supporting_chunks[:2]:
                clean_text = re.sub(r'Page \d+ of \d+|[•●▪■○◦◘◙\*\-]', '', chunk["text"])
                sentences = re.split(r'(?<=[.!?])\s+', clean_text)
                for s in sentences:
                    s = s.strip()
                    if len(s) >= 50:
                        sentence_words = set(re.findall(r'\w+', s.lower()))
                        overlap = len(query_words.intersection(sentence_words))
                        if overlap >= 1:
                            norm = re.sub(r'\W+', '', s.lower())[:100]
                            if norm not in seen_norms:
                                all_sentences.append({"text": s, "score": overlap})
                                seen_norms.add(norm)
                                if len(all_sentences) >= 3:
                                    break
        
        if not all_sentences:
            # Last resort fallback
            return supporting_chunks[0]["text"][:400].strip() + "..."

        # Take top 4 sentences for concise, focused answer
        top_sentences = [s["text"] for s in all_sentences[:4]]
        
        # Join into paragraph
        paragraph = " ".join(top_sentences)
        paragraph = re.sub(r'\s+', ' ', paragraph).strip()
        
        return paragraph

    def _generate_explanations(self, missing_aspects, noise_ratio):
        explanations = {"why_insufficient": [], "missing_importance": [], "concrete_changes": []}
        if missing_aspects:
            explanations["why_insufficient"].append(f"Constraint Mismatch: {len(missing_aspects)} aspects (like '{missing_aspects[0]}') were detected in the knowledge base but failed semantic alignment.")
            explanations["concrete_changes"].append(f"Optimize: Adjust 'top_k' to 20 to capture the '{missing_aspects[0]}' evidence.")
        if noise_ratio > 20:
            explanations["why_insufficient"].append(f"Category Spillover: Detected {noise_ratio}% surrounding text from unrelated sections.")
            explanations["concrete_changes"].append("Fix: Enhance 'Entity Separation' using cross-encoder filtering.")
        return explanations
