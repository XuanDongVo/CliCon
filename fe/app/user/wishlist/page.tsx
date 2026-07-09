"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, Loader2, Package, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { wishlistService } from "@/services/wishlistService";
import type { WishlistItem } from "@/types/order";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

const formatVnd = (value: number) => `${value.toLocaleString("vi-VN").replace(/,/g, ".")}đ`;

export default function UserWishlistPage() {
	const router = useRouter();
	const { isAuthenticated, loading: authLoading } = useAuth();
	const [items, setItems] = useState<WishlistItem[]>([]);
	const [loading, setLoading] = useState(true);
	const [removingId, setRemovingId] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (!authLoading && !isAuthenticated) {
			router.replace(`/user/auth/signin?redirect=${encodeURIComponent("/user/wishlist")}`);
			return;
		}

		let mounted = true;

		const loadWishlist = async () => {
			try {
				setLoading(true);
				setError(null);

				const response = await wishlistService.getMyWishList();

				if (!response.success || !response.data) {
					throw new Error(response.message || "Không thể tải danh sách yêu thích");
				}

				if (mounted) {
					setItems(response.data);
				}
			} catch (loadError) {
				if (mounted) {
					setError(loadError instanceof Error ? loadError.message : "Không thể tải danh sách yêu thích");
				}
			} finally {
				if (mounted) setLoading(false);
			}
		};

		void loadWishlist();

		return () => {
			mounted = false;
		};
	}, [authLoading, isAuthenticated, router]);

	if (!authLoading && !isAuthenticated) {
		return null;
	}

	const handleRemove = async (productId: string) => {
		try {
			setRemovingId(productId);
			const response = await wishlistService.removeFromWishList(productId);

			if (!response.success) {
				throw new Error(response.message || "Xóa khỏi danh sách yêu thích thất bại");
			}

			setItems((current) => current.filter((item) => item.productId !== productId));
			toast.success("Đã xóa khỏi danh sách yêu thích");
		} catch (removeError) {
			toast.error(removeError instanceof Error ? removeError.message : "Xóa khỏi danh sách yêu thích thất bại");
		} finally {
			setRemovingId(null);
		}
	};

	return (
		<div className="min-h-screen bg-neutral-50 px-4 py-8 text-neutral-900">
			<div className="mx-auto max-w-6xl">
				<div className="mb-6 flex items-end justify-between gap-4">
					<div>
						<p className="text-sm font-medium text-neutral-500">Hồ sơ cá nhân</p>
						<h1 className="text-3xl font-bold tracking-tight text-neutral-950">Danh sách yêu thích</h1>
					</div>
					<Link
						href="/user/profile"
						className="inline-flex h-11 items-center justify-center rounded-full border border-neutral-200 bg-white px-5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100"
					>
						Quay lại hồ sơ
					</Link>
				</div>

				{loading ? (
					<div className="rounded-3xl border border-neutral-200 bg-white p-10 text-center shadow-sm">
						<Loader2 className="mx-auto mb-4 h-8 w-8 animate-spin text-neutral-900" />
						<p className="text-neutral-500">Đang tải danh sách yêu thích...</p>
					</div>
				) : error ? (
					<div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-rose-700 shadow-sm">
						{error}
					</div>
				) : items.length === 0 ? (
					<div className="rounded-3xl border border-neutral-200 bg-white p-10 text-center shadow-sm">
						<Heart size={36} className="mx-auto mb-4 text-neutral-400" />
						<h2 className="text-xl font-semibold text-neutral-900">Chưa có sản phẩm yêu thích</h2>
						<p className="mt-2 text-sm text-neutral-500">Những sản phẩm bạn thích sẽ xuất hiện ở đây.</p>
						<Link
							href="/user/products"
							className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-neutral-900 px-5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
						>
							Khám phá sản phẩm
						</Link>
					</div>
				) : (
					<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
						{items.map((item) => (
							<article key={item.productId} className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm transition-shadow hover:shadow-md">
								<div className="aspect-[4/3] bg-neutral-100">
									{item.image ? (
										<img src={item.image} alt={item.name} className="h-full w-full object-cover" />
									) : (
										<div className="flex h-full items-center justify-center text-neutral-400">
											<Package size={40} />
										</div>
									)}
								</div>

								<div className="space-y-4 p-5">
									<div>
										<p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-400">Yêu thích</p>
										<h2 className="mt-2 line-clamp-2 text-lg font-semibold text-neutral-950">{item.name}</h2>
										<p className="mt-2 text-sm text-neutral-500">Giá: {formatVnd(item.price)}</p>
									</div>

									<div className="flex items-center gap-3">
										<Link
											href={`/user/products/${item.productId}`}
											className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-neutral-900 px-4 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
										>
											Xem sản phẩm
										</Link>
										<Button
											type="button"
											variant="outline"
											disabled={removingId === item.productId}
											onClick={() => void handleRemove(item.productId)}
											className="h-11 rounded-full border-neutral-200 px-4 text-neutral-600 hover:bg-rose-50 hover:text-rose-600"
										>
											{removingId === item.productId ? "Đang xóa..." : <Trash2 size={16} />}
										</Button>
									</div>
								</div>
							</article>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
