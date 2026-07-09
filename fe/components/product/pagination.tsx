'use client'
import {Button} from "@/components/ui/button";
import {usePathname, useRouter, useSearchParams} from "next/navigation";

export default function PaginationComponent({totalPages}: { totalPages: number }) {
	const router = useRouter();
	const pathname = usePathname();
	const searchParams = useSearchParams();
	const currentPage = Number(searchParams.get("page")) || 1;

	const generatePagination = (current: number, total: number) => {
		if (total <= 7) return Array.from({length: total}, (_, i) => i + 1);
		if (current <= 4) return [1, 2, 3, 4, 5, '...', total];
		if (current >= total - 3) return [1, '...', total - 4, total - 3, total - 2, total - 1, total];
		return [1, '...', current - 1, current, current + 1, '...', total];
	};
	const visiblePages = generatePagination(currentPage, totalPages);
	const handlePageChange = (page: number) => {
		const params = new URLSearchParams(searchParams);
		params.set("page", page.toString());
		router.push(`${pathname}?${params.toString()}`);
	};
	if (totalPages <= 1) return null;

	return (
		<div className="mt-14 flex justify-center items-center gap-1.5">
			<Button variant="outline" disabled={currentPage <= 1} onClick={() => handlePageChange(currentPage - 1)} className="rounded-full border-neutral-200 text-neutral-500 hover:bg-neutral-900 hover:text-white hover:border-transparent h-10 px-5 text-sm">Trước</Button>
			{visiblePages.map((page, index) => {
				if (page === '...') return <span key={`ellipsis-${index}`} className="px-3 py-2 text-neutral-300">…</span>;
				return (
					<Button key={page} variant={page === currentPage ? "default" : "outline"} onClick={() => handlePageChange(Number(page))}
							  className={page === currentPage ? "bg-neutral-900 text-white hover:bg-neutral-800 rounded-full h-10 w-10 text-sm font-semibold" : "rounded-full border-neutral-200 text-neutral-500 hover:bg-neutral-100 h-10 w-10 text-sm"}>
						{page}
					</Button>
				);
			})}
			<Button variant="outline" disabled={currentPage >= totalPages} onClick={() => handlePageChange(currentPage + 1)} className="rounded-full border-neutral-200 text-neutral-500 hover:bg-neutral-900 hover:text-white hover:border-transparent h-10 px-5 text-sm">Sau</Button>
		</div>
	);
}