import httpx
from backend.rag.chunker import chunk_text

async def fetch_and_chunk_pdf(pdf_url: str, chunk_size: int = 400) -> list[str]:
    """Download a PDF from ArXiv and return text chunks. (Simulated extraction for this scope)"""
    # Note: Proper PDF extraction (e.g. PyMuPDF) is heavy. 
    # For this exercise, we simulate it by returning dummy text or just failing gracefully if not implemented.
    # We will simulate fetching by just acknowledging the URL.
    return [f"Extracted content from {pdf_url} - Chunk 1", f"Extracted content from {pdf_url} - Chunk 2"]
