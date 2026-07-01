import pandas as pd
import json
import os

data_dir = "d:/TraeData/AI数据产品demo/data_export"

# 读取数据
orders_df = pd.read_csv(os.path.join(data_dir, "olist_orders_dataset.csv"))
order_items_df = pd.read_csv(os.path.join(data_dir, "olist_order_items_dataset.csv"))
customers_df = pd.read_csv(os.path.join(data_dir, "olist_customers_dataset.csv"))
products_df = pd.read_csv(os.path.join(data_dir, "olist_products_dataset.csv"))
reviews_df = pd.read_csv(os.path.join(data_dir, "olist_order_reviews_dataset.csv"))

# 过滤已交付订单
delivered_orders = orders_df[orders_df["order_status"] == "delivered"].copy()
delivered_orders["order_purchase_timestamp"] = pd.to_datetime(delivered_orders["order_purchase_timestamp"])
delivered_orders["year_month"] = delivered_orders["order_purchase_timestamp"].dt.strftime("%Y-%m")

# 合并数据
orders_with_items = pd.merge(
    delivered_orders[["order_id", "customer_id", "year_month"]],
    order_items_df[["order_id", "product_id", "price"]],
    on="order_id"
)

orders_with_customers = pd.merge(
    orders_with_items,
    customers_df[["customer_id", "customer_unique_id", "customer_state"]],
    on="customer_id"
)

orders_with_products = pd.merge(
    orders_with_items,
    products_df[["product_id", "product_category_name"]],
    on="product_id"
)

print("=== 商品种类分布 ===")
category_gmv = orders_with_products.groupby("product_category_name")["price"].sum().sort_values(ascending=False)
for cat, gmv in category_gmv.head(8).items():
    name = cat if pd.notna(cat) else "Unknown"
    print(f'{{"name": "{name}", "gmv": {gmv:.2f}}},')

print("\n=== 地区GMV排名 ===")
region_gmv = orders_with_customers.groupby("customer_state")["price"].sum().sort_values(ascending=False)
total = region_gmv.sum()
for state, gmv in region_gmv.head(10).items():
    pct = (gmv / total * 100)
    print(f'{{"name": "{state}", "gmv": {gmv:.2f}, "percentage": {pct:.1f}}},')
