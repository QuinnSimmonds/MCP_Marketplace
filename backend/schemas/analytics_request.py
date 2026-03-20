from pydantic import BaseModel
from models.usage_event_type import UsageEventType
from models.roles import Role

class UsageEventRequest(BaseModel):
    server_id: int
    event_type: UsageEventType
    session_id: str
    visitor_role: Role