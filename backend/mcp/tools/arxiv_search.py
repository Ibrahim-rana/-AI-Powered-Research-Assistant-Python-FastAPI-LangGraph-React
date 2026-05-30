import arxiv
import asyncio

async def search_arxiv(query: str, max_results: int = 10, category: str = "") -> list[dict]:
    """Search ArXiv for papers. Returns list of paper metadata dicts."""
    client = arxiv.Client(page_size=max_results, delay_seconds=0.3, num_retries=3)
    
    query_str = query
    if category:
        query_str = f"({query}) AND cat:{category}"
        
    search = arxiv.Search(
        query=query_str,
        max_results=max_results,
        sort_by=arxiv.SortCriterion.Relevance
    )
    
    loop = asyncio.get_event_loop()
    results = []
    max_attempts = 4
    for attempt in range(max_attempts):
        try:
            results = await loop.run_in_executor(None, lambda: list(client.results(search)))
            break
        except Exception as e:
            error_str = str(e)
            if "429" in error_str or "Too Many Requests" in error_str or "HTTP Error" in error_str:
                wait_time = 5 * (2 ** attempt)
                await asyncio.sleep(wait_time)
            else:
                break
    
    papers = []
    for paper in results:
        papers.append({
            "id": paper.entry_id.split("/")[-1],
            "title": paper.title,
            "authors": [author.name for author in paper.authors],
            "abstract": paper.summary,
            "published": paper.published.isoformat(),
            "pdf_url": paper.pdf_url,
            "categories": paper.categories,
            "primary_category": paper.primary_category
        })
    return papers
