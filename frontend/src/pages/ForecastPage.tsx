import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TrendingUp, TrendingDown, AlertTriangle, Info, ChevronDown, ChevronUp } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { formatNumber, cn } from '@/lib/utils'
import { mockForecast, mockTrends } from '@/data/mockData'

function ForecastChart() {
  const historicalData = mockTrends.slice(-14).map(d => ({
    date: d.date,
    value: d.orders,
    type: 'historical'
  }))

  const forecastData = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() + i + 1)
    const baseValue = 1000 + Math.random() * 300
    return {
      date: date.toISOString().split('T')[0],
      value: Math.round(baseValue),
      lower: Math.round(baseValue * 0.85),
      upper: Math.round(baseValue * 1.15),
      type: 'forecast'
    }
  })

  const combinedData = [...historicalData, ...forecastData]

  return (
    <Card>
      <CardHeader>
        <CardTitle>销量趋势与预测</CardTitle>
        <CardDescription>展示过去14天历史数据和未来7天预测</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={combinedData}>
              <defs>
                <linearGradient id="colorHistorical" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="date"
                tickFormatter={(value) => {
                  const date = new Date(value)
                  return `${date.getMonth() + 1}/${date.getDate()}`
                }}
                stroke="#9ca3af"
                fontSize={12}
              />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                }}
                labelFormatter={(value) => new Date(value).toLocaleDateString('zh-CN')}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#6366f1"
                strokeWidth={2}
                fill="url(#colorHistorical)"
                name="实际销量"
              />
              <Area
                type="monotone"
                dataKey="upper"
                stroke="#10b981"
                strokeWidth={1}
                strokeDasharray="5 5"
                fill="none"
                name="预测上限"
              />
              <Area
                type="monotone"
                dataKey="lower"
                stroke="#10b981"
                strokeWidth={1}
                strokeDasharray="5 5"
                fill="none"
                name="预测下限"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center justify-center gap-6 mt-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 bg-indigo-500 rounded" />
            <span className="text-sm text-gray-600">历史销量</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 bg-green-500 rounded" />
            <span className="text-sm text-gray-600">预测销量</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-0.5 bg-green-500 border-dashed" style={{ borderTopWidth: 1 }} />
            <span className="text-sm text-gray-600">置信区间</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function DemandForecastTable() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>商品需求预测</CardTitle>
        <CardDescription>基于Prophet模型的未来7天需求预测</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-600">商品</th>
                <th className="text-right py-3 px-4 font-medium text-gray-600">当前库存</th>
                <th className="text-right py-3 px-4 font-medium text-gray-600">预测需求</th>
                <th className="text-center py-3 px-4 font-medium text-gray-600">风险等级</th>
                <th className="text-right py-3 px-4 font-medium text-gray-600">建议补货</th>
              </tr>
            </thead>
            <tbody>
              {mockForecast.map((item) => (
                <tr key={item.productId} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div>
                      <p className="font-medium text-gray-900">{item.productName}</p>
                      <p className="text-sm text-gray-500">{item.category}</p>
                    </div>
                  </td>
                  <td className="text-right py-3 px-4 font-mono">{item.currentInventory}</td>
                  <td className="text-right py-3 px-4 font-mono">{item.predictedDemand}</td>
                  <td className="text-center py-3 px-4">
                    <Badge variant={item.riskLevel === 'high' ? 'destructive' : item.riskLevel === 'medium' ? 'warning' : 'success'}>
                      {item.riskLevel === 'high' ? '高风险' : item.riskLevel === 'medium' ? '中风险' : '低风险'}
                    </Badge>
                  </td>
                  <td className="text-right py-3 px-4">
                    <span className={cn(
                      'font-bold',
                      item.riskLevel === 'high' ? 'text-red-600' :
                      item.riskLevel === 'medium' ? 'text-amber-600' :
                      'text-green-600'
                    )}>
                      {item.suggestedQuantity} 件
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

function AIAdviceCard() {
  const [expanded, setExpanded] = useState(false)

  return (
    <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-indigo-900">
          <TrendingUp className="w-5 h-5" />
          AI 预测洞察与建议
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-4 bg-white rounded-lg border border-indigo-200">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-red-800 mb-1">库存风险预警</h4>
              <p className="text-sm text-red-700">
                AirPods Pro 当前库存50件，预计4天后缺货。建议立即补货200件以上以满足未来7天需求。
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 bg-white rounded-lg border border-indigo-200">
          <div className="flex items-start gap-3">
            <TrendingUp className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-green-800 mb-1">增长机会</h4>
              <p className="text-sm text-green-700">
                未来7天销量预计增长12%，主要集中在周末。建议提前备货并加大周末促销力度。
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 bg-white rounded-lg border border-indigo-200">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-indigo-500 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-medium text-indigo-800 mb-1">模型说明</h4>
                <p className="text-sm text-indigo-700">
                  预测模型：Prophet 时间序列预测
                  <br />
                  模型准确率：87.5%
                  <br />
                  数据范围：最近90天历史数据
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setExpanded(!expanded)}
              className="text-indigo-600"
            >
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
          </div>

          {expanded && (
            <div className="mt-4 pt-4 border-t border-indigo-200 space-y-2">
              <div className="text-sm">
                <span className="font-medium text-indigo-700">AI推理链路：</span>
                <ol className="mt-2 space-y-1 text-indigo-600 list-decimal list-inside">
                  <li>历史销量数据分析 → 识别周期规律</li>
                  <li>趋势分析 → 检测增长/下降趋势</li>
                  <li>库存消耗速度计算 → 预测缺货时间点</li>
                  <li>未来销量预测 → 生成预测区间</li>
                  <li>风险评估 → 判定风险等级</li>
                  <li>生成补货建议 → 计算最优补货量</li>
                </ol>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default function ForecastPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">AI 销量预测</h1>
        <p className="text-gray-500">基于Prophet模型的智能销量预测，提前发现库存风险</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">未来7天预测销量</p>
                <p className="text-2xl font-bold text-gray-900">{formatNumber(7842)}</p>
                <p className="text-sm text-green-600 mt-1">+12.3% vs 上周</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">高风险商品数</p>
                <p className="text-2xl font-bold text-red-600">1</p>
                <p className="text-sm text-gray-500 mt-1">需要紧急补货</p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">模型准确率</p>
                <p className="text-2xl font-bold text-indigo-600">87.5%</p>
                <p className="text-sm text-gray-500 mt-1">过去30天验证</p>
              </div>
              <div className="p-3 bg-indigo-100 rounded-full">
                <TrendingUp className="w-6 h-6 text-indigo-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <ForecastChart />

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2">
          <DemandForecastTable />
        </div>
        <AIAdviceCard />
      </div>
    </div>
  )
}
