const fs = require('fs');
const path = 'd:/TraeData/AI数据产品demo/data_export/category_mapping.csv';

const csv = `category_en,category_zh,category_group
agro_industria_e_comercio,农业商贸,其他
alimentos,食品,其他
alimentos_bebidas,食品饮料,其他
artes,艺术品,文化娱乐
artes_e_artesanato,手工艺品,文化娱乐
artigos_de_festas,派对用品,其他
artigos_de_natal,圣诞用品,其他
audio,音频设备,数码电子
automotivo,汽车配件,汽车用品
bebes,婴儿用品,母婴用品
bebidas,饮料,其他
beleza_saude,美妆个护,美妆个护
brinquedos,玩具,母婴用品
cama_mesa_banho,床上用品,家居生活
casa_conforto,家居舒适品,家居生活
casa_conforto_2,家居舒适品2,家居生活
casa_construcao,家居建材,家居生活
cds_dvds_musicais,音乐光盘,文化娱乐
cine_foto,摄影摄像,数码电子
climatizacao,空调设备,数码电子
consoles_games,游戏机,数码电子
construcao_ferramentas_construcao,建筑工具,其他
construcao_ferramentas_ferramentas,五金工具,其他
construcao_ferramentas_iluminacao,照明设备,家居生活
construcao_ferramentas_jardim,园艺工具,其他
construcao_ferramentas_seguranca,安全设备,其他
cool_stuff,创意商品,其他
dvds_blu_ray,影音产品,文化娱乐
eletrodomesticos,家用电器,数码电子
eletrodomesticos_2,家用电器2,数码电子
eletronicos,电子产品,数码电子
eletroportateis,便携电器,数码电子
esporte_lazer,体育休闲,运动户外
fashion_bolsas_e_acessorios,时尚包袋,时尚配饰
fashion_calcados,时尚鞋履,时尚配饰
fashion_esporte,运动服饰,时尚配饰
fashion_roupa_feminina,女装服饰,时尚配饰
fashion_roupa_infanto_juvenil,童装,时尚配饰
fashion_roupa_masculina,男装服饰,时尚配饰
fashion_underwear_e_moda_praia,内衣泳装,时尚配饰
ferramentas_jardim,园艺工具,其他
flores,花卉,其他
fraldas_higiene,尿布卫生,母婴用品
industria_comercio_e_negocios,工商贸易,其他
informatica_acessorios,电脑配件,数码电子
instrumentos_musicais,乐器,文化娱乐
la_cuisine,厨房用品,家居生活
livros_importados,进口图书,文化娱乐
livros_interesse_geral,图书,文化娱乐
livros_tecnicos,技术图书,文化娱乐
malas_acessorios,箱包配件,时尚配饰
market_place,市场商品,其他
moveis_colchao_e_estofado,床垫沙发,家居生活
moveis_cozinha_area_de_servico_jantar_e_jardim,厨房餐厅家具,家居生活
moveis_decoracao,家具装饰,家居生活
moveis_escritorio,办公家具,家居生活
moveis_quarto,卧室家具,家居生活
moveis_sala,客厅家具,家居生活
musica,音乐,文化娱乐
papelaria,文具,文化娱乐
pc_gamer,游戏电脑,数码电子
pcs,电脑,数码电子
perfumaria,香水,美妆个护
pet_shop,宠物用品,其他
portateis_casa_forno_e_cafe,便携家电,数码电子
portateis_cozinha_e_preparadores_de_alimentos,厨房电器,数码电子
relogios_presentes,手表礼物,时尚配饰
seguros_e_servicos,保险服务,其他
sinalizacao_e_seguranca,信号安全,其他
tablets_impressao_imagem,平板打印,数码电子
telefonia,通讯产品,数码电子
telefonia_fixa,固定电话,数码电子
utilidades_domesticas,家居用品,家居生活
`;

fs.writeFileSync(path, csv, 'utf8');

const verify = fs.readFileSync(path, 'utf8');
const lines = verify.split('\n').filter(l => l.trim());
console.log('写入后验证 - 检查关键行:');
['bebes', 'brinquedos', 'fraldas', 'artes', 'cds_dvds', 'livros_interesse', 'musica', 'instrumentos'].forEach(key => {
  const line = lines.find(l => l.startsWith(key));
  console.log(`  ${key}: ${line}`);
});
console.log(`\n共 ${lines.length} 行数据`);
