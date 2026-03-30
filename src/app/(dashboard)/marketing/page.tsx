import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { MarketingForm } from '@/components/forms/MarketingForm'
import { format, parseISO } from 'date-fns'
import type { MarketingExpense } from '@/lib/types/database'

export default async function MarketingPage() {
  const supabase = await createClient()

  const { data: expensesData } = await supabase
    .from('marketing_expenses')
    .select('*')
    .order('date', { ascending: false })
    .limit(50)
  const expenses = expensesData as MarketingExpense[] | null

  const totalSpend = expenses?.reduce((sum, e) => sum + (e.total ?? 0), 0) ?? 0
  const totalLeads = expenses?.reduce((sum, e) => sum + (e.leads_count ?? 0), 0) ?? 0
  const costPerLead = totalLeads > 0 ? totalSpend / totalLeads : 0

  // Group by reference type for ROI summary
  const byType: Record<string, { spend: number; leads: number }> = {}
  expenses?.forEach(e => {
    const type = e.reference_type ?? 'Other'
    if (!byType[type]) byType[type] = { spend: 0, leads: 0 }
    byType[type].spend += e.total ?? 0
    byType[type].leads += e.leads_count ?? 0
  })

  return (
    <>
      <Header title="Marketing Expenses" description="Campaign tracking and ROI analysis" />
      <div className="flex-1 p-6 space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Marketing Spend', value: `$${totalSpend.toLocaleString()}` },
            { label: 'Total Leads Generated', value: totalLeads.toString() },
            { label: 'Cost Per Lead', value: `$${costPerLead.toFixed(0)}` },
          ].map(s => (
            <Card key={s.label} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs text-slate-500">{s.label}</p>
                <p className="text-xl font-bold text-slate-900 mt-0.5">{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* ROI by Channel */}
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
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {Object.entries(byType).sort((a, b) => b[1].spend - a[1].spend).map(([type, data]) => (
                  <tr key={type}>
                    <td className="py-2.5 font-medium text-slate-900">{type}</td>
                    <td className="py-2.5 text-right text-slate-500">${data.spend.toLocaleString()}</td>
                    <td className="py-2.5 text-right text-slate-500">{data.leads}</td>
                    <td className="py-2.5 text-right font-medium">
                      {data.leads > 0 ? `$${(data.spend / data.leads).toFixed(0)}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <MarketingForm />
          </div>

          <div className="lg:col-span-2">
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">All Marketing Expenses</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-slate-50">
                        <th className="text-left px-4 py-2.5 font-medium text-slate-600 text-xs">Date</th>
                        <th className="text-left px-4 py-2.5 font-medium text-slate-600 text-xs">Type</th>
                        <th className="text-left px-4 py-2.5 font-medium text-slate-600 text-xs">Reference</th>
                        <th className="text-right px-4 py-2.5 font-medium text-slate-600 text-xs">Marketing $</th>
                        <th className="text-right px-4 py-2.5 font-medium text-slate-600 text-xs">Hours $</th>
                        <th className="text-right px-4 py-2.5 font-medium text-slate-600 text-xs">Total</th>
                        <th className="text-right px-4 py-2.5 font-medium text-slate-600 text-xs">Leads</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {expenses?.map(e => (
                        <tr key={e.id} className="hover:bg-slate-50">
                          <td className="px-4 py-2.5 text-slate-700">{format(parseISO(e.date), 'MMM d, yyyy')}</td>
                          <td className="px-4 py-2.5 text-slate-500">{e.reference_type ?? '—'}</td>
                          <td className="px-4 py-2.5 text-slate-500 text-xs">{e.reference ?? '—'}</td>
                          <td className="px-4 py-2.5 text-right text-slate-500">{e.marketing_amount != null ? `$${Number(e.marketing_amount).toLocaleString()}` : '—'}</td>
                          <td className="px-4 py-2.5 text-right text-slate-500">{e.hours_amount != null ? `$${Number(e.hours_amount).toLocaleString()}` : '—'}</td>
                          <td className="px-4 py-2.5 text-right font-medium text-slate-900">{e.total != null ? `$${Number(e.total).toLocaleString()}` : '—'}</td>
                          <td className="px-4 py-2.5 text-right text-slate-500">{e.leads_count ?? 0}</td>
                        </tr>
                      ))}
                      {(!expenses || expenses.length === 0) && (
                        <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No marketing expenses recorded yet.</td></tr>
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
