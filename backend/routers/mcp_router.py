from fastapi import APIRouter, Depends
from sqlmodel import Session
from db.database import get_session
from schemas.mcp_request import MCPRequest
from schemas.mcp_response import MCPResponse
from services.mcp_service import create_mcp
from sqlmodel import select
from models.mcp import MCP

router = APIRouter(prefix="/mcp-submissions", tags=["MCP Submissions"])
#POST /api/mcp-submissions/

@router.post("/", response_model=MCPResponse)
def submit_mcp(
    submission: MCPRequest,
    session: Session = Depends(get_session),
):
    return create_mcp(session, submission)

@router.get("/", response_model=list[MCPResponse])
def get_mcps(session: Session = Depends(get_session)):
    mcps = session.exec(select(MCP)).all()
    return mcps

