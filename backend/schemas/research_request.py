from pydantic import BaseModel
from typing import Optional, List

class ResearchRequest(BaseModel):
    query: str
    max_papers: int = 15
    categories: List[str] = []
    year_from: Optional[int] = None
    year_to: Optional[int] = None
    thread_id: Optional[str] = None
