import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Package, TrendingUp, AlertTriangle, ChevronDown, ChevronUp, HelpCircle } from 'lucide-react'
import { formatNumber, cn } from '@/lib/utils'
import { mockReplenishment } from '@/data/mockData'

function ExplanationModal({ item, onClose }: { item: typeof mockReplenishment[0]; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[80vh] overflow-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">{item.productName} - 补货建议详解</h2>
            <Button variant="ghost" size="sm" onClick={onClose}>关闭</Button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-200">
            <h3 className="font-semibold text-indigo-900 mb-2">AI 建议</h3>
            <p className="text-indigo-800 text-lg font-medium">{item.aiSuggestion}</p>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-gray-500" />
                为什么建议补货？
              </h4>
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">当前库存</p>
                    <p className="text-lg font-bold text-gray-900">{item.currentInventory} 件</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">预测销量</p>
                    <p className="text-lg font-bold text-red-600">{item.predictedSales} 件</p>
                  </div>
                </div>
                <div className="pt-3 border-t border-gray-200">
                  <p className="text-sm text-gray-600">
                    当前库存仅能支撑 <span className="font-bold text-red-600">{(item.currentInventory / (item.predictedSales / 7)).toFixed(1)} 天</span>，
                    远低于安全库存阈值（7天）。
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">计算逻辑</h4>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-700 leading-relaxed">{item.reasoning.calculationLogic}</p>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">数据口径</h4>
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">统计范围</span>
                  <span className="text-gray-900 font-medium">{item.reasoning.dataScope}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">时间范围</span>
                  <span className="text-gray-900 font-medium">{item.reasoning.timeRange}</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">预测模型</h4>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-700">{item.reasoning.predictionModel}</p>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">风险计算方式</h4>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-700">{item.reasoning.riskCalculation}</p>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-amber-800">风险提示</p>
                <p className="text-sm text-amber-700 mt-1">
                  如不立即补货，预计4天后出现缺货，将导致 GMV 损失约 ¥75,000
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ReplenishmentTable() {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [selectedItem, setSelectedItem] = useState<typeof mockReplenishment[0] | null>(null)

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>补货建议列表</CardTitle>
          <CardDescription>点击查看详情了解AI建议背后的计算逻辑</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockReplenishment.map((item) => (
              <div
                key={item.id}
                className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
              >
                <div
                  className="p-4 cursor-pointer"
                  onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        'p-2 rounded-lg',
                        item.riskLevel === 'high' ? 'bg-red-100' :
                        item.riskLevel === 'medium' ? 'bg-amber-100' :
                        'bg-green-100'
                      )}>
                        <Package className={cn(
                          'w-5 h-5',
                          item.riskLevel === 'high' ? 'text-red-600' :
                          item.riskLevel === 'medium' ? 'text-amber-600' :
                          'text-green-600'
                        )} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{item.productName}</p>
                        <p className="text-sm text-gray-500">{item.category}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-sm text-gray-500">当前库存</p>
                        <p className="font-bold text-gray-900">{item.currentInventory}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">预测销量</p>
                        <p className="font-bold text-red-600">{item.predictedSales}</p>
                      </div>
                      <Badge variant={item.riskLevel === 'high' ? 'destructive' : item.riskLevel === 'medium' ? 'warning' : 'success'}>
                        {item.riskLevel === 'high' ? '高风险' : item.riskLevel === 'medium' ? '中风险' : '低风险'}
                      </Badge>
                      <Button variant="outline" size="sm">
                        {item.aiSuggestion}
                      </Button>
                      <Button variant="ghost" size="sm">
                        {expandedId === item.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                </div>

                {expandedId === item.id && (
                  <div className="border-t border-gray-200 bg-gray-50 p-4">
                    <div className="flex items-start gap-3">
                      <HelpCircle className="w-5 h-5 text-indigo-500 mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 mb-2">为什么建议补货？</p>
                        <div className="bg-white rounded-lg p-4 space-y-3">
                          <div>
                            <p className="text-sm text-gray-600">{item.reasoning.calculationLogic}</p>
                          </div>
                          <div className="flex gap-2 pt-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedItem(item)}
                            >
                              查看完整解释
                            </Button>
                            <Button size="sm">
                              确认补货
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {selectedItem && (
        <ExplanationModal item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}
    </>
  )
}

function SummaryCards() {
  return (
    <div className="grid grid-cols-3 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">待处理补货</p>
              <p className="text-2xl font-bold text-gray-900">2</p>
              <p className="text-sm text-amber-600 mt-1">需要立即关注</p>
            </div>
            <div className="p-3 bg-amber-100 rounded-full">
              <Package className="w-6 h-6 text-amber-600" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">高风险商品</p>
              <p className="text-2xl font-bold text-red-600">1</p>
              <p className="text-sm text-gray-500 mt-1">预计4天后缺货</p>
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
              <p className="text-sm text-gray-500 mb-1">预计补货金额</p>
              <p className="text-2xl font-bold text-indigo-600">¥74,900</p>
              <p className="text-sm text-green-600 mt-1">可避免缺货损失</p>
            </div>
            <div className="p-3 bg-indigo-100 rounded-full">
              <TrendingUp className="w-6 h-6 text-indigo-600" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function ReplenishmentPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">智能补货中心</h1>
        <p className="text-gray-500">AI智能计算最优补货量，提前预防库存风险</p>
      </div>

      <SummaryCards />
      <ReplenishmentTable />
    </div>
  )
}
