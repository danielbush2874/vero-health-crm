import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { CarePlanTemplateForm } from '@/components/settings/CarePlanTemplateForm'
import { notFound } from 'next/navigation'
import type { CarePlanTemplate, CarePlanTemplateNiche, Niche } from '@/lib/types/database'

export default async function EditCarePlanTemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: templateData }, { data: nichesData }, { data: templateNichesData }] = await Promise.all([
    supabase.from('care_plan_templates').select('*').eq('id', id).single(),
    supabase.from('niches').select('*').eq('is_active', true).order('sort_order'),
    supabase.from('care_plan_template_niches').select('*').eq('template_id', id),
  ])

  if (!templateData) notFound()

  const template = templateData as CarePlanTemplate
  const niches = nichesData as Niche[] | null
  const templateNiches = templateNichesData as CarePlanTemplateNiche[] | null

  return (
    <>
      <Header title="Edit Care Plan Template" description={template.name} />
      <div className="flex-1 p-6 max-w-2xl">
        <CarePlanTemplateForm
          template={template}
          templateNiches={templateNiches ?? []}
          allNiches={niches ?? []}
        />
      </div>
    </>
  )
}
