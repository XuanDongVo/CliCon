"use client";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function PriceFilter() {
	const router = useRouter();
	const searchParams = useSearchParams();

	const [minPrice, setMinPrice] = useState("");
	const [maxPrice, setMaxPrice] = useState("");

	// Hàm bổ trợ: Biến đổi chuỗi số thành dạng có dấu chấm phân cách (100000 -> "100.000")
	const formatDisplay = (value: string) => {
		if (!value) return "";
		// Xóa hết ký tự không phải số
		const cleanValue = value.replace(/\D/g, "");
		// Thêm dấu chấm phân cách hàng nghìn
		return new Intl.NumberFormat("vi-VN").format(Number(cleanValue));
	};

	// Hàm bổ trợ: Gỡ bỏ dấu chấm để lấy lại số thuần túy ("100.000" -> "100000")
	const getRawNumber = (value: string) => {
		return value.replace(/\D/g, "");
	};

	// Đồng bộ hóa từ URL về ô Input khi trang tải hoặc thay đổi bộ lọc bên ngoài
	useEffect(() => {
		const urlMin = searchParams.get("minPrice") || "";
		const urlMax = searchParams.get("maxPrice") || "";
		setMinPrice(formatDisplay(urlMin));
		setMaxPrice(formatDisplay(urlMax));
	}, [searchParams]);

	// Xử lý khi người dùng gõ vào ô Input
	const handleInputChange = (value: string, setter: (val: string) => void) => {
		// Chỉ cho phép gõ số, tự động format hiển thị theo thời gian thực
		setter(formatDisplay(value));
	};

	const handleApplyPrice = () => {
		const params = new URLSearchParams(searchParams.toString());

		// Lấy số thô (raw) không chứa dấu chấm để đẩy lên URL params
		const rawMin = getRawNumber(minPrice);
		const rawMax = getRawNumber(maxPrice);

		if (rawMin) params.set("minPrice", rawMin);
		else params.delete("minPrice");

		if (rawMax) params.set("maxPrice", rawMax);
		else params.delete("maxPrice");

		params.set("page", "1");

		router.push(`/user/products?${params.toString()}`);
	};

	return (
		<div className="bg-white rounded-2xl border border-neutral-100 p-6">
			<h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider mb-4">
				Khoảng giá
			</h3>

			<div className="flex gap-3 items-center">
				{/* Ô nhập giá tối thiểu */}
				<div className="w-1/2 relative flex items-center">
					<input
						type="text"
						inputMode="numeric" // Hiển thị bàn phím số trên điện thoại
						placeholder="Tối thiểu"
						value={minPrice}
						onChange={(e) => handleInputChange(e.target.value, setMinPrice)}
						className="w-full pl-3 pr-7 py-2.5 border border-neutral-200 rounded-xl text-sm bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-neutral-900"
					/>
					<span className="absolute right-3 text-xs text-neutral-400 font-medium pointer-events-none">đ</span>
				</div>

				<span className="text-neutral-400 text-sm">—</span>

				{/* Ô nhập giá tối đa */}
				<div className="w-1/2 relative flex items-center">
					<input
						type="text"
						inputMode="numeric"
						placeholder="Tối đa"
						value={maxPrice}
						onChange={(e) => handleInputChange(e.target.value, setMaxPrice)}
						className="w-full pl-3 pr-7 py-2.5 border border-neutral-200 rounded-xl text-sm bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-neutral-900"
					/>
					<span className="absolute right-3 text-xs text-neutral-400 font-medium pointer-events-none">đ</span>
				</div>
			</div>

			<button
				type="button"
				onClick={handleApplyPrice}
				className="w-full mt-4 bg-neutral-900 text-white rounded-xl py-2.5 text-xs font-semibold hover:bg-neutral-800 active:scale-[0.98] transition-all"
			>
				Áp dụng khoảng giá
			</button>
		</div>
	);
}