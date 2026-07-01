import pandas as pd

orders_df = pd.read_csv("d:/TraeData/AI数据产品demo/data_export/olist_orders_dataset.csv")
items_df = pd.read_csv("d:/TraeData/AI数据产品demo/data_export/olist_order_items_dataset.csv")
customers_df = pd.read_csv("d:/TraeData/AI数据产品demo/data_export/olist_customers_dataset.csv")
products_df = pd.read_csv("d:/TraeData/AI数据产品demo/data_export/olist_products_dataset.csv")
mapping_df = pd.read_csv("d:/TraeData/AI数据产品demo/data_export/category_mapping.csv")
state_df = pd.read_csv("d:/TraeData/AI数据产品demo/data_export/state_mapping.csv")

delivered_orders = orders_df[orders_df["order_status"] == "delivered"].copy()
delivered_orders["order_purchase_timestamp"] = pd.to_datetime(delivered_orders["order_purchase_timestamp"])
delivered_orders["year_month"] = delivered_orders["order_purchase_timestamp"].dt.strftime("%Y-%m")

items_dedup = items_df.drop_duplicates(subset=["order_id"], keep="first")

orders_with_items = pd.merge(
    delivered_orders,
    items_dedup,
    on="order_id",
    how="left"
)

orders_with_customers = pd.merge(
    orders_with_items,
    customers_df,
    on="customer_id",
    how="left"
)

orders_with_products = pd.merge(
    orders_with_customers,
    products_df,
    on="product_id",
    how="left"
)

monthly_stats = orders_with_products.groupby("year_month").agg(
    gmv=("price", "sum"),
    order_count=("order_id", "nunique"),
    user_count=("customer_unique_id", "nunique")
).reset_index()

monthly_stats["avg_order_value"] = monthly_stats["gmv"] / monthly_stats["order_count"]

target_months_2018 = ["2018-01", "2018-02", "2018-03", "2018-04", "2018-05", "2018-06", "2018-07", "2018-08"]
target_months_2017 = ["2017-01", "2017-02", "2017-03", "2017-04", "2017-05", "2017-06", "2017-07", "2017-08"]
target_months_2017_extra = ["2017-09", "2017-10", "2017-11", "2017-12"]

target_stats_2018 = monthly_stats[monthly_stats["year_month"].isin(target_months_2018)].sort_values("year_month")
target_stats_2017 = monthly_stats[monthly_stats["year_month"].isin(target_months_2017)].sort_values("year_month")
target_stats_2017_extra = monthly_stats[monthly_stats["year_month"].isin(target_months_2017_extra)].sort_values("year_month")

category_map = dict(zip(mapping_df['category_en'], mapping_df['category_zh']))
group_map = dict(zip(mapping_df['category_en'], mapping_df['category_group']))

orders_with_products['category_zh'] = orders_with_products['product_category_name'].apply(
    lambda x: category_map.get(x, '其他') if pd.notna(x) else '其他'
)
orders_with_products['category_group'] = orders_with_products['product_category_name'].apply(
    lambda x: group_map.get(x, '其他') if pd.notna(x) else '其他'
)

orders_with_products['category_group'] = orders_with_products['category_group'].replace('综合零售', '其他')

state_zh_map = dict(zip(state_df['state_code'], state_df['state_zh']))
state_region_map = dict(zip(state_df['state_code'], state_df['state_region']))

orders_with_products['region'] = orders_with_products['customer_state'].map(
    lambda x: state_region_map.get(x, '其他')
)

js_content = """window.realData = {
  months_2018: ["""

for _, row in target_stats_2018.iterrows():
    js_content += f"""
    {{
      month: '{row['year_month']}',
      gmv: {row['gmv']:.2f},
      order_count: {int(row['order_count'])},
      user_count: {int(row['user_count'])},
      avg_order_value: {row['avg_order_value']:.2f}
    }},"""

js_content += """
  ],
  months_2017: ["""

for _, row in pd.concat([target_stats_2017, target_stats_2017_extra]).sort_values("year_month").iterrows():
    js_content += f"""
    {{
      month: '{row['year_month']}',
      gmv: {row['gmv']:.2f},
      order_count: {int(row['order_count'])},
      user_count: {int(row['user_count'])},
      avg_order_value: {row['avg_order_value']:.2f}
    }},"""

js_content += """
  ],
  monthly_data: {"""

for month in target_months_2018:
    month_gmv = monthly_stats[monthly_stats["year_month"] == month]["gmv"].values[0]
    
    category_stats = orders_with_products[orders_with_products["year_month"] == month].groupby("category_group").agg(
        gmv=("price", "sum"),
        order_count=("order_id", "nunique")
    ).reset_index().sort_values("gmv", ascending=False)
    category_stats["percentage"] = (category_stats["gmv"] / month_gmv * 100).round(1)
    
    category_drill = {}
    for group in category_stats['category_group'].unique():
        sub_df = orders_with_products[
            (orders_with_products["year_month"] == month) &
            (orders_with_products["category_group"] == group)
        ].groupby("category_zh").agg(
            gmv=("price", "sum"),
            order_count=("order_id", "nunique")
        ).reset_index().sort_values("gmv", ascending=False)
        sub_df["percentage"] = (sub_df["gmv"] / sub_df["gmv"].sum() * 100).round(1)
        category_drill[group] = sub_df.to_dict('records')
    
    region_stats = orders_with_products[orders_with_products["year_month"] == month].groupby("region").agg(
        gmv=("price", "sum"),
        order_count=("order_id", "nunique")
    ).reset_index().sort_values("gmv", ascending=False)
    region_stats["percentage"] = (region_stats["gmv"] / month_gmv * 100).round(1)
    
    region_drill = {}
    for region in region_stats['region'].unique():
        sub_df = orders_with_products[
            (orders_with_products["year_month"] == month) &
            (orders_with_products["region"] == region)
        ].groupby("customer_state").agg(
            gmv=("price", "sum"),
            order_count=("order_id", "nunique")
        ).reset_index().sort_values("gmv", ascending=False)
        sub_df['state_zh'] = sub_df['customer_state'].map(lambda x: state_zh_map.get(x, x))
        sub_df["percentage"] = (sub_df["gmv"] / sub_df["gmv"].sum() * 100).round(1)
        region_drill[region] = sub_df[['state_zh', 'gmv', 'percentage', 'order_count']].to_dict('records')
    
    js_content += f"""
    '{month}': {{
      category_gmv: ["""
    
    for _, row in category_stats.iterrows():
        js_content += f"""
        {{ name: '{row['category_group']}', gmv: {row['gmv']:.2f}, percentage: {row['percentage']} }},"""
    
    js_content += """
      ],
      category_drill: {"""
    
    for group, items in category_drill.items():
        js_content += f"""
        '{group}': ["""
        for item in items:
            js_content += f"""
          {{ name: '{item['category_zh']}', gmv: {item['gmv']:.2f}, percentage: {item['percentage']}, order_count: {int(item['order_count'])} }},"""
        js_content += """
        ],"""
    
    js_content += """
      },
      state_gmv: ["""
    
    for _, row in region_stats.iterrows():
        js_content += f"""
        {{ name: '{row['region']}', gmv: {row['gmv']:.2f}, percentage: {row['percentage']} }},"""
    
    js_content += """
      ],
      region_drill: {"""
    
    for region, items in region_drill.items():
        js_content += f"""
        '{region}': ["""
        for item in items:
            js_content += f"""
          {{ name: '{item['state_zh']}', gmv: {item['gmv']:.2f}, percentage: {item['percentage']}, order_count: {int(item['order_count'])} }},"""
        js_content += """
        ],"""
    
    js_content += """
      }
    },"""

js_content += """
  },
  metric_definitions: {
    'gmv': {
      id: 'gmv',
      name: 'GMV（商品交易总额）',
      definition: '所有已支付订单的商品价格总和，不含运费',
      formula: 'Σ(订单商品价格)',
      data_source: 'olist_order_items_dataset.price',
      unit: 'R$'
    },
    'order_count': {
      id: 'order_count',
      name: '订单量',
      definition: '已成功交付的订单总数（去重）',
      formula: 'COUNT(DISTINCT order_id)',
      data_source: 'olist_orders_dataset（order_status=delivered）',
      unit: '单'
    },
    'user_count': {
      id: 'user_count',
      name: '购买用户数',
      definition: '产生购买行为的独立用户数',
      formula: 'COUNT(DISTINCT customer_unique_id)',
      data_source: 'olist_customers_dataset.customer_unique_id',
      unit: '人'
    },
    'avg_order_value': {
      id: 'avg_order_value',
      name: '客单价',
      definition: '平均每笔订单的交易金额',
      formula: 'GMV ÷ 订单量',
      data_source: '由 GMV 和订单量计算',
      unit: 'R$'
    },
    'category_share': {
      id: 'category_share',
      name: '品类GMV占比',
      definition: '某品类的GMV占总GMV的比例',
      formula: '(品类GMV ÷ 总GMV) × 100%',
      data_source: '按 category_group 聚合',
      unit: '%'
    },
    'region_share': {
      id: 'region_share',
      name: '区域GMV占比',
      definition: '某区域的GMV占总GMV的比例',
      formula: '(区域GMV ÷ 总GMV) × 100%',
      data_source: '按 customer_state 所属区域聚合',
      unit: '%'
    },
    'mom_change': {
      id: 'mom_change',
      name: '环比变化',
      definition: '本期相对上期的变化幅度',
      formula: '((本期 - 上期) ÷ 上期) × 100%',
      data_source: '同指标相邻两期数据',
      unit: '%'
    },
    'yoy_change': {
      id: 'yoy_change',
      name: '同比变化',
      definition: '本期相对去年同期的变化幅度',
      formula: '((本期 - 去年同期) ÷ 去年同期) × 100%',
      data_source: '同指标本期与去年同期数据',
      unit: '%'
    }
  }
};"""

with open("d:/TraeData/AI数据产品demo/real_data.js", "w", encoding="utf-8") as f:
    f.write(js_content)

for month in target_months_2018:
    month_orders = orders_with_products[orders_with_products["year_month"] == month][[
        "order_id", "customer_unique_id", "customer_state", "region",
        "product_id", "category_zh", "category_group", "price",
        "order_purchase_timestamp", "order_status"
    ]].copy()
    month_orders.to_csv(
        f"d:/TraeData/AI数据产品demo/data_export/orders_{month.replace('-', '_')}.csv",
        index=False,
        encoding="utf-8-sig"
    )
    print(f"已导出{month}订单明细: {len(month_orders)}条 -> data_export/orders_{month.replace('-', '_')}.csv")

print("\n数据已更新到 real_data.js")
print("\n2018年各月:")
for _, row in target_stats_2018.iterrows():
    print(f"{row['year_month']}: R$ {row['gmv']:.2f}, {int(row['order_count'])}单")
print("\n2017年各月:")
for _, row in target_stats_2017.iterrows():
    print(f"{row['year_month']}: R$ {row['gmv']:.2f}, {int(row['order_count'])}单")