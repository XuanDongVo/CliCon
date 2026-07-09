"use client";

import {useCallback, useEffect, useMemo, useState} from "react";
import {
	CheckCircle2,
	CircleHelp,
	Clock3,
	Gavel,
	Package,
	Send,
	ShieldCheck,
	Upload,
	X,
} from "lucide-react";
import {toast} from "sonner";
import {complaintService} from "@/services/complaint";
import type {
	ComplaintResponse,
	ComplaintStatus,
	ComplaintTargetType,
	ComplaintType,
	CreateComplaintPayload,
} from "@/types/complaint";

const targetOptions: {
	value: ComplaintTargetType;
	label: string;
	description: string;
	icon: typeof Package;
}[] = [
	{
		value: "ORDER",
		label: "Đơn hàng",
		description: "Khiếu nại đơn mua hàng",
		icon: Package,
	},
	{
		value: "AUCTION_SESSION",
		label: "Phiên đấu giá",
		description: "Giá thầu, kết quả, thanh toán",
		icon: Gavel,
	},
	{
		value: "OTHER",
		label: "Khác",
		description: "Vấn đề cần hỗ trợ thêm",
		icon: CircleHelp,
	},
];

const complaintTypeOptionsByTarget: Record<
	ComplaintTargetType,
	{ value: ComplaintType; label: string }[]
> = {
	ORDER: [
		{value: "PRODUCT_DAMAGED", label: "Sản phẩm bị lỗi / hư hỏng"},
		{value: "PRODUCT_NOT_AS_DESCRIBED", label: "Sản phẩm không đúng mô tả"},
		{value: "PAYMENT_PROBLEM", label: "Vấn đề thanh toán"},
		{value: "SHIPPING_PROBLEM", label: "Vấn đề vận chuyển"},
		{value: "SELLER_NO_RESPONSE", label: "Người bán không phản hồi"},
		{value: "OTHER", label: "Khác"},
	],
	AUCTION_SESSION: [
		{value: "AUCTION_BID_PROBLEM", label: "Vấn đề đặt giá / trả giá"},
		{value: "AUCTION_RESULT_PROBLEM", label: "Vấn đề kết quả phiên đấu giá"},
		{value: "PAYMENT_PROBLEM", label: "Vấn đề thanh toán sau đấu giá"},
		{value: "SELLER_NO_RESPONSE", label: "Người bán không phản hồi"},
		{value: "OTHER", label: "Khác"},
	],
	OTHER: [{value: "OTHER", label: "Khác"}],
};

function getDefaultComplaintType(targetType: ComplaintTargetType): ComplaintType {
	return complaintTypeOptionsByTarget[targetType][0].value;
}

function targetIdPlaceholder(targetType: ComplaintTargetType) {
	switch (targetType) {
		case "ORDER":
			return "VD: mã đơn hàng";
		case "AUCTION_SESSION":
			return "VD: mã phiên đấu giá";
		case "OTHER":
			return "Không bắt buộc";
		default:
			return "Nhập mã liên quan";
	}
}

function targetTypeLabel(targetType: ComplaintTargetType) {
	switch (targetType) {
		case "ORDER":
			return "Đơn hàng";
		case "AUCTION_SESSION":
			return "Phiên đấu giá";
		case "OTHER":
			return "Khác";
		default:
			return targetType;
	}
}

function statusLabel(status: ComplaintStatus) {
	switch (status) {
		case "PENDING":
			return "Chờ xử lý";
		case "PROCESSING":
			return "Đang xử lý";
		case "RESOLVED":
			return "Đã xử lý";
		case "REJECTED":
			return "Từ chối";
		case "CANCELLED":
			return "Đã hủy";
		default:
			return status;
	}
}

function statusClass(status: ComplaintStatus) {
	switch (status) {
		case "PENDING":
			return "bg-amber-50 text-amber-700 border-amber-200";
		case "PROCESSING":
			return "bg-blue-50 text-blue-700 border-blue-200";
		case "RESOLVED":
			return "bg-green-50 text-green-700 border-green-200";
		case "REJECTED":
			return "bg-red-50 text-red-700 border-red-200";
		case "CANCELLED":
			return "bg-neutral-100 text-neutral-600 border-neutral-200";
		default:
			return "bg-neutral-100 text-neutral-600 border-neutral-200";
	}
}

const initialForm: CreateComplaintPayload = {
	targetType: "ORDER",
	complaintType: "PRODUCT_DAMAGED",
	targetId: "",
	title: "",
	content: "",
	contactEmail: "",
	contactPhone: "",
};

export default function UserComplaintsPage() {
	const [complaints, setComplaints] = useState<ComplaintResponse[]>([]);
	const [loading, setLoading] = useState(true);
	const [submitting, setSubmitting] = useState(false);
	const [form, setForm] = useState<CreateComplaintPayload>(initialForm);
	const [files, setFiles] = useState<File[]>([]);
	const [fileInputKey, setFileInputKey] = useState(0);

	const currentComplaintTypeOptions = useMemo(
		() => complaintTypeOptionsByTarget[form.targetType],
		[form.targetType]
	);

	const loadComplaints = useCallback(async () => {
		try {
			setLoading(true);
			const response = await complaintService.getMyComplaints(0, 5);
			setComplaints(response.data?.content ?? []);
		} catch (error: any) {
			toast.error(
				error?.response?.data?.message || "Không thể tải danh sách khiếu nại"
			);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		loadComplaints();
	}, [loadComplaints]);

	function updateForm<K extends keyof CreateComplaintPayload>(
		key: K,
		value: CreateComplaintPayload[K]
	) {
		setForm((prev) => ({...prev, [key]: value}));
	}

	function updateTargetType(targetType: ComplaintTargetType) {
		setForm((prev) => ({
			...prev,
			targetType,
			complaintType: getDefaultComplaintType(targetType),
			targetId: targetType === "OTHER" ? "" : prev.targetId,
		}));
	}

	async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();

		if (form.targetType !== "OTHER" && !form.targetId?.trim()) {
			toast.error("Vui lòng nhập mã liên quan");
			return;
		}

		if (!form.title.trim()) {
			toast.error("Vui lòng nhập tiêu đề khiếu nại");
			return;
		}

		if (!form.content.trim()) {
			toast.error("Vui lòng nhập nội dung khiếu nại");
			return;
		}

		try {
			setSubmitting(true);
			await complaintService.createComplaint(
				{
					...form,
					targetId: form.targetId?.trim() || undefined,
					title: form.title.trim(),
					content: form.content.trim(),
					contactEmail: form.contactEmail?.trim() || undefined,
					contactPhone: form.contactPhone?.trim() || undefined,
				},
				files
			);

			toast.success("Gửi khiếu nại thành công");
			setForm(initialForm);
			setFiles([]);
			setFileInputKey((prev) => prev + 1);
			await loadComplaints();
		} catch (error: any) {
			toast.error(error?.response?.data?.message || "Gửi khiếu nại thất bại");
		} finally {
			setSubmitting(false);
		}
	}

	async function handleCancel(id: string) {
		const confirmCancel = window.confirm("Bạn có chắc muốn hủy khiếu nại này?");
		if (!confirmCancel) return;

		try {
			await complaintService.cancelComplaint(id);
			toast.success("Đã hủy khiếu nại");
			await loadComplaints();
		} catch (error: any) {
			toast.error(error?.response?.data?.message || "Không thể hủy khiếu nại");
		}
	}

	return (
		<div className="min-h-screen bg-neutral-50">
			<section className="bg-white border-b border-neutral-100">
				<div className="max-w-[1180px] mx-auto px-4 sm:px-6 py-7">
					<p className="text-[11px] uppercase tracking-[0.32em] text-neutral-400 font-semibold mb-2">
						Biểu mẫu khiếu nại
					</p>
					<div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
						<div>
							<h1 className="text-3xl font-bold text-neutral-950 tracking-tight">
								Thông tin cần hỗ trợ
							</h1>
							<p className="mt-2 max-w-2xl text-sm text-neutral-500 leading-6">
								Gửi khiếu nại liên quan đến đơn hàng hoặc phiên đấu giá. Admin
								sẽ kiểm tra và phản hồi trong 24 - 48h.
							</p>
						</div>
						<div className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-4 py-2 text-sm text-neutral-600 w-fit">
							<Clock3 size={16}/> Phản hồi 24 - 48h
						</div>
					</div>
				</div>
			</section>

			<main className="max-w-[1180px] mx-auto px-4 sm:px-6 py-6">
				<div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-5">
					<aside className="space-y-5">
						<div className="bg-white rounded-2xl border border-neutral-100 p-5">
							<div className="w-11 h-11 rounded-2xl bg-neutral-950 text-white flex items-center justify-center mb-4">
								<ShieldCheck size={21}/>
							</div>
							<h2 className="text-lg font-bold text-neutral-950 mb-4">
								Quy trình xử lý
							</h2>
							<div className="space-y-4">
								{[
									["Gửi khiếu nại", "Chọn vấn đề và mô tả nội dung."],
									["Admin kiểm tra", "Đối chiếu đơn hàng hoặc phiên đấu giá."],
									["Phản hồi kết quả", "Cập nhật trạng thái và nội dung xử lý."],
								].map(([title, desc], index) => (
									<div key={title} className="flex gap-3">
										<div className="w-7 h-7 rounded-full bg-neutral-950 text-white text-xs font-bold flex items-center justify-center shrink-0">
											{index + 1}
										</div>
										<div>
											<p className="font-semibold text-neutral-900 text-sm">
												{title}
											</p>
											<p className="text-sm text-neutral-500 mt-1">{desc}</p>
										</div>
									</div>
								))}
							</div>
						</div>

						<div className="bg-white rounded-2xl border border-neutral-100 p-5">
							<h2 className="text-lg font-bold text-neutral-950 mb-4">
								Khiếu nại gần đây
							</h2>
							{loading ? (
								<p className="text-sm text-neutral-500">Đang tải...</p>
							) : complaints.length === 0 ? (
								<p className="text-sm text-neutral-500">
									Bạn chưa có khiếu nại nào.
								</p>
							) : (
								<div className="space-y-3">
									{complaints.map((item) => (
										<div
											key={item.id}
											className="rounded-2xl border border-neutral-100 bg-neutral-50 p-4"
										>
											<div className="flex items-start justify-between gap-3">
												{/*<p className="font-bold text-neutral-950">*/}
												{/*  #{item.id.slice(0, 8)}*/}
												{/*</p>*/}
												<span
													className={`text-[11px] px-2.5 py-1 rounded-full border whitespace-nowrap ${statusClass(
														item.status
													)}`}
												>
                          {statusLabel(item.status)}
                        </span>
											</div>
											<p className="font-semibold text-sm text-neutral-900 mt-3 line-clamp-1">
												{item.title}
											</p>
											<p className="text-xs text-neutral-500 mt-1 line-clamp-1">
												{item.targetName || targetTypeLabel(item.targetType)}
											</p>
											{item.status === "PENDING" && (
												<button
													type="button"
													onClick={() => handleCancel(item.id)}
													className="mt-3 text-xs font-semibold text-red-600 hover:text-red-700"
												>
													Hủy khiếu nại
												</button>
											)}
										</div>
									))}
								</div>
							)}
						</div>
					</aside>

					<section className="bg-white rounded-2xl border border-neutral-100 p-5 sm:p-6">
						<form onSubmit={handleSubmit} className="space-y-5">
							<div>
								<label className="block text-sm font-semibold text-neutral-900 mb-3">
									Khiếu nại liên quan đến
								</label>
								<div className="grid grid-cols-1 md:grid-cols-3 gap-3">
									{targetOptions.map((target) => {
										const Icon = target.icon;
										const active = form.targetType === target.value;
										return (
											<button
												key={target.value}
												type="button"
												onClick={() => updateTargetType(target.value)}
												className={`text-left rounded-2xl border p-4 transition-all min-h-[92px] ${
													active
														? "bg-neutral-950 text-white border-neutral-950 shadow-sm"
														: "bg-white text-neutral-950 border-neutral-200 hover:border-neutral-400"
												}`}
											>
												<Icon
													size={21}
													className={active ? "text-white" : "text-neutral-900"}
												/>
												<p className="font-bold mt-3">{target.label}</p>
												<p
													className={`text-sm mt-1 ${
														active ? "text-white/70" : "text-neutral-500"
													}`}
												>
													{target.description}
												</p>
											</button>
										);
									})}
								</div>
							</div>

							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<div>
									<label className="block text-sm font-semibold text-neutral-900 mb-2">
										Loại khiếu nại
									</label>
									<select
										value={form.complaintType}
										onChange={(e) =>
											updateForm("complaintType", e.target.value as ComplaintType)
										}
										className="w-full h-12 rounded-2xl border border-neutral-200 bg-white px-4 text-sm outline-none focus:border-neutral-950"
									>
										{currentComplaintTypeOptions.map((option) => (
											<option key={option.value} value={option.value}>
												{option.label}
											</option>
										))}
									</select>
								</div>

								<div>
									<label className="block text-sm font-semibold text-neutral-900 mb-2">
										Mã liên quan
									</label>
									<input
										value={form.targetId || ""}
										onChange={(e) => updateForm("targetId", e.target.value)}
										placeholder={targetIdPlaceholder(form.targetType)}
										disabled={form.targetType === "OTHER"}
										className="w-full h-12 rounded-2xl border border-neutral-200 bg-white px-4 text-sm outline-none focus:border-neutral-950 disabled:bg-neutral-50 disabled:text-neutral-400"
									/>
								</div>
							</div>

							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<div>
									<label className="block text-sm font-semibold text-neutral-900 mb-2">
										Email liên hệ
									</label>
									<input
										type="email"
										value={form.contactEmail || ""}
										onChange={(e) => updateForm("contactEmail", e.target.value)}
										placeholder="Email để shop phản hồi"
										className="w-full h-12 rounded-2xl border border-neutral-200 bg-white px-4 text-sm outline-none focus:border-neutral-950"
									/>
								</div>

								<div>
									<label className="block text-sm font-semibold text-neutral-900 mb-2">
										Số điện thoại
									</label>
									<input
										value={form.contactPhone || ""}
										onChange={(e) => updateForm("contactPhone", e.target.value)}
										placeholder="Số điện thoại liên hệ"
										className="w-full h-12 rounded-2xl border border-neutral-200 bg-white px-4 text-sm outline-none focus:border-neutral-950"
									/>
								</div>
							</div>

							<div>
								<label className="block text-sm font-semibold text-neutral-900 mb-2">
									Tiêu đề khiếu nại
								</label>
								<input
									value={form.title}
									onChange={(e) => updateForm("title", e.target.value)}
									placeholder="VD: Không thể thanh toán phiên đấu giá"
									className="w-full h-12 rounded-2xl border border-neutral-200 bg-white px-4 text-sm outline-none focus:border-neutral-950"
								/>
							</div>

							<div>
								<label className="block text-sm font-semibold text-neutral-900 mb-2">
									Nội dung khiếu nại
								</label>
								<textarea
									rows={5}
									value={form.content}
									onChange={(e) => updateForm("content", e.target.value)}
									placeholder="Mô tả rõ vấn đề, thời gian phát sinh và mong muốn hỗ trợ..."
									className="w-full rounded-2xl border border-neutral-200 bg-white p-4 text-sm outline-none focus:border-neutral-950 resize-none"
								/>
							</div>

							<div>
								<label className="block text-sm font-semibold text-neutral-900 mb-2">
									Ảnh minh chứng
								</label>
								<label className="flex min-h-[96px] cursor-pointer items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 px-4 text-center hover:bg-neutral-100">
									<input
										key={fileInputKey}
										type="file"
										multiple
										accept="image/*"
										className="hidden"
										onChange={(e) => setFiles(Array.from(e.target.files || []))}
									/>
									<span className="text-sm text-neutral-500 flex items-center gap-2">
                    <Upload size={18}/> Chọn ảnh minh chứng nếu có
                  </span>
								</label>

								{files.length > 0 && (
									<div className="mt-3 flex flex-wrap gap-2">
										{files.map((file, index) => (
											<span
												key={`${file.name}-${index}`}
												className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs text-neutral-600"
											>
                        {file.name}
												<button
													type="button"
													onClick={() =>
														setFiles((prev) => prev.filter((_, i) => i !== index))
													}
													className="text-neutral-400 hover:text-red-600"
												>
                          <X size={13}/>
                        </button>
                      </span>
										))}
									</div>
								)}
							</div>

							<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
								<p className="text-xs text-neutral-500 leading-5">
									Bằng việc gửi khiếu nại, bạn xác nhận thông tin cung cấp là
									chính xác để admin kiểm tra.
								</p>
								<button
									type="submit"
									disabled={submitting}
									className="h-12 px-7 rounded-full bg-neutral-950 text-white text-sm font-semibold hover:bg-neutral-800 disabled:opacity-60 inline-flex items-center justify-center gap-2"
								>
									{submitting ? "Đang gửi..." : "Gửi khiếu nại"}
									<Send size={16}/>
								</button>
							</div>
						</form>
					</section>
				</div>
			</main>
		</div>
	);
}
