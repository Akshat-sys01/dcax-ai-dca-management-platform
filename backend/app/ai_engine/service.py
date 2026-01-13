from sqlalchemy.orm import Session
from backend.app.models.case import Case, CaseState, CasePriority
from backend.app.ai_engine.models import (
    PrioritizationModel, RecoveryModel, TimeEstimator, 
    NLPProcessor, DCAScorer, ActionRecommender
)
from backend.app.models.dca import DCA
from datetime import datetime

class AIDecisionService:
    def __init__(self):
        self.priority_model = PrioritizationModel()
        self.recovery_model = RecoveryModel()
        self.time_model = TimeEstimator()
        self.nlp_model = NLPProcessor()
        self.dca_scorer = DCAScorer()
        self.nba_engine = ActionRecommender()

    def score_case(self, db: Session, case: Case):
        """
        Enrich a NEW case with AI predictions (Enterprise Stack).
        """
        # Feature Engineering (Stubbed for now, normally computed from DataLake)
        features = {
            "amount": case.invoice.amount_due if case.invoice else 0,
            "risk_score": case.customer.risk_score if case.customer else 0.5,
            "ageing": (datetime.utcnow().date() - case.invoice.due_date).days if case.invoice else 0,
            "history_score": 0.5 # Placeholder
        }
        
        # 1. Prioritization (XGBoost)
        priority, risk_score, feat_imp = self.priority_model.predict(features)
        case.priority = priority
        
        # 2. Recovery Pred (Survival Analysis)
        prob, curve, exp_val = self.recovery_model.predict(features)
        case.predicted_recovery_prob = prob
        
        # 3. Time Estimator (Quantile Regression)
        p50, p90 = self.time_model.predict(features)
        case.predicted_recovery_days = p50
        
        # 4. Next Best Action (RL Initialization)
        case_state = {
            "risk_score": risk_score,
            "days_since_last_contact": 999,
            "status": "NEW"
        }
        action, action_conf, policy_info = self.nba_engine.predict(case_state)
        case.next_best_action = action
        
        # 5. Store Rich Rationale
        case.ai_rationale = {
            # Meta
            "model_version": "2.0-Ent",
            "timestamp": datetime.utcnow().isoformat(),
            
            # Prioritization
            "risk_score": risk_score,
            "feature_importance": feat_imp,
            
            # Recovery
            "survival_curve": curve, # [t=0, t=10...]
            "expected_cash_value": exp_val,
            
            # Time
            "p50_days": p50,
            "p90_days": p90,
            
            # NBA
            "initial_action_confidence": action_conf,
            "policy_info": policy_info
        }
        
        case.state = CaseState.SCORED
        db.add(case)
        # Commit handled by caller

    def analyze_notes(self, db: Session, case: Case, notes: str):
        """
        Run NLP on case notes and update signals.
        """
        tags, risk_sig, conf = self.nlp_model.predict(notes)
        
        # Update Case Fields
        current_tags = case.nlp_tags or []
        case.nlp_tags = list(set(current_tags + tags))
        
        # Update rationale with latest NLP insight
        rationale = dict(case.ai_rationale or {})
        rationale["latest_nlp"] = {
            "risk_signal": risk_sig,
            "confidence": conf,
            "extracted_at": datetime.utcnow().isoformat()
        }
        case.ai_rationale = rationale
        
        db.add(case)
        db.commit() # Save NLP results immediately

    def update_dca_health(self, db: Session, dca: DCA):
        """
        Recalculate DCA Health Score based on performance.
        """
        metrics = {
            "recovery_rate": dca.recovery_rate_30d,
            "sla_compliance": dca.sla_compliance_rate,
            "cases_handled": 50, # Stub
            "complaints_count": 0
        }
        score = self.dca_scorer.predict(metrics)
        dca.current_health_score = score
        db.add(dca)
        # Commit by caller

    def recommend_dca(self, db: Session, case: Case) -> DCA:
        """
        Smart Routing: Find best DCA using Health Score & Specialization.
        """
        dcas = db.query(DCA).all()
        if not dcas:
            return None
            
        best_dca = None
        best_score = -999
        
        for dca in dcas:
            # Base selection on Dynamic Health Score
            score = dca.current_health_score
            
            # Matching Logic
            if case.priority == CasePriority.CRITICAL and score > 80:
                score += 20 # Prefer healthy DCAs for critical cases
                
            if getattr(case, 'priority', '') == CasePriority.LOW:
                 # For low priority, maybe cost matters more (simulated by inverse health?)
                 # For now, just lower weight
                 pass
                
            if score > best_score:
                best_score = score
                best_dca = dca
                
        return best_dca

ai_service = AIDecisionService()
