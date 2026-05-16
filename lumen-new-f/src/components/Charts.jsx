import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'

const axis = {
  stroke: '#8a8a93',
  fontSize: 12,
}

const grid = '#23232a'

const tipStyle = {
  contentStyle: {
    background: '#16161a',
    border: '1px solid #23232a',
    borderRadius: 12,
    color: '#ededf0',
  },
  cursor: {
    fill: 'rgba(124,92,255,0.08)',
  },
}

export function SpendingTrend({ data = [] }) {

  const singlePoint = data.length === 1

  return (
    <div className="card">

      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold">
          Spending trend
        </h3>

        <span className="text-xs text-muted">
          Last months
        </span>
      </div>

      <div className="h-64">

        <ResponsiveContainer width="100%" height="100%">

          {singlePoint ? (

            <BarChart data={data}>

              <CartesianGrid
                stroke={grid}
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="month"
                {...axis}
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                {...axis}
                tickLine={false}
                axisLine={false}
              />

              <Tooltip {...tipStyle} />

              <Bar
                dataKey="amount"
                fill="#7c5cff"
                radius={[8, 8, 0, 0]}
              />

            </BarChart>

          ) : (

            <LineChart data={data}>

              <CartesianGrid
                stroke={grid}
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="month"
                {...axis}
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                {...axis}
                tickLine={false}
                axisLine={false}
              />

              <Tooltip {...tipStyle} />

              <Line
                type="monotone"
                dataKey="amount"
                stroke="#7c5cff"
                strokeWidth={3}
                dot={{ r: 5 }}
              />

            </LineChart>

          )}

        </ResponsiveContainer>

      </div>

    </div>
  )
}

export function CategorySpend({ data = [] }) {
  return (
    <div className="card">

      <div className="flex items-center justify-between mb-4">

        <h3 className="text-sm font-semibold">
          Spend by category
        </h3>

        <span className="text-xs text-muted">
          This month
        </span>

      </div>

      <div className="h-64">

        <ResponsiveContainer width="100%" height="100%">

          <BarChart
            data={data}
            margin={{
              top: 8,
              right: 12,
              left: -10,
              bottom: 0,
            }}
          >

            <CartesianGrid
              stroke={grid}
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis
              dataKey="name"
              {...axis}
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              {...axis}
              tickLine={false}
              axisLine={false}
            />

            <Tooltip {...tipStyle} />

            <Bar
              dataKey="value"
              fill="#7c5cff"
              radius={[8, 8, 0, 0]}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>
    </div>
  )
}