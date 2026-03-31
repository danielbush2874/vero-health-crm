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

export async function GET() {
  const supabase = await createClient()
  const { data } = await supabase.from('care_plan_templates').select('*').order('sort_order')
  return NextResponse.json({ templates: data ?? [] })
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const user = await checkAuth(supabase)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json() as {
    template: Record<string, unknown>
    niches: { niche_id: string; default_price: number | null; default_frequency: string | null }[]
  }

  const { data: template, error } = await supabase
    .from('care_plan_templates')
    .insert(body.template)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })

  if (body.niches && body.niches.length > 0) {
    const nicheRows = body.niches.map(n => ({ ...n, template_id: (template as { id: string }).id }))
    const { error: nicheError } = await supabase.from('care_plan_template_niches').insert(nicheRows)
    if (nicheError) return NextResponse.json({ error: nicheError.message }, { status: 400 })
  }

  return NextResponse.json({ template })
}
