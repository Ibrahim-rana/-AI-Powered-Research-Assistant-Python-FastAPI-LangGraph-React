from backend.graph.state import ResearchState
from backend.rag.chunker import chunk_text
from backend.rag.embedder import get_embeddings_batch, get_embedding
from backend.rag.chroma_client import get_collection

async def rag_node(state: ResearchState) -> dict:
    fetched_papers = state.get("fetched_papers", [])
    if not fetched_papers:
        return {"stream_events": ["RAG: No papers to index."]}
        
    collection = get_collection()
    total_indexed = 0
    
    # In a production app, this should be done in batches to avoid rate limits
    # and max payload sizes. We will do it paper by paper here.
    for paper in fetched_papers:
        chunks = chunk_text(paper.get("abstract", ""))
        if not chunks:
            continue
            
        embeddings = await get_embeddings_batch(chunks)
        
        ids = [f"{paper['id']}_chunk_{i}" for i in range(len(chunks))]
        metadatas = [{
            "paper_id": paper["id"],
            "title": paper["title"],
            "published": paper["published"],
            "primary_category": paper["primary_category"]
        } for _ in chunks]
        
        collection.upsert(
            ids=ids,
            embeddings=embeddings,
            documents=chunks,
            metadatas=metadatas
        )
        total_indexed += len(chunks)
        
    # Retrieve top chunks for the original query
    query_embedding = await get_embedding(state["query"])
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=20
    )
    
    retrieved_chunks = []
    if results["documents"] and len(results["documents"]) > 0:
        docs = results["documents"][0]
        metas = results["metadatas"][0]
        ids = results["ids"][0]
        for i in range(len(docs)):
            retrieved_chunks.append({
                "id": ids[i],
                "text": docs[i],
                "metadata": metas[i]
            })
            
    return {
        "indexed_chunks": total_indexed,
        "retrieved_chunks": retrieved_chunks,
        "stream_events": [f"RAG: Indexed {total_indexed} chunks across {len(fetched_papers)} papers. Retrieved top {len(retrieved_chunks)} passages."]
    }
