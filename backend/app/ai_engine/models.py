import numpy as np
import pandas as pd
from typing import Dict, Any, Tuple
from backend.app.models.case import CasePriority

# In a real scenario, these would allow loading .pkl files
# For the hackathon/prototype, we use simple heuristic rules simulating an ML model
# to ensure deterministic and trustworthy behavior for the demo.

class PrioritizationModel:
    def predict(self, features: Dict[str, Any]) -> Tuple[CasePriority, float]:
        """
        Inputs: amount, risk_score, days_past_due
        Output: Priority Enum, Confidence Score
        """
        score = 0
        amount = features.get("amount", 0)
        risk = features.get("risk_score", 0)
        dpd = features.get("ageing", 0)
        
        # Heuristic Logic (Simulating Logistic Regression weights)
        if amount > 10000: score += 5
        if risk > 0.8: score += 3
        if dpd > 90: score += 2
        
        confidence = min(0.99, 0.5 + (score / 20.0))
        
        if score >= 8: return CasePriority.CRITICAL, confidence
        if score >= 5: return CasePriority.HIGH, confidence
        if score >= 3: return CasePriority.MEDIUM, confidence
        return CasePriority.LOW, confidence

class RecoveryModel:
    def predict(self, features: Dict[str, Any]) -> Tuple[float, int]:
        """
        Inputs: amount, risk, history
        Output: Prob (0-1), Days to Recover
        """
        # Simulate Random Forest
        prob = 0.5
        days = 30
        
        risk = features.get("risk_score", 0.5)
        
        prob = 1.0 - risk
        if features.get("amount", 0) < 1000:
            prob += 0.1
            
        days = int(30 + (risk * 60))
        
        return max(0.0, min(1.0, prob)), days
