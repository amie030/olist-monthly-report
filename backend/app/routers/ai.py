from fastapi import APIRouter
from app.schemas import AIChatMessage, AIChatRequest
from app.config import settings
from datetime import datetime
import uuid

router = APIRouter()


async def get_ai_response(message: str, context: dict = None) -> AIChatMessage:
    message_lower = message.lower()
    
    if "gmv" in message_lower and ("下降" in message_lower or "下降" in message_lower):
        content = """本周GMV下降8.5%的主要原因分析：

**主要因素：**
1. **华东地区下滑**：华东地区本周订单下降15%，贡献了整体下降的60%
2. **品类结构变化**：高客单价商品（MacBook、iPhone）销量下降
3. **活动结束效应**：上周母亲节活动结束后，流量有所回落

**数据依据：**
- 华东地区GMV：¥520,000（上周¥613,000）
- 华南地区GMV：¥380,000（上周¥369,000）
- 其他地区整体下降约3%

**AI建议：**
1. 增加华东地区广告投放预算10-15%
2. 考虑在华东地区开展区域性促销活动
3. 加强高价值用户运营，提升客单价"""
        
        return AIChatMessage(
            id=str(uuid.uuid4()),
            role="assistant",
            content=content,
            timestamp=datetime.now().isoformat(),
            dataReferences=[
                {
                    "metric": "GMV",
                    "value": "-8.5%",
                    "definition": "已支付订单金额总和"
                }
            ],
            suggestions=[
                "增加华东地区投放",
                "开展区域性促销",
                "加强用户运营"
            ]
        )
    
    elif "airpods" in message_lower or "库存" in message_lower:
        content = """关于AirPods Pro的库存风险分析：

**当前状况：**
- 当前库存：50件
- 日均销量：17件
- 预计缺货时间：3-4天后

**为什么建议补货200件？**

计算依据：
1. **日均销量**：过去7天平均每天销售17件
2. **安全库存**：按80%服务水平计算，安全库存为7天×17件 = 119件
3. **预测需求**：未来14天预计销量约240件
4. **补货量**：200件可以覆盖14天需求并留有一定余量

**风险说明：**
如果不补货，4天后将出现缺货。预计缺货期间每天损失GMV约¥18,000，总损失约¥75,000。

**建议立即执行补货。**"""
        
        return AIChatMessage(
            id=str(uuid.uuid4()),
            role="assistant",
            content=content,
            timestamp=datetime.now().isoformat(),
            dataReferences=[
                {
                    "metric": "库存周转",
                    "value": "2.9天",
                    "definition": "当前库存可支撑天数"
                }
            ],
            suggestions=[
                "立即补货200件",
                "监控库存变化",
                "设置库存预警"
            ]
        )
    
    elif "转化率" in message_lower:
        content = """本周转化率为3.8%，较上周提升0.2个百分点（从3.6%提升至3.8%）。

**提升原因：**
1. 周末促销活动带动转化
2. 商品详情页优化
3. 移动端体验改善

**各渠道转化率：**
- App端：4.2%（+0.3%）
- Web端：3.1%（+0.1%）
- 小程序：3.9%（+0.2%）

**AI建议：**
继续保持当前促销策略，同时关注App端的进一步优化。"""
        
        return AIChatMessage(
            id=str(uuid.uuid4()),
            role="assistant",
            content=content,
            timestamp=datetime.now().isoformat(),
            dataReferences=[
                {
                    "metric": "转化率",
                    "value": "3.8%",
                    "definition": "支付用户数/访问用户数×100%"
                }
            ],
            suggestions=[
                "保持促销策略",
                "优化App端体验"
            ]
        )
    
    else:
        content = """您好！我是AI决策助手，可以帮您解答以下问题：

**我能回答的问题：**
- 为什么GMV上升/下降？
- 哪些商品有库存风险？
- 为什么建议补货？
- 转化率变化的原因？
- 用户流失情况分析？
- 任何关于指标定义的问题

请告诉我您想了解的具体问题，我会基于数据给出详细分析和可解释的建议。"""
        
        return AIChatMessage(
            id=str(uuid.uuid4()),
            role="assistant",
            content=content,
            timestamp=datetime.now().isoformat(),
            dataReferences=[],
            suggestions=[
                "为什么GMV下降？",
                "哪些商品有库存风险？",
                "转化率怎么算的？"
            ]
        )


@router.post("/chat", response_model=AIChatMessage)
async def chat(request: AIChatRequest):
    return await get_ai_response(request.message, request.context)
