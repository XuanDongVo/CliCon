'use client'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card } from '@/components/ui/card'
import { Users, ShoppingCart, TrendingUp, Clock } from 'lucide-react'

const salesData = [
  { name: '5k', value: 20 },{ name: '10k', value: 35 },{ name: '15k', value: 28 },{ name: '20k', value: 50 },
  { name: '25k', value: 42 },{ name: '30k', value: 38 },{ name: '35k', value: 55 },{ name: '40k', value: 48 },
  { name: '45k', value: 62 },{ name: '50k', value: 45 },{ name: '55k', value: 70 },{ name: '60k', value: 58 },
]

const dealsData = [
  { product: 'Đồng hồ Bạch Kim Cao Cấp', location: '96 Nguyễn Huệ, Q.1', dateTime: '12.09.2026 - 12:53', piece: '423', amount: '856.375.000đ', status: 'Đã giao' },
  { product: 'Hệ thống Âm thanh đặt biệt', location: '124 Lê Lợi, Q.3', dateTime: '15.09.2026 - 09:15', piece: '12', amount: '211.250.000đ', status: 'Đang xử lý' },
]

const stats = [
  { label: 'Người dùng VIP', value: '40.689', change: '8,5% Tăng so với hôm qua', icon: Users, positive: true, color: 'bg-blue-50 text-blue-600 border-blue-100' },
  { label: 'Tổng đơn hàng', value: '10.293', change: '1,3% Tăng so với tuần trước', icon: ShoppingCart, positive: true, color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
  { label: 'Tổng doanh thu', value: '2.225.000.000đ', change: '4,3% Giảm so với hôm qua', icon: TrendingUp, positive: false, color: 'bg-primary/5 text-primary border-primary/10' },
  { label: 'Đơn chờ xử lý', value: '2.040', change: '1,8% Tăng so với hôm qua', icon: Clock, positive: true, color: 'bg-amber-50 text-amber-600 border-amber-100' },
]

export default function AdminDashboard() {
  return (
    <div className="space-y-8 p-2">
      <div><h1 className="text-2xl font-bold text-foreground tracking-tight">Bảng điều khiển người bán</h1><p className="text-muted-foreground text-sm mt-1">Tổng quan hiệu suất cửa hàng</p></div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="p-5 bg-white border-border rounded-2xl shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div><p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">{s.label}</p><p className="text-3xl font-bold text-foreground">{s.value}</p></div>
                <div className={`p-2.5 rounded-xl border ${s.color}`}><Icon size={20} /></div>
              </div>
              <p className={`text-xs font-medium flex items-center gap-1 ${s.positive ? 'text-emerald-600' : 'text-red-500'}`}>
                <TrendingUp size={14} className={s.positive ? '' : 'rotate-180'} />{s.change}
              </p>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="p-6 bg-white border-border rounded-2xl shadow-sm">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-lg font-bold tracking-tight text-foreground">Tổng quan doanh số</h2>
              <select className="text-sm px-3 py-1.5 border border-border bg-muted/30 rounded-xl text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary/40">
                <option>Tháng 10, 2026</option><option>Tháng 11, 2026</option><option>Tháng 12, 2026</option>
              </select>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={salesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs><linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="hsl(15, 60%, 55%)" stopOpacity={0.2} /><stop offset="95%" stopColor="hsl(15, 60%, 55%)" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(30, 15%, 90%)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'hsl(0, 0%, 42%)' }} axisLine={false} tickLine={false} dy={10} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(0, 0%, 42%)' }} axisLine={false} tickLine={false} dx={-10} />
                <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid hsl(30, 15%, 90%)', borderRadius: '12px', color: 'hsl(0, 0%, 10%)', boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }} itemStyle={{ color: 'hsl(15, 60%, 55%)' }} />
                <Area type="monotone" dataKey="value" stroke="hsl(15, 60%, 55%)" strokeWidth={2.5} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </div>
        <div>
          <Card className="p-6 bg-white border-border rounded-2xl shadow-sm h-full flex flex-col">
            <h3 className="text-lg font-bold tracking-tight text-foreground mb-6">Tóm tắt tài chính</h3>
            <div className="space-y-5 flex-1">
              {[{l:'Tổng doanh thu',v:'1.130.850.000đ'},{l:'Tổng chi phí',v:'310.800.000đ'},{l:'Lợi nhuận ròng',v:'820.050.000đ',c:'text-emerald-600'},{l:'Tỉ lệ lợi nhuận',v:'72,5%',c:'text-primary'}].map((f)=>(
                <div key={f.l} className="flex justify-between items-end pb-4 border-b border-border last:border-0">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{f.l}</span>
                  <span className={`text-xl font-bold ${f.c || 'text-foreground'}`}>{f.v}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Card className="p-0 overflow-hidden bg-white border-border rounded-2xl shadow-sm">
        <div className="flex justify-between items-center p-6 border-b border-border">
          <h2 className="text-lg font-bold tracking-tight text-foreground">Giao dịch gần đây</h2>
          <button className="text-sm text-primary font-medium hover:underline">Xem tất cả</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-muted/30 border-b border-border">
              <tr>{['Sản phẩm','Địa chỉ','Ngày & Giờ','SL','Số tiền','Trạng thái'].map((h)=>(<th key={h} className="px-6 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">{h}</th>))}</tr>
            </thead>
            <tbody className="divide-y divide-border">
              {dealsData.map((deal, i) => (
                <tr key={i} className="hover:bg-accent/30 transition-colors">
                  <td className="px-6 py-4"><div className="flex items-center gap-4"><div className="w-10 h-10 bg-muted/50 rounded-xl flex-shrink-0 border border-border" /><span className="text-sm font-semibold text-foreground">{deal.product}</span></div></td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{deal.location}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{deal.dateTime}</td>
                  <td className="px-6 py-4 text-sm font-medium text-foreground">{deal.piece}</td>
                  <td className="px-6 py-4 text-sm font-bold text-primary">{deal.amount}</td>
                  <td className="px-6 py-4"><span className={`px-3 py-1 text-xs font-semibold rounded-full ${deal.status === 'Đã giao' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-primary/5 text-primary border border-primary/10'}`}>{deal.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
