const fs = require('fs');

function parseCSV(text) {
    const lines = text.replace(/\r/g, '').split('\n').filter(line => line.trim());
    const headers = lines[0].split(',').map(h => h.trim());
    const rows = [];
    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',');
        const row = {};
        for (let j = 0; j < headers.length; j++) {
            row[headers[j]] = (values[j] || '').trim();
        }
        rows.push(row);
    }
    return rows;
}

console.log('正在读取数据...');
const ordersText = fs.readFileSync('d:/TraeData/AI数据产品demo/data_export/olist_orders_dataset.csv', 'utf-8');
const itemsText = fs.readFileSync('d:/TraeData/AI数据产品demo/data_export/olist_order_items_dataset.csv', 'utf-8');
const customersText = fs.readFileSync('d:/TraeData/AI数据产品demo/data_export/olist_customers_dataset.csv', 'utf-8');
const productsText = fs.readFileSync('d:/TraeData/AI数据产品demo/data_export/olist_products_dataset.csv', 'utf-8');

const orders = parseCSV(ordersText);
const items = parseCSV(itemsText);
const customers = parseCSV(customersText);
const products = parseCSV(productsText);

console.log('订单数:', orders.length, '订单项数:', items.length);

const customerMap = {};
const customerStateMap = {};
customers.forEach(c => {
    customerMap[c.customer_id] = c.customer_unique_id;
    customerStateMap[c.customer_id] = c.customer_state;
});

const productMap = {};
products.forEach(p => {
    productMap[p.product_id] = p.product_category_name;
});

const itemsMap = {};
items.forEach(item => {
    if (!itemsMap[item.order_id]) {
        itemsMap[item.order_id] = item;
    }
});

const orderData = [];
orders.forEach(order => {
    if (order.order_status === 'delivered' && itemsMap[order.order_id] && order.order_purchase_timestamp) {
        const item = itemsMap[order.order_id];
        const month = order.order_purchase_timestamp.substring(0, 7);
        const customerUniqueId = customerMap[order.customer_id] || '';
        const category = productMap[item.product_id] || '';
        const state = customerStateMap[order.customer_id] || '';
        const price = parseFloat(item.price) || 0;
        orderData.push({
            order_id: order.order_id,
            month: month,
            price: price,
            customer_unique_id: customerUniqueId,
            category: category,
            state: state
        });
    }
});

const monthlyStats = {};
orderData.forEach(data => {
    if (!monthlyStats[data.month]) {
        monthlyStats[data.month] = {
            gmv: 0,
            orderSet: new Set(),
            userSet: new Set()
        };
    }
    monthlyStats[data.month].gmv += data.price;
    monthlyStats[data.month].orderSet.add(data.order_id);
    monthlyStats[data.month].userSet.add(data.customer_unique_id);
});

function getMonthData(months) {
    return months.map(month => {
        const stats = monthlyStats[month] || { gmv: 0, orderSet: new Set(), userSet: new Set() };
        const orderCount = stats.orderSet.size;
        const userCount = stats.userSet.size;
        return {
            month: month,
            gmv: stats.gmv,
            order_count: orderCount,
            user_count: userCount,
            avg_order_value: orderCount > 0 ? stats.gmv / orderCount : 0
        };
    });
}

const monthsData_2018 = getMonthData(['2018-01', '2018-02', '2018-03', '2018-04', '2018-05', '2018-06', '2018-07', '2018-08']);
const monthsData_2017 = getMonthData(['2017-01', '2017-02', '2017-03', '2017-04', '2017-05', '2017-06', '2017-07', '2017-08']);

const augData = orderData.filter(d => d.month === '2018-08');

const categoryStats = {};
augData.forEach(data => {
    if (data.category) {
        if (!categoryStats[data.category]) {
            categoryStats[data.category] = { gmv: 0, orderSet: new Set() };
        }
        categoryStats[data.category].gmv += data.price;
        categoryStats[data.category].orderSet.add(data.order_id);
    }
});

const categoryArray = Object.entries(categoryStats)
    .map(([name, data]) => ({ name: name, gmv: data.gmv, order_count: data.orderSet.size }))
    .sort((a, b) => b.gmv - a.gmv)
    .slice(0, 8);

const categoryTotal = categoryArray.reduce((sum, c) => sum + c.gmv, 0);
categoryArray.forEach(c => {
    c.percentage = Math.round((c.gmv / categoryTotal) * 1000) / 10;
});

const stateStats = {};
augData.forEach(data => {
    if (data.state) {
        if (!stateStats[data.state]) {
            stateStats[data.state] = { gmv: 0, orderSet: new Set() };
        }
        stateStats[data.state].gmv += data.price;
        stateStats[data.state].orderSet.add(data.order_id);
    }
});

const stateArray = Object.entries(stateStats)
    .map(([name, data]) => ({ name: name, gmv: data.gmv, order_count: data.orderSet.size }))
    .sort((a, b) => b.gmv - a.gmv)
    .slice(0, 8);

const stateTotal = stateArray.reduce((sum, s) => sum + s.gmv, 0);
stateArray.forEach(s => {
    s.percentage = Math.round((s.gmv / stateTotal * 1000) / 10;
});

function formatMonths(months) {
    return months.map(m => `
    {
      month: '${m.month}',
      gmv: ${m.gmv.toFixed(2)},
      order_count: ${m.order_count},
      user_count: ${m.user_count},
      avg_order_value: ${m.avg_order_value.toFixed(2)}
    }`).join(',');
}

function formatItems(items) {
    return items.map(item => `
    {
      name: '${item.name}',
      gmv: ${item.gmv.toFixed(2)},
      percentage: ${item.percentage}
    }`).join(',');
}

const jsContent = `window.realData = {
  months_2018: [${formatMonths(monthsData_2018)}
  ],
  months_2017: [${formatMonths(monthsData_2017)}
  ],
  category_gmv: [${formatItems(categoryArray)}
  ],
  state_gmv: [${formatItems(stateArray)}
  ]
};
`;

fs.writeFileSync('d:/TraeData/AI数据产品demo/real_data.js', jsContent, 'utf-8');

console.log('数据已更新到 real_data.js');
console.log('\n2018年各月:');
monthsData_2018.forEach(m => {
    console.log(`${m.month}: R$ ${m.gmv.toFixed(2)}, ${m.order_count}单, ${m.user_count}人`);
});
console.log('\n2017年各月:');
monthsData_2017.forEach(m => {
    console.log(`${m.month}: R$ ${m.gmv.toFixed(2)}, ${m.order_count}单, ${m.user_count}人`);
});
