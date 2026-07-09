"use client";
import Link from "next/link";
import { GoogleLogin } from "@react-oauth/google";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/authService";
import { CART_ITEMS_UPDATED_EVENT } from '@/services/cartService'

function getRedirectPathByRoles(roles?: string[] | null) {
	const normalizedRoles = (roles || []).map((role) => role.toUpperCase());

	if (normalizedRoles.includes("ADMIN")) {
		return "/admin";
	}

	if (normalizedRoles.includes("SELLER")) {
		return "/seller";
	}

	return "/user";
}

export default function SignIn() {
	const router = useRouter();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [rememberMe, setRememberMe] = useState(false);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	const handleSignIn = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setError("");
		setLoading(true);

		try {
			const result = await authService.login({ email, password });

			if (!result.success) {
				setError(result.message || "Login failed");
				return;
			}

			window.dispatchEvent(new Event(CART_ITEMS_UPDATED_EVENT));

			const redirectPath = getRedirectPathByRoles(result.data?.roles);

			router.replace(redirectPath);
			router.refresh();
		} catch (error: any) {
			setError(error?.response?.data?.message || "Login failed.");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
			{/* LEFT: Decorative panel */}
			<div className="hidden lg:flex bg-neutral-900 relative overflow-hidden flex-col justify-between p-16">
				<div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-rose-500/15 to-transparent rounded-full blur-[100px]" />
				<div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-amber-500/10 to-transparent rounded-full blur-[80px]" />
				<div className="relative z-10">
					<Link href="/user" className="text-2xl font-black tracking-[0.3em] text-white uppercase">Clicon</Link>
				</div>
				<div className="relative z-10 space-y-6">
					<h2 className="text-5xl font-bold text-white leading-tight tracking-tight">
						Chào mừng<br />quay trở lại<br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-300 to-amber-200">trải nghiệm.</span>
					</h2>
					<p className="text-white/40 text-lg max-w-sm leading-relaxed">Đăng nhập để truy cập bộ sưu tập và ưu đãi độc quyền của bạn.</p>
				</div>
				<div className="relative z-10 flex gap-3">
					{[1,2,3].map((i) => (
						<div key={i} className={`h-1 rounded-full ${i === 1 ? 'w-8 bg-white' : 'w-4 bg-white/20'}`} />
					))}
				</div>
			</div>

			{/* RIGHT: Form */}
			<div className="flex items-center justify-center px-6 py-12 bg-white">
				<div className="w-full max-w-[420px] space-y-8">
					<div>
						<h1 className="text-3xl font-bold text-neutral-900 tracking-tight">Đăng nhập</h1>
						<p className="text-neutral-500 mt-2">Chưa có tài khoản? <Link href="/user/auth/signup" className="text-neutral-900 font-semibold hover:underline">Đăng ký ngay</Link></p>
					</div>

					<form className="space-y-5" onSubmit={handleSignIn}>
						<div>
							<label className="text-[13px] font-medium text-neutral-700 block mb-2">Địa chỉ Email</label>
							<Input placeholder="you@example.com" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
								className="h-13 bg-neutral-50 border-neutral-200 rounded-xl text-neutral-900 placeholder:text-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:border-transparent" />
						</div>
						<div>
							<div className="flex justify-between mb-2">
								<label className="text-[13px] font-medium text-neutral-700">Mật khẩu</label>
								<Link href="/user/auth/forgot-password" className="text-[13px] text-neutral-500 hover:text-neutral-900 transition-colors">
									Quên mật khẩu ?
								</Link>
							</div>
							<Input placeholder="••••••••" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
								className="h-13 bg-neutral-50 border-neutral-200 rounded-xl text-neutral-900 placeholder:text-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:border-transparent" />
						</div>
						<label className="flex items-center gap-2 cursor-pointer text-sm text-neutral-500">
							<input type="checkbox" className="w-4 h-4 rounded border-neutral-300 accent-neutral-900" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
							Ghi nhớ 30 ngày
						</label>
						{error && <p className="text-sm text-rose-600 bg-rose-50 p-3 rounded-xl">{error}</p>}
						<Button type="submit" disabled={loading}
							className="w-full bg-neutral-900 hover:bg-neutral-800 h-13 text-white font-semibold rounded-xl disabled:opacity-50 transition-all">
							{loading ? "Đang đăng nhập..." : "Đăng nhập"}
						</Button>
					</form>

					<div className="relative">
						<div className="absolute inset-0 flex items-center"><div className="w-full border-t border-neutral-200" /></div>
						<div className="relative flex justify-center"><span className="px-4 bg-white text-neutral-400 text-sm">hoặc tiếp tục với</span></div>
					</div>

					<div className="space-y-3">
						<div className="w-full flex justify-center">
							<GoogleLogin text="signin_with" shape="rectangular" width="410"
								onSuccess={async (cr) => {
									setError("");

									if (!cr.credential) {
										setError("Google login failed.");
										return;
									}

									setLoading(true);

									try {
										const result = await authService.loginWithGoogle({
											idToken: cr.credential,
										});

										if (!result.success) {
											setError(result.message || "Google login failed.");
											return;
										}

										const redirectPath = getRedirectPathByRoles(result.data?.roles);

										router.replace(redirectPath);
										router.refresh();
									} catch (e: any) {
										setError(e?.response?.data?.message || "Google login failed.");
									} finally {
										setLoading(false);
									}
								}}
								onError={() => setError("Google login failed.")} />
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}