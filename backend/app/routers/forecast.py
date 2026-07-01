from fastapi import APIRouter
from app.schemas import ForecastData, ProductForecast
from datetime import datetime, timedelta
import random

router = APIRouter()


@router.get("/sales")
async def get_sales_forecast(days: int = 7):
    historical = []
    for i in range(14):
        date = datetime.now() - timedelta(days=13-i)
        historical.append(ForecastData(
            date=date.strftime("%Y-%m-%d"),
            predicted=1000 + random.random() * 300,
            lower=900,
            upper=1200
        ))
    
    forecast = []
    for i in range(days):
        date = datetime.now() + timedelta(days=i+1)
        base_value = 1000 + random.random() * 300
        forecast.append(ForecastData(
            date=date.strftime("%Y-%m-%d"),
            predicted=base_value,
            lower=base_value * 0.85,
            upper=base_value * 1.15
        ))
    
    return {
        "historical": [d.model_dump() for d in historical],
        "forecast": [d.model_dump() for d in forecast],
        "insights": f"未来{days}天销量预计增长12%，主要集中在周末。建议提前备货并加大周末促销力度。"
    }


@router.get("/demand", response_model=list[ProductForecast])
async def get_demand_forecast():
    return [
        ProductForecast(
            productId=1,
            productName="AirPods Pro",
            category="耳机",
            currentInventory=50,
            predictedDemand=120,
            riskLevel="high",
            suggestedQuantity=200
        ),
        ProductForecast(
            productId=2,
            productName="iPhone 15 Pro",
            category="手机",
            currentInventory=200,
            predictedDemand=150,
            riskLevel="low",
            suggestedQuantity=100
        ),
        ProductForecast(
            productId=3,
            productName="MacBook Air",
            category="电脑",
            currentInventory=80,
            predictedDemand=95,
            riskLevel="medium",
            suggestedQuantity=50
        ),
    ]
