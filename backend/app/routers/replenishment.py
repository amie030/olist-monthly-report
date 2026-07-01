from fastapi import APIRouter
from app.schemas import ReplenishmentItem, Reasoning

router = APIRouter()


MOCK_REPLENISHMENT = [
    ReplenishmentItem(
        id="1",
        productId=1,
        productName="AirPods Pro",
        category="耳机",
        currentInventory=50,
        predictedSales=120,
        riskLevel="high",
        aiSuggestion="建议补货 200 件",
        reasoning=Reasoning(
            calculationLogic="基于过去7天日均销量17件，按80%服务水平和95%库存满足率计算",
            dataScope="全国区域，历史30天销售数据",
            timeRange="预测未来14天需求",
            predictionModel="Prophet 时间序列预测 + 安全库存模型",
            riskCalculation="当前库存可支撑2.9天，低于安全库存阈值7天"
        )
    ),
    ReplenishmentItem(
        id="2",
        productId=3,
        productName="MacBook Air",
        category="电脑",
        currentInventory=80,
        predictedSales=95,
        riskLevel="medium",
        aiSuggestion="建议补货 50 件",
        reasoning=Reasoning(
            calculationLogic="基于季节性趋势分析和最近30天销量增长12%",
            dataScope="华东地区，历史45天销售数据",
            timeRange="预测未来7天需求",
            predictionModel="Prophet 时间序列 + 移动平均",
            riskCalculation="当前库存可支撑8.4天，接近安全库存阈值"
        )
    ),
]


@router.get("/list", response_model=list[ReplenishmentItem])
async def get_replenishment_list():
    return MOCK_REPLENISHMENT


@router.get("/explain/{item_id}", response_model=Reasoning)
async def get_replenishment_explanation(item_id: str):
    for item in MOCK_REPLENISHMENT:
        if item.id == item_id:
            return item.reasoning
    
    return Reasoning(
        calculationLogic="未找到该商品",
        dataScope="N/A",
        timeRange="N/A",
        predictionModel="N/A",
        riskCalculation="N/A"
    )
