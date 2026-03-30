import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { Card, CardContent } from '@/components/ui/card'
import { format, parseISO } from 'date-fns'
import { CheckCircle2, XCircle, Clock } from 'lucide-react'
import type { Appointment } from '@/lib/types/database'

type AppointmentWithPatient = Appointment & { patients: { first_name: string; last_name: string } | null }

export default async function AppointmentsPage() {
  const supabase = await createClient()

  const { data: appointmentsData } = await supabase
    .from('appointments')
    .select(`*, patients(first_name, last_name)`)
    .order('scheduled_date', { ascending: false })
    .limit(100)
  const appointments = appointmentsData as AppointmentWithPatient[] | null

  function ShowedUpIcon({ value }: { value: boolean | null }) {
    if (value === true) return <CheckCircle2 className="h-4 w-4 text-green-500" />
    if (value === false) return <XCircle className="h-4 w-4 text-red-400" />
    return <Clock className="h-4 w-4 text-slate-300" />
  }

  return (
    <>
      <Header title="Appointments" description="Day 1 and Day 2 appointment tracking" />
      <div className="flex-1 p-6">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-slate-50">
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Patient</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Day</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Scheduled</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Actual</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Showed Up</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Amount Paid</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Day 2 Scheduled</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {appointments?.map((appt) => {
                    const patient = appt.patients
                    return (
                      <tr key={appt.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {patient ? `${patient.first_name} ${patient.last_name}` : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            appt.day_number === 1 ? 'bg-blue-50 text-blue-700' : 'bg-orange-50 text-orange-700'
                          }`}>
                            Day {appt.day_number}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-500">
                          {appt.scheduled_date ? format(parseISO(appt.scheduled_date), 'MMM d, yyyy') : '—'}
                        </td>
                        <td className="px-4 py-3 text-slate-500">
                          {appt.actual_date ? format(parseISO(appt.actual_date), 'MMM d, yyyy') : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <ShowedUpIcon value={appt.showed_up} />
                        </td>
                        <td className="px-4 py-3 text-slate-500">
                          {appt.amount_paid != null ? `$${appt.amount_paid}` : '—'}
                        </td>
                        <td className="px-4 py-3">
                          {appt.day_number === 1 ? <ShowedUpIcon value={appt.scheduled_day2} /> : <span className="text-slate-300 text-xs">N/A</span>}
                        </td>
                      </tr>
                    )
                  })}
                  {(!appointments || appointments.length === 0) && (
                    <tr><td colSpan={7} className="px-4 py-12 text-center text-slate-400">No appointments recorded yet.</td></tr>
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
