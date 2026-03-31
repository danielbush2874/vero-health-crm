'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Trash2 } from 'lucide-react'

interface Props {
  patientId: string
  patientName: string
}

export function DeletePatientButton({ patientId, patientName }: Props) {
  const router = useRouter()
  const supabase = createClient()

  async function handleDelete() {
    if (!confirm(`Are you sure you want to delete patient "${patientName}"? This action cannot be undone.`)) return

    const { error } = await supabase.from('patients').delete().eq('id', patientId)
    if (error) {
      alert(`Error deleting patient: ${error.message}`)
      return
    }
    router.refresh()
  }

  return (
    <button
      onClick={handleDelete}
      className="inline-flex items-center gap-1 text-xs font-medium transition-colors"
      style={{ color: '#888888' }}
    >
      <Trash2 className="h-3 w-3" />
      Delete
    </button>
  )
}
