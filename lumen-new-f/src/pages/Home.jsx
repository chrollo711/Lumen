import { TrendingUp, PiggyBank, Award } from 'lucide-react'
import { SpendingTrend, CategorySpend } from '../components/Charts.jsx'
import { useFinance } from '../context/FinanceContext'

const fmt = (n) =>
  n.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  })

function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <span className="stat-label">{label}</span>

        <div className="w-9 h-9 rounded-xl bg-brand/15 border border-brand/30 flex items-center justify-center">
          <Icon size={16} className="text-brand-soft" />
        </div>
      </div>

      <div className="stat-value">{value}</div>

      {hint && (
        <div className="text-xs text-muted mt-1">
          {hint}
        </div>
      )}
    </div>
  )
}

export default function Home() {
  const { financeData } = useFinance()

  // EMPTY STATE
  if (!financeData) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Overview</h1>

          <p className="text-sm text-muted mt-1">
            Upload a CSV file to view analytics.
          </p>
        </div>

        <div className="card text-sm text-muted">
          No finance data available yet.
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">
          Overview
        </h1>

        <p className="text-sm text-muted mt-1">
          A snapshot of your finances this month.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          icon={TrendingUp}
          label="Total spending"
          value={fmt(financeData.totalSpend)}
          hint="This month"
        />

        <StatCard
          icon={PiggyBank}
          label="Savings"
          value={fmt(financeData.savings)}
          hint="+12% vs avg"
        />

        <StatCard
          icon={Award}
          label="Top category"
          value={financeData.topCategory}
          hint="Largest share"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SpendingTrend data={financeData.trend} />

        <CategorySpend data={financeData.categories} />
      </div>
    </div>
  )
}
