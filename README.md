# Olist 巴西电商月报

基于 Olist 巴西电商数据集的 AI 经营月报可视化与智能问答系统。

## 数据说明

- **数据来源**：Olist 巴西电商数据集（Kaggle）
- **时间范围**：2017年1月 - 2018年8月
- **统计口径**：仅统计 `order_status='delivered'` 的订单
- **指标**：GMV、订单量、用户数、客单价

## 核心功能

### 📊 月度经营数据可视化
- KPI 卡片（GMV、订单量、用户数、客单价）
- 环比/同比数据对比
- 品类 GMV 分布
- 区域 GMV 分布

### 🤖 AI 智能问答
- 基于 DeepSeek API 的自然语言问答
- 支持问品类/区域数据、增长原因、潜力分析等
- 每个回答都基于真实数据，不编造

## 技术栈

- **前端**：原生 HTML + CSS + JavaScript（单文件）
- **后端**：Python FastAPI
- **AI**：DeepSeek API
- **数据处理**：Pandas

## 本地运行

### 1. 启动前端
```bash
python -m http.server 8080
```
然后打开 http://localhost:8080/ai_monthly_report.html

### 2. 启动后端（AI问答需要）
```bash
python chat_server.py
```

### 3. 配置 API Key
在项目根目录创建 `.env` 文件：
```
DEEPSEEK_API_KEY=your_api_key_here
```

## 部署说明

- 前端：Vercel（静态托管）
- 后端：云服务器 + Nginx

## License

MIT
