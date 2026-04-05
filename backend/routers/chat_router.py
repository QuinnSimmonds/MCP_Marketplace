from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlmodel import Session

from db.database import get_session
from services.strands_chat_service import make_recommendation_agent, make_followup_agent, is_follow_up, get_session_state, update_selected_mcp

router = APIRouter()


class ChatRequest(BaseModel):
    message: str
    session_id: str


@router.post("/chat")
def chat(
    request: ChatRequest,
    session: Session = Depends(get_session)
):
    state = get_session_state(request.session_id)

    update_selected_mcp(request.message, state)

    follow_up = is_follow_up(request.message, state)

    if follow_up:
        agent = make_followup_agent(request.session_id)
    else:
        agent = make_recommendation_agent(session, request.session_id)

    result = agent(request.message)

    print("AGENT RESULT:", result)
    print("RESULT TYPE:", type(result))

    return {"response": str(result)}