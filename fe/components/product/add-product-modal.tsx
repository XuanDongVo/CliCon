'use client';

import React, { useState, useTransition, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Plus, X, Upload } from 'lucide-react';
import { productService } from "@/services/product";
import {Category} from "@/types";
import {categoryService} from "@/services/categoryService";
import { toast } from "sonner";

export default function AddProductModal() {
	const [isOpen, setIsOpen] = useState(false);
	const [isPending, startTransition] = useTransition();
	const router = useRouter();
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [categories, setCategories] = useState<Category[]>([]);
	const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
	const [previewUrls, setPreviewUrls] = useState<string[]>([]);

	const [formData, setFormData] = useState({
		name: '',
		size: '',
		material: '',
		quantity: 0,
		price: 0,
		images: [] as string[],
		category: ''
	});

	useEffect(() => {
		if (isOpen) {
			const fetchCategories = async () => {
				try {
					const res = await categoryService.getAllCategories();
					const categoryList = (res as any).data || res;
					setCategories(categoryList);

					if (categoryList && categoryList.length > 0) {
						setFormData(prev => ({ ...prev, category: categoryList[0].id }));
					}
				} catch (error) {
					console.error("Lỗi lấy danh mục:", error);
					toast.error("Không thể tải danh sách danh mục sản phẩm.");
				}
			};

			fetchCategories();
		}
	}, [isOpen]);

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		const { name, value } = e.target;
		setFormData(prev => ({
			...prev,
			[name]: name === 'quantity' || name === 'price' ? Number(value) : value
		}));
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files) {
			const filesArray = Array.from(e.target.files);
			setSelectedFiles(prev => [...prev, ...filesArray]);
			const newPreviews = filesArray.map(file => URL.createObjectURL(file));
			setPreviewUrls(prev => [...prev, ...newPreviews]);
		}
	};

	const removeImage = (index: number) => {
		setSelectedFiles(prev => prev.filter((_, i) => i !== index));
		URL.revokeObjectURL(previewUrls[index]);
		setPreviewUrls(prev => prev.filter((_, i) => i !== index));
	};

	const handleCloseModal = () => {
		setIsOpen(false);
		previewUrls.forEach(url => URL.revokeObjectURL(url));
		setSelectedFiles([]);
		setPreviewUrls([]);
		setFormData({ name: '', size: '', material: '', quantity: 0, price: 0, images: [], category: '' });
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!formData.category) {
			toast.error("Vui lòng chọn một phân loại sản phẩm.");
			return;
		}

		startTransition(async () => {
			try {
				const data = new FormData();

				data.append('name', formData.name);
				data.append('size', formData.size);
				data.append('material', formData.material);
				data.append('quantity', formData.quantity.toString());
				data.append('price', formData.price.toString());
				data.append('category', formData.category);

				selectedFiles.forEach((file) => {
					data.append('images', file);
				});

				await productService.addProduct(data);

				toast.success("Thêm sản phẩm mới thành công!");
				handleCloseModal();
				router.refresh();
			} catch (error: any) {
				console.error(error);
				toast.error(error.response?.data?.message || "Không thể thêm sản phẩm.");
			}
		});
	};

	return (
		<>
			<Button onClick={() => setIsOpen(true)} className="gap-2">
				<Plus size={20} />
				Thêm sản phẩm
			</Button>

			{isOpen && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
					<div className="bg-background border w-full max-w-lg p-6 rounded-lg shadow-lg relative max-h-[90vh] overflow-y-auto">

						<button
							onClick={handleCloseModal}
							className="absolute right-4 top-4 p-1 rounded-md hover:bg-muted text-muted-foreground"
						>
							<X size={18} />
						</button>

						<h2 className="text-xl font-bold mb-4 text-foreground">Thêm Sản Phẩm Mới</h2>

						<form onSubmit={handleSubmit} className="space-y-4">
							<div>
								<label className="text-sm font-medium block mb-1">Tên sản phẩm</label>
								<input required type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full p-2 border rounded bg-background" />
							</div>

							<div className="grid grid-cols-2 gap-4">
								<div>
									<label className="text-sm font-medium block mb-1">Kích cỡ (Size)</label>
									<input required type="text" name="size" value={formData.size} onChange={handleInputChange} className="w-full p-2 border rounded bg-background" placeholder="1:63, 1:43..." />
								</div>
								<div>
									<label className="text-sm font-medium block mb-1">Chất liệu</label>
									<input type="text" name="material" value={formData.material} onChange={handleInputChange} className="w-full p-2 border rounded bg-background" placeholder="Die-cast, Nhựa..." />
								</div>
							</div>

							<div className="grid grid-cols-2 gap-4">
								<div>
									<label className="text-sm font-medium block mb-1">Số lượng</label>
									<input required type="number" min="0" name="quantity" value={formData.quantity} onChange={handleInputChange} className="w-full p-2 border rounded bg-background" />
								</div>
								<div>
									<label className="text-sm font-medium block mb-1">Giá bán (VND)</label>
									<input required type="number" min="0" name="price" value={formData.price} onChange={handleInputChange} className="w-full p-2 border rounded bg-background" />
								</div>
							</div>

							<div>
								<label className="text-sm font-medium block mb-1">Phân loại</label>
								<select
									required
									name="category"
									value={formData.category}
									onChange={handleInputChange}
									className="w-full p-2 border rounded bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
								>
									{categories.length === 0 ? (
										<option value="">Đang tải danh mục...</option>
									) : (
										categories.map((cat) => (
											<option key={cat.id} value={cat.id}>
												{cat.name}
											</option>
										))
									)}
								</select>
							</div>

							<div>
								<label className="text-sm font-medium block mb-1">Hình ảnh sản phẩm</label>
								<input
									type="file"
									multiple
									accept="image/*"
									ref={fileInputRef}
									onChange={handleFileChange}
									className="hidden"
								/>

								<div
									onClick={() => fileInputRef.current?.click()}
									className="border-2 border-dashed rounded-lg p-4 text-center cursor-pointer hover:bg-muted/50 transition-colors flex flex-col items-center justify-center gap-1 text-muted-foreground"
								>
									<Upload size={24} />
									<span className="text-sm font-medium text-foreground">Nhấn để tải ảnh lên</span>
									<span className="text-xs">Hỗ trợ chọn nhiều file ảnh cùng lúc</span>
								</div>

								{previewUrls.length > 0 && (
									<div className="grid grid-cols-4 gap-2 mt-3">
										{previewUrls.map((url, index) => (
											<div key={url} className="relative group aspect-square border rounded-md overflow-hidden bg-muted">
												<img src={url} alt="preview" className="w-full h-full object-cover" />
												<button
													type="button"
													onClick={() => removeImage(index)}
													className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow"
												>
													<X size={12} />
												</button>
											</div>
										))}
									</div>
								)}
							</div>

							<div className="flex justify-end gap-3 pt-2">
								<Button type="button" variant="outline" onClick={handleCloseModal} disabled={isPending}>
									Hủy
								</Button>
								<Button type="submit" disabled={isPending}>
									{isPending ? "Đang xử lý..." : "Lưu lại"}
								</Button>
							</div>
						</form>
					</div>
				</div>
			)}
		</>
	);
}