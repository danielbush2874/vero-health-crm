'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Patient } from '@/lib/types/database'

const REFERENCE_TYPES = ['Patient Referral', 'Google Ad', 'Facebook Ad', 'Walk-In', 'Health Talk', 'Other']
const BOOKED_HOW = ['Phone', 'Online', 'Walk-In', 'Health Talk']

interface Props {
  patient: Patient
}

export function EditPatientForm({ patient }: Props) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({
    first_name: patient.first_name,
    last_name: patient.last_name,
    patient_id_number: patient.patient_id_number ?? '',
    reference_type: patient.reference_type ?? '',
    reference: patient.reference ?? '',
    reason: patient.reason ?? '',
    individual_stopped_for_appointment: patient.individual_stopped_for_appointment ?? '',
    booked_how: patient.booked_how ?? '',
    first_contact_date: patient.first_contact_date ?? '',
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error: updateErr } = await supabase
      .from('patients')
      .update({
        first_name: form.first_name,
        last_name: form.last_name,
        patient_id_number: form.patient_id_number || null,
        reference_type: form.reference_type || null,
        reference: form.reference || null,
        reason: form.reason || null,
        individual_stopped_for_appointment: form.individual_stopped_for_appointment || null,
        booked_how: form.booked_how || null,
        first_contact_date: form.first_contact_date || null,
      })
      .eq('id', patient.id)

    if (updateErr) {
      setError(updateErr.message)
      setLoading(false)
      return
    }

    router.push(`/patients/${patient.id}`)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base text-white">Patient Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="first_name" className="text-white">First Name *</Label>
              <Input
                id="first_name"
                value={form.first_name}
                onChange={e => setForm(f => ({ ...f, first_name: e.target.value }))}
                required
                className="text-white"
                style={{ backgroundColor: '#1a1a1a', borderColor: '#333333' }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="last_name" className="text-white">Last Name *</Label>
              <Input
                id="last_name"
                value={form.last_name}
                onChange={e => setForm(f => ({ ...f, last_name: e.target.value }))}
                required
                className="text-white"
                style={{ backgroundColor: '#1a1a1a', borderColor: '#333333' }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="patient_id" className="text-white">Patient ID #</Label>
              <Input
                id="patient_id"
                placeholder="PT-XXX"
                value={form.patient_id_number}
                onChange={e => setForm(f => ({ ...f, patient_id_number: e.target.value }))}
                className="text-white"
                style={{ backgroundColor: '#1a1a1a', borderColor: '#333333' }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="first_contact_date" className="text-white">First Contact Date</Label>
              <Input
                id="first_contact_date"
                type="date"
                value={form.first_contact_date}
                onChange={e => setForm(f => ({ ...f, first_contact_date: e.target.value }))}
                className="text-white"
                style={{ backgroundColor: '#1a1a1a', borderColor: '#333333' }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="reference_type" className="text-white">Reference Type</Label>
              <select
                id="reference_type"
                className="flex h-9 w-full rounded-md px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 text-white"
                style={{ backgroundColor: '#1a1a1a', border: '1px solid #333333' }}
                value={form.reference_type}
                onChange={e => setForm(f => ({ ...f, reference_type: e.target.value }))}
              >
                <option value="">Select...</option>
                {REFERENCE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reference" className="text-white">Reference (Name/Source)</Label>
              <Input
                id="reference"
                value={form.reference}
                onChange={e => setForm(f => ({ ...f, reference: e.target.value }))}
                className="text-white"
                style={{ backgroundColor: '#1a1a1a', borderColor: '#333333' }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="booked_how" className="text-white">Booked How</Label>
              <select
                id="booked_how"
                className="flex h-9 w-full rounded-md px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 text-white"
                style={{ backgroundColor: '#1a1a1a', border: '1px solid #333333' }}
                value={form.booked_how}
                onChange={e => setForm(f => ({ ...f, booked_how: e.target.value }))}
              >
                <option value="">Select...</option>
                {BOOKED_HOW.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="individual_stopped" className="text-white">Individual Stopped for Appointment</Label>
              <Input
                id="individual_stopped"
                value={form.individual_stopped_for_appointment}
                onChange={e => setForm(f => ({ ...f, individual_stopped_for_appointment: e.target.value }))}
                className="text-white"
                style={{ backgroundColor: '#1a1a1a', borderColor: '#333333' }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reason" className="text-white">Reason / Chief Complaint</Label>
            <Input
              id="reason"
              value={form.reason}
              onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
              className="text-white"
              style={{ backgroundColor: '#1a1a1a', borderColor: '#333333' }}
            />
          </div>
        </CardContent>
      </Card>

      {error && (
        <p className="text-sm px-3 py-2 rounded-md" style={{ color: '#ff4444', backgroundColor: 'rgba(220,0,0,0.1)', border: '1px solid rgba(220,0,0,0.2)' }}>
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <Button
          type="submit"
          className="font-medium"
          style={{ backgroundColor: '#0070f3', color: '#ffffff' }}
          disabled={loading}
        >
          {loading ? 'Saving...' : 'Save Changes'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(`/patients/${patient.id}`)}
          style={{ borderColor: '#333333', color: '#888888', backgroundColor: 'transparent' }}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}
