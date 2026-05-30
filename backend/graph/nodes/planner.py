import json
from langchain_openai import AzureChatOpenAI
from backend.config import settings
from backend.graph.state import ResearchState

async def planner_node(state: ResearchState) -> dict:
    llm = AzureChatOpenAI(
        azure_endpoint=settings.azure_openai_endpoint,
        api_key=settings.azure_openai_api_key,
        api_version=settings.azure_openai_api_version,
        deployment_name=settings.azure_openai_chat_deployment,
        temperature=0.2
    )

    prompt = f"""
    Break this research query into 2-4 focused ArXiv search sub-queries.
    Return ONLY a JSON array of strings. Do not include markdown formatting or backticks.
    Original query: "{state['query']}"
    """

    if settings.azure_openai_api_key == "your_api_key_here":
        sub_queries = [state['query'], f"{state['query']} applications"]
    else:
        try:
            response = await llm.ainvoke(prompt)
            content = response.content.strip()
            if content.startswith("```json"):
                content = content[7:-3]
            elif content.startswith("```"):
                content = content[3:-3]
            sub_queries = json.loads(content)
            if not isinstance(sub_queries, list):
                sub_queries = [state['query']]
        except Exception as e:
            import logging
            logging.getLogger(__name__).warning(f"Azure OpenAI planner failed ({e}). Falling back to mock.")
            sub_queries = [state['query'], f"{state['query']} applications"]

    return {
        "sub_queries": sub_queries,
        "stream_events": [f"PLAN: Decomposed '{state['query']}' into {len(sub_queries)} sub-queries: {sub_queries}"]
    }
