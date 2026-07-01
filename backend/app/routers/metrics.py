from fastapi import APIRouter
from app.schemas import MetricDefinition

router = APIRouter()

METRIC_DEFINITIONS = {
    "gmv": MetricDefinition(
        name="GMV",
        definition="已支付订单金额总和",
        formula="GMV = Σ(订单金额)",
        scope="2026-05-01 ~ 2026-05-31",
        includes=["优惠后金额", "实付金额"],
        excludes=["已退款订单", "未支付订单"],
        updateFrequency="每日更新"
    ),
    "orderCount": MetricDefinition(
        name="订单量",
        definition="已支付订单数量",
        formula="订单量 = COUNT(已支付订单)",
        scope="2026-05-01 ~ 2026-05-31",
        includes=["已支付订单"],
        excludes=["已退款订单", "待支付订单", "已取消订单"],
        updateFrequency="每日更新"
    ),
    "conversionRate": MetricDefinition(
        name="转化率",
        definition="支付用户数/访问用户数×100%",
        formula="转化率 = 支付用户数 / 访问用户数 × 100%",
        scope="2026-05-01 ~ 2026-05-31",
        includes=["完成支付的用户"],
        excludes=["只访问未注册用户", "退款用户"],
        updateFrequency="每日更新"
    ),
    "activeUsers": MetricDefinition(
        name="活跃用户",
        definition="7日内有行为的用户数",
        formula="活跃用户 = COUNT(DISTINCT user_id WHERE action_date >= NOW()-7)",
        scope="最近7天",
        includes=["有购买行为的用户", "有浏览行为的用户"],
        excludes=["已注销用户", "7天内未活跃用户"],
        updateFrequency="每日更新"
    ),
}


@router.get("/definition/{metric_name}", response_model=MetricDefinition)
async def get_metric_definition(metric_name: str):
    return METRIC_DEFINITIONS.get(
        metric_name,
        MetricDefinition(
            name=metric_name,
            definition="指标定义未找到",
            formula="N/A",
            scope="N/A",
            includes=[],
            excludes=[],
            updateFrequency="N/A"
        )
    )
