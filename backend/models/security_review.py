from sqlmodel import SQLModel, Field
from typing import Optional
from datetime import datetime, timezone


class SecurityReview(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    mcp_id: int = Field(foreign_key="mcp.id")
    reviewer_name: str
    reviewer_agency: str
    nist_map_data_types: str
    nist_map_intended_users: str
    nist_measure_security_testing: str
    nist_govern_guidelines: str
    nist_manage_revocation: str
    additional_comments: Optional[str] = Field(default="")
    reason_for_decision: str
    decision: str  # "approved" or "rejected"
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )
