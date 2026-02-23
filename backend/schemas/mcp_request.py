from sqlmodel import SQLModel

class MCPRequest(SQLModel):
    name: str
    githubUrl: str
    businessPurpose: str
    category: str
    maturityLevel: str
    description: str
    tags: str
    agencies: str
    nistAttestation: bool
