from sqlmodel import Session
from db.database import engine
from services.recommendation_service import recommend_mcps

with Session(engine) as session:
    results = recommend_mcps(
        session,
        "tool for regulatory compliance and policy analysis"
    )

    for row in results:
        print(row.name, row.distance)