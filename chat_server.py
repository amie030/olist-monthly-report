"""
AI对答后端服务
基于FastAPI + DeepSeek API
本地部署，端口 8001
"""

import os
import json
import subprocess
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from openai import OpenAI

load_dotenv()

app = FastAPI(title="AI电商月报问答服务")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_key = os.getenv("DEEPSEEK_API_KEY")
if not api_key:
    raise ValueError("请在.env文件中配置DEEPSEEK_API_KEY")

client = OpenAI(
    api_key=api_key,
    base_url="https://api.deepseek.com"
)

model = os.getenv("DEEPSEEK_MODEL", "deepseek-chat")


def load_real_data():
    """从real_data.js加载已计算的数据"""
    temp_path = "d:/TraeData/AI数据产品demo/_temp_chat_data.js"
    js_code = '''
const realDataJs = require('fs').readFileSync('d:/TraeData/AI数据产品demo/real_data.js', 'utf-8');
const sandbox = {};
const window = sandbox;
eval(realDataJs);
process.stdout.write(JSON.stringify(window.realData));
'''
    with open(temp_path, "w", encoding="utf-8") as f:
        f.write(js_code)

    result = subprocess.run(
        ["node", temp_path],
        capture_output=True,
        text=True,
        encoding="utf-8"
    )

    try:
        os.remove(temp_path)
    except:
        pass

    if result.returncode != 0:
        raise ValueError(f"Node执行失败: {result.stderr}")

    data = json.loads(result.stdout)
    return data


real_data = load_real_data()


def build_data_context():
    """构建数据上下文（精简版，控制token）"""
    months_2017 = real_data.get("months_2017", [])
    months_2018 = real_data.get("months_2018", [])
    monthly_data = real_data.get("monthly_data", {})

    category_trend = {}
    region_trend = {}
    
    for month in sorted(monthly_data.keys()):
        mdata = monthly_data[month]
        cats = mdata.get("category_gmv", [])
        if cats:
            category_trend[month] = [
                {"品类": c["name"], "GMV": round(c["gmv"], 0), "占比": f"{c['percentage']:.1f}%"}
                for c in cats
            ]
        states = mdata.get("state_gmv", [])
        if states:
            region_trend[month] = [
                {"区域": s["name"], "GMV": round(s["gmv"], 0), "占比": f"{s['percentage']:.1f}%"}
                for s in states
            ]

    context = {
        "2017年月度汇总": [
            {
                "月份": m["month"],
                "GMV": round(m["gmv"], 0),
                "订单量": m["order_count"],
                "用户数": m["user_count"],
                "客单价": round(m["avg_order_value"], 2)
            }
            for m in months_2017
        ],
        "2018年月度汇总": [
            {
                "月份": m["month"],
                "GMV": round(m["gmv"], 0),
                "订单量": m["order_count"],
                "用户数": m["user_count"],
                "客单价": round(m["avg_order_value"], 2)
            }
            for m in months_2018
        ],
        "品类GMV月度趋势": category_trend,
        "区域GMV月度趋势": region_trend
    }

    return json.dumps(context, ensure_ascii=False, indent=2)


SYSTEM_PROMPT_TEMPLATE = """你是一位专业的Olist巴西电商数据分析师，专注于2017年1月至2018年8月的电商经营数据分析。

## 重要规则
1. **所有回答必须基于下方提供的真实数据，绝对不能编造数据**
2. 如果数据中没有相关信息，请明确说明"现有数据无法回答该问题"
3. 涉及数字时，请给出具体数值
4. 涉及同环比时，请给出具体的变化百分比
5. 回答简洁专业，有条理

## 数据范围
- 时间：2017年1月 至 2018年8月（共20个月）
- 订单状态：仅统计已交付订单（order_status = delivered）
- 数据来源：Olist巴西电商公开数据集

## 可用数据（真实数据）
{data_context}

## 指标定义
- GMV：商品交易总额，所有已支付订单的商品价格总和（不含运费）
- 订单量：已成功交付的订单总数（去重）
- 用户数：产生购买行为的独立用户数
- 客单价：GMV / 订单量
- 环比：本月 vs 上月的变化率
- 同比：本月 vs 去年同月的变化率

## 当前用户选中的月份
{current_month}

请基于以上数据回答用户的问题。如果问题涉及的数据不在上述范围内，请明确说明。
"""


class ChatRequest(BaseModel):
    message: str
    currentMonth: str = "2018-08"
    history: list = []


class ChatResponse(BaseModel):
    answer: str
    tokensUsed: int = 0


@app.get("/health")
def health_check():
    return {"status": "ok", "data_loaded": len(real_data.get("months_2018", [])) > 0}


@app.post("/api/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    try:
        data_context = build_data_context()
        system_prompt = SYSTEM_PROMPT_TEMPLATE.format(
            data_context=data_context,
            current_month=request.currentMonth
        )

        messages = [
            {"role": "system", "content": system_prompt}
        ]

        max_history = 5
        history = request.history[-max_history:] if request.history else []
        messages.extend(history)

        messages.append({"role": "user", "content": request.message})

        response = client.chat.completions.create(
            model=model,
            messages=messages,
            temperature=0.7,
            max_tokens=1000
        )

        answer = response.choices[0].message.content
        tokens_used = response.usage.total_tokens if response.usage else 0

        return ChatResponse(
            answer=answer,
            tokensUsed=tokens_used
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    print("=" * 60)
    print("AI电商月报问答服务启动中...")
    print("端口: 8001")
    print(f"模型: {model}")
    print(f"数据已加载: {len(real_data.get('months_2018', []))}个月(2018) / {len(real_data.get('months_2017', []))}个月(2017)")
    print("=" * 60)
    print("健康检查: http://localhost:8001/health")
    print("API地址: http://localhost:8001/api/chat")
    print("=" * 60)

    uvicorn.run(app, host="0.0.0.0", port=8001)
