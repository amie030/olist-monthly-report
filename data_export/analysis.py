import pandas as pd

# 读取订单商品数据
order_items = pd.read_csv('olist_order_items_dataset.csv')

# 读取商品数据
products = pd.read_csv('olist_products_dataset.csv')

# 读取订单数据（获取订单时间）
orders = pd.read_csv('olist_orders_dataset.csv')

# 关联订单商品和商品数据
merged = pd.merge(order_items, products, on='product_id', how='inner')

# 关联订单时间
merged = pd.merge(merged, orders[['order_id', 'order_purchase_timestamp']], on='order_id', how='left')

# 转换时间列
merged['order_purchase_timestamp'] = pd.to_datetime(merged['order_purchase_timestamp'])

# 筛选2018年8月的数据
filtered = merged[(merged['order_purchase_timestamp'].dt.year == 2018) & 
                  (merged['order_purchase_timestamp'].dt.month == 8)]

# 计算GMV（price + freight_value）
filtered['gmv'] = filtered['price'] + filtered['freight_value']

# 按品类分组统计
result = filtered.groupby('product_category_name').agg(
    total_gmv=('gmv', 'sum'),
    order_count=('order_id', 'nunique')
).reset_index()

# 按GMV降序排列
result = result.sort_values('total_gmv', ascending=False)

# 设置显示格式
pd.set_option('display.float_format', '{:,.2f}'.format)

# 保存结果到文件
with open('result.txt', 'w', encoding='utf-8') as f:
    f.write('=' * 80 + '\n')
    f.write('2018年8月各品类GMV和订单数统计\n')
    f.write('=' * 80 + '\n')
    f.write(result.to_string(index=False))

print('Result saved to result.txt')
