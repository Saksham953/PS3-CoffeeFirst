from pydantic import BaseModel
from typing import List

class ChunkModel(BaseModel):
    chunk_id: int
    text: str
    similarity: float
    supporting_aspects: List[str]

class CoverageAnalysis(BaseModel):
    total_aspects: int
    covered_aspects: List[str]
    missing_aspects: List[str]

class AuditResponse(BaseModel):
    query: str
    retrieved_chunks: List[ChunkModel]
    coverage_analysis: CoverageAnalysis
    missing_evidence: List[str]
    improvement_suggestions: List[str]
    retrieval_integrity_score: float
