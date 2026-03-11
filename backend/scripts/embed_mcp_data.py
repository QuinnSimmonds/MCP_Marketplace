import ollama
from sqlmodel import Session, select
from db.database import engine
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
    """

def generate_embeddings():
    with Session(engine) as session:
        results = session.exec(select(MCP)).all()

        for mcp in results:
            text = build_embedding_text(mcp)

            response = ollama.embeddings(
                model="nomic-embed-text",
                prompt=text
            )

            mcp.embedding = response["embedding"]

        session.commit()

if __name__ == "__main__":
    generate_embeddings()