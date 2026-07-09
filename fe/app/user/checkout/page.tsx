"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { isAxiosError } from "axios";
import { ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { CheckoutHeader } from "@/components/checkout/checkout-header";
import { CheckoutSteps } from "@/components/checkout/checkout-steps";
import { OrderSummary } from "@/components/checkout/order-summary";
import { PaymentMethodSection } from "@/components/checkout/payment-method-section";
import { ShippingForm } from "@/components/checkout/shipping-form";
import type { CheckoutFormState } from "@/components/checkout/types";
import { cartService } from "@/services/cartService";
import { locationService } from "@/services/location";
import { orderService } from "@/services/orderService";
import { userService } from "@/services/userService";
import type {
	CartItem,
	AuctionOrder,
	AuctionOrderPaymentPayload,
	OrderPreviewResult,
	OutOfStockItem,
	ShippingAddressPayload,
} from "@/types/order";
import type { District, Province, Ward } from "@/types/location";

const CHECKOUT_SELECTION_KEY = "checkout:selected-product-ids";

export default function Checkout() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const auctionOrderId = searchParams.get("auctionOrderId");
	const isAuctionCheckout = Boolean(auctionOrderId);

	const [cartItems, setCartItems] = useState<CartItem[]>([]);
	const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
	const [auctionOrder, setAuctionOrder] = useState<AuctionOrder | null>(null);
	const [loading, setLoading] = useState(true);
	const [submitting, setSubmitting] = useState(false);
	const [previewError, setPreviewError] = useState<string | null>(null);
	const [outOfStockItems, setOutOfStockItems] = useState<OutOfStockItem[]>([]);
	const [paymentMethod, setPaymentMethod] = useState<"COD" | "VNPAY">("VNPAY");

	const [form, setForm] = useState<CheckoutFormState>({
		name: "",
		email: "",
		country: "Vietnam",
		phone: "",
		address: "",
	});

	const [previewData, setPreviewData] = useState<OrderPreviewResult | null>(null);
	const [previewLoading, setPreviewLoading] = useState(false);
	const [provinces, setProvinces] = useState<Province[]>([]);
	const [districts, setDistricts] = useState<District[]>([]);
	const [wards, setWards] = useState<Ward[]>([]);
	const [selectedProvince, setSelectedProvince] = useState("");
	const [selectedDistrict, setSelectedDistrict] = useState("");
	const [selectedWard, setSelectedWard] = useState("");

	const getSelectedIdsFromStorage = (): string[] => {
		if (typeof window === "undefined") return [];

		const raw = sessionStorage.getItem(CHECKOUT_SELECTION_KEY);
		if (!raw) return [];

		try {
			const parsed = JSON.parse(raw);
			return Array.isArray(parsed)
				? parsed.filter((value) => typeof value === "string")
				: [];
		} catch {
			return [];
		}
	};

	const loadCheckoutData = async () => {
		try {
			setLoading(true);
			setPreviewError(null);

			const [profileResult, provincesResult] = await Promise.allSettled([
				userService.getMe(),
				locationService.getProvinces(),
			]);

			if (isAuctionCheckout) {
				if (!auctionOrderId) {
					throw new Error("Thiếu mã đơn đấu giá");
				}

				const auctionOrderResult = await orderService.getMyAuctionOrderById(auctionOrderId);

				if (!auctionOrderResult.success || !auctionOrderResult.data) {
					throw new Error(auctionOrderResult.message || "Không thể tải đơn đấu giá");
				}

				setAuctionOrder(auctionOrderResult.data);
				setCartItems([]);
				setSelectedProductIds([]);
				setOutOfStockItems([]);
				setPreviewData(null);
			} else {
				const cartResult = await cartService.getCart();

				if (!cartResult.success || !cartResult.data) {
					throw new Error(cartResult.message || "Không thể tải giỏ hàng");
				}

				const cart = cartResult.data;
				const selectedIdsFromStorage = getSelectedIdsFromStorage();

				const nextSelectedIds =
					selectedIdsFromStorage.length > 0
						? selectedIdsFromStorage.filter((productId) =>
							cart.some((item) => item.productId === productId),
						)
						: cart.map((item) => item.productId);

				setCartItems(cart);
				setSelectedProductIds(nextSelectedIds);
				sessionStorage.setItem(CHECKOUT_SELECTION_KEY, JSON.stringify(nextSelectedIds));
				setOutOfStockItems([]);
			}

			if (
				profileResult.status === "fulfilled" &&
				profileResult.value.success &&
				profileResult.value.data
			) {
				const profile = profileResult.value.data;
				setForm((current) => ({
					...current,
					name: profile.username || current.name,
					email: profile.email || current.email,
					phone: profile.phone || current.phone,
					address: profile.address || current.address,
				}));
			}

			if (provincesResult.status === "fulfilled" && provincesResult.value.success) {
				setProvinces(provincesResult.value.data);
			}
		} catch (error) {
			setPreviewError(error instanceof Error ? error.message : "Không thể tải checkout");
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		loadCheckoutData();
	}, [auctionOrderId]);

	const selectedItems = useMemo(
		() => cartItems.filter((item) => selectedProductIds.includes(item.productId)),
		[cartItems, selectedProductIds],
	);

	const checkoutItems = useMemo(() => {
		if (isAuctionCheckout) {
			if (!auctionOrder) return [];
			return [
				{
					productId: auctionOrder.bidProductId,
					name: auctionOrder.bidProductName || "Sản phẩm đấu giá",
					image: auctionOrder.bidProductImage,
					price: auctionOrder.winningAmount,
					quantity: 1,
				},
			];
		}

		return selectedItems;
	}, [auctionOrder, isAuctionCheckout, selectedItems]);

	const selectedProvinceName = useMemo(
		() =>
			provinces.find((province) => String(province.provinceId) === selectedProvince)
				?.provinceName ?? "",
		[provinces, selectedProvince],
	);

	const selectedDistrictName = useMemo(
		() =>
			districts.find((district) => String(district.districtId) === selectedDistrict)
				?.districtName ?? "",
		[districts, selectedDistrict],
	);

	const selectedWardName = useMemo(
		() => wards.find((ward) => ward.wardCode === selectedWard)?.wardName ?? "",
		[wards, selectedWard],
	);

	const phoneReady = Boolean(form.phone.trim());
	const addressReady = Boolean(selectedProvinceName && selectedDistrictName && selectedWardName);

	const subtotal = isAuctionCheckout
		? previewData?.subtotal ?? auctionOrder?.winningAmount ?? 0
		: previewData?.subtotal ??
		  selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

	const shipping = previewData?.shipping ?? 0;
	const tax = previewData?.tax ?? 0;
	const total = isAuctionCheckout
		? previewData?.total ?? auctionOrder?.totalAmount ?? subtotal
		: previewData?.total ?? subtotal;

	const updateField = (field: keyof CheckoutFormState, value: string) => {
		setForm((current) => ({ ...current, [field]: value }));
	};

	const syncCartAfterOutOfStock = async (items: OutOfStockItem[]) => {
		const updates = items.map(async (item) => {
			if (item.available > 0) {
				await cartService.updateItemQuantity(item.productId, item.available);
				return;
			}

			await cartService.removeItem(item.productId);
		});

		await Promise.allSettled(updates);
	};

	const runPreviewOrder = async (
		items: CartItem[],
		shippingAddress: ShippingAddressPayload,
	) => {
		if (items.length === 0) {
			setPreviewData(null);
			setPreviewError(null);
			return;
		}

		try {
			setPreviewLoading(true);
			setPreviewError(null);

			const payload = {
				paymentMethod,
				items: items.map((item) => ({
					productId: item.productId,
					quantity: item.quantity,
				})),
				shippingAddress,
			};

			const response = await orderService.previewOrder(payload);

			if (response.success) {
				setPreviewData(response.data);
				setOutOfStockItems([]);
			} else {
				setPreviewData(null);
				setPreviewError(response.message);
			}
		} catch (error) {
			if (isAxiosError(error)) {
				const data = error.response?.data;

				if (data?.code === "OUT_OF_STOCK") {
					setOutOfStockItems(data.data || []);
					setPreviewError(data.message);
					setPreviewData(null);
					return;
				}

				setPreviewError(data?.message || "Không thể tạo bản xem trước đơn hàng");
				setPreviewData(null);
				return;
			}

			setPreviewError(error instanceof Error ? error.message : "Không thể tạo bản xem trước đơn hàng");
			setPreviewData(null);
		} finally {
			setPreviewLoading(false);
		}
	};

	const buildAuctionShippingPayload = (): AuctionOrderPaymentPayload => ({
		recipientName: form.name.trim() || form.email.trim() || "Khách mua đấu giá",
		recipientEmail: form.email.trim(),
		recipientPhone: form.phone.trim(),
		shippingProvince: selectedProvinceName,
		shippingDistrict: selectedDistrictName,
		shippingWard: selectedWardName,
		shippingDetailAddress: form.address.trim() || undefined,
	});

	const runAuctionPreviewOrder = async () => {
		if (!auctionOrderId) return;

		try {
			setPreviewLoading(true);
			setPreviewError(null);

			const payload = buildAuctionShippingPayload();
			const response = await orderService.previewAuctionOrder(auctionOrderId, payload);

			if (response.success && response.data) {
				setPreviewData(response.data);
				setOutOfStockItems([]);
				return;
			}

			setPreviewData(null);
			setPreviewError(response.message);
		} catch (error) {
			if (isAxiosError(error)) {
				setPreviewError(error.response?.data?.message || "Không thể tạo bản xem trước đơn hàng");
				setPreviewData(null);
				return;
			}

			setPreviewData(null);
			setPreviewError(error instanceof Error ? error.message : "Không thể tạo bản xem trước đơn hàng");
		} finally {
			setPreviewLoading(false);
		}
	};

	const triggerPreviewOrder = () => {
		if (!addressReady) return;

		if (isAuctionCheckout) {
			void runAuctionPreviewOrder();
			return;
		}

		if (selectedItems.length === 0) return;

		void runPreviewOrder(selectedItems, {
			province: selectedProvinceName,
			district: selectedDistrictName,
			ward: selectedWardName,
			detailAddress: form.address.trim() || undefined,
		});
	};

	const handleAddressBlur = () => {
		triggerPreviewOrder();
	};

	useEffect(() => {
		if (isAuctionCheckout) {
			if (!auctionOrder) {
				setPreviewData(null);
				setPreviewError(null);
				return;
			}

			if (!addressReady) {
				setPreviewData(null);
				return;
			}

			triggerPreviewOrder();
			return;
		}

		if (selectedItems.length === 0) {
			setPreviewData(null);
			setPreviewError(null);
			return;
		}

		if (!addressReady) {
			setPreviewData(null);
			return;
		}

		triggerPreviewOrder();
	}, [
		addressReady,
		auctionOrder,
		isAuctionCheckout,
		selectedDistrictName,
		selectedItems,
		selectedProvinceName,
		selectedWardName,
	]);

	const handleProvinceChange = async (provinceId: string) => {
		setSelectedProvince(provinceId);
		setSelectedDistrict("");
		setSelectedWard("");
		setDistricts([]);
		setWards([]);
		setPreviewData(null);

		if (!provinceId) return;

		try {
			const response = await locationService.getDistricts(Number(provinceId));
			if (response.success) setDistricts(response.data);
		} catch {
			toast.error("Không thể tải danh sách Quận/Huyện");
		}
	};

	const handleDistrictChange = async (districtId: string) => {
		setSelectedDistrict(districtId);
		setSelectedWard("");
		setWards([]);
		setPreviewData(null);

		if (!districtId) return;

		try {
			const response = await locationService.getWards(Number(districtId));
			if (response.success) setWards(response.data);
		} catch {
			toast.error("Không thể tải danh sách Phường/Xã");
		}
	};

	const handlePlaceOrderError = async (error: unknown) => {
		if (isAxiosError(error)) {
			const payload = error.response?.data as
				| { code?: string; message?: string; data?: OutOfStockItem[] }
				| undefined;

			if (payload?.code === "OUT_OF_STOCK" && Array.isArray(payload.data)) {
				setOutOfStockItems(payload.data);
				toast.error(payload.message || "Một số sản phẩm đã hết hàng");
				await syncCartAfterOutOfStock(payload.data);
				await loadCheckoutData();
				return;
			}

			setPreviewError(payload?.message || "Đặt hàng thất bại");
			toast.error(payload?.message || "Đặt hàng thất bại");
			return;
		}

		const message = error instanceof Error ? error.message : "Đặt hàng thất bại";
		setPreviewError(message);
		toast.error(message);
	};

	const placeOrder = async () => {
		if (isAuctionCheckout) {
			if (!auctionOrder) {
				toast.error("Không tìm thấy đơn đấu giá");
				return;
			}
		} else if (selectedItems.length === 0) {
			toast.error("Chưa có sản phẩm nào được chọn");
			return;
		}

		if (!phoneReady) {
			toast.error("Vui lòng nhập số điện thoại");
			return;
		}

		if (!addressReady) {
			toast.error("Vui lòng chọn Tỉnh/Thành, Quận/Huyện và Phường/Xã");
			return;
		}

		try {
			setSubmitting(true);
			setPreviewError(null);

			if (isAuctionCheckout) {
				if (!auctionOrderId) {
					throw new Error("Thiếu mã đơn đấu giá");
				}

				const payload = buildAuctionShippingPayload();
				const response = await orderService.payAuctionOrder(auctionOrderId, payload);

				if (!response.success || !response.data?.paymentUrl) {
					throw new Error(response.message || "Không nhận được đường dẫn thanh toán VNPAY");
				}

				window.location.href = response.data.paymentUrl;
				return;
			}

			const payload = {
				paymentMethod,
				items: selectedItems.map((item) => ({
					productId: item.productId,
					quantity: item.quantity,
				})),
				shippingAddress: {
					province: selectedProvinceName,
					district: selectedDistrictName,
					ward: selectedWardName,
					detailAddress: form.address.trim() || undefined,
				},
			};

			const response = await orderService.placeOrder(payload);

			if (!response.success || !response.data) {
				throw new Error(response.message || "Đặt hàng thất bại");
			}

			sessionStorage.removeItem(CHECKOUT_SELECTION_KEY);

			if (response.data.paymentMethod === "VNPAY") {
				if (!response.data.paymentUrl) {
					throw new Error("Không nhận được đường dẫn thanh toán VNPAY");
				}

				window.location.href = response.data.paymentUrl;
				return;
			}

			router.push(`/user/checkout/success?orderId=${response.data.orderId}&paymentMethod=${response.data.paymentMethod}`);
		} catch (error) {
			await handlePlaceOrderError(error);
		} finally {
			setSubmitting(false);
		}
	};

	const inputCls =
		"h-12 bg-neutral-50 border-neutral-200 rounded-xl text-neutral-900 placeholder:text-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:border-transparent";

	if (loading) {
		return (
			<div className="min-h-screen bg-neutral-50 flex items-center justify-center">
				<div className="text-center">
					<div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-neutral-900 border-t-transparent" />
					<p className="text-neutral-500">Đang tải thanh toán...</p>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-neutral-50">
			{previewLoading && (
				<div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center">
					<div className="bg-white rounded-2xl p-8 shadow-2xl text-center">
						<div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-3 border-neutral-900 border-t-transparent" />
						<p className="text-neutral-600 font-medium">Cập nhật phí vận chuyển...</p>
					</div>
				</div>
			)}

			<CheckoutHeader isAuctionCheckout={isAuctionCheckout} onRefresh={loadCheckoutData} />
			<CheckoutSteps isAuctionCheckout={isAuctionCheckout} />

			<div className="max-w-[1200px] mx-auto px-6 pb-16">
				{previewError && (
					<div className="mb-6 bg-rose-50 border border-rose-200 rounded-2xl p-4 text-rose-600 text-sm">
						{previewError}
					</div>
				)}

				{outOfStockItems.length > 0 && (
					<div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 text-amber-800">
						<div className="mb-2 flex items-center gap-2 font-semibold text-sm">
							<ShieldAlert size={16} />
							Cập nhật tồn kho
						</div>

						<ul className="space-y-1 text-sm">
							{outOfStockItems.map((item) => (
								<li key={item.productId}>
									{item.available > 0
										? `Chỉ còn ${item.available} cho ${
											cartItems.find(
												(cartItem) => cartItem.productId === item.productId,
											)?.name ?? item.productId
										}`
										: `${
											cartItems.find(
												(cartItem) => cartItem.productId === item.productId,
											)?.name ?? item.productId
										} đã hết hàng`}
								</li>
							))}
						</ul>
					</div>
				)}

				<div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
					<div className="lg:col-span-7 space-y-6">
						<ShippingForm
							form={form}
							inputCls={inputCls}
							provinces={provinces}
							districts={districts}
							wards={wards}
							selectedProvince={selectedProvince}
							selectedDistrict={selectedDistrict}
							selectedWard={selectedWard}
							onUpdateField={updateField}
							onProvinceChange={(value) => void handleProvinceChange(value)}
							onDistrictChange={(value) => void handleDistrictChange(value)}
							onWardChange={setSelectedWard}
							onAddressBlur={handleAddressBlur}
						/>

						{!isAuctionCheckout && (
							<PaymentMethodSection
								paymentMethod={paymentMethod}
								onChange={setPaymentMethod}
							/>
						)}
					</div>

					<div className="lg:col-span-5">
						<OrderSummary
							isAuctionCheckout={isAuctionCheckout}
							addressReady={addressReady}
							phoneReady={phoneReady}
							checkoutItems={checkoutItems}
							selectedItemsLength={selectedItems.length}
							previewData={previewData}
							auctionOrder={auctionOrder}
							subtotal={subtotal}
							shipping={shipping}
							tax={tax}
							total={total}
							submitting={submitting}
							previewLoading={previewLoading}
							onPlaceOrder={placeOrder}
						/>
					</div>
				</div>
			</div>
		</div>
	);
}
