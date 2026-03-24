from typing import Optional

from pydantic import BaseModel
from datetime import datetime, date

from models.usage_event_type import UsageEventType
from models.roles import Role


class UsageEventResponse(BaseModel):
    event_id: int
    server_id: int
    event_type: UsageEventType
    session_id: str
    visitor_role: Role
    timestamp: datetime

    class Config:
        from_attributes = True

# Our primary focus for the MCP display page
class McpTimeSeriesResponse(BaseModel):
    server_id: int
    server_name: str
    visitor_role: Role
    event_type: UsageEventType
    event_date: str
    event_count: int


# Aggregated analytics for ALL MCP servers - Not needed as of now
class McpUsageSummaryResponse(BaseModel):
    server_id: int
    server_name: str
    total_views: int
    github_clicks: int

class McpRoleBreakdownResponse(BaseModel):
    server_id: int
    server_name: str
    visitor_role: Role
    event_type: UsageEventType
    event_count: int

