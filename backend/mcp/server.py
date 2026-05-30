from fastmcp import FastMCP
from backend.mcp.tools.arxiv_search import search_arxiv
from backend.mcp.tools.pdf_ingest import fetch_and_chunk_pdf
from backend.mcp.tools.chroma_tools import upsert_chunks, query_chroma
from backend.mcp.tools.citation_fetch import get_citations
from backend.mcp.tools.report_export import export_markdown

mcp = FastMCP("arxiv-research-mcp")

# Register tools
mcp.tool()(search_arxiv)
mcp.tool()(fetch_and_chunk_pdf)
mcp.tool()(upsert_chunks)
mcp.tool()(query_chroma)
mcp.tool()(get_citations)
mcp.tool()(export_markdown)

if __name__ == "__main__":
    mcp.run()
