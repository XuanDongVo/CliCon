'use client';

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { productService } from "@/services/product";
import { Check, X } from "lucide-react";
import { toast } from "sonner";

interface ApprovalButtonsProps {
	productId: string;
}

export default function ApprovalButtons({ productId }: ApprovalButtonsProps) {
	const [isPending, startTransition] = useTransition();
	const router = useRouter();

	const handleStatusChange = (action: 'approve' | 'reject') => {
		startTransition(async () => {
			try {
				if (action === 'approve') {
					await productService.approveProduct(productId);
					toast.success("Phê duyệt sản phẩm thành công!");
				} else {
					await productService.rejectProduct(productId);
					toast.error("Đã từ chối phê duyệt sản phẩm.");
				}

				// Làm mới lại dữ liệu Server Component để ẩn sản phẩm vừa xử lý
				router.refresh();
			} catch (error: any) {
				console.error(error);
				const errorMsg = error.response?.data?.message || "Thao tác thất bại, vui lòng thử lại.";
				toast.error(errorMsg);
			}
		});
	};

	return (
		<div className="grid grid-cols-2 gap-2 pt-3 border-t border-border/60 mt-2">
			<Button
				size="sm"
				variant="outline"
				disabled={isPending}
				onClick={() => handleStatusChange('reject')}
				className="text-red-600 hover:bg-red-50 hover:text-red-700 border-red-200 dark:border-red-900/50 dark:hover:bg-red-950/30 gap-1 h-9"
			>
				<X size={14} />
				Từ chối
			</Button>

			<Button
				size="sm"
				disabled={isPending}
				onClick={() => handleStatusChange('approve')}
				className="bg-green-600 hover:bg-green-700 text-white gap-1 h-9"
			>
				<Check size={14} />
				Phê duyệt
			</Button>
		</div>
	);
}