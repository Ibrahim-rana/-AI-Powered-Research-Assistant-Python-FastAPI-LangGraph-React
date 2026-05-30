from langgraph.graph import StateGraph, END
from langgraph.checkpoint.memory import MemorySaver

from backend.graph.state import ResearchState
from backend.graph.nodes.planner import planner_node
from backend.graph.nodes.fetcher import fetcher_node
from backend.graph.nodes.rag_agent import rag_node
from backend.graph.nodes.trend_agent import trend_node
from backend.graph.nodes.hitl import hitl_node
from backend.graph.nodes.synthesis import synthesis_node

def quality_check(state: ResearchState) -> str:
    report = state.get("final_report", "")
    loops = state.get("loop_count", 0)
    word_count = len(report.split())
    if word_count < 800 and loops < 2:
        return "fetcher"
    return END

def build_graph():
    builder = StateGraph(ResearchState)
    
    # Add all nodes
    builder.add_node("planner", planner_node)
    builder.add_node("fetcher", fetcher_node)
    builder.add_node("rag", rag_node)
    builder.add_node("trend", trend_node)
    builder.add_node("hitl", hitl_node)
    builder.add_node("synthesis", synthesis_node)
    
    # Linear edges
    builder.set_entry_point("planner")
    builder.add_edge("planner", "fetcher")
    builder.add_edge("fetcher", "rag")
    builder.add_edge("rag", "trend")
    builder.add_edge("trend", "hitl")
    builder.add_edge("hitl", "synthesis")
    
    builder.add_conditional_edges("synthesis", quality_check)
    
    checkpointer = MemorySaver()
    return builder.compile(
        checkpointer=checkpointer,
        interrupt_before=["hitl"]
    )
