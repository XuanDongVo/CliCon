import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Phone, Mail, MapPin } from 'lucide-react'

export default function Contact() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold mb-4">Liên hệ với chúng tôi</h1>
        <p className="text-gray-600 text-lg">Chúng tôi rất muốn nghe ý kiến từ bạn. Hãy gửi tin nhắn cho chúng tôi!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <Card className="p-6 text-center space-y-4">
          <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto">
            <Phone className="text-orange-600" size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Gọi cho chúng tôi</h3>
            <p className="text-gray-600">(028) 1234-5678</p>
            <p className="text-gray-600">Thứ 2 - Thứ 6: 9h - 18h</p>
          </div>
        </Card>

        <Card className="p-6 text-center space-y-4">
          <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto">
            <Mail className="text-orange-600" size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Gửi Email</h3>
            <p className="text-gray-600">info@kinbo.com</p>
            <p className="text-gray-600">support@kinbo.com</p>
          </div>
        </Card>

        <Card className="p-6 text-center space-y-4">
          <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto">
            <MapPin className="text-orange-600" size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Địa chỉ</h3>
            <p className="text-gray-600">123 Nguyễn Huệ</p>
            <p className="text-gray-600">Quận 1, TP.HCM</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Contact Form */}
        <Card className="p-8">
          <h2 className="text-2xl font-bold mb-6">Gửi tin nhắn cho chúng tôi</h2>
          <form className="space-y-4">
            <div>
              <label className="text-sm font-medium block mb-2">Họ và tên</label>
              <Input placeholder="Nhập tên của bạn" />
            </div>

            <div>
              <label className="text-sm font-medium block mb-2">Email của bạn</label>
              <Input placeholder="Nhập email của bạn" type="email" />
            </div>

            <div>
              <label className="text-sm font-medium block mb-2">Chủ đề</label>
              <Input placeholder="Nội dung về gì?" />
            </div>

            <div>
              <label className="text-sm font-medium block mb-2">Nội dung</label>
              <Textarea placeholder="Cho chúng tôi biết thêm về yêu cầu của bạn..." rows={5} />
            </div>

            <Button className="w-full bg-orange-500 hover:bg-orange-600 h-12 text-white font-semibold">
              Gửi tin nhắn
            </Button>
          </form>
        </Card>

        {/* Map / Info */}
        <div className="space-y-6">
          <Card className="h-64 bg-gray-100 flex items-center justify-center">
            <span className="text-gray-400">Vị trí bản đồ</span>
          </Card>

          <Card className="p-6 space-y-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Hỗ trợ khách hàng</h3>
              <p className="text-gray-600">(629) 555-0129</p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Giờ làm việc</h3>
              <div className="text-sm text-gray-600 space-y-1">
                <p>Thứ Hai - Thứ Sáu: 9:00 - 18:00</p>
                <p>Thứ Bảy: 10:00 - 16:00</p>
                <p>Chủ Nhật: Nghỉ</p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Liên kết nhanh</h3>
              <div className="space-y-1 text-sm">
                <p><a href="#" className="text-blue-600 hover:underline">Câu hỏi thường gặp</a></p>
                <p><a href="#" className="text-blue-600 hover:underline">Chính sách bảo mật</a></p>
                <p><a href="#" className="text-blue-600 hover:underline">Điều khoản dịch vụ</a></p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
