from fastapi import APIRouter
from models.schemas import DashboardSummary

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("", response_model=DashboardSummary)
def get_dashboard():
    from main import data_service, ml_service
    summary = data_service.get_dashboard_summary(inference_mode=ml_service.inference_mode)
    return DashboardSummary(**summary)
