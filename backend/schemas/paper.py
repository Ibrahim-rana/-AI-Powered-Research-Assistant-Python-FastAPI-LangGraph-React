from pydantic import BaseModel
from typing import List

class Paper(BaseModel):
    id: str
    title: str
    authors: List[str]
    abstract: str
    published: str
    pdf_url: str
    categories: List[str]
    primary_category: str

class Chunk(BaseModel):
    id: str
    paper_id: str
    text: str
    metadata: dict

class StreamEvent(BaseModel):
    type: str
    message: str = ""
    thread_id: str
    papers: List[Paper] = []
    trend_data: dict = {}
    content: str = ""
