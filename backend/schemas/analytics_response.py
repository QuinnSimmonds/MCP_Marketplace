from pydantic import BaseModel
from datetime import datetime

from models.usage_event_type import UsageEventType
from models.roles import Role


class UsageEventResponse(BaseModel):
    event_id: int
    server_id: int
    event_type: UsageEventType
    session_id: str
    visitor_role: Role
    timestamp: datetime

