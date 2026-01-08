from sqlalchemy.orm import Session
from backend.app.models.case import Case, CaseState, CasePriority
from backend.app.ai_engine.models import PrioritizationModel, RecoveryModel
from backend.app.models.dca import DCA
from datetime import datetime

class AIDecisionService:
    def __init__(self):
        self.priority_model = PrioritizationModel()
        self.recovery_model = RecoveryModel()

    def score_case(self, db: Session, case: Case):
        """
        Enrich a NEW case with AI predictions.
        """
        features = {
            "amount": case.invoice.amount_due if case.invoice else 0,
            "risk_score": case.customer.risk_score if case.customer else 0.5,
            "ageing": (datetime.utcnow().date() - case.invoice.due_date).days if case.invoice else 0
        }
        
        # 1. Prioritization
        priority, conf = self.priority_model.predict(features)
        case.priority = priority
        
        # 2. Recovery Pred
        prob, days = self.recovery_model.predict(features)
        case.predicted_recovery_prob = prob
        case.predicted_recovery_days = days
        
        # 3. Store Rationale
        case.ai_rationale = {
            "priority_confidence": conf,
            "features_used": features,
            "model_version": "v1.0-simulated"
        }
        
        case.state = CaseState.SCORED
        db.add(case)
        # Commit handled by caller

    def recommend_dca(self, db: Session, case: Case) -> DCA:
        """
        Smart Routing: Find best DCA for this specific case.
        """
        dcas = db.query(DCA).all()
        if not dcas:
            return None
            
        # Logic:
        # If High Priority -> Pick Highest Recovery Rate
        # If Low Priority -> Pick Lowest Cost (or Random/Generalist)
        
        best_dca = None
        best_score = -1
        
        for dca in dcas:
            score = dca.recovery_rate_30d
            
            # Bonus for matching specialization (if we had it)
            if case.priority == CasePriority.CRITICAL and dca.current_health_score > 80:
                score += 0.2
                
            if score > best_score:
                best_score = score
                best_dca = dca
                
        return best_dca

ai_service = AIDecisionService()
