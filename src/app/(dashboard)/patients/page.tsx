import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import { Plus, ChevronRight, Pencil, Trash2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { DeletePatientButton } from '@/components/patients/DeletePatientButton'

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

  if (phases.some(p => p.phase_type === 'wellness')) return { label: 'Wellness', bg: 'rgba(80,227,194,0.15)', color: '#50e3c2' }
  if (phases.some(p => p.phase_type === 'corrective')) return { label: 'Corrective', bg: 'rgba(0,112,243,0.15)', color: '#0070f3' }
  if (phases.some(p => p.phase_type === 'initial')) return { label: 'Initial Phase', bg: 'rgba(167,139,250,0.15)', color: '#a78bfa' }
  if (signup?.signed_up) return { label: 'Signed Up', bg: 'rgba(99,102,241,0.15)', color: '#818cf8' }
  if (appts.some(a => a.day_number === 2)) return { label: 'Day 2', bg: 'rgba(245,158,11,0.15)', color: '#f59e0b' }
  if (appts.some(a => a.day_number === 1)) return { label: 'Day 1', bg: 'rgba(234,179,8,0.15)', color: '#eab308' }
  return { label: 'Lead', bg: 'rgba(136,136,136,0.15)', color: '#888888' }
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
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white transition-colors"
            style={{ backgroundColor: '#0070f3' }}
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
                  <tr style={{ borderBottom: '1px solid #333333' }}>
                    <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide" style={{ color: '#888888' }}>Patient</th>
                    <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide" style={{ color: '#888888' }}>ID #</th>
                    <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide" style={{ color: '#888888' }}>Reference</th>
                    <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide" style={{ color: '#888888' }}>First Contact</th>
                    <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide" style={{ color: '#888888' }}>Status</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map((patient) => {
                    const status = getPatientStatus(patient)
                    return (
                      <tr key={patient.id} className="transition-colors" style={{ borderBottom: '1px solid #1a1a1a' }}>
                        <td className="px-4 py-3">
                          <span className="font-medium text-white">
                            {patient.first_name} {patient.last_name}
                          </span>
                        </td>
                        <td className="px-4 py-3" style={{ color: '#888888' }}>
                          {patient.patient_id_number ?? '—'}
                        </td>
                        <td className="px-4 py-3" style={{ color: '#888888' }}>
                          <div className="leading-tight">
                            <div>{patient.reference_type ?? '—'}</div>
                            {patient.reference && (
                              <div className="text-xs" style={{ color: '#555555' }}>{patient.reference}</div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3" style={{ color: '#888888' }}>
                          {patient.first_contact_date
                            ? format(parseISO(patient.first_contact_date), 'MMM d, yyyy')
                            : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                            style={{ backgroundColor: status.bg, color: status.color }}
                          >
                            {status.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              href={`/patients/${patient.id}/edit`}
                              className="inline-flex items-center gap-1 text-xs font-medium transition-colors"
                              style={{ color: '#888888' }}
                            >
                              <Pencil className="h-3 w-3" />
                              Edit
                            </Link>
                            <Link
                              href={`/patients/${patient.id}`}
                              className="inline-flex items-center text-xs font-medium"
                              style={{ color: '#0070f3' }}
                            >
                              View <ChevronRight className="h-3 w-3 ml-0.5" />
                            </Link>
                            <DeletePatientButton patientId={patient.id} patientName={`${patient.first_name} ${patient.last_name}`} />
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                  {patients.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center" style={{ color: '#888888' }}>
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
