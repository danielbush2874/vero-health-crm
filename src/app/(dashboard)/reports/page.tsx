import { Header } from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import Link from 'next/link'
import { TrendingUp, DollarSign, Megaphone, Users, ArrowRight } from 'lucide-react'

const reports = [
  {
    title: 'Patient Pipeline',
    description: 'Full funnel from lead to wellness: Day 1 → Day 2 → Sign-Up → Phases',
    href: '/reports/pipeline',
    icon: TrendingUp,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
  },
  {
    title: 'Revenue by Niche',
    description: 'PIF revenue breakdown by care niche and date range',
    href: '/reports/revenue',
    icon: DollarSign,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
  },
  {
    title: 'Marketing ROI',
    description: 'Cost per lead and cost per sign-up by marketing channel',
    href: '/reports/marketing',
    icon: Megaphone,
    color: 'text-orange-600',
    bg: 'bg-orange-50',
  },
]

export default function ReportsPage() {
  return (
    <>
      <Header title="Reports" description="Analytics and insights for Vero Health Center" />
      <div className="flex-1 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {reports.map(report => (
            <Link key={report.href} href={report.href}>
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardHeader>
                  <div className={`${report.bg} w-10 h-10 rounded-lg flex items-center justify-center mb-3`}>
                    <report.icon className={`h-5 w-5 ${report.color}`} />
                  </div>
                  <CardTitle className="text-base">{report.title}</CardTitle>
                  <CardDescription>{report.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <span className={`inline-flex items-center text-sm font-medium ${report.color}`}>
                    View Report <ArrowRight className="h-3.5 w-3.5 ml-1" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}
