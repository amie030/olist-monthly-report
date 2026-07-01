import type {
  KPIData,
  AIInsight,
  RiskAlert,
  SalesTrend,
  TopProduct,
  ForecastData,
  ProductForecast,
  ReplenishmentItem,
  UserSegment,
  ChurnRiskUser,
  AIChatMessage,
  MetricDefinition,
  WeeklyReport,
} from '@/types'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

async function fetchAPI<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`)
  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`)
  }
  return response.json()
}

async function postAPI<T>(endpoint: string, data: unknown): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`)
  }
  return response.json()
}

export const api = {
  dashboard: {
    getKPIs: () => fetchAPI<KPIData>('/api/dashboard/kpis'),
    getInsights: () => fetchAPI<AIInsight[]>('/api/dashboard/insights'),
    getRisks: () => fetchAPI<RiskAlert[]>('/api/dashboard/risks'),
    getTrends: () => fetchAPI<SalesTrend[]>('/api/dashboard/trends'),
    getTopProducts: () => fetchAPI<TopProduct[]>('/api/dashboard/top-products'),
  },

  forecast: {
    getSalesForecast: (days: number = 7) =>
      fetchAPI<{ historical: ForecastData[]; forecast: ForecastData[]; insights: string }>(
        `/api/forecast/sales?days=${days}`
      ),
    getDemandForecast: () => fetchAPI<ProductForecast[]>('/api/forecast/demand'),
  },

  replenishment: {
    getList: () => fetchAPI<ReplenishmentItem[]>('/api/replenishment/list'),
    getExplanation: (id: string) =>
      fetchAPI<ReplenishmentItem['reasoning']>(`/api/replenishment/explain/${id}`),
  },

  users: {
    getSegments: () => fetchAPI<UserSegment[]>('/api/users/segments'),
    getChurnAnalysis: () => fetchAPI<ChurnRiskUser[]>('/api/users/churn-analysis'),
  },

  report: {
    getWeekly: () => fetchAPI<WeeklyReport>('/api/report/weekly'),
  },

  metrics: {
    getDefinition: (name: string) =>
      fetchAPI<MetricDefinition>(`/api/metrics/definition/${name}`),
  },

  ai: {
    chat: (message: string, context?: Record<string, unknown>) =>
      postAPI<AIChatMessage>('/api/ai/chat', { message, context }),
  },
}
