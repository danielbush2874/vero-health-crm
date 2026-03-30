'use client'

import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import type { DailyMetric } from '@/lib/types/database'
import { format, parseISO } from 'date-fns'

interface DashboardChartsProps {
  recentMetrics: DailyMetric[]
}

export function DashboardCharts({ recentMetrics }: DashboardChartsProps) {
  const chartData = [...recentMetrics]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-14)
    .map(m => ({
      date: format(parseISO(m.date), 'MMM d'),
      'Show-Up %': m.show_up_pct ? Number(m.show_up_pct.toFixed(1)) : null,
      'Patient Visits': m.total_patient_visits,
      'Wait (min)': m.avg_wait_time_min,
    }))

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Show-Up Rate (Last 14 Days)</CardTitle>
          <CardDescription>Daily patient show-up percentage</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis domain={[70, 100]} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} unit="%" />
              <Tooltip formatter={(v) => [`${Number(v ?? 0)}%`, 'Show-Up Rate']} />
              <Line
                type="monotone"
                dataKey="Show-Up %"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ r: 3, fill: '#3b82f6' }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Daily Patient Visits (Last 14 Days)</CardTitle>
          <CardDescription>Total patient visits per day</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip />
              <Bar dataKey="Patient Visits" fill="#8b5cf6" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
