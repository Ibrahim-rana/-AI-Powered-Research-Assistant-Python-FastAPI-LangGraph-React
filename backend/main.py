from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import json
import uuid
import asyncio
import logging
from typing import Optional, List
from backend.schemas.research_request import ResearchRequest
from backend.graph.graph import build_graph
from backend.graph.state import ResearchState
from langgraph.types import Command

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="ArXiv Research Assistant")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

graph = build_graph()

@app.get("/health")
async def health():
    return {"status": "ok"}

class ResumeRequest(BaseModel):
    thread_id: str
    pinned: List[str]
    excluded: List[str]


async def event_generator(config: dict, thread_id: str, input_data=None, command=None):
    """
    Stream graph execution via astream() and yield SSE data lines.
    Uses astream() for simple, reliable chunk-based streaming.
    """
    try:
        # Determine what to pass to astream
        if command is not None:
            stream_input = command
        else:
            stream_input = input_data

        async for chunk in graph.astream(stream_input, config=config, stream_mode="updates"):
            logger.info(f"Chunk received: {list(chunk.keys())}")
            
            for node_name, node_data in chunk.items():
                if node_name == "__interrupt__":
                    continue
                    
                if not isinstance(node_data, dict):
                    continue
                
                # Emit stream_events (step messages)
                if "stream_events" in node_data:
                    for msg in node_data["stream_events"]:
                        data = json.dumps({"type": "step", "message": msg, "thread_id": thread_id})
                        yield f"data: {data}\n\n"
                
                # Emit final report
                if "final_report" in node_data and node_data["final_report"]:
                    data = json.dumps({"type": "report", "content": node_data["final_report"], "thread_id": thread_id})
                    yield f"data: {data}\n\n"

        # After streaming completes, check if the graph is interrupted (waiting for HITL)
        state = graph.get_state(config)
        
        if state.next and "hitl" in state.next:
            # Graph paused before HITL node — send papers + trends to frontend
            current_values = state.values
            papers = current_values.get("fetched_papers", [])
            trend_data = current_values.get("trend_data", {})
            
            # Build paper list for frontend
            paper_list = [
                {
                    "id": p.get("id", ""),
                    "title": p.get("title", ""),
                    "authors": p.get("authors", [])[:3],
                    "published": p.get("published", "")[:10],
                    "categories": p.get("categories", []),
                    "abstract": p.get("abstract", ""),
                    "primary_category": p.get("primary_category", ""),
                    "pdf_url": p.get("pdf_url", "")
                }
                for p in papers
            ]
            
            data = json.dumps({
                "type": "hitl",
                "papers": paper_list,
                "trend_data": trend_data,
                "thread_id": thread_id
            })
            yield f"data: {data}\n\n"
            
    except Exception as e:
        logger.exception(f"Error in event_generator: {e}")
        data = json.dumps({"type": "error", "message": str(e), "thread_id": thread_id})
        yield f"data: {data}\n\n"
    
    data = json.dumps({"type": "done"})
    yield f"data: {data}\n\n"


@app.post("/research/stream")
async def stream_research(req: ResearchRequest):
    thread_id = req.thread_id or uuid.uuid4().hex
    
    initial_state = {
        "query": req.query,
        "max_papers": req.max_papers,
        "categories": req.categories,
        "year_from": req.year_from,
        "year_to": req.year_to,
        "loop_count": 0,
        "stream_events": []
    }
    
    config = {"configurable": {"thread_id": thread_id}}
    
    return StreamingResponse(
        event_generator(config, thread_id, input_data=initial_state),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Access-Control-Allow-Origin": "*"
        }
    )

@app.post("/research/resume")
async def resume_research(req: ResumeRequest):
    config = {"configurable": {"thread_id": req.thread_id}}
    
    # Use Command(resume=...) to send the human decision and update state
    cmd = Command(
        resume={"pinned": req.pinned, "excluded": req.excluded},
        update={
            "pinned_paper_ids": req.pinned,
            "excluded_paper_ids": req.excluded,
            "hitl_approved": True,
        }
    )
    
    return StreamingResponse(
        event_generator(config, req.thread_id, command=cmd),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Access-Control-Allow-Origin": "*"
        }
    )
