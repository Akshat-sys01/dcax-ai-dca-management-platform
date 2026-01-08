from datetime import timedelta
from backend.app.models.case import CaseState, CasePriority

# Simple Rule Engine
# State -> Max Duration before Action
SLA_RULES = {
    CaseState.NEW: {
        "max_duration": timedelta(hours=1),
        "action": "ALERT_ADMIN", # Doesn't state change, just alerts
        "reason": "SLA Breach: Case Stuck in NEW"
    },
    CaseState.ALLOCATED: {
        "max_duration": timedelta(hours=4),
        "action": CaseState.ESCALATED,
        "reason": "SLA Breach: Agent failed to action case in 4 hours"
    },
    CaseState.IN_PROGRESS: {
        "max_duration": timedelta(days=5),
        "action": CaseState.ESCALATED,
        "reason": "SLA Breach: No resolution in 5 days"
    },
    CaseState.PROMISE_TO_PAY: {
        "max_duration": timedelta(days=1), # If PTP date passed + 1 day
        "action": CaseState.BROKEN_PTP,
        "reason": "SLA Breach: Payment not received on promised date"
    }
}
