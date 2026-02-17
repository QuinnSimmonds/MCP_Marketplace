from sqlmodel import SQLModel
from datetime import datetime

class MCPResponse(SQLModel):
    id: int
    name: str
    github_url: str
    business_purpose: str
    category: str
    maturity_level: str
    description: str
    agencies: str
    nist_attestation: str
    status: str
    created_at: datetime
