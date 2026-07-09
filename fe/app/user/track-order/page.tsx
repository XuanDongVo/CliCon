import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Check, Clock, Truck, MapPin } from 'lucide-react'

export default function TrackOrder() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Theo dõi đơn hàng</h1>

      {/* Search Form */}
      <Card className="p-6 mb-8">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium block mb-2">Nhập mã đơn hàng</label>
            <div className="flex gap-2">
              <Input placeholder="e.g., ORD-2026-12345" className="flex-1" />
              <Button className="bg-orange-500 hover:bg-orange-600">Theo dõi đơn</Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Order Status */}
      <Card className="p-6 mb-8">
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Order #ORD-2026-12345</h2>
          <p className="text-gray-600">Dự kiến giao: 18 tháng 2, 2026</p>
        </div>

        {/* Timeline */}
        <div className="space-y-6">
          {/* Processing */}
          <div className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white">
                <Check size={20} />
              </div>
              <div className="w-1 h-16 bg-green-500 mt-2" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Đã xác nhận đơn hàng</p>
              <p className="text-sm text-gray-600">12 tháng 2, 2026 lúc 10:30</p>
              <p className="text-sm text-gray-500 mt-1">Đơn hàng của bạn đã được xác nhận và đang chuẩn bị</p>
            </div>
          </div>

          {/* Shipped */}
          <div className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white">
                <Check size={20} />
              </div>
              <div className="w-1 h-16 bg-green-500 mt-2" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Đã gửi hàng</p>
              <p className="text-sm text-gray-600">14 tháng 2, 2026 lúc 14:45</p>
              <p className="text-sm text-gray-500 mt-1">Đơn hàng đã được gửi với mã vận đơn 1Z999AA10123456784</p>
            </div>
          </div>

          {/* In Transit */}
          <div className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white">
                <Truck size={20} />
              </div>
              <div className="w-1 h-16 bg-gray-300 mt-2" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Đang vận chuyển</p>
              <p className="text-sm text-gray-600">Từ 15 tháng 2, 2026</p>
              <p className="text-sm text-gray-500 mt-1">Kiện hàng đang trên đường đến địa chỉ của bạn</p>
            </div>
          </div>

          {/* Delivery */}
          <div className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center text-gray-600">
                <MapPin size={20} />
              </div>
            </div>
            <div>
              <p className="font-semibold text-gray-900">Đang giao hàng</p>
              <p className="text-sm text-gray-600">Dự kiến 18 tháng 2, 2026</p>
              <p className="text-sm text-gray-500 mt-1">Kiện hàng sẽ được giao trong hôm nay</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Order Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Địa chỉ giao hàng</h3>
          <div className="text-sm text-gray-600 space-y-1">
            <p>Nguyễn Văn A</p>
            <p>123 Nguyễn Huệ</p>
            <p>Quận 1, TP.HCM</p>
            <p>Việt Nam</p>
            <p>(028) 1234-5678</p>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold mb-4">Tóm tắt đơn hàng</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Tạm tính:</span>
              <span>21.742.500đ</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Vận chuyển:</span>
              <span>625.000đ</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Thuế:</span>
              <span>2.237.500đ</span>
            </div>
            <div className="border-t pt-2 flex justify-between font-semibold">
              <span>Tổng cộng:</span>
              <span className="text-orange-500">24.605.000đ</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Items */}
      <Card className="p-6 mt-6">
        <h3 className="font-semibold mb-4">Sản phẩm đã đặt</h3>
        <div className="space-y-3">
          {[
            { name: 'Màn hình Gaming Pro', qty: 1, price: '9.975.000đ' },
            { name: 'Tai nghe không dây', qty: 2, price: '14.950.000đ' },
          ].map((item, i) => (
            <div key={i} className="flex gap-4 pb-3 border-b last:border-0">
              <div className="w-16 h-16 bg-gray-100 rounded" />
              <div className="flex-1">
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-gray-600">Số lượng: {item.qty}</p>
              </div>
              <div className="font-semibold">{item.price}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
