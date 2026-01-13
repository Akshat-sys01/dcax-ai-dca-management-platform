import numpy as np
import pandas as pd
from typing import Dict, Any, Tuple, List, Optional
from backend.app.models.case import CasePriority

# Enterprise-grade stub: In production, these would be loaded from .pkl / MLflow
# We use scikit-learn style interfaces and realistic heuristics for the demo.

class PrioritizationModel:
    """
    Gradient Boosted Decision Tree (XGBoost/LightGBM style) for Case Prioritization.
    Predicts risk score and maps to priority bands.
    """
    def __init__(self):
        self.model_name = "XGBoost_Priority_v2.1"
        # Simulated feature importance
        self.feature_importance = {
            "amount_due": 0.35,
            "risk_score": 0.25,
            "days_past_due": 0.20,
            "payment_history": 0.15,
            "region_risk": 0.05
        }

    def predict(self, features: Dict[str, Any]) -> Tuple[CasePriority, float, Dict[str, Any]]:
        """
        Input: Case features
        Output: (Priority Enum, Risk Score (0-1), Feature Contributions)
        """
        amount = features.get("amount", 0)
        risk = features.get("risk_score", 0.5)
        dpd = features.get("ageing", 0)
        history_score = features.get("history_score", 0.5) # 0=bad, 1=good

        # Non-linear scoring logic (simulating Tree ensembles)
        raw_score = 0.0
        
        # Branch 1: High Value
        if amount > 5000:
            raw_score += 0.4
            if dpd > 60:
                raw_score += 0.3 # High value + old = very critical
        
        # Branch 2: High Risk Customer
        if risk > 0.75:
            raw_score += 0.2
            if history_score < 0.3:
                raw_score += 0.2 # Serial defaulter
        
        # Branch 3: Ageing decay
        if dpd < 30:
            raw_score -= 0.1 # Fresh debt is lower priority than aging critical ones (sometimes)
        elif dpd > 90:
            raw_score += 0.15

        # Sigmoid-ish squash
        final_risk = 1 / (1 + np.exp(-(raw_score * 3 - 1)))  # Normalize roughly 0-1
        
        # Banding
        if final_risk >= 0.85:
            priority = CasePriority.CRITICAL
        elif final_risk >= 0.65:
            priority = CasePriority.HIGH
        elif final_risk >= 0.35:
            priority = CasePriority.MEDIUM
        else:
            priority = CasePriority.LOW

        # Explainability (SHAP-style local contributions)
        contributions = {
            "amount_impact": "+High" if amount > 5000 else "-Low",
            "risk_impact": f"{risk:.2f}",
            "ageing_impact": f"{dpd} days"
        }

        return priority, float(final_risk), contributions

class RecoveryModel:
    """
    Survival Analysis Model (Cox PH / XGBoost Survival).
    Predicts probability of recovery over time (Survival Curve).
    """
    def __init__(self):
        self.model_name = "CoxPH_Recovery_v1.0"

    def predict(self, features: Dict[str, Any]) -> Tuple[float, List[float], float]:
        """
        Input: Case features
        Output: (Prob Recovery (Total), Survival Curve [t=0..t=90], Expected Value)
        """
        risk = features.get("risk_score", 0.5)
        amount = features.get("amount", 0)
        
        # Base baseline hazard (simulated)
        # Higher risk = faster drop in recovery probability
        base_prob = 0.95
        decay_rate = 0.01 + (risk * 0.05) # Risk accelerates decay
        
        if amount > 10000:
            decay_rate += 0.01 # Harder to collect large sums quickly

        survival_curve = []
        for day in range(0, 91, 10): # 0, 10, ... 90
            prob_at_t = base_prob * np.exp(-decay_rate * (day / 10.0))
            survival_curve.append(round(prob_at_t, 3))

        overall_recovery_prob = survival_curve[-1] # Prob at 90 days
        expected_cash_value = overall_recovery_prob * amount

        return float(overall_recovery_prob), survival_curve, float(expected_cash_value)

class TimeEstimator:
    """
    Quantile Regression Forest.
    Predicts P50 (Median) and P90 (Worst-case) days to recover.
    """
    def __init__(self):
        self.model_name = "QuantileRF_Time_v1.0"

    def predict(self, features: Dict[str, Any]) -> Tuple[int, int]:
        """
        Input: Features
        Output: (P50 Days, P90 Days)
        """
        risk = features.get("risk_score", 0.5)
        dpd = features.get("ageing", 0)
        
        # Base days
        base_days = 15
        
        # Factors
        risk_factor = risk * 40 # Up to +40 days
        ageing_factor = dpd * 0.2 # Existing age drags it out
        
        p50 = int(base_days + risk_factor + ageing_factor)
        
        # Uncertainty spread (wider for high risk)
        uncertainty = 10 + (risk * 30)
        p90 = int(p50 + uncertainty)
        
        return p50, p90

class NLPProcessor:
    """
    Transformer-based Intent Tagging (FinBERT/MiniLM).
    Extracts intent tags and risk signals from unstructured text.
    """
    def __init__(self):
        self.model_name = "FinBERT_Intent_v3.0"
        self.intents = {
            "financial_hardship": ["lost job", "bankrupt", "no money", "poor", "cant pay", "financial hardship", "hardship"],
            "refusal": ["wont pay", "sue me", "harassment", "stop calling", "refusing to pay", "refuse"],
            "promise_to_pay": ["will pay", "next week", "check in mail", "tomorrow", "plan to pay"],
            "dispute": ["wrong amount", "not mine", "fraud", "dispute"]
        }

    def predict(self, text: str) -> Tuple[List[str], float, float]:
        """
        Input: Text notes
        Output: (Tags, Risk Signal (-1 to 1), Confidence)
        """
        text = text.lower()
        found_tags = []
        risk_signal = 0.0
        
        # Simulated Transformer Attention (Keyword matching for stub)
        for intent, keywords in self.intents.items():
            for kw in keywords:
                if kw in text:
                    found_tags.append(intent.upper())
                    
                    if intent == "refusal":
                        risk_signal += 0.8
                    elif intent == "financial_hardship":
                        risk_signal += 0.5
                    elif intent == "promise_to_pay":
                        risk_signal -= 0.6 # Good sign
        
        # Confidence logic
        if found_tags:
            confidence = 0.92 # High confidence if matched
        else:
            confidence = 0.3 # Low confidence fallback
            
        return list(set(found_tags)), min(1.0, max(-1.0, risk_signal)), confidence

class DCAScorer:
    """
    Multi-factor Scoring + Contextual Bandits.
    Dynamic DCA Health Score (0-100).
    """
    def __init__(self):
        self.model_name = "ContextualBandit_DCA_v1"

    def predict(self, metrics: Dict[str, float]) -> float:
        """
        Input: Historical Metrics
        Output: Health Score (0-100)
        """
        rec_rate = metrics.get("recovery_rate", 0) # 0-1
        sla_comp = metrics.get("sla_compliance", 0) # 0-1
        complaints = metrics.get("complaints_count", 0)
        
        # Base score
        score = (rec_rate * 50) + (sla_comp * 40)
        
        # Penalties
        score -= (complaints * 5)
        
        # Bandit Exploration Bonus (Simulated)
        # Give a slight boost to new/unknown segments to gather data
        if metrics.get("cases_handled", 0) < 10:
            score += 10 # Exploration bonus
            
        return max(0.0, min(100.0, score))

class ActionRecommender:
    """
    Reinforcement Learning (MDP) based Next Best Action Engine.
    Policy: Epsilon-Greedy with constraints.
    """
    def __init__(self):
        self.model_name = "RL_NBA_v4.2"
        self.actions = ["SEND_SMS", "SEND_EMAIL", "OUTBOUND_CALL", "WAIT", "OFFER_DISCOUNT", "LEGAL_NOTICE"]
        
    def predict(self, case_state: Dict[str, Any]) -> Tuple[str, float, Dict[str, Any]]:
        """
        Input: Case state (risk, time_in_state, last_action, etc.)
        Output: (Action, Confidence, PolicyInfo)
        """
        risk = case_state.get("risk_score", 0.5)
        # ageing = case_state.get("ageing", 0)
        days_since_last = case_state.get("days_since_last_contact", 999)
        current_status = case_state.get("status", "NEW")
        
        # Policy Constraints (Safety Layer)
        allowed_actions = self.actions.copy()
        
        if risk < 0.3:
            if "LEGAL_NOTICE" in allowed_actions: allowed_actions.remove("LEGAL_NOTICE")
        
        if days_since_last < 2:
            allowed_actions = ["WAIT"] # Don't spam
            
        if current_status == "PROMISE_TO_PAY":
            allowed_actions = ["WAIT"] # Wait for payment
            
        # RL Value Function Approximation (Simulated)
        # We assign scores to actions based on state to simulate Q-values
        
        q_values = {}
        for action in allowed_actions:
            q = 0.5 # Base
            
            if action == "WAIT":
                if days_since_last < 3: q += 0.4
                else: q -= 0.2
            
            if action == "OUTBOUND_CALL":
                if risk > 0.7: q += 0.3 # High risk needs human touch
                else: q -= 0.1 # Expensive for low risk
                
            if action == "SEND_SMS":
                q += 0.1 # Cheap and effective generally
                
            if action == "LEGAL_NOTICE":
                if risk > 0.9: q += 0.5
                else: q = -1.0 # Negative reward if used exclusively
                
            q_values[action] = q
            
        # Select Best Action
        best_action = max(q_values, key=q_values.get)
        confidence = min(0.95, 0.4 + (q_values[best_action] / 2))
        
        policy_info = {
            "q_values": q_values,
            "constraint_active": len(allowed_actions) < len(self.actions)
        }
        
        return best_action, float(confidence), policy_info

