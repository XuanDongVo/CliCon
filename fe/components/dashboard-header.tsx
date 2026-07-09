'use client'
import {Search, Bell, Globe, User} from 'lucide-react'
import {Input} from '@/components/ui/input'
import {Button} from '@/components/ui/button'
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger} from '@/components/ui/dropdown-menu'

export function DashboardHeader() {
	return (
		<header className="bg-white border-b border-border h-16 sticky top-0 z-10 shadow-sm">
			{/*<div className="h-full px-6 flex items-center justify-between">*/}
			{/*	<div className="flex-1 max-w-xs">*/}
			{/*		<div className="relative">*/}
			{/*			<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={18}/>*/}
			{/*			<Input placeholder="Tìm kiếm..." className="pl-10 bg-muted/40 border-border text-foreground placeholder:text-muted-foreground rounded-xl focus-visible:ring-2 focus-visible:ring-primary/20"/>*/}
			{/*		</div>*/}
			{/*	</div>*/}
			{/*	<div className="flex items-center gap-4 ml-6">*/}
			{/*		<DropdownMenu>*/}
			{/*			<DropdownMenuTrigger asChild>*/}
			{/*				<button className="relative text-muted-foreground hover:text-primary transition-colors p-2 hover:bg-accent rounded-xl">*/}
			{/*					<Bell size={20}/>*/}
			{/*					<span className="absolute top-1 right-1 w-4 h-4 bg-primary text-white font-bold text-[10px] rounded-full flex items-center justify-center">3</span>*/}
			{/*				</button>*/}
			{/*			</DropdownMenuTrigger>*/}
			{/*			<DropdownMenuContent align="end" className="w-72 bg-white border-border p-0 rounded-xl shadow-lg">*/}
			{/*				<div className="p-4 space-y-4">*/}
			{/*					<div className="flex gap-3">*/}
			{/*						<div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">*/}
			{/*							<div className="w-2 h-2 rounded-full bg-primary"></div>*/}
			{/*						</div>*/}
			{/*						<div className="flex-1"><p className="text-sm font-semibold text-foreground">Settings Updated</p><p className="text-xs text-muted-foreground mt-0.5">Your dashboard layout has been saved</p></div>*/}
			{/*					</div>*/}
			{/*					<div className="flex gap-3">*/}
			{/*						<div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">*/}
			{/*							<div className="w-2 h-2 rounded-full bg-primary"></div>*/}
			{/*						</div>*/}
			{/*						<div className="flex-1"><p className="text-sm font-semibold text-foreground">New Exclusive Event</p><p className="text-xs text-muted-foreground mt-0.5">VIP members only sale starts soon</p></div>*/}
			{/*					</div>*/}
			{/*				</div>*/}
			{/*				<div className="border-t border-border p-2"><DropdownMenuItem className="text-primary font-medium text-center justify-center hover:bg-primary/5 rounded-lg">Xem tất cả thông báo</DropdownMenuItem></div>*/}
			{/*			</DropdownMenuContent>*/}
			{/*		</DropdownMenu>*/}
			{/*		<DropdownMenu>*/}
			{/*			<DropdownMenuTrigger asChild>*/}
			{/*				<button className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border text-foreground hover:border-primary/30 hover:bg-accent transition-all">*/}
			{/*					<Globe size={16}/><span className="text-sm font-medium">VIE</span>*/}
			{/*				</button>*/}
			{/*			</DropdownMenuTrigger>*/}
			{/*			<DropdownMenuContent className="bg-white border-border rounded-xl shadow-lg">*/}
			{/*				<DropdownMenuItem className="hover:bg-accent hover:text-primary rounded-lg">English</DropdownMenuItem>*/}
			{/*				<DropdownMenuItem className="hover:bg-accent hover:text-primary rounded-lg">Français</DropdownMenuItem>*/}
			{/*				<DropdownMenuItem className="hover:bg-accent hover:text-primary rounded-lg">Español</DropdownMenuItem>*/}
			{/*			</DropdownMenuContent>*/}
			{/*		</DropdownMenu>*/}
			{/*		<DropdownMenu>*/}
			{/*			<DropdownMenuTrigger asChild>*/}
			{/*				<button className="flex items-center gap-3 hover:bg-accent px-3 py-1.5 rounded-xl transition-colors">*/}
			{/*					<div className="w-8 h-8 bg-gradient-to-br from-primary to-[#c96b4f] rounded-full flex items-center justify-center text-white text-sm font-bold shadow-sm">MR</div>*/}
			{/*					<div className="text-left hidden sm:block"><p className="text-sm font-semibold text-foreground leading-tight">Moni Roy</p><p className="text-[10px] text-primary uppercase tracking-wider font-medium">Quản trị</p></div>*/}
			{/*				</button>*/}
			{/*			</DropdownMenuTrigger>*/}
			{/*			<DropdownMenuContent align="end" className="bg-white border-border w-48 rounded-xl shadow-lg">*/}
			{/*				<DropdownMenuItem className="hover:bg-accent hover:text-primary rounded-lg">Quản lý tài khoản</DropdownMenuItem>*/}
			{/*				<DropdownMenuItem className="hover:bg-accent hover:text-primary rounded-lg">Đổi mật khẩu</DropdownMenuItem>*/}
			{/*				<DropdownMenuItem className="hover:bg-accent hover:text-primary rounded-lg">Nhật ký hoạt động</DropdownMenuItem>*/}
			{/*				<div className="border-t border-border my-1"></div>*/}
			{/*				<DropdownMenuItem className="text-red-500 hover:bg-red-50 hover:text-red-600 rounded-lg">Đăng xuất</DropdownMenuItem>*/}
			{/*			</DropdownMenuContent>*/}
			{/*		</DropdownMenu>*/}
			{/*	</div>*/}
			{/*</div>*/}
		</header>
	)
}
