'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import type { CarePlanTemplate, CarePlanTemplateNiche, Niche } from '@/lib/types/database'

interface Props {
  template?: CarePlanTemplate
  templateNiches?: CarePlanTemplateNiche[]
  allNiches: Niche[]
}

interface NicheSelection {
  checked: boolean
  default_price: string
  default_frequency: string
}

export function CarePlanTemplateForm({ template, templateNiches = [], allNiches }: Props) {
  const router = useRouter()
  const isEditing = !!template

  const [name, setName] = useState(template?.name ?? '')
  const [description, setDescription] = useState(template?.description ?? '')
  const [basePrice, setBasePrice] = useState(template?.base_price != null ? String(template.base_price) : '')
  const [isActive, setIsActive] = useState(template?.is_active ?? true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Build niche selection state from existing templateNiches
  const initialNiches: Record<string, NicheSelection> = {}
  allNiches.forEach(n => {
    const existing = templateNiches.find(tn => tn.niche_id === n.id)
    initialNiches[n.id] = {
      checked: !!existing,
      default_price: existing?.default_price != null ? String(existing.default_price) : '',
      default_frequency: existing?.default_frequency ?? '',
    }
  })
  const [nicheSelections, setNicheSelections] = useState<Record<string, NicheSelection>>(initialNiches)

  function toggleNiche(nicheId: string) {
    setNicheSelections(prev => ({
      ...prev,
      [nicheId]: { ...prev[nicheId], checked: !prev[nicheId]?.checked },
    }))
  }

  function updateNiche(nicheId: string, field: 'default_price' | 'default_frequency', value: string) {
    setNicheSelections(prev => ({
      ...prev,
      [nicheId]: { ...prev[nicheId], [field]: value },
    }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const templateBody = {
      name,
      description: description || null,
      base_price: basePrice ? parseFloat(basePrice) : null,
      is_active: isActive,
    }

    const selectedNiches = allNiches
      .filter(n => nicheSelections[n.id]?.checked)
      .map(n => ({
        niche_id: n.id,
        default_price: nicheSelections[n.id]?.default_price ? parseFloat(nicheSelections[n.id].default_price) : null,
        default_frequency: nicheSelections[n.id]?.default_frequency || null,
      }))

    const url = isEditing ? `/api/settings/care-plans/${template!.id}` : '/api/settings/care-plans'
    const method = isEditing ? 'PATCH' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ template: templateBody, niches: selectedNiches }),
    })
    const json = await res.json() as { error?: string }
    if (json.error) {
      setError(json.error)
    } else {
      router.push('/settings/care-plans')
    }
    setSaving(false)
  }

  const inputClass = "flex h-9 w-full rounded-md border px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#3d6098]"
  const inputStyle = { backgroundColor: '#ffffff', borderColor: '#e4e4e7', color: '#18181b' }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="text-sm px-3 py-2 rounded-md" style={{ backgroundColor: '#fef2f2', color: '#dc2626' }}>{error}</div>
      )}

      <div className="rounded-lg border p-4 space-y-4" style={{ borderColor: '#e4e4e7', backgroundColor: '#ffffff' }}>
        <p className="font-semibold text-sm" style={{ color: '#18181b' }}>Template Details</p>

        <div className="space-y-1.5">
          <label className="text-xs font-medium" style={{ color: '#18181b' }}>Name *</label>
          <input className={inputClass} style={inputStyle} value={name} onChange={e => setName(e.target.value)} required />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium" style={{ color: '#18181b' }}>Description</label>
          <textarea
            className="flex w-full rounded-md border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#3d6098]"
            style={inputStyle}
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={2}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium" style={{ color: '#18181b' }}>Base Price ($)</label>
          <input className={inputClass} style={inputStyle} type="number" step="0.01" value={basePrice} onChange={e => setBasePrice(e.target.value)} />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="is_active"
            checked={isActive}
            onChange={e => setIsActive(e.target.checked)}
            className="h-4 w-4 rounded"
          />
          <label htmlFor="is_active" className="text-sm" style={{ color: '#18181b' }}>Active</label>
        </div>
      </div>

      <div className="rounded-lg border p-4 space-y-3" style={{ borderColor: '#e4e4e7', backgroundColor: '#ffffff' }}>
        <p className="font-semibold text-sm" style={{ color: '#18181b' }}>Niches Included</p>
        <div className="space-y-3">
          {allNiches.map(niche => {
            const sel = nicheSelections[niche.id] ?? { checked: false, default_price: '', default_frequency: '' }
            return (
              <div key={niche.id}>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sel.checked}
                    onChange={() => toggleNiche(niche.id)}
                    className="h-4 w-4 rounded"
                  />
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: niche.color }} />
                  <span className="text-sm font-medium" style={{ color: '#18181b' }}>{niche.name}</span>
                </label>
                {sel.checked && (
                  <div className="ml-6 mt-2 grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-xs" style={{ color: '#71717a' }}>Default Price ($)</label>
                      <input
                        className={inputClass}
                        style={{ ...inputStyle, height: '32px' }}
                        type="number"
                        step="0.01"
                        value={sel.default_price}
                        onChange={e => updateNiche(niche.id, 'default_price', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs" style={{ color: '#71717a' }}>Default Frequency</label>
                      <input
                        className={inputClass}
                        style={{ ...inputStyle, height: '32px' }}
                        placeholder="e.g. 3x/week"
                        value={sel.default_frequency}
                        onChange={e => updateNiche(niche.id, 'default_frequency', e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"
          style={{ backgroundColor: '#3d6098' }}
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {saving ? 'Saving...' : isEditing ? 'Update Template' : 'Create Template'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/settings/care-plans')}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium"
          style={{ border: '1px solid #e4e4e7', color: '#71717a' }}
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
