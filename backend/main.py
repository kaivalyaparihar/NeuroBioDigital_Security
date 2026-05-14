"""
NeuroBioDigital Shield (NBDS) API Server v2.1
Research-grade multi-domain threat intelligence platform.
"""
#backend\main.py


from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import analyze, experiments
import uvicorn

app = FastAPI(
    title="NeuroBioDigital Shield (NBDS) API",
    description="A research-grade experimentally validated multi-domain threat intelligence framework with hybrid ML + statistical anomaly detection.",
    version="2.1.0"
)

# Enable CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(analyze.router, prefix="/analyze", tags=["Analysis"])
app.include_router(experiments.router, prefix="/experiments", tags=["Evaluation Framework"])
app.include_router(experiments.router_v1, prefix="/api/v1", tags=["API v1"])

@app.get("/")
async def root():
    """Root endpoint for NBDS health check."""
    return {
        "status": "Online",
        "system_name": "NeuroBioDigital Shield (NBDS)",
        "version": "2.1.0",
        "description": "Unified Multi-Domain Threat Detection Platform",
        "system_mode": "Research Prototype",
        "detection_type": "Hybrid (ML + Heuristic + Statistical)",
        "data_source": "Simulated + Real (Optional)"
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
