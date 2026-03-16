from sqlmodel import SQLModel
from typing import Optional


class SecurityReviewRequest(SQLModel):
    mcp_id: int
    reviewer_name: str
    reviewer_agency: str
    nist_map_data_types: str
    nist_map_intended_users: str
    nist_measure_security_testing: str
    nist_govern_guidelines: str
    nist_manage_revocation: str
    additional_comments: Optional[str] = ""
    reason_for_decision: str
    decision: str
