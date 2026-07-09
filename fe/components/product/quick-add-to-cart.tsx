'use client';
import { useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { CART_ITEMS_UPDATED_EVENT, cartService } from '@/services/cartService';
import { AxiosError } from 'axios';

type QuickAddToCartProps = { productId: string; };

export default function QuickAddToCart({ productId }: QuickAddToCartProps) {
	const [isSubmitting, setIsSubmitting] = useState(false);
	const handleQuickAdd = async () => {
		setIsSubmitting(true);
		try { await cartService.addItem(productId, 1); window.dispatchEvent(new Event(CART_ITEMS_UPDATED_EVENT)); toast.success('Đã thêm sản phẩm vào giỏ hàng.'); }
		catch (error) { const apiError = error as AxiosError<{ message?: string }>; toast.error(apiError.response?.data?.message || 'Thêm vào giỏ hàng thất bại.'); }
		finally { setIsSubmitting(false); }
	};
	return (
		<Button size="sm" className="bg-neutral-900 text-white hover:bg-neutral-800 rounded-full text-xs h-8 px-4 font-medium gap-1.5" onClick={handleQuickAdd} disabled={isSubmitting}>
			<ShoppingCart size={13} />{isSubmitting ? '...' : 'Thêm'}
		</Button>
	);
}