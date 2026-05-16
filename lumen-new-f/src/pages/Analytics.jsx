import { Sparkles } from 'lucide-react'
import { SpendingTrend, CategorySpend } from '../components/Charts.jsx'
import { useFinance } from '../context/FinanceContext'

const fmt = (n) =>
  (n < 0 ? '-' : '') +
  Math.abs(n).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
  })

export default function Analytics() {

  const { financeData } = useFinance()

  // EMPTY STATE
  if (!financeData) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">
            Analytics
          </h1>

          <p className="text-sm text-muted mt-1">
            Upload a CSV file to see analytics.
          </p>
        </div>

        <div className="card text-sm text-muted">
          No analytics data available.
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-semibold">
          Analytics
        </h1>

        <p className="text-sm text-muted mt-1">
          Trends, breakdowns and AI-driven insights.
        </p>
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        <SpendingTrend data={financeData.trend} />

        <CategorySpend data={financeData.categories} />

      </div>

      {/* AI INSIGHTS */}
      <div className="card">

        <div className="flex items-center gap-2 mb-4">
          <Sparkles size={16} className="text-brand-soft" />

          <h3 className="text-sm font-semibold">
            AI insights
          </h3>
        </div>

        <ul className="space-y-3">

          {financeData.insights?.map((t, i) => (
            <li
              key={i}
              className="flex gap-3 text-sm"
            >

              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand shrink-0" />

              <span>{t}</span>

            </li>
          ))}

        </ul>

      </div>

      {/* RECENT TRANSACTIONS */}
      <div className="card">

        <div className="flex items-center justify-between mb-4">

          <h3 className="text-sm font-semibold">
            Recent transactions
          </h3>

          <span className="text-xs text-muted">
            {financeData.preview?.length || 0} items
          </span>

        </div>

        <div className="overflow-x-auto -mx-1">

          <table className="w-full text-sm">

            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-muted">

                <th className="px-2 py-2 font-medium">
                  Date
                </th>

                <th className="px-2 py-2 font-medium">
                  Description
                </th>

                <th className="px-2 py-2 font-medium">
                  Category
                </th>

                <th className="px-2 py-2 font-medium text-right">
                  Amount
                </th>

              </tr>
            </thead>

            <tbody>

              {financeData.preview?.map((t, i) => (

                <tr
                  key={i}
                  className="border-t border-border"
                >

                  <td className="px-2 py-3 text-muted whitespace-nowrap">
                    {t.Date}
                  </td>

                  <td className="px-2 py-3">
                    {t.Description}
                  </td>

                  <td className="px-2 py-3">

                    <span className="text-xs px-2 py-1 rounded-md bg-panel2 border border-border text-muted">
                      {t.Category}
                    </span>

                  </td>

                  <td
                    className={`px-2 py-3 text-right font-medium ${
                      t.Amount < 0
                        ? 'text-text'
                        : 'text-success'
                    }`}
                  >

                    {fmt(t.Amount)}

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  )
}