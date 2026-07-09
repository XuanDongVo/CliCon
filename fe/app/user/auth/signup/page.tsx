"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/authService";

type RegisterRole = "USER" | "SELLER";

export default function SignUp() {
	const router = useRouter();

	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [role, setRole] = useState<RegisterRole>("USER");
	const [businessLicense, setBusinessLicense] = useState<File | null>(null);
	const [agree, setAgree] = useState(false);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [successMessage, setSuccessMessage] = useState("");

	const handleSignUp = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setError("");
		setSuccessMessage("");

		if (password !== confirmPassword) {
			setError("Mật khẩu không khớp.");
			return;
		}

		if (role === "SELLER" && !businessLicense) {
			setError("Vui lòng tải lên ảnh giấy phép kinh doanh.");
			return;
		}

		if (!agree) {
			setError("Vui lòng đồng ý với điều khoản.");
			return;
		}

		setLoading(true);

		try {
			const result =
				role === "SELLER"
					? await authService.registerSeller({
							name,
							email,
							password,
							businessLicense: businessLicense as File,
						})
					: await authService.register({
							name,
							email,
							password,
							role: "USER",
						});

			if (!result.success) {
				setError(result.message || "Đăng ký thất bại.");
				return;
			}

			setSuccessMessage(
				role === "SELLER"
					? "Yêu cầu đăng ký người bán đã được gửi. Bạn có thể đăng nhập như người mua trong thời gian chờ admin phê duyệt."
					: "Tạo tài khoản người mua thành công! Đang chuyển đến trang đăng nhập..."
			);

			setTimeout(() => {
				router.replace("/user/auth/signin");
			}, 1400);
		} catch (error: any) {
			setError(error?.response?.data?.message || "Đăng ký thất bại.");
		} finally {
			setLoading(false);
		}
	};

	const inputCls =
		"h-[52px] bg-neutral-50 border-neutral-200 rounded-xl text-neutral-900 placeholder:text-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:border-transparent";

	const roleCardCls = (currentRole: RegisterRole) =>
		`relative rounded-xl border bg-white px-4 py-3 text-left transition-all ${
			role === currentRole
				? "border-neutral-900 ring-1 ring-neutral-900 shadow-sm"
				: "border-neutral-200 hover:border-neutral-400"
		}`;

	return (
		<div className="min-h-[calc(100vh-160px)] grid grid-cols-1 lg:grid-cols-2">
			<div className="hidden lg:flex bg-neutral-900 relative overflow-hidden flex-col justify-between p-16">
				<div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-rose-500/15 to-transparent rounded-full blur-[100px]" />
				<div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-amber-500/10 to-transparent rounded-full blur-[80px]" />

				<div className="relative z-10">
					<Link
						href="/user"
						className="text-2xl font-black tracking-[0.3em] text-white uppercase"
					>
						Clicon
					</Link>
				</div>

				<div className="relative z-10 space-y-6">
					<h2 className="text-5xl font-bold text-white leading-tight tracking-tight">
						Bắt đầu
						<br />
						hành trình
						<br />
						<span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-300 to-amber-200">
							ngay hôm nay.
						</span>
					</h2>

					<p className="text-white/45 text-lg max-w-sm leading-relaxed">
						Tạo tài khoản để mua sắm, đấu giá hoặc gửi yêu cầu trở thành người
						bán trên CLICON.
					</p>
				</div>

				<div className="relative z-10 flex gap-3">
					{[1, 2, 3].map((i) => (
						<div
							key={i}
							className={`h-1 rounded-full ${
								i === 2 ? "w-8 bg-white" : "w-4 bg-white/20"
							}`}
						/>
					))}
				</div>
			</div>

			<div className="flex items-center justify-center px-6 py-10 bg-white">
				<div className="w-full max-w-[430px]">
					<div className="mb-7">
						<h1 className="text-3xl font-bold text-neutral-900 tracking-tight">
							Tạo tài khoản
						</h1>

						<p className="text-neutral-500 mt-2">
							Đã có tài khoản?{" "}
							<Link
								href="/user/auth/signin"
								className="text-neutral-900 font-semibold hover:underline"
							>
								Đăng nhập
							</Link>
						</p>
					</div>

					<form className="space-y-4" onSubmit={handleSignUp}>
						<div>
							<label className="text-[13px] font-medium text-neutral-700 block mb-2">
								Họ và tên
							</label>
							<Input
								placeholder="Nguyễn Văn A"
								type="text"
								value={name}
								onChange={(e) => setName(e.target.value)}
								required
								className={inputCls}
							/>
						</div>

						<div>
							<label className="text-[13px] font-medium text-neutral-700 block mb-2">
								Địa chỉ Email
							</label>
							<Input
								placeholder="ban@email.com"
								type="email"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								required
								className={inputCls}
							/>
						</div>

						<div>
							<label className="text-[13px] font-medium text-neutral-700 block mb-2">
								Mật khẩu
							</label>
							<Input
								placeholder="Tối thiểu 6 ký tự"
								type="password"
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								required
								minLength={6}
								className={inputCls}
							/>
						</div>

						<div>
							<label className="text-[13px] font-medium text-neutral-700 block mb-2">
								Xác nhận mật khẩu
							</label>
							<Input
								placeholder="Nhập lại mật khẩu"
								type="password"
								value={confirmPassword}
								onChange={(e) => setConfirmPassword(e.target.value)}
								required
								minLength={6}
								className={inputCls}
							/>
						</div>

						<div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-3">
							<div className="flex items-center justify-between mb-3 gap-3">
								<p className="text-[13px] font-semibold text-neutral-800">
									Loại tài khoản
								</p>
								<p className="text-[12px] text-neutral-500 text-right">
									Người bán cần admin phê duyệt
								</p>
							</div>

							<div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
								<button
									type="button"
									aria-pressed={role === "USER"}
									onClick={() => {
										setRole("USER");
										setBusinessLicense(null);
									}}
									className={roleCardCls("USER")}
								>
									<div className="flex items-start gap-3">
										<span
											className={`mt-1 h-4 w-4 rounded-full border flex items-center justify-center ${
												role === "USER"
													? "border-neutral-900"
													: "border-neutral-300"
											}`}
										>
											{role === "USER" && (
												<span className="h-2 w-2 rounded-full bg-neutral-900" />
											)}
										</span>

										<span>
											<span className="block text-sm font-semibold text-neutral-900">
												Người mua
											</span>
											<span className="block mt-0.5 text-xs leading-relaxed text-neutral-500">
												Mua hàng, đấu giá và theo dõi đơn.
											</span>
										</span>
									</div>
								</button>

								<button
									type="button"
									aria-pressed={role === "SELLER"}
									onClick={() => setRole("SELLER")}
									className={roleCardCls("SELLER")}
								>
									<div className="flex items-start gap-3">
										<span
											className={`mt-1 h-4 w-4 rounded-full border flex items-center justify-center ${
												role === "SELLER"
													? "border-neutral-900"
													: "border-neutral-300"
											}`}
										>
											{role === "SELLER" && (
												<span className="h-2 w-2 rounded-full bg-neutral-900" />
											)}
										</span>

										<span>
											<span className="block text-sm font-semibold text-neutral-900">
												Người bán
											</span>
											<span className="block mt-0.5 text-xs leading-relaxed text-neutral-500">
												Gửi giấy phép và chờ duyệt.
											</span>
										</span>
									</div>
								</button>
							</div>

							{role === "SELLER" && (
								<div className="mt-3 rounded-xl border border-dashed border-neutral-300 bg-white p-4">
									<div className="flex items-start justify-between gap-4">
										<div>
											<p className="text-sm font-semibold text-neutral-900">
												Giấy phép kinh doanh
											</p>
											<p className="mt-1 text-xs leading-relaxed text-neutral-500">
												Tải ảnh giấy phép kinh doanh để admin kiểm duyệt trước khi
												kích hoạt quyền người bán.
											</p>
										</div>
									</div>

									<label className="mt-3 flex min-h-[52px] cursor-pointer items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 px-4 text-center text-sm font-medium text-neutral-700 hover:bg-neutral-100">
										<input
											type="file"
											accept="image/*"
											className="hidden"
											onChange={(e) => {
												const file = e.target.files?.[0] || null;

												if (file && !file.type.startsWith("image/")) {
													setError("Vui lòng chọn file ảnh hợp lệ.");
													setBusinessLicense(null);
													return;
												}

												setError("");
												setBusinessLicense(file);
											}}
										/>

										{businessLicense
											? businessLicense.name
											: "Chọn ảnh giấy phép kinh doanh"}
									</label>

									{businessLicense && (
										<div className="mt-3 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50">
											<img
												src={URL.createObjectURL(businessLicense)}
												alt="Giấy phép kinh doanh"
												className="h-40 w-full object-cover"
											/>
										</div>
									)}

									<p className="mt-2 text-xs leading-relaxed text-amber-700 bg-amber-50 rounded-lg p-2">
										Sau khi gửi yêu cầu, tài khoản vẫn đăng nhập được như người mua.
										Quyền bán hàng chỉ được mở khi admin phê duyệt.
									</p>
								</div>
							)}
						</div>

						<label className="flex items-start gap-2 text-sm cursor-pointer text-neutral-500">
							<input
								type="checkbox"
								className="w-4 h-4 rounded border-neutral-300 accent-neutral-900 mt-0.5"
								checked={agree}
								onChange={(e) => setAgree(e.target.checked)}
							/>
							<span>
								Tôi đồng ý với{" "}
								<Link
									href="#"
									className="text-neutral-900 font-medium hover:underline"
								>
									Điều khoản
								</Link>{" "}
								và{" "}
								<Link
									href="#"
									className="text-neutral-900 font-medium hover:underline"
								>
									Chính sách bảo mật
								</Link>
							</span>
						</label>

						{error && (
							<p className="text-sm text-rose-600 bg-rose-50 p-3 rounded-xl">
								{error}
							</p>
						)}

						{successMessage && (
							<p className="text-sm text-emerald-600 bg-emerald-50 p-3 rounded-xl">
								{successMessage}
							</p>
						)}

						<Button
							type="submit"
							disabled={loading}
							className="w-full bg-neutral-900 hover:bg-neutral-800 h-[52px] text-white font-semibold rounded-xl disabled:opacity-50"
						>
							{loading
								? role === "SELLER"
									? "Đang gửi yêu cầu..."
									: "Đang tạo tài khoản..."
								: role === "SELLER"
									? "Gửi yêu cầu đăng ký người bán"
									: "Tạo tài khoản người mua"}
						</Button>
					</form>
				</div>
			</div>
		</div>
	);
}