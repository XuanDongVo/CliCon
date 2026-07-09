"use client";
import {useState} from "react";
import {useRouter, useSearchParams} from "next/navigation";
import {Category} from "@/types";

interface CategorySidebarProps {
	categories: Category[];
	selectedCategories: string[];
	keyword: string;
}

export default function CategorySidebar({
														 categories,
														 selectedCategories = [],
														 keyword,
													 }: CategorySidebarProps) {
	const router = useRouter();
	const searchParams = useSearchParams();

	const [isExpanded, setIsExpanded] = useState(false);
	const INITIAL_DISPLAY_COUNT = 6;

	const hasMoreThanLimit = categories && categories.length > INITIAL_DISPLAY_COUNT;
	const displayedCategories = isExpanded
		? categories
		: categories?.slice(0, INITIAL_DISPLAY_COUNT);

	// Hàm xử lý khi click vào một danh mục cụ thể
	const handleCategoryClick = (categoryName: string) => {
		// Giữ lại tất cả bộ lọc hiện có (bao gồm cả minPrice, maxPrice, keyword,...)
		const params = new URLSearchParams(searchParams.toString());

		let currentSelected = params.getAll("category");

		if (currentSelected.includes(categoryName)) {
			currentSelected = currentSelected.filter((name) => name !== categoryName);
		} else {
			currentSelected.push(categoryName);
		}

		params.delete("category");
		currentSelected.forEach((name) => params.append("category", name));

		params.set("page", "1"); // Trả về trang đầu tiên

		router.push(`/user/products?${params.toString()}`);
	};

	// Hàm xử lý khi bấm nút "Tất cả sản phẩm"
	const handleClearAll = () => {
		const params = new URLSearchParams(searchParams.toString());
		params.delete("category");
		params.set("page", "1");
		router.push(`/user/products?${params.toString()}`);
	};

	const isAllSelected = selectedCategories.length === 0;

	return (
		<div className="bg-white rounded-2xl border border-neutral-100 p-6">
			<h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider mb-5">
				Danh mục
			</h3>

			<div className="grid grid-cols-2 gap-3">
				{/* Nút Tất cả sản phẩm */}
				<button
					type="button"
					onClick={handleClearAll}
					className={`col-span-2 flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all border text-left ${
						isAllSelected
							? "bg-neutral-900 text-white font-medium border-neutral-900 shadow-sm"
							: "text-neutral-500 border-neutral-100 hover:bg-neutral-50 hover:text-neutral-900"
					}`}
				>
					<input
						type="checkbox"
						readOnly
						checked={isAllSelected}
						className={`w-4 h-4 rounded cursor-pointer ${
							isAllSelected ? "accent-white" : "accent-neutral-900"
						}`}
					/>
					<span>Tất cả sản phẩm</span>
				</button>

				{/* Danh sách danh mục */}
				{displayedCategories && displayedCategories.length > 0 ? (
					displayedCategories.map((cat) => {
						const isSelected = selectedCategories.includes(cat.name);

						return (
							<button
								key={cat.id}
								type="button"
								onClick={() => handleCategoryClick(cat.name)}
								className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all border text-left ${
									isSelected
										? "bg-neutral-900 text-white font-medium border-neutral-900 shadow-sm"
										: "text-neutral-500 border-neutral-100 hover:bg-neutral-50 hover:text-neutral-900"
								}`}
							>
								<input
									type="checkbox"
									readOnly
									checked={isSelected}
									className={`w-4 h-4 rounded cursor-pointer ${
										isSelected ? "accent-white" : "accent-neutral-900"
									}`}
								/>
								<span className="truncate">{cat.name}</span>
							</button>
						);
					})
				) : (
					<p className="col-span-2 text-xs text-neutral-400 text-center py-2">
						Không có danh mục nào
					</p>
				)}

				{/* Nút Xem thêm / Thu gọn */}
				{hasMoreThanLimit && (
					<button
						type="button"
						onClick={() => setIsExpanded(!isExpanded)}
						className="col-span-2 mt-2 text-xs font-semibold text-neutral-600 hover:text-neutral-900 transition-colors py-2 border border-dashed border-neutral-200 rounded-xl hover:bg-neutral-50"
					>
						{isExpanded ? "Thu gọn ↑" : `Xem thêm (${categories.length - INITIAL_DISPLAY_COUNT}) ↓`}
					</button>
				)}
			</div>
		</div>
	);
}