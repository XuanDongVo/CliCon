export interface CartItem {
	productId: string;
	name: string;
	price: number;
	image: string;
	quantity: number;
}

export interface OrderItemInput {
	productId: string;
	quantity: number;
}

export interface ShippingAddressPayload {
	province: string;
	district: string;
	ward: string;
	detailAddress?: string;
}

export interface PlaceOrderPayload {
	paymentMethod: PaymentMethod;
	items: OrderItemInput[];
	shippingAddress?: ShippingAddressPayload;
}

export type PaymentMethod = "COD" | "VNPAY";
export type OrderStatus = "NOT_PAID" | "PAID" | "DELIVERING" | "DELIVERED" | "CANCELED";

export type PlaceOrderResult = {
	orderId: string;
	orderStatus: OrderStatus;
	paymentMethod: PaymentMethod;
	paymentUrl?: string;
};

export interface OutOfStockItem {
	productId: string;
	requested: number;
	available: number;
}

export interface OrderPreviewItem {
	productId: string;
	name: string;
	requested: number;
	available: number;
	price: number;
	lineTotal: number;
}

export interface OrderPreviewResult {
	items: OrderPreviewItem[];
	subtotal: number;
	shipping: number;
	tax: number;
	total: number;
}

export interface OrderHistoryItem {
	id: string;
	productId: string;
	name: string;
	quantity: number;
	price: number;
	image?: string | null;
	isReviewed: boolean;
}

export interface OrderHistory {
	orderId: string;
	orderStatus: OrderStatus;
	paymentMethod: PaymentMethod;
	paymentStatus: string;
	subtotal: number;
	shippingFee: number;
	tax: number;
	totalAmount: number;
	createdAt: string;
	updatedAt?: string | null;
	items: OrderHistoryItem[];
}

export interface WishlistItem {
	productId: string;
	name: string;
	quantity: number;
	price: number;
	image?: string | null;
}

export interface PagedResult<T> {
	content: T[];
	totalPages: number;
	totalElements: number;
	size: number;
	number: number;
	last: boolean;
}

export type AuctionPaymentStatus = "UNPAID" | "PAID" | "FAILED" | "EXPIRED";
export type AuctionOrderStatus = "PENDING_PAYMENT" | "PLACED" | "PAYMENT_FAILED" | "EXPIRED" | "CANCELLED";

export interface AuctionOrder {
	id: string;
	auctionId: string;
	bidProductId: string;
	bidProductName: string;
	bidProductImage?: string;
	winningAmount: number;
	totalAmount: number;
	paymentMethod: PaymentMethod;
	recipientName?: string;
	recipientEmail?: string;
	recipientPhone?: string;
	shippingProvince?: string;
	shippingDistrict?: string;
	shippingWard?: string;
	shippingDetailAddress?: string;
	paymentStatus: AuctionPaymentStatus;
	orderStatus: AuctionOrderStatus;
	paymentDeadlineAt?: string;
	paidAt?: string;
	expiredAt?: string;
	winnerId: string;
	winnerUsername: string;
	sellerId: string;
	sellerUsername: string;
	createdAt: string;
	canPay: boolean;
}

export interface AuctionOrderPaymentResult {
	orderId: string;
	orderStatus: string;
	paymentMethod: PaymentMethod;
	paymentUrl: string;
}

export interface AuctionOrderPaymentPayload {
	recipientName: string;
	recipientEmail: string;
	recipientPhone: string;
	shippingProvince: string;
	shippingDistrict: string;
	shippingWard: string;
	shippingDetailAddress?: string;
}
