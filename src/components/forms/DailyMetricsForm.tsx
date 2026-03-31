'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const today = new Date().toISOString().split('T')[0]

export function DailyMetricsForm() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const [form, setForm] = useState({
    date: today,
    people_on_schedule: '',
    total_patient_visits: '',
    show_up_pct: '',
    avg_wait_time_min: '',
    time_available: '',
    slots_non_hormone: '',
    slots_hormone: '',
    slots_new_patient: '',
    slots_day2_non_hormone: '',
    slots_day2_hormone: '',
    slots_day2_total: '',
    slots_prof: '',
  })

  function set(key: string, value: string) {
    setForm(f => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(false)

    const num = (v: string) => v !== '' ? parseFloat(v) : null
    const int = (v: string) => v !== '' ? parseInt(v) : null

    const { error: err } = await supabase
      .from('daily_metrics')
      .upsert({
        date: form.date,
        people_on_schedule: int(form.people_on_schedule),
        total_patient_visits: int(form.total_patient_visits),
        show_up_pct: num(form.show_up_pct),
        avg_wait_time_min: num(form.avg_wait_time_min),
        time_available: form.time_available || null,
        slots_non_hormone: int(form.slots_non_hormone),
        slots_hormone: int(form.slots_hormone),
        slots_new_patient: int(form.slots_new_patient),
        slots_day2_non_hormone: int(form.slots_day2_non_hormone),
        slots_day2_hormone: int(form.slots_day2_hormone),
        slots_day2_total: int(form.slots_day2_total),
        slots_prof: int(form.slots_prof),
      }, { onConflict: 'date' })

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
        <CardTitle className="text-base">Log Daily Metrics</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="dm-date">Date</Label>
            <Input id="dm-date" type="date" value={form.date} onChange={e => set('date', e.target.value)} required />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'people_on_schedule', label: 'People on Schedule (TSA)' },
              { id: 'total_patient_visits', label: 'Total Patient Visits (TPV)' },
              { id: 'show_up_pct', label: 'Show-Up %' },
              { id: 'avg_wait_time_min', label: 'Avg Wait (min)' },
              { id: 'slots_new_patient', label: 'New Patient Slots' },
              { id: 'slots_day2_total', label: 'Day 2 Slots Total' },
              { id: 'slots_non_hormone', label: 'Non-Hormone Slots' },
              { id: 'slots_hormone', label: 'Hormone Slots' },
              { id: 'slots_day2_non_hormone', label: 'Day 2 Non-Hormone' },
              { id: 'slots_day2_hormone', label: 'Day 2 Hormone' },
              { id: 'slots_prof', label: 'PROF Slots' },
            ].map(f => (
              <div key={f.id} className="space-y-1">
                <Label htmlFor={`dm-${f.id}`} className="text-xs">{f.label}</Label>
                <Input
                  id={`dm-${f.id}`}
                  type="number"
                  step={f.id.includes('pct') || f.id.includes('wait') ? '0.1' : '1'}
                  value={(form as Record<string, string>)[f.id]}
                  onChange={e => set(f.id, e.target.value)}
                  className="h-8 text-sm"
                />
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dm-time">Time Available</Label>
            <Input id="dm-time" value={form.time_available} onChange={e => set('time_available', e.target.value)} placeholder="e.g. 9:00 AM - 5:00 PM" />
          </div>

          {error && <p className="text-xs text-red-600 bg-red-50 px-2 py-1.5 rounded">{error}</p>}
          {success && <p className="text-xs text-green-600 bg-green-50 px-2 py-1.5 rounded">Saved successfully!</p>}

          <Button type="submit" className="w-full" style={{ backgroundColor: '#3d6098', color: '#ffffff' }} disabled={loading} size="sm">
            {loading ? 'Saving...' : 'Save Daily Metrics'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
