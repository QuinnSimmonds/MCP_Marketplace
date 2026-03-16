from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from db.database import get_session
from schemas.mcp_request import MCPRequest
from schemas.mcp_response import MCPResponse
from services.mcp_service import create_mcp
from models.mcp import MCP, MCPStatus
from models.roles import Role

router = APIRouter(prefix="/mcp-submissions", tags=["MCP Submissions"])

@router.post("/", response_model=MCPResponse)
def submit_mcp(
    submission: MCPRequest,
    session: Session = Depends(get_session),
):
    return create_mcp(session, submission)

@router.get("/", response_model=list[MCPResponse])
def get_mcps(role: Role = Role.AGENCY_USER, session: Session = Depends(get_session)):
    query = select(MCP)
    if role == Role.AGENCY_USER:
        query = query.where(MCP.status == MCPStatus.approved)
    return session.exec(query).all()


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
