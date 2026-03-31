import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { GHLSyncManager } from '@/components/settings/GHLSyncManager'
import type { AppSetting } from '@/lib/types/database'

export default async function GHLSettingsPage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('app_settings')
    .select('*')
    .in('key', ['ghl_location_id', 'ghl_api_key'])
  const settings = data as AppSetting[] | null

  const locationId = settings?.find(s => s.key === 'ghl_location_id')?.value ?? null
  const hasApiKey = !!(settings?.find(s => s.key === 'ghl_api_key')?.value)

  return (
    <>
      <Header title="GoHighLevel Sync" description="Connect your GHL account to import contacts as patients" />
      <div className="flex-1 p-6 max-w-2xl">
        <GHLSyncManager locationId={locationId} hasApiKey={hasApiKey} />
      </div>
    </>
  )
}
