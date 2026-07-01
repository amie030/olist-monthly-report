import csv

# 读取订单数据，筛选2018年8月
order_dates = {}
with open('olist_orders_dataset.csv', 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for row in reader:
        timestamp = row['order_purchase_timestamp']
        if timestamp.startswith('2018-08'):
            order_dates[row['order_id']] = timestamp

print(f"2018年8月订单数: {len(order_dates)}")

# 读取商品数据
products = {}
with open('olist_products_dataset.csv', 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for row in reader:
        products[row['product_id']] = row['product_category_name']

print(f"商品总数: {len(products)}")

# 读取订单商品数据并统计
category_stats = {}
order_set = {}

with open('olist_order_items_dataset.csv', 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for row in reader:
        order_id = row['order_id']
        if order_id in order_dates:
            product_id = row['product_id']
            if product_id in products:
                category = products[product_id]
                price = float(row['price'])
                freight = float(row['freight_value'])
                gmv = price + freight
                
                if category not in category_stats:
                    category_stats[category] = {'gmv': 0, 'orders': set()}
                
                category_stats[category]['gmv'] += gmv
                category_stats[category]['orders'].add(order_id)

# 排序并输出
sorted_categories = sorted(category_stats.items(), key=lambda x: x[1]['gmv'], reverse=True)

print("\n2018年8月各品类GMV和订单数统计:")
print("=" * 80)
print(f"{'品类':<30} {'GMV':>15} {'订单数':>10}")
print("-" * 80)

results = []
for category, stats in sorted_categories:
    total_gmv = round(stats['gmv'], 2)
    order_count = len(stats['orders'])
    results.append((category, total_gmv, order_count))
    print(f"{category:<30} {total_gmv:>15,.2f} {order_count:>10}")

# 保存结果
with open('result.txt', 'w', encoding='utf-8') as f:
    f.write("product_category_name,total_gmv,order_count\n")
    for category, total_gmv, order_count in results:
        f.write(f'"{category}",{total_gmv},{order_count}\n')

print("\n结果已保存到 result.txt")
