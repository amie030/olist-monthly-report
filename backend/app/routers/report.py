from fastapi import APIRouter
from app.schemas import WeeklyReport, KeyInsight, InsightData, InventoryRisk, UserRisk, AIRecommendation

router = APIRouter()


@router.get("/weekly", response_model=WeeklyReport)
async def get_weekly_report():
    return WeeklyReport(
        period="2026-05-19 ~ 2026-05-25",
        gmvChange=-8.5,
        orderChange=-5.2,
        keyInsights=[
            KeyInsight(
                title="华东地区销售下滑",
                description="华东地区本周GMV下降15%，是整体下滑的主要贡献者",
                data=[
                    InsightData(label="华东GMV变化", value="-15.2%"),
                    InsightData(label="华南GMV变化", value="+3.1%"),
                    InsightData(label="华北GMV变化", value="-2.5%"),
                ]
            ),
            KeyInsight(
                title="耳机品类表现亮眼",
                description="AirPods系列本周销量增长15%，但库存告急",
                data=[
                    InsightData(label="AirPods销量增长", value="+15.2%"),
                    InsightData(label="iPhone销量增长", value="+8.5%"),
                    InsightData(label="MacBook销量增长", value="+12.3%"),
                ]
            ),
        ],
        riskSummary={
            "inventory": InventoryRisk(
                count=3,
                items=["AirPods Pro", "MacBook Air", "iPad Pro"]
            ),
            "users": UserRisk(
                count=23,
                trend="需关注"
            )
        },
        aiRecommendations=[
            AIRecommendation(
                priority="high",
                title="紧急补货 AirPods Pro",
                description="当前库存仅50件，预计4天后缺货。建议立即补货200件以上",
                expectedImpact="避免缺货损失，预计增加GMV 75,000元"
            ),
            AIRecommendation(
                priority="high",
                title="增加华东地区投放",
                description="华东地区本周销售下滑明显，建议增加广告投放和促销活动",
                expectedImpact="预计提升华东地区转化率10-15%"
            ),
            AIRecommendation(
                priority="medium",
                title="高价值用户召回",
                description="23位高价值用户30天未活跃，建议发送专属优惠券",
                expectedImpact="预计召回率30%，预计挽回GMV 35,000元"
            ),
        ]
    )
