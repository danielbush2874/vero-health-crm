import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { format, parseISO } from 'date-fns'
import type { Profile } from '@/lib/types/database'

const ROLE_COLORS: Record<string, string> = {
  admin: 'bg-purple-100 text-purple-800',
  doctor: 'bg-blue-100 text-blue-800',
  staff: 'bg-green-100 text-green-800',
  viewer: 'bg-gray-100 text-gray-800',
}

export default async function AdminPage() {
  const supabase = await createClient()

  const { data: profilesData } = await supabase
    .from('profiles')
    .select('*')
    .order('name')
  const profiles = profilesData as Profile[] | null

  return (
    <>
      <Header title="Admin" description="Staff management and system settings" />
      <div className="flex-1 p-6 space-y-6">
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Staff Members</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-slate-50">
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Name</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Email</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Role</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Since</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {profiles?.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{p.name}</td>
                    <td className="px-4 py-3 text-slate-500">{p.email}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${ROLE_COLORS[p.role] ?? ''}`}>
                        {p.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {format(parseISO(p.created_at), 'MMM d, yyyy')}
                    </td>
                  </tr>
                ))}
                {(!profiles || profiles.length === 0) && (
                  <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-400">No staff members found. Create users in Supabase Auth.</td></tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">How to Add Staff</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-600">
            <ol className="list-decimal list-inside space-y-2">
              <li>Go to your <strong>Supabase Dashboard</strong> → Authentication → Users</li>
              <li>Click <strong>"Add User"</strong> → enter their name, email, and a temporary password</li>
              <li>In the <strong>User Metadata</strong> field, set: <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs">{`{"name": "Full Name", "role": "staff"}`}</code></li>
              <li>Valid roles: <code className="bg-slate-100 px-1 rounded text-xs">admin</code>, <code className="bg-slate-100 px-1 rounded text-xs">doctor</code>, <code className="bg-slate-100 px-1 rounded text-xs">staff</code>, <code className="bg-slate-100 px-1 rounded text-xs">viewer</code></li>
              <li>The staff member will appear here automatically after signing in</li>
            </ol>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
