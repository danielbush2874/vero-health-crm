import { Header } from '@/components/layout/Header'
import Link from 'next/link'
import { SlidersHorizontal, FileText, Zap } from 'lucide-react'

const sections = [
  {
    href: '/settings/niches',
    icon: SlidersHorizontal,
    title: 'Treatment Niches',
    description: 'Manage niche types like Neuropathy, Chiropractic, Hormones. Add, edit, or deactivate niches used across care plans and appointments.',
  },
  {
    href: '/settings/care-plans',
    icon: FileText,
    title: 'Care Plan Templates',
    description: 'Create reusable care plan templates that define which niches are included and default pricing. Assign templates to patients when they sign up.',
  },
  {
    href: '/settings/gohighlevel',
    icon: Zap,
    title: 'GoHighLevel Sync',
    description: 'Connect your GoHighLevel account to import contacts as patients and sync appointment data.',
  },
]

export default function SettingsPage() {
  return (
    <>
      <Header title="Settings" description="Configure niches, care plan templates, and integrations" />
      <div className="flex-1 p-6 max-w-3xl">
        <div className="grid gap-4">
          {sections.map(s => (
            <Link
              key={s.href}
              href={s.href}
              className="flex items-start gap-4 p-5 rounded-lg border transition-colors hover:bg-zinc-50"
              style={{ borderColor: '#e4e4e7', backgroundColor: '#ffffff' }}
            >
              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: '#f4f4f5' }}>
                <s.icon className="h-5 w-5" style={{ color: '#3d6098' }} />
              </div>
              <div>
                <p className="font-semibold text-sm" style={{ color: '#18181b' }}>{s.title}</p>
                <p className="text-sm mt-0.5" style={{ color: '#71717a' }}>{s.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}
