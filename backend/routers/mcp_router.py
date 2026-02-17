from fastapi import APIRouter, Depends
from sqlmodel import Session
from db.database import get_session
from schemas.mcp_request import MCPRequest
from schemas.mcp_response import MCPResponse
from services.mcp_service import create_mcp

router = APIRouter(prefix="/mcp-submissions", tags=["MCP Submissions"])
#POST /api/mcp-submissions/

@router.post("/", response_model=MCPResponse)
def submit_mcp(
    submission: MCPRequest,
    session: Session = Depends(get_session),
):
    return create_mcp(session, submission)

