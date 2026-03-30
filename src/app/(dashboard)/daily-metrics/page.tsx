import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DailyMetricsForm } from '@/components/forms/DailyMetricsForm'
import { format, parseISO } from 'date-fns'
import type { DailyMetric } from '@/lib/types/database'

export default async function DailyMetricsPage() {
  const supabase = await createClient()

  const { data: metricsData } = await supabase
    .from('daily_metrics')
    .select('*')
    .order('date', { ascending: false })
    .limit(30)
  const metrics = metricsData as DailyMetric[] | null

  const avgShowUp = metrics && metrics.length > 0
    ? metrics.reduce((sum, m) => sum + (m.show_up_pct ?? 0), 0) / metrics.length
    : 0
  const avgVisits = metrics && metrics.length > 0
    ? metrics.reduce((sum, m) => sum + (m.total_patient_visits ?? 0), 0) / metrics.length
    : 0
  const avgWait = metrics && metrics.length > 0
    ? metrics.reduce((sum, m) => sum + (m.avg_wait_time_min ?? 0), 0) / metrics.length
    : 0

  return (
    <>
      <Header title="Daily Metrics (PME)" description="Patient member experience and schedule tracking" />
      <div className="flex-1 p-6 space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Avg Show-Up Rate (30d)', value: `${avgShowUp.toFixed(1)}%` },
            { label: 'Avg Daily Visits (30d)', value: avgVisits.toFixed(1) },
            { label: 'Avg Wait Time (30d)', value: `${avgWait.toFixed(1)} min` },
          ].map(s => (
            <Card key={s.label} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs text-slate-500">{s.label}</p>
                <p className="text-xl font-bold text-slate-900 mt-0.5">{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Entry Form */}
          <div className="lg:col-span-1">
            <DailyMetricsForm />
          </div>

          {/* Recent Data */}
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Recent Daily Metrics (Last 30 Days)</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-slate-50">
                        <th className="text-left px-4 py-2.5 font-medium text-slate-600 text-xs">Date</th>
                        <th className="text-right px-4 py-2.5 font-medium text-slate-600 text-xs">Scheduled</th>
                        <th className="text-right px-4 py-2.5 font-medium text-slate-600 text-xs">Visits</th>
                        <th className="text-right px-4 py-2.5 font-medium text-slate-600 text-xs">Show-Up%</th>
                        <th className="text-right px-4 py-2.5 font-medium text-slate-600 text-xs">Wait (min)</th>
                        <th className="text-right px-4 py-2.5 font-medium text-slate-600 text-xs">New Pt Slots</th>
                        <th className="text-right px-4 py-2.5 font-medium text-slate-600 text-xs">Day 2 Slots</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {metrics?.map(m => (
                        <tr key={m.id} className="hover:bg-slate-50">
                          <td className="px-4 py-2.5 text-slate-700 font-medium">{format(parseISO(m.date), 'EEE, MMM d')}</td>
                          <td className="px-4 py-2.5 text-right text-slate-500">{m.people_on_schedule ?? '—'}</td>
                          <td className="px-4 py-2.5 text-right text-slate-500">{m.total_patient_visits ?? '—'}</td>
                          <td className="px-4 py-2.5 text-right">
                            <span className={`font-medium ${(m.show_up_pct ?? 0) >= 90 ? 'text-green-600' : 'text-orange-500'}`}>
                              {m.show_up_pct != null ? `${m.show_up_pct}%` : '—'}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-right text-slate-500">{m.avg_wait_time_min ?? '—'}</td>
                          <td className="px-4 py-2.5 text-right text-slate-500">{m.slots_new_patient ?? '—'}</td>
                          <td className="px-4 py-2.5 text-right text-slate-500">{m.slots_day2_total ?? '—'}</td>
                        </tr>
                      ))}
                      {(!metrics || metrics.length === 0) && (
                        <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No data yet.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  )
}
