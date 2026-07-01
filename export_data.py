import sqlite3
import random
import csv
from datetime import datetime, timedelta
from pathlib import Path

OUTPUT_DIR = Path(__file__).parent / "data_export"
OUTPUT_DIR.mkdir(exist_ok=True)

def generate_and_export_data():
    print("正在生成电商明细数据...")
    
    regions = ["华东", "华南", "华北", "华中", "华西"]
    categories = ["手机", "电脑", "耳机", "手表", "平板", "配件"]
    
    users = []
    print("生成用户数据...")
    for i in range(1, 101):
        created_date = datetime.now() - timedelta(days=random.randint(30, 365))
        last_active = created_date + timedelta(days=random.randint(0, (datetime.now() - created_date).days))
        total_orders = random.randint(1, 20)
        total_spent = round(random.uniform(1000, 50000), 2)
        
        users.append({
            "user_id": i,
            "username": f"用户{i:04d}",
            "email": f"user{i}@example.com",
            "region": random.choice(regions),
            "created_at": created_date.strftime("%Y-%m-%d %H:%M:%S"),
            "last_active": last_active.strftime("%Y-%m-%d %H:%M:%S"),
            "total_orders": total_orders,
            "total_spent": total_spent
        })
    
    with open(OUTPUT_DIR / "users.csv", "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=users[0].keys())
        writer.writeheader()
        writer.writerows(users)
    print(f"  已导出 {len(users)} 条用户数据")
    
    product_templates = [
        ("iPhone 15 Pro", "手机", 7999),
        ("iPhone 15", "手机", 5999),
        ("MacBook Air M3", "电脑", 9999),
        ("MacBook Pro 14", "电脑", 15999),
        ("AirPods Pro", "耳机", 1899),
        ("AirPods 3", "耳机", 1399),
        ("Apple Watch S9", "手表", 3299),
        ("iPad Pro 12.9", "平板", 9999),
        ("iPad Air", "平板", 4799),
        ("AirPods Max", "耳机", 4399),
    ]
    
    products = []
    print("生成商品数据...")
    product_id = 1
    for name, category, base_price in product_templates:
        for region in regions:
            products.append({
                "product_id": product_id,
                "product_name": name,
                "category": category,
                "price": base_price,
                "region": region
            })
            product_id += 1
    
    with open(OUTPUT_DIR / "products.csv", "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=products[0].keys())
        writer.writeheader()
        writer.writerows(products)
    print(f"  已导出 {len(products)} 条商品数据")
    
    inventory = []
    print("生成库存数据...")
    for product in products:
        inventory.append({
            "inventory_id": product["product_id"],
            "product_id": product["product_id"],
            "quantity": random.randint(50, 500),
            "updated_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "region": product["region"]
        })
    
    with open(OUTPUT_DIR / "inventory.csv", "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=inventory[0].keys())
        writer.writeheader()
        writer.writerows(inventory)
    print(f"  已导出 {len(inventory)} 条库存数据")
    
    orders = []
    order_items = []
    print("生成订单数据...")
    order_id = 1
    item_id = 1
    
    for _ in range(1000):
        user_id = random.randint(1, 100)
        order_date = datetime.now() - timedelta(days=random.randint(0, 180))
        
        weekday = order_date.weekday()
        base_multiplier = 1.2 if weekday >= 5 else 1.0
        
        num_items = random.randint(1, 3)
        total_amount = 0
        
        temp_order_id = order_id
        selected_products = random.sample(products, num_items)
        
        for product in selected_products:
            quantity = random.randint(1, 3)
            unit_price = round(product["price"] * base_multiplier * (0.9 + random.random() * 0.2), 2)
            total_amount += quantity * unit_price
            
            order_items.append({
                "item_id": item_id,
                "order_id": temp_order_id,
                "product_id": product["product_id"],
                "quantity": quantity,
                "unit_price": unit_price
            })
            item_id += 1
        
        orders.append({
            "order_id": order_id,
            "user_id": user_id,
            "order_date": order_date.strftime("%Y-%m-%d %H:%M:%S"),
            "total_amount": round(total_amount, 2),
            "status": "paid",
            "region": random.choice(regions),
            "campaign_id": None
        })
        order_id += 1
    
    with open(OUTPUT_DIR / "orders.csv", "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=orders[0].keys())
        writer.writeheader()
        writer.writerows(orders)
    print(f"  已导出 {len(orders)} 条订单数据")
    
    with open(OUTPUT_DIR / "order_items.csv", "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=order_items[0].keys())
        writer.writeheader()
        writer.writerows(order_items)
    print(f"  已导出 {len(order_items)} 条订单明细数据")
    
    campaigns = [
        {"campaign_id": 1, "campaign_name": "618预热活动", "campaign_type": "discount", "start_date": "2026-05-15", "end_date": "2026-05-20", "discount_rate": 0.15},
        {"campaign_id": 2, "campaign_name": "母亲节特惠", "campaign_type": "coupon", "start_date": "2026-05-10", "end_date": "2026-05-12", "discount_rate": 0.10},
        {"campaign_id": 3, "campaign_name": "周末限时购", "campaign_type": "flash", "start_date": "2026-05-18", "end_date": "2026-05-19", "discount_rate": 0.20},
        {"campaign_id": 4, "campaign_name": "新品首发", "campaign_type": "promotion", "start_date": "2026-05-22", "end_date": "2026-05-25", "discount_rate": 0.08},
    ]
    
    with open(OUTPUT_DIR / "campaigns.csv", "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=campaigns[0].keys())
        writer.writeheader()
        writer.writerows(campaigns)
    print(f"  已导出 {len(campaigns)} 条活动数据")
    
    print(f"\n所有数据已导出到 {OUTPUT_DIR}")
    print("\n数据统计:")
    print(f"  - 用户: {len(users)} 条")
    print(f"  - 商品: {len(products)} 条")
    print(f"  - 库存: {len(inventory)} 条")
    print(f"  - 订单: {len(orders)} 条")
    print(f"  - 订单明细: {len(order_items)} 条")
    print(f"  - 活动: {len(campaigns)} 条")

if __name__ == "__main__":
    generate_and_export_data()