import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { AdminCard } from './AdminCard'
import type { ChartPoint, NamedCount } from '../types'

const COLORS = ['#c45b7a', '#2d2a32', '#2f9e6b', '#d4a017', '#4a90e2', '#8b6b5c', '#6b7280']

interface ChartShellProps {
  title: string
  description?: string
  children: React.ReactNode
  height?: number
}

function ChartShell({ title, description, children, height = 280 }: ChartShellProps) {
  return (
    <AdminCard title={title} description={description}>
      <div style={{ width: '100%', height }}>{children}</div>
    </AdminCard>
  )
}

export function AdminLineChart({
  title,
  description,
  data,
  dataKey = 'value',
}: {
  title: string
  description?: string
  data: ChartPoint[]
  dataKey?: string
}) {
  return (
    <ChartShell title={title} description={description}>
      <ResponsiveContainer>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Line type="monotone" dataKey={dataKey} stroke="#c45b7a" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </ChartShell>
  )
}

export function AdminBarChart({
  title,
  description,
  data,
}: {
  title: string
  description?: string
  data: ChartPoint[] | NamedCount[]
}) {
  const normalized = data.map((d) =>
    'label' in d ? d : { label: d.name, value: d.value },
  )
  return (
    <ChartShell title={title} description={description}>
      <ResponsiveContainer>
        <BarChart data={normalized}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="value" fill="#c45b7a" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartShell>
  )
}

export function AdminAreaChart({
  title,
  description,
  data,
}: {
  title: string
  description?: string
  data: ChartPoint[]
}) {
  return (
    <ChartShell title={title} description={description}>
      <ResponsiveContainer>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Area type="monotone" dataKey="value" stroke="#c45b7a" fill="#f8e8ee" />
        </AreaChart>
      </ResponsiveContainer>
    </ChartShell>
  )
}

export function AdminPieChart({
  title,
  description,
  data,
}: {
  title: string
  description?: string
  data: NamedCount[]
}) {
  return (
    <ChartShell title={title} description={description}>
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" outerRadius={90} label>
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </ChartShell>
  )
}
