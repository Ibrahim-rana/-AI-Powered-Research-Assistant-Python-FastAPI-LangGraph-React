from pydantic_settings import BaseSettings
from typing import Optional
import os

class Settings(BaseSettings):
    azure_openai_endpoint: str = "https://YOUR_RESOURCE.openai.azure.com/"
    azure_openai_api_key: str = "your_api_key_here"
    azure_openai_api_version: str = "2024-02-01"
    azure_openai_embedding_deployment: str = "text-embedding-3-large"
    azure_openai_chat_deployment: str = "gpt-4o"
    chroma_host: str = "localhost"
    chroma_port: int = 8001
    chroma_collection: str = "arxiv_papers"
    arxiv_max_results: int = 25
    semantic_scholar_base_url: str = "https://api.semanticscholar.org/graph/v1"

    class Config:
        env_file = os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env")

settings = Settings()
