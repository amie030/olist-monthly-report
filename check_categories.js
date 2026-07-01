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
    headers.forEach((h, i) => obj[h] = values[i] || '');
    return obj;
  });
}

const orders = parseCSV(fs.readFileSync('d:/TraeData/AI数据产品demo/data_export/olist_orders_dataset.csv', 'utf8'));
const items = parseCSV(fs.readFileSync('d:/TraeData/AI数据产品demo/data_export/olist_order_items_dataset.csv', 'utf8'));
const products = parseCSV(fs.readFileSync('d:/TraeData/AI数据产品demo/data_export/olist_products_dataset.csv', 'utf8'));
const mapping = parseCSV(fs.readFileSync('d:/TraeData/AI数据产品demo/data_export/category_mapping.csv', 'utf8'));

const deliveredOrders = orders.filter(o => o.order_status === 'delivered');
deliveredOrders.forEach(o => { o.year_month = new Date(o.order_purchase_timestamp).toISOString().slice(0, 7); });

const itemsDedup = {};
items.forEach(item => { if (!itemsDedup[item.order_id]) itemsDedup[item.order_id] = item; });

const productMap = {};
products.forEach(p => productMap[p.product_id] = p);

const groupMap = {};
mapping.forEach(m => groupMap[m.category_en] = m.category_group);

const allGroups = ['母婴用品', '文化娱乐', '数码电子', '美妆个护', '家居生活', '时尚配饰', '运动户外', '汽车用品', '其他'];

const catStats = {};
allGroups.forEach(g => catStats[g] = { gmv: 0, count: 0, subCats: {} });

const augOrders = deliveredOrders.filter(o => o.year_month === '2018-08');
augOrders.forEach(order => {
  const item = itemsDedup[order.order_id];
  if (!item) return;
  const product = productMap[item.product_id];
  const cat = product ? product.product_category_name : '';
  const group = groupMap[cat] || '其他';
  const price = parseFloat(item.price) || 0;
  if (!catStats[group]) catStats[group] = { gmv: 0, count: 0, subCats: {} };
  catStats[group].gmv += price;
  catStats[group].count += 1;
  if (!catStats[group].subCats[cat]) catStats[group].subCats[cat] = { gmv: 0, count: 0 };
  catStats[group].subCats[cat].gmv += price;
  catStats[group].subCats[cat].count += 1;
});

const totalGmv = Object.values(catStats).reduce((s, v) => s + v.gmv, 0);
console.log('=== 2018年8月 9个品类分组详细统计 ===');
console.log(`\n2018年8月总GMV: R$ ${totalGmv.toFixed(2)}`);
console.log('\n----------------------------------------');
console.log('排名 | 品类           | GMV(R$)      | 订单数 | 占比(%)');
console.log('----------------------------------------');

const sorted = Object.entries(catStats).sort((a, b) => b[1].gmv - a[1].gmv);
sorted.forEach(([group, data], idx) => {
  const rank = String(idx + 1).padStart(2, ' ');
  const pct = totalGmv > 0 ? (data.gmv / totalGmv * 100).toFixed(1) : '0.0';
  console.log(` ${rank}   | ${group.padEnd(12, ' ')} | ${data.gmv.toFixed(2).padStart(12, ' ')} | ${String(data.count).padStart(6, ' ')} | ${pct.padStart(6, ' ')}`);
  if (data.count > 0) {
    Object.entries(data.subCats).sort((a, b) => b[1].gmv - a[1].gmv).slice(0, 4).forEach(([cat, sd]) => {
      console.log(`         └ ${cat}: R$ ${sd.gmv.toFixed(2)}, ${sd.count}单`);
    });
  }
});
console.log('----------------------------------------');
console.log(`\n共 ${sorted.filter(s => s[1].count > 0).length} 个有数据的品类分组`);
