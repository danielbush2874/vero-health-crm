import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TeamActivityForm } from '@/components/forms/TeamActivityForm'
import { format, parseISO } from 'date-fns'
import type { TeamMemberActivity } from '@/lib/types/database'

type ActivityWithProfile = TeamMemberActivity & { profiles: { name: string } | null }

export default async function TeamActivityPage() {
  const supabase = await createClient()

  const [{ data: activityData }, { data: staffData }] = await Promise.all([
    supabase
      .from('team_member_activity')
      .select(`*, profiles(name)`)
      .order('date', { ascending: false })
      .limit(50),
    supabase.from('profiles').select('id, name').order('name'),
  ])
  const activity = activityData as ActivityWithProfile[] | null
  const staff = staffData as { id: string; name: string }[] | null

  return (
    <>
      <Header title="Team Activity (TM Data)" description="Daily team member activity tracking" />
      <div className="flex-1 p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <TeamActivityForm staff={staff ?? []} />

          </div>

          <div className="lg:col-span-2">
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Recent Team Activity</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-slate-50">
                        <th className="text-left px-3 py-2.5 font-medium text-slate-600 text-xs">Date</th>
                        <th className="text-left px-3 py-2.5 font-medium text-slate-600 text-xs">Employee</th>
                        <th className="text-right px-3 py-2.5 font-medium text-slate-600 text-xs">Adjustments</th>
                        <th className="text-right px-3 py-2.5 font-medium text-slate-600 text-xs">Re-evals</th>
                        <th className="text-right px-3 py-2.5 font-medium text-slate-600 text-xs">HT Completed</th>
                        <th className="text-right px-3 py-2.5 font-medium text-slate-600 text-xs">Google Reviews</th>
                        <th className="text-right px-3 py-2.5 font-medium text-slate-600 text-xs">GoH Sold</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activity?.map(a => {
                        const profile = a.profiles
                        return (
                          <tr key={a.id} className="hover:bg-slate-50">
                            <td className="px-3 py-2.5 text-slate-700">{format(parseISO(a.date), 'MMM d')}</td>
                            <td className="px-3 py-2.5 font-medium text-slate-900">{profile?.name ?? '—'}</td>
                            <td className="px-3 py-2.5 text-right text-slate-500">{a.adjustments ?? 0}</td>
                            <td className="px-3 py-2.5 text-right text-slate-500">{a.re_evals ?? 0}</td>
                            <td className="px-3 py-2.5 text-right text-slate-500">{a.ht_completed ?? 0}</td>
                            <td className="px-3 py-2.5 text-right text-slate-500">{a.google_reviews_asked ?? 0}</td>
                            <td className="px-3 py-2.5 text-right text-slate-500">{a.gift_of_health_sold ?? 0}</td>
                          </tr>
                        )
                      })}
                      {(!activity || activity.length === 0) && (
                        <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No activity logged yet.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  )
}
