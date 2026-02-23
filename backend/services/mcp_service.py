from sqlmodel import Session
from models.mcp import MCP
from schemas.mcp_request import MCPRequest
from models.mcp import MCPStatus

def create_mcp(
    session: Session,
    submission_data: MCPRequest
) -> MCP:

    db_submission = MCP(
        name=submission_data.name,
        github_url=submission_data.githubUrl,
        business_purpose=submission_data.businessPurpose,
        category=submission_data.category,
        maturity_level=submission_data.maturityLevel,
        description=submission_data.description,
        tags=submission_data.tags,
        agencies=submission_data.agencies,
        nist_attestation=submission_data.nistAttestation,
        status=MCPStatus.pending_review
    )

    session.add(db_submission)
    session.commit()
    session.refresh(db_submission)

    return db_submission
