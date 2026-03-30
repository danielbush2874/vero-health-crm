import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { MarketingROIChart } from '@/components/reports/MarketingROIChart'

export default async function MarketingReportPage() {
  const supabase = await createClient()

  const [{ data: expensesData }, { data: signupsData }] = await Promise.all([
    supabase.from('marketing_expenses').select('*'),
    supabase.from('care_plan_signups').select('signed_up, sign_up_date'),
  ])
  const expenses = expensesData as { reference_type: string | null; total: number | null; leads_count: number | null }[] | null
  const signups = signupsData as { signed_up: boolean | null; sign_up_date: string | null }[] | null

  // By channel (reference_type)
  const byChannel: Record<string, { spend: number; leads: number; label: string }> = {}
  expenses?.forEach(e => {
    const key = e.reference_type ?? 'Other'
    if (!byChannel[key]) byChannel[key] = { spend: 0, leads: 0, label: key }
    byChannel[key].spend += e.total ?? 0
    byChannel[key].leads += e.leads_count ?? 0
  })

  const totalLeads = Object.values(byChannel).reduce((sum, c) => sum + c.leads, 0)
  const totalSpend = Object.values(byChannel).reduce((sum, c) => sum + c.spend, 0)
  const totalSignups = signups?.filter(s => s.signed_up).length ?? 0
  const costPerSignup = totalSignups > 0 ? totalSpend / totalSignups : 0
  const costPerLead = totalLeads > 0 ? totalSpend / totalLeads : 0
  const leadToSignupRate = totalLeads > 0 ? (totalSignups / totalLeads) * 100 : 0

  const channelData = Object.values(byChannel).sort((a, b) => b.spend - a.spend).map(c => ({
    ...c,
    costPerLead: c.leads > 0 ? c.spend / c.leads : 0,
  }))

  return (
    <>
      <Header title="Marketing ROI Report" description="Cost per lead and sign-up by channel" />
      <div className="flex-1 p-6 space-y-6">
        <Link href="/reports" className="inline-flex items-center text-sm text-slate-500 hover:text-slate-700 font-medium">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Reports
        </Link>

        <div className="grid grid-cols-4 gap-4">
          {[
            { label: 'Total Marketing Spend', value: `$${totalSpend.toLocaleString()}` },
            { label: 'Total Leads', value: totalLeads.toString() },
            { label: 'Cost Per Lead', value: `$${costPerLead.toFixed(0)}` },
            { label: 'Cost Per Sign-Up', value: `$${costPerSignup.toFixed(0)}` },
          ].map(s => (
            <Card key={s.label} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs text-slate-500">{s.label}</p>
                <p className="text-xl font-bold text-slate-900 mt-0.5">{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <MarketingROIChart data={channelData} />

        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">ROI by Channel</CardTitle>
          </CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium text-slate-600">Channel</th>
                  <th className="text-right py-2 font-medium text-slate-600">Total Spend</th>
                  <th className="text-right py-2 font-medium text-slate-600">Leads</th>
                  <th className="text-right py-2 font-medium text-slate-600">Cost / Lead</th>
                  <th className="text-right py-2 font-medium text-slate-600">% of Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {channelData.map(c => (
                  <tr key={c.label}>
                    <td className="py-2.5 font-medium text-slate-900">{c.label}</td>
                    <td className="py-2.5 text-right text-slate-500">${c.spend.toLocaleString()}</td>
                    <td className="py-2.5 text-right text-slate-500">{c.leads}</td>
                    <td className="py-2.5 text-right font-medium">${c.costPerLead.toFixed(0)}</td>
                    <td className="py-2.5 text-right text-slate-500">
                      {totalSpend > 0 ? ((c.spend / totalSpend) * 100).toFixed(1) : 0}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
