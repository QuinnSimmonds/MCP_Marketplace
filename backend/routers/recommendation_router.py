from fastapi import APIRouter, Depends
from sqlmodel import Session
from db.database import get_session
from services.recommendation_service import recommend_mcps

router = APIRouter()

@router.get("/recommend")
def recommend(query: str, session: Session = Depends(get_session)):
    results = recommend_mcps(session, query)

    return [
        {
            "id": r.id,
            "name": r.name,
            "description": r.description,
            "display_url": f"http://localhost:5173/mcp/{r.id}",
            "distance": r.distance,
        }
        for r in results
    ]