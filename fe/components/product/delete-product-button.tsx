'use client';

import {Trash2} from 'lucide-react';
import {useDeleteProduct} from "@/hooks/use-admin-product";

interface DeleteButtonProps {
	productId: string;
}

export default function DeleteProductButton({productId}: DeleteButtonProps) {
	const {deleteProduct, isPending} = useDeleteProduct();

	return (
		<button
			onClick={() => deleteProduct(productId)}
			disabled={isPending}
			className={`p-2 hover:bg-muted rounded transition-colors ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
			title="Xóa sản phẩm"
		>
			<Trash2 size={16} className={isPending ? "text-gray-400" : "text-red-600"}/>
		</button>
	);
}