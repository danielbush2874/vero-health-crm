'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'

const NICHES = [
  { key: 'neuropathy', label: 'Neuropathy' },
  { key: 'chiropractic', label: 'Chiropractic' },
  { key: 'regenerative_medicine', label: 'Regenerative Medicine' },
  { key: 'gut_health', label: 'Gut Health' },
  { key: 'weight_loss', label: 'Weight Loss' },
  { key: 'hormones', label: 'Hormones' },
  { key: 'decompression', label: 'Decompression' },
  { key: 'knee', label: 'Knee' },
  { key: 'shoulder', label: 'Shoulder' },
  { key: 'shockwave', label: 'Shockwave' },
  { key: 'not_applicable', label: 'Not Applicable (Niche Consult)' },
]

const REFERENCE_TYPES = ['Patient Referral', 'Google Ad', 'Facebook Ad', 'Walk-In', 'Health Talk', 'Other']
const BOOKED_HOW = ['Phone', 'Online', 'Walk-In', 'Health Talk']

export function NewPatientForm() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [patient, setPatient] = useState({
    first_name: '',
    last_name: '',
    patient_id_number: '',
    reference_type: '',
    reference: '',
    reason: '',
    individual_stopped_for_appointment: '',
    booked_how: '',
    first_contact_date: '',
  })

  const [day1, setDay1] = useState({
    scheduled_date: '',
    amount_paid: '',
    appointment_type: 'New Patient',
    showed_up: '',
    actual_date: '',
    appointment_length_min: '',
    day1_close: '',
    scheduled_day2: '',
    tm_day1_touch_point: '',
  })

  const [selectedNiches, setSelectedNiches] = useState<Record<string, boolean>>({})

  function toggleNiche(key: string) {
    setSelectedNiches(prev => ({ ...prev, [key]: !prev[key] }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // Insert patient
    const { data: newPatient, error: patientErr } = await supabase
      .from('patients')
      .insert({
        first_name: patient.first_name,
        last_name: patient.last_name,
        patient_id_number: patient.patient_id_number || null,
        reference_type: patient.reference_type || null,
        reference: patient.reference || null,
        reason: patient.reason || null,
        individual_stopped_for_appointment: patient.individual_stopped_for_appointment || null,
        booked_how: patient.booked_how || null,
        first_contact_date: patient.first_contact_date || null,
        skip_day_1: false,
      })
      .select()
      .single()

    if (patientErr || !newPatient) {
      setError(patientErr?.message ?? 'Failed to create patient')
      setLoading(false)
      return
    }

    // Insert Day 1 appointment if dates provided
    if (day1.scheduled_date) {
      const { error: apptErr } = await supabase
        .from('appointments')
        .insert({
          patient_id: newPatient.id,
          day_number: 1,
          scheduled_date: day1.scheduled_date || null,
          actual_date: day1.actual_date || null,
          showed_up: day1.showed_up === 'true' ? true : day1.showed_up === 'false' ? false : null,
          appointment_length_min: day1.appointment_length_min ? parseInt(day1.appointment_length_min) : null,
          amount_paid: day1.amount_paid ? parseFloat(day1.amount_paid) : null,
          appointment_type: day1.appointment_type || null,
          day1_close: day1.day1_close === 'true' ? true : day1.day1_close === 'false' ? false : null,
          scheduled_day2: day1.scheduled_day2 === 'true' ? true : day1.scheduled_day2 === 'false' ? false : null,
          tm_day1_touch_point: day1.tm_day1_touch_point || null,
          ...Object.fromEntries(NICHES.map(n => [n.key, selectedNiches[n.key] ?? false])),
        })

      if (apptErr) {
        setError(apptErr.message)
        setLoading(false)
        return
      }
    }

    router.push(`/patients/${newPatient.id}`)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Patient Info */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Patient Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="first_name">First Name *</Label>
              <Input id="first_name" value={patient.first_name} onChange={e => setPatient(p => ({ ...p, first_name: e.target.value }))} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="last_name">Last Name *</Label>
              <Input id="last_name" value={patient.last_name} onChange={e => setPatient(p => ({ ...p, last_name: e.target.value }))} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="patient_id">Patient ID #</Label>
              <Input id="patient_id" placeholder="PT-XXX" value={patient.patient_id_number} onChange={e => setPatient(p => ({ ...p, patient_id_number: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="first_contact_date">First Contact Date</Label>
              <Input id="first_contact_date" type="date" value={patient.first_contact_date} onChange={e => setPatient(p => ({ ...p, first_contact_date: e.target.value }))} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="reference_type">Reference Type</Label>
              <select
                id="reference_type"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                value={patient.reference_type}
                onChange={e => setPatient(p => ({ ...p, reference_type: e.target.value }))}
              >
                <option value="">Select...</option>
                {REFERENCE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reference">Reference (Name/Source)</Label>
              <Input id="reference" value={patient.reference} onChange={e => setPatient(p => ({ ...p, reference: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="booked_how">Booked How</Label>
              <select
                id="booked_how"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                value={patient.booked_how}
                onChange={e => setPatient(p => ({ ...p, booked_how: e.target.value }))}
              >
                <option value="">Select...</option>
                {BOOKED_HOW.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="individual_stopped">Individual Stopped for Appointment</Label>
              <Input id="individual_stopped" value={patient.individual_stopped_for_appointment} onChange={e => setPatient(p => ({ ...p, individual_stopped_for_appointment: e.target.value }))} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reason">Reason / Chief Complaint</Label>
            <Input id="reason" value={patient.reason} onChange={e => setPatient(p => ({ ...p, reason: e.target.value }))} />
          </div>
        </CardContent>
      </Card>

      {/* Day 1 */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Day 1 Appointment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="scheduled_date">Scheduled Date</Label>
              <Input id="scheduled_date" type="date" value={day1.scheduled_date} onChange={e => setDay1(d => ({ ...d, scheduled_date: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="amount_paid">Amount Paid to Schedule ($)</Label>
              <Input id="amount_paid" type="number" step="0.01" value={day1.amount_paid} onChange={e => setDay1(d => ({ ...d, amount_paid: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Did They Show Up?</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                value={day1.showed_up}
                onChange={e => setDay1(d => ({ ...d, showed_up: e.target.value }))}
              >
                <option value="">Unknown</option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="actual_date">Actual Date of Day 1</Label>
              <Input id="actual_date" type="date" value={day1.actual_date} onChange={e => setDay1(d => ({ ...d, actual_date: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="appt_length">Appointment Length (min)</Label>
              <Input id="appt_length" type="number" value={day1.appointment_length_min} onChange={e => setDay1(d => ({ ...d, appointment_length_min: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Day 1 Close?</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                value={day1.day1_close}
                onChange={e => setDay1(d => ({ ...d, day1_close: e.target.value }))}
              >
                <option value="">Unknown</option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Did They Schedule Day 2?</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                value={day1.scheduled_day2}
                onChange={e => setDay1(d => ({ ...d, scheduled_day2: e.target.value }))}
              >
                <option value="">Unknown</option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tm_touch_point">TM Day 1 Touch Point</Label>
              <Input id="tm_touch_point" value={day1.tm_day1_touch_point} onChange={e => setDay1(d => ({ ...d, tm_day1_touch_point: e.target.value }))} />
            </div>
          </div>

          <div>
            <Label className="mb-2 block">Niches Discussed</Label>
            <div className="grid grid-cols-3 gap-2">
              {NICHES.map(niche => (
                <label key={niche.key} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedNiches[niche.key] ?? false}
                    onChange={() => toggleNiche(niche.key)}
                    className="rounded border-slate-300"
                  />
                  {niche.label}
                </label>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-md">{error}</p>
      )}

      <div className="flex gap-3">
        <Button type="submit" style={{ backgroundColor: '#3d6098', color: '#ffffff' }} disabled={loading}>
          {loading ? 'Saving...' : 'Save Patient'}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
