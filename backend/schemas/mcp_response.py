from sqlmodel import SQLModel
from datetime import datetime
from models.mcp import MCPStatus

class MCPResponse(SQLModel):
    id: int
    name: str
    github_url: str
    business_purpose: str
    category: str
    maturity_level: str
    description: str
    tags: str
    agencies: str
    nist_attestation: bool
    status: MCPStatus
    created_at: datetime
