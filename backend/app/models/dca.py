from sqlalchemy import Column, String, Float, JSON
from sqlalchemy.orm import relationship
from backend.app.models.base import TimeStampedModel

class DCA(TimeStampedModel):
    __tablename__ = "dcas"

    name = Column(String, unique=True, index=True, nullable=False)
    api_key = Column(String, unique=True) # For external integration
    contact_email = Column(String)
    
    # Performance Metrics (Snapshot)
    current_health_score = Column(Float, default=0.0)
    recovery_rate_30d = Column(Float, default=0.0)
    sla_compliance_rate = Column(Float, default=0.0)
    
    # Configuration
    capabilities = Column(JSON, default={}) # e.g. ["high_risk", "legal", "skip_tracing"]
    
    # Relationships
    cases = relationship("Case", back_populates="dca")
    users = relationship("User", secondary="dca_users") # Agents belonging to this DCA

# Association table for DCA Agents
from sqlalchemy import Table, Integer, ForeignKey
from backend.app.models.base import Base

dca_users = Table('dca_users', Base.metadata,
    Column('dca_id', Integer, ForeignKey('dcas.id')),
    Column('user_id', Integer, ForeignKey('users.id'))
)
