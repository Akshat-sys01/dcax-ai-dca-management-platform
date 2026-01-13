from sqlalchemy import Column, String, Float, Integer, ForeignKey, DateTime, Enum, JSON, Date
from sqlalchemy.orm import relationship
import enum
from datetime import datetime
from backend.app.models.base import TimeStampedModel

class CaseState(str, enum.Enum):
    NEW = "NEW"
    SCORED = "SCORED"
    ALLOCATED = "ALLOCATED"
    IN_PROGRESS = "IN_PROGRESS"
    PROMISE_TO_PAY = "PROMISE_TO_PAY"
    BROKEN_PTP = "BROKEN_PTP"
    ESCALATED = "ESCALATED"
    RESOLVED = "RESOLVED"
    UNRECOVERABLE = "UNRECOVERABLE"

class CasePriority(str, enum.Enum):
    CRITICAL = "CRITICAL"
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"
    LOW = "LOW"

class Customer(TimeStampedModel):
    __tablename__ = "customers"
    
    external_id = Column(String, unique=True, index=True, nullable=False) # ERP ID
    name = Column(String, nullable=False)
    email = Column(String)
    phone = Column(String)
    risk_score = Column(Float, default=0.0) # Historical risk
    
    cases = relationship("Case", back_populates="customer")

class Invoice(TimeStampedModel):
    __tablename__ = "invoices"
    
    invoice_number = Column(String, unique=True, index=True, nullable=False)
    amount_due = Column(Float, nullable=False)
    due_date = Column(Date, nullable=False)
    currency = Column(String, default="USD")
    original_pdf_url = Column(String) # Link to ERP document
    
    case_id = Column(Integer, ForeignKey("cases.id"), unique=True) # One Case per Invoice usually
    case = relationship("Case", back_populates="invoice")

class Case(TimeStampedModel):
    __tablename__ = "cases"
    
    # State Machine
    state = Column(Enum(CaseState), default=CaseState.NEW, nullable=False, index=True)
    
    # AI Scoring
    priority = Column(Enum(CasePriority), default=CasePriority.MEDIUM)
    predicted_recovery_prob = Column(Float)
    predicted_recovery_days = Column(Integer)
    ai_rationale = Column(JSON) # Explainable AI output
    
    nlp_tags = Column(JSON) # Extracted intent tags
    next_best_action = Column(String) # AI Recommended Action
    
    # Assignment
    dca_id = Column(Integer, ForeignKey("dcas.id"), nullable=True)
    assigned_agent_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # Relationships
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False)
    customer = relationship("Customer", back_populates="cases")
    
    invoice = relationship("Invoice", uselist=False, back_populates="case")
    dca = relationship("DCA", back_populates="cases")
    
    action_logs = relationship("ActionLog", back_populates="case")

class ActionLog(TimeStampedModel):
    __tablename__ = "action_logs"
    
    case_id = Column(Integer, ForeignKey("cases.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True) # None = System/AI Action
    
    action_type = Column(String, nullable=False) # e.g., "STATE_CHANGE", "CALL_LOG", "AI_ASSIGNMENT"
    old_state = Column(String, nullable=True)
    new_state = Column(String, nullable=True)
    
    details = Column(JSON) # Metadata, e.g., "Call duration: 5m", "PTP Date: 2024-01-01"
    
    case = relationship("Case", back_populates="action_logs")
    user = relationship("User")
