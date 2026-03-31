'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      router.push('/')
      router.refresh()
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#ffffff' }}>
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="h-12 w-12 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: '#3d6098' }}>
            <span className="text-white text-xl font-bold">V</span>
          </div>
          <h1 className="text-2xl font-bold" style={{ color: '#18181b' }}>Vero Health Center</h1>
          <p className="text-sm mt-1" style={{ color: '#71717a' }}>Sign in to the staff portal</p>
        </div>

        {/* Card */}
        <div className="rounded-xl p-6" style={{ backgroundColor: '#ffffff', border: '1px solid #e4e4e7' }}>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium" style={{ color: '#18181b' }}>Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@verohealthcenter.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="h-9"
                style={{ backgroundColor: '#ffffff', border: '1px solid #e4e4e7', color: '#18181b' }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium" style={{ color: '#18181b' }}>Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="h-9"
                style={{ backgroundColor: '#ffffff', border: '1px solid #e4e4e7', color: '#18181b' }}
              />
            </div>
            {error && (
              <p className="text-sm px-3 py-2 rounded-md" style={{ color: '#dc2626', backgroundColor: '#fef2f2', border: '1px solid rgba(220,38,38,0.2)' }}>
                {error}
              </p>
            )}
            <Button
              type="submit"
              className="w-full font-medium h-9"
              style={{ backgroundColor: '#3d6098', color: '#ffffff' }}
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
