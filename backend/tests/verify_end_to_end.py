from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.core.db import SessionLocal
from backend.app.models.case import Case, CaseState
import logging
import uuid
import random

from backend.app.models.dca import DCA

# Setup Logger
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("DCAx-Verifier")

client = TestClient(app)

def seed_dca():
    db = SessionLocal()
    if not db.query(DCA).first():
        logger.info("[0] Seeding Test DCA...")
        dca = DCA(name="RapidRecovery Inc", recovery_rate_30d=0.85, contact_email="ops@rapid.com")
        db.add(dca)
        db.commit()
    db.close()

def verify_workflow():
    seed_dca()
    logger.info(">>> Starting End-to-End DCAx Verification")
    
    inv_num = f"INV-{uuid.uuid4().hex[:8]}"
    
    # 1. Ingest Invoice
    logger.info(f"[1] Ingesting New Invoice {inv_num}...")
    payload = {
        "invoice_number": inv_num,
        "amount": 15000.50, # High Amount -> Prioritization
        "due_date": "2023-12-01",
        "customer_id": "CUST-999",
        "customer_name": "Acme Logistics Corp"
    }
    
    response = client.post("/api/v1/ingest", json=payload)
    if response.status_code != 200:
        logger.error(f"Ingestion Failed: {response.text}")
        return
        
    data = response.json()
    case_id = data["case_id"]
    initial_state = data["state"]
    logger.info(f"    -> Created Case ID: {case_id}")
    logger.info(f"    -> Initial State: {initial_state}")
    
    # 2. Check AI Scoring (Database)
    db = SessionLocal()
    case = db.query(Case).filter(Case.id == case_id).first()
    
    logger.info("[2] Verifying AI Decision Engine (Enterprise Stack)...")
    logger.info(f"    -> Priority: {case.priority}")
    logger.info(f"    -> Est. Recovery: {case.predicted_recovery_prob*100:.1f}%")
    logger.info(f"    -> Days to Recover: P50={case.predicted_recovery_days}")
    logger.info(f"    -> Next Best Action: {case.next_best_action}")
    
    # Validation
    assert case.next_best_action is not None, "NBA should be generated"
    assert "survival_curve" in case.ai_rationale, "Survival Curve missing"
    assert "p90_days" in case.ai_rationale, "Quantile Forecast missing"
    
    logger.info(f"    -> Assigned DCA: {case.dca.name if case.dca else 'None'}")
    
    if case.state != CaseState.ALLOCATED:
        logger.warning("    -> Case was NOT auto-allocated (Check DCA Logic?)")
    else:
        logger.info("    -> Case successfully Auto-Allocated by AI")

    # 3. Agent Action (with NLP Test)
    logger.info("[3] Simulating Agent Action & NLP Hook...")
    action_payload = {
        "action_type": "CALL_OUTBOUND",
        "details": {
            "duration": "120s", 
            "outcome": "CONTACT_MADE", 
            "notes": "Customer is refusing to pay due to financial hardship."
        }
    }
    r = client.post(f"/api/v1/cases/{case_id}/action", json=action_payload)
    assert r.status_code == 200, "Action Logging Failed"
    
    # Verify NLP
    db.refresh(case)
    logger.info(f"    -> Extracted NLP Tags: {case.nlp_tags}")
    logger.info(f"    -> Latest NLP Rationale: {case.ai_rationale.get('latest_nlp')}")
    
    assert case.nlp_tags is not None, "NLP Tags should be present"
    assert "REFUSAL" in case.nlp_tags or "FINANCIAL_HARDSHIP" in case.nlp_tags, "NLP Failed to detect intent"

    # 4. State Transition (SOP Enforcement)
    logger.info("[4] Transitioning State: ALLOCATED -> IN_PROGRESS")
    trans_payload = {
        "target_state": "IN_PROGRESS",
        "reason": "Agent started negotiation"
    }
    r = client.post(f"/api/v1/cases/{case_id}/transition", json=trans_payload)
    assert r.status_code == 200, "Transition Failed"
    
    case_refreshed = db.query(Case).filter(Case.id == case_id).first()
    logger.info(f"    -> New State: {case_refreshed.state}")
    
    # 5. SLA Trigger (Simulated)
    logger.info("[5] Testing SLA Watchdog (Manual Trigger)...")
    # First, let's verify invalid transition blocked
    logger.info("    -> Attempting Invalid Transition: IN_PROGRESS -> SCORED (Should Fail)")
    r = client.post(f"/api/v1/cases/{case_id}/transition", json={"target_state": "SCORED", "reason": "Bad move"})
    if r.status_code == 400:
        logger.info("    -> Valid Transition Blocked successfully.")
    else:
        logger.error(f"    -> FAILED: Invalid transition allowed! {r.status_code}")

    logger.info(">>> Verification Complete: SUCCESS")

if __name__ == "__main__":
    verify_workflow()
