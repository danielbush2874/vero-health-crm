import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import type { AppSetting } from '@/lib/types/database'

export async function POST() {
  const supabase = await createClient()

  const { data } = await supabase
    .from('app_settings')
    .select('*')
    .in('key', ['ghl_location_id', 'ghl_api_key'])
  const settings = data as AppSetting[] | null

  const locationId = settings?.find(s => s.key === 'ghl_location_id')?.value
  const apiKey = settings?.find(s => s.key === 'ghl_api_key')?.value

  if (!locationId || !apiKey) {
    return NextResponse.json({ error: 'GHL credentials not configured' }, { status: 400 })
  }

  try {
    const res = await fetch(
      `https://services.leadconnectorhq.com/contacts/?locationId=${locationId}&limit=100`,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Version: '2021-07-28',
        },
      }
    )

    if (!res.ok) {
      const text = await res.text()
      return NextResponse.json({ error: `GHL returned ${res.status}: ${text}` }, { status: 400 })
    }

    const json = await res.json() as {
      contacts?: {
        id: string
        firstName: string
        lastName: string
        email: string
        phone: string
        source: string
      }[]
    }

    const contacts = json.contacts ?? []
    let imported = 0
    let skipped = 0

    for (const contact of contacts) {
      const { error } = await supabase.from('patients').insert({
        first_name: contact.firstName || 'Unknown',
        last_name: contact.lastName || '',
        reference_type: contact.source || null,
        skip_day_1: false,
      })

      if (error) {
        skipped++
      } else {
        imported++
      }
    }

    return NextResponse.json({ imported, skipped })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
