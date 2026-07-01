import sqlite3
import random
from datetime import datetime, timedelta
from pathlib import Path

DB_PATH = Path(__file__).parent.parent / "data" / "ecommerce.db"
DB_PATH.parent.mkdir(exist_ok=True)


def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_database():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            user_id INTEGER PRIMARY KEY,
            username TEXT NOT NULL,
            email TEXT NOT NULL,
            region TEXT NOT NULL,
            created_at TEXT NOT NULL,
            last_active TEXT NOT NULL,
            total_orders INTEGER DEFAULT 0,
            total_spent REAL DEFAULT 0
        )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS products (
            product_id INTEGER PRIMARY KEY,
            product_name TEXT NOT NULL,
            category TEXT NOT NULL,
            price REAL NOT NULL,
            region TEXT NOT NULL
        )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS orders (
            order_id INTEGER PRIMARY KEY,
            user_id INTEGER NOT NULL,
            order_date TEXT NOT NULL,
            total_amount REAL NOT NULL,
            status TEXT NOT NULL,
            region TEXT NOT NULL,
            campaign_id INTEGER,
            FOREIGN KEY (user_id) REFERENCES users (user_id)
        )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS order_items (
            item_id INTEGER PRIMARY KEY,
            order_id INTEGER NOT NULL,
            product_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            unit_price REAL NOT NULL,
            FOREIGN KEY (order_id) REFERENCES orders (order_id),
            FOREIGN KEY (product_id) REFERENCES products (product_id)
        )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS inventory (
            inventory_id INTEGER PRIMARY KEY,
            product_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            updated_at TEXT NOT NULL,
            region TEXT NOT NULL,
            FOREIGN KEY (product_id) REFERENCES products (product_id)
        )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS campaigns (
            campaign_id INTEGER PRIMARY KEY,
            campaign_name TEXT NOT NULL,
            campaign_type TEXT NOT NULL,
            start_date TEXT NOT NULL,
            end_date TEXT NOT NULL,
            discount_rate REAL NOT NULL
        )
    """)
    
    conn.commit()
    conn.close()
    print("Database initialized successfully!")


def generate_mock_data():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT COUNT(*) FROM users")
    if cursor.fetchone()[0] > 0:
        print("Mock data already exists!")
        conn.close()
        return
    
    regions = ["华东", "华南", "华北", "华中", "华西"]
    categories = ["手机", "电脑", "耳机", "手表", "平板", "配件"]
    
    print("Generating users...")
    users = []
    for i in range(1, 1001):
        created_date = datetime.now() - timedelta(days=random.randint(30, 365))
        last_active = created_date + timedelta(days=random.randint(0, (datetime.now() - created_date).days))
        total_orders = random.randint(1, 20)
        total_spent = random.uniform(1000, 50000)
        
        user = (
            i,
            f"用户{i:04d}",
            f"user{i}@example.com",
            random.choice(regions),
            created_date.isoformat(),
            last_active.isoformat(),
            total_orders,
            total_spent
        )
        users.append(user)
    
    cursor.executemany("""
        INSERT INTO users (user_id, username, email, region, created_at, last_active, total_orders, total_spent)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, users)
    
    print("Generating products...")
    products = []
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
    
    product_id = 1
    for name, category, base_price in product_templates:
        for region in regions:
            products.append((
                product_id,
                name,
                category,
                base_price,
                region
            ))
            product_id += 1
    
    cursor.executemany("""
        INSERT INTO products (product_id, product_name, category, price, region)
        VALUES (?, ?, ?, ?, ?)
    """, products)
    
    print("Generating inventory...")
    inventory = []
    inventory_id = 1
    for product in products:
        quantity = random.randint(50, 500)
        inventory.append((
            inventory_id,
            product[0],
            quantity,
            datetime.now().isoformat(),
            product[4]
        ))
        inventory_id += 1
    
    cursor.executemany("""
        INSERT INTO inventory (inventory_id, product_id, quantity, updated_at, region)
        VALUES (?, ?, ?, ?, ?)
    """, inventory)
    
    print("Generating orders...")
    orders = []
    order_items = []
    order_id = 1
    item_id = 1
    
    for _ in range(10000):
        user_id = random.randint(1, 1000)
        order_date = datetime.now() - timedelta(days=random.randint(0, 180))
        
        weekday = order_date.weekday()
        base_multiplier = 1.2 if weekday >= 5 else 1.0
        
        num_items = random.randint(1, 3)
        total_amount = 0
        
        temp_order_id = order_id
        selected_products = random.sample(products, num_items)
        
        for product in selected_products:
            quantity = random.randint(1, 3)
            unit_price = product[3] * base_multiplier * (0.9 + random.random() * 0.2)
            total_amount += quantity * unit_price
            
            order_items.append((
                item_id,
                temp_order_id,
                product[0],
                quantity,
                round(unit_price, 2)
            ))
            item_id += 1
        
        region = random.choice(regions)
        orders.append((
            order_id,
            user_id,
            order_date.isoformat(),
            round(total_amount, 2),
            "paid",
            region,
            None
        ))
        order_id += 1
        
        if order_id % 1000 == 0:
            print(f"  Generated {order_id} orders...")
    
    cursor.executemany("""
        INSERT INTO orders (order_id, user_id, order_date, total_amount, status, region, campaign_id)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, orders)
    
    cursor.executemany("""
        INSERT INTO order_items (item_id, order_id, product_id, quantity, unit_price)
        VALUES (?, ?, ?, ?, ?)
    """, order_items)
    
    print("Generating campaigns...")
    campaigns = [
        (1, "618预热活动", "discount", "2026-05-15", "2026-05-20", 0.15),
        (2, "母亲节特惠", "coupon", "2026-05-10", "2026-05-12", 0.10),
        (3, "周末限时购", "flash", "2026-05-18", "2026-05-19", 0.20),
        (4, "新品首发", "promotion", "2026-05-22", "2026-05-25", 0.08),
    ]
    
    cursor.executemany("""
        INSERT INTO campaigns (campaign_id, campaign_name, campaign_type, start_date, end_date, discount_rate)
        VALUES (?, ?, ?, ?, ?, ?)
    """, campaigns)
    
    conn.commit()
    conn.close()
    print("Mock data generated successfully!")


if __name__ == "__main__":
    init_database()
    generate_mock_data()
