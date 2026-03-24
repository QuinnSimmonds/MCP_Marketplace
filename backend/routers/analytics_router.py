from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from db.database import get_session
from schemas.analytics_request import UsageEventRequest
from schemas.analytics_response import UsageEventResponse, McpUsageSummaryResponse, McpRoleBreakdownResponse, McpTimeSeriesResponse
from services.analytics_service import create_usage_event, get_single_mcp_time_series, get_single_mcp_role_breakdown, \
    get_single_mcp_usage_summary
from models.usage_event_type import UsageEventType
from models.roles import Role

router = APIRouter(prefix="/analytics", tags=["analytics"])

@router.post("/", response_model=UsageEventResponse)
def record_usage_event(
        submission: UsageEventRequest,
        session: Session = Depends(get_session),
):

    return create_usage_event(session, submission)


# Use this for MCP display page analytics
@router.get("/time-series", response_model=list[McpTimeSeriesResponse])
def read_single_mcp_time_series(
    server_id: int,
    event_type: UsageEventType,
    visitor_role: Role,
    session: Session = Depends(get_session),
):
    return get_single_mcp_time_series(
        session=session,
        server_id=server_id,
        event_type=event_type,
        visitor_role=visitor_role,
    )

@router.get("/summary", response_model=McpUsageSummaryResponse)
def read_single_mcp_summary(
    server_id: int,
    session: Session = Depends(get_session),
):
    return get_single_mcp_usage_summary(session, server_id)


@router.get("/role-breakdown", response_model=list[McpRoleBreakdownResponse])
def read_single_mcp_role_breakdown(
    server_id: int,
    session: Session = Depends(get_session),
):
    return get_single_mcp_role_breakdown(session, server_id)
