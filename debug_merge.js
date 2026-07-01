const fs = require('fs');

function parseCSV(content) {
  const lines = content.split('\n').filter(line => line.trim());
  const headers = lines[0].split(',').map(h => h.replace(/^"|"$/g, '').trim());
  return lines.slice(1).map(line => {
    const values = [];
    let currentValue = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') inQuotes = !inQuotes;
      else if (char === ',' && !inQuotes) { values.push(currentValue.trim()); currentValue = ''; }
      else currentValue += char;
    }
    values.push(currentValue.trim());
    const obj = {};
    headers.forEach((header, index) => { obj[header] = values[index] || ''; });
    return obj;
  });
}

const baseDir = 'd:/TraeData/AI数据产品demo/data_export';

const orders = parseCSV(fs.readFileSync(baseDir + '/olist_orders_dataset.csv', 'utf8'));
const items = parseCSV(fs.readFileSync(baseDir + '/olist_order_items_dataset.csv', 'utf8'));
const products = parseCSV(fs.readFileSync(baseDir + '/olist_products_dataset.csv', 'utf8'));

const deliveredOrders = orders.filter(o => o.order_status === 'delivered');
deliveredOrders.forEach(o => {
  o.order_purchase_timestamp = new Date(o.order_purchase_timestamp);
  o.year_month = o.order_purchase_timestamp.toISOString().slice(0, 7);
});

const itemsDedup = {};
items.forEach(item => { if (!itemsDedup[item.order_id]) itemsDedup[item.order_id] = item; });

const productMap = {};
products.forEach(p => productMap[p.product_id] = p);

// 检查几个订单项的 product_id 字段名
console.log('订单项字段示例:');
console.log(Object.keys(items[0]));
console.log('第一个订单项:', items[0]);

console.log('\n产品字段示例:');
console.log(Object.keys(products[0]));
console.log('第一个产品:', products[0]);

// 测试合并
const testOrder = deliveredOrders[0];
console.log('\n测试订单:', testOrder);

const testItem = itemsDedup[testOrder.order_id];
console.log('测试订单项:', testItem);

if (testItem) {
  const testProduct = productMap[testItem.product_id];
  console.log('测试产品:', testProduct);
  if (testProduct) {
    console.log('品类名称:', testProduct.product_category_name);
  }
}

// 统计2018年8月的产品品类分布
const augOrders = deliveredOrders.filter(o => o.year_month === '2018-08');
const catCount = {};
augOrders.forEach(order => {
  const item = itemsDedup[order.order_id];
  if (item && productMap[item.product_id]) {
    const cat = productMap[item.product_id].product_category_name;
    catCount[cat] = (catCount[cat] || 0) + 1;
  }
});

console.log('\n=== 2018年8月产品品类分布(前15个) ===');
Object.entries(catCount).sort((a, b) => b[1] - a[1]).slice(0, 15).forEach(([cat, cnt]) => {
  console.log(`  ${cat}: ${cnt}`);
});
console.log(`\n共 ${Object.keys(catCount).length} 个不同品类`);
