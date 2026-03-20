from fastapi import HTTPException
from sqlmodel import Session, select
from models.usage_event import UsageEvent
from models.mcp import MCP
from schemas.analytics_request import UsageEventRequest

def create_usage_event(
    session: Session,
    submission_data: UsageEventRequest,
) -> UsageEvent:

    # Ensure that corresponding MCP exists
    mcp = session.exec(
        select(MCP).where(MCP.id == submission_data.server_id)
    ).first()

    if not mcp:
        raise HTTPException(status_code=404, detail="MCP not found")

    db_submission = UsageEvent(
        server_id=submission_data.server_id,
        event_type=submission_data.event_type,
        session_id=submission_data.session_id,
        visitor_role=submission_data.visitor_role,
    )

    session.add(db_submission)
    session.commit()
    session.refresh(db_submission)

    return db_submission
