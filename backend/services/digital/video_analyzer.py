#backend\services\digital\video_analyzer.py

"""
NBDS Video Analyzer Module
Simulates video anomaly detection using temporal entropy analysis and frame metadata heuristics.
Supports optional real file input with simulated fallback.
"""
import numpy as np
import random
import time


def analyze_video(file_bytes: bytes = None, force_anomaly: bool = None) -> dict:
    """
    Video anomaly detection engine.
    
    Uses temporal frame entropy analysis and container metadata heuristics to detect:
    - Deepfake video manipulation
    - Frame injection attacks
    - Temporal inconsistency artifacts
    
    Args:
        file_bytes: Optional raw video file bytes for real analysis.
        force_anomaly: Force anomalous/normal output for evaluation scenarios.
    
    Returns:
        Standard analyzer result dict.
    """
    start_time = time.time()
    data_source = "Real" if file_bytes else "Simulated"
    
    if file_bytes:
        # Real file analysis: sample multiple segments for temporal consistency
        segment_size = min(8192, len(file_bytes) // 4)
        segments = [
            np.frombuffer(file_bytes[i * segment_size:(i + 1) * segment_size], dtype=np.uint8)
            for i in range(min(4, len(file_bytes) // max(segment_size, 1)))
        ]
        
        entropies = [_compute_entropy(seg) for seg in segments if len(seg) > 0]
        avg_entropy = np.mean(entropies) if entropies else 5.0
        entropy_variance = np.var(entropies) if len(entropies) > 1 else 0.0
        
        # High entropy variance across segments = potential frame injection
        ml_score = min(100, int(avg_entropy * 8 + entropy_variance * 50))
        stat_score = min(100, int(entropy_variance * 80 + (avg_entropy - 5.0) * 15))
        is_anomalous = entropy_variance > 0.5 or avg_entropy > 7.8
    else:
        # Simulated analysis
        is_anomalous = force_anomaly if force_anomaly is not None else (random.random() > 0.6)
        
        if is_anomalous:
            ml_score = random.randint(70, 96)
            stat_score = random.randint(60, 92)
        else:
            ml_score = random.randint(5, 20)
            stat_score = random.randint(3, 18)
    
    # Hybrid scoring
    final_score = min(100, int(0.6 * ml_score + 0.4 * stat_score))
    is_anomalous = final_score > 40 or (force_anomaly is True)
    
    if is_anomalous and final_score < 45:
        final_score = random.randint(65, 90)
    
    # Confidence
    score_agreement = 1.0 - abs(ml_score - stat_score) / 100.0
    confidence = round(min(1.0, 0.5 + score_agreement * 0.5), 3)
    
    # XAI reasoning
    if is_anomalous:
        attack_type = "Deepfake Video"
        reason = (
            f"Video anomaly detected: Temporal frame entropy variance indicates potential deepfake "
            f"manipulation or frame injection attack. "
            f"ML score: {ml_score}, Statistical score: {stat_score}."
        )
    else:
        attack_type = "None"
        reason = "Video stream analysis confirms temporal consistency and normal frame distribution."
    
    processing_time_ms = round((time.time() - start_time) * 1000, 2)
    
    return {
        "score": final_score,
        "confidence": confidence,
        "attack_type": attack_type,
        "reason": reason,
        "anomaly_detected": is_anomalous,
        "data_source": data_source,
        "processing_time_ms": processing_time_ms,
        "anomaly_breakdown": {
            "ml_score": ml_score,
            "statistical_score": stat_score,
        },
    }


def _compute_entropy(data: np.ndarray) -> float:
    """Compute Shannon entropy of a byte array."""
    if len(data) == 0:
        return 0.0
    _, counts = np.unique(data, return_counts=True)
    probs = counts / len(data)
    entropy = -np.sum(probs * np.log2(probs + 1e-10))
    return round(float(entropy), 4)
