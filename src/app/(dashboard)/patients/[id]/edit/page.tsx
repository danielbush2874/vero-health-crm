import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { EditPatientForm } from '@/components/forms/EditPatientForm'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import type { Patient } from '@/lib/types/database'

export default async function EditPatientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data } = await supabase
    .from('patients')
    .select('*')
    .eq('id', id)
    .single()

  const patient = data as Patient | null
  if (!patient) notFound()

  return (
    <>
      <Header
        title={`Edit — ${patient.first_name} ${patient.last_name}`}
        description="Update patient information"
      />
      <div className="flex-1 p-6 max-w-3xl">
        <div className="mb-4">
          <Link
            href={`/patients/${id}`}
            className="inline-flex items-center text-sm font-medium transition-colors"
            style={{ color: '#888' }}
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Patient
          </Link>
        </div>
        <EditPatientForm patient={patient} />
      </div>
    </>
  )
}
