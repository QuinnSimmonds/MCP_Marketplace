from sqlmodel import SQLModel, Field
from typing import Optional
from sqlalchemy import Column
from pgvector.sqlalchemy import Vector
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

    # Updated model to include embedding
    embedding: Optional[list[float]] = Field(
        default=None,
        sa_column=Column(Vector(768), nullable=True)
    )

    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )
