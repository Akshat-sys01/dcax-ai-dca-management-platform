from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import List

from backend.app.models.case import Case, CaseState, ActionLog
from backend.app.sla.rules import SLA_RULES
from backend.app.workflow.engine import CaseWorkflowEngine, WorkflowException

class SLAWatchdog:
    
    @staticmethod
    def check_and_escalate(db: Session) -> List[int]:
        """
        Scans all active cases for SLA breaches and executes auto-actions.
        Returns list of escalated case IDs.
        """
        escalated_ids = []
        
        # We only care about active states
        active_states = [s for s in CaseState if s not in [CaseState.RESOLVED, CaseState.UNRECOVERABLE, CaseState.ESCALATED]]
        
        cases = db.query(Case).filter(Case.state.in_(active_states)).all()
        
        for case in cases:
            rule = SLA_RULES.get(case.state)
            if not rule:
                continue
                
            # Calculate time in current state
            # Note: In a real system we'd check action_logs for the last state change timestamp
            # Here we use case.updated_at which is updated on transition
            time_in_state = datetime.utcnow() - case.updated_at
            
            if time_in_state > rule["max_duration"]:
                target_action = rule["action"]
                
                # If target is a State, we transition
                if isinstance(target_action, CaseState) or (isinstance(target_action, str) and target_action in CaseState.__members__):
                    try:
                        print(f"Escalating Case {case.id} due to SLA Breach")
                        CaseWorkflowEngine.transition_case(
                            db=db,
                            case_id=case.id,
                            target_state=target_action,
                            actor_id=None, # System Action
                            reason=rule["reason"],
                            metadata={"sla_breach_duration": str(time_in_state)}
                        )
                        escalated_ids.append(case.id)
                    except WorkflowException as e:
                        print(f"Failed to auto-escalate Case {case.id}: {e}")
                else:
                    # Just Log Alert
                    CaseWorkflowEngine.log_action(
                        db=db,
                        case_id=case.id,
                        actor_id=None,
                        action_type="SLA_WARNING",
                        details={"message": rule["reason"]}
                    )
                    
        return escalated_ids
