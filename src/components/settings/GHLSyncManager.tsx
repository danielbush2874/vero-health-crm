'use client'

import { useState } from 'react'
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react'

interface Props {
  locationId: string | null
  hasApiKey: boolean
}

interface ContactPreview {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  source: string
}

export function GHLSyncManager({ locationId: initialLocationId, hasApiKey: initialHasApiKey }: Props) {
  const [locationId, setLocationId] = useState(initialLocationId ?? '')
  const [apiKey, setApiKey] = useState('')
  const [hasApiKey, setHasApiKey] = useState(initialHasApiKey)
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  const [testStatus, setTestStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [testMsg, setTestMsg] = useState<string | null>(null)

  const [contacts, setContacts] = useState<ContactPreview[] | null>(null)
  const [contactsLoading, setContactsLoading] = useState(false)
  const [contactsError, setContactsError] = useState<string | null>(null)

  const [importLoading, setImportLoading] = useState(false)
  const [importResult, setImportResult] = useState<{ imported: number; skipped: number } | null>(null)
  const [importError, setImportError] = useState<string | null>(null)

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setSaveMsg(null)
    setSaveError(null)

    const res = await fetch('/api/settings/ghl', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ location_id: locationId, api_key: apiKey }),
    })
    const json = await res.json() as { error?: string }
    if (json.error) {
      setSaveError(json.error)
    } else {
      setSaveMsg('Credentials saved.')
      setHasApiKey(true)
      setApiKey('')
    }
    setSaving(false)
  }

  async function handleTest() {
    setTestStatus('loading')
    setTestMsg(null)
    const res = await fetch('/api/ghl/test')
    const json = await res.json() as { success?: boolean; message?: string; error?: string }
    if (json.success) {
      setTestStatus('success')
      setTestMsg(json.message ?? 'Connected successfully')
    } else {
      setTestStatus('error')
      setTestMsg(json.error ?? 'Connection failed')
    }
  }

  async function handlePreview() {
    setContactsLoading(true)
    setContactsError(null)
    const res = await fetch('/api/ghl/contacts')
    const json = await res.json() as { contacts?: ContactPreview[]; error?: string }
    if (json.error) {
      setContactsError(json.error)
    } else {
      setContacts(json.contacts ?? [])
    }
    setContactsLoading(false)
  }

  async function handleImport() {
    setImportLoading(true)
    setImportError(null)
    setImportResult(null)
    const res = await fetch('/api/ghl/import', { method: 'POST' })
    const json = await res.json() as { imported?: number; skipped?: number; error?: string }
    if (json.error) {
      setImportError(json.error)
    } else {
      setImportResult({ imported: json.imported ?? 0, skipped: json.skipped ?? 0 })
    }
    setImportLoading(false)
  }

  const inputClass = "flex h-9 w-full rounded-md border px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#3d6098]"
  const inputStyle = { backgroundColor: '#ffffff', borderColor: '#e4e4e7', color: '#18181b' }

  return (
    <div className="space-y-6">
      {/* Connect section */}
      <div className="rounded-lg border p-5 space-y-4" style={{ borderColor: '#e4e4e7', backgroundColor: '#ffffff' }}>
        <div>
          <p className="font-semibold text-sm" style={{ color: '#18181b' }}>Connection Settings</p>
          <p className="text-xs mt-0.5" style={{ color: '#71717a' }}>
            {hasApiKey ? 'API key is saved. Enter a new key to update it.' : 'Enter your GoHighLevel credentials.'}
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium" style={{ color: '#18181b' }}>Location ID</label>
            <input className={inputClass} style={inputStyle} value={locationId} onChange={e => setLocationId(e.target.value)} placeholder="GHL Location ID" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium" style={{ color: '#18181b' }}>API Key {hasApiKey && <span style={{ color: '#71717a' }}>(leave blank to keep existing)</span>}</label>
            <input className={inputClass} style={inputStyle} type="password" value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder={hasApiKey ? '••••••••' : 'Bearer token / API key'} />
          </div>
          {saveError && <p className="text-sm" style={{ color: '#dc2626' }}>{saveError}</p>}
          {saveMsg && <p className="text-sm" style={{ color: '#059669' }}>{saveMsg}</p>}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"
            style={{ backgroundColor: '#3d6098' }}
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {saving ? 'Saving...' : 'Save Credentials'}
          </button>
        </form>

        <div className="flex items-center gap-3 pt-1">
          <button
            onClick={handleTest}
            disabled={testStatus === 'loading'}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium"
            style={{ border: '1px solid #e4e4e7', color: '#18181b', backgroundColor: '#f4f4f5' }}
          >
            {testStatus === 'loading' && <Loader2 className="h-4 w-4 animate-spin" />}
            Test Connection
          </button>
          {testStatus === 'success' && (
            <span className="inline-flex items-center gap-1 text-sm" style={{ color: '#059669' }}>
              <CheckCircle2 className="h-4 w-4" /> {testMsg}
            </span>
          )}
          {testStatus === 'error' && (
            <span className="inline-flex items-center gap-1 text-sm" style={{ color: '#dc2626' }}>
              <XCircle className="h-4 w-4" /> {testMsg}
            </span>
          )}
        </div>
      </div>

      {/* Import section — show once connected */}
      {(hasApiKey || testStatus === 'success') && (
        <div className="rounded-lg border p-5 space-y-4" style={{ borderColor: '#e4e4e7', backgroundColor: '#ffffff' }}>
          <div>
            <p className="font-semibold text-sm" style={{ color: '#18181b' }}>Import Contacts</p>
            <p className="text-xs mt-0.5" style={{ color: '#71717a' }}>Preview and import GHL contacts as patients.</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePreview}
              disabled={contactsLoading}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium"
              style={{ border: '1px solid #e4e4e7', color: '#18181b', backgroundColor: '#f4f4f5' }}
            >
              {contactsLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              Preview Contacts
            </button>
            <button
              onClick={handleImport}
              disabled={importLoading}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white"
              style={{ backgroundColor: '#3d6098' }}
            >
              {importLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              Import All as Patients
            </button>
          </div>

          {contactsError && <p className="text-sm" style={{ color: '#dc2626' }}>{contactsError}</p>}
          {importError && <p className="text-sm" style={{ color: '#dc2626' }}>{importError}</p>}
          {importResult && (
            <p className="text-sm" style={{ color: '#059669' }}>
              Imported {importResult.imported} patients. Skipped {importResult.skipped}.
            </p>
          )}

          {contacts !== null && (
            <div className="space-y-1">
              <p className="text-xs font-medium" style={{ color: '#71717a' }}>{contacts.length} contacts retrieved (first 5 shown):</p>
              <div className="rounded-lg border overflow-hidden" style={{ borderColor: '#e4e4e7' }}>
                <table className="w-full text-xs">
                  <thead>
                    <tr style={{ backgroundColor: '#f4f4f5', borderBottom: '1px solid #e4e4e7' }}>
                      <th className="text-left px-3 py-2 font-medium" style={{ color: '#71717a' }}>Name</th>
                      <th className="text-left px-3 py-2 font-medium" style={{ color: '#71717a' }}>Email</th>
                      <th className="text-left px-3 py-2 font-medium" style={{ color: '#71717a' }}>Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {contacts.slice(0, 5).map(c => (
                      <tr key={c.id} style={{ borderBottom: '1px solid #f4f4f5' }}>
                        <td className="px-3 py-2" style={{ color: '#18181b' }}>{c.firstName} {c.lastName}</td>
                        <td className="px-3 py-2" style={{ color: '#71717a' }}>{c.email || '—'}</td>
                        <td className="px-3 py-2" style={{ color: '#71717a' }}>{c.source || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
