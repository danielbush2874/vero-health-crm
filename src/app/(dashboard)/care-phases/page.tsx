import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import { format, parseISO } from 'date-fns'
import type { CarePhase } from '@/lib/types/database'

type PhaseWithPatient = CarePhase & { patients: { id: string; first_name: string; last_name: string } | null }

const PHASE_COLORS: Record<string, string> = {
  initial: 'bg-blue-100 text-blue-800',
  corrective: 'bg-orange-100 text-orange-800',
  wellness: 'bg-green-100 text-green-800',
}

export default async function CarePhasesPage() {
  const supabase = await createClient()

  const { data: phasesData } = await supabase
    .from('care_phases')
    .select(`*, patients(id, first_name, last_name)`)
    .order('completion_date', { ascending: false, nullsFirst: true })
  const phases = phasesData as PhaseWithPatient[] | null

  const counts = {
    initial: phases?.filter(p => p.phase_type === 'initial').length ?? 0,
    corrective: phases?.filter(p => p.phase_type === 'corrective').length ?? 0,
    wellness: phases?.filter(p => p.phase_type === 'wellness').length ?? 0,
  }

  return (
    <>
      <Header title="Care Phases" description="Initial, Corrective, and Wellness phase tracking" />
      <div className="flex-1 p-6 space-y-4">
        <div className="grid grid-cols-3 gap-4">
          {Object.entries(counts).map(([phase, count]) => (
            <Card key={phase} className="border-0 shadow-sm">
              <CardContent className="p-4 flex items-center gap-3">
                <span className={`inline-flex px-2 py-1 rounded text-sm font-medium capitalize ${PHASE_COLORS[phase]}`}>{phase}</span>
                <span className="text-2xl font-bold text-slate-900">{count}</span>
                <span className="text-sm text-slate-400">patients</span>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-slate-50">
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Patient</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Phase</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Completion Date</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Frequency</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">PIF Price</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Signed Up Next</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {phases?.map((phase) => {
                    const patient = phase.patients
                    return (
                      <tr key={phase.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          {patient ? (
                            <Link href={`/patients/${patient.id}`} className="font-medium text-blue-600 hover:underline">
                              {patient.first_name} {patient.last_name}
                            </Link>
                          ) : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${PHASE_COLORS[phase.phase_type]}`}>
                            {phase.phase_type}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-500">
                          {phase.completion_date ? format(parseISO(phase.completion_date), 'MMM d, yyyy') : <span className="text-blue-500 font-medium">In Progress</span>}
                        </td>
                        <td className="px-4 py-3 text-slate-500">{phase.frequency ?? '—'}</td>
                        <td className="px-4 py-3 font-medium">
                          {phase.pif_price != null ? `$${Number(phase.pif_price).toLocaleString()}` : '—'}
                        </td>
                        <td className="px-4 py-3 text-slate-500">
                          {phase.signed_up_next === true ? 'Yes' : phase.signed_up_next === false ? 'No' : '—'}
                        </td>
                      </tr>
                    )
                  })}
                  {(!phases || phases.length === 0) && (
                    <tr><td colSpan={6} className="px-4 py-12 text-center text-slate-400">No care phase data recorded yet.</td></tr>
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
