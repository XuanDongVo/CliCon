"use client"
import Link from 'next/link'
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
import {Label} from '@/components/ui/label'
import {Tabs, TabsContent, TabsList, TabsTrigger} from '@/components/ui/tabs'
import {Avatar, AvatarFallback, AvatarImage} from '@/components/ui/avatar'
import {Switch} from '@/components/ui/switch'
import {User, Lock, Bell, Camera, LogOut, Package, Heart, MapPin} from 'lucide-react'
import {useEffect, useState, useRef} from 'react'
import {useRouter} from 'next/navigation'
import {userService, type UserProfile} from '@/services/userService'
import {orderService} from '@/services/orderService'
import {wishlistService} from '@/services/wishlistService'
import {CART_ITEMS_UPDATED_EVENT} from '@/services/cartService';
import {useAuth} from '@/context/AuthContext'
import {toast} from 'sonner'

export default function UserProfile() {
	const router = useRouter()
	const [profile, setProfile] = useState<UserProfile | null>(null)
	const [isLoading, setIsLoading] = useState(true)
	const [isSaving, setIsSaving] = useState(false)
	const [isLoggingOut, setIsLoggingOut] = useState(false)
	const [phone, setPhone] = useState('')
	const [address, setAddress] = useState('')
	const [currentPassword, setCurrentPassword] = useState('')
	const [newPassword, setNewPassword] = useState('')
	const [confirmPassword, setConfirmPassword] = useState('')
	const [isChangingPassword, setIsChangingPassword] = useState(false)
	const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
	const [totalOrders, setTotalOrders] = useState(0)
	const [totalWishList, setTotalWishList] = useState(0)
	const {logout} = useAuth()
	const fileInputRef = useRef<HTMLInputElement>(null)

	useEffect(() => {
		async function loadProfile() {
			try {
				const r = await userService.getMe();
				if (r.success && r.data) {
					setProfile(r.data);
					setPhone(r.data.phone || '');
					setAddress(r.data.address || '');
				}
			} catch (e) {
				console.error("Failed to load profile", e)
			} finally {
				setIsLoading(false)
			}
		}

		loadProfile()
	}, [])

	useEffect(() => {
		async function loadStats() {
			try {
				const [ordersResult, wishListResult] = await Promise.all([
					orderService.getTotalOrders(),
					wishlistService.getTotalWishList(),
				])

				if (ordersResult.success) setTotalOrders(ordersResult.data || 0)
				if (wishListResult.success) setTotalWishList(wishListResult.data || 0)
			} catch {
				setTotalOrders(0)
				setTotalWishList(0)
			}
		}

		loadStats()
	}, [])

	if (isLoading) return <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
		<div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-900 border-t-transparent"/>
	</div>

	const handleSave = async () => {
		setIsSaving(true)
		try {
			const r = await userService.updateMe({phone, address});
			if (r.success && r.data) {
				setProfile(r.data);
				toast.success("Cập nhật thông tin thành công!")
			}
		} catch {
			toast.error("Cập nhật thất bại")
		} finally {
			setIsSaving(false)
		}
	}
	const handleChangePassword = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault()

		if (!currentPassword || !newPassword || !confirmPassword) {
			toast.error("Vui lòng điền đầy đủ thông tin.")
			return
		}

		if (newPassword.length < 6) {
			toast.error("Mật khẩu mới phải có ít nhất 6 ký tự.")
			return
		}

		if (newPassword !== confirmPassword) {
			toast.error("Mật khẩu xác nhận không khớp.")
			return
		}

		if (currentPassword === newPassword) {
			toast.error("Mật khẩu mới phải khác mật khẩu hiện tại.")
			return
		}

		setIsChangingPassword(true)
		try {
			const r = await userService.changePassword({currentPassword, newPassword})
			if (r.success) {
				toast.success("Đổi mật khẩu thành công. Sẽ tự động đăng xuất sau 5 giây.")
				setCurrentPassword('')
				setNewPassword('')
				setConfirmPassword('')
				setTimeout(() => {
					void logout({redirectTo: null})
					router.push('/user/auth/signin')
					router.refresh()
				}, 5000)
				return
			} else {
				toast.error(r.message || "Đổi mật khẩu thất bại.")
			}
		} catch (e: any) {
			toast.error(e?.response?.data?.message || "Thất bại.")
		} finally {
			setIsChangingPassword(false)
		}
	}
	const handleLogout = async () => {
		setIsLoggingOut(true)
		try {
			await logout();
			window.dispatchEvent(new Event(CART_ITEMS_UPDATED_EVENT));
		} catch {
		} finally {
			toast.success("Đã đăng xuất");
			router.push("/user/auth/signin");
			router.refresh()
		}
	}
	const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		if (!file) return
		setIsUploadingAvatar(true)
		try {
			const r = await userService.uploadAvatar(file);
			if (r.success && r.data) {
				setProfile(r.data);
				toast.success("Cập nhật ảnh đại diện thành công!")
			}
		} catch (e: any) {
			toast.error(e?.response?.data?.message || "Thất bại.")
		} finally {
			setIsUploadingAvatar(false)
		}
	}

	const inputCls = "h-12 bg-neutral-50 border-neutral-200 rounded-xl text-neutral-900 placeholder:text-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:border-transparent"

	return (
		<div className="min-h-screen bg-neutral-50">
			{/* PROFILE HERO — full width banner */}
			<div className="bg-neutral-900 relative overflow-hidden">
				<div className="absolute inset-0 bg-linear-to-r from-neutral-900 via-neutral-800 to-neutral-900"/>
				<div className="absolute top-0 right-0 w-150 h-75 bg-linear-to-bl from-rose-500/10 to-transparent rounded-full blur-[80px]"/>
				<div className="max-w-275 mx-auto px-6 py-12 relative z-10">
					<div className="flex items-center gap-8">
						<div className="relative group">
							<Avatar className="w-24 h-24 border-4 border-white/10 shadow-2xl">
								{profile?.avatarUrl && <AvatarImage src={profile.avatarUrl} alt={profile.username} className="object-cover"/>}
								<AvatarFallback className="text-2xl bg-neutral-700 text-white font-bold">{profile?.username?.substring(0, 2).toUpperCase() || 'U'}</AvatarFallback>
							</Avatar>
							<button className="absolute bottom-0 right-0 p-2 bg-white text-neutral-900 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => fileInputRef.current?.click()} disabled={isUploadingAvatar}><Camera size={14}/></button>
							<input type="file" ref={fileInputRef} onChange={handleAvatarChange} className="hidden" accept="image/*"/>
						</div>
						<div className="flex-1">
							<h1 className="text-2xl font-bold text-white tracking-tight">{profile?.username || 'User'}</h1>
							<p className="text-white/40 text-sm mt-1">{profile?.email}</p>
						</div>
						<div className="flex flex-col items-stretch gap-3 sm:items-end">
							<Button variant="default" className="border border-white/20 bg-white/10 text-white shadow-none transition-none hover:bg-white/10 hover:text-white rounded-full px-6" onClick={handleLogout} disabled={isLoggingOut}>
								<LogOut size={16} className="mr-2"/>{isLoggingOut ? "Đang đăng xuất..." : "Đăng xuất"}
							</Button>
							<Link href="/user/profile/orders" className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white">
								<Package size={16} className="mr-2"/>Lịch sử đơn hàng
							</Link>
						</div>
					</div>
					{/* Stats row */}
					{/*<div className="flex gap-10 mt-8 pt-8 border-t border-white/10">*/}
					{/*	{[*/}
					{/*		{icon: Package, label: "Đơn hàng", value: String(totalOrders)},*/}
					{/*		{icon: Heart, label: "Yêu thích", value: String(totalWishList)},*/}
					{/*		{icon: MapPin, label: "Địa chỉ", value: "2"},*/}
					{/*	].map((stat) => (*/}
					{/*		<div key={stat.label} className="flex items-center gap-3">*/}
					{/*			<div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">*/}
					{/*				<stat.icon size={18} className="text-white/40"/>*/}
					{/*			</div>*/}
					{/*			<div><p className="text-lg font-bold text-white">{stat.value}</p><p className="text-[11px] text-white/30 uppercase tracking-wider">{stat.label}</p></div>*/}
					{/*		</div>*/}
					{/*	))}*/}
					{/*</div>*/}
				</div>
			</div>

			{/* TABS SECTION */}
			<div className="max-w-275 mx-auto px-6 py-10">
				<Tabs defaultValue="personal" className="w-full">
					<TabsList className="w-full justify-start bg-transparent p-0 h-auto border-b border-neutral-200 rounded-none mb-8 gap-0">
						{[
							{val: "personal", icon: User, label: "Thông tin cá nhân"},
							{val: "security", icon: Lock, label: "Bảo mật"},
							// {val: "notifications", icon: Bell, label: "Thông báo"},
						].map((tab) => (
							<TabsTrigger key={tab.val} value={tab.val}
											 className="data-[state=active]:border-neutral-900 data-[state=active]:text-neutral-900 data-[state=active]:bg-transparent data-[state=active]:shadow-none border-b-2 border-transparent rounded-none px-6 py-4 text-neutral-400 hover:text-neutral-600 flex items-center gap-2 text-sm font-medium transition-colors">
								<tab.icon size={16}/>
								{tab.label}
							</TabsTrigger>
						))}
					</TabsList>

					<TabsContent value="personal">
						<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
							<div className="space-y-5 bg-white rounded-2xl border border-neutral-100 p-8">
								<h3 className="text-lg font-bold text-neutral-900 mb-2">Thông tin tài khoản</h3>
								<div className="space-y-1"><Label className="text-[13px] text-neutral-500">Tên người dùng</Label><Input defaultValue={profile?.username} readOnly className={`${inputCls} bg-neutral-100`}/></div>
								<div className="space-y-1"><Label className="text-[13px] text-neutral-500">Email</Label><Input defaultValue={profile?.email} readOnly className={`${inputCls} bg-neutral-100`}/></div>
							</div>
							<div className="space-y-5 bg-white rounded-2xl border border-neutral-100 p-8">
								<h3 className="text-lg font-bold text-neutral-900 mb-2">Liên hệ & Vận chuyển</h3>
								<div className="space-y-1"><Label className="text-[13px] text-neutral-500">Số điện thoại</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Nhập số điện thoại" className={inputCls}/></div>
								<div className="space-y-1"><Label className="text-[13px] text-neutral-500">Địa chỉ</Label><Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Nhập địa chỉ" className={inputCls}/></div>
								<div className="pt-2"><Button onClick={handleSave} disabled={isSaving} className="bg-neutral-900 text-white hover:bg-neutral-800 rounded-full px-8 h-12">{isSaving ? "Đang lưu..." : "Lưu thay đổi"}</Button></div>
							</div>
						</div>
					</TabsContent>

					<TabsContent value="security">
						<form onSubmit={handleChangePassword} className="max-w-lg bg-white rounded-2xl border border-neutral-100 p-8 space-y-5">
							<h3 className="text-lg font-bold text-neutral-900 mb-2">Đổi mật khẩu</h3>
							<div className="space-y-1"><Label className="text-[13px] text-neutral-500">Mật khẩu hiện tại</Label><Input type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={inputCls}/></div>
							<div className="space-y-1"><Label className="text-[13px] text-neutral-500">Mật khẩu mới</Label><Input type="password" autoComplete="new-password" minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputCls}/></div>
							<div className="space-y-1"><Label className="text-[13px] text-neutral-500">Xác nhận mật khẩu mới</Label><Input type="password" autoComplete="new-password" minLength={6} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={inputCls}/></div>
							<Button type="submit" disabled={isChangingPassword} className="bg-neutral-900 text-white hover:bg-neutral-800 rounded-full px-8 h-12">{isChangingPassword ? "Đang cập nhật..." : "Cập nhật mật khẩu"}</Button>
						</form>
					</TabsContent>

					{/*<TabsContent value="notifications">*/}
					{/*	<div className="max-w-lg bg-white rounded-2xl border border-neutral-100 p-8 space-y-6">*/}
					{/*		<h3 className="text-lg font-bold text-neutral-900 mb-2">Tùy chọn</h3>*/}
					{/*		{[*/}
					{/*			{title: "Cập nhật đơn hàng", desc: "Nhận thông báo về trạng thái đơn hàng", checked: true},*/}
					{/*			{title: "Khuyến mãi", desc: "Nhận email về ưu đãi & sản phẩm mới", checked: true},*/}
					{/*			{title: "Thông báo SMS", desc: "Nhận cập nhật giao hàng qua tin nhắn", checked: false},*/}
					{/*		].map((n) => (*/}
					{/*			<div key={n.title} className="flex items-center justify-between py-3 border-b border-neutral-100 last:border-0">*/}
					{/*				<div><p className="text-sm font-medium text-neutral-900">{n.title}</p><p className="text-[13px] text-neutral-400">{n.desc}</p></div>*/}
					{/*				<Switch defaultChecked={n.checked}/>*/}
					{/*			</div>*/}
					{/*		))}*/}
					{/*	</div>*/}
					{/*</TabsContent>*/}
				</Tabs>
			</div>
		</div>
	)
}
