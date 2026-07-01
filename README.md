# AI E-commerce Decision Copilot

一个面向电商运营经理的**可解释AI经营决策系统**。

## 🎯 产品定位

这不是传统BI数据分析平台，而是**AI经营决策助手**，强调**Explainable AI（可解释AI）**。

## ✨ 核心功能

### 📊 经营驾驶舱
- 实时KPI监控（GMV、订单量、转化率、活跃用户）
- AI自动生成的经营洞察
- 风险预警卡片
- 销售趋势可视化

### 🔮 AI销量预测
- 基于Prophet的时间序列预测
- 商品需求预测
- 风险等级评估
- **每个建议都支持"查看原因"**

### 📦 智能补货中心
- 库存风险预警
- AI补货建议
- **透明展示计算逻辑、数据口径、预测模型**

### 👥 用户运营中心
- 智能用户分群
- 流失风险分析
- AI营销建议

### 📝 AI经营周报
- 自动生成商业分析报告
- 核心洞察与风险摘要
- 可执行的AI建议

## 🛠️ 技术栈

### 前端
- React 18
- TypeScript
- TailwindCSS
- shadcn/ui
- Recharts
- Vite
- React Router
- Zustand

### 后端
- Python 3.11+
- FastAPI
- Pandas
- Prophet（时间序列预测）
- SQLite

### AI能力
- OpenAI API（可选，支持无API运行）
- Explainable AI（可解释AI）

## 🚀 快速开始

### 前置要求
- Node.js 18+
- Python 3.11+
- npm 或 pnpm

### 1. 安装前端依赖

```bash
cd frontend
npm install
```

### 2. 安装后端依赖

```bash
cd backend
pip install -r requirements.txt
```

### 3. 配置环境变量（可选）

复制环境变量示例文件：

```bash
# 前端
cp frontend/.env.example frontend/.env

# 后端
cp backend/.env.example backend/.env
```

如果需要使用OpenAI API，请在 `backend/.env` 中填入您的API密钥。**系统可以在没有API密钥的情况下运行（使用模拟数据）。**

### 4. 启动后端

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

后端将在 http://localhost:8000 启动，并自动初始化SQLite数据库和生成模拟数据。

### 5. 启动前端

```bash
cd frontend
npm run dev
```

前端将在 http://localhost:3000 启动。

### 6. 访问应用

打开浏览器访问 http://localhost:3000

## 📁 项目结构

```
ai-ecommerce-copilot/
├── frontend/                 # 前端项目
│   ├── src/
│   │   ├── components/      # React组件
│   │   │   ├── ui/         # UI基础组件
│   │   │   └── Layout.tsx   # 布局组件
│   │   ├── pages/          # 页面组件
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── ForecastPage.tsx
│   │   │   ├── ReplenishmentPage.tsx
│   │   │   ├── UsersPage.tsx
│   │   │   └── ReportPage.tsx
│   │   ├── services/       # API服务
│   │   ├── types/          # TypeScript类型
│   │   ├── lib/            # 工具函数
│   │   └── data/           # 模拟数据
│   └── package.json
│
├── backend/                 # 后端项目
│   ├── app/
│   │   ├── routers/        # API路由
│   │   ├── schemas.py      # Pydantic模型
│   │   ├── database.py    # 数据库初始化
│   │   ├── config.py      # 配置
│   │   └── main.py         # FastAPI应用
│   ├── data/               # SQLite数据库目录
│   └── requirements.txt
│
└── README.md
```

## 🔍 功能演示

### Dashboard - 经营驾驶舱
查看实时经营数据、AI洞察和风险预警。

### Forecast - AI销量预测
查看历史销量趋势和未来7天预测，支持展开查看预测依据。

### Replenishment - 智能补货
查看补货建议列表，点击"查看完整解释"了解AI计算逻辑。

### Users - 用户运营
查看用户分群和流失风险分析，了解流失判定原因。

### Report - AI经营周报
查看自动生成的商业分析报告，包含可执行的AI建议。

## 🎨 设计风格

遵循现代SaaS产品设计原则：
- 干净、专业、企业级
- 卡片化布局
- 充分的留白
- 清晰的信息层级
- 参考：Linear、Stripe、Vercel、Notion

## 📚 API文档

后端启动后，访问 http://localhost:8000/docs 查看完整的API文档。

主要API端点：
- `GET /api/dashboard/kpis` - 获取KPI数据
- `GET /api/dashboard/insights` - 获取AI洞察
- `GET /api/forecast/sales` - 获取销量预测
- `GET /api/replenishment/list` - 获取补货建议
- `GET /api/users/segments` - 获取用户分群
- `GET /api/report/weekly` - 获取AI周报
- `POST /api/ai/chat` - AI对话

## 🔒 注意事项

- 所有数据均为模拟数据，用于演示目的
- 数据库为本地SQLite，无需额外配置
- AI功能可以在没有OpenAI API密钥的情况下运行（使用内置逻辑）

## 📄 License

MIT License
