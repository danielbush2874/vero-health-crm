import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import { Plus, ChevronRight } from 'lucide-react'
import { format, parseISO } from 'date-fns'

type PatientListItem = {
  id: string
  first_name: string
  last_name: string
  patient_id_number: string | null
  reference_type: string | null
  reference: string | null
  first_contact_date: string | null
  appointments: { day_number: number; showed_up: boolean | null }[]
  care_plan_signups: { signed_up: boolean | null }[]
  care_phases: { phase_type: string }[]
}

async function getPatients(): Promise<PatientListItem[]> {
  const supabase = await createClient()

  const { data: patients } = await supabase
    .from('patients')
    .select(`
      id, first_name, last_name, patient_id_number,
      reference_type, reference, first_contact_date,
      appointments(day_number, showed_up),
      care_plan_signups(signed_up),
      care_phases(phase_type)
    `)
    .order('first_contact_date', { ascending: false })

  return (patients ?? []) as PatientListItem[]
}

function getPatientStatus(patient: PatientListItem) {
  const phases = patient.care_phases ?? []
  const signup = patient.care_plan_signups?.[0]
  const appts = patient.appointments ?? []

  if (phases.some(p => p.phase_type === 'wellness')) return { label: 'Wellness', color: 'bg-green-100 text-green-800' }
  if (phases.some(p => p.phase_type === 'corrective')) return { label: 'Corrective', color: 'bg-blue-100 text-blue-800' }
  if (phases.some(p => p.phase_type === 'initial')) return { label: 'Initial Phase', color: 'bg-purple-100 text-purple-800' }
  if (signup?.signed_up) return { label: 'Signed Up', color: 'bg-indigo-100 text-indigo-800' }
  if (appts.some(a => a.day_number === 2)) return { label: 'Day 2', color: 'bg-orange-100 text-orange-800' }
  if (appts.some(a => a.day_number === 1)) return { label: 'Day 1', color: 'bg-yellow-100 text-yellow-800' }
  return { label: 'Lead', color: 'bg-gray-100 text-gray-800' }
}

export default async function PatientsPage() {
  const patients = await getPatients()

  return (
    <>
      <Header title="Patients" description={`${patients.length} total patients`} />
      <div className="flex-1 p-6 space-y-4">
        <div className="flex justify-end">
          <Link
            href="/patients/new"
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add New Patient
          </Link>
        </div>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-slate-50">
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Patient</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">ID #</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Reference</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">First Contact</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {patients.map((patient) => {
                    const status = getPatientStatus(patient)
                    return (
                      <tr key={patient.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3">
                          <span className="font-medium text-slate-900">
                            {patient.first_name} {patient.last_name}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-500">
                          {patient.patient_id_number ?? '—'}
                        </td>
                        <td className="px-4 py-3 text-slate-500">
                          <div className="leading-tight">
                            <div>{patient.reference_type ?? '—'}</div>
                            {patient.reference && (
                              <div className="text-xs text-slate-400">{patient.reference}</div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-500">
                          {patient.first_contact_date
                            ? format(parseISO(patient.first_contact_date), 'MMM d, yyyy')
                            : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${status.color}`}>
                            {status.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            href={`/patients/${patient.id}`}
                            className="inline-flex items-center text-blue-600 hover:text-blue-800 text-xs font-medium"
                          >
                            View <ChevronRight className="h-3 w-3 ml-0.5" />
                          </Link>
                        </td>
                      </tr>
                    )
                  })}
                  {patients.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center text-slate-400">
                        No patients yet. Add your first patient to get started.
                      </td>
                    </tr>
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
