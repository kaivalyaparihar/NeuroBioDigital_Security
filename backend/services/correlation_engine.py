"""
NBDS Adaptive Correlation Engine (ACE) v2.1
Cross-domain threat intelligence with:
- Confidence score justification
- Attack classification layer
- Recommended action engine
- Trend analysis
- Explainable AI synthesis
"""
#backend\services\correlation_engine.py


import json
import os
from datetime import datetime

DOMAIN_WEIGHTS = {"neuro": 0.3, "bio": 0.3, "digital": 0.4}

IMPACT_MATRIX = {
    ("neuro", "digital"): 1.5,
    ("bio", "digital"): 1.4,
    ("neuro", "bio"): 1.3,
    ("bio", "digital", "neuro"): 2.0,
}

# Attack Scenario Definitions (Critical for Viva/Theory Defense)
ATTACK_SCENARIOS = {
    "neuro_digital": {
        "type": "Neuro-Digital Hijacking",
        "description": "Simultaneous neural signal interference and digital system breach indicating coordinated cyber-physical attack.",
        "vector": "Cognitive manipulation paired with infrastructure compromise",
    },
    "bio_digital": {
        "type": "Bio-Digital Breach",
        "description": "Biological pathogen signature matched with unauthorized digital access suggesting bio-data exfiltration.",
        "vector": "Genomic data theft paired with network intrusion",
    },
    "neuro_bio": {
        "type": "Cognitive Signal Injection",
        "description": "Neuro-bio synchronization anomaly suggesting synthetic cognitive manipulation via biological vectors.",
        "vector": "Neural stimulation paired with bio-agent deployment",
    },
    "all_domains": {
        "type": "Unified Multi-Domain Assault",
        "description": "Full-spectrum compromise across all three domains representing the highest threat classification.",
        "vector": "Coordinated multi-vector attack across cyber-physical boundaries",
    },
    "digital_multimodal": {
        "type": "Multi-Modal Deepfake Attack",
        "description": "Multiple digital media channels show manipulation artifacts suggesting coordinated deepfake campaign.",
        "vector": "Audio + Video + Image manipulation for social engineering",
    },
}

# Recommended Action Mappings
RECOMMENDED_ACTIONS = {
    "CRITICAL": {
        "Unified Multi-Domain Assault": "IMMEDIATE: Isolate all affected systems. Initiate full biometric quarantine. Activate emergency incident response team. Preserve all telemetry for forensic analysis.",
        "Neuro-Digital Hijacking": "URGENT: Disconnect neural interfaces. Isolate affected network subnet. Deploy cognitive baseline reset protocol.",
        "Bio-Digital Breach": "URGENT: Initiate biological containment protocol. Quarantine affected data stores. Alert biosecurity team.",
        "Multi-Modal Deepfake Attack": "URGENT: Suspend affected media channels. Activate deepfake verification pipeline. Issue organization-wide alert.",
        "default": "IMMEDIATE: Full system isolation recommended. Engage incident response team. Preserve all logs.",
    },
    "HIGH": {
        "default": "ELEVATED: Increase monitoring frequency. Restrict access to affected domains. Prepare incident response standby.",
    },
    "MEDIUM": {
        "default": "ADVISORY: Enhanced logging enabled. Review access patterns. Schedule security audit within 24 hours.",
    },
    "LOW": {
        "default": "NOMINAL: Continue standard monitoring. No immediate action required.",
    },
}

LOG_FILE = os.path.join(os.path.dirname(__file__), '..', 'data', 'threat_logs.json')


def correlate_threats(neuro_data, bio_data, digital_data):
    """
    Adaptive Cross-Domain Threat Intelligence Engine (v2.1).
    Uses formal Correlation Matrix, Adaptive Weighting, Confidence Justification,
    Attack Classification, and Recommended Action generation.
    """
    n_score = min(100, max(0, neuro_data['threat_score']))
    b_score = min(100, max(0, bio_data['threat_score']))
    d_score = min(100, max(0, digital_data['threat_score']))

    # Identify active domains (score > 40)
    active_domains = []
    if n_score > 40: active_domains.append("neuro")
    if b_score > 40: active_domains.append("bio")
    if d_score > 40: active_domains.append("digital")

    # Weighted base score
    weighted_base = (n_score * DOMAIN_WEIGHTS['neuro'] +
                     b_score * DOMAIN_WEIGHTS['bio'] +
                     d_score * DOMAIN_WEIGHTS['digital'])

    # Impact Matrix Multiplier
    multiplier = 1.0
    active_tuple = tuple(sorted(active_domains))
    if active_tuple in IMPACT_MATRIX:
        multiplier = IMPACT_MATRIX[active_tuple]

    # Trend Analysis
    trend, history = _analyze_trend(weighted_base * multiplier)

    # Escalation: if >=2 domains active AND trend INCREASING
    if len(active_domains) >= 2 and trend == "INCREASING":
        multiplier += 0.2

    final_score = min(100, int(weighted_base * multiplier))

    # Risk Level
    if final_score > 80: risk_level = "CRITICAL"
    elif final_score > 60: risk_level = "HIGH"
    elif final_score > 30: risk_level = "MEDIUM"
    else: risk_level = "LOW"

    # Attack Classification
    attack_type = _classify_attack(active_domains, neuro_data, bio_data, digital_data)

    # Correlation Reasoning (XAI Synthesis)
    correlation_reason = _generate_correlation_reason(active_domains, attack_type)

    # Confidence Score + Justification
    confidence_score, confidence_justification = _compute_confidence(
        neuro_data, bio_data, digital_data, active_domains, history
    )

    # Recommended Action
    recommended_action = _get_recommended_action(risk_level, attack_type)

    # Processing time aggregation
    proc_times = {
        "neuro_ms": neuro_data.get('processing_time_ms', 0),
        "bio_ms": bio_data.get('processing_time_ms', 0),
        "digital_ms": digital_data.get('processing_time_ms', 0),
    }

    # Log entry
    log_entry = {
        "timestamp": datetime.now().isoformat(),
        "domains_active": active_domains,
        "neuro_score": n_score,
        "bio_score": b_score,
        "digital_score": d_score,
        "final_score": final_score,
        "risk_level": risk_level,
        "attack_type": attack_type,
        "confidence_score": confidence_score,
        "correlation_reason": correlation_reason,
        "recommended_action": recommended_action,
        "trend": trend,
    }
    _save_threat_log(log_entry)

    return {
        "final_threat_score": final_score,
        "correlation_score": int(len(active_domains) * 33.3),
        "multi_domain_attack_detected": len(active_domains) >= 2,
        "risk_level": risk_level,
        "attack_type": attack_type,
        "confidence_score": confidence_score,
        "confidence_justification": confidence_justification,
        "correlation_reason": correlation_reason,
        "recommended_action": recommended_action,
        "trend": trend,
        "history": (history + [log_entry])[-15:],
        "processing_time_per_domain": proc_times,
        "summary": {
            "neuro": {
                "score": n_score,
                "reason": neuro_data['reason_for_detection'],
                "confidence": neuro_data.get('confidence', 0),
                "attack_type": neuro_data.get('attack_type', 'N/A'),
                "data_source": neuro_data.get('data_source', 'Simulated'),
                "anomaly_breakdown": neuro_data.get('anomaly_breakdown', {}),
            },
            "bio": {
                "score": b_score,
                "reason": bio_data['reason_for_detection'],
                "confidence": bio_data.get('confidence', 0),
                "attack_type": bio_data.get('attack_type', 'N/A'),
                "data_source": bio_data.get('data_source', 'Simulated'),
                "anomaly_breakdown": bio_data.get('anomaly_breakdown', {}),
            },
            "digital": {
                "score": d_score,
                "reason": digital_data['reason_for_detection'],
                "confidence": digital_data.get('confidence', 0),
                "attack_type": digital_data.get('attack_type', 'N/A'),
                "data_source": digital_data.get('data_source', 'Simulated'),
                "anomaly_breakdown": digital_data.get('anomaly_breakdown', {}),
            },
        }
    }


def _classify_attack(active_domains, neuro_data, bio_data, digital_data):
    """Classify the attack type based on active domains and sub-analyzer outputs."""
    if len(active_domains) == 3:
        return ATTACK_SCENARIOS["all_domains"]["type"]
    if "neuro" in active_domains and "digital" in active_domains:
        return ATTACK_SCENARIOS["neuro_digital"]["type"]
    if "bio" in active_domains and "digital" in active_domains:
        return ATTACK_SCENARIOS["bio_digital"]["type"]
    if "neuro" in active_domains and "bio" in active_domains:
        return ATTACK_SCENARIOS["neuro_bio"]["type"]

    # Check for multi-modal digital attack
    digital_attack = digital_data.get('attack_type', 'None')
    if digital_attack in ("Hybrid Multi-Modal Attack", "Multi-Modal Deepfake Attack"):
        return ATTACK_SCENARIOS["digital_multimodal"]["type"]

    # Single-domain classifications
    if "neuro" in active_domains:
        return neuro_data.get('attack_type', 'Neuro Signal Anomaly')
    if "bio" in active_domains:
        return bio_data.get('attack_type', 'Bio-Sequence Injection')
    if "digital" in active_domains:
        return digital_data.get('attack_type', 'Log-Based Intrusion')

    return "None"


def _generate_correlation_reason(active_domains, attack_type):
    """Generate XAI correlation reasoning."""
    if len(active_domains) == 3:
        return ATTACK_SCENARIOS["all_domains"]["description"]
    for key, scenario in ATTACK_SCENARIOS.items():
        if scenario["type"] == attack_type:
            return scenario["description"]
    if len(active_domains) == 2:
        return f"Moderate cross-domain correlation: Linked anomalies across {active_domains[0]} and {active_domains[1]} domains."
    if len(active_domains) == 1:
        return f"Single-domain anomaly detected in {active_domains[0]} domain. Monitoring for escalation."
    return "No cross-domain correlation detected. System operational parameters nominal."


def _compute_confidence(neuro_data, bio_data, digital_data, active_domains, history):
    """Compute confidence score with justification layer."""
    factors = []

    # Factor 1: Domain agreement
    domain_scores = [neuro_data['threat_score'], bio_data['threat_score'], digital_data['threat_score']]
    agreement = 1.0 - (max(domain_scores) - min(domain_scores)) / 100.0
    factors.append(("Domain Agreement", round(agreement, 3)))

    # Factor 2: Anomaly strength
    avg_score = sum(domain_scores) / 3.0
    strength = min(1.0, avg_score / 80.0)
    factors.append(("Anomaly Strength", round(strength, 3)))

    # Factor 3: Sub-analyzer confidence agreement
    sub_confs = [
        neuro_data.get('confidence', 0.5),
        bio_data.get('confidence', 0.5),
        digital_data.get('confidence', 0.5),
    ]
    avg_sub_conf = sum(sub_confs) / 3.0
    factors.append(("Sub-Analyzer Confidence", round(avg_sub_conf, 3)))

    # Factor 4: Recurrence from logs
    recurrence = 0.0
    if len(history) >= 3:
        recent_active = sum(1 for h in history[-5:] if h.get('final_score', 0) > 40)
        recurrence = min(1.0, recent_active / 5.0)
    factors.append(("Historical Recurrence", round(recurrence, 3)))

    # Weighted confidence
    confidence = round(min(1.0, agreement * 0.25 + strength * 0.3 + avg_sub_conf * 0.3 + recurrence * 0.15), 3)

    # Justification
    justification_parts = [f"{name}: {val:.2f}" for name, val in factors]
    if confidence >= 0.8:
        verdict = "High confidence"
    elif confidence >= 0.5:
        verdict = "Moderate confidence"
    else:
        verdict = "Low confidence"

    active_count = len(active_domains)
    justification = f"{verdict} ({confidence:.2f}) based on: {', '.join(justification_parts)}. {active_count} domain(s) active."

    return confidence, justification


def _get_recommended_action(risk_level, attack_type):
    """Generate recommended response action based on risk and attack type."""
    level_actions = RECOMMENDED_ACTIONS.get(risk_level, RECOMMENDED_ACTIONS["LOW"])
    return level_actions.get(attack_type, level_actions.get("default", "Continue monitoring."))


def _analyze_trend(current_score):
    """Analyze threat trajectory using historical logs."""
    trend = "STABLE"
    history = []
    if os.path.exists(LOG_FILE):
        try:
            with open(LOG_FILE, 'r') as f:
                history = json.load(f)
            if len(history) >= 3:
                avg_past = sum(h['final_score'] for h in history[-3:]) / 3
                if current_score > avg_past + 10:
                    trend = "INCREASING"
                elif current_score < avg_past - 10:
                    trend = "DECREASING"
        except Exception:
            pass
    return trend, history


def _save_threat_log(entry):
    """Saves the threat intelligence entry to a persistent JSON log file."""
    logs = []
    os.makedirs(os.path.dirname(LOG_FILE), exist_ok=True)
    if os.path.exists(LOG_FILE):
        try:
            with open(LOG_FILE, 'r') as f:
                logs = json.load(f)
        except Exception:
            logs = []
    logs.append(entry)
    logs = logs[-100:]
    with open(LOG_FILE, 'w') as f:
        json.dump(logs, f, indent=4)
