"""
一键运行脚本
1. 计算所有数据指标（GMV、品类、区域等）
2. 调用DeepSeek API生成AI洞察（所有月份）
3. 将数据和AI洞察合并写入real_data.js
"""

import os
import json
import subprocess
import sys


def main():
    print("=" * 60)
    print("AI电商经营月报 - 数据处理流程")
    print("=" * 60)
    
    # Step 1: 计算基础数据
    print("\n[Step 1] 正在计算基础数据...")
    try:
        subprocess.run(
            [sys.executable, "d:/TraeData/AI数据产品demo/calculate_all_data.py"],
            check=True
        )
        print("✓ 基础数据计算完成")
    except subprocess.CalledProcessError as e:
        print(f"✗ 基础数据计算失败: {e}")
        return
    
    # Step 2: 检查.env文件是否存在
    env_path = "d:/TraeData/AI数据产品demo/.env"
    if not os.path.exists(env_path):
        print("\n[Step 2] 检测到未配置API Key")
        print("请先创建.env文件并配置DEEPSEEK_API_KEY")
        print("参考.env.example文件")
        return
    
    # Step 3: 调用DeepSeek生成AI洞察（所有月份）
    print("\n[Step 3] 正在调用DeepSeek API生成AI洞察（所有月份）...")
    try:
        subprocess.run(
            [sys.executable, "d:/TraeData/AI数据产品demo/generate_ai_insights.py"],
            check=True
        )
        print("✓ AI洞察生成完成")
    except subprocess.CalledProcessError as e:
        print(f"✗ AI洞察生成失败: {e}")
        return
    
    # Step 4: 合并数据和AI洞察到real_data.js
    print("\n[Step 4] 正在合并数据到real_data.js...")
    merge_data_to_js()
    
    print("\n" + "=" * 60)
    print("全部完成！请打开 ai_monthly_report.html 查看效果")
    print("=" * 60)


def merge_data_to_js():
    """将AI洞察合并到real_data.js"""
    ai_path = "d:/TraeData/AI数据产品demo/ai_insights_all.json"
    
    if not os.path.exists(ai_path):
        print("⚠ ai_insights_all.json不存在，跳过合并")
        return
    
    with open(ai_path, "r", encoding="utf-8") as f:
        all_insights = json.load(f)
    
    js_path = "d:/TraeData/AI数据产品demo/real_data.js"
    with open(js_path, "r", encoding="utf-8") as f:
        js_content = f.read()
    
    # 用Node.js解析real_data.js获取真实数据
    import subprocess
    temp_path = "d:/TraeData/AI数据产品demo/_temp_extract.js"
    extract_code = '''
const realDataJs = require('fs').readFileSync('d:/TraeData/AI数据产品demo/real_data.js', 'utf-8');
const sandbox = {};
sandbox.window = sandbox;
const fn = new Function('window', realDataJs);
fn(sandbox);
process.stdout.write(JSON.stringify(sandbox.realData));
'''
    with open(temp_path, "w", encoding="utf-8") as f:
        f.write(extract_code)
    
    result = subprocess.run(["node", temp_path], capture_output=True, text=True, encoding="utf-8")
    try:
        os.remove(temp_path)
    except:
        pass
    
    if result.returncode != 0:
        print(f"⚠ 解析数据失败: {result.stderr}")
        return
    
    real_data = json.loads(result.stdout)
    
    # 为每个月生成结构化摘要
    months_2018 = real_data["months_2018"]
    months_2017 = real_data["months_2017"]
    
    for month, insights in all_insights.items():
        month_idx = next((i for i, m in enumerate(months_2018) if m["month"] == month), None)
        if month_idx is None:
            continue
        
        current = months_2018[month_idx]
        prev_month = months_2018[month_idx - 1] if month_idx > 0 else None
        yoy_month = months_2017[month_idx] if len(months_2017) > month_idx else None
        
        gmv_mom = round((current["gmv"] - prev_month["gmv"]) / prev_month["gmv"] * 100, 1) if prev_month else 0
        gmv_yoy = round((current["gmv"] - yoy_month["gmv"]) / yoy_month["gmv"] * 100, 1) if yoy_month else 0
        order_mom = round((current["order_count"] - prev_month["order_count"]) / prev_month["order_count"] * 100, 1) if prev_month else 0
        order_yoy = round((current["order_count"] - yoy_month["order_count"]) / yoy_month["order_count"] * 100, 1) if yoy_month else 0
        user_mom = round((current["user_count"] - prev_month["user_count"]) / prev_month["user_count"] * 100, 1) if prev_month else 0
        user_yoy = round((current["user_count"] - yoy_month["user_count"]) / yoy_month["user_count"] * 100, 1) if yoy_month else 0
        avg_mom = round((current["avg_order_value"] - prev_month["avg_order_value"]) / prev_month["avg_order_value"] * 100, 1) if prev_month else 0
        avg_yoy = round((current["avg_order_value"] - yoy_month["avg_order_value"]) / yoy_month["avg_order_value"] * 100, 1) if yoy_month else 0
        
        month_data = real_data.get("monthly_data", {}).get(month, {})
        category_gmv = month_data.get("category_gmv", [])
        state_gmv = month_data.get("state_gmv", [])
        
        highlight_category = {"name": category_gmv[0]["name"], "share": category_gmv[0]["percentage"]} if category_gmv else {"name": "", "share": 0}
        highlight_region = {"name": state_gmv[0]["name"], "share": state_gmv[0]["percentage"]} if state_gmv else {"name": "", "share": 0}
        
        summary_structured = {
            "gmv_mom": {"value": gmv_mom, "label": "GMV"},
            "gmv_yoy": {"value": gmv_yoy, "label": "GMV"},
            "order_mom": {"value": order_mom, "label": "订单量"},
            "order_yoy": {"value": order_yoy, "label": "订单量"},
            "user_mom": {"value": user_mom, "label": "用户数"},
            "user_yoy": {"value": user_yoy, "label": "用户数"},
            "avg_mom": {"value": avg_mom, "label": "客单价"},
            "avg_yoy": {"value": avg_yoy, "label": "客单价"},
            "highlight_category": highlight_category,
            "highlight_region": highlight_region,
            "key_message": insights.get("summary", "")[:50]
        }
        
        insights["summary_structured"] = summary_structured
    
    # 将AI洞察转换为JS格式
    ai_js = json.dumps(all_insights, ensure_ascii=False, indent=2)
    
    # 在real_data.js中添加ai_insights字段
    if "ai_insights" not in js_content:
        insert_pos = js_content.rfind("};")
        new_content = js_content[:insert_pos] + f""",
  ai_insights: {ai_js}
""" + js_content[insert_pos:]
        
        with open(js_path, "w", encoding="utf-8") as f:
            f.write(new_content)
        print("✓ AI洞察已合并到real_data.js")
    else:
        import re
        pattern = r'ai_insights:\s*\{.*?\}'
        replacement = f'ai_insights: {ai_js}'
        new_content = re.sub(pattern, replacement, js_content, flags=re.DOTALL)
        
        with open(js_path, "w", encoding="utf-8") as f:
            f.write(new_content)
        print("✓ AI洞察已更新")


if __name__ == "__main__":
    main()