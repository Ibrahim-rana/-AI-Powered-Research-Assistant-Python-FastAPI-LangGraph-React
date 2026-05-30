from openai import AsyncAzureOpenAI
from backend.config import settings

client = AsyncAzureOpenAI(
    azure_endpoint=settings.azure_openai_endpoint,
    api_key=settings.azure_openai_api_key,
    api_version=settings.azure_openai_api_version,
)

async def get_embedding(text: str) -> list[float]:
    """Get Azure OpenAI embedding for a single text string."""
    if settings.azure_openai_api_key == "your_api_key_here":
        return [0.1] * 3072
        
    try:
        response = await client.embeddings.create(
            input=text,
            model=settings.azure_openai_embedding_deployment,
        )
        return response.data[0].embedding
    except Exception as e:
        import logging
        logging.getLogger(__name__).warning(f"Azure OpenAI embedding failed ({e}). Falling back to mock.")
        return [0.1] * 3072

async def get_embeddings_batch(texts: list[str]) -> list[list[float]]:
    """Get embeddings for a batch of texts in a single API call (more efficient)."""
    if settings.azure_openai_api_key == "your_api_key_here":
        return [[0.1] * 3072 for _ in texts]
        
    try:
        response = await client.embeddings.create(
            input=texts,
            model=settings.azure_openai_embedding_deployment,
        )
        return [item.embedding for item in response.data]
    except Exception as e:
        import logging
        logging.getLogger(__name__).warning(f"Azure OpenAI batch embedding failed ({e}). Falling back to mock.")
        return [[0.1] * 3072 for _ in texts]
