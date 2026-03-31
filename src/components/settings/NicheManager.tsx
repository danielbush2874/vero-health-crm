'use client'

import { useState, useCallback } from 'react'
import { Plus, Pencil, Trash2, X, Check, Loader2 } from 'lucide-react'
import type { Niche } from '@/lib/types/database'

interface Props {
  initialNiches: Niche[]
}

interface EditState {
  name: string
  color: string
  description: string
}

export function NicheManager({ initialNiches }: Props) {
  const [niches, setNiches] = useState<Niche[]>(initialNiches)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValues, setEditValues] = useState<EditState>({ name: '', color: '#3d6098', description: '' })
  const [showAddForm, setShowAddForm] = useState(false)
  const [newNiche, setNewNiche] = useState({ name: '', slug: '', color: '#3d6098', description: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    const res = await fetch('/api/settings/niches')
    const json = await res.json() as { niches?: Niche[] }
    setNiches(json.niches ?? [])
  }, [])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const res = await fetch('/api/settings/niches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newNiche.name,
        slug: newNiche.slug || newNiche.name.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
        color: newNiche.color,
        description: newNiche.description || null,
        sort_order: niches.length + 1,
      }),
    })
    const json = await res.json() as { error?: string }
    if (json.error) {
      setError(json.error)
    } else {
      setNewNiche({ name: '', slug: '', color: '#3d6098', description: '' })
      setShowAddForm(false)
      await refetch()
    }
    setSaving(false)
  }

  async function handleEdit(id: string) {
    setSaving(true)
    setError(null)
    const res = await fetch(`/api/settings/niches/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editValues),
    })
    const json = await res.json() as { error?: string }
    if (json.error) {
      setError(json.error)
    } else {
      setEditingId(null)
      await refetch()
    }
    setSaving(false)
  }

  async function handleToggleActive(niche: Niche) {
    const res = await fetch(`/api/settings/niches/${niche.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !niche.is_active }),
    })
    const json = await res.json() as { error?: string }
    if (!json.error) await refetch()
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete niche "${name}"? This cannot be undone.`)) return
    const res = await fetch(`/api/settings/niches/${id}`, { method: 'DELETE' })
    const json = await res.json() as { error?: string }
    if (json.error) {
      setError(json.error)
    } else {
      await refetch()
    }
  }

  function startEdit(niche: Niche) {
    setEditingId(niche.id)
    setEditValues({ name: niche.name, color: niche.color, description: niche.description ?? '' })
  }

  const inputClass = "flex h-9 w-full rounded-md border px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1"
  const inputStyle = { backgroundColor: '#ffffff', borderColor: '#e4e4e7', color: '#18181b' }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm" style={{ color: '#71717a' }}>{niches.length} niche{niches.length !== 1 ? 's' : ''}</p>
        <button
          onClick={() => setShowAddForm(v => !v)}
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white"
          style={{ backgroundColor: '#3d6098' }}
        >
          <Plus className="h-4 w-4" /> Add Niche
        </button>
      </div>

      {error && (
        <div className="text-sm px-3 py-2 rounded-md" style={{ backgroundColor: '#fef2f2', color: '#dc2626' }}>{error}</div>
      )}

      {showAddForm && (
        <div className="rounded-lg border p-4 space-y-3" style={{ borderColor: '#e4e4e7', backgroundColor: '#ffffff' }}>
          <div className="flex items-center justify-between">
            <p className="font-semibold text-sm" style={{ color: '#18181b' }}>Add New Niche</p>
            <button onClick={() => setShowAddForm(false)} style={{ color: '#71717a' }}><X className="h-4 w-4" /></button>
          </div>
          <form onSubmit={handleAdd} className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium" style={{ color: '#18181b' }}>Name *</label>
              <input className={inputClass} style={inputStyle} value={newNiche.name} onChange={e => setNewNiche(n => ({ ...n, name: e.target.value }))} required />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium" style={{ color: '#18181b' }}>Slug</label>
              <input className={inputClass} style={inputStyle} placeholder="auto-generated" value={newNiche.slug} onChange={e => setNewNiche(n => ({ ...n, slug: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium" style={{ color: '#18181b' }}>Color</label>
              <input type="color" className="h-9 w-full rounded-md border cursor-pointer" style={{ borderColor: '#e4e4e7' }} value={newNiche.color} onChange={e => setNewNiche(n => ({ ...n, color: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium" style={{ color: '#18181b' }}>Description</label>
              <input className={inputClass} style={inputStyle} value={newNiche.description} onChange={e => setNewNiche(n => ({ ...n, description: e.target.value }))} />
            </div>
            <div className="col-span-2 flex gap-2">
              <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white" style={{ backgroundColor: '#3d6098' }}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button type="button" onClick={() => setShowAddForm(false)} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium" style={{ borderColor: '#e4e4e7', color: '#71717a', border: '1px solid #e4e4e7' }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="rounded-lg border overflow-hidden" style={{ borderColor: '#e4e4e7' }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ backgroundColor: '#f4f4f5', borderBottom: '1px solid #e4e4e7' }}>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide" style={{ color: '#71717a' }}>Niche</th>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide" style={{ color: '#71717a' }}>Slug</th>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide" style={{ color: '#71717a' }}>Order</th>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide" style={{ color: '#71717a' }}>Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {niches.map(niche => {
              const isEditing = editingId === niche.id
              return (
                <tr key={niche.id} style={{ borderBottom: '1px solid #f4f4f5' }}>
                  <td className="px-4 py-3">
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <input type="color" className="h-7 w-7 rounded cursor-pointer border" style={{ borderColor: '#e4e4e7' }} value={editValues.color} onChange={e => setEditValues(v => ({ ...v, color: e.target.value }))} />
                        <input className={inputClass} style={{ ...inputStyle, maxWidth: 140 }} value={editValues.name} onChange={e => setEditValues(v => ({ ...v, name: e.target.value }))} />
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: niche.color }} />
                        <span className="font-medium" style={{ color: '#18181b' }}>{niche.name}</span>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3" style={{ color: '#71717a' }}>{niche.slug}</td>
                  <td className="px-4 py-3" style={{ color: '#71717a' }}>{niche.sort_order}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleToggleActive(niche)}
                      className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                      style={niche.is_active
                        ? { backgroundColor: 'rgba(5,150,105,0.1)', color: '#059669' }
                        : { backgroundColor: '#f4f4f5', color: '#71717a' }}
                    >
                      {niche.is_active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      {isEditing ? (
                        <>
                          <button onClick={() => handleEdit(niche.id)} disabled={saving} className="inline-flex items-center gap-1 text-xs font-medium" style={{ color: '#059669' }}>
                            {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />} Save
                          </button>
                          <button onClick={() => setEditingId(null)} className="inline-flex items-center gap-1 text-xs font-medium" style={{ color: '#71717a' }}>
                            <X className="h-3 w-3" /> Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => startEdit(niche)} className="inline-flex items-center gap-1 text-xs font-medium" style={{ color: '#71717a' }}>
                            <Pencil className="h-3 w-3" /> Edit
                          </button>
                          <button onClick={() => handleDelete(niche.id, niche.name)} className="inline-flex items-center gap-1 text-xs font-medium" style={{ color: '#dc2626' }}>
                            <Trash2 className="h-3 w-3" /> Delete
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
            {niches.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-sm" style={{ color: '#71717a' }}>No niches yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
