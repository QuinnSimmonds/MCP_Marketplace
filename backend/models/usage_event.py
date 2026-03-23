"""

Core Events to Track:

1. MCP Server Viewed: this fires when a user opens MCP server page
    - Called: SERVER_VIEW


2. MCP Server Linked Clicked: this fires when a user clicks MCP server github link
    - Called: LINK_CLICKED
    - This will be the primary usage metric

"""

from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional
from models.roles import Role
from models.usage_event_type import UsageEventType


class UsageEvent(SQLModel, table=True):
    # Primary Key
    event_id: Optional[int] = Field(default=None, primary_key=True)

    # MCP reference
    server_id: int = Field(foreign_key="mcp.id", index=True)

    event_type: UsageEventType = Field(index=True)
    session_id: str = Field(index=True)
    visitor_role: Role = Field(index=True)
    timestamp: datetime = Field(default_factory=datetime.utcnow, index=True)




