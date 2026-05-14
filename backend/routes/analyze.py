"""
NBDS Analysis Routes (v2.1)
Endpoints for domain-specific and cross-domain threat analysis.
Supports file upload, async processing, standard response format,
and comprehensive metadata output.
"""

#backend\routes\analyze.py

import time
import gc
from fastapi import APIRouter, File, UploadFile, Form
from fastapi.responses import JSONResponse
from typing import Optional
from services.neuro_service import analyze_neuro_data
from services.bio_service import analyze_bio_data
from services.digital.digital_fusion import fuse_digital_results
from services.digital.audio_analyzer import analyze_audio
from services.digital.image_analyzer import analyze_image
from services.digital.video_analyzer import analyze_video
from services.digital.log_analyzer import analyze_logs
from services.correlation_engine import correlate_threats

router = APIRouter()


def _wrap_response(data: dict, modules_used: list, processing_time_ms: float) -> dict:
    """Wrap result in standard API response format."""
    return {
        "status": "success",
        "data": data,
        "meta": {
            "processing_time_ms": round(processing_time_ms, 2),
            "modules_used": modules_used,
            "api_version": "2.1.0",
        }
    }


@router.get("/neuro")
async def analyze_neuro():
    """Endpoint for Neuro-Telemetry (EEG) Anomaly Detection Engine."""
    start = time.time()
    result = analyze_neuro_data()
    elapsed = (time.time() - start) * 1000
    gc.collect()
    return _wrap_response(result, ["neuro_service", "isolation_forest", "z_score"], elapsed)


@router.post("/neuro/upload")
async def analyze_neuro_upload(file: UploadFile = File(None)):
    """Analyze uploaded EEG CSV file through the Neuro engine."""
    start = time.time()
    file_bytes = None
    if file:
        file_bytes = await file.read()
    result = analyze_neuro_data(file_bytes=file_bytes)
    elapsed = (time.time() - start) * 1000
    gc.collect()
    return _wrap_response(result, ["neuro_service", "isolation_forest", "z_score"], elapsed)


@router.get("/bio")
async def analyze_bio():
    """Endpoint for Bio-Threat (Genomic) Anomaly Detection Engine."""
    start = time.time()
    result = analyze_bio_data()
    elapsed = (time.time() - start) * 1000
    gc.collect()
    return _wrap_response(result, ["bio_service", "signature_matching", "statistical_analysis"], elapsed)


@router.post("/bio/upload")
async def analyze_bio_upload(file: UploadFile = File(None)):
    """Analyze uploaded FASTA file through the Bio engine."""
    start = time.time()
    file_bytes = None
    if file:
        file_bytes = await file.read()
    result = analyze_bio_data(file_bytes=file_bytes)
    elapsed = (time.time() - start) * 1000
    gc.collect()
    return _wrap_response(result, ["bio_service", "signature_matching", "statistical_analysis"], elapsed)


@router.get("/digital")
async def analyze_digital():
    """Endpoint for Digital Security Multi-Modal Anomaly Detection Engine."""
    start = time.time()
    result = fuse_digital_results()
    elapsed = (time.time() - start) * 1000
    gc.collect()
    return _wrap_response(result, ["audio_analyzer", "image_analyzer", "video_analyzer", "log_analyzer", "digital_fusion"], elapsed)


@router.post("/digital/upload")
async def analyze_digital_upload(
    audio_file: UploadFile = File(None),
    image_file: UploadFile = File(None),
    video_file: UploadFile = File(None),
    log_file: UploadFile = File(None),
):
    """Analyze uploaded digital files through all sub-analyzers."""
    start = time.time()
    audio_bytes = await audio_file.read() if audio_file else None
    image_bytes = await image_file.read() if image_file else None
    video_bytes = await video_file.read() if video_file else None
    log_bytes = await log_file.read() if log_file else None

    result = fuse_digital_results(
        audio_bytes=audio_bytes,
        image_bytes=image_bytes,
        video_bytes=video_bytes,
        log_bytes=log_bytes,
    )
    elapsed = (time.time() - start) * 1000
    gc.collect()
    return _wrap_response(result, ["audio_analyzer", "image_analyzer", "video_analyzer", "log_analyzer", "digital_fusion"], elapsed)


@router.post("/digital/analyze-single")
async def analyze_digital_single(
    analyzer: str = Form(...),
    file: UploadFile = File(None),
):
    """Analyze a single digital sub-analyzer with optional file upload."""
    start = time.time()
    file_bytes = None
    if file:
        file_bytes = await file.read()

    if analyzer == "audio":
        result = analyze_audio(file_bytes=file_bytes)
    elif analyzer == "image":
        result = analyze_image(file_bytes=file_bytes)
    elif analyzer == "video":
        result = analyze_video(file_bytes=file_bytes)
    elif analyzer == "log":
        result = analyze_logs(file_bytes=file_bytes)
    else:
        return JSONResponse(status_code=400, content={"error": f"Unknown analyzer: {analyzer}"})

    elapsed = (time.time() - start) * 1000
    gc.collect()
    return _wrap_response(result, [f"{analyzer}_analyzer"], elapsed)


@router.get("/intelligence")
async def analyze_intelligence():
    """
    Adaptive Cross-Domain Threat Intelligence Engine.
    Correlates results from Neuro, Bio, and Digital modules.
    """
    start = time.time()
    neuro = analyze_neuro_data()
    bio = analyze_bio_data()
    digital = fuse_digital_results()
    intelligence = correlate_threats(neuro, bio, digital)

    elapsed = (time.time() - start) * 1000
    gc.collect()

    response_data = {
        "final_threat_score": intelligence['final_threat_score'],
        "correlation_score": intelligence['correlation_score'],
        "multi_domain_attack_detected": intelligence['multi_domain_attack_detected'],
        "risk_level": intelligence['risk_level'],
        "attack_type": intelligence['attack_type'],
        "confidence_score": intelligence['confidence_score'],
        "confidence_justification": intelligence['confidence_justification'],
        "correlation_reason": intelligence['correlation_reason'],
        "recommended_action": intelligence['recommended_action'],
        "trend": intelligence['trend'],
        "history": intelligence['history'],
        "processing_time_per_domain": intelligence['processing_time_per_domain'],
        "summary": intelligence['summary'],
    }

    return _wrap_response(
        response_data,
        ["neuro_service", "bio_service", "digital_fusion", "correlation_engine", "isolation_forest", "z_score"],
        elapsed
    )
