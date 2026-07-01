export interface KPIData {
  gmv: MetricData
  orderCount: MetricData
  conversionRate: MetricData
  activeUsers: MetricData
}

export interface MetricData {
  value: number
  change: number
  trend: 'up' | 'down' | 'neutral'
}

export interface AIInsight {
  id: string
  title: string
  content: string
  severity: 'high' | 'medium' | 'low'
  date: string
}

export interface RiskAlert {
  id: string
  type: 'inventory' | 'conversion' | 'churn' | 'sales'
  title: string
  description: string
  severity: 'high' | 'medium' | 'low'
  productName?: string
  productId?: string
}

export interface SalesTrend {
  date: string
  sales: number
  gmv: number
  orders: number
}

export interface TopProduct {
  id: number
  name: string
  category: string
  sales: number
  revenue: number
  growth: number
}

export interface ForecastData {
  date: string
  predicted: number
  lower: number
  upper: number
}

export interface ProductForecast {
  productId: number
  productName: string
  category: string
  currentInventory: number
  predictedDemand: number
  riskLevel: 'low' | 'medium' | 'high'
  suggestedQuantity: number
}

export interface ReplenishmentItem {
  id: string
  productId: number
  productName: string
  category: string
  currentInventory: number
  predictedSales: number
  riskLevel: 'low' | 'medium' | 'high'
  aiSuggestion: string
  reasoning: {
    calculationLogic: string
    dataScope: string
    timeRange: string
    predictionModel: string
    riskCalculation: string
  }
}

export interface UserSegment {
  id: string
  name: string
  count: number
  percentage: number
  avgSpent: number
  avgOrders: number
}

export interface ChurnRiskUser {
  userId: number
  username: string
  lastActive: string
  totalOrders: number
  totalSpent: number
  churnScore: number
  riskFactors: string[]
}

export interface AIChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  dataReferences?: {
    metric: string
    value: string
    definition: string
  }[]
  suggestions?: string[]
}

export interface MetricDefinition {
  name: string
  definition: string
  formula: string
  scope: string
  includes: string[]
  excludes: string[]
  updateFrequency: string
}

export interface WeeklyReport {
  period: string
  gmvChange: number
  orderChange: number
  keyInsights: {
    title: string
    description: string
    data: { label: string; value: string }[]
  }[]
  riskSummary: {
    inventory: { count: number; items: string[] }
    users: { count: number; trend: string }
  }
  aiRecommendations: {
    priority: 'high' | 'medium' | 'low'
    title: string
    description: string
    expectedImpact: string
  }[]
}
