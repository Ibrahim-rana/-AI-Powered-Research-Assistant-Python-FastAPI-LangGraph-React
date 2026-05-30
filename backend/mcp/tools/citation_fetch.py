import httpx
import urllib.parse
from backend.config import settings

async def get_citations(paper_title: str) -> dict:
    """Fetch citation count and metadata from Semantic Scholar API."""
    async with httpx.AsyncClient() as client:
        title_encoded = urllib.parse.quote(paper_title)
        url = f"{settings.semantic_scholar_base_url}/paper/search?query={title_encoded}&fields=title,citationCount,year&limit=1"
        try:
            resp = await client.get(url, timeout=5.0)
            if resp.status_code == 200:
                data = resp.json()
                if data.get("data") and len(data["data"]) > 0:
                    return data["data"][0]
        except Exception:
            pass
    return {"title": paper_title, "citationCount": 0, "year": None}
