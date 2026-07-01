from fastapi import APIRouter
from app.schemas import (
    KPIData, MetricData, AIInsight, RiskAlert, SalesTrend, TopProduct,
    ProductForecast, ReplenishmentItem, Reasoning, UserSegment, ChurnRiskUser,
    WeeklyReport, KeyInsight, InsightData, InventoryRisk, UserRisk, AIRecommendation,
    MetricDefinition, AIChatMessage, AIChatRequest
)
from datetime import datetime, timedelta
import random

router = APIRouter()


def generate_mock_kpis():
    return KPIData(
        gmv=MetricData(value=1250000, change=-8.5, trend="down"),
        orderCount=MetricData(value=8500, change=-5.2, trend="down"),
        conversionRate=MetricData(value=3.8, change=0.2, trend="up"),
        activeUsers=MetricData(value=12000, change=2.1, trend="up")
    )


@router.get("/kpis", response_model=KPIData)
async def get_kpis():
    return generate_mock_kpis()


@router.get("/insights", response_model=list[AIInsight])
async def get_insights():
    return [
        AIInsight(
            id="1",
            title="本周GMV下降8.5%",
            content="本周GMV下降8.5%，主要原因是华东地区订单下降15%。耳机类商品（AirPods Pro）预计4天后缺货。建议增加库存并提高华东地区广告投放。",
            severity="high",
            date=datetime.now().strftime("%Y-%m-%d")
        ),
        AIInsight(
            id="2",
            title="转化率略有提升",
            content="本周转化率从3.6%提升至3.8%，主要得益于周末促销活动。建议保持当前促销策略，并考虑延长活动期限。",
            severity="medium",
            date=datetime.now().strftime("%Y-%m-%d")
        ),
    ]


@router.get("/risks", response_model=list[RiskAlert])
async def get_risks():
    return [
        RiskAlert(
            id="1",
            type="inventory",
            title="库存风险预警",
            description="AirPods Pro 库存仅剩50件，预计4天后缺货",
            severity="high",
            productName="AirPods Pro",
            productId="P001"
        ),
        RiskAlert(
            id="2",
            type="conversion",
            title="转化率异常",
            description="华东地区转化率本周下降12%，需关注",
            severity="medium"
        ),
        RiskAlert(
            id="3",
            type="churn",
            title="用户流失预警",
            description="高价值用户中有23人30天未活跃",
            severity="medium"
        ),
    ]


@router.get("/trends", response_model=list[SalesTrend])
async def get_trends():
    trends = []
    for i in range(30):
        date = datetime.now() - timedelta(days=29-i)
        is_weekend = date.weekday() >= 5
        base_sales = 800 + random.random() * 400
        weekend_boost = 1.2 if is_weekend else 1
        trend = 1 + (i / 30) * 0.1
        
        trends.append(SalesTrend(
            date=date.strftime("%Y-%m-%d"),
            sales=int(base_sales * weekend_boost * trend),
            gmv=int(base_sales * weekend_boost * trend * 150),
            orders=int(base_sales * weekend_boost * trend * 0.7)
        ))
    
    return trends


@router.get("/top-products", response_model=list[TopProduct])
async def get_top_products():
    return [
        TopProduct(id=1, name="AirPods Pro", category="耳机", sales=1250, revenue=374950, growth=15.2),
        TopProduct(id=2, name="iPhone 15 Pro", category="手机", sales=890, revenue=8900000, growth=8.5),
        TopProduct(id=3, name="MacBook Air", category="电脑", sales=456, revenue=3420000, growth=12.3),
        TopProduct(id=4, name="Apple Watch", category="手表", sales=678, revenue=2373000, growth=-3.2),
        TopProduct(id=5, name="iPad Pro", category="平板", sales=534, revenue=4272000, growth=5.8),
    ]
