#!/bin/bash
# Start ChromaDB
chroma run --host localhost --port 8001 --path ./chroma_data &
sleep 2
# Start FastAPI
uvicorn backend.main:app --reload --port 8000
