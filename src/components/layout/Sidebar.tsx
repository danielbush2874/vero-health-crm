'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Users,
  Calendar,
  ClipboardList,
  Activity,
  TrendingUp,
  BarChart3,
  Settings,
  LogOut,
  ChevronRight,
  Megaphone,
  UserCheck,
  SlidersHorizontal,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

const navItems = [
  {
    label: 'Dashboard',
    href: '/',
    icon: LayoutDashboard,
  },
  {
    label: 'Patients',
    href: '/patients',
    icon: Users,
  },
  {
    label: 'Appointments',
    href: '/appointments',
    icon: Calendar,
  },
  {
    label: 'Care Plans',
    href: '/care-plans',
    icon: ClipboardList,
  },
  {
    label: 'Care Phases',
    href: '/care-phases',
    icon: UserCheck,
  },
  {
    label: 'Daily Metrics',
    href: '/daily-metrics',
    icon: Activity,
  },
  {
    label: 'Team Activity',
    href: '/team-activity',
    icon: TrendingUp,
  },
  {
    label: 'Marketing',
    href: '/marketing',
    icon: Megaphone,
  },
  {
    label: 'Reports',
    href: '/reports',
    icon: BarChart3,
  },
  {
    label: 'Settings',
    href: '/settings',
    icon: SlidersHorizontal,
  },
]

const bottomItems = [
  {
    label: 'Admin',
    href: '/admin',
    icon: Settings,
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <aside className="flex flex-col w-64 min-h-screen shrink-0" style={{ backgroundColor: '#f4f4f5', borderRight: '1px solid #e4e4e7' }}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5" style={{ borderBottom: '1px solid #e4e4e7' }}>
        <div className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: '#3d6098' }}>
          <span className="text-white font-bold text-lg">V</span>
        </div>
        <div>
          <p className="font-semibold text-sm leading-tight" style={{ color: '#18181b' }}>Vero Health Center</p>
          <p className="text-xs leading-tight" style={{ color: '#71717a' }}>Get Your Lifestyle Back</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map((item) => {
          const isActive = item.href === '/'
            ? pathname === '/'
            : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors group',
                isActive
                  ? 'text-white'
                  : 'hover:text-zinc-900'
              )}
              style={isActive
                ? { backgroundColor: '#3d6098', color: '#ffffff' }
                : { color: '#71717a' }
              }
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {isActive && <ChevronRight className="h-3 w-3 opacity-70" />}
            </Link>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 pb-4 space-y-0.5 pt-4" style={{ borderTop: '1px solid #e4e4e7' }}>
        {bottomItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors"
            style={pathname.startsWith(item.href)
              ? { backgroundColor: '#3d6098', color: '#ffffff' }
              : { color: '#71717a' }
            }
          >
            <item.icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        ))}
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors hover:text-zinc-900"
          style={{ color: '#71717a' }}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  )
}
