from fastapi import APIRouter, Depends
from sqlmodel import Session
from db.database import get_session
from models.security_review import SecurityReview
from schemas.security_review_request import SecurityReviewRequest

router = APIRouter(prefix="/security-reviews", tags=["Security Reviews"])


@router.post("/", response_model=SecurityReviewRequest)
def submit_security_review(
    review: SecurityReviewRequest,
    session: Session = Depends(get_session),
):
    db_review = SecurityReview(**review.model_dump())
    session.add(db_review)
    session.commit()
    session.refresh(db_review)
    return db_review
