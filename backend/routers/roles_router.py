from fastapi import APIRouter
from enum import Enum

router = APIRouter(prefix="/mcps", tags=["MCPs"])

class Role(str, Enum):
    AGENCY_USER = "agency_user"
    SECURITY_REVIEWER = "security_reviewer"


@router.get("/")
def test_role(role: Role):
    return {"role_received": role}
