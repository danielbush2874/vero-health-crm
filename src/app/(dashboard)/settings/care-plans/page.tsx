import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import Link from 'next/link'
import { Plus, Pencil } from 'lucide-react'
import type { CarePlanTemplate } from '@/lib/types/database'

export default async function CarePlanTemplatesPage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('care_plan_templates')
    .select('*')
    .order('sort_order')
  const templates = data as CarePlanTemplate[] | null

  return (
    <>
      <Header title="Care Plan Templates" description="Reusable care plan configurations" />
      <div className="flex-1 p-6 max-w-4xl space-y-4">
        <div className="flex justify-end">
          <Link href="/settings/care-plans/new"
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white"
            style={{ backgroundColor: '#3d6098' }}>
            <Plus className="h-4 w-4" /> New Template
          </Link>
        </div>
        <div className="rounded-lg border overflow-hidden" style={{ borderColor: '#e4e4e7' }}>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ backgroundColor: '#f4f4f5', borderBottom: '1px solid #e4e4e7' }}>
                <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide" style={{ color: '#71717a' }}>Name</th>
                <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide" style={{ color: '#71717a' }}>Description</th>
                <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide" style={{ color: '#71717a' }}>Base Price</th>
                <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide" style={{ color: '#71717a' }}>Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {(templates ?? []).map(t => (
                <tr key={t.id} style={{ borderBottom: '1px solid #f4f4f5' }}>
                  <td className="px-4 py-3 font-medium" style={{ color: '#18181b' }}>{t.name}</td>
                  <td className="px-4 py-3" style={{ color: '#71717a' }}>{t.description ?? '—'}</td>
                  <td className="px-4 py-3" style={{ color: '#18181b' }}>{t.base_price != null ? `$${Number(t.base_price).toLocaleString()}` : '—'}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                      style={t.is_active
                        ? { backgroundColor: 'rgba(5,150,105,0.1)', color: '#059669' }
                        : { backgroundColor: '#f4f4f5', color: '#71717a' }}>
                      {t.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/settings/care-plans/${t.id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium"
                      style={{ color: '#71717a' }}>
                      <Pencil className="h-3 w-3" /> Edit
                    </Link>
                  </td>
                </tr>
              ))}
              {(!templates || templates.length === 0) && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-sm" style={{ color: '#71717a' }}>No templates yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
