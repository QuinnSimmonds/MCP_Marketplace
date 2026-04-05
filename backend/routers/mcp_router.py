from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import or_, asc, desc, func
from sqlmodel import Session, select, col
from db.database import get_session
from schemas.mcp_request import MCPRequest
from schemas.mcp_response import MCPResponse
from services.mcp_service import create_mcp
from models.mcp import MCP, MCPStatus
from models.roles import Role
from models.usage_event import UsageEvent
from models.usage_event_type import UsageEventType

router = APIRouter(prefix="/mcp-submissions", tags=["MCP Submissions"])

SORTABLE_FIELDS = {
    "name": MCP.name,
    "maturity_level": MCP.maturity_level,
    "category": MCP.category,
    "status": MCP.status,
    "agencies": MCP.agencies,
    "created_at": MCP.created_at,
}

def popularity_subquery():
    return (
        select(
            UsageEvent.server_id,
            func.count(UsageEvent.event_id).label("popularity"),
        )
        .where(UsageEvent.event_type==UsageEventType.GITHUB_CLICK)
        .group_by(UsageEvent.server_id)
        .subquery()
    )

@router.post("/", response_model=MCPResponse)
def submit_mcp(
    submission: MCPRequest,
    session: Session = Depends(get_session),
):
    return create_mcp(session, submission)

@router.get("/", response_model=list[MCPResponse])
def get_mcps(
    role: Role = Role.AGENCY_USER,
    q: Optional[str] = None,
    category: Optional[str] = None,
    maturity_level: Optional[str] = None,
    status: Optional[str] = None,
    agency: Optional[str] = None,
    tags: Optional[str] = None,
    sort_by: Optional[str] = None,
    sort_order: Optional[str] = "asc",
    session: Session = Depends(get_session),
):
    query = select(MCP)

    # Role-based access: agency users always see approved only
    if role == Role.AGENCY_USER:
        query = query.where(MCP.status == MCPStatus.approved)
    elif status:
        query = query.where(MCP.status == status)

    # Full-text search across key fields
    if q:
        pattern = f"%{q}%"
        query = query.where(
            or_(
                col(MCP.name).ilike(pattern),
                col(MCP.description).ilike(pattern),
                col(MCP.tags).ilike(pattern),
                col(MCP.agencies).ilike(pattern),
                col(MCP.category).ilike(pattern),
                col(MCP.business_purpose).ilike(pattern),
            )
        )

    if category:
        query = query.where(col(MCP.category).ilike(f"%{category}%"))

    if maturity_level:
        query = query.where(MCP.maturity_level == maturity_level)

    if agency:
        query = query.where(col(MCP.agencies).ilike(f"%{agency}%"))

    if tags:
        query = query.where(col(MCP.tags).ilike(f"%{tags}%"))

    if sort_by == "popularity":
        pop_subquery = popularity_subquery()

        query = (
            query.outerjoin(pop_subquery, MCP.id == pop_subquery.c.server_id)
            .add_columns(func.coalesce(pop_subquery.c.popularity, 0).label("popularity"))
            .order_by(
                asc("popularity") if sort_order == "desc" else desc("popularity")
            )
        )

        results = session.execute(query).all()
        return [mcp for mcp, _ in results]

    if sort_by and sort_by in SORTABLE_FIELDS:
        sort_col = SORTABLE_FIELDS[sort_by]
        query = query.order_by(asc(sort_col) if sort_order == "asc" else desc(sort_col))

    return session.exec(query).all()

@router.get("/popular", response_model=list[MCPResponse])
def get_popular_mcps(
    limit: int = 6,
    role: Role = Role.AGENCY_USER,
    session: Session = Depends(get_session),
):
    click_counts = (
        select(
            UsageEvent.server_id,
            func.count(UsageEvent.event_id).label("click_count"),
        )
        .where(UsageEvent.event_type == UsageEventType.GITHUB_CLICK)
        .group_by(UsageEvent.server_id)
        .subquery()
    )

    query = (
        select(MCP, func.coalesce(click_counts.c.click_count, 0).label("click_count"))
        .outerjoin(click_counts, MCP.id == click_counts.c.server_id)
        .order_by(desc("click_count"))
        .limit(limit)
    )

    if role == Role.AGENCY_USER:
        query = query.where(MCP.status == MCPStatus.approved)

    results = session.exec(query).all()
    return [mcp for mcp, _ in results]

@router.get("/recent", response_model=list[MCPResponse])
def get_recent_mcps(
    limit: int = 6,
    role: Role = Role.AGENCY_USER,
    session: Session = Depends(get_session),
):
    query = (
        select(MCP)
        .order_by(MCP.created_at.desc())
        .limit(limit)
    )

    if role == Role.AGENCY_USER:
        query = query.where(MCP.status == MCPStatus.approved)

    results = session.exec(query).all()
    return results

@router.patch("/{mcp_id}/status", response_model=MCPResponse)
def update_mcp_status(mcp_id: int, status: MCPStatus, session: Session = Depends(get_session)):
    mcp = session.get(MCP, mcp_id)
    if not mcp:
        raise HTTPException(status_code=404, detail="MCP not found")
    mcp.status = status
    session.add(mcp)
    session.commit()
    session.refresh(mcp)
    return mcp
