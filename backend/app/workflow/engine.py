from sqlalchemy.orm import Session
from backend.app.models.case import Case, CaseState, ActionLog
from backend.app.models.user import User
from datetime import datetime
from typing import Optional, Dict, Any

class WorkflowException(Exception):
    pass

class CaseWorkflowEngine:
    """
    Enforces the SOP State Machine and Governance Logging.
    """
    
    # Valid Transitions Map (SOP Enforcement)
    VALID_TRANSITIONS = {
        CaseState.NEW: [CaseState.SCORED],
        CaseState.SCORED: [CaseState.ALLOCATED],
        CaseState.ALLOCATED: [CaseState.IN_PROGRESS, CaseState.ESCALATED], # Immediate escalation possible
        CaseState.IN_PROGRESS: [CaseState.PROMISE_TO_PAY, CaseState.ESCALATED, CaseState.RESOLVED, CaseState.UNRECOVERABLE],
        CaseState.PROMISE_TO_PAY: [CaseState.RESOLVED, CaseState.BROKEN_PTP],
        CaseState.BROKEN_PTP: [CaseState.ESCALATED, CaseState.IN_PROGRESS], # Can loop back to negotation
        CaseState.ESCALATED: [CaseState.ALLOCATED, CaseState.RESOLVED, CaseState.UNRECOVERABLE], # Re-assign or close
        CaseState.RESOLVED: [], # Terminal
        CaseState.UNRECOVERABLE: [] # Terminal
    }

    @staticmethod
    def transition_case(
        db: Session, 
        case_id: int, 
        target_state: CaseState, 
        actor_id: Optional[int], 
        reason: str,
        metadata: Dict[str, Any] = {}
    ) -> Case:
        """
        Executes a state transition with strict validation and audit logging.
        """
        case = db.query(Case).filter(Case.id == case_id).first()
        if not case:
            raise WorkflowException(f"Case {case_id} not found")

        current_state = case.state

        # 1. Validation Logic
        if target_state not in CaseWorkflowEngine.VALID_TRANSITIONS.get(current_state, []):
            # Allow Admin Overrides? For now, strict enforcement.
            raise WorkflowException(f"Invalid transition from {current_state} to {target_state}")

        # 2. Execution
        case.state = target_state
        case.updated_at = datetime.utcnow()
        
        # 3. Governance: Audit Log (Immutable)
        log_entry = ActionLog(
            case_id=case.id,
            user_id=actor_id,
            action_type="STATE_CHANGE",
            old_state=current_state,
            new_state=target_state,
            details={
                "reason": reason,
                "timestamp": datetime.utcnow().isoformat(),
                "metadata": metadata
            }
        )
        db.add(log_entry)
        
        # db.commit() should be handled by the caller (Unit of Work)
        return case

    @staticmethod
    def log_action(
        db: Session,
        case_id: int,
        actor_id: Optional[int],
        action_type: str,
        details: Dict[str, Any]
    ):
        """
        Logs a non-state-changing action (e.g. Call Log, Note, AI Prediction)
        """
        log = ActionLog(
            case_id=case_id,
            user_id=actor_id,
            action_type=action_type,
            details=details,
            old_state=None, # Not a transition
            new_state=None
        )
        db.add(log)
