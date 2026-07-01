import type {
  KPIData,
  AIInsight,
  RiskAlert,
  SalesTrend,
  TopProduct,
  ProductForecast,
  ReplenishmentItem,
  UserSegment,
  ChurnRiskUser,
  WeeklyReport,
} from '@/types'

export const mockKPIs: KPIData = {
  gmv: { value: 1250000, change: -8.5, trend: 'down' },
  orderCount: { value: 8500, change: -5.2, trend: 'down' },
  conversionRate: { value: 3.8, change: 0.2, trend: 'up' },
  activeUsers: { value: 12000, change: 2.1, trend: 'up' },
}

export const mockInsights: AIInsight[] = [
  {
    id: '1',
    title: '本周GMV下降8.5%',
    content:
      '本周GMV下降8.5%，主要原因是华东地区订单下降15%。耳机类商品（AirPods Pro）预计4天后缺货。建议增加库存并提高华东地区广告投放。',
    severity: 'high',
    date: '2026-05-25',
  },
  {
    id: '2',
    title: '转化率略有提升',
    content:
      '本周转化率从3.6%提升至3.8%，主要得益于周末促销活动。建议保持当前促销策略，并考虑延长活动期限。',
    severity: 'medium',
    date: '2026-05-25',
  },
]

export const mockRisks: RiskAlert[] = [
  {
    id: '1',
    type: 'inventory',
    title: '库存风险预警',
    description: 'AirPods Pro 库存仅剩50件，预计4天后缺货',
    severity: 'high',
    productName: 'AirPods Pro',
    productId: 'P001',
  },
  {
    id: '2',
    type: 'conversion',
    title: '转化率异常',
    description: '华东地区转化率本周下降12%，需关注',
    severity: 'medium',
  },
  {
    id: '3',
    type: 'churn',
    title: '用户流失预警',
    description: '高价值用户中有23人30天未活跃',
    severity: 'medium',
  },
]

export const mockTrends: SalesTrend[] = Array.from({ length: 30 }, (_, i) => {
  const date = new Date()
  date.setDate(date.getDate() - (29 - i))
  const isWeekend = date.getDay() === 0 || date.getDay() === 6
  const baseSales = 800 + Math.random() * 400
  const weekendBoost = isWeekend ? 1.2 : 1
  const trend = 1 + (i / 30) * 0.1

  return {
    date: date.toISOString().split('T')[0],
    sales: Math.round(baseSales * weekendBoost * trend),
    gmv: Math.round(baseSales * weekendBoost * trend * 150),
    orders: Math.round(baseSales * weekendBoost * trend * 0.7),
  }
})

export const mockTopProducts: TopProduct[] = [
  { id: 1, name: 'AirPods Pro', category: '耳机', sales: 1250, revenue: 374950, growth: 15.2 },
  { id: 2, name: 'iPhone 15 Pro', category: '手机', sales: 890, revenue: 8900000, growth: 8.5 },
  { id: 3, name: 'MacBook Air', category: '电脑', sales: 456, revenue: 3420000, growth: 12.3 },
  { id: 4, name: 'Apple Watch', category: '手表', sales: 678, revenue: 2373000, growth: -3.2 },
  { id: 5, name: 'iPad Pro', category: '平板', sales: 534, revenue: 4272000, growth: 5.8 },
]

export const mockForecast: ProductForecast[] = [
  {
    productId: 1,
    productName: 'AirPods Pro',
    category: '耳机',
    currentInventory: 50,
    predictedDemand: 120,
    riskLevel: 'high',
    suggestedQuantity: 200,
  },
  {
    productId: 2,
    productName: 'iPhone 15 Pro',
    category: '手机',
    currentInventory: 200,
    predictedDemand: 150,
    riskLevel: 'low',
    suggestedQuantity: 100,
  },
  {
    productId: 3,
    productName: 'MacBook Air',
    category: '电脑',
    currentInventory: 80,
    predictedDemand: 95,
    riskLevel: 'medium',
    suggestedQuantity: 50,
  },
]

export const mockReplenishment: ReplenishmentItem[] = [
  {
    id: '1',
    productId: 1,
    productName: 'AirPods Pro',
    category: '耳机',
    currentInventory: 50,
    predictedSales: 120,
    riskLevel: 'high',
    aiSuggestion: '建议补货 200 件',
    reasoning: {
      calculationLogic: '基于过去7天日均销量17件，按80%服务水平和95%库存满足率计算',
      dataScope: '全国区域，历史30天销售数据',
      timeRange: '预测未来14天需求',
      predictionModel: 'Prophet 时间序列预测 + 安全库存模型',
      riskCalculation: '当前库存可支撑2.9天，低于安全库存阈值7天',
    },
  },
  {
    id: '2',
    productId: 3,
    productName: 'MacBook Air',
    category: '电脑',
    currentInventory: 80,
    predictedSales: 95,
    riskLevel: 'medium',
    aiSuggestion: '建议补货 50 件',
    reasoning: {
      calculationLogic: '基于季节性趋势分析和最近30天销量增长12%',
      dataScope: '华东地区，历史45天销售数据',
      timeRange: '预测未来7天需求',
      predictionModel: 'Prophet 时间序列 + 移动平均',
      riskCalculation: '当前库存可支撑8.4天，接近安全库存阈值',
    },
  },
]

export const mockUserSegments: UserSegment[] = [
  {
    id: '1',
    name: '高价值用户',
    count: 120,
    percentage: 12,
    avgSpent: 15800,
    avgOrders: 8,
  },
  {
    id: '2',
    name: '高频购买用户',
    count: 350,
    percentage: 35,
    avgSpent: 5200,
    avgOrders: 12,
  },
  {
    id: '3',
    name: '潜力用户',
    count: 280,
    percentage: 28,
    avgSpent: 2800,
    avgOrders: 3,
  },
  {
    id: '4',
    name: '流失风险用户',
    count: 150,
    percentage: 15,
    avgSpent: 1800,
    avgOrders: 1,
  },
]

export const mockChurnUsers: ChurnRiskUser[] = [
  {
    userId: 1001,
    username: '张伟',
    lastActive: '2026-04-20',
    totalOrders: 15,
    totalSpent: 24500,
    churnScore: 85,
    riskFactors: ['30天未登录', '购买频率下降60%', '客单价下降'],
  },
  {
    userId: 1002,
    username: '李娜',
    lastActive: '2026-04-15',
    totalOrders: 8,
    totalSpent: 12800,
    churnScore: 78,
    riskFactors: ['40天未登录', '最近无购买行为', '未参与任何活动'],
  },
  {
    userId: 1003,
    username: '王强',
    lastActive: '2026-04-25',
    totalOrders: 12,
    totalSpent: 18500,
    churnScore: 72,
    riskFactors: ['25天未登录', '客单价下降40%'],
  },
]

export const mockWeeklyReport: WeeklyReport = {
  period: '2026-05-19 ~ 2026-05-25',
  gmvChange: -8.5,
  orderChange: -5.2,
  keyInsights: [
    {
      title: '华东地区销售下滑',
      description: '华东地区本周GMV下降15%，是整体下滑的主要贡献者',
      data: [
        { label: '华东GMV变化', value: '-15.2%' },
        { label: '华南GMV变化', value: '+3.1%' },
        { label: '华北GMV变化', value: '-2.5%' },
      ],
    },
    {
      title: '耳机品类表现亮眼',
      description: 'AirPods系列本周销量增长15%，但库存告急',
      data: [
        { label: 'AirPods销量增长', value: '+15.2%' },
        { label: 'iPhone销量增长', value: '+8.5%' },
        { label: 'MacBook销量增长', value: '+12.3%' },
      ],
    },
  ],
  riskSummary: {
    inventory: {
      count: 3,
      items: ['AirPods Pro', 'MacBook Air', 'iPad Pro'],
    },
    users: {
      count: 23,
      trend: '需关注',
    },
  },
  aiRecommendations: [
    {
      priority: 'high',
      title: '紧急补货 AirPods Pro',
      description: '当前库存仅50件，预计4天后缺货。建议立即补货200件以上',
      expectedImpact: '避免缺货损失，预计增加GMV 75,000元',
    },
    {
      priority: 'high',
      title: '增加华东地区投放',
      description: '华东地区本周销售下滑明显，建议增加广告投放和促销活动',
      expectedImpact: '预计提升华东地区转化率10-15%',
    },
    {
      priority: 'medium',
      title: '高价值用户召回',
      description: '23位高价值用户30天未活跃，建议发送专属优惠券',
      expectedImpact: '预计召回率30%，预计挽回GMV 35,000元',
    },
  ],
}
