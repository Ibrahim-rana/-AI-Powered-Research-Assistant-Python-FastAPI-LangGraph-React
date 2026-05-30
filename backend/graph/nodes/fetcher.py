import arxiv
import asyncio
from backend.graph.state import ResearchState

async def fetcher_node(state: ResearchState) -> dict:
    sub_queries = state.get("sub_queries", [])
    max_papers = state.get("max_papers", 15)
    categories = state.get("categories", [])
    
    fetched_papers_dict = {}
    
    client = arxiv.Client(
        page_size=max_papers,
        delay_seconds=3.0,
        num_retries=5
    )
    
    for idx, sub_query in enumerate(sub_queries):
        if idx > 0:
            await asyncio.sleep(3) # Respect ArXiv rate limits between queries
            
        query_str = sub_query
        if categories:
            cat_str = " OR ".join([f"cat:{c}" for c in categories])
            query_str = f"({query_str}) AND ({cat_str})"
            
        search = arxiv.Search(
            query=query_str,
            max_results=max_papers,
            sort_by=arxiv.SortCriterion.Relevance
        )
        
        # arxiv library is synchronous, we run it in a thread or just call it since we don't have many
        # For simplicity and given asyncio loop, run in executor
        loop = asyncio.get_event_loop()
        results = []
        max_attempts = 4
        for attempt in range(max_attempts):
            try:
                results = await loop.run_in_executor(None, lambda: list(client.results(search)))
                break
            except Exception as e:
                import logging
                error_str = str(e)
                if "429" in error_str or "Too Many Requests" in error_str or "HTTP Error" in error_str:
                    wait_time = 5 * (2 ** attempt)
                    logging.getLogger(__name__).warning(f"ArXiv API rate limit or HTTP error. Retrying in {wait_time}s... (Attempt {attempt + 1}/{max_attempts}) Error: {e}")
                    await asyncio.sleep(wait_time)
                else:
                    logging.getLogger(__name__).warning(f"ArXiv search failed for query '{query_str}': {e}")
                    break
        
        for paper in results:
            if paper.entry_id not in fetched_papers_dict:
                
                # Apply year filter manually since arxiv library doesn't easily support native range
                year = paper.published.year
                if state.get("year_from") and year < state.get("year_from"):
                    continue
                if state.get("year_to") and year > state.get("year_to"):
                    continue
                
                fetched_papers_dict[paper.entry_id] = {
                    "id": paper.entry_id.split("/")[-1], # Extract short ID
                    "title": paper.title,
                    "authors": [author.name for author in paper.authors],
                    "abstract": paper.summary,
                    "published": paper.published.isoformat(),
                    "pdf_url": paper.pdf_url,
                    "categories": paper.categories,
                    "primary_category": paper.primary_category
                }
                
                if len(fetched_papers_dict) >= max_papers:
                    break
                    
        if len(fetched_papers_dict) >= max_papers:
            break
            
    papers_list = list(fetched_papers_dict.values())[:max_papers]
    
    return {
        "fetched_papers": papers_list,
        "stream_events": [f"FETCH: Retrieved {len(papers_list)} papers from ArXiv for {len(sub_queries)} sub-queries"]
    }
