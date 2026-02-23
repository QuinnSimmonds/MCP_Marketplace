from sqlmodel import SQLModel, Field
from typing import Optional
from datetime import datetime, timezone
from enum import Enum 

class MCPStatus(str, Enum):
    pending_review = "pending_review"
    approved = "approved"
    rejected = "rejected"

class MCP(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)

    name: str
    github_url: str
    business_purpose: str
    category: str
    maturity_level: str
    description: str
    tags: str
    agencies: str
    nist_attestation: bool

    status: MCPStatus = Field(
        default=MCPStatus.pending_review
    )

    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )
