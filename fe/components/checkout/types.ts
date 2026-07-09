export type CheckoutFormState = {
	name: string;
	email: string;
	country: string;
	phone: string;
	address: string;
};

export type CheckoutDisplayItem = {
	productId: string;
	name: string;
	image?: string;
	price: number;
	quantity: number;
};
