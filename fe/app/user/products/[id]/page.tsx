import { Star, Share2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { productService } from "@/services/product";
import { reviewService } from "@/services/reviewService";
import { Product } from "@/types";
import ProductImageGallery from "@/components/product/image-gallery";
import QuantityAddToCart from '@/components/product/quantity-add-to-cart';
import ViewTracker from '@/components/product/view-tracker';
import { WishlistHeartButton } from '@/components/product/wishlist-heart-button';

export default async function ProductDetail({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;

	const [productResponse, reviewResponse] = await Promise.all([
		productService.getProductById(id),
		reviewService.getProductReview(id).catch(() => ({ data: [] }))
	]);

	const product: Product = productResponse.data;
	const reviews = reviewResponse.data || [];

	if (!product) return <div className="text-center py-20 text-neutral-400">Không tìm thấy sản phẩm!</div>;

	return (
		<div className="min-h-screen bg-neutral-50 pb-20">
			<ViewTracker productId={product.id} />

			{/* PRODUCT HERO — full width white panel */}
			<div className="bg-white border-b border-neutral-100">
				<div className="max-w-[1400px] mx-auto px-6 py-12">
					<div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
						{/* IMAGE — 7 cols */}
						<div className="lg:col-span-7">
							<ProductImageGallery images={product.images} productName={product.name} />
						</div>
						{/* INFO — 5 cols */}
						<div className="lg:col-span-5 flex flex-col justify-center space-y-6">
							<h1 className="text-3xl font-bold text-neutral-900 tracking-tight uppercase">{product.name}</h1>
							<div className="pb-6 border-b border-neutral-100">
								<p className="text-4xl font-bold text-neutral-900">{product.price.toLocaleString('vi-VN').replace(/,/g, '.')} <span className="text-lg font-normal text-neutral-400">đ</span></p>
								<div className="flex items-center gap-3 mt-3">
									<span className="text-xs px-3 py-1.5 bg-neutral-100 text-neutral-600 rounded-full font-medium">Tỉ lệ {product.size}</span>
									<span className="text-xs px-3 py-1.5 bg-neutral-100 text-neutral-600 rounded-full font-medium">{product.material}</span>
								</div>
							</div>
							<QuantityAddToCart productId={product.id} stock={product.quantity} />
							<div className="flex gap-3">
								<WishlistHeartButton productId={product.id} initialWishlisted={Boolean(product.wishlist)} className="h-12 w-12 p-0" size={18} />
								<Button variant="outline" className="h-12 w-12 border-neutral-200 rounded-full hover:text-neutral-900 transition-all"><Share2 size={18} /></Button>
							</div>
							{/* Status card */}
							<div className="bg-neutral-50 border border-neutral-100 rounded-2xl p-5 space-y-3 text-sm">
								<div className="flex justify-between"><span className="text-neutral-400">Tình trạng</span><span className={`font-semibold ${product.quantity > 0 ? 'text-emerald-600' : 'text-rose-500'}`}>{product.quantity > 0 ? 'Còn hàng' : 'Hết hàng'}</span></div>
								<div className="flex justify-between"><span className="text-neutral-400">Giao hàng</span><span className="font-medium text-neutral-700">2-3 ngày (TP.HCM)</span></div>
								<div className="flex justify-between"><span className="text-neutral-400">Cam kết</span><span className="font-medium text-neutral-900">Chính hãng 100%</span></div>
							</div>
						</div>
					</div>
				</div>
			</div>

			{/* TABS — below hero on neutral bg */}
			<div className="max-w-[1400px] mx-auto px-6 py-12">
				<Tabs defaultValue="specifications">
					<TabsList className="border-b border-neutral-200 w-full justify-start rounded-none bg-transparent h-auto p-0 mb-8 gap-0">
						<TabsTrigger value="specifications" className="data-[state=active]:border-neutral-900 data-[state=active]:text-neutral-900 data-[state=active]:bg-transparent data-[state=active]:shadow-none border-b-2 border-transparent rounded-none px-6 py-4 text-neutral-400 text-sm font-medium">
							Thông tin chi tiết
						</TabsTrigger>
						<TabsTrigger value="description" className="data-[state=active]:border-neutral-900 data-[state=active]:text-neutral-900 data-[state=active]:bg-transparent data-[state=active]:shadow-none border-b-2 border-transparent rounded-none px-6 py-4 text-neutral-400 text-sm font-medium">
							Mô tả sản phẩm
						</TabsTrigger>
					</TabsList>

					<TabsContent value="description" className="text-neutral-500 leading-relaxed max-w-2xl">
						<p>Sản phẩm mô hình xe <strong className="text-neutral-900">{product.name}</strong> tỉ lệ <strong className="text-neutral-900">{product.size}</strong> là lựa chọn tuyệt vời cho các nhà sưu tập. Được chế tác tinh xảo từ chất liệu <strong className="text-neutral-900">{product.material}</strong>.</p>
					</TabsContent>

					<TabsContent value="specifications">
						<div className="max-w-2xl bg-white rounded-2xl border border-neutral-100 overflow-hidden">
							<table className="w-full text-sm">
								<tbody>
								{[
									['Tên sản phẩm', product.name],
									['Tỉ lệ (Scale)', product.size],
									['Chất liệu', product.material],
								].map(([label, value], i) => (
									<tr key={i} className="border-b border-neutral-100 last:border-0">
										<td className="py-4 px-6 font-medium text-neutral-900 w-1/3 bg-neutral-50">{label}</td>
										<td className="py-4 px-6 text-neutral-500">{value}</td>
									</tr>
								))}
								</tbody>
							</table>
						</div>
					</TabsContent>
				</Tabs>
			</div>

			{/* REVIEWS SECTION — Centered Outside Tabs */}
			<div className="max-w-[1400px] mx-auto px-6">
				<div className="border-t border-neutral-200 pt-12 flex flex-col items-center">
					<div className="mb-8 text-center">
						<h2 className="text-2xl font-bold text-neutral-900 tracking-tight">Đánh giá sản phẩm</h2>
					</div>

					<div className="w-full max-w-2xl space-y-4">
						{reviews.length === 0 ? (
							<div className="bg-white rounded-3xl border border-neutral-200 p-12 text-center shadow-sm">
								<Star className="mx-auto h-12 w-12 text-neutral-300 mb-4" />
								<h3 className="text-lg font-semibold text-neutral-900">Chưa có đánh giá</h3>
								<p className="mt-2 text-sm text-neutral-500">Hãy là người đầu tiên đánh giá sản phẩm này sau khi mua hàng.</p>
							</div>
						) : (
							reviews.map((review, index) => (
								<article key={index} className="bg-white rounded-3xl border border-neutral-200 p-6 shadow-sm">
									<div className="flex items-center gap-1 mb-4">
										{[1, 2, 3, 4, 5].map((star) => (
											<Star
												key={star}
												size={16}
												className={star <= review.rating ? "fill-amber-400 text-amber-400" : "fill-neutral-100 text-neutral-200"}
											/>
										))}
									</div>
									<p className="text-neutral-700 text-sm leading-relaxed">{review.content}</p>
								</article>
							))
						)}
					</div>
				</div>
			</div>
		</div>
	)
}