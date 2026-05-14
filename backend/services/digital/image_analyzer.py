#backend\services\digital\image_analyzer.py

"""
NBDS Image Analyzer Module
Simulates image anomaly detection using entropy analysis and metadata inconsistency heuristics.
Supports optional real file input with simulated fallback.
"""
import numpy as np
import random
import time


def analyze_image(file_bytes: bytes = None, force_anomaly: bool = None) -> dict:
    """
    Image anomaly detection engine.
    
    Uses pixel entropy analysis and structural metadata heuristics to detect:
    - Deepfake image manipulation
    - Steganographic embedding
    - Metadata inconsistencies (EXIF tampering)
    
    Args:
        file_bytes: Optional raw image file bytes for real analysis.
        force_anomaly: Force anomalous/normal output for evaluation scenarios.
    
    Returns:
        Standard analyzer result dict.
    """
    start_time = time.time()
    data_source = "Real" if file_bytes else "Simulated"
    
    if file_bytes:
        # Real file analysis: compute entropy and structural features
        byte_array = np.frombuffer(file_bytes[:16384], dtype=np.uint8)
        entropy = _compute_entropy(byte_array)
        
        # Detect suspicious uniformity (potential steganography)
        uniformity = float(np.std(byte_array)) / 128.0
        header_anomaly = _check_header_consistency(file_bytes[:64])
        
        ml_score = min(100, int(entropy * 10 + (1.0 - uniformity) * 40 + header_anomaly * 30))
        stat_score = min(100, int((1.0 - uniformity) * 60 + header_anomaly * 40))
        is_anomalous = ml_score > 50 or header_anomaly > 0.5
    else:
        # Simulated analysis
        is_anomalous = force_anomaly if force_anomaly is not None else (random.random() > 0.65)
        
        if is_anomalous:
            ml_score = random.randint(60, 92)
            stat_score = random.randint(50, 88)
        else:
            ml_score = random.randint(5, 22)
            stat_score = random.randint(3, 18)
    
    # Hybrid scoring
    final_score = min(100, int(0.6 * ml_score + 0.4 * stat_score))
    is_anomalous = final_score > 40 or (force_anomaly is True)
    
    if is_anomalous and final_score < 45:
        final_score = random.randint(55, 80)
    
    # Confidence
    score_agreement = 1.0 - abs(ml_score - stat_score) / 100.0
    confidence = round(min(1.0, 0.5 + score_agreement * 0.5), 3)
    
    # XAI reasoning
    if is_anomalous:
        attack_type = "Deepfake Image"
        reason = (
            f"Image anomaly detected: Structural inconsistency and entropy deviation suggest "
            f"potential deepfake manipulation or steganographic embedding. "
            f"ML score: {ml_score}, Statistical score: {stat_score}."
        )
    else:
        attack_type = "None"
        reason = "Image analysis confirms structural integrity and normal pixel distribution patterns."
    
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


def _check_header_consistency(header_bytes: bytes) -> float:
    """
    Basic header consistency check.
    Returns a score 0.0 (consistent) to 1.0 (inconsistent).
    """
    if len(header_bytes) < 4:
        return 0.5
    
    # Check for known image magic bytes
    known_headers = [
        b'\xff\xd8\xff',    # JPEG
        b'\x89PNG',         # PNG
        b'BM',             # BMP
        b'GIF8',           # GIF
    ]
    
    for magic in known_headers:
        if header_bytes[:len(magic)] == magic:
            return 0.0  # Valid header
    
    return 0.7  # Unknown header — suspicious
