const fs = require('fs');

const mapping = fs.readFileSync('d:/TraeData/AI数据产品demo/data_export/category_mapping.csv', 'utf8');
const lines = mapping.split('\n').filter(l => l.trim());

console.log('CSV原始内容(前20行):');
lines.slice(0, 20).forEach((l, i) => console.log(i + ': ' + l));

console.log('\n\n--- 检查 bebes 映射 ---');
const bebesLine = lines.find(l => l.startsWith('bebes'));
console.log('bebes行: ' + bebesLine);
if (bebesLine) {
  const parts = bebesLine.split(',');
  console.log('parts: ', JSON.stringify(parts));
}

console.log('\n\n--- 检查 brinquedos 映射 ---');
const brinquedosLine = lines.find(l => l.startsWith('brinquedos'));
console.log('brinquedos行: ' + brinquedosLine);
if (brinquedosLine) {
  const parts = brinquedosLine.split(',');
  console.log('parts: ', JSON.stringify(parts));
}

console.log('\n\n--- 检查 fraldas_higiene 映射 ---');
const fraldasLine = lines.find(l => l.startsWith('fraldas_higiene'));
console.log('fraldas_higiene行: ' + fraldasLine);

console.log('\n\n--- 检查 artes 映射 ---');
const artesLine = lines.find(l => l.startsWith('artes,'));
console.log('artes行: ' + artesLine);
