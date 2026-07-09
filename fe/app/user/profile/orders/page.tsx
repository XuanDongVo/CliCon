"use client";

import {useEffect, useMemo, useState} from "react";
import Link from "next/link";
import {
	ChevronLeft,
	ChevronRight,
	Clock3,
	Package,
	RotateCcw,
	Star,
	Truck,
	X,
} from "lucide-react";
import {orderService} from "@/services/orderService";
import {reviewService} from "@/services/reviewService";
import type {OrderHistory, OrderStatus} from "@/types/order";
import {toast} from "sonner";

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
	NOT_PAID: "Chưa thanh toán",
	PAID: "Đã thanh toán",
	DELIVERING: "Đang giao",
	DELIVERED: "Đã giao",
	CANCELED: "Đã hủy",
};

const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
	NOT_PAID: "border-amber-200 bg-amber-50 text-amber-700",
	PAID: "border-emerald-200 bg-emerald-50 text-emerald-700",
	DELIVERING: "border-sky-200 bg-sky-50 text-sky-700",
	DELIVERED: "border-neutral-200 bg-neutral-100 text-neutral-700",
	CANCELED: "border-rose-200 bg-rose-50 text-rose-700",
};

type OrderStatusFilter = "ALL" | Exclude<OrderStatus, "NOT_PAID">;

const ORDER_STATUS_FILTERS: { value: OrderStatusFilter; label: string }[] = [
	{value: "ALL", label: "Tất cả"},
	{value: "PAID", label: ORDER_STATUS_LABELS.PAID},
	{value: "DELIVERING", label: ORDER_STATUS_LABELS.DELIVERING},
	{value: "DELIVERED", label: ORDER_STATUS_LABELS.DELIVERED},
	{value: "CANCELED", label: ORDER_STATUS_LABELS.CANCELED},
];

const PAYMENT_METHOD_LABELS: Record<string, string> = {
	COD: "Thanh toán khi nhận hàng",
	VNPAY: "Thanh toán qua VNPAY",
};

const formatVnd = (value: number) => `${value.toLocaleString("vi-VN").replace(/,/g, ".")}đ`;

const formatDateTime = (value: string) =>
	new Intl.DateTimeFormat("vi-VN", {
		dateStyle: "medium",
		timeStyle: "short",
	}).format(new Date(value));

type ReviewTarget = {
	orderId: OrderHistory["orderId"];
	orderItemId: string | number;
	productId: string | number;
	name: string;
	image?: string | null;
};

export default function UserOrderHistoryPage() {
	const [orders, setOrders] = useState<OrderHistory[]>([]);
	const [page, setPage] = useState(0);
	const [totalPages, setTotalPages] = useState(0);
	const [activeStatus, setActiveStatus] = useState<OrderStatusFilter>("ALL");
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [reviewTarget, setReviewTarget] = useState<ReviewTarget | null>(null);
	const [reviewContent, setReviewContent] = useState("");
	const [reviewRating, setReviewRating] = useState(5);
	const [reviewError, setReviewError] = useState<string | null>(null);
	const [reviewSubmitting, setReviewSubmitting] = useState(false);

	useEffect(() => {
		let mounted = true;

		const loadOrders = async () => {
			try {
				setLoading(true);
				setError(null);

				const response = await orderService.getMyOrders(page, 10);

				if (!response.success || !response.data) {
					throw new Error(response.message || "Không thể tải lịch sử đơn hàng");
				}

				if (!mounted) return;

				setOrders(response.data.content || []);
				setTotalPages(response.data.totalPages || 0);
			} catch (loadError) {
				if (!mounted) return;
				setError(loadError instanceof Error ? loadError.message : "Không thể tải lịch sử đơn hàng");
			} finally {
				if (mounted) setLoading(false);
			}
		};

		void loadOrders();

		return () => {
			mounted = false;
		};
	}, [page]);

	const filteredOrders = useMemo(() => {
		if (activeStatus === "ALL") {
			return orders;
		}

		return orders.filter((order) => order.orderStatus === activeStatus);
	}, [activeStatus, orders]);

	const openReviewModal = (target: ReviewTarget) => {
		setReviewTarget(target);
		setReviewRating(5);
		setReviewContent("");
		setReviewError(null);
	};

	const closeReviewModal = () => {
		if (reviewSubmitting) return;

		setReviewTarget(null);
		setReviewRating(5);
		setReviewContent("");
		setReviewError(null);
	};

	const handleSubmitReview = async () => {
		if (!reviewTarget) return;

		const trimmedContent = reviewContent.trim();

		if (!trimmedContent) {
			setReviewError("Vui lòng nhập nội dung đánh giá");
			return;
		}

		try {
			setReviewSubmitting(true);
			setReviewError(null);

			// 1. Chuẩn bị payload
			const payload = {
				content: trimmedContent,
				rating: reviewRating,
				productId: String(reviewTarget.productId),
				orderItemId: String(reviewTarget.orderItemId),
			};

			// 2. Log data ra console để kiểm tra
			console.log("=== DATA REQUEST BODY ===", payload);

			// 3. Gọi API
			const response = await reviewService.addReview(payload);

			if (!response.success) {
				throw new Error(response.message || "Không thể gửi đánh giá");
			}

			console.log("đánh giá thành công");
			toast.success("Thêm đánh giá thành công")

			setOrders((currentOrders) =>
				currentOrders.map((order) => {
					if (order.orderId !== reviewTarget.orderId) {
						return order;
					}

					return {
						...order,
						items: order.items.map((item) =>
							item.productId === reviewTarget.productId
								? {
									...item,
									isReviewed: true,
								}
								: item,
						),
					};
				}),
			);

			setReviewTarget(null);
			setReviewRating(5);
			setReviewContent("");
			setReviewError(null);
		} catch (submitError) {
			setReviewError(submitError instanceof Error ? submitError.message : "Không thể gửi đánh giá");
		} finally {
			setReviewSubmitting(false);
		}
	};

	return (
		<div className="min-h-screen bg-neutral-50 px-4 py-8 text-neutral-900">
			<div className="mx-auto max-w-6xl">
				<div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<p className="text-sm font-medium text-neutral-500">Hồ sơ cá nhân</p>
						<h1 className="text-3xl font-bold tracking-tight text-neutral-950">Lịch sử đơn hàng</h1>
					</div>

					<Link
						href="/user/profile"
						className="inline-flex h-11 items-center justify-center rounded-full border border-neutral-200 bg-white px-5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100"
					>
						<ChevronLeft size={16} className="mr-2"/>
						Quay lại hồ sơ
					</Link>
				</div>

				{loading ? (
					<div className="rounded-3xl border border-neutral-200 bg-white p-10 text-center shadow-sm">
						<div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-neutral-900 border-t-transparent"/>
						<p className="text-neutral-500">Đang tải danh sách đơn hàng...</p>
					</div>
				) : error ? (
					<div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-rose-700 shadow-sm">
						{error}
					</div>
				) : orders.length === 0 ? (
					<div className="rounded-3xl border border-neutral-200 bg-white p-10 text-center shadow-sm">
						<Package size={36} className="mx-auto mb-4 text-neutral-400"/>
						<h2 className="text-xl font-semibold text-neutral-900">Chưa có đơn hàng nào</h2>
						<p className="mt-2 text-sm text-neutral-500">Khi bạn đặt hàng, toàn bộ lịch sử sẽ hiển thị tại đây.</p>
						<Link
							href="/user/products"
							className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-neutral-900 px-5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
						>
							Tiếp tục mua sắm
						</Link>
					</div>
				) : (
					<div className="space-y-4">
						<div className="overflow-x-auto rounded-3xl border border-neutral-200 bg-white p-2 shadow-sm">
							<div className="flex min-w-max items-center gap-2">
								{ORDER_STATUS_FILTERS.map((filter) => {
									const active = activeStatus === filter.value;

									return (
										<button
											type="button"
											key={filter.value}
											onClick={() => setActiveStatus(filter.value)}
											className={`h-10 rounded-full px-4 text-sm font-semibold transition-colors ${
												active
													? "bg-neutral-900 text-white shadow-sm"
													: "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950"
											}`}
										>
											{filter.label}
										</button>
									);
								})}
							</div>
						</div>

						{filteredOrders.length === 0 ? (
							<div className="rounded-3xl border border-neutral-200 bg-white p-10 text-center shadow-sm">
								<Package size={36} className="mx-auto mb-4 text-neutral-400"/>
								<h2 className="text-xl font-semibold text-neutral-900">Chưa có đơn hàng</h2>
							</div>
						) : (
							filteredOrders.map((order) => (
								<article key={order.orderId} className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
									<div className="flex flex-col gap-4 border-b border-neutral-100 p-5 sm:flex-row sm:items-start sm:justify-between">
										<div className="space-y-2">
											<div className="flex flex-wrap items-center gap-2">
												<span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${ORDER_STATUS_STYLES[order.orderStatus]}`}>
													{ORDER_STATUS_LABELS[order.orderStatus]}
												</span>
												<span className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-600">
													{PAYMENT_METHOD_LABELS[order.paymentMethod] || order.paymentMethod}
												</span>
											</div>
											<h2 className="text-lg font-bold text-neutral-950">Mã đơn: {order.orderId}</h2>
											<p className="flex items-center gap-2 text-sm text-neutral-500">
												<Clock3 size={14}/>
												{formatDateTime(order.createdAt)}
											</p>
										</div>

										<div className="text-right">
											<p className="text-sm text-neutral-500">Tổng cộng</p>
											<p className="text-2xl font-bold text-neutral-950">{formatVnd(order.totalAmount)}</p>
										</div>
									</div>

									<div className="grid gap-4 p-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
										<div className="space-y-3">
											{order.items.map((item) => (
												<div key={item.productId} className="rounded-2xl border border-neutral-100 p-3">
													<div className="flex items-center gap-3">
														<div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-neutral-100">
															{item.image ? (
																<img src={item.image} alt={item.name} className="h-full w-full object-cover"/>
															) : (
																<div className="flex h-full items-center justify-center text-neutral-400">
																	<Package size={20}/>
																</div>
															)}
														</div>
														<div className="min-w-0 flex-1">
															<p className="truncate font-semibold text-neutral-950">{item.name}</p>
															<p className="mt-1 text-sm text-neutral-500">
																Số lượng: {item.quantity} x {formatVnd(item.price)}
															</p>
														</div>
														<p className="shrink-0 font-semibold text-neutral-950">
															{formatVnd(item.price * item.quantity)}
														</p>
													</div>

													{order.orderStatus === "DELIVERED" && (
														<div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-neutral-100 pt-3">
															<Link
																href={`/user/products/${item.productId}`}
																className="inline-flex h-9 items-center justify-center rounded-full border border-neutral-200 bg-white px-4 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
															>
																Mua lại
															</Link>

															{!item.isReviewed && (
																<button
																	type="button"
																	onClick={() =>
																		openReviewModal({
																			orderId: order.orderId,
																			orderItemId: item.id,
																			productId: item.productId,
																			name: item.name,
																			image: item.image,
																		})
																	}
																	className="inline-flex h-9 items-center justify-center rounded-full bg-neutral-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
																>
																	Đánh giá
																</button>
															)}
														</div>
													)}
												</div>
											))}
										</div>

										<div className="rounded-2xl bg-neutral-50 p-4">
											<div className="space-y-3 text-sm text-neutral-600">
												<div className="flex items-center justify-between">
													<span>Tạm tính</span>
													<span className="font-semibold text-neutral-900">{formatVnd(order.subtotal)}</span>
												</div>
												<div className="flex items-center justify-between">
													<span>Phí giao hàng</span>
													<span className="font-semibold text-neutral-900">{formatVnd(order.shippingFee)}</span>
												</div>
											</div>

											<div className="mt-4 border-t border-neutral-200 pt-4">
												<div className="flex items-center justify-between text-base font-bold text-neutral-950">
													<span>Tổng thanh toán</span>
													<span>{formatVnd(order.totalAmount)}</span>
												</div>
												<div className="mt-4 flex items-center gap-2 text-sm text-neutral-500">
													{order.orderStatus === "DELIVERED" ? <Truck size={14}/> : <RotateCcw size={14}/>}
													<span>Trạng thái: {ORDER_STATUS_LABELS[order.orderStatus]}</span>
												</div>
											</div>
										</div>
									</div>
								</article>
							))
						)}

						{totalPages > 1 && (
							<div className="flex items-center justify-between rounded-3xl border border-neutral-200 bg-white p-4 shadow-sm">
								<p className="text-sm text-neutral-500">Trang {page + 1} / {totalPages}</p>
								<div className="flex items-center gap-2">
									<button
										type="button"
										onClick={() => setPage((current) => Math.max(current - 1, 0))}
										disabled={page === 0}
										className="inline-flex h-10 items-center justify-center rounded-full border border-neutral-200 bg-white px-4 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
									>
										<ChevronLeft size={16} className="mr-2"/>
										Trước
									</button>
									<button
										type="button"
										onClick={() => setPage((current) => Math.min(current + 1, totalPages - 1))}
										disabled={page >= totalPages - 1}
										className="inline-flex h-10 items-center justify-center rounded-full bg-neutral-900 px-4 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
									>
										Sau
										<ChevronRight size={16} className="ml-2"/>
									</button>
								</div>
							</div>
						)}
					</div>
				)}
			</div>

			{reviewTarget && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 py-6">
					<div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
						<div className="flex items-start justify-between gap-4">
							<div>
								<p className="text-sm font-semibold text-neutral-500">Đánh giá sản phẩm</p>
								<h3 className="mt-1 text-xl font-bold text-neutral-950">{reviewTarget.name}</h3>
							</div>
							<button
								type="button"
								onClick={closeReviewModal}
								className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition-colors hover:bg-neutral-200 hover:text-neutral-950"
								aria-label="Đóng modal đánh giá"
							>
								<X size={18}/>
							</button>
						</div>

						<div className="mt-5 flex items-center gap-3 rounded-2xl border border-neutral-100 bg-neutral-50 p-3">
							<div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-neutral-100">
								{reviewTarget.image ? (
									<img src={reviewTarget.image} alt={reviewTarget.name} className="h-full w-full object-cover"/>
								) : (
									<div className="flex h-full items-center justify-center text-neutral-400">
										<Package size={18}/>
									</div>
								)}
							</div>
							<div className="min-w-0">
								<p className="truncate text-sm font-semibold text-neutral-950">{reviewTarget.name}</p>
								<p className="mt-1 text-xs text-neutral-500">Mã sản phẩm: {reviewTarget.productId}</p>
							</div>
						</div>

						<div className="mt-5">
							<p className="mb-2 text-sm font-semibold text-neutral-800">Rating</p>
							<div className="flex items-center gap-2">
								{[1, 2, 3, 4, 5].map((rating) => {
									const active = rating <= reviewRating;

									return (
										<button
											type="button"
											key={rating}
											onClick={() => setReviewRating(rating)}
											className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
												active
													? "border-amber-300 bg-amber-50 text-amber-500"
													: "border-neutral-200 bg-white text-neutral-300 hover:bg-neutral-50"
											}`}
											aria-label={`${rating} sao`}
										>
											<Star size={20} fill={active ? "currentColor" : "none"}/>
										</button>
									);
								})}
								<span className="ml-2 text-sm font-semibold text-neutral-700">{reviewRating}/5</span>
							</div>
						</div>

						<div className="mt-5">
							<label htmlFor="review-content" className="mb-2 block text-sm font-semibold text-neutral-800">
								Nội dung đánh giá
							</label>
							<textarea
								id="review-content"
								value={reviewContent}
								onChange={(event) => setReviewContent(event.target.value)}
								rows={5}
								placeholder="Nhập cảm nhận của bạn về sản phẩm..."
								className="w-full resize-none rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 focus:border-neutral-900"
							/>
						</div>

						{reviewError && (
							<p className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
								{reviewError}
							</p>
						)}

						<div className="mt-6 flex items-center justify-end gap-2">
							<button
								type="button"
								onClick={closeReviewModal}
								disabled={reviewSubmitting}
								className="inline-flex h-11 items-center justify-center rounded-full border border-neutral-200 bg-white px-5 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50"
							>
								Hủy
							</button>
							<button
								type="button"
								onClick={handleSubmitReview}
								disabled={reviewSubmitting}
								className="inline-flex h-11 items-center justify-center rounded-full bg-neutral-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
							>
								{reviewSubmitting ? "Đang gửi..." : "Gửi đánh giá"}
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
