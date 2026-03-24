"""

Core Events to Track:

1. MCP Server Viewed: this fires when a user opens MCP server page
    - Called: SERVER_VIEW


2. MCP Server Linked Clicked: this fires when a user clicks MCP server github link
    - Called: GITHUB_CLICK
    - This will be the primary usage metric

"""

from enum import Enum

class UsageEventType(str, Enum):
    SERVER_VIEW = "SERVER_VIEW"
    GITHUB_CLICK = "GITHUB_CLICK"
