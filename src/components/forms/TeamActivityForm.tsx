'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface StaffMember { id: string; name: string }

const today = new Date().toISOString().split('T')[0]

const FIELDS = [
  { id: 'niches_discussed', label: 'Niches Discussed (outside Day 1)' },
  { id: 'gift_of_health_sold', label: 'Gift of Health Sold' },
  { id: 'google_reviews_asked', label: 'Google Reviews Asked' },
  { id: 'video_testimonials_asked', label: 'Video Testimonials Asked' },
  { id: 'ht_asks', label: 'HT Asks' },
  { id: 'ht_completed', label: 'HT Completed' },
  { id: 'adjustments', label: 'Adjustments' },
  { id: 're_evals', label: 'Re-evals' },
  { id: 're_exams', label: 'Re-exams' },
]

export function TeamActivityForm({ staff }: { staff: StaffMember[] }) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const [form, setForm] = useState<Record<string, string>>({
    date: today,
    employee_id: '',
    dollar_amount: '',
    patient_name: '',
    product: '',
    hour_adjustment: '',
    ...Object.fromEntries(FIELDS.map(f => [f.id, ''])),
  })

  function set(key: string, value: string) {
    setForm(f => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.employee_id) { setError('Please select an employee'); return }
    setLoading(true)
    setError(null)
    setSuccess(false)

    const int = (v: string) => v !== '' ? parseInt(v) : null
    const num = (v: string) => v !== '' ? parseFloat(v) : null

    const { error: err } = await supabase
      .from('team_member_activity')
      .upsert({
        date: form.date,
        employee_id: form.employee_id,
        dollar_amount: num(form.dollar_amount),
        patient_name: form.patient_name || null,
        product: form.product || null,
        hour_adjustment: num(form.hour_adjustment),
        ...Object.fromEntries(FIELDS.map(f => [f.id, int(form[f.id])])),
      }, { onConflict: 'date,employee_id' })

    if (err) {
      setError(err.message)
    } else {
      setSuccess(true)
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Log Team Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="ta-date">Date</Label>
            <Input id="ta-date" type="date" value={form.date} onChange={e => set('date', e.target.value)} required />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ta-employee">Employee</Label>
            <select
              id="ta-employee"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              value={form.employee_id}
              onChange={e => set('employee_id', e.target.value)}
              required
            >
              <option value="">Select employee...</option>
              {staff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {FIELDS.map(f => (
              <div key={f.id} className="space-y-1">
                <Label htmlFor={`ta-${f.id}`} className="text-xs">{f.label}</Label>
                <Input
                  id={`ta-${f.id}`}
                  type="number"
                  min="0"
                  value={form[f.id]}
                  onChange={e => set(f.id, e.target.value)}
                  className="h-8 text-sm"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label htmlFor="ta-dollar" className="text-xs">$ Amount</Label>
              <Input id="ta-dollar" type="number" step="0.01" value={form.dollar_amount} onChange={e => set('dollar_amount', e.target.value)} className="h-8 text-sm" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ta-hour" className="text-xs">Hour Adjustment</Label>
              <Input id="ta-hour" type="number" step="0.25" value={form.hour_adjustment} onChange={e => set('hour_adjustment', e.target.value)} className="h-8 text-sm" />
            </div>
          </div>

          {error && <p className="text-xs text-red-600 bg-red-50 px-2 py-1.5 rounded">{error}</p>}
          {success && <p className="text-xs text-green-600 bg-green-50 px-2 py-1.5 rounded">Saved successfully!</p>}

          <Button type="submit" className="w-full" style={{ backgroundColor: '#3d6098', color: '#ffffff' }} disabled={loading} size="sm">
            {loading ? 'Saving...' : 'Save Activity'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
