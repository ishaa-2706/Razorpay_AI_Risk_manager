import os
import json
from fastapi import APIRouter, HTTPException
from models.schemas import HealthResponse, ModelEvaluationResponse

router = APIRouter(tags=["Health & Model Evaluation"])

@router.get("/health", response_model=HealthResponse)
def check_health():
    from main import data_service, ml_service, ring_service, ARTIFACTS_DIR
    status_info = ml_service.get_status()
    
    eval_path = os.path.join(ARTIFACTS_DIR, "test_evaluation.json")
    eval_loaded = os.path.exists(eval_path)
    
    artifacts_found = list(status_info["artifacts_found"])
    if eval_loaded and "test_evaluation.json" not in artifacts_found:
        artifacts_found.append("test_evaluation.json")

    dataset_ok = len(data_service.df_transactions) > 0
    sentinel_ok = ring_service is not None and len(data_service.rings_map) > 0
    inference_ok = status_info["inference_mode"] == "LIVE_INFERENCE" and status_info["model_loaded"]

    return HealthResponse(
        status="ONLINE",
        inference_mode=status_info["inference_mode"],
        total_transactions=len(data_service.df_transactions),
        loaded_rings=len(data_service.rings_list),
        api_available=True,
        dataset_loaded=dataset_ok,
        model_loaded=status_info["model_loaded"],
        model_type=status_info["model_type"],
        feature_count=status_info["feature_count"],
        frequency_maps_loaded=status_info["frequency_maps_loaded"],
        feature_schema_loaded=status_info["feature_schema_loaded"],
        metadata_loaded=status_info["metadata_loaded"],
        evaluation_artifact_loaded=eval_loaded,
        sentinel_engine_available=sentinel_ok,
        inference_ready=inference_ok,
        artifacts_found=artifacts_found,
        missing_artifacts=status_info["missing_artifacts"]
    )

@router.get("/model/evaluation", response_model=ModelEvaluationResponse)
def get_model_evaluation():
    from main import ARTIFACTS_DIR
    eval_path = os.path.join(ARTIFACTS_DIR, "test_evaluation.json")
    if not os.path.exists(eval_path):
        raise HTTPException(status_code=404, detail="Test evaluation artifact test_evaluation.json not found")
    
    with open(eval_path, "r") as f:
        data = json.load(f)
    return ModelEvaluationResponse(**data)
