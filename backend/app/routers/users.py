from fastapi import APIRouter
from app.schemas import UserSegment, ChurnRiskUser

router = APIRouter()


@router.get("/segments", response_model=list[UserSegment])
async def get_user_segments():
    return [
        UserSegment(
            id="1",
            name="高价值用户",
            count=120,
            percentage=12,
            avgSpent=15800,
            avgOrders=8
        ),
        UserSegment(
            id="2",
            name="高频购买用户",
            count=350,
            percentage=35,
            avgSpent=5200,
            avgOrders=12
        ),
        UserSegment(
            id="3",
            name="潜力用户",
            count=280,
            percentage=28,
            avgSpent=2800,
            avgOrders=3
        ),
        UserSegment(
            id="4",
            name="流失风险用户",
            count=150,
            percentage=15,
            avgSpent=1800,
            avgOrders=1
        ),
    ]


@router.get("/churn-analysis", response_model=list[ChurnRiskUser])
async def get_churn_analysis():
    return [
        ChurnRiskUser(
            userId=1001,
            username="张伟",
            lastActive="2026-04-20",
            totalOrders=15,
            totalSpent=24500,
            churnScore=85,
            riskFactors=["30天未登录", "购买频率下降60%", "客单价下降"]
        ),
        ChurnRiskUser(
            userId=1002,
            username="李娜",
            lastActive="2026-04-15",
            totalOrders=8,
            totalSpent=12800,
            churnScore=78,
            riskFactors=["40天未登录", "最近无购买行为", "未参与任何活动"]
        ),
        ChurnRiskUser(
            userId=1003,
            username="王强",
            lastActive="2026-04-25",
            totalOrders=12,
            totalSpent=18500,
            churnScore=72,
            riskFactors=["25天未登录", "客单价下降40%"]
        ),
    ]
