from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from pydantic import BaseModel
from datetime import datetime

from backend.app.api import deps
from backend.app.models.case import Case, CaseState, Invoice, Customer, ActionLog
from backend.app.models.user import User
from backend.app.workflow.engine import CaseWorkflowEngine, WorkflowException
from backend.app.ai_engine.service import ai_service
from backend.app.sla.watchdog import SLAWatchdog

router = APIRouter()

# --- Pydantic Schemas ---
class InvoiceCreate(BaseModel):
    invoice_number: str
    amount: float
    due_date: str # YYYY-MM-DD
    customer_id: str
    customer_name: str

class ActionCreate(BaseModel):
    action_type: str
    details: Dict[str, Any]

class TransitionCreate(BaseModel):
    target_state: str
    reason: str

# --- Endpoints ---

@router.post("/ingest", response_model=Dict[str, Any])
def ingest_invoice(invoice: InvoiceCreate, background_tasks: BackgroundTasks, db: Session = Depends(deps.get_db)):
    """
    Simulates receiving an invoice from ERP.
    Creates Customer (if new), Invoice, and Case.
    Triggers AI Scoring in background.
    """
    # 1. Get/Create Customer
    customer = db.query(Customer).filter(Customer.external_id == invoice.customer_id).first()
    if not customer:
        customer = Customer(
            external_id=invoice.customer_id,
            name=invoice.customer_name
        )
        db.add(customer)
        db.flush() # Get ID
    
    # 2. Create Invoice
    new_invoice = Invoice(
        invoice_number=invoice.invoice_number,
        amount_due=invoice.amount,
        due_date=datetime.strptime(invoice.due_date, "%Y-%m-%d").date()
    )
    
    # 3. Create Case
    new_case = Case(
        state=CaseState.NEW,
        customer=customer,
        invoice=new_invoice
    )
    db.add(new_case)
    db.commit()
    db.refresh(new_case)
    
    # 4. Trigger AI Service (could be background task)
    ai_service.score_case(db, new_case)
    
    # 5. Assign Logic (Auto-Allocated)
    recommended_dca = ai_service.recommend_dca(db, new_case)
    if recommended_dca:
        CaseWorkflowEngine.transition_case(
            db, new_case.id, CaseState.ALLOCATED, None, 
            "AI Auto-Allocation", 
            {"dca_id": recommended_dca.id, "dca_name": recommended_dca.name}
        )
        new_case.dca_id = recommended_dca.id
    
    db.commit() # Ensure Scoring and Allocation are saved
    db.refresh(new_case)

    return {"status": "ingested", "case_id": new_case.id, "state": new_case.state}

@router.get("/cases")
def get_cases(state: Optional[str] = None, db: Session = Depends(deps.get_db)):
    query = db.query(Case)
    if state:
        query = query.filter(Case.state == state)
    return query.all()

@router.get("/cases/{case_id}")
def get_case_detail(case_id: int, db: Session = Depends(deps.get_db)):
    case = db.query(Case).filter(Case.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    return case

@router.post("/cases/{case_id}/action")
def log_action_endpoint(case_id: int, action: ActionCreate, db: Session = Depends(deps.get_db)):
    """
    Agent logs a call, email, or note.
    """
    CaseWorkflowEngine.log_action(db, case_id, None, action.action_type, action.details) # Actor ID hardcoded None for now
    
    # Enterprise NLP Hook: Analyze notes for risk signals
    notes = action.details.get("notes")
    if notes:
        case = db.query(Case).filter(Case.id == case_id).first()
        if case:
            ai_service.analyze_notes(db, case, notes)

    db.commit()
    return {"status": "logged"}

@router.post("/cases/{case_id}/transition")
def transition_state_endpoint(case_id: int, trans: TransitionCreate, db: Session = Depends(deps.get_db)):
    """
    Manual state change (e.g. Agent marks PTP).
    """
    try:
        new_state = CaseState[trans.target_state]
        updated_case = CaseWorkflowEngine.transition_case(
            db, case_id, new_state, None, trans.reason
        )
        db.commit()
        return updated_case
    except KeyError:
        raise HTTPException(status_code=400, detail="Invalid state")
    except WorkflowException as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/admin/run-sla-check")
def run_sla_check(db: Session = Depends(deps.get_db)):
    """
    Manually trigger the watchdog for demo purposes.
    """
    escalated = SLAWatchdog.check_and_escalate(db)
    db.commit()
    return {"escalated_count": len(escalated), "case_ids": escalated}
