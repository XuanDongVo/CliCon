import {useTransition} from 'react';
import {useRouter} from 'next/navigation';
import {productService} from "@/services/product";
import {toast} from "sonner";

export function useDeleteProduct() {
	const [isPending, startTransition] = useTransition();
	const router = useRouter();

	const deleteProduct = async (id: string) => {
		const confirmDelete = window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này không?");
		if (!confirmDelete) return;

		startTransition(async () => {
			try {
				await productService.deleteProduct(id);

				toast.success("Xóa sản phẩm thành công!")

				router.refresh();
			} catch (error: any) {
				console.error("Lỗi khi xóa sản phẩm:", error);
				const errorMessage = error.response?.data?.message || error.message || "Có lỗi xảy ra khi xóa sản phẩm.";
				toast.error(errorMessage);
			}
		});
	};

	return {deleteProduct, isPending};
}