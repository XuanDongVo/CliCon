'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Package,
  User,
  Inbox,
  FileBox,
  Store,
  MessageSquareWarning,
  LogOut,
  Gavel,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/admin' },
  { icon: Package, label: 'Sản phẩm', href: '/admin/products' },
  { icon: FileBox, label: 'Duyệt sản phẩm', href: '/admin/product-approval' },
  { icon: Gavel, label: 'Đấu giá', href: '/admin/auctions' },
  { icon: User, label: 'Quản lý tài khoản', href: '/admin/account' },
  { icon: Store, label: 'Duyệt người bán', href: '/admin/seller-approval' },
  { icon: MessageSquareWarning, label: 'Khiếu nại', href: '/admin/complaints' },
  { icon: Inbox, label: 'Tin nhắn', href: '/admin/inbox' },
]

export function AdminDashboardSidebar() {
  const pathname = usePathname()
  const { logout } = useAuth()

  return (
    <div className="w-60 bg-white border-r border-border h-screen sticky top-0 overflow-y-auto shadow-sm">
      <div className="p-6 border-b border-border flex items-center justify-center" />

      <nav className="p-4">
        <div className="space-y-1 mb-8">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 font-medium text-sm',
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                )}
              >
                <Icon size={18} className={isActive ? 'text-primary' : ''} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>

      <div className="absolute bottom-0 left-0 right-0 p-4 space-y-1 border-t border-border bg-white">
        <button
          onClick={() => logout()}
          className="w-full flex items-center gap-3 px-4 py-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors text-sm"
        >
          <LogOut size={18} />
          <span className="font-medium">Đăng xuất</span>
        </button>
      </div>
    </div>
  )
}
