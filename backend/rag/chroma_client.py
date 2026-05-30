import os
import chromadb
from chromadb.config import Settings as ChromaSettings
from backend.config import settings

_client = None
_collection = None

def get_client():
    """Return an in-process persistent ChromaDB client (no external server needed)."""
    global _client
    if _client is None:
        persist_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "chroma_data")
        os.makedirs(persist_dir, exist_ok=True)
        _client = chromadb.PersistentClient(path=persist_dir)
    return _client

def get_collection():
    global _collection
    if _collection is None:
        client = get_client()
        _collection = client.get_or_create_collection(
            name=settings.chroma_collection,
            metadata={"hnsw:space": "cosine"}
        )
    return _collection
