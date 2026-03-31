import { createClient } from '@/lib/supabase/server'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

interface HeaderProps {
  title: string
  description?: string
}

const ROLE_COLORS: Record<string, { bg: string; text: string }> = {
  admin: { bg: 'rgba(0,112,243,0.15)', text: '#0070f3' },
  doctor: { bg: 'rgba(139,92,246,0.15)', text: '#a78bfa' },
  staff: { bg: 'rgba(80,227,194,0.15)', text: '#50e3c2' },
  viewer: { bg: 'rgba(136,136,136,0.15)', text: '#888888' },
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
    <header className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid #333333', backgroundColor: '#000000' }}>
      <div>
        <h1 className="text-xl font-semibold text-white">{title}</h1>
        {description && <p className="text-sm mt-0.5" style={{ color: '#888888' }}>{description}</p>}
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
            <AvatarFallback className="text-white text-xs font-semibold" style={{ backgroundColor: '#0070f3' }}>
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium hidden sm:block" style={{ color: '#888888' }}>
            {profile?.name ?? user?.email}
          </span>
        </div>
      </div>
    </header>
  )
}
