import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, TrendingDown, Minus, DollarSign, ShoppingCart, Users, Activity, AlertTriangle } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { formatCurrency, formatNumber, formatPercent, cn } from '@/lib/utils'
import { mockKPIs, mockInsights, mockRisks, mockTrends, mockTopProducts } from '@/data/mockData'

function KPICard({ title, value, change, trend, icon: Icon, format = 'number' }: {
  title: string
  value: number
  change: number
  trend: 'up' | 'down' | 'neutral'
  icon: typeof DollarSign
  format?: 'currency' | 'number' | 'percent'
}) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus
  const trendColor = trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-600'

  const formattedValue = format === 'currency' ? formatCurrency(value) :
                         format === 'percent' ? `${value.toFixed(1)}%` :
                         formatNumber(value)

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="p-2 bg-indigo-50 rounded-lg">
            <Icon className="w-5 h-5 text-indigo-600" />
          </div>
          <div className={cn('flex items-center gap-1 text-sm font-medium', trendColor)}>
            <TrendIcon className="w-4 h-4" />
            <span>{formatPercent(change)}</span>
          </div>
        </div>
        <div className="space-y-1">
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{formattedValue}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function AIInsightsCard() {
  return (
    <Card className="col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
          AI 经营洞察
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockInsights.map((insight) => (
            <div
              key={insight.id}
              className={cn(
                'p-4 rounded-lg border-l-4',
                insight.severity === 'high' ? 'bg-red-50 border-red-500' :
                insight.severity === 'medium' ? 'bg-amber-50 border-amber-500' :
                'bg-blue-50 border-blue-500'
              )}
            >
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-medium text-gray-900">{insight.title}</h4>
                <Badge variant={insight.severity === 'high' ? 'destructive' : insight.severity === 'medium' ? 'warning' : 'default'}>
                  {insight.severity === 'high' ? '紧急' : insight.severity === 'medium' ? '重要' : '普通'}
                </Badge>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">{insight.content}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function RiskAlertCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-500" />
          风险预警
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {mockRisks.map((risk) => (
            <div
              key={risk.id}
              className={cn(
                'p-3 rounded-lg border',
                risk.severity === 'high' ? 'bg-red-50 border-red-200' :
                risk.severity === 'medium' ? 'bg-amber-50 border-amber-200' :
                'bg-blue-50 border-blue-200'
              )}
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className={cn(
                  'w-4 h-4 mt-0.5 flex-shrink-0',
                  risk.severity === 'high' ? 'text-red-500' :
                  risk.severity === 'medium' ? 'text-amber-500' :
                  'text-blue-500'
                )} />
                <div>
                  <p className="font-medium text-sm text-gray-900">{risk.title}</p>
                  <p className="text-xs text-gray-600 mt-1">{risk.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function SalesTrendChart() {
  const last7Days = mockTrends.slice(-7)

  return (
    <Card>
      <CardHeader>
        <CardTitle>近7天销售趋势</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={last7Days}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="date"
                tickFormatter={(value) => new Date(value).getDate() + '日'}
                stroke="#9ca3af"
                fontSize={12}
              />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                }}
                labelFormatter={(value) => new Date(value).toLocaleDateString('zh-CN')}
              />
              <Area
                type="monotone"
                dataKey="orders"
                stroke="#6366f1"
                strokeWidth={2}
                fill="url(#colorSales)"
                name="订单量"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

function TopProductsTable() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>热销商品排行</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {mockTopProducts.map((product, index) => (
            <div
              key={product.id}
              className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm',
                  index === 0 ? 'bg-amber-100 text-amber-700' :
                  index === 1 ? 'bg-gray-200 text-gray-700' :
                  index === 2 ? 'bg-orange-100 text-orange-700' :
                  'bg-gray-50 text-gray-600'
                )}>
                  {index + 1}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{product.name}</p>
                  <p className="text-xs text-gray-500">{product.category}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium text-gray-900">{formatCurrency(product.revenue)}</p>
                <p className={cn(
                  'text-xs',
                  product.growth > 0 ? 'text-green-600' : 'text-red-600'
                )}>
                  {product.growth > 0 ? '+' : ''}{product.growth}%
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">经营驾驶舱</h1>
        <p className="text-gray-500">实时掌握店铺经营状况，AI智能分析风险与机会</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <KPICard
          title="本周GMV"
          value={mockKPIs.gmv.value}
          change={mockKPIs.gmv.change}
          trend={mockKPIs.gmv.trend}
          icon={DollarSign}
          format="currency"
        />
        <KPICard
          title="订单量"
          value={mockKPIs.orderCount.value}
          change={mockKPIs.orderCount.change}
          trend={mockKPIs.orderCount.trend}
          icon={ShoppingCart}
        />
        <KPICard
          title="转化率"
          value={mockKPIs.conversionRate.value}
          change={mockKPIs.conversionRate.change}
          trend={mockKPIs.conversionRate.trend}
          icon={Activity}
          format="percent"
        />
        <KPICard
          title="活跃用户"
          value={mockKPIs.activeUsers.value}
          change={mockKPIs.activeUsers.change}
          trend={mockKPIs.activeUsers.trend}
          icon={Users}
        />
      </div>

      <div className="grid grid-cols-3 gap-6">
        <AIInsightsCard />
        <RiskAlertCard />
      </div>

      <div className="grid grid-cols-2 gap-6">
        <SalesTrendChart />
        <TopProductsTable />
      </div>
    </div>
  )
}
