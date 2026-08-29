import os
import sys
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Add backend dir to python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from services.data_service import DataService
from services.ml_service import MLService
from services.ring_service import RingService
from services.investigation_service import InvestigationService

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
ARTIFACTS_DIR = os.path.join(BASE_DIR, "artifacts")

print("[Server] Initializing Razorpay AI Risk Manager Backend Services...")
data_service = DataService(DATA_DIR)
ml_service = MLService(ARTIFACTS_DIR)
data_service.ml_service = ml_service
ring_service = RingService(data_service)
investigation_service = InvestigationService(DATA_DIR)

app = FastAPI(
    title="Razorpay AI Risk Manager API",
    description="Enterprise Risk Operations & Abuse-Ring Sentinel API Engine",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Import and include routers
from api.health import router as health_router
from api.dashboard import router as dashboard_router
from api.transactions import router as transactions_router
from api.rings import router as rings_router
from api.analytics import router as analytics_router
from api.search import router as search_router

app.include_router(health_router, prefix="/api")
app.include_router(dashboard_router, prefix="/api")
app.include_router(transactions_router, prefix="/api")
app.include_router(rings_router, prefix="/api")
app.include_router(analytics_router, prefix="/api")
app.include_router(search_router, prefix="/api")

@app.get("/")
def root():
    return {
        "app": "Razorpay AI Risk Manager",
        "status": "ONLINE",
        "docs_url": "/docs",
        "inference_mode": ml_service.inference_mode,
        "total_transactions": len(data_service.df_transactions)
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
