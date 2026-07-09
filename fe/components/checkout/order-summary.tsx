import Link from "next/link";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AuctionOrder, OrderPreviewResult } from "@/types/order";
import type { CheckoutDisplayItem } from "@/components/checkout/types";

type OrderSummaryProps = {
	isAuctionCheckout: boolean;
	addressReady: boolean;
	phoneReady: boolean;
	checkoutItems: CheckoutDisplayItem[];
	selectedItemsLength: number;
	previewData: OrderPreviewResult | null;
	auctionOrder: AuctionOrder | null;
	subtotal: number;
	shipping: number;
	tax: number;
	total: number;
	submitting: boolean;
	previewLoading: boolean;
	onPlaceOrder: () => void;
};

const formatVnd = (value: number) => `${value.toLocaleString("vi-VN").replace(/,/g, ".")}đ`;

export function OrderSummary({
	isAuctionCheckout,
	addressReady,
	phoneReady,
	checkoutItems,
	selectedItemsLength,
	previewData,
	auctionOrder,
	subtotal,
	shipping,
	tax,
	total,
	submitting,
	previewLoading,
	onPlaceOrder,
}: OrderSummaryProps) {
	const placeOrderDisabled =
		submitting ||
		checkoutItems.length === 0 ||
		!phoneReady ||
		!addressReady ||
		previewLoading ||
		!previewData;

	return (
		<div className="sticky top-28 bg-white rounded-2xl border border-neutral-100 p-8 space-y-6">
			<h2 className="text-lg font-bold text-neutral-900">
				{isAuctionCheckout ? "Tóm tắt đơn đấu giá" : "Tóm tắt đơn hàng"}
			</h2>

			{!addressReady && checkoutItems.length > 0 && (
				<div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-600">
					Chọn Tỉnh/Thành, Quận/Huyện và Phường/Xã để tính lại phí vận chuyển.
				</div>
			)}

			<div className="space-y-3 pb-5 border-b border-neutral-100 text-sm">
				<div className="flex justify-between text-neutral-400">
					<span>Tạm tính</span>
					<span className="text-neutral-900 font-medium">{formatVnd(subtotal)}</span>
				</div>

				<div className="flex justify-between text-neutral-400">
					<span>Vận chuyển</span>
					<span className="text-neutral-900 font-medium">
						{previewData ? formatVnd(shipping) : "—"}
					</span>
				</div>

				{/*<div className="flex justify-between text-neutral-400">*/}
				{/*	<span>Thuế (10%)</span>*/}
				{/*	<span className="text-neutral-900 font-medium">{previewData ? formatVnd(tax) : "—"}</span>*/}
				{/*</div>*/}
			</div>

			<div className="flex justify-between text-xl font-bold">
				<span className="text-neutral-900">Tổng cộng</span>
				<span className="text-neutral-900">
					{previewData
						? formatVnd(total)
						: isAuctionCheckout && auctionOrder
							? formatVnd(auctionOrder.totalAmount)
							: "—"}
				</span>
			</div>

			<div className="bg-neutral-50 rounded-xl p-4 space-y-2 max-h-64 overflow-auto">
				<p className="text-sm font-semibold text-neutral-900 mb-3">
					{isAuctionCheckout ? "Sản phẩm đấu giá" : `Sản phẩm (${selectedItemsLength})`}
				</p>

				{checkoutItems.length > 0 ? (
					checkoutItems.map((item) => (
						<div
							key={item.productId}
							className="flex items-center justify-between gap-3 py-2 border-b border-neutral-100 last:border-0 text-sm"
						>
							<div className="flex items-center gap-3 min-w-0">
								<div className="w-12 h-12 rounded-lg overflow-hidden bg-neutral-200 shrink-0">
									{item.image ? (
										<img
											src={item.image}
											alt={item.name}
											className="w-full h-full object-cover"
										/>
									) : (
										<div className="w-full h-full bg-neutral-200" />
									)}
								</div>

								<div className="min-w-0">
									<p className="truncate font-medium text-neutral-900">{item.name}</p>
									<p className="text-neutral-400 text-xs">
										{isAuctionCheckout ? "1 × " : `SL ${item.quantity} × `}
										{item.price.toLocaleString("vi-VN").replace(/,/g, ".")}
										đ
									</p>
								</div>
							</div>

							<span className="font-semibold text-neutral-900 shrink-0">
								{(item.price * item.quantity).toLocaleString("vi-VN").replace(/,/g, ".")}
								đ
							</span>
						</div>
					))
				) : (
					<p className="text-sm text-neutral-400">Chưa có đơn đấu giá.</p>
				)}
			</div>

			<Button
				onClick={onPlaceOrder}
				disabled={placeOrderDisabled}
				className="w-full bg-neutral-900 text-white hover:bg-neutral-800 h-14 rounded-full font-semibold text-base disabled:opacity-40 group"
			>
				{submitting ? (
					<span className="inline-flex items-center gap-2">
						<Loader2 className="h-4 w-4 animate-spin" />
						{isAuctionCheckout ? "Đang xác nhận..." : "Đang đặt hàng..."}
					</span>
				) : (
					<span className="inline-flex items-center gap-2">
						{isAuctionCheckout ? "Xác nhận & thanh toán" : "Đặt hàng"}
						<ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
					</span>
				)}
			</Button>

			<Link href="/user/cart">
				<Button variant="ghost" className="w-full text-neutral-400 hover:text-neutral-900 h-12">
					Quay lại giỏ hàng
				</Button>
			</Link>

			{!isAuctionCheckout && (
				<div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-sm text-emerald-700">
					<CheckCircle2 size={14} />
					Tồn kho được xác nhận khi đặt hàng.
				</div>
			)}
		</div>
	);
}
