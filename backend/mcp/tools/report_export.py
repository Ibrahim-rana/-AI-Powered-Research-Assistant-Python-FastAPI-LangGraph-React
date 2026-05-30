import os

async def export_markdown(content: str, filename: str) -> str:
    """Save a markdown report to the reports/ directory. Returns file path."""
    os.makedirs("reports", exist_ok=True)
    filepath = os.path.join("reports", filename)
    with open(filepath, "w", encoding="utf-8") as f:
        f.write(content)
    return filepath
