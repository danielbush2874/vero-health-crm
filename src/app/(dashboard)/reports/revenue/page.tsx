import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { RevenueCharts } from '@/components/reports/RevenueCharts'

const NICHES = [
  { key: 'neuropathy', label: 'Neuropathy', priceKey: 'neuropathy_pif_price' },
  { key: 'chiropractic', label: 'Chiropractic', priceKey: 'chiropractic_pif_price' },
  { key: 'regenerative_medicine', label: 'Regenerative Medicine', priceKey: 'regen_med_pif_price' },
  { key: 'gut_health', label: 'Gut Health', priceKey: 'gut_health_pif_price' },
  { key: 'weight_loss', label: 'Weight Loss', priceKey: 'weight_loss_pif_price' },
  { key: 'hormones', label: 'Hormones', priceKey: 'hormones_pif_price' },
  { key: 'decompression', label: 'Decompression', priceKey: 'decompression_pif_price' },
  { key: 'knee', label: 'Knee', priceKey: 'knee_pif_price' },
  { key: 'shoulder', label: 'Shoulder', priceKey: 'shoulder_pif_price' },
  { key: 'shockwave', label: 'Shockwave', priceKey: 'shockwave_pif_price' },
] as const

type SignupForRevenue = Record<string, unknown> & {
  sign_up_date: string | null
  pif_price_picked: number | null
  patients: { first_contact_date: string | null } | null
}

export default async function RevenueReportPage() {
  const supabase = await createClient()

  const { data: signupsData } = await supabase
    .from('care_plan_signups')
    .select('*, patients(first_name, last_name, first_contact_date)')
    .eq('signed_up', true)
  const signups = signupsData as SignupForRevenue[] | null

  // Revenue by niche
  const nicheRevenue = NICHES.map(niche => {
    const total = signups?.reduce((sum, s) => {
      if (s[niche.key]) {
        return sum + (Number(s[niche.priceKey]) || 0)
      }
      return sum
    }, 0) ?? 0
    const count = signups?.filter(s => s[niche.key]).length ?? 0
    return { label: niche.label, revenue: total, count }
  }).filter(n => n.count > 0).sort((a, b) => b.revenue - a.revenue)

  // Revenue by month
  const monthlyRevenue: Record<string, number> = {}
  signups?.forEach(s => {
    const date = s.sign_up_date ?? s.patients?.first_contact_date
    if (date) {
      const month = date.slice(0, 7) // YYYY-MM
      monthlyRevenue[month] = (monthlyRevenue[month] ?? 0) + (s.pif_price_picked ?? 0)
    }
  })

  const monthlyData = Object.entries(monthlyRevenue)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, revenue]) => ({
      month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      revenue,
    }))

  const totalRevenue = signups?.reduce((sum, s) => sum + (s.pif_price_picked ?? 0), 0) ?? 0
  const avgRevenue = signups && signups.length > 0 ? totalRevenue / signups.length : 0

  return (
    <>
      <Header title="Revenue Report" description="PIF care plan revenue by niche and time period" />
      <div className="flex-1 p-6 space-y-6">
        <Link href="/reports" className="inline-flex items-center text-sm text-slate-500 hover:text-slate-700 font-medium">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Reports
        </Link>

        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Revenue', value: `$${totalRevenue.toLocaleString()}` },
            { label: 'Patients Signed Up', value: signups?.length.toString() ?? '0' },
            { label: 'Avg Revenue / Patient', value: `$${avgRevenue.toFixed(0)}` },
          ].map(s => (
            <Card key={s.label} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs text-slate-500">{s.label}</p>
                <p className="text-xl font-bold text-slate-900 mt-0.5">{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <RevenueCharts nicheRevenue={nicheRevenue} monthlyData={monthlyData} />

        {/* Niche breakdown table */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Revenue by Niche</CardTitle>
          </CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium text-slate-600">Niche</th>
                  <th className="text-right py-2 font-medium text-slate-600">Patients</th>
                  <th className="text-right py-2 font-medium text-slate-600">Revenue</th>
                  <th className="text-right py-2 font-medium text-slate-600">Avg/Patient</th>
                  <th className="text-right py-2 font-medium text-slate-600">% of Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {nicheRevenue.map(n => (
                  <tr key={n.label}>
                    <td className="py-2.5 font-medium text-slate-900">{n.label}</td>
                    <td className="py-2.5 text-right text-slate-500">{n.count}</td>
                    <td className="py-2.5 text-right font-medium text-slate-900">${n.revenue.toLocaleString()}</td>
                    <td className="py-2.5 text-right text-slate-500">
                      ${n.count > 0 ? (n.revenue / n.count).toFixed(0) : 0}
                    </td>
                    <td className="py-2.5 text-right text-slate-500">
                      {totalRevenue > 0 ? ((n.revenue / totalRevenue) * 100).toFixed(1) : 0}%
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
