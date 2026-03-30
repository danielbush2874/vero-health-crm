import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import { format, parseISO } from 'date-fns'
import { CheckCircle2, XCircle } from 'lucide-react'
import type { CarePlanSignup } from '@/lib/types/database'

type SignupWithPatient = CarePlanSignup & { patients: { id: string; first_name: string; last_name: string } | null }

export default async function CarePlansPage() {
  const supabase = await createClient()

  const { data: signupsData } = await supabase
    .from('care_plan_signups')
    .select(`*, patients(id, first_name, last_name)`)
    .order('sign_up_date', { ascending: false })
  const signups = signupsData as SignupWithPatient[] | null

  const NICHES = ['neuropathy', 'chiropractic', 'regenerative_medicine', 'gut_health', 'weight_loss', 'hormones', 'decompression', 'knee', 'shoulder', 'shockwave'] as const

  return (
    <>
      <Header title="Care Plans" description="Sign-up tracking and revenue by patient" />
      <div className="flex-1 p-6 space-y-4">
        {/* Summary row */}
        <div className="grid grid-cols-3 gap-4">
          {(() => {
            const signed = signups?.filter(s => s.signed_up).length ?? 0
            const total = signups?.length ?? 0
            const revenue = signups?.filter(s => s.signed_up).reduce((sum, s) => sum + (s.pif_price_picked ?? 0), 0) ?? 0
            return [
              { label: 'Total Sign-Ups', value: `${signed} / ${total}` },
              { label: 'Conversion Rate', value: total > 0 ? `${((signed / total) * 100).toFixed(0)}%` : '—' },
              { label: 'Total Revenue', value: `$${revenue.toLocaleString()}` },
            ].map(s => (
              <Card key={s.label} className="border-0 shadow-sm">
                <CardContent className="p-4">
                  <p className="text-xs text-slate-500">{s.label}</p>
                  <p className="text-xl font-bold text-slate-900 mt-0.5">{s.value}</p>
                </CardContent>
              </Card>
            ))
          })()}
        </div>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-slate-50">
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Patient</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Signed Up</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Sign-Up Date</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Payment</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">PIF Price</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Niches</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Reason (if not)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {signups?.map((s) => {
                    const patient = s.patients
                    const activeNiches = NICHES.filter(n => s[n])
                    return (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          {patient ? (
                            <Link href={`/patients/${patient.id}`} className="font-medium text-blue-600 hover:underline">
                              {patient.first_name} {patient.last_name}
                            </Link>
                          ) : '—'}
                        </td>
                        <td className="px-4 py-3">
                          {s.signed_up
                            ? <CheckCircle2 className="h-4 w-4 text-green-500" />
                            : <XCircle className="h-4 w-4 text-red-400" />}
                        </td>
                        <td className="px-4 py-3 text-slate-500">
                          {s.sign_up_date ? format(parseISO(s.sign_up_date), 'MMM d, yyyy') : '—'}
                        </td>
                        <td className="px-4 py-3 text-slate-500">{s.payment_option ?? '—'}</td>
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {s.pif_price_picked != null ? `$${Number(s.pif_price_picked).toLocaleString()}` : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {activeNiches.map(n => (
                              <span key={n} className="inline-flex px-1.5 py-0.5 rounded text-xs bg-blue-50 text-blue-700 capitalize">
                                {n.replace(/_/g, ' ')}
                              </span>
                            ))}
                            {activeNiches.length === 0 && <span className="text-slate-400 text-xs">—</span>}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-400 text-xs">
                          {!s.signed_up ? (s.reason_not_signing_up ?? '—') : ''}
                        </td>
                      </tr>
                    )
                  })}
                  {(!signups || signups.length === 0) && (
                    <tr><td colSpan={7} className="px-4 py-12 text-center text-slate-400">No care plan data recorded yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
