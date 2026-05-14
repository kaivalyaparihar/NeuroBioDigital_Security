"""
NBDS Experiment Routes (v2.1)
Includes /experiments/* and /api/v1/evaluate endpoint.
Supports scenario listing and selective execution.
"""
#backend\routes\experiments.py


from fastapi import APIRouter, Response
from pydantic import BaseModel
from typing import List
from services.experiment_engine import run_experimental_validation, run_selected_scenarios, get_scenarios_list, get_results_csv
import json

router = APIRouter()
router_v1 = APIRouter()


class SelectedScenariosRequest(BaseModel):
    scenario_ids: List[str]


@router.get("/scenarios")
async def list_scenarios():
    """Returns all available experiment scenarios with descriptions."""
    scenarios = get_scenarios_list()
    return {"status": "success", "data": scenarios}


@router.get("/run")
async def run_experiments():
    """Execute the full Experimental Validation Framework."""
    results = run_experimental_validation()
    return {"status": "success", "data": results}


@router.post("/run-selected")
async def run_selected(request: SelectedScenariosRequest):
    """Execute only the selected experiment scenarios."""
    results = run_selected_scenarios(request.scenario_ids)
    return {"status": "success", "data": results}


@router.get("/export/json")
async def export_json():
    """Exports experimental results in research-grade JSON format."""
    results = run_experimental_validation()
    return {"status": "success", "data": results}


@router.get("/export/csv")
async def export_csv():
    """Exports experimental results in CSV format."""
    results = run_experimental_validation()
    csv_content = get_results_csv(results)
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=nbds_research_results.csv"}
    )


@router_v1.get("/evaluate")
async def evaluate():
    """
    API v1 Evaluation Endpoint.
    Runs all experimental scenarios and returns comprehensive metrics.
    """
    results = run_experimental_validation()
    return {
        "status": "success",
        "data": results,
        "meta": {
            "api_version": "1.0",
            "endpoint": "/api/v1/evaluate",
            "description": "NBDS Experimental Evaluation Framework"
        }
    }
