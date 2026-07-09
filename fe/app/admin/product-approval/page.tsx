import { Product } from "@/types";
import { productService } from "@/services/product";
import Pagination from "@/components/product/pagination";
import { Card } from "@/components/ui/card";
import { formatVND } from "@/lib/format-price";
import Link from "next/link";
import ApprovalButtons from "@/components/product/approval-button";

export default async function ProductApprovalPage({ searchParams }: { searchParams: { [key: string]: string | string[] | undefined } }) {
	const params = await searchParams;
	const currentPage = Number(params.page) || 1;
	const response = await productService.getAllPendingProducts(currentPage);
	const products: Product[] = response.data.content;
	const totalPage = response.data.totalPage;

	const renderStatusBadge = (status: string) => {
		switch (status?.toUpperCase()) {
			case 'ACTIVE':
				return <span className="px-2 py-1 text-xs font-semibold rounded bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Hoạt động</span>;
			case 'REJECTED':
				return <span className="px-2 py-1 text-xs font-semibold rounded bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">Từ chối</span>;
			case 'PENDING':
				return <span className="px-2 py-1 text-xs font-semibold rounded bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">Chờ duyệt</span>;
			default:
				return <span className="px-2 py-1 text-xs font-semibold rounded bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300">{status}</span>;
		}
	};

	return (
		<div className="space-y-6 p-6">
			<div className="flex justify-between items-center">
				<h1 className="text-3xl font-bold tracking-tight">Duyệt sản phẩm</h1>
				<div className="text-sm text-muted-foreground">Hiển thị {products?.length || 0} sản phẩm</div>
			</div>

			{products && products.length > 0 ? (
				<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
					{products.map((product) => {
						const displayImage = product.images && product.images.length > 0
							? product.images[0]
							: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&q=80";

						return (
							<Card key={product.id} className="overflow-hidden flex flex-col group hover:shadow-md transition-all border border-border">

								<div className="relative aspect-square w-full overflow-hidden bg-muted">
									<img
										src={displayImage}
										alt={product.name}
										className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
									/>
									<div className="absolute top-2 right-2 z-10">
										{renderStatusBadge(product.status)}
									</div>
								</div>

								<div className="p-4 flex-1 flex flex-col justify-between space-y-3">
									<div className="space-y-1">
										<span className="text-xs font-medium text-muted-foreground tracking-wider uppercase">{product.category || "Chưa phân loại"}</span>
										<h3 className="font-semibold text-base line-clamp-2 text-foreground group-hover:text-primary transition-colors">
											{product.name}
										</h3>
									</div>

									<div className="text-lg font-bold text-foreground">
										{formatVND(product.price)}
									</div>

									<div className="grid grid-cols-2 gap-y-1 gap-x-2 text-xs text-muted-foreground border-t border-border/60 pt-2 pb-1">
										<div><span className="font-medium text-foreground/70">Kích cỡ:</span> {product.size || "N/A"}</div>
										<div><span className="font-medium text-foreground/70">Chất liệu:</span> {product.material || "N/A"}</div>
									</div>

									<ApprovalButtons productId={product.id} />

								</div>

							</Card>
						);
					})}
				</div>
			) : (
				<div className="text-center py-12 border border-dashed rounded-lg text-muted-foreground">
					Không tìm thấy sản phẩm nào cần phê duyệt trong hệ thống.
				</div>
			)}

			<div className="flex justify-center pt-4">
				<Pagination totalPages={totalPage} />
			</div>
		</div>
	);
}