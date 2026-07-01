import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Users, TrendingUp, AlertTriangle, Crown, Zap, Target, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react'
import { formatCurrency, formatNumber, cn } from '@/lib/utils'
import { mockUserSegments, mockChurnUsers } from '@/data/mockData'

function UserSegmentCard({ segment }: { segment: typeof mockUserSegments[0] }) {
  const Icon = segment.name === '高价值用户' ? Crown :
               segment.name === '高频购买用户' ? Zap :
               segment.name === '潜力用户' ? Target : AlertTriangle

  const colorClass = segment.name === '高价值用户' ? 'bg-amber-100 text-amber-700' :
                     segment.name === '高频购买用户' ? 'bg-green-100 text-green-700' :
                     segment.name === '潜力用户' ? 'bg-blue-100 text-blue-700' :
                     'bg-red-100 text-red-700'

  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className={cn('p-3 rounded-xl', colorClass)}>
            <Icon className="w-6 h-6" />
          </div>
          <Badge variant={segment.name === '流失风险用户' ? 'destructive' : 'default'}>
            {segment.percentage}%
          </Badge>
        </div>

        <div className="space-y-3">
          <div>
            <h3 className="font-semibold text-gray-900">{segment.name}</h3>
            <p className="text-2xl font-bold text-gray-900 mt-1">{formatNumber(segment.count)} 人</p>
          </div>

          <div className="pt-3 border-t border-gray-100 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">平均消费</span>
              <span className="font-medium text-gray-900">{formatCurrency(segment.avgSpent)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">平均订单</span>
              <span className="font-medium text-gray-900">{segment.avgOrders} 单</span>
            </div>
          </div>

          {segment.name === '流失风险用户' && (
            <Button variant="destructive" size="sm" className="w-full mt-2">
              发起召回
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function ChurnAnalysisTable() {
  const [expandedUser, setExpandedUser] = useState<number | null>(null)

  return (
    <Card>
      <CardHeader>
        <CardTitle>流失风险用户详情</CardTitle>
        <CardDescription>基于行为分析识别可能流失的用户</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {mockChurnUsers.map((user) => (
            <div key={user.userId} className="border border-gray-200 rounded-lg overflow-hidden">
              <div
                className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => setExpandedUser(expandedUser === user.userId ? null : user.userId)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-red-100 rounded-lg">
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{user.username}</p>
                      <p className="text-sm text-gray-500">ID: {user.userId}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-sm text-gray-500">最后活跃</p>
                      <p className="font-medium text-gray-900">{user.lastActive}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">流失风险</p>
                      <p className={cn(
                        'font-bold',
                        user.churnScore >= 80 ? 'text-red-600' :
                        user.churnScore >= 70 ? 'text-amber-600' :
                        'text-gray-600'
                      )}>
                        {user.churnScore}%
                      </p>
                    </div>
                    <Badge variant={user.churnScore >= 80 ? 'destructive' : user.churnScore >= 70 ? 'warning' : 'default'}>
                      {user.churnScore >= 80 ? '高风险' : user.churnScore >= 70 ? '中风险' : '低风险'}
                    </Badge>
                    <Button variant="ghost" size="sm">
                      {expandedUser === user.userId ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              </div>

              {expandedUser === user.userId && (
                <div className="border-t border-gray-200 bg-gray-50 p-4">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-white rounded-lg p-3">
                      <p className="text-sm text-gray-500">历史订单</p>
                      <p className="text-lg font-bold text-gray-900">{user.totalOrders} 单</p>
                    </div>
                    <div className="bg-white rounded-lg p-3">
                      <p className="text-sm text-gray-500">累计消费</p>
                      <p className="text-lg font-bold text-gray-900">{formatCurrency(user.totalSpent)}</p>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-4">
                    <div className="flex items-start gap-2 mb-3">
                      <HelpCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                      <p className="font-medium text-gray-900">为什么判定该用户会流失？</p>
                    </div>
                    <div className="space-y-2">
                      {user.riskFactors.map((factor, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                          <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                          <span>{factor}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <Button size="sm" variant="outline">发送优惠券</Button>
                    <Button size="sm" variant="outline">电话回访</Button>
                    <Button size="sm">短信召回</Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function AIMarketingSuggestions() {
  return (
    <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-indigo-900">
          <Zap className="w-5 h-5" />
          AI 营销建议
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-white rounded-lg p-4 border border-indigo-200">
          <div className="flex items-start gap-3">
            <Target className="w-5 h-5 text-indigo-500 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-indigo-900 mb-1">高价值沉默用户定向营销</h4>
              <p className="text-sm text-indigo-700 mb-3">
                发现12位高价值用户最近30天未活跃，建议发送专属优惠券激活。
              </p>
              <div className="flex gap-2">
                <Badge variant="outline">预期召回率: 35%</Badge>
                <Badge variant="outline">预计挽回: ¥42,000</Badge>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-indigo-200">
          <div className="flex items-start gap-3">
            <TrendingUp className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-indigo-900 mb-1">高频购买用户会员升级</h4>
              <p className="text-sm text-indigo-700 mb-3">
                建议将180位高频购买用户升级为高级会员，提供专属权益提升忠诚度。
              </p>
              <div className="flex gap-2">
                <Badge variant="outline">预期留存提升: 25%</Badge>
                <Badge variant="outline">预计增加: ¥85,000</Badge>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-indigo-200">
          <div className="flex items-start gap-3">
            <Users className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-indigo-900 mb-1">潜力用户培养计划</h4>
              <p className="text-sm text-indigo-700 mb-3">
                针对280位潜力用户推送新用户专属活动，提升首单转化率。
              </p>
              <div className="flex gap-2">
                <Badge variant="outline">预期转化率: 15%</Badge>
                <Badge variant="outline">预计新客: ¥120,000</Badge>
              </div>
            </div>
          </div>
        </div>

        <Button className="w-full bg-indigo-600 hover:bg-indigo-700">
          立即执行
        </Button>
      </CardContent>
    </Card>
  )
}

export default function UsersPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">用户运营中心</h1>
        <p className="text-gray-500">智能用户分群，精准识别高价值用户与流失风险</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {mockUserSegments.map((segment) => (
          <UserSegmentCard key={segment.id} segment={segment} />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2">
          <ChurnAnalysisTable />
        </div>
        <AIMarketingSuggestions />
      </div>
    </div>
  )
}
