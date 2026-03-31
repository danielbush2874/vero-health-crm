import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import type { AppSetting } from '@/lib/types/database'

export async function GET() {
  const supabase = await createClient()

  const { data } = await supabase
    .from('app_settings')
    .select('*')
    .in('key', ['ghl_location_id', 'ghl_api_key'])
  const settings = data as AppSetting[] | null

  const locationId = settings?.find(s => s.key === 'ghl_location_id')?.value
  const apiKey = settings?.find(s => s.key === 'ghl_api_key')?.value

  if (!locationId || !apiKey) {
    return NextResponse.json({ success: false, error: 'GHL credentials not configured' })
  }

  try {
    const res = await fetch(
      `https://services.leadconnectorhq.com/contacts/?locationId=${locationId}&limit=1`,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Version: '2021-07-28',
        },
      }
    )

    if (res.ok) {
      return NextResponse.json({ success: true, message: 'Connected' })
    } else {
      const text = await res.text()
      return NextResponse.json({ success: false, error: `GHL returned ${res.status}: ${text}` })
    }
  } catch (err) {
    return NextResponse.json({ success: false, error: String(err) })
  }
}
