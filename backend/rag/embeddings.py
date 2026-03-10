import ollama
from models.mcp import MCP

def build_embedding_text(mcp: MCP):
    return f"""
    Name: {mcp.name}
    Category: {mcp.category}
    Business Purpose: {mcp.business_purpose}
    Description: {mcp.description}
    Tags: {mcp.tags}
    Agencies: {mcp.agencies}
    Maturity Level: {mcp.maturity_level}
    """.strip()

def generate_embedding(text: str):
    response = ollama.embeddings(
        model="nomic-embed-text",
        prompt=text
    )
    return response["embedding"]