import {Star, Eye, Search} from 'lucide-react'
import {productService} from "@/services/product";
import {Category, Product} from "@/types";
import Pagination from "@/components/product/pagination";
import Link from "next/link";
import QuickAddToCart from '@/components/product/quick-add-to-cart';
import {categoryService} from "@/services/categoryService";
import CategorySidebar from "@/components/product/category-sidebar";
import PriceFilter from "@/components/product/price-sidebar";
import ProductSort from "@/components/product/product-sort";
import { WishlistHeartButton } from '@/components/product/wishlist-heart-button';

export const dynamic = "force-dynamic";

interface ProductsPageProps {
	searchParams: Promise<{
		keyword?: string;
		page?: string;
		category?: string | string[];
		minPrice?: string;
		maxPrice?: string;
		sort?: string; // Đón nhận thêm thuộc tính sort từ URL
	}>;
}

export default async function UserProductsPage({ searchParams }: ProductsPageProps) {
	const params = await searchParams;
	const keyword = params.keyword || "";
	const currentPage = Number(params.page) || 1;
	const sort = params.sort || ""; // Lấy giá trị sort chuỗi

	// Đọc khoảng giá từ search parameters
	const minPrice = params.minPrice ? Number(params.minPrice) : undefined;
	const maxPrice = params.maxPrice ? Number(params.maxPrice) : undefined;

	// Xử lý biến biến đổi bộ lọc danh mục thành dạng Mảng chuỗi ổn định
	let selectedCategories: string[] = [];
	if (params.category) {
		selectedCategories = Array.isArray(params.category)
			? params.category
			: [params.category];
	}

	const categoriesResponse = await categoryService.getAllCategories();
	const categories: Category[] = categoriesResponse.data || [];

	let products: Product[] = [];
	let totalPage = 1;

	try {
		let response;

		// Khi chọn Danh mục HOẶC nhập giá HOẶC chọn Sắp xếp -> Kích hoạt API filter gộp tổng lực
		if (selectedCategories.length > 0 || minPrice !== undefined || maxPrice !== undefined || sort) {
			response = await productService.filterProduct(currentPage, selectedCategories, minPrice, maxPrice, sort);
		} else if (keyword) {
			response = await productService.searchProducts(keyword, currentPage);
		} else {
			response = await productService.getAllProducts(currentPage);
		}

		products = response.data?.content || [];
		totalPage = response.data?.totalPage || 1;

	} catch (error) {
		console.warn("Không tìm thấy sản phẩm hoặc Backend báo lỗi:", error);
		products = [];
		totalPage = 1;
	}

	// Tạo chuỗi mô tả khoảng giá hiển thị trên Header nếu có
	const priceTitle = minPrice || maxPrice
		? ` (Giá: ${minPrice ? minPrice.toLocaleString('vi-VN') + 'đ' : '0đ'} -> ${maxPrice ? maxPrice.toLocaleString('vi-VN') + 'đ' : '100tr+'})`
		: "";

	return (
		<div className="min-h-screen bg-neutral-50">
			{/* PAGE HEADER */}
			<div className="bg-white border-b border-neutral-100">
				<div className="max-w-[1400px] mx-auto px-6 py-10 flex items-end justify-between">
					<div>
						<h3 className="text-2xl font-bold text-neutral-900 tracking-tight leading-tight max-w-2xl">
							{selectedCategories.length > 0
								? `Danh mục: ${selectedCategories.join(", ")}${priceTitle}`
								: minPrice || maxPrice
									? `Sản phẩm theo khoảng giá${priceTitle}`
									: "Tất cả sản phẩm"}
						</h3>
					</div>
					<div className="flex items-center gap-3 shrink-0">
						{/* ĐƯA COMPONENT SORT ĐÃ KẾT NỐI PARAMS VÀO ĐÂY */}
						<ProductSort />
					</div>
				</div>
			</div>

			{keyword && (
				<div className="max-w-[1400px] mx-auto px-6 pt-8 pb-2 text-left">
					<p className="text-base text-neutral-500 bg-white border border-neutral-100 inline-block px-6 py-2.5 rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
						Kết quả tìm kiếm cho: <span className="font-bold text-neutral-900">"{keyword}"</span>
					</p>
				</div>
			)}

			<div className="max-w-[1400px] mx-auto px-6 py-10">
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
					<aside className="lg:col-span-4">
						<div className="sticky top-36 space-y-8">
							<CategorySidebar
								categories={categories}
								selectedCategories={selectedCategories}
								keyword={keyword}
							/>

							<PriceFilter />
						</div>
					</aside>

					<div className="lg:col-span-8">
						{products && products.length > 0 ? (
							<>
								<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
									{products.map((product) => (
										<div key={product.id} className="bg-white rounded-2xl border border-neutral-100 overflow-hidden group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
											<div className="relative h-56 bg-neutral-100 overflow-hidden">
												<img src={product.images?.[0] || "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&q=80"} alt={product.name} className="w-full h-full object-contain p-6 group-hover:scale-110 transition-transform duration-500"/>
												<div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors"/>
												<div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
													<WishlistHeartButton
														productId={product.id}
														initialWishlisted={Boolean(product.wishlist)}
														className="h-9 w-9 p-0 shadow-md"
													/>
													<Link href={"/user/products/" + product.id}>
														<button className="w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center text-neutral-500 hover:text-neutral-900 transition-colors"><Eye size={16}/></button>
													</Link>
												</div>
											</div>
											<div className="p-5 space-y-3">
												<Link href={"/user/products/" + product.id}><p className="text-sm text-neutral-900 font-medium line-clamp-2 hover:underline">{product.name}</p></Link>
												<div className="flex items-center gap-1.5 mt-2">
													<span className="text-[11px] text-neutral-400">Đã bán {product.totalSold}</span>
												</div>
												<div className="flex items-center gap-1.5">
													<Eye size={"18px"}></Eye>
													<span className="text-[11px] text-neutral-400">
                             {product.viewCount} lượt xem
                           </span>
												</div>
												<div className="flex items-center justify-between">
													<span className="text-lg font-bold text-neutral-900">{product.price.toLocaleString('vi-VN').replace(/,/g, '.')}đ</span>
													<QuickAddToCart productId={product.id}/>
												</div>
											</div>
										</div>
									))}
								</div>

								<Pagination totalPages={totalPage}/>
							</>
						) : (
							<div className="flex flex-col items-center justify-center bg-white border border-neutral-100 rounded-2xl py-24 px-6 text-center shadow-sm">
								<div className="w-16 h-16 bg-neutral-50 rounded-full flex items-center justify-center text-neutral-400 mb-5">
									<Search size={28} strokeWidth={1.5}/>
								</div>
								<h3 className="text-lg font-bold text-neutral-900 mb-2">Không tìm thấy sản phẩm</h3>
								<p className="text-sm text-neutral-400 max-w-md leading-relaxed">
									{selectedCategories.length > 0 || minPrice !== undefined || maxPrice !== undefined ? (
										<>
											Không tìm thấy mặt hàng nào khớp với các bộ lọc danh mục hoặc khoảng giá hiện tại của bạn.
										</>
									) : keyword ? (
										<>
											Rất tiếc, chúng tôi không tìm thấy sản phẩm nào phù hợp với từ khóa <span className="font-semibold text-neutral-800">"{keyword}"</span>. Vui lòng thử lại với từ khóa khác.
										</>
									) : (
										"Hiện tại chưa có sản phẩm nào được bày bán."
									)}
								</p>
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	)
}