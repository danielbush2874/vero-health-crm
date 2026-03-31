import { createClient } from '@/lib/supabase/server'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

interface HeaderProps {
  title: string
  description?: string
}

const ROLE_COLORS: Record<string, { bg: string; text: string }> = {
  admin: { bg: 'rgba(61,96,152,0.15)', text: '#3d6098' },
  doctor: { bg: 'rgba(124,58,237,0.15)', text: '#7c3aed' },
  staff: { bg: 'rgba(5,150,105,0.15)', text: '#059669' },
  viewer: { bg: '#f4f4f5', text: '#71717a' },
}

export async function Header({ title, description }: HeaderProps) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let profile: { name: string; role: string } | null = null
  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('name, role')
      .eq('id', user.id)
      .single()
    profile = data as { name: string; role: string } | null
  }

  const initials = profile?.name
    ? profile.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U'

  const roleColor = profile?.role ? (ROLE_COLORS[profile.role] ?? ROLE_COLORS.viewer) : null

  return (
    <header className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid #e4e4e7', backgroundColor: '#ffffff' }}>
      <div>
        <h1 className="text-xl font-semibold" style={{ color: '#18181b' }}>{title}</h1>
        {description && <p className="text-sm mt-0.5" style={{ color: '#71717a' }}>{description}</p>}
      </div>
      <div className="flex items-center gap-3">
        {profile && roleColor && (
          <span
            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize"
            style={{ backgroundColor: roleColor.bg, color: roleColor.text }}
          >
            {profile.role}
          </span>
        )}
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-white text-xs font-semibold" style={{ backgroundColor: '#3d6098' }}>
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium hidden sm:block" style={{ color: '#71717a' }}>
            {profile?.name ?? user?.email}
          </span>
        </div>
      </div>
    </header>
  )
}
