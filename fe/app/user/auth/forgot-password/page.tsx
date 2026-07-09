"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2, KeyRound, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/authService";

type Step = "email" | "otp" | "password" | "done";

export default function ForgotPasswordPage() {
	const router = useRouter();

	const [step, setStep] = useState<Step>("email");

	const [email, setEmail] = useState("");
	const [otp, setOtp] = useState("");
	const [resetToken, setResetToken] = useState("");

	const [newPassword, setNewPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");

	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [message, setMessage] = useState("");

	const normalizedEmail = email.trim();

	const handleSendOtp = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setError("");
		setMessage("");
		setLoading(true);

		try {
			const result = await authService.sendForgotPasswordOtp({
				email: normalizedEmail,
			});

			if (!result.success) {
				setError(result.message || "Không thể gửi mã OTP.");
				return;
			}

			setMessage(result.message || "Mã OTP đã được gửi về email của bạn.");
			setStep("otp");
		} catch (error: any) {
			setError(
				error?.response?.data?.message ||
				"Không thể gửi mã OTP. Vui lòng thử lại."
			);
		} finally {
			setLoading(false);
		}
	};

	const handleVerifyOtp = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setError("");
		setMessage("");
		setLoading(true);

		try {
			const result = await authService.verifyForgotPasswordOtp({
				email: normalizedEmail,
				otp: otp.trim(),
			});

			if (!result.success || !result.data?.resetToken) {
				setError(result.message || "Mã OTP không hợp lệ.");
				return;
			}

			setResetToken(result.data.resetToken);
			setMessage("Xác thực OTP thành công. Vui lòng nhập mật khẩu mới.");
			setStep("password");
		} catch (error: any) {
			setError(
				error?.response?.data?.message ||
				"Mã OTP không đúng hoặc đã hết hạn."
			);
		} finally {
			setLoading(false);
		}
	};

	const handleResetPassword = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setError("");
		setMessage("");

		if (newPassword.length < 6) {
			setError("Mật khẩu mới phải có ít nhất 6 ký tự.");
			return;
		}

		if (newPassword !== confirmPassword) {
			setError("Mật khẩu xác nhận không khớp.");
			return;
		}

		setLoading(true);

		try {
			const result = await authService.resetPassword({
				resetToken,
				newPassword,
				confirmPassword,
			});

			if (!result.success) {
				setError(result.message || "Không thể đổi mật khẩu.");
				return;
			}

			setMessage("Đổi mật khẩu thành công. Bạn có thể đăng nhập lại.");
			setStep("done");
		} catch (error: any) {
			setError(
				error?.response?.data?.message ||
				"Token đổi mật khẩu không hợp lệ hoặc đã hết hạn."
			);
		} finally {
			setLoading(false);
		}
	};

	const handleResendOtp = async () => {
		if (!normalizedEmail) {
			setError("Vui lòng nhập email trước.");
			setStep("email");
			return;
		}

		setError("");
		setMessage("");
		setLoading(true);

		try {
			const result = await authService.sendForgotPasswordOtp({
				email: normalizedEmail,
			});

			if (!result.success) {
				setError(result.message || "Không thể gửi lại mã OTP.");
				return;
			}

			setOtp("");
			setMessage("Mã OTP mới đã được gửi về email của bạn.");
		} catch (error: any) {
			setError(
				error?.response?.data?.message ||
				"Không thể gửi lại mã OTP. Vui lòng thử lại."
			);
		} finally {
			setLoading(false);
		}
	};

	const goBackStep = () => {
		setError("");
		setMessage("");

		if (step === "otp") {
			setStep("email");
			return;
		}

		if (step === "password") {
			setStep("otp");
			return;
		}

		router.push("/user/auth/signin");
	};

	return (
		<div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
			<div className="hidden lg:flex bg-neutral-900 relative overflow-hidden flex-col justify-between p-16">
				<div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-rose-500/15 to-transparent rounded-full blur-[100px]" />
				<div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-amber-500/10 to-transparent rounded-full blur-[80px]" />

				<div className="relative z-10">
					<Link href="/user" className="text-2xl font-black tracking-[0.3em] text-white uppercase">
						Clicon
					</Link>
				</div>

				<div className="relative z-10 space-y-6">
					<h2 className="text-5xl font-bold text-white leading-tight tracking-tight">
						Lấy lại<br />
						mật khẩu<br />
						<span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-300 to-amber-200">
							an toàn.
						</span>
					</h2>
					<p className="text-white/40 text-lg max-w-sm leading-relaxed">
						Xác thực email bằng mã OTP để thiết lập lại mật khẩu tài khoản của bạn.
					</p>
				</div>

				<div className="relative z-10 flex gap-3">
					{[1, 2, 3].map((i) => (
						<div
							key={i}
							className={`h-1 rounded-full ${i === 1 ? "w-8 bg-white" : "w-4 bg-white/20"}`}
						/>
					))}
				</div>
			</div>

			<div className="flex items-center justify-center px-6 py-12 bg-white">
				<div className="w-full max-w-[420px] space-y-8">
					<div className="space-y-4">
						<button
							type="button"
							onClick={goBackStep}
							className="inline-flex items-center gap-2 text-sm font-medium text-neutral-500 hover:text-neutral-900 transition-colors"
						>
							<ArrowLeft size={17} />
							{step === "email" || step === "done" ? "Quay lại đăng nhập" : "Quay lại bước trước"}
						</button>

						<div>
							<h1 className="text-3xl font-bold text-neutral-900 tracking-tight">
								Quên mật khẩu
							</h1>
							<p className="text-neutral-500 mt-2">
								{step === "email" && "Nhập email để nhận mã OTP xác thực."}
								{step === "otp" && "Nhập mã OTP đã được gửi về email của bạn."}
								{step === "password" && "Tạo mật khẩu mới cho tài khoản."}
								{step === "done" && "Mật khẩu đã được cập nhật thành công."}
							</p>
						</div>

						<div className="grid grid-cols-3 gap-2">
							<div className={`h-1.5 rounded-full ${["email", "otp", "password", "done"].includes(step) ? "bg-neutral-900" : "bg-neutral-200"}`} />
							<div className={`h-1.5 rounded-full ${["otp", "password", "done"].includes(step) ? "bg-neutral-900" : "bg-neutral-200"}`} />
							<div className={`h-1.5 rounded-full ${["password", "done"].includes(step) ? "bg-neutral-900" : "bg-neutral-200"}`} />
						</div>
					</div>

					{error && (
						<p className="text-sm text-rose-600 bg-rose-50 p-3 rounded-xl">
							{error}
						</p>
					)}

					{message && (
						<p className="text-sm text-emerald-700 bg-emerald-50 p-3 rounded-xl">
							{message}
						</p>
					)}

					{step === "email" && (
						<form className="space-y-5" onSubmit={handleSendOtp}>
							<div className="rounded-2xl bg-neutral-50 border border-neutral-100 p-4 flex gap-3">
								<div className="w-10 h-10 rounded-xl bg-white border border-neutral-200 flex items-center justify-center shrink-0">
									<Mail size={19} className="text-neutral-900" />
								</div>
								<div>
									<p className="text-sm font-semibold text-neutral-900">Xác thực qua Email</p>
									<p className="text-sm text-neutral-500 mt-1">
										Hệ thống sẽ gửi mã OTP gồm 6 chữ số về email của bạn.
									</p>
								</div>
							</div>

							<div>
								<label className="text-[13px] font-medium text-neutral-700 block mb-2">
									Địa chỉ Email
								</label>
								<Input
									placeholder="you@example.com"
									type="email"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									required
									className="h-13 bg-neutral-50 border-neutral-200 rounded-xl text-neutral-900 placeholder:text-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:border-transparent"
								/>
							</div>

							<Button
								type="submit"
								disabled={loading}
								className="w-full bg-neutral-900 hover:bg-neutral-800 h-13 text-white font-semibold rounded-xl disabled:opacity-50 transition-all"
							>
								{loading ? "Đang gửi OTP..." : "Gửi mã OTP"}
							</Button>
						</form>
					)}

					{step === "otp" && (
						<form className="space-y-5" onSubmit={handleVerifyOtp}>
							<div className="rounded-2xl bg-neutral-50 border border-neutral-100 p-4 flex gap-3">
								<div className="w-10 h-10 rounded-xl bg-white border border-neutral-200 flex items-center justify-center shrink-0">
									<ShieldCheck size={19} className="text-neutral-900" />
								</div>
								<div>
									<p className="text-sm font-semibold text-neutral-900">Mã xác thực OTP</p>
									<p className="text-sm text-neutral-500 mt-1">
										Email nhận mã: <span className="font-medium text-neutral-800">{normalizedEmail}</span>
									</p>
								</div>
							</div>

							<div>
								<label className="text-[13px] font-medium text-neutral-700 block mb-2">
									Nhập mã OTP
								</label>
								<Input
									placeholder="123456"
									inputMode="numeric"
									maxLength={6}
									value={otp}
									onChange={(e) => {
										const value = e.target.value.replace(/\D/g, "");
										setOtp(value);
									}}
									required
									className="h-13 bg-neutral-50 border-neutral-200 rounded-xl text-neutral-900 tracking-[0.5em] text-center text-lg font-semibold placeholder:tracking-normal placeholder:text-base placeholder:font-normal focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:border-transparent"
								/>
							</div>

							<Button
								type="submit"
								disabled={loading || otp.length !== 6}
								className="w-full bg-neutral-900 hover:bg-neutral-800 h-13 text-white font-semibold rounded-xl disabled:opacity-50 transition-all"
							>
								{loading ? "Đang xác thực..." : "Xác thực OTP"}
							</Button>

							<button
								type="button"
								onClick={handleResendOtp}
								disabled={loading}
								className="w-full text-sm text-neutral-500 hover:text-neutral-900 transition-colors disabled:opacity-50"
							>
								Chưa nhận được mã? Gửi lại OTP
							</button>
						</form>
					)}

					{step === "password" && (
						<form className="space-y-5" onSubmit={handleResetPassword}>
							<div className="rounded-2xl bg-neutral-50 border border-neutral-100 p-4 flex gap-3">
								<div className="w-10 h-10 rounded-xl bg-white border border-neutral-200 flex items-center justify-center shrink-0">
									<KeyRound size={19} className="text-neutral-900" />
								</div>
								<div>
									<p className="text-sm font-semibold text-neutral-900">Thiết lập mật khẩu mới</p>
									<p className="text-sm text-neutral-500 mt-1">
										Mật khẩu mới nên có ít nhất 6 ký tự.
									</p>
								</div>
							</div>

							<div>
								<label className="text-[13px] font-medium text-neutral-700 block mb-2">
									Mật khẩu mới
								</label>
								<Input
									placeholder="••••••••"
									type="password"
									value={newPassword}
									onChange={(e) => setNewPassword(e.target.value)}
									required
									className="h-13 bg-neutral-50 border-neutral-200 rounded-xl text-neutral-900 placeholder:text-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:border-transparent"
								/>
							</div>

							<div>
								<label className="text-[13px] font-medium text-neutral-700 block mb-2">
									Xác nhận mật khẩu mới
								</label>
								<Input
									placeholder="••••••••"
									type="password"
									value={confirmPassword}
									onChange={(e) => setConfirmPassword(e.target.value)}
									required
									className="h-13 bg-neutral-50 border-neutral-200 rounded-xl text-neutral-900 placeholder:text-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:border-transparent"
								/>
							</div>

							<Button
								type="submit"
								disabled={loading}
								className="w-full bg-neutral-900 hover:bg-neutral-800 h-13 text-white font-semibold rounded-xl disabled:opacity-50 transition-all"
							>
								{loading ? "Đang đổi mật khẩu..." : "Đổi mật khẩu"}
							</Button>
						</form>
					)}

					{step === "done" && (
						<div className="space-y-5">
							<div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-6 text-center">
								<div className="mx-auto w-14 h-14 rounded-full bg-white border border-emerald-100 flex items-center justify-center mb-4">
									<CheckCircle2 size={30} className="text-emerald-600" />
								</div>
								<h2 className="text-lg font-bold text-neutral-900">
									Đổi mật khẩu thành công
								</h2>
								<p className="text-sm text-neutral-500 mt-2">
									Bạn hãy quay lại trang đăng nhập và sử dụng mật khẩu mới.
								</p>
							</div>

							<Button
								type="button"
								onClick={() => router.push("/user/auth/signin")}
								className="w-full bg-neutral-900 hover:bg-neutral-800 h-13 text-white font-semibold rounded-xl transition-all"
							>
								Quay lại đăng nhập
							</Button>
						</div>
					)}

					<div className="text-center">
						<span className="text-sm text-neutral-500">
							Đã nhớ mật khẩu?{" "}
						</span>
						<Link
							href="/user/auth/signin"
							className="text-sm font-semibold text-neutral-900 hover:underline"
						>
							Đăng nhập ngay
						</Link>
					</div>
				</div>
			</div>
		</div>
	);
}