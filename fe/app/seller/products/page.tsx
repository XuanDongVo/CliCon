import {Card} from '@/components/ui/card'
import {Button} from '@/components/ui/button'
import {Plus, Edit2, Trash2} from 'lucide-react'
import {productService} from "@/services/product";
import {Product} from "@/types";
import Pagination from "@/components/product/pagination";
import Link from "next/link";
import {formatVND} from "@/lib/format-price";
import DeleteProductButton from "@/components/product/delete-product-button";
import AddProductModal from "@/components/product/add-product-modal";


export default async function Products({searchParams}: { searchParams: { [key: string]: string | string[] | undefined } }) {
	const params = await searchParams;
	const currentPage = Number(params.page) || 1;
	const response = await productService.getAllProducts(currentPage);
	const products: Product[] = response.data.content;
	const totalPage = response.data.totalPage;


	return (
		<div className="space-y-6">
			<div className="flex justify-between items-center">
				<h1 className="text-3xl font-bold">Danh sách sản phẩm</h1>
				<AddProductModal />
			</div>

			<Card className="overflow-hidden">
				<div className="overflow-x-auto">
					<table className="w-full">
						<thead className="border-b border-border bg-muted/50">
						<tr>
							<th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Tên sản phảm</th>
							<th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Phân loại</th>
							<th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Giá</th>
							<th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Số lượng</th>
							<th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Quản lý</th>
						</tr>
						</thead>
						<tbody>
						{products.map((product) => (
							<tr key={product.id} className="border-b border-border hover:bg-muted/50">
								<td className="px-6 py-4 text-sm font-medium text-foreground"><Link href={'/user/products/' + product.id}>{product.name}</Link></td>
								<td className="px-6 py-4 text-sm text-muted-foreground">{product.category}</td>
								<td className="px-6 py-4 text-sm font-semibold text-foreground">{formatVND(product.price)}</td>
								<td className="px-6 py-4 text-sm text-muted-foreground">{product.quantity}</td>
								<td className="px-6 py-4 flex gap-2">
									<button className="p-2 hover:bg-muted rounded">
										<Edit2 size={16} className="text-primary"/>
									</button>
									<DeleteProductButton productId={product.id}/>
								</td>
							</tr>
						))}
						</tbody>
					</table>
					<Pagination totalPages={totalPage}/>
				</div>
			</Card>
		</div>
	)
}
