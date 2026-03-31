'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Pencil, Trash2, X, Check, Loader2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'

type UserProfile = {
  id: string
  name: string
  email: string
  role: string
  created_at: string
}

const ROLES = ['admin', 'doctor', 'staff', 'viewer']

const ROLE_STYLES: Record<string, { bg: string; color: string }> = {
  admin:   { bg: 'rgba(124,58,237,0.1)',  color: '#7c3aed' },
  doctor:  { bg: 'rgba(61,96,152,0.1)',   color: '#3d6098' },
  staff:   { bg: 'rgba(5,150,105,0.1)',   color: '#059669' },
  viewer:  { bg: '#f4f4f5',               color: '#71717a' },
}

export function UserManagement() {
  const [users, setUsers] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValues, setEditValues] = useState({ name: '', role: '' })
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'staff' })

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/admin/users')
    const json = await res.json() as { profiles?: UserProfile[]; error?: string }
    if (json.error) {
      setError(json.error)
    } else {
      setUsers(json.profiles ?? [])
    }
    setLoading(false)
  }, [])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser),
    })
    const json = await res.json() as { error?: string }
    if (json.error) {
      setError(json.error)
    } else {
      setNewUser({ name: '', email: '', password: '', role: 'staff' })
      setShowAddForm(false)
      await fetchUsers()
    }
    setSaving(false)
  }

  async function handleUpdate(id: string) {
    setSaving(true)
    setError(null)
    const res = await fetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editValues),
    })
    const json = await res.json() as { error?: string }
    if (json.error) {
      setError(json.error)
    } else {
      setEditingId(null)
      await fetchUsers()
    }
    setSaving(false)
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Remove ${name} from the system? This cannot be undone.`)) return
    setDeletingId(id)
    setError(null)
    const res = await fetch('/api/admin/users', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: id }),
    })
    const json = await res.json() as { error?: string }
    if (json.error) {
      setError(json.error)
    } else {
      await fetchUsers()
    }
    setDeletingId(null)
  }

  function startEdit(user: UserProfile) {
    setEditingId(user.id)
    setEditValues({ name: user.name, role: user.role })
  }

  const inputClass = "flex h-9 w-full rounded-md border px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#3d6098]"
  const inputStyle = { backgroundColor: '#ffffff', borderColor: '#e4e4e7', color: '#18181b' }
  const selectStyle = { ...inputStyle, height: '36px' }

  return (
    <div className="space-y-4">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <p className="text-sm" style={{ color: '#71717a' }}>
          {users.length} team member{users.length !== 1 ? 's' : ''}
        </p>
        <button
          onClick={() => setShowAddForm(v => !v)}
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white transition-colors"
          style={{ backgroundColor: '#3d6098' }}
        >
          <Plus className="h-4 w-4" />
          Add User
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="text-sm px-3 py-2 rounded-md" style={{ backgroundColor: '#fef2f2', color: '#dc2626' }}>
          {error}
        </div>
      )}

      {/* Add User Form */}
      {showAddForm && (
        <Card style={{ backgroundColor: '#ffffff', border: '1px solid #e4e4e7' }}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base" style={{ color: '#18181b' }}>New Team Member</CardTitle>
              <button onClick={() => setShowAddForm(false)} style={{ color: '#71717a' }}>
                <X className="h-4 w-4" />
              </button>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label style={{ color: '#18181b' }}>Full Name *</Label>
                <input
                  className={inputClass}
                  style={inputStyle}
                  placeholder="Jane Smith"
                  value={newUser.name}
                  onChange={e => setNewUser(u => ({ ...u, name: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label style={{ color: '#18181b' }}>Email *</Label>
                <input
                  className={inputClass}
                  style={inputStyle}
                  type="email"
                  placeholder="jane@verohealthcenter.com"
                  value={newUser.email}
                  onChange={e => setNewUser(u => ({ ...u, email: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label style={{ color: '#18181b' }}>Password *</Label>
                <input
                  className={inputClass}
                  style={inputStyle}
                  type="password"
                  placeholder="Temporary password"
                  value={newUser.password}
                  onChange={e => setNewUser(u => ({ ...u, password: e.target.value }))}
                  required
                  minLength={6}
                />
              </div>
              <div className="space-y-1.5">
                <Label style={{ color: '#18181b' }}>Role *</Label>
                <select
                  className={inputClass}
                  style={selectStyle}
                  value={newUser.role}
                  onChange={e => setNewUser(u => ({ ...u, role: e.target.value }))}
                >
                  {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
                </select>
              </div>
              <div className="col-span-2 flex gap-3 pt-1">
                <Button type="submit" disabled={saving} style={{ backgroundColor: '#3d6098', color: '#fff' }}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  {saving ? 'Creating...' : 'Create User'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}
                  style={{ borderColor: '#e4e4e7', color: '#71717a', backgroundColor: 'transparent' }}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Users Table */}
      <Card style={{ backgroundColor: '#ffffff', border: '1px solid #e4e4e7' }}>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-5 w-5 animate-spin" style={{ color: '#71717a' }} />
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid #e4e4e7', backgroundColor: '#f4f4f5' }}>
                  <th className="text-left px-4 py-3 text-xs font-medium uppercase tracking-wide" style={{ color: '#71717a' }}>Name</th>
                  <th className="text-left px-4 py-3 text-xs font-medium uppercase tracking-wide" style={{ color: '#71717a' }}>Email</th>
                  <th className="text-left px-4 py-3 text-xs font-medium uppercase tracking-wide" style={{ color: '#71717a' }}>Role</th>
                  <th className="text-left px-4 py-3 text-xs font-medium uppercase tracking-wide" style={{ color: '#71717a' }}>Added</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {users.map(user => {
                  const isEditing = editingId === user.id
                  const roleStyle = ROLE_STYLES[user.role] ?? ROLE_STYLES.viewer
                  return (
                    <tr key={user.id} style={{ borderBottom: '1px solid #f4f4f5' }}>
                      <td className="px-4 py-3">
                        {isEditing ? (
                          <input
                            className={inputClass}
                            style={{ ...inputStyle, width: '160px' }}
                            value={editValues.name}
                            onChange={e => setEditValues(v => ({ ...v, name: e.target.value }))}
                          />
                        ) : (
                          <span className="font-medium" style={{ color: '#18181b' }}>{user.name}</span>
                        )}
                      </td>
                      <td className="px-4 py-3" style={{ color: '#71717a' }}>{user.email}</td>
                      <td className="px-4 py-3">
                        {isEditing ? (
                          <select
                            className={inputClass}
                            style={{ ...selectStyle, width: '130px' }}
                            value={editValues.role}
                            onChange={e => setEditValues(v => ({ ...v, role: e.target.value }))}
                          >
                            {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
                          </select>
                        ) : (
                          <span
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize"
                            style={{ backgroundColor: roleStyle.bg, color: roleStyle.color }}
                          >
                            {user.role}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3" style={{ color: '#71717a' }}>
                        {format(parseISO(user.created_at), 'MMM d, yyyy')}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          {isEditing ? (
                            <>
                              <button
                                onClick={() => handleUpdate(user.id)}
                                disabled={saving}
                                className="inline-flex items-center gap-1 text-xs font-medium"
                                style={{ color: '#34d399' }}
                              >
                                {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                                Save
                              </button>
                              <button
                                onClick={() => setEditingId(null)}
                                className="inline-flex items-center gap-1 text-xs font-medium"
                                style={{ color: '#71717a' }}
                              >
                                <X className="h-3 w-3" /> Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => startEdit(user)}
                                className="inline-flex items-center gap-1 text-xs font-medium"
                                style={{ color: '#71717a' }}
                              >
                                <Pencil className="h-3 w-3" /> Edit
                              </button>
                              <button
                                onClick={() => handleDelete(user.id, user.name)}
                                disabled={deletingId === user.id}
                                className="inline-flex items-center gap-1 text-xs font-medium"
                                style={{ color: '#e00' }}
                              >
                                {deletingId === user.id
                                  ? <Loader2 className="h-3 w-3 animate-spin" />
                                  : <Trash2 className="h-3 w-3" />}
                                Remove
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-sm" style={{ color: '#71717a' }}>
                      No team members yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
