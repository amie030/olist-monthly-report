import pandas as pd

print("=== 步骤1: 读取数据 ===")
orders_df = pd.read_csv("d:/TraeData/AI数据产品demo/data_export/olist_orders_dataset.csv", dtype=str)
items_df = pd.read_csv("d:/TraeData/AI数据产品demo/data_export/olist_order_items_dataset.csv", dtype=str)

print(f"订单总数: {len(orders_df)}")
print(f"订单项总数: {len(items_df)}")

print("\n=== 步骤2: 检查数据样本 ===")
print("订单表前3行:")
print(orders_df[['order_id', 'order_status', 'order_purchase_timestamp']].head(3))
print("\n订单项表前3行:")
print(items_df[['order_id', 'price']].head(3))

print("\n=== 步骤3: 筛选已交付订单 ===")
delivered_orders = orders_df[orders_df["order_status"] == "delivered"].copy()
print(f"已交付订单数: {len(delivered_orders)}")

print("\n=== 步骤4: 提取年月 ===")
delivered_orders["year_month"] = delivered_orders["order_purchase_timestamp"].str[:7]
print("年月分布示例:")
print(delivered_orders["year_month"].value_counts().head(10))

print("\n=== 步骤5: 关联订单和订单项 ===")
merged_df = pd.merge(
    delivered_orders[["order_id", "year_month"]],
    items_df[["order_id", "price"]],
    on="order_id",
    how="inner"
)
print(f"关联后的记录数: {len(merged_df)}")

print("\n=== 步骤6: 转换为数值 ===")
merged_df["price"] = pd.to_numeric(merged_df["price"], errors="coerce")

print("\n=== 步骤7: 按月汇总GMV ===")
monthly_gmv = merged_df.groupby("year_month")["price"].sum()

print("\n=== 2018年各月GMV ===")
for month in sorted(monthly_gmv.index):
    if month.startswith("2018"):
        print(f"{month}: R$ {monthly_gmv[month]:,.2f}")

print("\n=== 验证2018-08 ===")
aug_data = merged_df[merged_df["year_month"] == "2018-08"]
print(f"2018-08订单数: {aug_data['order_id'].nunique()}")
print(f"2018-08订单项数: {len(aug_data)}")
print(f"2018-08 GMV: R$ {aug_data['price'].sum():,.2f}")
