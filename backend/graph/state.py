from typing import TypedDict, Optional, Annotated
import operator

class ResearchState(TypedDict):
    # Input fields
    query: str
    max_papers: int
    categories: list[str]
    year_from: Optional[int]
    year_to: Optional[int]

    # Planner output
    sub_queries: list[str]

    # Fetcher output  
    fetched_papers: list[dict]

    # RAG output
    indexed_chunks: int
    retrieved_chunks: list[dict]

    # Trend agent output
    trend_data: dict
    trend_summary: str
    priority_paper_ids: list[str]

    # Human-in-the-loop
    hitl_approved: bool
    pinned_paper_ids: list[str]
    excluded_paper_ids: list[str]

    # Synthesis output
    final_report: str

    # Streaming + control
    stream_events: Annotated[list[str], operator.add]
    current_step: str
    loop_count: int
    error: Optional[str]
