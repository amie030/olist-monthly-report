import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FileText, TrendingUp, TrendingDown, AlertTriangle, CheckCircle2, Download, Printer } from 'lucide-react'
import { formatCurrency, formatNumber, formatPercent, cn } from '@/lib/utils'
import { mockWeeklyReport } from '@/data/mockData'

function ReportHeader() {
  return (
    <Card className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
      <CardContent className="p-8">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-6 h-6" />
              <h1 className="text-2xl font-bold">AI 经营周报</h1>
            </div>
            <p className="text-indigo-100 mb-4">周期：{mockWeeklyReport.period}</p>
            <div className="flex gap-4">
              <div className="bg-white/20 rounded-lg px-4 py-2">
                <p className="text-sm text-indigo-100">GMV变化</p>
                <p className="text-xl font-bold flex items-center gap-1">
                  {mockWeeklyReport.gmvChange > 0 ? (
                    <TrendingUp className="w-5 h-5" />
                  ) : (
                    <TrendingDown className="w-5 h-5" />
                  )}
                  {formatPercent(mockWeeklyReport.gmvChange)}
                </p>
              </div>
              <div className="bg-white/20 rounded-lg px-4 py-2">
                <p className="text-sm text-indigo-100">订单变化</p>
                <p className="text-xl font-bold flex items-center gap-1">
                  {mockWeeklyReport.orderChange > 0 ? (
                    <TrendingUp className="w-5 h-5" />
                  ) : (
                    <TrendingDown className="w-5 h-5" />
                  )}
                  {formatPercent(mockWeeklyReport.orderChange)}
                </p>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="bg-white/20 border-white/30 text-white hover:bg-white/30">
              <Download className="w-4 h-4 mr-2" />
              导出PDF
            </Button>
            <Button variant="outline" size="sm" className="bg-white/20 border-white/30 text-white hover:bg-white/30">
              <Printer className="w-4 h-4 mr-2" />
              打印
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function KeyInsightsSection() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>核心洞察</CardTitle>
        <CardDescription>本周经营情况分析与关键发现</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {mockWeeklyReport.keyInsights.map((insight, idx) => (
            <div key={idx} className="border border-gray-200 rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-3">{insight.title}</h3>
              <p className="text-gray-600 mb-4">{insight.description}</p>
              <div className="grid grid-cols-3 gap-4">
                {insight.data.map((item, i) => (
                  <div key={i} className="bg-gray-50 rounded-lg p-3 text-center">
                    <p className="text-sm text-gray-500 mb-1">{item.label}</p>
                    <p className={cn(
                      'text-lg font-bold',
                      item.value.startsWith('+') ? 'text-green-600' :
                      item.value.startsWith('-') ? 'text-red-600' :
                      'text-gray-900'
                    )}>
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function RiskSummarySection() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-500" />
          风险摘要
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-red-50 rounded-lg p-4 border border-red-200">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-red-900">库存风险</h4>
              <Badge variant="destructive">{mockWeeklyReport.riskSummary.inventory.count} 项</Badge>
            </div>
            <div className="space-y-2">
              {mockWeeklyReport.riskSummary.inventory.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 text-sm text-red-700">
                  <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-amber-900">用户流失</h4>
              <Badge variant="warning">{mockWeeklyReport.riskSummary.users.count} 人</Badge>
            </div>
            <p className="text-sm text-amber-700">
              高价值用户中有 {mockWeeklyReport.riskSummary.users.count} 人30天未活跃，
              {mockWeeklyReport.riskSummary.users.trend}。
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function AIRecommendationsSection() {
  return (
    <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-indigo-900">
          <CheckCircle2 className="w-5 h-5" />
          AI 经营建议
        </CardTitle>
        <CardDescription className="text-indigo-700">
          基于数据分析和AI推理生成的可执行建议
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockWeeklyReport.aiRecommendations.map((rec, idx) => (
            <div
              key={idx}
              className={cn(
                'bg-white rounded-lg p-6 border',
                rec.priority === 'high' ? 'border-red-300' :
                rec.priority === 'medium' ? 'border-amber-300' :
                'border-indigo-300'
              )}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start gap-3">
                  <Badge variant={rec.priority === 'high' ? 'destructive' : rec.priority === 'medium' ? 'warning' : 'default'}>
                    {rec.priority === 'high' ? '紧急' : rec.priority === 'medium' ? '重要' : '一般'}
                  </Badge>
                  <h4 className="font-semibold text-gray-900">{rec.title}</h4>
                </div>
              </div>
              <p className="text-gray-600 mb-4">{rec.description}</p>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-2">预期影响</p>
                <p className="text-sm font-medium text-gray-900">{rec.expectedImpact}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function ModelExplanation() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>报告说明</CardTitle>
      </CardHeader>
      <CardContent className="prose prose-sm max-w-none">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">数据来源</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• 销售订单表</li>
              <li>• 库存数据表</li>
              <li>• 用户行为日志</li>
              <li>• 营销活动记录</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-2">分析方法</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Prophet 时间序列预测</li>
              <li>• 同比/环比趋势分析</li>
              <li>• 异常检测算法</li>
              <li>• 用户行为聚类分析</li>
            </ul>
          </div>
        </div>
        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            本报告由 AI 自动生成，分析结果仅供参考。实际经营决策请结合业务实际情况判断。
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

export default function ReportPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">AI 经营周报</h1>
        <p className="text-gray-500">自动生成的商业分析报告，助您快速掌握本周经营状况</p>
      </div>

      <ReportHeader />

      <div className="grid grid-cols-2 gap-6">
        <KeyInsightsSection />
        <RiskSummarySection />
      </div>

      <AIRecommendationsSection />
      <ModelExplanation />
    </div>
  )
}
