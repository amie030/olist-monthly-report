import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from '@/components/Layout'
import DashboardPage from '@/pages/DashboardPage'
import ForecastPage from '@/pages/ForecastPage'
import ReplenishmentPage from '@/pages/ReplenishmentPage'
import UsersPage from '@/pages/UsersPage'
import ReportPage from '@/pages/ReportPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="forecast" element={<ForecastPage />} />
          <Route path="replenishment" element={<ReplenishmentPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="report" element={<ReportPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
