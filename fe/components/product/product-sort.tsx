"use client";
import { useRouter, useSearchParams } from "next/navigation";

export default function ProductSort() {
	const router = useRouter();
	const searchParams = useSearchParams();

	const currentSort = searchParams.get("sort") || "";

	const handleSortChange = (value: string) => {
		const params = new URLSearchParams(searchParams.toString());

		if (value) {
			params.set("sort", value);
		} else {
			params.delete("sort");
		}

		params.set("page", "1");
		router.push(`/user/products?${params.toString()}`);
	};

	return (
		<select
			value={currentSort}
	onChange={(e) => handleSortChange(e.target.value)}
	className="text-sm px-4 py-2.5 border border-neutral-200 rounded-full bg-white text-neutral-600 focus:outline-none focus:ring-2 focus:ring-neutral-900 cursor-pointer"
	>
	<option value="">Mới nhất</option>
	<option value="price_asc">Giá: Thấp đến Cao</option>
	<option value="price_desc">Giá: Cao đến Thấp</option>
	</select>
);
}