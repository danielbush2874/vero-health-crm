'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const today = new Date().toISOString().split('T')[0]
const REFERENCE_TYPES = ['Google Ad', 'Facebook Ad', 'Health Talk', 'Patient Referral', 'Mailer', 'Other']

export function MarketingForm() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const [form, setForm] = useState({
    date: today,
    reference_type: '',
    reference: '',
    marketing_amount: '',
    tm_hours: '',
    hours_amount: '',
    leads_count: '',
    notes: '',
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
      .from('marketing_expenses')
      .insert({
        date: form.date,
        reference_type: form.reference_type || null,
        reference: form.reference || null,
        marketing_amount: num(form.marketing_amount),
        tm_hours: num(form.tm_hours),
        hours_amount: num(form.hours_amount),
        leads_count: int(form.leads_count),
        notes: form.notes || null,
      })

    if (err) {
      setError(err.message)
    } else {
      setSuccess(true)
      setForm({ date: today, reference_type: '', reference: '', marketing_amount: '', tm_hours: '', hours_amount: '', leads_count: '', notes: '' })
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Log Marketing Expense</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="mf-date">Date</Label>
            <Input id="mf-date" type="date" value={form.date} onChange={e => set('date', e.target.value)} required />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="mf-type">Reference Type</Label>
            <select
              id="mf-type"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              value={form.reference_type}
              onChange={e => set('reference_type', e.target.value)}
            >
              <option value="">Select type...</option>
              {REFERENCE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="mf-ref">Reference / Campaign Name</Label>
            <Input id="mf-ref" value={form.reference} onChange={e => set('reference', e.target.value)} placeholder="e.g. Google Search - Neuropathy" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="mf-marketing" className="text-xs">Marketing Amount ($)</Label>
              <Input id="mf-marketing" type="number" step="0.01" value={form.marketing_amount} onChange={e => set('marketing_amount', e.target.value)} className="h-8" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mf-leads" className="text-xs">Leads / Calls</Label>
              <Input id="mf-leads" type="number" min="0" value={form.leads_count} onChange={e => set('leads_count', e.target.value)} className="h-8" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mf-hours" className="text-xs">TM Hours</Label>
              <Input id="mf-hours" type="number" step="0.25" value={form.tm_hours} onChange={e => set('tm_hours', e.target.value)} className="h-8" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mf-hours-amt" className="text-xs">Hours Amount ($)</Label>
              <Input id="mf-hours-amt" type="number" step="0.01" value={form.hours_amount} onChange={e => set('hours_amount', e.target.value)} className="h-8" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="mf-notes">Notes</Label>
            <Textarea id="mf-notes" value={form.notes} onChange={e => set('notes', e.target.value)} rows={2} className="text-sm" />
          </div>

          {error && <p className="text-xs text-red-600 bg-red-50 px-2 py-1.5 rounded">{error}</p>}
          {success && <p className="text-xs text-green-600 bg-green-50 px-2 py-1.5 rounded">Saved!</p>}

          <Button type="submit" className="w-full" style={{ backgroundColor: '#3d6098', color: '#ffffff' }} disabled={loading} size="sm">
            {loading ? 'Saving...' : 'Log Expense'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
