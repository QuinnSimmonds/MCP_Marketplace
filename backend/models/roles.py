from enum import Enum

class Role(str, Enum):
    AGENCY_USER = "agency_user"
    SECURITY_REVIEWER = "security_reviewer"
