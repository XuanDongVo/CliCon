"use client";

import React, { useState, useEffect } from "react";
import { Eye, Trash2, X } from "lucide-react";
import {accountService} from "@/services/accountService";

export interface Account {
	id: string;
	name: string;
	email: string;
	role: string;
}

export default function AccountManage() {
	const [accounts, setAccounts] = useState<Account[]>([]);
	const [isLoading, setIsLoading] = useState<boolean>(true);

	// State cho Modal
	const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
	const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

	// Hàm gọi API lấy danh sách tài khoản (Sử dụng Service)
	const fetchAccounts = async () => {
		setIsLoading(true);
		try {
			const result = await accountService.getAllAccounts();
			if (result.success) {
				setAccounts(result.data);
			} else {
				console.error("Lỗi từ server:", result.message);
			}
		} catch (error) {
			console.error("Lỗi kết nối server:", error);
		} finally {
			setIsLoading(false);
		}
	};

	// Chạy lần đầu khi component mount
	useEffect(() => {
		fetchAccounts();
	}, []);

	// Hàm xử lý mở modal Xem chi tiết
	const handleView = (account: Account) => {
		setSelectedAccount(account);
		setIsModalOpen(true);
	};

	// Hàm xử lý Xóa tài khoản (Sử dụng Service)
	const handleDelete = async (userId: string) => {
		if (!window.confirm("Bạn có chắc chắn muốn xóa tài khoản này không?")) return;

		try {
			const result = await accountService.removeAccount(userId);
			if (result.success) {
				alert("Xóa tài khoản thành công!");
				fetchAccounts(); // Load lại danh sách sau khi xóa
			} else {
				alert(`Có lỗi xảy ra: ${result.message}`);
			}
		} catch (error) {
			console.error("Lỗi kết nối server khi xóa:", error);
			alert("Không thể kết nối đến server.");
		}
	};

	return (
		<div className="p-6 space-y-6 max-w-4xl mx-auto">
			<div className="flex justify-between items-center">
				<h1 className="text-3xl font-bold">Quản lý tài khoản</h1>
				<button
					onClick={fetchAccounts}
					className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
				>
					Làm mới
				</button>
			</div>

			{/* Bảng danh sách tài khoản */}
			<div className="bg-white rounded-lg shadow border overflow-hidden">
				{isLoading ? (
					<div className="p-10 text-center text-gray-500">Đang tải dữ liệu...</div>
				) : (
					<table className="w-full text-left">
						<thead className="bg-gray-50 border-b">
						<tr>
							<th className="px-6 py-4 font-semibold text-gray-700">Tên tài khoản</th>
							<th className="px-6 py-4 font-semibold text-gray-700 text-right">Thao tác</th>
						</tr>
						</thead>
						<tbody>
						{accounts.length > 0 ? (
							accounts.map((acc) => (
								<tr key={acc.id} className="border-b hover:bg-gray-50">
									<td className="px-6 py-4 font-medium text-gray-900">{acc.name}</td>
									<td className="px-6 py-4 flex justify-end gap-3">
										<button
											onClick={() => handleView(acc)}
											className="flex items-center gap-1 px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors"
										>
											<Eye size={16} /> Xem
										</button>
										<button
											onClick={() => handleDelete(acc.id)}
											className="flex items-center gap-1 px-3 py-1.5 text-sm bg-red-50 hover:bg-red-100 text-red-600 rounded-md transition-colors"
										>
											<Trash2 size={16} /> Xóa
										</button>
									</td>
								</tr>
							))
						) : (
							<tr>
								<td colSpan={2} className="px-6 py-10 text-center text-gray-500">
									Không có tài khoản nào.
								</td>
							</tr>
						)}
						</tbody>
					</table>
				)}
			</div>

			{/* Modal hiển thị chi tiết tài khoản */}
			{isModalOpen && selectedAccount && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
					<div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
						{/* Header Modal */}
						<div className="flex justify-between items-center px-6 py-4 border-b">
							<h2 className="text-xl font-semibold">Chi tiết tài khoản</h2>
							<button
								onClick={() => setIsModalOpen(false)}
								className="text-gray-400 hover:text-gray-600 transition-colors"
							>
								<X size={20} />
							</button>
						</div>

						{/* Body Modal */}
						<div className="p-6 space-y-4">
							<div>
								<label className="text-sm font-medium text-gray-500">ID</label>
								<p className="mt-1 text-gray-900 font-mono bg-gray-50 p-2 rounded">{selectedAccount.id}</p>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">Tên</label>
								<p className="mt-1 text-gray-900 text-lg">{selectedAccount.name}</p>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">Email</label>
								<p className="mt-1 text-gray-900">{selectedAccount.email}</p>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">Vai trò (Role)</label>
								<p className="mt-1">
                  <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                    {selectedAccount.role}
                  </span>
								</p>
							</div>
						</div>

						{/* Footer Modal */}
						<div className="px-6 py-4 border-t bg-gray-50 flex justify-end">
							<button
								onClick={() => setIsModalOpen(false)}
								className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors"
							>
								Đóng
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}