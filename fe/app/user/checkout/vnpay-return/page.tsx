"use client";

import {useEffect} from "react";
import {useRouter, useSearchParams} from "next/navigation";
import {Loader2} from "lucide-react";
import {apiClient} from "@/lib/api-client";

export default function VnpayReturnPage() {
	const router = useRouter();
	const searchParams = useSearchParams();

	useEffect(() => {
		const confirmPayment = async () => {
			const queryString = searchParams.toString();

			if (!queryString) {
				router.replace("/user/cart");
				return;
			}

			try {
				const response = await apiClient.get(`/payments/vnpay/return?${queryString}`);

				const result = response.data?.data ?? response.data;
				const isAuctionOrder = result.orderType === "AUCTION";

				if (result.status === "SUCCESS") {
					if (isAuctionOrder) {
						router.replace(`/user/auction/payments?paymentStatus=SUCCESS&orderId=${result.orderId}`);
						return;
					}
					router.replace(`/user/checkout/success?orderId=${result.orderId}`);
					return;
				}

				if (isAuctionOrder) {
					router.replace(`/user/auction/payments?paymentStatus=FAILED&orderId=${result.orderId || ""}`);
					return;
				}

				router.replace(`/user/checkout/success?orderId=${result.orderId || ""}&paymentStatus=FAILED`);
			} catch {
				router.replace("/user/checkout/success?paymentStatus=ERROR");
			}
		};

		void confirmPayment();
	}, [router, searchParams]);

	return (
		<div className="min-h-screen flex items-center justify-center bg-neutral-50">
			<div className="text-center">
				<Loader2 className="mx-auto mb-4 h-8 w-8 animate-spin"/>
				<p className="text-neutral-600">Đang xác nhận thanh toán...</p>
			</div>
		</div>
	);
}