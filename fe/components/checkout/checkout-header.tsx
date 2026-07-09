import { Button } from "@/components/ui/button";

type CheckoutHeaderProps = {
	isAuctionCheckout: boolean;
	onRefresh: () => void;
};

export function CheckoutHeader({ isAuctionCheckout, onRefresh }: CheckoutHeaderProps) {
	return (
		<div className="bg-white border-b border-neutral-100">
			<div className="max-w-[1200px] mx-auto px-6 py-8 flex items-end justify-between">
				<div>
					<p className="text-[11px] uppercase tracking-[0.3em] text-neutral-400 font-medium mb-2">
						{isAuctionCheckout ? "Thanh toán đấu giá" : "Thanh toán an toàn"}
					</p>
					<h1 className="text-3xl font-bold text-neutral-900 tracking-tight">
						{isAuctionCheckout ? "Xác nhận đơn đấu giá" : "Hoàn tất đơn hàng"}
					</h1>
					{isAuctionCheckout && (
						<p className="mt-2 text-sm text-neutral-500">
							Bạn cần nhập thông tin nhận hàng trước khi chuyển sang VNPAY.
						</p>
					)}
				</div>

				<Button
					variant="ghost"
					onClick={onRefresh}
					className="text-neutral-400 hover:text-neutral-900 text-sm"
				>
					Làm mới
				</Button>
			</div>
		</div>
	);
}
