from backend.graph.state import ResearchState
from langchain_openai import AzureChatOpenAI
from backend.config import settings

async def synthesis_node(state: ResearchState) -> dict:
    fetched_papers = state.get("fetched_papers", [])
    excluded = state.get("excluded_paper_ids", [])
    pinned = state.get("pinned_paper_ids", [])
    priority = state.get("priority_paper_ids", [])
    
    # Filter out excluded
    valid_papers = [p for p in fetched_papers if p["id"] not in excluded]
    
    # Boost order: pinned > priority > rest
    def sort_key(p):
        score = 0
        if p["id"] in pinned:
            score = 2
        elif p["id"] in priority:
            score = 1
        return score
        
    valid_papers.sort(key=sort_key, reverse=True)
    top_papers = valid_papers[:10]
    
    # Build Context
    context_papers = ""
    for idx, p in enumerate(top_papers):
        authors = ", ".join(p.get("authors", [])[:3])
        context_papers += f"{idx+1}. {p['title']} ({p.get('published','')[:4]})\nAuthors: {authors}\nAbstract: {p.get('abstract','')}\n\n"
        
    retrieved_chunks = state.get("retrieved_chunks", [])[:10]
    context_chunks = ""
    for idx, c in enumerate(retrieved_chunks):
        context_chunks += f"Passage {idx+1} (from {c['metadata'].get('title', 'Unknown')}): {c['text']}\n\n"
        
    trend_summary = state.get("trend_summary", "")
    
    prompt = f"""
    You are an expert academic research assistant. Write a comprehensive literature review in markdown.
    
    Original Query: {state['query']}
    
    Trend Summary:
    {trend_summary}
    
    Top Papers Context:
    {context_papers}
    
    Relevant Passages:
    {context_chunks}
    
    Write the review with these exact sections:
    ## Executive Summary
    ## Key Themes & Findings
    ## Timeline of Developments
    ## Methodology Patterns
    ## Research Gaps & Future Directions
    ## References
    """
    
    llm = AzureChatOpenAI(
        azure_endpoint=settings.azure_openai_endpoint,
        api_key=settings.azure_openai_api_key,
        api_version=settings.azure_openai_api_version,
        azure_deployment=settings.azure_openai_chat_deployment,
        temperature=0.4
    )
    
    if settings.azure_openai_api_key == "your_api_key_here":
        final_report = f"""
## Executive Summary
This is a mocked literature review for '{state['query']}'. A real review requires a valid Azure OpenAI API key.

## Key Themes & Findings
The fetched papers discuss various methodologies related to the topic.

## Timeline of Developments
The trend analysis shows a peak in publication interest recently.

## Methodology Patterns
Several papers utilized advanced architectures and large datasets.

## Research Gaps & Future Directions
More empirical studies are needed.

## References
1. Mocked Paper 1
2. Mocked Paper 2
        """.strip()
    else:
        response = await llm.ainvoke(prompt)
        final_report = response.content.strip()
    
    word_count = len(final_report.split())
    loops = state.get("loop_count", 0) + 1
    
    return {
        "final_report": final_report,
        "loop_count": loops,
        "stream_events": [f"SYNTHESIS: Literature review complete ({word_count} words)"]
    }
