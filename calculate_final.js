const fs = require('fs');

const categoryMapping = {
  agro_industria_e_comercio: ['农业商贸', '其他'],
  alimentos: ['食品', '其他'],
  alimentos_bebidas: ['食品饮料', '其他'],
  artes: ['艺术品', '文化娱乐'],
  artes_e_artesanato: ['手工艺品', '文化娱乐'],
  artigos_de_festas: ['派对用品', '其他'],
  artigos_de_natal: ['圣诞用品', '其他'],
  audio: ['音频设备', '数码电子'],
  automotivo: ['汽车配件', '汽车用品'],
  bebes: ['婴儿用品', '母婴用品'],
  bebidas: ['饮料', '其他'],
  beleza_saude: ['美妆个护', '美妆个护'],
  brinquedos: ['玩具', '母婴用品'],
  cama_mesa_banho: ['床上用品', '家居生活'],
  casa_conforto: ['家居舒适品', '家居生活'],
  casa_conforto_2: ['家居舒适品2', '家居生活'],
  casa_construcao: ['家居建材', '家居生活'],
  cds_dvds_musicais: ['音乐光盘', '文化娱乐'],
  cine_foto: ['摄影摄像', '数码电子'],
  climatizacao: ['空调设备', '数码电子'],
  consoles_games: ['游戏机', '数码电子'],
  construcao_ferramentas_construcao: ['建筑工具', '其他'],
  construcao_ferramentas_ferramentas: ['五金工具', '其他'],
  construcao_ferramentas_iluminacao: ['照明设备', '家居生活'],
  construcao_ferramentas_jardim: ['园艺工具', '其他'],
  construcao_ferramentas_seguranca: ['安全设备', '其他'],
  cool_stuff: ['创意商品', '其他'],
  dvds_blu_ray: ['影音产品', '文化娱乐'],
  eletrodomesticos: ['家用电器', '数码电子'],
  eletrodomesticos_2: ['家用电器2', '数码电子'],
  eletronicos: ['电子产品', '数码电子'],
  eletroportateis: ['便携电器', '数码电子'],
  esporte_lazer: ['体育休闲', '运动户外'],
  fashion_bolsas_e_acessorios: ['时尚包袋', '时尚配饰'],
  fashion_calcados: ['时尚鞋履', '时尚配饰'],
  fashion_esporte: ['运动服饰', '时尚配饰'],
  fashion_roupa_feminina: ['女装服饰', '时尚配饰'],
  fashion_roupa_infanto_juvenil: ['童装', '时尚配饰'],
  fashion_roupa_masculina: ['男装服饰', '时尚配饰'],
  fashion_underwear_e_moda_praia: ['内衣泳装', '时尚配饰'],
  ferramentas_jardim: ['园艺工具', '其他'],
  flores: ['花卉', '其他'],
  fraldas_higiene: ['尿布卫生', '母婴用品'],
  industria_comercio_e_negocios: ['工商贸易', '其他'],
  informatica_acessorios: ['电脑配件', '数码电子'],
  instrumentos_musicais: ['乐器', '文化娱乐'],
  la_cuisine: ['厨房用品', '家居生活'],
  livros_importados: ['进口图书', '文化娱乐'],
  livros_interesse_geral: ['图书', '文化娱乐'],
  livros_tecnicos: ['技术图书', '文化娱乐'],
  malas_acessorios: ['箱包配件', '时尚配饰'],
  market_place: ['市场商品', '其他'],
  moveis_colchao_e_estofado: ['床垫沙发', '家居生活'],
  moveis_cozinha_area_de_servico_jantar_e_jardim: ['厨房餐厅家具', '家居生活'],
  moveis_decoracao: ['家具装饰', '家居生活'],
  moveis_escritorio: ['办公家具', '家居生活'],
  moveis_quarto: ['卧室家具', '家居生活'],
  moveis_sala: ['客厅家具', '家居生活'],
  musica: ['音乐', '文化娱乐'],
  papelaria: ['文具', '文化娱乐'],
  pc_gamer: ['游戏电脑', '数码电子'],
  pcs: ['电脑', '数码电子'],
  perfumaria: ['香水', '美妆个护'],
  pet_shop: ['宠物用品', '其他'],
  portateis_casa_forno_e_cafe: ['便携家电', '数码电子'],
  portateis_cozinha_e_preparadores_de_alimentos: ['厨房电器', '数码电子'],
  relogios_presentes: ['手表礼物', '时尚配饰'],
  seguros_e_servicos: ['保险服务', '其他'],
  sinalizacao_e_seguranca: ['信号安全', '其他'],
  tablets_impressao_imagem: ['平板打印', '数码电子'],
  telefonia: ['通讯产品', '数码电子'],
  telefonia_fixa: ['固定电话', '数码电子'],
  utilidades_domesticas: ['家居用品', '家居生活']
};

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

console.log('读取数据...');
const orders = parseCSV(fs.readFileSync(baseDir + '/olist_orders_dataset.csv', 'utf8'));
const items = parseCSV(fs.readFileSync(baseDir + '/olist_order_items_dataset.csv', 'utf8'));
const customers = parseCSV(fs.readFileSync(baseDir + '/olist_customers_dataset.csv', 'utf8'));
const products = parseCSV(fs.readFileSync(baseDir + '/olist_products_dataset.csv', 'utf8'));

console.log('处理数据...');
const itemsDedup = {};
items.forEach(item => { if (!itemsDedup[item.order_id]) itemsDedup[item.order_id] = item; });

const productMap = {};
products.forEach(p => productMap[p.product_id] = p);

const customerMap = {};
customers.forEach(c => customerMap[c.customer_id] = c);

const processed = [];
orders.filter(o => o.order_status === 'delivered').forEach(o => {
  const ts = new Date(o.order_purchase_timestamp);
  const ym = ts.toISOString().slice(0, 7);
  const item = itemsDedup[o.order_id];
  const prod = item ? productMap[item.product_id] : null;
  const cust = customerMap[o.customer_id];
  const catName = prod ? prod.product_category_name : '';
  const catGroup = categoryMapping[catName] ? categoryMapping[catName][1] : '其他';
  processed.push({
    year_month: ym,
    price: parseFloat(item ? item.price : 0) || 0,
    order_id: o.order_id,
    customer_unique_id: cust ? cust.customer_unique_id : o.customer_id,
    customer_state: cust ? cust.customer_state : '',
    category_group: catGroup
  });
});

console.log('计算月度统计...');
const monthlyMap = {};
processed.forEach(p => {
  if (!monthlyMap[p.year_month]) monthlyMap[p.year_month] = { gmv: 0, orders: new Set(), users: new Set() };
  monthlyMap[p.year_month].gmv += p.price;
  monthlyMap[p.year_month].orders.add(p.order_id);
  monthlyMap[p.year_month].users.add(p.customer_unique_id);
});

const monthlyArr = Object.entries(monthlyMap).map(([ym, d]) => ({
  year_month: ym, gmv: d.gmv, order_count: d.orders.size,
  user_count: d.users.size, avg_order_value: d.gmv / d.orders.size
}));

const t2018 = ['2018-01','2018-02','2018-03','2018-04','2018-05','2018-06','2018-07','2018-08'];
const t2017 = ['2017-01','2017-02','2017-03','2017-04','2017-05','2017-06','2017-07','2017-08'];
const stats2018 = monthlyArr.filter(s => t2018.includes(s.year_month)).sort((a, b) => a.year_month.localeCompare(b.year_month));
const stats2017 = monthlyArr.filter(s => t2017.includes(s.year_month)).sort((a, b) => a.year_month.localeCompare(b.year_month));

const augS = monthlyArr.find(s => s.year_month === '2018-08');
const augGmv = augS ? augS.gmv : 0;

console.log('品类统计...');
const allGroups = ['家居生活', '其他', '美妆个护', '数码电子', '时尚配饰', '运动户外', '汽车用品', '母婴用品', '文化娱乐'];
const catStats = {};
allGroups.forEach(g => catStats[g] = { gmv: 0, orders: new Set() });

processed.filter(p => p.year_month === '2018-08').forEach(p => {
  if (!catStats[p.category_group]) catStats[p.category_group] = { gmv: 0, orders: new Set() };
  catStats[p.category_group].gmv += p.price;
  catStats[p.category_group].orders.add(p.order_id);
});

const catArr = Object.entries(catStats).map(([cg, d]) => ({
  category_group: cg, gmv: d.gmv, order_count: d.orders.size,
  percentage: augGmv > 0 ? Math.round(d.gmv / augGmv * 100 * 10) / 10 : 0
})).sort((a, b) => b.gmv - a.gmv);

console.log('地区统计...');
const stMap = {};
processed.filter(p => p.year_month === '2018-08').forEach(p => {
  if (!stMap[p.customer_state]) stMap[p.customer_state] = { gmv: 0, orders: new Set() };
  stMap[p.customer_state].gmv += p.price;
  stMap[p.customer_state].orders.add(p.order_id);
});

const stArr = Object.entries(stMap).map(([st, d]) => ({
  customer_state: st, gmv: d.gmv, order_count: d.orders.size
})).sort((a, b) => b.gmv - a.gmv);

const stTop8 = stArr.slice(0, 8);
const stOther = stArr.slice(8).reduce((acc, c) => ({ gmv: acc.gmv + c.gmv, order_count: acc.order_count + c.order_count }), { gmv: 0, order_count: 0 });
const finalSt = [...stTop8, { customer_state: '其他', ...stOther }].map(s => ({
  ...s, percentage: augGmv > 0 ? Math.round(s.gmv / augGmv * 100 * 10) / 10 : 0
}));

function fmt(n) { return typeof n === 'number' ? n.toFixed(2) : n; }

let js = `window.realData = {
  months_2018: [`;
stats2018.forEach(r => { js += `\n    { month: '${r.year_month}', gmv: ${fmt(r.gmv)}, order_count: ${r.order_count}, user_count: ${r.user_count}, avg_order_value: ${fmt(r.avg_order_value)} },`; });
js += `\n  ],\n  months_2017: [`;
stats2017.forEach(r => { js += `\n    { month: '${r.year_month}', gmv: ${fmt(r.gmv)}, order_count: ${r.order_count}, user_count: ${r.user_count}, avg_order_value: ${fmt(r.avg_order_value)} },`; });
js += `\n  ],\n  category_gmv: [`;
catArr.forEach(r => { js += `\n    { name: '${r.category_group}', gmv: ${fmt(r.gmv)}, percentage: ${r.percentage} },`; });
js += `\n  ],\n  state_gmv: [`;
finalSt.forEach(r => { js += `\n    { name: '${r.customer_state}', gmv: ${fmt(r.gmv)}, percentage: ${r.percentage} },`; });
js += `\n  ]\n};\n`;

fs.writeFileSync('d:/TraeData/AI数据产品demo/real_data.js', js, 'utf8');

console.log('\n数据已更新到 real_data.js');
console.log('\n2018年各月:');
stats2018.forEach(r => console.log(`${r.year_month}: R$ ${fmt(r.gmv)}, ${r.order_count}单`));
console.log('\n2017年各月:');
stats2017.forEach(r => console.log(`${r.year_month}: R$ ${fmt(r.gmv)}, ${r.order_count}单`));

console.log('\n========================================');
console.log('2018年8月各品类GMV占比统计结果:');
console.log('========================================');
console.log(`\n2018年8月总GMV: R$ ${fmt(augGmv)}`);
console.log(`订单总数: ${augS ? augS.order_count : 0} 单`);
console.log('\n各品类GMV占比(按GMV降序排列):');
console.log('----------------------------------------');
console.log('排名 | 品类            | GMV(R$)       | 订单数 | 占比(%)');
console.log('----------------------------------------');
catArr.forEach((r, i) => {
  const rank = String(i + 1).padStart(2, ' ');
  const name = r.category_group.padEnd(12, ' ');
  const gmv = fmt(r.gmv).padStart(12, ' ');
  const count = String(r.order_count).padStart(6, ' ');
  const pct = r.percentage.toFixed(1).padStart(6, ' ');
  console.log(` ${rank}   | ${name} | ${gmv} | ${count}  | ${pct}`);
});
console.log('----------------------------------------');
console.log(`\n共 ${catArr.length} 个品类分组`);
