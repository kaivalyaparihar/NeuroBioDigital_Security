"""
NBDS Digital Fusion Module
Combines outputs from all digital sub-analyzers (audio, image, video, log)
into a unified digital domain score with normalization.
"""

#backend\services\digital\digital_fusion.py


import time
from services.digital.audio_analyzer import analyze_audio
from services.digital.image_analyzer import analyze_image
from services.digital.video_analyzer import analyze_video
from services.digital.log_analyzer import analyze_logs

# Sub-analyzer weights for fusion
FUSION_WEIGHTS = {
    "audio": 0.20,
    "image": 0.20,
    "video": 0.25,
    "log":   0.35,
}

def fuse_digital_results(audio_bytes=None, image_bytes=None, video_bytes=None, log_bytes=None, force_anomalous=None):
    """
    Multi-modal digital threat fusion engine.
    Runs all sub-analyzers and produces a unified digital domain result.
    """
    start = time.time()
    audio_res = analyze_audio(file_bytes=audio_bytes, force_anomaly=force_anomalous)
    image_res = analyze_image(file_bytes=image_bytes, force_anomaly=force_anomalous)
    video_res = analyze_video(file_bytes=video_bytes, force_anomaly=force_anomalous)
    log_res = analyze_logs(file_bytes=log_bytes, force_anomalous=force_anomalous)

    # Weighted fusion
    fused_score = int(
        audio_res["score"] * FUSION_WEIGHTS["audio"] +
        image_res["score"] * FUSION_WEIGHTS["image"] +
        video_res["score"] * FUSION_WEIGHTS["video"] +
        log_res["score"]   * FUSION_WEIGHTS["log"]
    )
    fused_score = min(100, max(0, fused_score))

    # Aggregate confidence (weighted average)
    fused_confidence = round(
        audio_res["confidence"] * FUSION_WEIGHTS["audio"] +
        image_res["confidence"] * FUSION_WEIGHTS["image"] +
        video_res["confidence"] * FUSION_WEIGHTS["video"] +
        log_res["confidence"]   * FUSION_WEIGHTS["log"], 3
    )

    anomaly_detected = fused_score > 40
    active_attacks = [r["attack_type"] for r in [audio_res, image_res, video_res, log_res] if r["attack_type"] != "None"]

    if len(active_attacks) >= 3:
        attack_type = "Hybrid Multi-Modal Attack"
    elif len(active_attacks) >= 2:
        attack_type = "Multi-Modal Deepfake Attack"
    elif active_attacks:
        attack_type = active_attacks[0]
    else:
        attack_type = "None"

    # Determine data source flag
    sources = set(r["data_source"] for r in [audio_res, image_res, video_res, log_res])
    data_source = "Real" if "Real" in sources else "Simulated"

    # Aggregate anomaly breakdown
    ml_agg = int(
        audio_res["anomaly_breakdown"]["ml_score"] * FUSION_WEIGHTS["audio"] +
        image_res["anomaly_breakdown"]["ml_score"] * FUSION_WEIGHTS["image"] +
        video_res["anomaly_breakdown"]["ml_score"] * FUSION_WEIGHTS["video"] +
        log_res["anomaly_breakdown"]["ml_score"]   * FUSION_WEIGHTS["log"]
    )
    stat_agg = int(
        audio_res["anomaly_breakdown"]["statistical_score"] * FUSION_WEIGHTS["audio"] +
        image_res["anomaly_breakdown"]["statistical_score"] * FUSION_WEIGHTS["image"] +
        video_res["anomaly_breakdown"]["statistical_score"] * FUSION_WEIGHTS["video"] +
        log_res["anomaly_breakdown"]["statistical_score"]   * FUSION_WEIGHTS["log"]
    )

    # XAI reasoning synthesis
    reasons = [r["reason"] for r in [audio_res, image_res, video_res, log_res] if r["anomaly_detected"]]
    if reasons:
        reason = "Digital Fusion Alert: " + " | ".join(reasons)
    else:
        reason = "All digital sub-systems report nominal operational status."

    total_time = round((time.time() - start) * 1000, 2)

    return {
        "threat_score": fused_score,
        "confidence": fused_confidence,
        "attack_type": attack_type,
        "anomaly_detected": anomaly_detected,
        "reason_for_detection": reason,
        "data_source": data_source,
        "processing_time_ms": total_time,
        "anomaly_breakdown": {"ml_score": ml_agg, "statistical_score": stat_agg},
        "sub_analyzers": {
            "audio": audio_res,
            "image": image_res,
            "video": video_res,
            "log": log_res,
        },
        "details": {
            "status": "DIGITAL_THREAT_DETECTED" if anomaly_detected else "DIGITAL_INTEGRITY_VERIFIED",
            "active_sub_attacks": active_attacks,
            "flagged_events": log_res.get("details", {}).get("flagged_events", []),
        }
    }
