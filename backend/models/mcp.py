from sqlmodel import SQLModel, Field
from typing import Optional
from datetime import datetime, timezone

class MCP(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)

    name: str
    github_url: str
    business_purpose: str
    category: str
    maturity_level: str
    description: str
    agencies: str
    nist_attestation: str

    status: str = Field(default="pending")

    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )
