from backend.rag.chroma_client import get_collection
from backend.rag.embedder import get_embeddings_batch, get_embedding

async def upsert_chunks(paper_id: str, chunks: list[str], metadatas: list[dict]) -> int:
    """Embed text chunks and store in ChromaDB. Returns number of chunks stored."""
    collection = get_collection()
    embeddings = await get_embeddings_batch(chunks)
    ids = [f"{paper_id}_mcp_{i}" for i in range(len(chunks))]
    collection.upsert(
        ids=ids,
        embeddings=embeddings,
        documents=chunks,
        metadatas=metadatas
    )
    return len(chunks)

async def query_chroma(query_text: str, n_results: int = 10) -> list[dict]:
    """Semantic search over ChromaDB. Returns top-n relevant chunks with metadata."""
    collection = get_collection()
    query_embedding = await get_embedding(query_text)
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=n_results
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
    return retrieved_chunks
