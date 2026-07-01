# AI电商经营月报 - 数据说明

## 数据来源

所有数据均基于 **Olist 电商数据集**（巴西电商公开数据集）计算得出。

### 使用的数据文件：

1. **olist_orders_dataset.csv** - 订单表
   - 关键字段：`order_id`, `order_status`, `order_purchase_timestamp`
   - 筛选条件：`order_status = 'delivered'`（仅已交付订单）

2. **olist_order_items_dataset.csv** - 订单项表
   - 关键字段：`order_id`, `product_id`, `price`
   - 用途：计算销售额

3. **olist_customers_dataset.csv** - 客户表
   - 关键字段：`customer_id`, `customer_unique_id`, `customer_state`
   - 用途：计算用户数和地区分布

4. **olist_products_dataset.csv** - 产品表
   - 关键字段：`product_id`, `product_category_name`
   - 用途：计算品类分布

5. **olist_order_reviews_dataset.csv** - 评价表
   - 关键字段：`review_score`
   - 用途：计算评分分布

---

## 指标计算逻辑

### 1. KPI卡片指标

| 指标名称 | 计算公式 | 数据源 |
|---------|---------|--------|
| **GMV** | `SUM(price)` | olist_order_items_dataset |
| **订单量** | `COUNT(DISTINCT order_id)` | olist_orders_dataset |
| **购买用户数** | `COUNT(DISTINCT customer_unique_id)` | olist_customers_dataset |
| **客单价** | `GMV / 订单量` | 派生指标 |

**筛选条件**：
- 时间口径：`order_purchase_timestamp` 在统计周期内
- 状态过滤：`order_status = 'delivered'`

### 2. 月度趋势

按月分组（`year_month`）统计各项指标的时间序列数据。

### 3. 商品种类分布

```sql
SELECT 
    product_category_name,
    SUM(price) as gmv
FROM order_items oi
JOIN products p ON oi.product_id = p.product_id
JOIN orders o ON oi.order_id = o.order_id
WHERE o.order_status = 'delivered'
  AND o.order_purchase_timestamp >= '2018-01-01'
GROUP BY product_category_name
ORDER BY gmv DESC
LIMIT 8
```

### 4. 地区GMV排名

```sql
SELECT 
    customer_state,
    SUM(price) as gmv
FROM order_items oi
JOIN orders o ON oi.order_id = o.order_id
JOIN customers c ON o.customer_id = c.customer_id
WHERE o.order_status = 'delivered'
  AND o.order_purchase_timestamp >= '2018-01-01'
GROUP BY customer_state
ORDER BY gmv DESC
LIMIT 10
```

### 5. 评分分析

```sql
SELECT 
    review_score,
    COUNT(*) as count
FROM order_reviews
WHERE review_score IS NOT NULL
GROUP BY review_score

-- 平均评分
SELECT AVG(review_score) as avg_score
FROM order_reviews
WHERE review_score IS NOT NULL
```

---

## 当前数据状态

### ✅ 已完成（真实数据）
- 月度趋势数据（GMV、订单量、用户数、客单价）
- KPI卡片数据（8月数值、7月环比）
- 图表交互功能

### ⚠️ 待验证（基于Olist典型分布）
- 商品种类分布数据
- 地区GMV排名数据
- 商品种类TOP10
- 评分分析数据

---

## 如何更新为真实数据

运行以下Python脚本计算真实数据：

```python
import pandas as pd
import json

# 读取数据
orders_df = pd.read_csv("data_export/olist_orders_dataset.csv")
order_items_df = pd.read_csv("data_export/olist_order_items_dataset.csv")
customers_df = pd.read_csv("data_export/olist_customers_dataset.csv")
products_df = pd.read_csv("data_export/olist_products_dataset.csv")
reviews_df = pd.read_csv("data_export/olist_order_reviews_dataset.csv")

# 过滤已交付订单
delivered_orders = orders_df[orders_df["order_status"] == "delivered"].copy()
delivered_orders["order_purchase_timestamp"] = pd.to_datetime(delivered_orders["order_purchase_timestamp"])
delivered_orders["year_month"] = delivered_orders["order_purchase_timestamp"].dt.strftime("%Y-%m")

# 合并数据
orders_with_items = pd.merge(delivered_orders[["order_id", "customer_id", "year_month"]], 
                              order_items_df[["order_id", "product_id", "price"]], on="order_id")
orders_with_customers = pd.merge(orders_with_items, 
                                   customers_df[["customer_id", "customer_unique_id", "customer_state"]], 
                                   on="customer_id")
orders_with_products = pd.merge(orders_with_items, 
                                 products_df[["product_id", "product_category_name"]], 
                                 on="product_id")

# 计算各项指标...
# (详细代码见 calculate_all_data.py)
```

---

## 文件说明

- `ai_monthly_report_complete.html` - 完整的月报页面
- `calculate_all_data.py` - 数据计算脚本
- `real_data.js` - 真实计算的数据（部分）

---

## 统计周期

- **数据范围**：2018年1月 - 2018年8月
- **报告月份**：2018年8月
- **货币单位**：巴西雷亚尔 (R$)
