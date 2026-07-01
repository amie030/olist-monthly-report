
import pandas as pd
import json
import os

data_dir = "d:/TraeData/AI数据产品demo/data_export"

# 1. 读取订单和订单项数据
orders_df = pd.read_csv(os.path.join(data_dir, "olist_orders_dataset.csv"))
order_items_df = pd.read_csv(os.path.join(data_dir, "olist_order_items_dataset.csv"))
customers_df = pd.read_csv(os.path.join(data_dir, "olist_customers_dataset.csv"))

# 2. 过滤已交付的订单
delivered_orders = orders_df[orders_df["order_status"] == "delivered"].copy()

# 3. 处理时间戳，提取月份
delivered_orders["order_purchase_timestamp"] = pd.to_datetime(delivered_orders["order_purchase_timestamp"])
delivered_orders["year_month"] = delivered_orders["order_purchase_timestamp"].dt.strftime("%Y-%m")
delivered_orders["month"] = delivered_orders["order_purchase_timestamp"].dt.month

# 4. 合并订单和订单项数据
orders_with_items = pd.merge(
    delivered_orders[["order_id", "customer_id", "year_month", "month"]],
    order_items_df[["order_id", "price"]],
    on="order_id"
)

# 5. 合并客户数据以获取客户唯一ID
orders_with_customers = pd.merge(
    orders_with_items,
    customers_df[["customer_id", "customer_unique_id"]],
    on="customer_id"
)

# 6. 按月份聚合计算指标
monthly_metrics = []
sorted_months = sorted(orders_with_customers["year_month"].unique())

for year_month in sorted_months:
    month_data = orders_with_customers[orders_with_customers["year_month"] == year_month]
    
    # 计算 GMV (总销售额)
    gmv = month_data["price"].sum()
    
    # 计算订单数 (唯一订单ID)
    order_count = month_data["order_id"].nunique()
    
    # 计算购买用户数 (唯一用户ID)
    customer_count = month_data["customer_unique_id"].nunique()
    
    # 计算客单价
    avg_order_value = gmv / order_count if order_count > 0 else 0
    
    monthly_metrics.append({
        "year_month": year_month,
        "gmv": round(gmv, 2),
        "orders": order_count,
        "users": customer_count,
        "avg_order": round(avg_order_value, 2)
    })

# 7. 获取最后8个月的数据（如果数据不足8个月则有多少算多少）
last_8_months = monthly_metrics[-8:] if len(monthly_metrics) > 8 else monthly_metrics

# 8. 构建前端需要的数据结构
chart_data = {
    "gmv": [m["gmv"] for m in last_8_months],
    "orders": [m["orders"] for m in last_8_months],
    "users": [m["users"] for m in last_8_months],
    "avg_order": [m["avg_order"] for m in last_8_months],
    "months": [m["year_month"] for m in last_8_months]
}

# 9. 获取当月和上月数据用于 KPI 卡片
current_month = last_8_months[-1] if last_8_months else {"gmv": 0, "orders": 0, "users": 0, "avg_order": 0}
prev_month = last_8_months[-2] if len(last_8_months) > 1 else {"gmv": 0, "orders": 0, "users": 0, "avg_order": 0}

# 10. 计算环比增长率
def calculate_growth(current, prev):
    if prev == 0:
        return 0
    return round(((current - prev) / prev) * 100, 1)

kpi_data = {
    "current": current_month,
    "previous": prev_month,
    "growth": {
        "gmv": calculate_growth(current_month["gmv"], prev_month["gmv"]),
        "orders": calculate_growth(current_month["orders"], prev_month["orders"]),
        "users": calculate_growth(current_month["users"], prev_month["users"]),
        "avg_order": calculate_growth(current_month["avg_order"], prev_month["avg_order"])
    }
}

# 11. 输出结果供调试
print("=== 最后8个月的数据 ===")
for i, m in enumerate(last_8_months):
    print(f"{i+1}. {m['year_month']}: GMV={m['gmv']}, 订单={m['orders']}, 用户={m['users']}, 客单价={m['avg_order']}")

print("\n=== KPI 数据 ===")
print(f"当月: {kpi_data['current']}")
print(f"上月: {kpi_data['previous']}")
print(f"增长率: {kpi_data['growth']}")

# 12. 将数据写入 JavaScript 文件
js_content = f"""const chartData = {{
    gmv: {json.dumps(chart_data['gmv'])},
    orders: {json.dumps(chart_data['orders'])},
    users: {json.dumps(chart_data['users'])},
    avg_order: {json.dumps(chart_data['avg_order'])}
}};

const kpiData = {json.dumps(kpi_data, indent=4)};
"""

with open("d:/TraeData/AI数据产品demo/real_data.js", "w", encoding="utf-8") as f:
    f.write(js_content)

print("\n✅ 数据已生成并保存到 real_data.js")
