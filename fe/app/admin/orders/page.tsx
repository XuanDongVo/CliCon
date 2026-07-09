'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronDown } from 'lucide-react'

const ordersList = [
  { id: 'ORD-001', customer: 'John Doe', date: '2026-02-14', amount: '$1,234.00', status: 'Delivered', type: 'Electronic' },
  { id: 'ORD-002', customer: 'Jane Smith', date: '2026-02-13', amount: '$856.50', status: 'Processing', type: 'Book' },
  { id: 'ORD-003', customer: 'Mike Johnson', date: '2026-02-12', amount: '$2,340.00', status: 'Pending', type: 'Medicine' },
  { id: 'ORD-004', customer: 'Sarah Williams', date: '2026-02-11', amount: '$567.20', status: 'Delivered', type: 'Mobile' },
  { id: 'ORD-005', customer: 'Tom Brown', date: '2026-02-10', amount: '$4,521.00', status: 'Rejected', type: 'Watch' },
]

const statusColors = {
  Delivered: 'bg-green-100 text-green-800',
  Processing: 'bg-blue-100 text-blue-800',
  Pending: 'bg-yellow-100 text-yellow-800',
  Rejected: 'bg-red-100 text-red-800',
}

export default function Orders() {
  const [filters, setFilters] = useState({
    orderType: 'All',
    orderStatus: 'All',
    date: 'This Month',
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Order Lists</h1>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="text-sm font-medium text-foreground block mb-2">Order Type</label>
          <div className="relative">
            <select
              value={filters.orderType}
              onChange={(e) => setFilters({ ...filters, orderType: e.target.value })}
              className="w-full px-4 py-2 border border-border rounded bg-background text-foreground appearance-none"
            >
              <option>All</option>
              <option>Electronic</option>
              <option>Book</option>
              <option>Medicine</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" size={18} />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-foreground block mb-2">Order Status</label>
          <div className="relative">
            <select
              value={filters.orderStatus}
              onChange={(e) => setFilters({ ...filters, orderStatus: e.target.value })}
              className="w-full px-4 py-2 border border-border rounded bg-background text-foreground appearance-none"
            >
              <option>All</option>
              <option>Delivered</option>
              <option>Processing</option>
              <option>Pending</option>
              <option>Rejected</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" size={18} />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-foreground block mb-2">Date Range</label>
          <div className="relative">
            <select
              value={filters.date}
              onChange={(e) => setFilters({ ...filters, date: e.target.value })}
              className="w-full px-4 py-2 border border-border rounded bg-background text-foreground appearance-none"
            >
              <option>This Month</option>
              <option>Last Month</option>
              <option>Last 3 Months</option>
              <option>This Year</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" size={18} />
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Order ID</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Customer</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Date</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Amount</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Type</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Status</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Action</th>
              </tr>
            </thead>
            <tbody>
              {ordersList.map((order, i) => (
                <tr key={i} className="border-b border-border hover:bg-muted/50">
                  <td className="px-6 py-4 text-sm font-medium text-foreground">{order.id}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{order.customer}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{order.date}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-foreground">{order.amount}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{order.type}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${statusColors[order.status as keyof typeof statusColors]}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <Button variant="outline" size="sm">
                      View
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t border-border flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Showing 1-5 of 50</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">Previous</Button>
            {[1, 2, 3].map((page) => (
              <Button
                key={page}
                variant={page === 1 ? 'default' : 'outline'}
                size="sm"
              >
                {page}
              </Button>
            ))}
            <Button variant="outline" size="sm">Next</Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
