import pandas as pd
import os

data_dir = "d:/TraeData/AI数据产品demo/data_export"

# 读取数据
orders_df = pd.read_csv(os.path.join(data_dir, "olist_orders_dataset.csv"))
order_items_df = pd.read_csv(os.path.join(data_dir, "olist_order_items_dataset.csv"))

print("=== 数据概览 ===")
print(f"订单数: {len(orders_df)}")
print(f"订单项数: {len(order_items_df)}")

# 过滤已交付订单
delivered_orders = orders_df[orders_df["order_status"] == "delivered"].copy()
print(f"\n已交付订单数: {len(delivered_orders)}")

# 处理时间
delivered_orders["order_purchase_timestamp"] = pd.to_datetime(delivered_orders["order_purchase_timestamp"])
delivered_orders["year_month"] = delivered_orders["order_purchase_timestamp"].dt.strftime("%Y-%m")

print("\n=== 按月统计 ===")
monthly_stats = delivered_orders.groupby("year_month").size().sort_index()
for month, count in monthly_stats.items():
    print(f"{month}: {count} 个订单")

# 合并订单项
merged = pd.merge(
    delivered_orders[["order_id", "year_month"]],
    order_items_df[["order_id", "price"]],
    on="order_id"
)

print("\n=== 按月计算GMV ===")
monthly_gmv = merged.groupby("year_month")["price"].sum().sort_index()
for month, gmv in monthly_gmv.items():
    print(f"{month}: R$ {gmv:.2f}")

# 单独检查2018-08
print("\n=== 2018年8月详细统计 ===")
august_data = merged[merged["year_month"] == "2018-08"]
print(f"订单项数: {len(august_data)}")
print(f"订单数(去重): {august_data['order_id'].nunique()}")
print(f"GMV: R$ {august_data['price'].sum():.2f}")

# 检查是否有重复数据
print(f"\n重复订单项数: {august_data.duplicated().sum()}")
