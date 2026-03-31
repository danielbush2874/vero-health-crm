import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  const p = profile as { role: string } | null
  if (p?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await request.json() as { location_id?: string; api_key?: string }
  const now = new Date().toISOString()

  const upserts: { key: string; value: string; updated_at: string }[] = []

  if (body.location_id !== undefined) {
    upserts.push({ key: 'ghl_location_id', value: body.location_id, updated_at: now })
  }
  if (body.api_key && body.api_key.trim() !== '') {
    upserts.push({ key: 'ghl_api_key', value: body.api_key.trim(), updated_at: now })
  }

  if (upserts.length === 0) return NextResponse.json({ success: true })

  const { error } = await supabase.from('app_settings').upsert(upserts, { onConflict: 'key' })
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ success: true })
}
