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
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(currentValue.trim());
        currentValue = '';
      } else {
        currentValue += char;
      }
    }
    values.push(currentValue.trim());
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = values[index] || '';
    });
    return obj;
  });
}

console.log('读取订单数据...');
const orders = parseCSV(fs.readFileSync('d:/TraeData/AI数据产品demo/data_export/olist_orders_dataset.csv', 'utf8'));
console.log(`订单数: ${orders.length}`);

console.log('读取订单项数据...');
const items = parseCSV(fs.readFileSync('d:/TraeData/AI数据产品demo/data_export/olist_order_items_dataset.csv', 'utf8'));
console.log(`订单项数: ${items.length}`);

console.log('读取客户数据...');
const customers = parseCSV(fs.readFileSync('d:/TraeData/AI数据产品demo/data_export/olist_customers_dataset.csv', 'utf8'));
console.log(`客户数: ${customers.length}`);

console.log('读取产品数据...');
const products = parseCSV(fs.readFileSync('d:/TraeData/AI数据产品demo/data_export/olist_products_dataset.csv', 'utf8'));
console.log(`产品数: ${products.length}`);

console.log('读取品类映射...');
const mapping = parseCSV(fs.readFileSync('d:/TraeData/AI数据产品demo/data_export/category_mapping.csv', 'utf8'));
console.log(`映射数: ${mapping.length}`);

console.log('读取州中文名映射...');
const stateMapping = parseCSV(fs.readFileSync('d:/TraeData/AI数据产品demo/data_export/state_mapping.csv', 'utf8'));
const stateZhMap = {};
stateMapping.forEach(m => {
  stateZhMap[m.state_code] = m.state_zh;
});
console.log(`州映射数: ${stateMapping.length}`);

console.log('筛选已送达订单...');
const deliveredOrders = orders.filter(o => o.order_status === 'delivered');
console.log(`已送达订单数: ${deliveredOrders.length}`);

deliveredOrders.forEach(o => {
  o.order_purchase_timestamp = new Date(o.order_purchase_timestamp);
  o.year_month = o.order_purchase_timestamp.toISOString().slice(0, 7);
});

console.log('去重订单项...');
const itemsDedup = {};
items.forEach(item => {
  if (!itemsDedup[item.order_id]) {
    itemsDedup[item.order_id] = item;
  }
});

console.log('合并订单与订单项...');
const ordersWithItems = deliveredOrders.map(order => ({
  ...order,
  ...itemsDedup[order.order_id]
}));

console.log('构建客户映射...');
const customerMap = {};
customers.forEach(c => {
  customerMap[c.customer_id] = c;
});

console.log('合并客户信息...');
const ordersWithCustomers = ordersWithItems.map(order => ({
  ...order,
  ...customerMap[order.customer_id]
}));

console.log('构建产品映射...');
const productMap = {};
products.forEach(p => {
  productMap[p.product_id] = p;
});

console.log('合并产品信息...');
const ordersWithProducts = ordersWithCustomers.map(order => ({
  ...order,
  ...productMap[order.product_id]
}));

console.log('计算月度统计...');
const monthlyStats = {};
ordersWithProducts.forEach(order => {
  const key = order.year_month;
  if (!monthlyStats[key]) {
    monthlyStats[key] = { gmv: 0, orders: new Set(), users: new Set() };
  }
  monthlyStats[key].gmv += parseFloat(order.price) || 0;
  monthlyStats[key].orders.add(order.order_id);
  monthlyStats[key].users.add(order.customer_unique_id);
});

const monthlyStatsArray = Object.entries(monthlyStats).map(([year_month, data]) => ({
  year_month,
  gmv: data.gmv,
  order_count: data.orders.size,
  user_count: data.users.size,
  avg_order_value: data.gmv / data.orders.size
}));

const targetMonths2018 = ['2018-01', '2018-02', '2018-03', '2018-04', '2018-05', '2018-06', '2018-07', '2018-08'];
const targetMonths2017 = ['2017-01', '2017-02', '2017-03', '2017-04', '2017-05', '2017-06', '2017-07', '2017-08'];

const targetStats2018 = monthlyStatsArray.filter(s => targetMonths2018.includes(s.year_month)).sort((a, b) => a.year_month.localeCompare(b.year_month));
const targetStats2017 = monthlyStatsArray.filter(s => targetMonths2017.includes(s.year_month)).sort((a, b) => a.year_month.localeCompare(b.year_month));

console.log(`2018年目标月份数据: ${targetStats2018.length}`);
console.log(`2017年目标月份数据: ${targetStats2017.length}`);

const augStats = monthlyStatsArray.find(s => s.year_month === '2018-08');
const augGmv = augStats ? augStats.gmv : 0;
console.log(`2018年8月GMV: ${augGmv}`);

const categoryMap = {};
const groupMap = {};
mapping.forEach(m => {
  categoryMap[m.category_en] = m.category_zh;
  groupMap[m.category_en] = m.category_group;
});

ordersWithProducts.forEach(order => {
  order.category_zh = categoryMap[order.product_category_name] || '其他';
  order.category_group = groupMap[order.product_category_name] || '其他';
});

ordersWithProducts.forEach(order => {
  if (order.category_group === '综合零售') order.category_group = '其他';
  if (order.category_group === '运动户外') order.category_group = '文体休闲';
});

const augOrders = ordersWithProducts.filter(o => o.year_month === '2018-08');
console.log(`2018年8月订单数: ${augOrders.length}`);

const categoryStats = {};
augOrders.forEach(order => {
  const key = order.category_group;
  if (!categoryStats[key]) {
    categoryStats[key] = { gmv: 0, orders: new Set() };
  }
  categoryStats[key].gmv += parseFloat(order.price) || 0;
  categoryStats[key].orders.add(order.order_id);
});

const categoryStatsArray = Object.entries(categoryStats).map(([category_group, data]) => ({
  category_group,
  gmv: data.gmv,
  order_count: data.orders.size,
  percentage: augGmv > 0 ? Math.round(data.gmv / augGmv * 100 * 10) / 10 : 0
})).sort((a, b) => b.gmv - a.gmv);

const stateStats = {};
augOrders.forEach(order => {
  const key = order.customer_state;
  if (!stateStats[key]) {
    stateStats[key] = { gmv: 0, orders: new Set() };
  }
  stateStats[key].gmv += parseFloat(order.price) || 0;
  stateStats[key].orders.add(order.order_id);
});

const stateStatsArray = Object.entries(stateStats).map(([customer_state, data]) => ({
  customer_state,
  gmv: data.gmv,
  order_count: data.orders.size
})).sort((a, b) => b.gmv - a.gmv);

const stateTop8 = stateStatsArray.slice(0, 8);
const stateOther = stateStatsArray.slice(8).reduce((acc, curr) => ({
  gmv: acc.gmv + curr.gmv,
  order_count: acc.order_count + curr.order_count
}), { gmv: 0, order_count: 0 });

const finalStateStats = [...stateTop8, { customer_state: '其他', ...stateOther }].map(s => ({
  ...s,
  percentage: augGmv > 0 ? Math.round(s.gmv / augGmv * 100 * 10) / 10 : 0
}));

function formatNumber(num) {
  return typeof num === 'number' ? num.toFixed(2) : num;
}

let jsContent = `window.realData = {
  months_2018: [`;

targetStats2018.forEach(row => {
  jsContent += `
    {
      month: '${row.year_month}',
      gmv: ${formatNumber(row.gmv)},
      order_count: ${row.order_count},
      user_count: ${row.user_count},
      avg_order_value: ${formatNumber(row.avg_order_value)}
    },`;
});

jsContent += `
  ],
  months_2017: [`;

targetStats2017.forEach(row => {
  jsContent += `
    {
      month: '${row.year_month}',
      gmv: ${formatNumber(row.gmv)},
      order_count: ${row.order_count},
      user_count: ${row.user_count},
      avg_order_value: ${formatNumber(row.avg_order_value)}
    },`;
});

jsContent += `
  ],
  category_gmv: [`;

categoryStatsArray.forEach(row => {
  jsContent += `
    {
      name: '${row.category_group}',
      gmv: ${formatNumber(row.gmv)},
      percentage: ${row.percentage}
    },`;
});

jsContent += `
  ],
  state_gmv: [`;

finalStateStats.forEach(row => {
  const stateName = row.customer_state === '其他' ? '其他' : (stateZhMap[row.customer_state] || row.customer_state);
  jsContent += `
    {
      name: '${stateName}',
      gmv: ${formatNumber(row.gmv)},
      percentage: ${row.percentage}
    },`;
});

jsContent += `
  ]
};
`;

fs.writeFileSync('d:/TraeData/AI数据产品demo/real_data.js', jsContent, 'utf8');

console.log('\n数据已更新到 real_data.js');
console.log('\n2018年各月:');
targetStats2018.forEach(row => {
  console.log(`${row.year_month}: R$ ${formatNumber(row.gmv)}, ${row.order_count}单`);
});
console.log('\n2017年各月:');
targetStats2017.forEach(row => {
  console.log(`${row.year_month}: R$ ${formatNumber(row.gmv)}, ${row.order_count}单`);
});

console.log('\n========================================');
console.log('2018年8月各品类GMV占比统计结果:');
console.log('========================================');
console.log(`\n2018年8月总GMV: R$ ${formatNumber(augGmv)}`);
console.log('\n各品类GMV占比(按GMV降序排列):');
console.log('----------------------------------------');
console.log('排名 | 品类            | GMV(R$)      | 订单数 | 占比(%)');
console.log('----------------------------------------');
categoryStatsArray.forEach((row, idx) => {
  const rank = String(idx + 1).padStart(2, ' ');
  const name = row.category_group.padEnd(12, ' ');
  const gmv = formatNumber(row.gmv).padStart(12, ' ');
  const count = String(row.order_count).padStart(6, ' ');
  const pct = row.percentage.toFixed(1).padStart(6, ' ');
  console.log(` ${rank}   | ${name} | ${gmv} | ${count}  | ${pct}`);
});
console.log('----------------------------------------');
console.log(`\n共 ${categoryStatsArray.length} 个品类分组`);

console.log('\n========================================');
console.log('2018年8月地区GMV占比统计结果:');
console.log('========================================');
console.log(`\n2018年8月总GMV: R$ ${formatNumber(augGmv)}`);
console.log('\n各地区GMV占比(按GMV降序排列):');
console.log('----------------------------------------');
console.log('排名 | 地区            | GMV(R$)      | 订单数 | 占比(%)');
console.log('----------------------------------------');
finalStateStats.forEach((row, idx) => {
  const rank = String(idx + 1).padStart(2, ' ');
  const stateName = row.customer_state === '其他' ? '其他' : (stateZhMap[row.customer_state] || row.customer_state);
  const name = stateName.padEnd(12, ' ');
  const gmv = formatNumber(row.gmv).padStart(12, ' ');
  const count = String(row.order_count).padStart(6, ' ');
  const pct = row.percentage.toFixed(1).padStart(6, ' ');
  console.log(` ${rank}   | ${name} | ${gmv} | ${count}  | ${pct}`);
});
console.log('----------------------------------------');
console.log(`\n共 ${finalStateStats.length} 个地区分组`);