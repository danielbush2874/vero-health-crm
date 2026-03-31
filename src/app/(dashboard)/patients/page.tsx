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

  if (phases.some(p => p.phase_type === 'wellness')) return { label: 'Wellness', bg: 'rgba(5,150,105,0.1)', color: '#059669' }
  if (phases.some(p => p.phase_type === 'corrective')) return { label: 'Corrective', bg: 'rgba(61,96,152,0.1)', color: '#3d6098' }
  if (phases.some(p => p.phase_type === 'initial')) return { label: 'Initial Phase', bg: 'rgba(124,58,237,0.1)', color: '#7c3aed' }
  if (signup?.signed_up) return { label: 'Signed Up', bg: 'rgba(61,96,152,0.1)', color: '#3d6098' }
  if (appts.some(a => a.day_number === 2)) return { label: 'Day 2', bg: 'rgba(217,119,6,0.1)', color: '#d97706' }
  if (appts.some(a => a.day_number === 1)) return { label: 'Day 1', bg: 'rgba(217,119,6,0.1)', color: '#d97706' }
  return { label: 'Lead', bg: '#f4f4f5', color: '#71717a' }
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
            style={{ backgroundColor: '#3d6098' }}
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
                  <tr style={{ borderBottom: '1px solid #e4e4e7', backgroundColor: '#f4f4f5' }}>
                    <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide" style={{ color: '#71717a' }}>Patient</th>
                    <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide" style={{ color: '#71717a' }}>ID #</th>
                    <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide" style={{ color: '#71717a' }}>Reference</th>
                    <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide" style={{ color: '#71717a' }}>First Contact</th>
                    <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide" style={{ color: '#71717a' }}>Status</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map((patient) => {
                    const status = getPatientStatus(patient)
                    return (
                      <tr key={patient.id} className="transition-colors" style={{ borderBottom: '1px solid #f4f4f5' }}>
                        <td className="px-4 py-3">
                          <span className="font-medium" style={{ color: '#18181b' }}>
                            {patient.first_name} {patient.last_name}
                          </span>
                        </td>
                        <td className="px-4 py-3" style={{ color: '#71717a' }}>
                          {patient.patient_id_number ?? '—'}
                        </td>
                        <td className="px-4 py-3" style={{ color: '#71717a' }}>
                          <div className="leading-tight">
                            <div>{patient.reference_type ?? '—'}</div>
                            {patient.reference && (
                              <div className="text-xs" style={{ color: '#71717a' }}>{patient.reference}</div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3" style={{ color: '#71717a' }}>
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
                              style={{ color: '#3d6098' }}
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
                      <td colSpan={6} className="px-4 py-12 text-center" style={{ color: '#71717a' }}>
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
