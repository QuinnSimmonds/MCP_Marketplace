from fastapi import HTTPException
from sqlalchemy import func
from sqlmodel import Session, select

from models.mcp import MCP
from models.roles import Role
from models.usage_event import UsageEvent
from models.usage_event_type import UsageEventType
from schemas.analytics_request import UsageEventRequest
from schemas.analytics_response import UsageEventResponse


def create_usage_event(
    session: Session,
    submission_data: UsageEventRequest,
) -> UsageEventResponse:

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

    return UsageEventResponse.model_validate(db_submission)

def get_single_mcp_time_series(
    session: Session,
    server_id: int,
    event_type: UsageEventType,
    visitor_role: Role,
):
    mcp = session.exec(
        select(MCP).where(MCP.id == server_id)
    ).first()

    rows = session.exec(
        select(
            func.date(UsageEvent.timestamp),
            func.count(UsageEvent.event_id)
        )
        .where(UsageEvent.server_id == server_id)
        .where(UsageEvent.event_type == event_type)
        .where(UsageEvent.visitor_role == visitor_role)
        .group_by(func.date(UsageEvent.timestamp))
        .order_by(func.date(UsageEvent.timestamp))
    ).all()

    if not rows:
        return []

    server_name = (
        getattr(mcp, "name", None)
        or getattr(mcp, "mcp_server_name", None)
        or "Unknown MCP"
    )

    return [
        {
            "server_id": server_id,
            "server_name": server_name,
            "visitor_role": visitor_role,
            "event_type": event_type,
            "event_date": str(row[0]),
            "event_count": row[1],
        }
        for row in rows
    ]


def get_single_mcp_usage_summary(
    session: Session,
    server_id: int,
):
    mcp = session.exec(
        select(MCP).where(MCP.id == server_id)
    ).first()

    total_views = session.exec(
        select(func.count(UsageEvent.event_id))
        .where(UsageEvent.server_id == server_id)
        .where(UsageEvent.event_type == UsageEventType.SERVER_VIEW)
    ).one()

    github_clicks = session.exec(
        select(func.count(UsageEvent.event_id))
        .where(UsageEvent.server_id == server_id)
        .where(UsageEvent.event_type == UsageEventType.GITHUB_CLICK)
    ).one()

    if (total_views or 0) == 0 and (github_clicks or 0) == 0:
        raise HTTPException(status_code=404, detail="No analytics found for this MCP")

    return {
        "server_id": server_id,
        "server_name": (
            getattr(mcp, "name", None)
            or getattr(mcp, "mcp_server_name", None)
            or "Unknown MCP"
        ),
        "total_views": total_views or 0,
        "github_clicks": github_clicks or 0,
    }


def get_single_mcp_role_breakdown(
    session: Session,
    server_id: int,
):
    mcp = session.exec(
        select(MCP).where(MCP.id == server_id)
    ).first()

    rows = session.exec(
        select(
            UsageEvent.visitor_role,
            UsageEvent.event_type,
            func.count(UsageEvent.event_id).label("event_count")
        )
        .where(UsageEvent.server_id == server_id)
        .group_by(
            UsageEvent.visitor_role,
            UsageEvent.event_type
        )
        .order_by(
            UsageEvent.visitor_role,
            UsageEvent.event_type,
        )
    ).all()

    if not rows:
        return []

    server_name = (
        getattr(mcp, "name", None)
        or getattr(mcp, "mcp_server_name", None)
        or "Unknown MCP"
    )

    return [
        {
            "server_id": server_id,
            "server_name": server_name,
            "visitor_role": row[0],
            "event_type": row[1],
            "event_count": row[2],
        }
        for row in rows
    ]
