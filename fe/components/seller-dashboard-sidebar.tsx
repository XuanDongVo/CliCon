'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Package,
  Inbox,
  ShoppingCart,
  Store,
  Boxes,
  LogOut,
  Gavel,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/seller' },
  { icon: Package, label: 'Sản phẩm', href: '/seller/products' },
  { icon: Boxes, label: 'Sản phẩm chờ duyệt', href: '/seller/waiting-approval' },
  { icon: Gavel, label: 'Tạo phiên đấu giá', href: '/seller/auction/create' },
  { icon: ShoppingCart, label: 'Danh sách đơn đấu giá', href: '/seller/auction/orders' },
  { icon: Store, label: 'Quản lý tài khoản', href: '/seller/profile' },
  { icon: Inbox, label: 'Tin nhắn', href: '/seller/chat' },
]

function isMenuActive(pathname: string, href: string) {
  if (href === '/seller') {
    return pathname === href
  }

  return pathname === href || pathname.startsWith(`${href}/`)
}

export function SellerDashboardSidebar() {
  const pathname = usePathname()
  const { logout } = useAuth()

  return (
    <div className="w-60 bg-white border-r border-border h-screen sticky top-0 overflow-y-auto shadow-sm">
      <div className="p-6 border-b border-border flex items-center justify-center" />

      <nav className="p-4 pb-24">
        <div className="space-y-1 mb-8">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = isMenuActive(pathname, item.href)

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
