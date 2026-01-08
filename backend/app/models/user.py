from sqlalchemy import Column, String, Boolean, Enum
import enum
from backend.app.models.base import TimeStampedModel

class UserRole(str, enum.Enum):
    ADMIN = "admin"
    OPS_MANAGER = "ops_manager"
    DCA_AGENT = "dca_agent"
    AUDITOR = "auditor"

class User(TimeStampedModel):
    __tablename__ = "users"

    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, index=True)
    role = Column(String, nullable=False, default=UserRole.DCA_AGENT)
    is_active = Column(Boolean, default=True)
