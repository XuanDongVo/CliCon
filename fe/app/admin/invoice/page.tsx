import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Printer, Send } from 'lucide-react'

export default function Invoice() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Invoice</h1>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Printer size={18} />
            Print
          </Button>
          <Button className="gap-2">
            <Send size={18} />
            Send
          </Button>
        </div>
      </div>

      <Card className="p-12 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-start mb-12">
          <div>
            <h2 className="text-3xl font-bold text-foreground">Invoice</h2>
            <p className="text-muted-foreground mt-2">Invoice #INV-2026-001</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold mb-4">
              <span className="text-primary">Dash</span>
              <span className="text-foreground">Stack</span>
            </div>
            <p className="text-sm text-muted-foreground">Invoice Date: 12 Nov 2026</p>
            <p className="text-sm text-muted-foreground">Due Date: 25 Dec 2026</p>
          </div>
        </div>

        {/* From/To */}
        <div className="grid grid-cols-2 gap-8 mb-12 pb-12 border-b">
          <div>
            <p className="text-sm font-semibold text-muted-foreground uppercase mb-2">Invoice From</p>
            <p className="font-semibold text-foreground">Virginia Walker</p>
            <p className="text-sm text-muted-foreground">9694 Krajcik Locks Suite 635</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-muted-foreground uppercase mb-2">Invoice To</p>
            <p className="font-semibold text-foreground">Austin Miller</p>
            <p className="text-sm text-muted-foreground">Brookview</p>
          </div>
        </div>

        {/* Items Table */}
        <table className="w-full mb-12">
          <thead>
            <tr className="border-b-2 border-border bg-muted/50">
              <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Serial No.</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Description</th>
              <th className="px-4 py-3 text-center text-sm font-semibold text-foreground">Quantity</th>
              <th className="px-4 py-3 text-center text-sm font-semibold text-foreground">Base Cost</th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-foreground">Total Cost</th>
            </tr>
          </thead>
          <tbody>
            {[
              { serial: 1, desc: 'Children Toy', qty: 2, base: '$20', total: '$80' },
              { serial: 2, desc: 'Makeup', qty: 2, base: '$50', total: '$100' },
              { serial: 3, desc: 'Asus Laptop', qty: 5, base: '$100', total: '$500' },
              { serial: 4, desc: 'Iphone X', qty: 4, base: '$1000', total: '$4000' },
            ].map((item, i) => (
              <tr key={i} className="border-b border-border">
                <td className="px-4 py-3 text-sm text-foreground">{item.serial}</td>
                <td className="px-4 py-3 text-sm text-foreground">{item.desc}</td>
                <td className="px-4 py-3 text-center text-sm text-foreground">{item.qty}</td>
                <td className="px-4 py-3 text-center text-sm text-foreground">{item.base}</td>
                <td className="px-4 py-3 text-right text-sm text-foreground">{item.total}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Summary */}
        <div className="flex justify-end mb-12">
          <div className="w-80 space-y-2">
            <div className="flex justify-between text-sm py-2">
              <span className="text-muted-foreground">Sub Total</span>
              <span className="font-medium">$4,680</span>
            </div>
            <div className="flex justify-between text-sm py-2 border-b-2 border-border pb-2">
              <span className="text-muted-foreground">Discount</span>
              <span className="font-medium">-$200</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-2">
              <span>Total</span>
              <span className="text-primary">$4,680</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center pt-8 border-t">
          <p className="text-sm text-muted-foreground">Thank you for your business. Payment terms: Net 30 days.</p>
          <p className="text-xs text-muted-foreground mt-2">© 2026 DashStack. All rights reserved.</p>
        </div>
      </Card>
    </div>
  )
}
