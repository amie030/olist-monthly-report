import pandas as pd
import json
from datetime import datetime

# 读取数据
orders = pd.read_csv("data_export/olist_orders_dataset.csv")
order_items = pd.read_csv("data_export/olist_order_items_dataset.csv")
products = pd.read_csv("data_export/olist_products_dataset.csv")
mapping_df = pd.read_csv("data_export/category_mapping.csv")

# 创建品类映射字典
category_map = dict(zip(mapping_df['category_en'], mapping_df['category_zh']))
group_map = dict(zip(mapping_df['category_en'], mapping_df['category_group']))

# 转换时间字段
orders['order_purchase_timestamp'] = pd.to_datetime(orders['order_purchase_timestamp'])
orders['year_month'] = orders['order_purchase_timestamp'].dt.strftime('%Y-%m')

# 只统计已送达订单
delivered_orders = orders[orders['order_status'] == 'delivered'].copy()

# 关联订单项（每个订单只取一条记录，避免重复）
order_items_unique = order_items.drop_duplicates(subset=['order_id'])

# 关联产品信息
order_items_with_products = order_items_unique.merge(products[['product_id', 'product_category_name']], on='product_id', how='left')

# 关联订单信息
orders_with_products = delivered_orders.merge(order_items_with_products[['order_id', 'price', 'product_category_name']], on='order_id', how='left')

# 应用品类映射
orders_with_products['category_zh'] = orders_with_products['product_category_name'].map(
    lambda x: category_map.get(x, '未分类')
)
orders_with_products['category_group'] = orders_with_products['product_category_name'].map(
    lambda x: group_map.get(x, '综合零售')
)

# 计算2018年8月数据
aug_2018 = orders_with_products[orders_with_products['year_month'] == '2018-08']
aug_gmv = aug_2018['price'].sum()

# 计算环比（2018年7月）
jul_2018 = orders_with_products[orders_with_products['year_month'] == '2018-07']
jul_gmv = jul_2018['price'].sum()
gmv_mom = (aug_gmv - jul_gmv) / jul_gmv * 100 if jul_gmv > 0 else 0

# 计算同比（2017年8月）
aug_2017 = orders_with_products[orders_with_products['year_month'] == '2017-08']
aug_2017_gmv = aug_2017['price'].sum()
gmv_yoy = (aug_gmv - aug_2017_gmv) / aug_2017_gmv * 100 if aug_2017_gmv > 0 else 0

# 计算订单数
aug_orders = aug_2018['order_id'].nunique()
jul_orders = jul_2018['order_id'].nunique()
aug_2017_orders = aug_2017['order_id'].nunique()
orders_mom = (aug_orders - jul_orders) / jul_orders * 100 if jul_orders > 0 else 0
orders_yoy = (aug_orders - aug_2017_orders) / aug_2017_orders * 100 if aug_2017_orders > 0 else 0

# 计算客单价
aug_aov = aug_gmv / aug_orders if aug_orders > 0 else 0
jul_aov = jul_gmv / jul_orders if jul_orders > 0 else 0
aug_2017_aov = aug_2017_gmv / aug_2017_orders if aug_2017_orders > 0 else 0
aov_mom = (aug_aov - jul_aov) / jul_aov * 100 if jul_aov > 0 else 0
aov_yoy = (aug_aov - aug_2017_aov) / aug_2017_aov * 100 if aug_2017_aov > 0 else 0

# 品类GMV统计（按大类分组）
category_stats = aug_2018.groupby('category_group').agg(
    gmv=('price', 'sum'),
    order_count=('order_id', 'nunique')
).reset_index().sort_values('gmv', ascending=False)

# 计算占比
total_gmv = aug_gmv
category_stats['percentage'] = (category_stats['gmv'] / total_gmv * 100).round(2)

# 取TOP8 + 其他
top8 = category_stats.head(8).copy()
other_gmv = category_stats.iloc[8:]['gmv'].sum() if len(category_stats) > 8 else 0
other_orders = category_stats.iloc[8:]['order_count'].sum() if len(category_stats) > 8 else 0

if other_gmv > 0:
    other_row = pd.DataFrame({
        'category_group': ['其他'],
        'gmv': [other_gmv],
        'order_count': [other_orders],
        'percentage': [round(other_gmv / total_gmv * 100, 2)]
    })
    category_final = pd.concat([top8, other_row], ignore_index=True)
else:
    category_final = top8

# 地区GMV统计
customers = pd.read_csv("data_export/olist_customers_dataset.csv")
orders_with_customers = aug_2018.merge(customers[['customer_id', 'customer_state']], on='customer_id', how='left')
state_stats = orders_with_customers.groupby('customer_state').agg(
    gmv=('price', 'sum'),
    order_count=('order_id', 'nunique')
).reset_index().sort_values('gmv', ascending=False)

state_stats['percentage'] = (state_stats['gmv'] / total_gmv * 100).round(2)
top8_states = state_stats.head(8)
other_states_gmv = state_stats.iloc[8:]['gmv'].sum() if len(state_stats) > 8 else 0
other_states_orders = state_stats.iloc[8:]['order_count'].sum() if len(state_stats) > 8 else 0

if other_states_gmv > 0:
    other_state_row = pd.DataFrame({
        'customer_state': ['其他'],
        'gmv': [other_states_gmv],
        'order_count': [other_states_orders],
        'percentage': [round(other_states_gmv / total_gmv * 100, 2)]
    })
    state_final = pd.concat([top8_states, other_state_row], ignore_index=True)
else:
    state_final = top8_states

# 月度趋势（近12个月）
monthly_stats = orders_with_products.groupby('year_month').agg(
    gmv=('price', 'sum'),
    orders=('order_id', 'nunique')
).reset_index().sort_values('year_month')

# 取最近12个月
monthly_stats = monthly_stats.tail(12)

# 生成JS数据
js_data = f"""// 自动生成的数据文件 - {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
const realData = {{
    kpi: {{
        gmv: {{
            value: {round(aug_gmv, 2)},
            mom: {round(gmv_mom, 2)},
            yoy: {round(gmv_yoy, 2)}
        }},
        orders: {{
            value: {aug_orders},
            mom: {round(orders_mom, 2)},
            yoy: {round(orders_yoy, 2)}
        }},
        aov: {{
            value: {round(aug_aov, 2)},
            mom: {round(aov_mom, 2)},
            yoy: {round(aov_yoy, 2)}
        }}
    }},
    category: {json.dumps(category_final.to_dict('records'), ensure_ascii=False, indent=4)},
    region: {json.dumps(state_final.to_dict('records'), ensure_ascii=False, indent=4)},
    trend: {json.dumps(monthly_stats.to_dict('records'), ensure_ascii=False, indent=4)}
}};
"""

# 写入文件
with open("real_data.js", "w", encoding="utf-8") as f:
    f.write(js_data)

print("数据更新完成！")
print(f"2018年8月GMV: R$ {aug_gmv:,.2f}")
print(f"环比: {gmv_mom:.2f}%")
print(f"同比: {gmv_yoy:.2f}%")
print(f"订单数: {aug_orders}")
print(f"品类数量: {len(category_stats)}")