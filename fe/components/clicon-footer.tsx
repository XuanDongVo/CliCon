import Link from 'next/link'
import { Facebook, Twitter, Instagram, Youtube } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export function CliconFooter() {
  return (
    <footer className="bg-neutral-900 text-white">
      {/* Newsletter banner */}
      <div className="border-b border-white/10">
        <div className="max-w-[1400px] mx-auto px-6 py-14 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <h3 className="text-2xl font-bold tracking-tight">Luôn cập nhật</h3>
            <p className="text-white/40 mt-1 text-sm">Đăng ký nhận thông tin ưu đãi và sản phẩm mới.</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <Input placeholder="Địa chỉ email của bạn" className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-full h-12 min-w-[300px] focus-visible:ring-white/20" />
            <Button className="bg-white text-neutral-900 hover:bg-neutral-100 rounded-full h-12 px-8 font-semibold">Đăng ký</Button>
          </div>
        </div>
      </div>

      {/* Main footer grid */}
      <div className="max-w-[1400px] mx-auto px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-10">
          {/* Brand — spans 4 */}
          <div className="col-span-2 md:col-span-4">
            <h3 className="text-2xl font-black tracking-[0.3em] uppercase mb-6">Clicon</h3>
            <p className="text-white/30 text-sm leading-relaxed max-w-xs">
              Điểm đến thương mại điện tử cao cấp dành cho người mua sành điệu. Cam kết chất lượng.
            </p>
            <div className="flex gap-3 mt-8">
              {[Facebook, Twitter, Instagram, Youtube].map((Icon, i) => (
                <button key={i} className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:bg-white/10 hover:text-white transition-all">
                  <Icon size={16} />
                </button>
              ))}
            </div>
          </div>

          {/* Links — spans 2 each */}
          <div className="col-span-1 md:col-span-2">
            <h4 className="text-[11px] font-bold tracking-[0.3em] text-white/30 uppercase mb-6">Cửa hàng</h4>
            <ul className="text-sm text-white/40 space-y-3">
              {['Hàng mới','Bán chạy','Giảm giá','Bộ sưu tập','Thẻ quà tặng'].map((l)=>(<li key={l}><Link href="#" className="hover:text-white transition-colors">{l}</Link></li>))}
            </ul>
          </div>
          <div className="col-span-1 md:col-span-2">
            <h4 className="text-[11px] font-bold tracking-[0.3em] text-white/30 uppercase mb-6">Hỗ trợ</h4>
            <ul className="text-sm text-white/40 space-y-3">
              {['Liên hệ','Câu hỏi thường gặp','Vận chuyển','Đổi trả','Theo dõi đơn hàng'].map((l)=>(<li key={l}><Link href="#" className="hover:text-white transition-colors">{l}</Link></li>))}
            </ul>
          </div>
          <div className="col-span-1 md:col-span-2">
            <h4 className="text-[11px] font-bold tracking-[0.3em] text-white/30 uppercase mb-6">Công ty</h4>
            <ul className="text-sm text-white/40 space-y-3">
              {['Giới thiệu','Tuyển dụng','Báo chí','Blog','Liên kết'].map((l)=>(<li key={l}><Link href="#" className="hover:text-white transition-colors">{l}</Link></li>))}
            </ul>
          </div>
          <div className="col-span-1 md:col-span-2">
            <h4 className="text-[11px] font-bold tracking-[0.3em] text-white/30 uppercase mb-6">Liên hệ</h4>
            <div className="text-sm text-white/40 space-y-3">
              <p>(028) 1234-5678</p>
              <p>info@clicon.vn</p>
              <p>123 Nguyễn Huệ,<br/>Quận 1, TP.HCM</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="max-w-[1400px] mx-auto px-6 py-6 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-white/20">
          <p>© 2026 Clicon. Bản quyền thuộc về Clicon.</p>
          <div className="flex gap-6">
            <Link href="#" className="hover:text-white/50 transition-colors">Chính sách bảo mật</Link>
            <Link href="#" className="hover:text-white/50 transition-colors">Điều khoản</Link>
            <Link href="#" className="hover:text-white/50 transition-colors">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
