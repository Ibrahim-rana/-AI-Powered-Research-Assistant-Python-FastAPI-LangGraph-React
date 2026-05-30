from collections import defaultdict
import httpx
import urllib.parse
from backend.graph.state import ResearchState
from langchain_openai import AzureChatOpenAI
from backend.config import settings

async def trend_node(state: ResearchState) -> dict:
    fetched_papers = state.get("fetched_papers", [])
    if not fetched_papers:
        return {"stream_events": ["TREND: No papers to analyze."]}
        
    by_year = defaultdict(int)
    for paper in fetched_papers:
        year = paper.get("published", "")[:4]
        if year.isdigit():
            by_year[int(year)] += 1
            
    # Sort papers by year descending, then title
    sorted_papers = sorted(fetched_papers, key=lambda x: (x.get("published", ""), x.get("title", "")), reverse=True)
    
    # Try fetching citations for top 5 papers
    top_5 = sorted_papers[:5]
    hot_papers = []
    
    async with httpx.AsyncClient() as client:
        for paper in top_5:
            try:
                title_encoded = urllib.parse.quote(paper["title"])
                url = f"{settings.semantic_scholar_base_url}/paper/search?query={title_encoded}&fields=title,citationCount,year&limit=1"
                resp = await client.get(url, timeout=5.0)
                if resp.status_code == 200:
                    data = resp.json()
                    if data.get("data") and len(data["data"]) > 0:
                        paper_copy = paper.copy()
                        paper_copy["citationCount"] = data["data"][0].get("citationCount", 0)
                        hot_papers.append(paper_copy)
            except Exception as e:
                pass
                
    # Sort hot papers by citation count
    hot_papers.sort(key=lambda x: x.get("citationCount", 0), reverse=True)
    
    trend_data = {
        "by_year": dict(by_year),
        "hot_papers": hot_papers[:3]
    }
    
    priority_paper_ids = [p["id"] for p in hot_papers[:3]]
    
    # Get a quick summary
    llm = AzureChatOpenAI(
        azure_endpoint=settings.azure_openai_endpoint,
        api_key=settings.azure_openai_api_key,
        api_version=settings.azure_openai_api_version,
        deployment_name=settings.azure_openai_chat_deployment,
        temperature=0.3
    )
    
    peak_year = max(by_year.keys(), key=lambda k: by_year[k]) if by_year else "N/A"
    peak_count = by_year[peak_year] if by_year else 0
    top_title = hot_papers[0]["title"] if hot_papers else "N/A"
    
    prompt = f"Summarize these research trends in 2-3 sentences. Topic: {state['query']}. Papers fetched: {len(fetched_papers)}. Peak year: {peak_year}. Top cited paper: {top_title}."
    
    if settings.azure_openai_api_key == "your_api_key_here":
        trend_summary = f"The research on {state['query']} peaked in {peak_year}. Several high-impact papers indicate strong ongoing interest in this methodology."
    else:
        try:
            summary_resp = await llm.ainvoke(prompt)
            trend_summary = summary_resp.content.strip()
        except Exception as e:
            import logging
            logging.getLogger(__name__).warning(f"Azure OpenAI trend failed ({e}). Falling back to mock.")
            trend_summary = f"The research on {state['query']} peaked in {peak_year}. Several high-impact papers indicate strong ongoing interest in this methodology."
    
    return {
        "trend_data": trend_data,
        "trend_summary": trend_summary,
        "priority_paper_ids": priority_paper_ids,
        "stream_events": [f"TREND: Analyzed {len(fetched_papers)} papers across {len(by_year)} years. Peak year: {peak_year} ({peak_count} papers). Top cited: '{top_title}'"]
    }
