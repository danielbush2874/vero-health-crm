import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

async function checkAuth(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  const p = profile as { role: string } | null
  if (!['admin', 'doctor'].includes(p?.role ?? '')) return null
  return user
}

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params
  const [{ data: template }, { data: niches }] = await Promise.all([
    supabase.from('care_plan_templates').select('*').eq('id', id).single(),
    supabase.from('care_plan_template_niches').select('*').eq('template_id', id),
  ])
  return NextResponse.json({ template, niches: niches ?? [] })
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const user = await checkAuth(supabase)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const body = await request.json() as {
    template: Record<string, unknown>
    niches: { niche_id: string; default_price: number | null; default_frequency: string | null }[]
  }

  const { data: template, error } = await supabase
    .from('care_plan_templates')
    .update(body.template)
    .eq('id', id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })

  // Delete old niches and re-insert
  await supabase.from('care_plan_template_niches').delete().eq('template_id', id)

  if (body.niches && body.niches.length > 0) {
    const nicheRows = body.niches.map(n => ({ ...n, template_id: id }))
    const { error: nicheError } = await supabase.from('care_plan_template_niches').insert(nicheRows)
    if (nicheError) return NextResponse.json({ error: nicheError.message }, { status: 400 })
  }

  return NextResponse.json({ template })
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const user = await checkAuth(supabase)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const { error } = await supabase.from('care_plan_templates').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ success: true })
}
