"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { WISHLIST_ITEMS_UPDATED_EVENT, wishlistService } from "@/services/wishlistService";

type WishlistHeartButtonProps = {
	productId: string;
	initialWishlisted: boolean;
	size?: number;
	className?: string;
	showLabel?: boolean;
	label?: string;
};

export function WishlistHeartButton({
	productId,
	initialWishlisted,
	size = 16,
	className = "",
	showLabel = false,
	label,
}: WishlistHeartButtonProps) {
	const [wishlisted, setWishlisted] = useState(initialWishlisted);
	const [isPending, startTransition] = useTransition();
	const router = useRouter();
	const pathname = usePathname();
	const { isAuthenticated, loading } = useAuth();

	useEffect(() => {
		setWishlisted(initialWishlisted);
	}, [initialWishlisted]);

	const handleToggle = () => {
		if (loading) {
			return;
		}

		if (!isAuthenticated) {
			router.push(`/user/auth/signin?redirect=${encodeURIComponent(pathname)}`);
			return;
		}

		if (isPending) {
			return;
		}

		startTransition(() => {
			void (async () => {
				try {
					const response = await wishlistService.toggleWishList(productId);
					if (!response.success) {
						throw new Error(response.message || "Không thể cập nhật danh sách yêu thích");
					}

					const nextWishlisted = Boolean(response.data);
					setWishlisted(nextWishlisted);
					window.dispatchEvent(new Event(WISHLIST_ITEMS_UPDATED_EVENT));
					toast.success(nextWishlisted ? "Đã thêm vào yêu thích" : "Đã xóa khỏi yêu thích");
				} catch (error) {
					toast.error(error instanceof Error ? error.message : "Không thể cập nhật danh sách yêu thích");
				}
			})();
		});
	};

	return (
		<Button
			type="button"
			variant="outline"
			onClick={handleToggle}
			disabled={isPending}
			aria-pressed={wishlisted}
			aria-label={wishlisted ? "Bỏ khỏi yêu thích" : "Thêm vào yêu thích"}
			className={`rounded-full border transition-all ${wishlisted ? "border-rose-300 bg-rose-50 text-rose-500 hover:bg-rose-100" : "border-neutral-200 bg-white text-neutral-400 hover:text-rose-500 hover:border-rose-300"} ${className}`}
		>
			<Heart size={size} className={wishlisted ? "fill-current" : ""} />
			{showLabel && <span className="ml-2">{label || (wishlisted ? "Đã yêu thích" : "Yêu thích")}</span>}
		</Button>
	);
}