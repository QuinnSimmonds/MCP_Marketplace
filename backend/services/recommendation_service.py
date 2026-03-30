from sqlalchemy import text
from sqlmodel import Session
from rag.embeddings import generate_embedding

STOP_WORDS = {
    "a", "an", "the", "for", "to", "of", "and", "or",
    "can", "you", "me", "find", "tool", "mcp", "server"
}

# Helper function to find lexical score
def normalize(text: str) -> str:
    return " ".join((text or "").lower().split())

def get_query_terms(query: str) -> list[str]:
    return [
        term for term in normalize(query).split()
        if term not in STOP_WORDS
    ]

def lexical_score(query: str, row) -> int:
    query_norm = normalize(query)       # normalize the query
    query_terms = get_query_terms(query)

    name = normalize(row.name or "")
    category = normalize(row.category or "")
    tags = normalize(row.tags or "")
    agencies = normalize(row.agencies or "")
    business_purpose = normalize(row.business_purpose or "")
    description = normalize(row.description or "")

    score = 0   # Track lexical score

    if query_norm == name:     # if exact name match
        score += 8.0

    elif query_norm in name:   # Query appears inside MCP name
        score += 4.0

    fields = [
        (name, 2.5),
        (tags, 2.0),
        (category, 1.5),
        (agencies, 1.5),
        (business_purpose, 1.2),
        (description, 1.0),
    ]

    for term in query_terms:
        for field_text, weight in fields:
            if term in field_text:
                score += weight

    if query_terms and all(term in name for term in query_terms):
        score += 3.0

    if query_terms and all(term in tags for term in query_terms):
        score += 2.0

    query_terms = [
        term for term in query_norm.split()     # break up into individual words
        if term not in STOP_WORDS               # if it isnt a common word causing noise
    ]

    return score

def combined_score(query: str, row) -> float:
   lex = lexical_score(query, row)

   return lex - (10.0 * row.distance)

def recommend_mcps(session: Session, user_query: str, limit: int = 5, max_distance: float = 0.45):
    query_embedding = generate_embedding(user_query)
    vector_str = "[" + ",".join(map(str, query_embedding)) + "]"

    sql = text("""
        SELECT id, name, github_url, business_purpose, category, 
               maturity_level, description, tags, agencies, 
               nist_attestation, status, created_at,
               embedding <=> CAST(:query_embedding AS vector) AS distance
        FROM mcp
        WHERE status = 'approved'
        ORDER BY distance
        LIMIT 20
    """)

    results = session.execute(
        sql,
        {"query_embedding": vector_str}
    ).fetchall()

    print("\n=== RAW RESULTS ===")
    for r in results:
        print(r.name, r.distance)

    filtered = [r for r in results if r.distance is not None and r.distance <= max_distance]

    print("\n=== FILTERED RESULTS ===")
    for r in filtered:
        print(r.name, r.distance)

    candidates = filtered if filtered else results[:5]

    reranked = sorted(
        candidates,
        key=lambda r: combined_score(user_query, r),
        reverse=True
    )

    return reranked[:limit]