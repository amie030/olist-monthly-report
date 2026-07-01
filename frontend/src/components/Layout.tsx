import { Outlet, Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, TrendingUp, Package, Users, FileText, MessageSquare } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { path: '/', label: '经营驾驶舱', icon: LayoutDashboard },
  { path: '/forecast', label: 'AI销量预测', icon: TrendingUp },
  { path: '/replenishment', label: '智能补货', icon: Package },
  { path: '/users', label: '用户运营', icon: Users },
  { path: '/report', label: 'AI经营周报', icon: FileText },
]

export default function Layout() {
  const location = useLocation()

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex h-screen">
        <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">AI</span>
              </div>
              <div>
                <h1 className="font-semibold text-gray-900">AI决策助手</h1>
                <p className="text-xs text-gray-500">E-commerce Copilot</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 font-medium'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>

          <div className="p-4 border-t border-gray-200">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg p-4 text-white">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare className="w-5 h-5" />
                <span className="font-medium">AI Copilot</span>
              </div>
              <p className="text-xs text-indigo-100 mb-3">
                随时为您解答经营问题
              </p>
              <Link
                to="/"
                className="block w-full text-center bg-white/20 hover:bg-white/30 transition-colors py-2 rounded-md text-sm font-medium"
              >
                开始对话
              </Link>
            </div>
          </div>
        </aside>

        <main className="flex-1 overflow-auto">
          <div className="p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
