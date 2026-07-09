"use client"
import Link from "next/link"
import {ArrowRight, ShoppingBag, LayoutDashboard, Sparkles, Shield, Truck, Zap} from "lucide-react"
import {Button} from "@/components/ui/button"
import {useEffect, useState} from "react"

/* ─── animated counter ─── */
function AnimatedCounter({target, suffix = ""}: { target: number; suffix?: string }) {
	const [count, setCount] = useState(0)
	useEffect(() => {
		let start = 0
		const duration = 2000
		const step = Math.ceil(target / (duration / 16))
		const timer = setInterval(() => {
			start += step
			if (start >= target) {
				setCount(target);
				clearInterval(timer)
			} else setCount(start)
		}, 16)
		return () => clearInterval(timer)
	}, [target])
	return <>{count.toLocaleString("vi-VN")}{suffix}</>
}

export default function Home() {
	const [mounted, setMounted] = useState(false)
	useEffect(() => {
		setMounted(true)
	}, [])

	return (
		<div className="min-h-screen bg-neutral-950 text-white overflow-hidden">

			{/* ═══════ HERO ═══════ */}
			<section className="relative min-h-screen flex flex-col items-center justify-center px-6">

				{/* animated background orbs */}
				<div className="absolute inset-0 overflow-hidden pointer-events-none">
					<div className="absolute top-[-20%] left-[-10%] w-[700px] h-[700px] bg-gradient-to-br from-rose-600/20 via-rose-400/10 to-transparent rounded-full blur-[120px] animate-pulse" style={{animationDuration: "4s"}}/>
					<div className="absolute bottom-[-15%] right-[-5%] w-[600px] h-[600px] bg-gradient-to-tl from-amber-500/15 via-orange-400/8 to-transparent rounded-full blur-[100px] animate-pulse" style={{animationDuration: "5s", animationDelay: "1s"}}/>
					<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-r from-violet-600/8 to-blue-400/5 rounded-full blur-[80px] animate-pulse" style={{animationDuration: "6s", animationDelay: "2s"}}/>
				</div>

				{/* grid pattern overlay */}
				<div className="absolute inset-0 opacity-[0.03]" style={{backgroundImage: "linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px)", backgroundSize: "80px 80px"}}/>

				{/* floating particles */}
				<div className="absolute inset-0 overflow-hidden pointer-events-none">
					{mounted && [...Array(20)].map((_, i) => (
						<div key={i} className="absolute w-1 h-1 bg-white/20 rounded-full" style={{
							left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`,
							animation: `float ${3 + Math.random() * 4}s ease-in-out infinite`,
							animationDelay: `${Math.random() * 5}s`,
						}}/>
					))}
				</div>

				{/* main content */}
				<div className={`relative z-10 text-center max-w-5xl mx-auto transition-all duration-1000 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}>

					{/* brand logo */}
					<div className={`mb-8 transition-all duration-1000 delay-200 ${mounted ? "opacity-100 scale-100" : "opacity-0 scale-75"}`}>
						<div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-xl">
							<div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-400 to-amber-300 flex items-center justify-center">
								<span className="text-sm font-black text-neutral-900">C</span>
							</div>
							<span className="text-sm font-bold tracking-[0.3em] uppercase text-white/70">Clicon</span>
						</div>
					</div>

					{/* hero heading */}
					<h1 className={`text-5xl sm:text-7xl lg:text-8xl font-bold leading-[0.95] tracking-tight mb-8 transition-all duration-1000 delay-300 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
						<span className="block text-white">Mua sắm</span>
						<span className="block mt-2 text-transparent bg-clip-text bg-gradient-to-r from-rose-300 via-amber-200 to-rose-400 bg-[length:200%] animate-gradient">
              Thời thượng
            </span>
					</h1>

					{/* subtitle */}
					<p className={`text-lg sm:text-xl text-white/40 max-w-xl mx-auto leading-relaxed mb-10 transition-all duration-1000 delay-500 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
						Nền tảng thương mại điện tử cao cấp — nơi hội tụ sản phẩm chính hãng,
						đấu giá độc quyền và trải nghiệm mua sắm vượt trội.
					</p>

					{/* CTA buttons */}
					<div className={`flex flex-col sm:flex-row gap-4 justify-center transition-all duration-1000 delay-700 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
						<Link href="/user">
							<Button className="relative bg-white text-neutral-900 hover:bg-neutral-100 h-14 px-10 rounded-full text-sm font-semibold tracking-wide group overflow-hidden shadow-2xl shadow-white/10">
								<span className="absolute inset-0 bg-gradient-to-r from-rose-100 to-amber-100 opacity-0 group-hover:opacity-100 transition-opacity duration-500"/>
								<span className="relative flex items-center gap-2">
                  <ShoppingBag size={18}/>
                  Khám phá cửa hàng
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-1"/>
                </span>
							</Button>
						</Link>
					</div>
				</div>
			</section>

			{/* ═══════ STATS BAR ═══════ */}
			<section className="relative border-t border-white/5">
				<div className="max-w-7xl mx-auto px-6 py-16">
					<div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
						{[
							{value: 10000, suffix: "+", label: "Sản phẩm chính hãng"},
							{value: 50000, suffix: "+", label: "Khách hàng tin tưởng"},
							{value: 99, suffix: "%", label: "Tỉ lệ hài lòng"},
							{value: 24, suffix: "/7", label: "Hỗ trợ liên tục"},
						].map((stat, i) => (
							<div key={i} className="group">
								<p className="text-3xl sm:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-rose-300 to-amber-200 mb-2">
									<AnimatedCounter target={stat.value} suffix={stat.suffix}/>
								</p>
								<p className="text-sm text-white/30 group-hover:text-white/50 transition-colors">{stat.label}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* ═══════ FEATURES ═══════ */}
			<section className="relative py-24 px-6">
				<div className="max-w-7xl mx-auto">
					<div className="text-center mb-16">
						<p className="text-[11px] uppercase tracking-[0.5em] text-white/25 font-medium mb-4">Tại sao chọn Clicon</p>
						<h2 className="text-4xl sm:text-5xl font-bold tracking-tight">
							Trải nghiệm <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-300 to-amber-200">đẳng cấp</span>
						</h2>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
						{[
							{icon: Shield, title: "Chính hãng 100%", desc: "Cam kết sản phẩm chính hãng, nguồn gốc rõ ràng", color: "from-emerald-500/20 to-emerald-500/5"},
							{icon: Truck, title: "Giao hàng nhanh", desc: "Miễn phí vận chuyển cho đơn từ 500.000đ", color: "from-blue-500/20 to-blue-500/5"},
							{icon: Sparkles, title: "Đấu giá độc quyền", desc: "Sở hữu sản phẩm hiếm với giá không thể tốt hơn", color: "from-amber-500/20 to-amber-500/5"},
							{icon: Zap, title: "Thanh toán an toàn", desc: "Bảo mật tuyệt đối với mã hóa tiên tiến", color: "from-violet-500/20 to-violet-500/5"},
						].map((feature, i) => (
							<div key={i}
								  className="group relative rounded-3xl border border-white/5 bg-white/[0.02] backdrop-blur-sm p-8 hover:border-white/15 hover:bg-white/[0.05] transition-all duration-500 hover:-translate-y-2"
								  style={{animationDelay: `${i * 150}ms`}}
							>
								<div className={`absolute inset-0 rounded-3xl bg-gradient-to-b ${feature.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}/>
								<div className="relative z-10">
									<div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-white/10 transition-all duration-500">
										<feature.icon size={24} className="text-white/60 group-hover:text-white transition-colors"/>
									</div>
									<h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
									<p className="text-sm text-white/30 leading-relaxed group-hover:text-white/50 transition-colors">{feature.desc}</p>
								</div>
							</div>
						))}
					</div>
				</div>
			</section>


			{/* ═══════ TECH FOOTER ═══════ */}
			<section className="border-t border-white/5 py-16 px-6">
				<div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
					<div className="flex items-center gap-4">
						<div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-400 to-amber-300 flex items-center justify-center shadow-lg shadow-rose-500/20">
							<span className="text-lg font-black text-neutral-900">C</span>
						</div>
						<div>
							<p className="text-sm font-bold tracking-[0.2em] uppercase text-white/80">Clicon</p>
							<p className="text-[11px] text-white/25 tracking-wider">Thương mại điện tử cao cấp</p>
						</div>
					</div>
					<div className="flex items-center gap-8">
						{["Next.js 16", "React", "Tailwind CSS", "TypeScript", "Spring Boot"].map((tech, i) => (
							<span key={i} className="text-xs text-white/20 font-medium hover:text-white/50 transition-colors cursor-default">{tech}</span>
						))}
					</div>
					<p className="text-[11px] text-white/15">© 2026 Clicon. Bản quyền thuộc về Clicon.</p>
				</div>
			</section>

			{/* ═══════ CSS ANIMATIONS ═══════ */}
			<style jsx global>{`
             @keyframes float {
                 0%, 100% {
                     transform: translateY(0) scale(1);
                     opacity: 0.3;
                 }
                 50% {
                     transform: translateY(-20px) scale(1.5);
                     opacity: 0.7;
                 }
             }

             @keyframes gradient {
                 0% {
                     background-position: 0% 50%;
                 }
                 50% {
                     background-position: 100% 50%;
                 }
                 100% {
                     background-position: 0% 50%;
                 }
             }

             .animate-gradient {
                 animation: gradient 4s ease infinite;
             }
			`}</style>
		</div>
	)
}
