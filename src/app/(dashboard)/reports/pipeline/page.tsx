import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { PipelineFunnel } from '@/components/reports/PipelineFunnel'

export default async function PipelineReportPage() {
  const supabase = await createClient()

  const [
    { count: totalPatients },
    { data: appointmentsData },
    { data: signupsData },
    { data: phasesData },
    { data: dropoutsData },
  ] = await Promise.all([
    supabase.from('patients').select('*', { count: 'exact', head: true }),
    supabase.from('appointments').select('day_number, showed_up, scheduled_day2'),
    supabase.from('care_plan_signups').select('signed_up'),
    supabase.from('care_phases').select('phase_type'),
    supabase.from('dropouts').select('id'),
  ])

  const appointments = appointmentsData as { day_number: number; showed_up: boolean | null; scheduled_day2: boolean | null }[] | null
  const signups = signupsData as { signed_up: boolean | null }[] | null
  const phases = phasesData as { phase_type: string }[] | null
  const dropouts = dropoutsData as { id: string }[] | null

  const day1 = appointments?.filter(a => a.day_number === 1) ?? []
  const day1Showed = day1.filter(a => a.showed_up === true).length
  const day2Scheduled = day1.filter(a => a.scheduled_day2 === true).length
  const day2 = appointments?.filter(a => a.day_number === 2) ?? []
  const day2Showed = day2.filter(a => a.showed_up === true).length
  const signedUp = signups?.filter(s => s.signed_up === true).length ?? 0
  const initialComplete = phases?.filter(p => p.phase_type === 'initial').length ?? 0
  const correctiveStarted = phases?.filter(p => p.phase_type === 'corrective').length ?? 0
  const wellnessStarted = phases?.filter(p => p.phase_type === 'wellness').length ?? 0
  const totalDropouts = dropouts?.length ?? 0

  const funnelSteps = [
    { label: 'Leads / First Contact', value: totalPatients ?? 0, color: '#6366f1' },
    { label: 'Day 1 Showed Up', value: day1Showed, color: '#3b82f6' },
    { label: 'Day 2 Scheduled', value: day2Scheduled, color: '#0ea5e9' },
    { label: 'Day 2 Showed Up', value: day2Showed, color: '#06b6d4' },
    { label: 'Signed Up for Care', value: signedUp, color: '#10b981' },
    { label: 'Completed Initial Phase', value: initialComplete, color: '#f59e0b' },
    { label: 'Moved to Corrective', value: correctiveStarted, color: '#f97316' },
    { label: 'Moved to Wellness', value: wellnessStarted, color: '#22c55e' },
  ]

  const conversionRates = [
    { label: 'Lead → Day 1 Show-Up', numerator: day1Showed, denominator: totalPatients ?? 1 },
    { label: 'Day 1 → Day 2 Scheduled', numerator: day2Scheduled, denominator: day1.length },
    { label: 'Day 2 Scheduled → Showed', numerator: day2Showed, denominator: day2Scheduled },
    { label: 'Day 2 → Signed Up', numerator: signedUp, denominator: day2Showed },
    { label: 'Signed Up → Initial Complete', numerator: initialComplete, denominator: signedUp },
    { label: 'Initial → Corrective', numerator: correctiveStarted, denominator: initialComplete },
    { label: 'Corrective → Wellness', numerator: wellnessStarted, denominator: correctiveStarted },
  ]

  return (
    <>
      <Header title="Patient Pipeline Report" description="Full funnel conversion analysis" />
      <div className="flex-1 p-6 space-y-6">
        <Link href="/reports" className="inline-flex items-center text-sm text-slate-500 hover:text-slate-700 font-medium">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Reports
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Funnel Chart */}
          <Card className="border-0 shadow-sm lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Patient Journey Funnel</CardTitle>
              <CardDescription>All-time patient progression through each stage</CardDescription>
            </CardHeader>
            <CardContent>
              <PipelineFunnel steps={funnelSteps} />
            </CardContent>
          </Card>

          {/* Conversion Rates Table */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Stage Conversion Rates</CardTitle>
            </CardHeader>
            <CardContent>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 font-medium text-slate-600">Stage</th>
                    <th className="text-right py-2 font-medium text-slate-600">Count</th>
                    <th className="text-right py-2 font-medium text-slate-600">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {conversionRates.map(r => {
                    const rate = r.denominator > 0 ? (r.numerator / r.denominator) * 100 : 0
                    return (
                      <tr key={r.label}>
                        <td className="py-2.5 text-slate-700">{r.label}</td>
                        <td className="py-2.5 text-right text-slate-500">{r.numerator} / {r.denominator}</td>
                        <td className="py-2.5 text-right font-medium">
                          <span className={rate >= 70 ? 'text-green-600' : rate >= 50 ? 'text-orange-500' : 'text-red-500'}>
                            {rate.toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* Summary Stats */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {funnelSteps.map(step => (
                  <div key={step.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: step.color }} />
                      <span className="text-sm text-slate-700">{step.label}</span>
                    </div>
                    <span className="text-sm font-bold text-slate-900">{step.value}</span>
                  </div>
                ))}
                <div className="border-t pt-3 flex items-center justify-between">
                  <span className="text-sm text-slate-700">Total Dropouts</span>
                  <span className="text-sm font-bold text-red-600">{totalDropouts}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
