from backend.graph.state import ResearchState

def hitl_node(state: ResearchState) -> dict:
    """
    Human-in-the-loop node.
    
    With interrupt_before=["hitl"] on the graph, execution pauses BEFORE 
    this node runs. The frontend receives papers + trend data from the 
    graph state, the user makes their selection, and the graph is resumed 
    with Command(resume={"pinned": [...], "excluded": [...]}).
    
    When resumed, this node runs and applies the human's selection.
    """
    # The human decision comes from the graph resume command
    # We read pinned/excluded from the state that was set during resume
    pinned = state.get("pinned_paper_ids", [])
    excluded = state.get("excluded_paper_ids", [])
    
    return {
        "hitl_approved": True,
        "pinned_paper_ids": pinned,
        "excluded_paper_ids": excluded,
        "stream_events": [f"HITL: User confirmed paper selection — {len(pinned)} pinned, {len(excluded)} excluded"]
    }
