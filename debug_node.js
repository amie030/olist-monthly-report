const fs = require('fs');

function parseCSV(text) {
    const lines = text.split('\n').filter(line => line.trim());
    const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
    return lines.slice(1).map(line => {
        const values = line.split(',').map(v => v.replace(/"/g, '').trim());
        const row = {};
        headers.forEach((header, i) => {
            row[header] = values[i] || '';
        });
        return row;
    });
}

const ordersText = fs.readFileSync('d:/TraeData/AI数据产品demo/data_export/olist_orders_dataset.csv', 'utf-8');
const itemsText = fs.readFileSync('d:/TraeData/AI数据产品demo/data_export/olist_order_items_dataset.csv', 'utf-8');

const orders = parseCSV(ordersText);
const items = parseCSV(itemsText);

console.log('=== 订单项表字段 ===');
console.log(Object.keys(items[0]));
console.log('\n订单项表示例:');
console.log(items[0]);

console.log('\n=== 尝试不同字段 ===');
const deliveredOrders = orders.filter(o => o.order_status === 'delivered');
const orderMonthMap = {};
deliveredOrders.forEach(o => {
    if (o.order_purchase_timestamp) {
        orderMonthMap[o.order_id] = o.order_purchase_timestamp.substring(0, 7);
    }
});

const monthlyGMV_price = {};
const monthlyGMV_freight = {};
const monthlyGMV_total = {};

items.forEach(item => {
    if (orderMonthMap[item.order_id]) {
        const month = orderMonthMap[item.order_id];
        const price = parseFloat(item.price) || 0;
        const freight = parseFloat(item.freight_value) || 0;
        monthlyGMV_price[month] = (monthlyGMV_price[month] || 0) + price;
        monthlyGMV_freight[month] = (monthlyGMV_freight[month] || 0) + freight;
        monthlyGMV_total[month] = (monthlyGMV_total[month] || 0) + price + freight;
    }
});

console.log('\n2018-08 对比:');
console.log('仅price: R$', monthlyGMV_price['2018-08']?.toFixed(2));
console.log('仅freight: R$', monthlyGMV_freight['2018-08']?.toFixed(2));
console.log('price+freight: R$', monthlyGMV_total['2018-08']?.toFixed(2));

console.log('\n=== 尝试按订单项去重（每个订单只取第一个订单项）===');
const usedOrders = new Set();
const monthlyGMV_distinct = {};
items.forEach(item => {
    if (orderMonthMap[item.order_id] && !usedOrders.has(item.order_id)) {
        usedOrders.add(item.order_id);
        const month = orderMonthMap[item.order_id];
        const price = parseFloat(item.price) || 0;
        monthlyGMV_distinct[month] = (monthlyGMV_distinct[month] || 0) + price;
    }
});

console.log('2018-08 去重后: R$', monthlyGMV_distinct['2018-08']?.toFixed(2));
