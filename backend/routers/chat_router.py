from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlmodel import Session

from db.database import get_session
from services.strands_chat_service import (
    build_agent_input,
    conversation_ends_with,
    export_session_state,
    get_session_state,
    is_follow_up,
    make_followup_agent,
    make_recommendation_agent,
    record_turn,
    sync_session_from_client,
    update_selected_mcp,
)

router = APIRouter()


class ChatRequest(BaseModel):
    message: str
    session_id: str
    history: list[dict] = Field(default_factory=list)
    session_state: dict | None = None


@router.post("/chat")
def chat(
    request: ChatRequest,
    session: Session = Depends(get_session)
):
    state = get_session_state(request.session_id)
    sync_session_from_client(state, request.history, request.session_state)

    update_selected_mcp(request.message, state)

    follow_up = is_follow_up(request.message, state)
    agent_input = build_agent_input(request.message, state)

    if not conversation_ends_with(state, "user", request.message):
        record_turn(state, "user", request.message)

    if follow_up:
        agent = make_followup_agent(request.session_id, request.message)
    else:
        agent = make_recommendation_agent(session, request.session_id)

    result = agent(agent_input)
    response_text = str(result)
    if not conversation_ends_with(state, "assistant", response_text):
        record_turn(state, "assistant", response_text)

    return {
        "response": response_text,
        "session_state": export_session_state(state),
    }
