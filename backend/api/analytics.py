from fastapi import APIRouter
from models.schemas import RiskAnalyticsResponse, ThresholdAnalyticsResponse

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/risk", response_model=RiskAnalyticsResponse)
def get_risk_analytics():
    from main import data_service
    res = data_service.get_risk_analytics()
    return RiskAnalyticsResponse(**res)

@router.get("/thresholds", response_model=ThresholdAnalyticsResponse)
def get_threshold_analytics():
    from main import data_service
    res = data_service.get_threshold_analytics()
    return ThresholdAnalyticsResponse(**res)
