import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, CheckCircle2, XCircle, Clock, Pencil } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import type { Patient, Appointment, CarePlanSignup, CarePhase, Dropout, Testimonial } from '@/lib/types/database'

type PatientDetail = Patient & {
  appointments: Appointment[]
  care_plan_signups: CarePlanSignup[]
  care_phases: CarePhase[]
  dropouts: Dropout[]
  testimonials: Testimonial[]
}

async function getPatient(id: string): Promise<PatientDetail | null> {
  const supabase = await createClient()

  const { data } = await supabase
    .from('patients')
    .select(`*, appointments(*), care_plan_signups(*), care_phases(*), dropouts(*), testimonials(*)`)
    .eq('id', id)
    .single()

  return data as PatientDetail | null
}

function StatusIcon({ value }: { value: boolean | null }) {
  if (value === true) return <CheckCircle2 className="h-4 w-4 text-green-500" />
  if (value === false) return <XCircle className="h-4 w-4 text-red-400" />
  return <Clock className="h-4 w-4 text-slate-300" />
}

function Field({ label, value }: { label: string; value: string | number | null | undefined | boolean }) {
  if (value === null || value === undefined || value === '') return null
  const display = typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value)
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide" style={{ color: '#71717a' }}>{label}</dt>
      <dd className="mt-0.5 text-sm" style={{ color: '#18181b' }}>{display}</dd>
    </div>
  )
}

const NICHES: (keyof Appointment)[] = ['neuropathy', 'chiropractic', 'regenerative_medicine', 'gut_health',
  'weight_loss', 'hormones', 'decompression', 'knee', 'shoulder', 'shockwave']

function NicheList({ appt }: { appt: Appointment | CarePlanSignup }) {
  const active = NICHES.filter(n => (appt as Record<string, unknown>)[n as string] === true)
  if (active.length === 0) return <span className="text-slate-400 text-sm">None</span>
  return (
    <div className="flex flex-wrap gap-1">
      {active.map(n => (
        <span key={n as string} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium capitalize" style={{ backgroundColor: 'rgba(61,96,152,0.1)', color: '#3d6098' }}>
          {(n as string).replace(/_/g, ' ')}
        </span>
      ))}
    </div>
  )
}

export default async function PatientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const patient = await getPatient(id)

  if (!patient) notFound()

  const day1 = patient.appointments?.find(a => a.day_number === 1) ?? null
  const day2 = patient.appointments?.find(a => a.day_number === 2) ?? null
  const signup = patient.care_plan_signups?.[0] ?? null
  const phases = patient.care_phases ?? []
  const dropouts = patient.dropouts ?? []
  const testimonials = patient.testimonials?.[0] ?? null

  const initialPhase = phases.find(p => p.phase_type === 'initial') ?? null
  const correctivePhase = phases.find(p => p.phase_type === 'corrective') ?? null
  const wellnessPhase = phases.find(p => p.phase_type === 'wellness') ?? null

  return (
    <>
      <Header
        title={`${patient.first_name} ${patient.last_name}`}
        description={`Patient ID: ${patient.patient_id_number ?? 'Not assigned'}`}
      />
      <div className="flex-1 p-6 space-y-4 max-w-5xl">
        <div className="flex items-center justify-between mb-2">
          <Link href="/patients" className="inline-flex items-center text-sm font-medium transition-colors" style={{ color: '#71717a' }}>
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Patients
          </Link>
          <Link
            href={`/patients/${patient.id}/edit`}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
            style={{ backgroundColor: '#f4f4f5', border: '1px solid #e4e4e7', color: '#18181b' }}
          >
            <Pencil className="h-4 w-4" />
            Edit Patient
          </Link>
        </div>

        {/* Patient Info */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Patient Information</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Field label="First Contact" value={patient.first_contact_date ? format(parseISO(patient.first_contact_date), 'MMM d, yyyy') : null} />
              <Field label="Reference Type" value={patient.reference_type} />
              <Field label="Reference" value={patient.reference} />
              <Field label="Reason" value={patient.reason} />
              <Field label="Booked How" value={patient.booked_how} />
              <Field label="Individual Stopped" value={patient.individual_stopped_for_appointment} />
            </dl>
          </CardContent>
        </Card>

        {/* Patient Journey Timeline */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* Day 1 */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Day 1 Appointment</CardTitle>
                <StatusIcon value={day1?.showed_up ?? null} />
              </div>
            </CardHeader>
            <CardContent>
              {day1 ? (
                <dl className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Scheduled" value={day1.scheduled_date ? format(parseISO(day1.scheduled_date), 'MMM d, yyyy') : null} />
                    <Field label="Actual Date" value={day1.actual_date ? format(parseISO(day1.actual_date), 'MMM d, yyyy') : null} />
                    <Field label="Showed Up" value={day1.showed_up} />
                    <Field label="Amount Paid" value={day1.amount_paid != null ? `$${day1.amount_paid}` : null} />
                    <Field label="Length (min)" value={day1.appointment_length_min} />
                    <Field label="Close" value={day1.day1_close} />
                  </div>
                  <div>
                    <dt className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-1">Niches Discussed</dt>
                    <NicheList appt={day1} />
                  </div>
                  <Field label="Scheduled Day 2" value={day1.scheduled_day2} />
                </dl>
              ) : (
                <p className="text-sm text-slate-400">No Day 1 appointment recorded</p>
              )}
            </CardContent>
          </Card>

          {/* Day 2 */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Day 2 Appointment</CardTitle>
                <StatusIcon value={day2?.showed_up ?? null} />
              </div>
            </CardHeader>
            <CardContent>
              {day2 ? (
                <dl className="grid grid-cols-2 gap-3">
                  <Field label="Scheduled" value={day2.scheduled_date ? format(parseISO(day2.scheduled_date), 'MMM d, yyyy') : null} />
                  <Field label="Actual Date" value={day2.actual_date ? format(parseISO(day2.actual_date), 'MMM d, yyyy') : null} />
                  <Field label="Showed Up" value={day2.showed_up} />
                  <Field label="Amount Paid" value={day2.amount_paid != null ? `$${day2.amount_paid}` : null} />
                  <Field label="Who Took X-Rays" value={day2.who_took_xrays} />
                </dl>
              ) : (
                <p className="text-sm text-slate-400">
                  {day1?.scheduled_day2 === false ? 'Patient did not schedule Day 2' : 'No Day 2 recorded yet'}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Care Plan Sign-Up */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Care Plan Sign-Up</CardTitle>
                <StatusIcon value={signup?.signed_up ?? null} />
              </div>
            </CardHeader>
            <CardContent>
              {signup ? (
                <dl className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Signed Up" value={signup.signed_up} />
                    <Field label="Sign-Up Date" value={signup.sign_up_date ? format(parseISO(signup.sign_up_date), 'MMM d, yyyy') : null} />
                    <Field label="Payment Option" value={signup.payment_option} />
                    <Field label="PIF Price Picked" value={signup.pif_price_picked != null ? `$${Number(signup.pif_price_picked).toLocaleString()}` : null} />
                  </div>
                  {!signup.signed_up && signup.reason_not_signing_up && (
                    <Field label="Reason Not Signing Up" value={signup.reason_not_signing_up} />
                  )}
                  <div>
                    <dt className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-1">Care Niches</dt>
                    <NicheList appt={signup} />
                  </div>
                </dl>
              ) : (
                <p className="text-sm text-slate-400">No sign-up data recorded</p>
              )}
            </CardContent>
          </Card>

          {/* Care Phases */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Care Phases</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {([
                { label: 'Initial Phase', phase: initialPhase, color: 'bg-blue-500' },
                { label: 'Corrective Phase', phase: correctivePhase, color: 'bg-orange-500' },
                { label: 'Wellness Phase', phase: wellnessPhase, color: 'bg-green-500' },
              ] as const).map(({ label, phase, color }) => (
                <div key={label} className="flex items-start gap-3">
                  <div className={`${color} w-1 rounded-full shrink-0 mt-0.5`} style={{ minHeight: 40 }} />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-700 mb-1">{label}</p>
                    {phase ? (
                      <dl className="grid grid-cols-2 gap-2">
                        <Field label="Completed" value={phase.completion_date ? format(parseISO(phase.completion_date), 'MMM d, yyyy') : 'In progress'} />
                        <Field label="Frequency" value={phase.frequency} />
                        <Field label="Payment" value={phase.payment_option} />
                        <Field label="PIF Price" value={phase.pif_price != null ? `$${Number(phase.pif_price).toLocaleString()}` : null} />
                        <Field label="Signed Up Next" value={phase.signed_up_next} />
                      </dl>
                    ) : (
                      <p className="text-xs" style={{ color: '#71717a' }}>Not started</p>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Dropouts & Testimonials */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dropouts.length > 0 && (
            <Card className="border-0 shadow-sm border-l-4 border-l-red-400">
              <CardHeader className="pb-3">
                <CardTitle className="text-base" style={{ color: '#f87171' }}>Dropout Record</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {dropouts.map(d => (
                  <dl key={d.id} className="grid grid-cols-2 gap-2 text-sm">
                    <Field label="Date" value={d.dropout_date ? format(parseISO(d.dropout_date), 'MMM d, yyyy') : null} />
                    <Field label="Phase" value={d.phase_of_care} />
                    <Field label="Visits Completed" value={d.visits_completed} />
                    <Field label="Amount Done" value={d.amount_done != null ? `$${Number(d.amount_done).toLocaleString()}` : null} />
                    <div className="col-span-2">
                      <Field label="Reason" value={d.reason} />
                    </div>
                  </dl>
                ))}
              </CardContent>
            </Card>
          )}

          {testimonials && (
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Testimonials</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-2 gap-3">
                  <Field label="Google Review Date" value={testimonials.google_review_date ? format(parseISO(testimonials.google_review_date), 'MMM d, yyyy') : null} />
                  <Field label="Assigned To" value={testimonials.google_review_assignment} />
                  <Field label="Video Testimonial" value={testimonials.video_testimonial_date ? format(parseISO(testimonials.video_testimonial_date), 'MMM d, yyyy') : null} />
                  <Field label="Written Testimonial" value={testimonials.written_testimonial_date ? format(parseISO(testimonials.written_testimonial_date), 'MMM d, yyyy') : null} />
                </dl>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  )
}
