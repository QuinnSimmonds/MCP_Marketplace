from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from db.database import get_session
from schemas.analytics_request import UsageEventRequest
from schemas.analytics_response import UsageEventResponse
from services.analytics_service import create_usage_event


router = APIRouter(prefix="/analytics", tags=["analytics"])

@router.post("/", response_model=UsageEventResponse)
def record_usage_event(
        submission: UsageEventRequest,
        session: Session = Depends(get_session),
):

    return create_usage_event(session, submission)