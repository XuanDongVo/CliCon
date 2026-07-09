type CheckoutStepsProps = {
	isAuctionCheckout: boolean;
};

export function CheckoutSteps({ isAuctionCheckout }: CheckoutStepsProps) {
	const steps = isAuctionCheckout
		? ["Thông tin nhận hàng", "Xác nhận", "Thanh toán"]
		: ["Giỏ hàng", "Vận chuyển", "Thanh toán", "Xác nhận"];

	return (
		<div className="max-w-[1200px] mx-auto px-6 py-6">
			<div className="flex items-center gap-0 text-sm">
				{steps.map((step, index) => (
					<div key={step} className="flex items-center">
						<div
							className={`flex items-center gap-2 ${
								index <= 2 ? "text-neutral-900" : "text-neutral-300"
							}`}
						>
							<div
								className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
									index <= 2
										? "bg-neutral-900 text-white"
										: "bg-neutral-200 text-neutral-400"
								}`}
							>
								{index + 1}
							</div>
							<span className="font-medium hidden sm:block">{step}</span>
						</div>

						{index < (isAuctionCheckout ? 2 : 3) && (
							<div
								className={`w-12 h-px mx-3 ${
									index < (isAuctionCheckout ? 1 : 2) ? "bg-neutral-900" : "bg-neutral-200"
								}`}
							/>
						)}
					</div>
				))}
			</div>
		</div>
	);
}
