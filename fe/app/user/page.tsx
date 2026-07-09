import Link from "next/link";
import {productService} from "@/services/product";
import ProductCarousel from "@/components/product/product-carousel";
import {SectionProps} from "@/types/product";
import {Button} from "@/components/ui/button";
import {ArrowRight, ArrowUpRight} from "lucide-react";

function ProductSection({title, products}: SectionProps) {
	if (products.length === 0) return null;
	return (
		<section>
			<div className="flex items-end justify-between mb-8">
				<div>
					<p className="text-[11px] uppercase tracking-[0.3em] text-neutral-400 font-medium mb-2">{title === "Bán chạy nhất" ? "Lựa chọn phổ biến" : title === "Mới nhất" ? "Vừa ra mắt" : "Xu hướng"}</p>
					<h2 className="text-3xl font-bold text-neutral-900 tracking-tight">{title}</h2>
				</div>
				<Link href="/user/products" className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors flex items-center gap-1 group">
					Xem tất cả <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"/>
				</Link>
			</div>
			<ProductCarousel products={products} showNextPrev={true}/>
		</section>
	);
}

export default async function ShopHome() {
	try {
		const response = await productService.getHomepageProducts();
		const homepage = response.data;

		return (
			<div className="min-h-screen bg-white">
				{/* ═══ EDITORIAL HERO — split asymmetric layout ═══ */}
				<section className="max-w-[1400px] mx-auto px-6">
					<div className="grid grid-cols-1 lg:grid-cols-12 gap-4 py-6">
						{/* Large left panel */}
						<div className="lg:col-span-7 bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-900 rounded-3xl p-10 lg:p-16 flex flex-col justify-between min-h-[520px] relative overflow-hidden group">
							<div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-rose-500/10 to-transparent rounded-full blur-[80px]"/>
							<div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-gradient-to-tr from-amber-500/10 to-transparent rounded-full blur-[60px]"/>
							<div className="relative z-10">
								<p className="text-[11px] uppercase tracking-[0.4em] text-white/40 font-medium mb-6">Bộ sưu tập Bạch Kim</p>
								<h1 className="text-5xl lg:text-6xl font-bold text-white leading-[1.1] tracking-tight max-w-lg">
									Tuyển chọn cho <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-300 to-amber-200">Sự phi thường</span>
								</h1>
							</div>
							<div className="relative z-10">
								<Link href="/user/products">
									<Button className="bg-white text-neutral-900 hover:bg-neutral-100 h-14 px-8 rounded-full text-sm font-semibold tracking-wide transition-all duration-300 hover:shadow-xl group">
										Khám phá bộ sưu tập <ArrowRight size={16} className="ml-2 transition-transform group-hover:translate-x-1"/>
									</Button>
								</Link>
							</div>
						</div>

						{/* Right stacked panels */}
						<div className="lg:col-span-5 flex flex-col gap-4">
							<div className="bg-[#f5f0ea] rounded-3xl p-10 flex-1 flex flex-col justify-between relative overflow-hidden group hover:shadow-lg transition-shadow cursor-pointer min-h-[250px]">
								<div className="absolute bottom-0 right-0 w-[200px] h-[200px] bg-gradient-to-tl from-rose-200/30 to-transparent rounded-full blur-[40px]"/>
								<p className="text-[11px] uppercase tracking-[0.4em] text-neutral-500 font-medium">Đấu giá</p>
								<div className="relative z-10">
									<h3 className="text-2xl font-bold text-neutral-900 tracking-tight mb-2">Đấu giá độc quyền</h3>
									<p className="text-sm text-neutral-500 mb-4">Khám phá sản phẩm hiếm với giá không thể tốt hơn</p>
									<Link href="/user/auction">
                    <span className="text-sm font-semibold text-neutral-900 flex items-center gap-1 group-hover:gap-2 transition-all">
                      Xem đấu giá <ArrowUpRight size={14}/>
                    </span>
									</Link>
								</div>
							</div>
							<div className="bg-gradient-to-r from-neutral-900 to-neutral-800 rounded-3xl p-10 flex-1 flex flex-col justify-between relative overflow-hidden group hover:shadow-lg transition-shadow cursor-pointer min-h-[250px]">
								<div className="absolute top-0 right-0 w-[150px] h-[150px] bg-gradient-to-bl from-white/5 to-transparent rounded-full"/>
								<p className="text-[11px] uppercase tracking-[0.4em] text-white/30 font-medium">Trở thành người bán</p>
								<div className="relative z-10">
									<h3 className="text-2xl font-bold text-white tracking-tight mb-2">Tham gia ngay</h3>
									<p className="text-sm text-white/50 mb-4">Đăng ký và nhận được các ưu đãi sớm và đặc biệt</p>
									<Link href="/user/auth/signup">
                    <span className="text-sm font-semibold text-white flex items-center gap-1 group-hover:gap-2 transition-all">
                      Đăng ký ngay <ArrowUpRight size={14}/>
                    </span>
									</Link>
								</div>
							</div>
						</div>
					</div>
				</section>

				{/* ═══ MARQUEE BRAND STRIP ═══ */}
				<div className="border-y border-neutral-100 py-6 my-6 overflow-hidden">
				</div>

				{/* ═══ PRODUCT SECTIONS ═══ */}
				<main className="max-w-[1400px] mx-auto px-6 space-y-20 pb-24">
					<ProductSection title="Bán chạy nhất" products={homepage.bestSelling || []}/>

					{/* ═══ FEATURE BANNER — full width between sections ═══ */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div className="bg-[#f5f0ea] rounded-3xl p-10 md:p-14 flex flex-col justify-end min-h-[300px] relative overflow-hidden">
							<p className="text-[11px] uppercase tracking-[0.4em] text-neutral-500 font-medium mb-3">Miễn phí vận chuyển</p>
							<h3 className="text-2xl font-bold text-neutral-900 tracking-tight">Cho đơn hàng trên 500.000đ</h3>
							<p className="text-sm text-neutral-500 mt-2">Giao hàng nhanh trong TP. Hồ Chí Minh</p>
						</div>
						<div className="bg-neutral-900 rounded-3xl p-10 md:p-14 flex flex-col justify-end min-h-[300px] relative overflow-hidden">
							<div className="absolute top-0 right-0 w-40 h-40 bg-rose-500/10 rounded-full blur-[60px]"/>
							<p className="text-[11px] uppercase tracking-[0.4em] text-white/30 font-medium mb-3">Chính hãng</p>
							<h3 className="text-2xl font-bold text-white tracking-tight">100% Chính Hãng</h3>
							<p className="text-sm text-white/50 mt-2">Cam kết hàng thật, giá trị thật</p>
						</div>
					</div>

					<ProductSection title="Mới nhất" products={homepage.newest || []}/>
					<ProductSection title="Xem nhiều nhất" products={homepage.mostViewed || []}/>
				</main>
			</div>
		);
	} catch {
		return (
			<div className="min-h-[60vh] flex items-center justify-center px-4">
				<div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center max-w-md">
					<p className="text-lg font-semibold text-red-700">Không thể tải trang chủ</p>
					<p className="mt-2 text-sm text-red-500">Vui lòng thử lại sau.</p>
				</div>
			</div>
		);
	}
}
