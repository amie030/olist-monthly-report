"""
AI洞察生成脚本
调用DeepSeek API生成经营月报的AI分析内容
支持按指定月份生成
"""

import os
import json
import re
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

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
    import subprocess

    temp_path = "d:/TraeData/AI数据产品demo/_temp_extract.js"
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


def get_month_data(data, month):
    """获取指定月份的数据"""
    months_2018 = data["months_2018"]
    months_2017 = data["months_2017"]
    
    current_idx = next((i for i, m in enumerate(months_2018) if m["month"] == month), None)
    
    if current_idx is None:
        raise ValueError(f"未找到月份: {month}")
    
    current = months_2018[current_idx]
    
    prev_month = None
    if current_idx > 0:
        prev_month = months_2018[current_idx - 1]
    else:
        prev_month = next((m for m in months_2017 if m["month"] == "2017-12"), None)
    
    yoy_month = months_2017[current_idx] if len(months_2017) > current_idx else None
    
    month_data = data.get("monthly_data", {}).get(month, {})
    
    return {
        "current": current,
        "prev_month": prev_month,
        "yoy_month": yoy_month,
        "category_gmv": month_data.get("category_gmv", []),
        "state_gmv": month_data.get("state_gmv", []),
        "category_drill": month_data.get("category_drill", {}),
        "region_drill": month_data.get("region_drill", {}),
        "month": month,
        "all_months_2018": months_2018
    }


def detect_insights(month_data):
    """检测数据中的风险点和亮点"""
    insights = {
        "risks": [],
        "opportunities": []
    }
    
    current = month_data["current"]
    prev_month = month_data["prev_month"]
    yoy_month = month_data["yoy_month"]
    category_gmv = month_data["category_gmv"]
    all_months_2018 = month_data["all_months_2018"]
    month = month_data["month"]
    
    month_idx = next((i for i, m in enumerate(all_months_2018) if m["month"] == month), 0)
    
    if prev_month:
        for metric in ["gmv", "order_count", "user_count", "avg_order_value"]:
            mom_change = (current[metric] - prev_month[metric]) / prev_month[metric] * 100
            
            if mom_change < -5:
                metric_name = {
                    "gmv": "GMV",
                    "order_count": "订单量",
                    "user_count": "用户数",
                    "avg_order_value": "客单价"
                }[metric]
                insights["risks"].append({
                    "type": "环比下降",
                    "metric": metric_name,
                    "detail": f"{metric_name}环比下降{abs(mom_change):.1f}%",
                    "severity": "high" if abs(mom_change) > 10 else "medium"
                })
    
    if yoy_month:
        for metric in ["gmv", "order_count", "user_count"]:
            yoy_change = (current[metric] - yoy_month[metric]) / yoy_month[metric] * 100
            if yoy_change > 30:
                metric_name = {
                    "gmv": "GMV",
                    "order_count": "订单量",
                    "user_count": "用户数"
                }[metric]
                insights["opportunities"].append({
                    "type": "同比大增",
                    "metric": metric_name,
                    "detail": f"{metric_name}同比增长{yoy_change:.1f}%，表现强劲",
                    "severity": "positive"
                })
    
    if month_idx >= 3:
        recent_4 = all_months_2018[month_idx-3:month_idx+1]
        for metric in ["gmv", "order_count"]:
            values = [m[metric] for m in recent_4]
            if all(values[i] > values[i+1] for i in range(len(values)-1)):
                decline_pct = (values[0] - values[-1]) / values[0] * 100
                metric_name = {
                    "gmv": "GMV",
                    "order_count": "订单量",
                    "user_count": "用户数",
                    "avg_order_value": "客单价"
                }[metric]
                insights["risks"].append({
                    "type": "连续下降",
                    "metric": metric_name,
                    "detail": f"{metric_name}连续4个月下降，累计下降{decline_pct:.1f}%",
                    "severity": "high" if decline_pct > 10 else "medium"
                })
    
    for cat in category_gmv:
        if cat["percentage"] > 20:
            insights["opportunities"].append({
                "type": "品类主导",
                "metric": cat["name"],
                "detail": f"{cat['name']}占比{cat['percentage']}%，是核心品类",
                "severity": "info"
            })
        if cat["percentage"] < 3 and cat["name"] != "其他":
            insights["risks"].append({
                "type": "品类弱势",
                "metric": cat["name"],
                "detail": f"{cat['name']}占比仅{cat['percentage']}%，需关注",
                "severity": "low"
            })
    
    return insights


def generate_ai_insights(month_data, detected_insights):
    """调用DeepSeek API生成AI洞察"""
    
    current = month_data["current"]
    prev_month = month_data["prev_month"]
    yoy_month = month_data["yoy_month"]
    month = month_data["month"]
    
    gmv_mom = (current["gmv"] - prev_month["gmv"]) / prev_month["gmv"] * 100 if prev_month else 0
    gmv_yoy = (current["gmv"] - yoy_month["gmv"]) / yoy_month["gmv"] * 100 if yoy_month else 0
    order_mom = (current["order_count"] - prev_month["order_count"]) / prev_month["order_count"] * 100 if prev_month else 0
    order_yoy = (current["order_count"] - yoy_month["order_count"]) / yoy_month["order_count"] * 100 if yoy_month else 0
    user_mom = (current["user_count"] - prev_month["user_count"]) / prev_month["user_count"] * 100 if prev_month else 0
    user_yoy = (current["user_count"] - yoy_month["user_count"]) / yoy_month["user_count"] * 100 if yoy_month else 0
    
    category_json = json.dumps(month_data['category_gmv'], ensure_ascii=False, indent=2)
    state_json = json.dumps(month_data['state_gmv'], ensure_ascii=False, indent=2)
    risks_json = json.dumps(detected_insights['risks'], ensure_ascii=False, indent=2)
    opportunities_json = json.dumps(detected_insights['opportunities'], ensure_ascii=False, indent=2)

    prev_gmv_str = f"（上月R$ {prev_month['gmv']:.2f}）" if prev_month else "（无上月数据）"
    yoy_gmv_str = f"（去年R$ {yoy_month['gmv']:.2f}）" if yoy_month else "（无去年数据）"

    prompt = f"""你是一位专业的电商数据分析顾问，正在为客户撰写月度经营报告。

以下是{month}的关键数据：

## 整体表现
- GMV: R$ {current['gmv']:.2f}
- 订单量: {current['order_count']}单
- 用户数: {current['user_count']}人
- 客单价: R$ {current['avg_order_value']:.2f}

## 同比环比变化
- GMV环比: {gmv_mom:+.1f}%{prev_gmv_str}
- GMV同比: {gmv_yoy:+.1f}%{yoy_gmv_str}
- 订单量环比: {order_mom:+.1f}%
- 订单量同比: {order_yoy:+.1f}%
- 用户数环比: {user_mom:+.1f}%
- 用户数同比: {user_yoy:+.1f}%

## 品类分布（GMV占比）
{category_json}

## 区域分布（GMV占比）
{state_json}

## 自动检测到的风险点
{risks_json}

## 自动检测到的亮点
{opportunities_json}

## 可引用的指标ID列表（必须从以下选）
- "gmv": GMV（商品交易总额）
- "order_count": 订单量
- "user_count": 购买用户数
- "avg_order_value": 客单价
- "category_share": 品类GMV占比
- "region_share": 区域GMV占比
- "mom_change": 环比变化
- "yoy_change": 同比变化

## 数据预览类型说明（data_type必须从以下选）
- "single_month": 仅展示当月核心指标数据
- "mom_compare": 环比对比，展示本月和上月两个月数据对比
- "yoy_compare": 同比对比，展示本月和去年同月两个月数据对比
- "trend_months": 连续多月趋势，展示最近N个月的趋势数据（需要配合trend_months_count字段指定月数）
- "category_distribution": 品类分布，展示各品类GMV及占比
- "region_distribution": 区域分布，展示各区域GMV及占比

## 可用的数据字段（data_fields必须从以下选）
- gmv: GMV金额
- order_count: 订单量
- user_count: 用户数
- avg_order_value: 客单价
- percentage: 占比（品类/区域分布时使用）

请基于以上数据，生成一份简洁专业的经营洞察，要求：

1. **总体摘要**（100-150字）：分析本月经营状况的核心结论、风险点和建议方向。**不要重复罗列具体数字**，重点说明趋势背后的原因和影响。

2. **风险预警**：为每个风险点生成：
   - title: 风险标题
   - content: 风险分析（50-80字）
   - severity: high/medium/low
   - key_finding: 关键发现（用一句话说明AI看到了什么，比如"客单价下降5.6%抵消了订单量增长"）
   - data_used: 用到了哪些数据字段（数组，如["gmv", "order_count"]，使用小写英文字段名）
   - metric_refs: 引用了哪些指标ID（数组，从上面的指标ID列表中选）
   - data_type: 数据预览类型（字符串，从上面的data_type列表中选）
   - trend_months_count: 连续趋势的月数（整数，仅当data_type为"trend_months"时需要，如4）
   - data_fields: 预览数据中需要展示的字段（数组，从上面的可用数据字段中选）

3. **亮点发现**：为每个亮点生成：
   - title: 亮点标题
   - content: 亮点解读（50-80字）
   - severity: positive/info
   - key_finding: 关键发现
   - data_used: 用到了哪些数据字段（数组，使用小写英文字段名）
   - metric_refs: 引用了哪些指标ID（数组，从上面的指标ID列表中选）
   - data_type: 数据预览类型（字符串，从上面的data_type列表中选）
   - trend_months_count: 连续趋势的月数（整数，仅当data_type为"trend_months"时需要，如4）
   - data_fields: 预览数据中需要展示的字段（数组，从上面的可用数据字段中选）

4. **建议**：2-3条具体可执行的建议，每条50字以内

请以JSON格式返回，结构如下：
{{
  "summary": "总体摘要内容",
  "risks": [
    {{
      "title": "风险标题",
      "content": "风险分析内容",
      "severity": "high/medium/low",
      "key_finding": "AI看到的关键事实",
      "data_used": ["数据字段1", "数据字段2"],
      "metric_refs": ["指标ID1", "指标ID2"],
      "data_type": "mom_compare",
      "trend_months_count": 0,
      "data_fields": ["gmv", "order_count"]
    }}
  ],
  "opportunities": [
    {{
      "title": "亮点标题",
      "content": "亮点解读内容",
      "severity": "positive/info",
      "key_finding": "AI看到的关键事实",
      "data_used": ["数据字段1"],
      "metric_refs": ["指标ID1"],
      "data_type": "category_distribution",
      "trend_months_count": 0,
      "data_fields": ["gmv", "percentage"]
    }}
  ],
  "recommendations": ["建议1", "建议2", "建议3"]
}}

注意：
- 每条结论的 metric_refs 必须从上面的指标ID列表中选，不要编造
- data_used 列出具体用到的数据字段名（小写英文），如gmv、order_count等
- data_type 必须从上面的6种类型中选择，用于决定前端展示什么数据
- trend_months_count 仅当data_type为"trend_months"时填写，其他情况填0
- data_fields 指定预览表格中展示哪些列，从可用数据字段中选
- key_finding 要简洁有力，一句话说清事实
- 语言简洁专业，避免废话
"""

    response = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": "你是一位专业的电商数据分析顾问，擅长从数据中发现问题和机会，给出可执行的建议。"},
            {"role": "user", "content": prompt}
        ],
        temperature=0.7,
        max_tokens=2000,
        response_format={"type": "json_object"}
    )
    
    result = json.loads(response.choices[0].message.content)
    return result


def generate_mock_insights(month_data, detected_insights):
    """当API不可用时，生成Mock AI洞察（用于演示）"""
    current = month_data["current"]
    prev_month = month_data["prev_month"]
    yoy_month = month_data["yoy_month"]
    month = month_data["month"]

    gmv_mom = (current["gmv"] - prev_month["gmv"]) / prev_month["gmv"] * 100 if prev_month else 0
    gmv_yoy = (current["gmv"] - yoy_month["gmv"]) / yoy_month["gmv"] * 100 if yoy_month else 0
    order_mom = (current["order_count"] - prev_month["order_count"]) / prev_month["order_count"] * 100 if prev_month else 0
    order_yoy = (current["order_count"] - yoy_month["order_count"]) / yoy_month["order_count"] * 100 if yoy_month else 0
    user_mom = (current["user_count"] - prev_month["user_count"]) / prev_month["user_count"] * 100 if prev_month else 0
    user_yoy = (current["user_count"] - yoy_month["user_count"]) / yoy_month["user_count"] * 100 if yoy_month else 0
    avg_mom = (current["avg_order_value"] - prev_month["avg_order_value"]) / prev_month["avg_order_value"] * 100 if prev_month else 0
    avg_yoy = (current["avg_order_value"] - yoy_month["avg_order_value"]) / yoy_month["avg_order_value"] * 100 if yoy_month else 0

    summary = f"{month}GMV为R${current['gmv']:.0f}，环比{gmv_mom:+.1f}%，同比{gmv_yoy:+.1f}%。订单量{current['order_count']}单，环比{order_mom:+.1f}%，同比{order_yoy:+.1f}%。用户数{current['user_count']}人，环比{user_mom:+.1f}%，同比{user_yoy:+.1f}%。"

    risks = []
    if gmv_mom < -3:
        risks.append({
            "title": "GMV环比下滑",
            "content": f"{month}GMV环比下降{abs(gmv_mom):.1f}%。需分析原因并采取促销措施。",
            "severity": "high",
            "key_finding": f"GMV环比下降{abs(gmv_mom):.1f}%",
            "data_used": ["gmv", "avg_order_value", "order_count"],
            "metric_refs": ["gmv", "avg_order_value", "mom_change"],
            "data_type": "mom_compare",
            "trend_months_count": 0,
            "data_fields": ["gmv", "order_count", "user_count", "avg_order_value"]
        })
    if avg_mom < -3:
        risks.append({
            "title": "客单价持续走低",
            "content": f"客单价环比{avg_mom:+.1f}%。建议提升高客单商品曝光。",
            "severity": "medium",
            "key_finding": f"客单价环比下降{abs(avg_mom):.1f}%",
            "data_used": ["avg_order_value"],
            "metric_refs": ["avg_order_value", "mom_change"],
            "data_type": "mom_compare",
            "trend_months_count": 0,
            "data_fields": ["avg_order_value", "gmv", "order_count"]
        })

    opportunities = []
    if gmv_yoy > 30:
        opportunities.append({
            "title": "GMV同比增长强劲",
            "content": f"相比去年同期增长{gmv_yoy:.1f}%，业务实现规模化扩张。",
            "severity": "positive",
            "key_finding": f"GMV同比+{gmv_yoy:.1f}%",
            "data_used": ["gmv"],
            "metric_refs": ["gmv", "yoy_change"],
            "data_type": "yoy_compare",
            "trend_months_count": 0,
            "data_fields": ["gmv", "order_count", "user_count"]
        })
    if user_yoy > 30:
        opportunities.append({
            "title": "用户增长超预期",
            "content": f"用户数同比增长{user_yoy:.1f}%，新客获取能力强劲。",
            "severity": "positive",
            "key_finding": f"用户数同比+{user_yoy:.1f}%",
            "data_used": ["user_count", "order_count"],
            "metric_refs": ["user_count", "yoy_change"],
            "data_type": "yoy_compare",
            "trend_months_count": 0,
            "data_fields": ["user_count", "order_count", "gmv"]
        })
    if gmv_yoy <= 30 and gmv_mom > 0:
        opportunities.append({
            "title": "GMV环比增长",
            "content": f"GMV环比{gmv_mom:+.1f}%，呈现良好增长态势。",
            "severity": "positive",
            "key_finding": f"GMV环比+{gmv_mom:.1f}%",
            "data_used": ["gmv"],
            "metric_refs": ["gmv", "mom_change"],
            "data_type": "mom_compare",
            "trend_months_count": 0,
            "data_fields": ["gmv", "order_count", "user_count"]
        })

    recommendations = [
        "持续关注核心品类表现，优化商品结构",
        "加强用户运营，提升复购率",
        "拓展低渗透区域市场"
    ]

    return {
        "summary": summary,
        "risks": risks,
        "opportunities": opportunities,
        "recommendations": recommendations
    }


def generate_month_insights(data, month):
    """生成指定月份的AI洞察"""
    print(f"正在处理 {month}...")
    
    month_data = get_month_data(data, month)
    detected_insights = detect_insights(month_data)
    
    try:
        ai_insights = generate_ai_insights(month_data, detected_insights)
        print(f"  ✓ AI洞察生成成功（使用真实API）")
    except Exception as e:
        print(f"  ⚠ API调用失败: {e}")
        ai_insights = generate_mock_insights(month_data, detected_insights)
    
    return ai_insights


def main(target_month=None):
    """主函数"""
    print("正在加载数据...")
    data = load_real_data()
    
    if target_month:
        ai_insights = generate_month_insights(data, target_month)
        output_path = f"d:/TraeData/AI数据产品demo/ai_insights_{target_month.replace('-', '_')}.json"
        with open(output_path, "w", encoding="utf-8") as f:
            json.dump(ai_insights, f, ensure_ascii=False, indent=2)
        return {target_month: ai_insights}
    
    else:
        all_insights = {}
        target_months = ["2018-01", "2018-02", "2018-03", "2018-04", "2018-05", "2018-06", "2018-07", "2018-08"]
        
        for month in target_months:
            ai_insights = generate_month_insights(data, month)
            all_insights[month] = ai_insights
        
        output_path = "d:/TraeData/AI数据产品demo/ai_insights_all.json"
        with open(output_path, "w", encoding="utf-8") as f:
            json.dump(all_insights, f, ensure_ascii=False, indent=2)
        
        print(f"\n所有月份AI洞察已保存到 {output_path}")
        return all_insights


if __name__ == "__main__":
    import sys
    target_month = sys.argv[1] if len(sys.argv) > 1 else None
    main(target_month)