"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, ExternalLink, RefreshCw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { adminSellerApprovalService } from "@/services/adminSellerApprovalService";
import type {
	SellerApprovalResponse,
	SellerApprovalStatus,
} from "@/types/auth";

const tabs: {
	label: string;
	value: SellerApprovalStatus;
}[] = [
	{ label: "Chờ duyệt", value: "PENDING" },
	{ label: "Đã duyệt", value: "APPROVED" },
	{ label: "Từ chối", value: "REJECTED" },
];

function statusLabel(status: SellerApprovalStatus) {
	if (status === "PENDING") return "Chờ duyệt";
	if (status === "APPROVED") return "Đã duyệt";
	return "Từ chối";
}

function statusClassName(status: SellerApprovalStatus) {
	if (status === "PENDING") {
		return "bg-amber-50 text-amber-700 border-amber-200";
	}

	if (status === "APPROVED") {
		return "bg-emerald-50 text-emerald-700 border-emerald-200";
	}

	return "bg-rose-50 text-rose-700 border-rose-200";
}

export default function SellerApprovalPage() {
	const [status, setStatus] = useState<SellerApprovalStatus>("PENDING");
	const [requests, setRequests] = useState<SellerApprovalResponse[]>([]);
	const [loading, setLoading] = useState(false);
	const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
	const [error, setError] = useState("");
	const [successMessage, setSuccessMessage] = useState("");

	const pendingCount = useMemo(
		() => requests.filter((item) => item.status === "PENDING").length,
		[requests]
	);

	const fetchRequests = async () => {
		setLoading(true);
		setError("");
		setSuccessMessage("");

		try {
			const result = await adminSellerApprovalService.getRequests(status);

			if (!result.success) {
				setError(result.message || "Không thể tải danh sách yêu cầu.");
				return;
			}

			setRequests(result.data || []);
		} catch (error: any) {
			setError(
				error?.response?.data?.message || "Không thể tải danh sách yêu cầu."
			);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchRequests();
	}, [status]);

	const handleApprove = async (id: string) => {
		const confirmed = window.confirm(
			"Bạn chắc chắn muốn phê duyệt người bán này?"
		);

		if (!confirmed) return;

		setActionLoadingId(id);
		setError("");
		setSuccessMessage("");

		try {
			const result = await adminSellerApprovalService.approve(id);

			if (!result.success) {
				setError(result.message || "Phê duyệt thất bại.");
				return;
			}

			setSuccessMessage("Đã phê duyệt người bán thành công.");
			await fetchRequests();
		} catch (error: any) {
			setError(error?.response?.data?.message || "Phê duyệt thất bại.");
		} finally {
			setActionLoadingId(null);
		}
	};

	const handleReject = async (id: string) => {
		const note = window.prompt("Nhập lý do từ chối, có thể bỏ trống:");

		if (note === null) return;

		setActionLoadingId(id);
		setError("");
		setSuccessMessage("");

		try {
			const result = await adminSellerApprovalService.reject(id, note);

			if (!result.success) {
				setError(result.message || "Từ chối thất bại.");
				return;
			}

			setSuccessMessage("Đã từ chối yêu cầu người bán.");
			await fetchRequests();
		} catch (error: any) {
			setError(error?.response?.data?.message || "Từ chối thất bại.");
		} finally {
			setActionLoadingId(null);
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">
						Duyệt người bán
					</h1>
					<p className="mt-1 text-sm text-muted-foreground">
						Kiểm tra giấy phép kinh doanh trước khi cấp quyền bán hàng.
					</p>
				</div>

				<Button
					type="button"
					variant="outline"
					onClick={fetchRequests}
					disabled={loading}
					className="gap-2"
				>
					<RefreshCw size={16} className={loading ? "animate-spin" : ""} />
					Làm mới
				</Button>
			</div>

			<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
				<div className="rounded-2xl border bg-white p-5 shadow-sm">
					<p className="text-sm text-muted-foreground">Yêu cầu hiện tại</p>
					<p className="mt-2 text-3xl font-bold">{requests.length}</p>
				</div>

				<div className="rounded-2xl border bg-white p-5 shadow-sm">
					<p className="text-sm text-muted-foreground">Đang chờ duyệt</p>
					<p className="mt-2 text-3xl font-bold">{pendingCount}</p>
				</div>

				<div className="rounded-2xl border bg-white p-5 shadow-sm">
					<p className="text-sm text-muted-foreground">Trạng thái đang xem</p>
					<p className="mt-2 text-2xl font-bold">{statusLabel(status)}</p>
				</div>
			</div>

			<div className="flex flex-wrap gap-2 border-b pb-3">
				{tabs.map((tab) => (
					<button
						key={tab.value}
						type="button"
						onClick={() => setStatus(tab.value)}
						className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
							status === tab.value
								? "bg-neutral-900 text-white"
								: "bg-white text-muted-foreground border hover:text-foreground"
						}`}
					>
						{tab.label}
					</button>
				))}
			</div>

			{error && (
				<div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
					{error}
				</div>
			)}

			{successMessage && (
				<div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
					{successMessage}
				</div>
			)}

			{loading ? (
				<div className="rounded-2xl border border-dashed bg-white p-12 text-center text-muted-foreground">
					Đang tải danh sách yêu cầu...
				</div>
			) : requests.length === 0 ? (
				<div className="rounded-2xl border border-dashed bg-white p-12 text-center text-muted-foreground">
					Không có yêu cầu nào trong trạng thái này.
				</div>
			) : (
				<div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
					{requests.map((item) => (
						<div
							key={item.id}
							className="overflow-hidden rounded-2xl border bg-white shadow-sm"
						>
							<div className="grid grid-cols-1 md:grid-cols-[220px_1fr]">
								<div className="relative min-h-[220px] bg-neutral-100">
									<img
										src={item.businessLicenseUrl}
										alt={`Giấy phép kinh doanh của ${item.username}`}
										className="h-full w-full object-cover"
									/>

									<button
										type="button"
										onClick={() => window.open(item.businessLicenseUrl, "_blank")}
										className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-neutral-800 shadow-sm hover:bg-white"
									>
										Xem ảnh
										<ExternalLink size={13} />
									</button>
								</div>

								<div className="flex flex-col justify-between p-5">
									<div className="space-y-4">
										<div className="flex items-start justify-between gap-3">
											<div>
												<h2 className="text-lg font-bold text-neutral-900">
													{item.username}
												</h2>
												<p className="mt-1 text-sm text-muted-foreground">
													{item.email}
												</p>
											</div>

											<span
												className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusClassName(
													item.status
												)}`}
											>
												{statusLabel(item.status)}
											</span>
										</div>

										<div className="rounded-xl bg-neutral-50 p-3 text-sm text-muted-foreground">
											<p>
												<span className="font-semibold text-neutral-700">
													User ID:
												</span>{" "}
												{item.userId}
											</p>

											{item.adminNote && (
												<p className="mt-2">
													<span className="font-semibold text-neutral-700">
														Ghi chú:
													</span>{" "}
													{item.adminNote}
												</p>
											)}
										</div>
									</div>

									{item.status === "PENDING" && (
										<div className="mt-5 flex flex-col gap-2 sm:flex-row">
											<Button
												type="button"
												onClick={() => handleApprove(item.id)}
												disabled={actionLoadingId === item.id}
												className="flex-1 gap-2 bg-emerald-600 hover:bg-emerald-700"
											>
												<CheckCircle2 size={16} />
												Phê duyệt
											</Button>

											<Button
												type="button"
												variant="outline"
												onClick={() => handleReject(item.id)}
												disabled={actionLoadingId === item.id}
												className="flex-1 gap-2 border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
											>
												<XCircle size={16} />
												Từ chối
											</Button>
										</div>
									)}
								</div>
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	);
}