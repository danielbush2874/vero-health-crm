import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { NicheManager } from '@/components/settings/NicheManager'
import type { Niche } from '@/lib/types/database'

export default async function NichesPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('niches').select('*').order('sort_order')
  const niches = data as Niche[] | null
  return (
    <>
      <Header title="Treatment Niches" description="Manage the niche types available for care plans and appointments" />
      <div className="flex-1 p-6 max-w-3xl">
        <NicheManager initialNiches={niches ?? []} />
      </div>
    </>
  )
}
