import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { Card, CardContent } from '@/components/ui/card'
import { DashboardCharts } from '@/components/dashboard/DashboardCharts'
import { Users, TrendingUp, DollarSign, Activity, UserCheck, Target } from 'lucide-react'
import type { DailyMetric } from '@/lib/types/database'

async function getDashboardData() {
  const supabase = await createClient()

  const [
    { count: totalPatients },
    { data: appointmentsData },
    { data: signupsData },
    { data: phasesData },
    { data: recentMetricsData },
    { data: marketingExpensesData },
  ] = await Promise.all([
    supabase.from('patients').select('*', { count: 'exact', head: true }),
    supabase.from('appointments').select('day_number, showed_up, scheduled_day2'),
    supabase.from('care_plan_signups').select('signed_up, pif_price_picked, sign_up_date'),
    supabase.from('care_phases').select('phase_type, patient_id'),
    supabase.from('daily_metrics').select('*').order('date', { ascending: false }).limit(30),
    supabase.from('marketing_expenses').select('total, leads_count, date'),
  ])

  const appointments = appointmentsData as { day_number: number; showed_up: boolean | null; scheduled_day2: boolean | null }[] | null
  const signups = signupsData as { signed_up: boolean | null; pif_price_picked: number | null; sign_up_date: string | null }[] | null
  const phases = phasesData as { phase_type: string; patient_id: string }[] | null
  const recentMetrics = recentMetricsData as DailyMetric[] | null
  const marketingExpenses = marketingExpensesData as { total: number | null; leads_count: number | null; date: string }[] | null

  const day1Appts = appointments?.filter(a => a.day_number === 1) ?? []
  const day1Showed = day1Appts.filter(a => a.showed_up).length
  const day2Scheduled = day1Appts.filter(a => a.scheduled_day2).length
  const day2Appts = appointments?.filter(a => a.day_number === 2) ?? []
  const day2Showed = day2Appts.filter(a => a.showed_up).length

  const signedUp = signups?.filter(s => s.signed_up).length ?? 0
  const totalSignupOpportunities = day2Showed

  const totalRevenue = signups
    ?.filter(s => s.signed_up && s.pif_price_picked)
    .reduce((sum, s) => sum + (s.pif_price_picked ?? 0), 0) ?? 0

  const initialPhase = phases?.filter(p => p.phase_type === 'initial').length ?? 0
  const correctivePhase = phases?.filter(p => p.phase_type === 'corrective').length ?? 0
  const wellnessPhase = phases?.filter(p => p.phase_type === 'wellness').length ?? 0

  const avgShowUp = recentMetrics && recentMetrics.length > 0
    ? recentMetrics.reduce((sum, m) => sum + (m.show_up_pct ?? 0), 0) / recentMetrics.length
    : 0

  const totalMarketingSpend = marketingExpenses?.reduce((sum, m) => sum + (m.total ?? 0), 0) ?? 0
  const totalLeads = marketingExpenses?.reduce((sum, m) => sum + (m.leads_count ?? 0), 0) ?? 0
  const costPerLead = totalLeads > 0 ? totalMarketingSpend / totalLeads : 0

  return {
    totalPatients: totalPatients ?? 0,
    day1ShowRate: day1Appts.length > 0 ? (day1Showed / day1Appts.length) * 100 : 0,
    day1ToDay2Rate: day1Appts.length > 0 ? (day2Scheduled / day1Appts.length) * 100 : 0,
    day2ToSignupRate: totalSignupOpportunities > 0 ? (signedUp / totalSignupOpportunities) * 100 : 0,
    totalRevenue,
    signedUp,
    initialPhase,
    correctivePhase,
    wellnessPhase,
    avgShowUp,
    costPerLead,
    totalLeads,
    recentMetrics: recentMetrics ?? [],
  }
}

export default async function DashboardPage() {
  const data = await getDashboardData()

  const kpis = [
    {
      title: 'Total Patients',
      value: data.totalPatients.toString(),
      icon: Users,
      description: 'All-time patients',
      iconColor: '#3d6098',
      iconBg: 'rgba(61,96,152,0.1)',
    },
    {
      title: 'Signed Up for Care',
      value: data.signedUp.toString(),
      icon: UserCheck,
      description: `${data.day2ToSignupRate.toFixed(0)}% Day 2 → Sign-up rate`,
      iconColor: '#059669',
      iconBg: 'rgba(5,150,105,0.1)',
    },
    {
      title: 'Total Revenue',
      value: `$${data.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      description: 'PIF care plan value',
      iconColor: '#059669',
      iconBg: 'rgba(5,150,105,0.1)',
    },
    {
      title: 'Avg Show-Up Rate',
      value: `${data.avgShowUp.toFixed(1)}%`,
      icon: Activity,
      description: 'Last 30 days (PME)',
      iconColor: '#7c3aed',
      iconBg: 'rgba(124,58,237,0.1)',
    },
    {
      title: 'Day 1 → Day 2',
      value: `${data.day1ToDay2Rate.toFixed(0)}%`,
      icon: TrendingUp,
      description: 'Scheduling conversion',
      iconColor: '#d97706',
      iconBg: 'rgba(217,119,6,0.1)',
    },
    {
      title: 'Cost Per Lead',
      value: `$${data.costPerLead.toFixed(0)}`,
      icon: Target,
      description: `${data.totalLeads} total leads`,
      iconColor: '#db2777',
      iconBg: 'rgba(219,39,119,0.1)',
    },
  ]

  return (
    <>
      <Header title="Dashboard" description="Vero Health Center — staff overview" />
      <div className="flex-1 p-6 space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {kpis.map((kpi) => (
            <Card key={kpi.title} className="border-0 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium" style={{ color: '#71717a' }}>{kpi.title}</p>
                    <p className="text-2xl font-bold" style={{ color: '#18181b' }}>{kpi.value}</p>
                    <p className="text-xs" style={{ color: '#71717a' }}>{kpi.description}</p>
                  </div>
                  <div className="p-2.5 rounded-lg" style={{ backgroundColor: kpi.iconBg }}>
                    <kpi.icon className="h-5 w-5" style={{ color: kpi.iconColor }} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Active Patients by Phase */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Initial Phase', count: data.initialPhase, color: '#3d6098' },
            { label: 'Corrective Phase', count: data.correctivePhase, color: '#d97706' },
            { label: 'Wellness Phase', count: data.wellnessPhase, color: '#059669' },
          ].map((phase) => (
            <Card key={phase.label} className="border-0 shadow-sm">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="h-10 w-1.5 rounded-full" style={{ backgroundColor: phase.color }} />
                <div>
                  <p className="text-2xl font-bold" style={{ color: '#18181b' }}>{phase.count}</p>
                  <p className="text-sm" style={{ color: '#71717a' }}>{phase.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts */}
        <DashboardCharts recentMetrics={data.recentMetrics} />
      </div>
    </>
  )
}
