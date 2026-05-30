"""Debug script: run the graph directly and inspect all events."""
import asyncio
import json
from backend.graph.graph import build_graph

async def main():
    graph = build_graph()
    
    initial_state = {
        "query": "transformer architectures",
        "max_papers": 3,
        "categories": ["cs.LG"],
        "loop_count": 0,
        "stream_events": []
    }
    
    config = {"configurable": {"thread_id": "debug-001"}}
    
    print("=== Streaming events ===")
    async for event in graph.astream_events(initial_state, config=config, version="v2"):
        evt_type = event.get("event", "")
        name = event.get("name", "")
        
        if evt_type == "on_chain_end":
            output = event.get("data", {}).get("output", {})
            if isinstance(output, dict) and "__interrupt__" in output:
                print(f"\n*** INTERRUPT DETECTED in on_chain_end ***")
                print(f"  name={name}")
                interrupt_data = output["__interrupt__"]
                print(f"  interrupt_data type={type(interrupt_data)}")
                print(f"  interrupt_data={json.dumps(str(interrupt_data)[:500])}")
                
        if evt_type == "on_chain_stream":
            chunk = event.get("data", {}).get("chunk", {})
            if chunk and isinstance(chunk, dict):
                for node_name, node_data in chunk.items():
                    if isinstance(node_data, dict) and "stream_events" in node_data:
                        for msg in node_data["stream_events"]:
                            print(f"[step] {msg}")
                    if isinstance(node_data, dict) and "final_report" in node_data:
                        print(f"[report] length={len(node_data['final_report'])}")
    
    # Check the graph state for interrupts
    state = await graph.aget_state(config)
    print(f"\n=== Final state ===")
    print(f"  status: {state.status if hasattr(state, 'status') else 'N/A'}")
    print(f"  next: {state.next}")
    
    # Check for tasks/interrupts
    if hasattr(state, 'tasks'):
        for task in state.tasks:
            if hasattr(task, 'interrupts') and task.interrupts:
                print(f"  TASK INTERRUPT found: {task.name}")
                for intr in task.interrupts:
                    val = intr.value if hasattr(intr, 'value') else intr
                    if isinstance(val, dict):
                        print(f"    type={val.get('type')}")
                        print(f"    papers count={len(val.get('papers', []))}")
                    else:
                        print(f"    raw={str(val)[:200]}")

asyncio.run(main())
