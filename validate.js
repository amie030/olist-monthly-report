const fs = require('fs');
const code = fs.readFileSync('d:/TraeData/AI数据产品demo/real_data.js', 'utf8');
const window = {};
eval(code);
const data = window.realData;

console.log('=== real_data.js 验证 ===');
console.log('months_2018 条目数:', data.months_2018.length);
console.log('months_2017 条目数:', data.months_2017.length);
console.log('category_gmv 品类数:', data.category_gmv.length);
console.log('state_gmv 地区数:', data.state_gmv.length);

console.log('\n=== 品类GMV数据 ===');
data.category_gmv.forEach(c => {
  console.log('  ' + c.name + ': R$ ' + c.gmv + ', ' + c.percentage + '%');
});

console.log('\n=== 2018年8月统计 ===');
const aug = data.months_2018.find(m => m.month === '2018-08');
console.log('GMV: R$ ' + aug.gmv);
console.log('订单数: ' + aug.order_count);
console.log('用户数: ' + aug.user_count);
console.log('平均订单价值: R$ ' + aug.avg_order_value);
