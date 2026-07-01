from fastapi import APIRouter
from app.routers import dashboard, forecast, replenishment, users, report, metrics, ai

api_router = APIRouter()

api_router.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])
api_router.include_router(forecast.router, prefix="/forecast", tags=["Forecast"])
api_router.include_router(replenishment.router, prefix="/replenishment", tags=["Replenishment"])
api_router.include_router(users.router, prefix="/users", tags=["Users"])
api_router.include_router(report.router, prefix="/report", tags=["Report"])
api_router.include_router(metrics.router, prefix="/metrics", tags=["Metrics"])
api_router.include_router(ai.router, prefix="/ai", tags=["AI"])
