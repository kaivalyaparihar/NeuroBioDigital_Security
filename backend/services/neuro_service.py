"""
NBDS Neuro-Telemetry Anomaly Detection Engine (v2.1)
Hybrid ML (Isolation Forest) + Statistical (Z-Score) anomaly detection.
Supports real EEG CSV ingestion with simulated fallback.
"""
#backend\services\neuro_service.py


import pandas as pd
import numpy as np
import os
import time
from sklearn.ensemble import IsolationForest


def generate_neuro_telemetry(num_samples=100, anomaly=False):
    """Generates high-fidelity simulated EEG signals (Alpha, Beta, Gamma) with realistic noise."""
    t = np.linspace(0, 1, num_samples)
    alpha = 10 * np.sin(2 * np.pi * 10 * t) + np.random.normal(0, 1.2, num_samples)
    beta  = 5  * np.sin(2 * np.pi * 20 * t) + np.random.normal(0, 0.8, num_samples)
    gamma = 2  * np.sin(2 * np.pi * 40 * t) + np.random.normal(0, 0.6, num_samples)
    reason = "Neural signals within baseline physiological parameters."
    if anomaly:
        spike_idx = np.random.choice(range(num_samples), size=int(num_samples * 0.05), replace=False)
        gamma[spike_idx] += np.random.uniform(20, 35, size=len(spike_idx))
        beta[spike_idx]  += np.random.uniform(15, 25, size=len(spike_idx))
        reason = "Abnormal stochastic spikes detected in Gamma and Beta bands, indicating potential neural signal injection."
    df = pd.DataFrame({'timestamp': t, 'alpha': alpha, 'beta': beta, 'gamma': gamma})
    data_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'neuro_telemetry.csv')
    os.makedirs(os.path.dirname(data_path), exist_ok=True)
    df.to_csv(data_path, index=False)
    return df, reason


def _compute_zscore_anomaly(features: np.ndarray) -> tuple:
    """Compute z-score based statistical anomaly score."""
    means = np.mean(features, axis=0)
    stds  = np.std(features, axis=0) + 1e-10
    z_scores = np.abs((features - means) / stds)
    max_z = float(np.max(z_scores))
    anomaly_ratio = float(np.sum(z_scores > 2.5)) / (features.shape[0] * features.shape[1])
    stat_score = min(100, int(anomaly_ratio * 500 + max_z * 5))
    return stat_score, anomaly_ratio


def analyze_neuro_data(force_anomaly=None, file_bytes=None):
    """
    Intelligent Neuro-Anomaly Detection Engine using hybrid ML + Statistical scoring.
    Provides research-grade anomaly detection and explainability (XAI).
    """
    start = time.time()
    data_source = "Simulated"

    if file_bytes:
        data_source = "Real"
        try:
            import io
            df = pd.read_csv(io.BytesIO(file_bytes))
            required = {'alpha', 'beta', 'gamma'}
            if not required.issubset(set(df.columns)):
                raise ValueError("Missing required EEG columns")
            simulation_reason = "Real EEG dataset ingested for analysis."
        except Exception:
            data_source = "Simulated"
            is_anomaly_run = force_anomaly if force_anomaly is not None else (np.random.random() > 0.75)
            df, simulation_reason = generate_neuro_telemetry(anomaly=is_anomaly_run)
    else:
        is_anomaly_run = force_anomaly if force_anomaly is not None else (np.random.random() > 0.75)
        df, simulation_reason = generate_neuro_telemetry(anomaly=is_anomaly_run)

    features = df[['alpha', 'beta', 'gamma']].values

    # ML Detection: Isolation Forest
    iso_forest = IsolationForest(contamination=0.1, random_state=42)
    preds = iso_forest.fit_predict(features)
    ml_anomaly_ratio = np.sum(preds == -1) / len(preds)
    gamma_max = float(df['gamma'].max())
    beta_max  = float(df['beta'].max())
    ml_score = min(100, int(75 + (gamma_max / 5) + (ml_anomaly_ratio * 100))) if ml_anomaly_ratio > 0.15 or (force_anomaly is True) else min(25, int(10 + (gamma_max / 10)))

    # Statistical Detection: Z-Score
    stat_score, stat_ratio = _compute_zscore_anomaly(features)

    # Hybrid Fusion: 60% ML + 40% Statistical
    threat_score = min(100, int(0.6 * ml_score + 0.4 * stat_score))
    anomaly_detected = (threat_score > 35) or (force_anomaly is True)

    if anomaly_detected and threat_score < 40:
        threat_score = max(threat_score, 55)

    if not anomaly_detected:
        threat_score = min(25, threat_score)

    # Confidence
    agreement = 1.0 - abs(ml_score - stat_score) / 100.0
    recurrence_bonus = 0.05 if ml_anomaly_ratio > 0.2 else 0.0
    confidence = round(min(1.0, 0.4 + agreement * 0.4 + recurrence_bonus + (0.1 if anomaly_detected else 0.0)), 3)

    # XAI Reasoning
    if anomaly_detected:
        xai_reason = simulation_reason if "spike" in simulation_reason.lower() or "real" in simulation_reason.lower() else f"Neuro anomaly detected via hybrid analysis. ML score: {ml_score}, Statistical score: {stat_score}."
        attack_type = "Neuro Signal Anomaly"
    else:
        xai_reason = "Neural oscillations are stable and conform to expected spectral density."
        attack_type = "None"

    processing_time_ms = round((time.time() - start) * 1000, 2)

    return {
        "threat_score": threat_score,
        "confidence": confidence,
        "attack_type": attack_type,
        "anomaly_detected": bool(anomaly_detected),
        "reason_for_detection": xai_reason,
        "data_source": data_source,
        "processing_time_ms": processing_time_ms,
        "anomaly_breakdown": {"ml_score": ml_score, "statistical_score": stat_score},
        "details": {
            "max_gamma": round(gamma_max, 2),
            "max_beta": round(beta_max, 2),
            "anomaly_density": round(float(ml_anomaly_ratio), 4),
            "statistical_anomaly_ratio": round(stat_ratio, 4),
            "status": "ANOMALOUS_SIGNAL_INJECTION" if anomaly_detected else "PHYSIOLOGICAL_BASELINE"
        }
    }
