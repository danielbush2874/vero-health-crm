import { Header } from '@/components/layout/Header'
import { UserManagement } from '@/components/admin/UserManagement'

export default function AdminPage() {
  return (
    <>
      <Header title="Admin" description="Manage team members and access levels" />
      <div className="flex-1 p-6 max-w-5xl">
        <UserManagement />
      </div>
    </>
  )
}
