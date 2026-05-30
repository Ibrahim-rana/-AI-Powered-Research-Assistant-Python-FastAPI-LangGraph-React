def chunk_text(text: str, chunk_size: int = 400, overlap: int = 50) -> list[str]:
    """
    Split text into chunks of `chunk_size` characters with an `overlap`.
    """
    if not text:
        return []
        
    text = text.strip()
    chunks = []
    
    start = 0
    while start < len(text):
        end = min(start + chunk_size, len(text))
        
        # If this isn't the first chunk and we're not at the end, try to find a space
        # to avoid cutting words in half, but don't strictly enforce it.
        chunk = text[start:end]
        if chunk.strip():
            chunks.append(chunk.strip())
        
        start += chunk_size - overlap
        
    return chunks
