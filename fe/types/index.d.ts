export interface ApiResponse<T> {
	success: boolean;
	code: string;
	message: string;
	data: T;
}

export interface Product{
	id: string;
	name: string;
	rating: number;
	size: string;
	material: string;
	quantity: number;
	price: number;
	totalSold: number;
	viewCount: number;
	images: string[];
	category: string;
	status: string;
	wishlist: boolean;
}

export interface HomepageProducts {
	bestSelling: Product[];
	newest: Product[];
	mostViewed: Product[];
}

export interface Category {
	id: string;
	name: string;
}

