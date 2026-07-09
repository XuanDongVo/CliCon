import { AdminDashboardSidebar } from '@/components/admin-dashboard-sidebar'
import { DashboardHeader } from '@/components/dashboard-header'
import {SellerDashboardSidebar} from "@/components/seller-dashboard-sidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen bg-background">
      <SellerDashboardSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader />
        <main className="flex-1 overflow-auto">
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
