import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { CarePlanTemplateForm } from '@/components/settings/CarePlanTemplateForm'
import type { Niche } from '@/lib/types/database'

export default async function NewCarePlanTemplatePage() {
  const supabase = await createClient()
  const { data } = await supabase.from('niches').select('*').eq('is_active', true).order('sort_order')
  const niches = data as Niche[] | null
  return (
    <>
      <Header title="New Care Plan Template" description="Define a reusable care plan configuration" />
      <div className="flex-1 p-6 max-w-2xl">
        <CarePlanTemplateForm allNiches={niches ?? []} />
      </div>
    </>
  )
}
