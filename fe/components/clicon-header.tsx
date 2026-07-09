'use client'

import Link from 'next/link'
import {useCallback, useEffect, useState} from 'react'
import {Heart, ShoppingCart, User, Search, Phone, MapPin, ChevronDown, X} from 'lucide-react'
import {Input} from '@/components/ui/input'
import {CART_ITEMS_UPDATED_EVENT, cartService} from '@/services/cartService'
import { WISHLIST_ITEMS_UPDATED_EVENT, wishlistService } from '@/services/wishlistService'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {useRouter} from 'next/navigation'
import {useAuth} from '@/context/AuthContext'
import {productService} from "@/services/product";

export function CliconHeader() {
	const router = useRouter()
	const {isAuthenticated} = useAuth()
	const [totalCartItems, setTotalCartItems] = useState(0)
	const [totalWishListItems, setTotalWishListItems] = useState(0)
	const [searchOpen, setSearchOpen] = useState(false)
	const [searchKeyword, setSearchKeyword] = useState('')

	const loadTotalCartItems = useCallback(async () => {
		try {
			const response = await cartService.totalCartItems()
			setTotalCartItems(response.data ?? 0)
		} catch {
			setTotalCartItems(0)
		}
	}, [])

	const loadTotalWishListItems = useCallback(async () => {
		try {
			const response = await wishlistService.getTotalWishList()
			setTotalWishListItems(response.data ?? 0)
		} catch {
			setTotalWishListItems(0)
		}
	}, [])

	const handleCartClick = (e: React.MouseEvent) => {
		e.preventDefault()
		if (!isAuthenticated) {
			router.push('/user/auth/signin');
			return
		}
		router.push('/user/cart')
	}

	const handleSearchSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (searchKeyword.trim()) {
			router.push(`/user/products?keyword=${encodeURIComponent(searchKeyword.trim())}&page=1`);

			setSearchOpen(false);
			setSearchKeyword('');
		}
	};

	useEffect(() => {
		if (isAuthenticated) {
			loadTotalCartItems()
			loadTotalWishListItems()
		}
		const handleCartUpdate = () => loadTotalCartItems()
		const handleWishListUpdate = () => loadTotalWishListItems()
		window.addEventListener(CART_ITEMS_UPDATED_EVENT, handleCartUpdate)
		window.addEventListener(WISHLIST_ITEMS_UPDATED_EVENT, handleWishListUpdate)
		return () => {
			window.removeEventListener(CART_ITEMS_UPDATED_EVENT, handleCartUpdate)
			window.removeEventListener(WISHLIST_ITEMS_UPDATED_EVENT, handleWishListUpdate)
		}
	}, [isAuthenticated, loadTotalCartItems, loadTotalWishListItems])

	return (
		<header className="sticky top-0 z-50">
			{/* TOP UTILITY BAR — thin strip */}
			<div className="bg-[#1a1a1a] text-white/70 text-[11px] tracking-wide">
				<div className="max-w-[1400px] mx-auto px-6 flex items-center justify-between h-9">
					<div className="flex items-center gap-6">
						<span className="flex items-center gap-1.5"><Phone size={11}/>+84-123-456-789</span>
						<span className="hidden sm:flex items-center gap-1.5"><MapPin size={11}/>TP. Hồ Chí Minh, Việt Nam</span>
					</div>
					<div className="flex items-center gap-5">
						<Link href="/user/auction" className="hover:text-white transition-colors">Đấu giá</Link>
						<span className="w-px h-3 bg-white/20"/>
						{/*<Link href="/user/track-order" className="hover:text-white transition-colors">Theo dõi đơn hàng</Link>*/}
						{/*<span className="w-px h-3 bg-white/20"/>*/}
						<Link href={isAuthenticated ? "/user/profile" : "/user/auth/signin"} className="hover:text-white transition-colors">
							{isAuthenticated ? "Tài khoản" : "Đăng nhập"}
						</Link>
					</div>
				</div>
			</div>

			{/* MAIN HEADER — centered logo + flanking actions */}
			<div className="bg-white border-b border-neutral-100 shadow-[0_2px_20px_rgba(0,0,0,0.04)]">
				<div className="max-w-[1400px] mx-auto px-6 h-20 flex items-center justify-between gap-8">
					{/* LEFT: search trigger */}
					<div className="flex items-center gap-4 flex-1">
						<button
							onClick={() => setSearchOpen(!searchOpen)}
							className="flex items-center gap-2 text-neutral-400 hover:text-neutral-700 transition-colors group"
						>
							<Search size={20}/>
							<span className="text-sm hidden lg:block group-hover:text-neutral-700">Tìm kiếm sản phẩm...</span>
						</button>
					</div>

					{/* CENTER: logo */}
					<Link href="/user" className="flex flex-col items-center gap-0.5 shrink-0">
						<span className="text-3xl font-black tracking-[0.3em] text-neutral-900 uppercase">Clicon</span>
						<span className="text-[9px] tracking-[0.5em] text-neutral-400 uppercase font-medium">Cửa hàng cao cấp</span>
					</Link>

					{/* RIGHT: actions */}
					<div className="flex items-center gap-5 flex-1 justify-end">
						<Link href="/user/wishlist" className="text-neutral-400 hover:text-neutral-700 transition-colors">
							<span className="relative inline-flex">
								<Heart size={20}/>
								{totalWishListItems > 0 && (
									<span className="absolute -top-2 -right-2 bg-rose-500 text-white text-[9px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1">
										{totalWishListItems > 99 ? '99+' : totalWishListItems}
									</span>
								)}
							</span>
						</Link>
						<button onClick={handleCartClick} className="relative text-neutral-400 hover:text-neutral-700 transition-colors">
							<ShoppingCart size={20}/>
							{totalCartItems > 0 && (
								<span className="absolute -top-2 -right-2 bg-rose-500 text-white text-[9px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1">
                  {totalCartItems > 99 ? '99+' : totalCartItems}
                </span>
							)}
						</button>
						<Link href={isAuthenticated ? "/user/profile" : "/user/auth/signin"} className="text-neutral-400 hover:text-neutral-700 transition-colors">
							<User size={20}/>
						</Link>
					</div>
				</div>
			</div>

			{/* BOTTOM NAV — horizontal categories */}
			<div className="bg-white border-b border-neutral-100">
				<div className="max-w-[1400px] mx-auto px-6">
					<nav className="flex items-center justify-center gap-10 h-11">
						{[
							{href: "/user/products", label: "Tất cả sản phẩm"},
							{href: "/user/auction", label: "Đấu giá"},
							{href: "/user/complaints", label: "Khiếu nại"},
							// {href: "/user", label: "Hàng mới"},
							// {href: "/user", label: "Bán chạy"},
						].map((item) => (
							<Link key={item.label} href={item.href}
									className="text-[13px] font-medium text-neutral-600 hover:text-neutral-900 transition-colors tracking-wide uppercase">
								{item.label}
							</Link>
						))}
					</nav>
				</div>
			</div>

			{/* SEARCH OVERLAY */}
			{searchOpen && (
				<div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm" onClick={() => setSearchOpen(false)}>
					<div className="bg-white" onClick={(e) => e.stopPropagation()}>
						<div className="max-w-3xl mx-auto px-6 py-8">

							<form onSubmit={handleSearchSubmit} className="flex items-center gap-4">
								<Search size={24} className="text-neutral-400 shrink-0"/>
								<Input
									autoFocus
									type="text"
									placeholder="Bạn đang tìm gì?"
									value={searchKeyword}
									onChange={(e) => setSearchKeyword(e.target.value)} // Cập nhật từ khóa liên tục vào state
									className="border-0 text-2xl bg-transparent focus-visible:ring-0 placeholder:text-neutral-300 h-14 font-light flex-1"
								/>
								<button
									type="button"
									onClick={() => setSearchOpen(false)}
									className="text-neutral-400 hover:text-neutral-700 shrink-0"
								>
									<X size={24}/>
								</button>
							</form>

						</div>
					</div>
				</div>
			)}
		</header>
	)
}
