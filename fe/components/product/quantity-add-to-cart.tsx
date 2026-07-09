'use client';
import { ChangeEvent, useState } from 'react';
import { AxiosError } from 'axios';
import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CART_ITEMS_UPDATED_EVENT, cartService } from '@/services/cartService';
import { toast } from 'sonner';

type QuantityAddToCartProps = { productId: string; stock: number; };
const MIN_QUANTITY = 1;
function normalizeQuantity(value: number) { if (!Number.isFinite(value)) return MIN_QUANTITY; return Math.max(MIN_QUANTITY, Math.floor(value)); }

export default function QuantityAddToCart({ productId, stock }: QuantityAddToCartProps) {
  const availableStock = Math.max(0, Math.floor(stock));
  const isOutOfStock = availableStock === 0;
  const [quantity, setQuantity] = useState<number>(isOutOfStock ? 0 : MIN_QUANTITY);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateQuantity = (nextValue: number) => { if (isOutOfStock) { setQuantity(0); return; } setQuantity(normalizeQuantity(nextValue)); };
  const handleQuantityInputChange = (event: ChangeEvent<HTMLInputElement>) => { const raw = event.target.value; if (raw === '') { setQuantity(MIN_QUANTITY); return; } updateQuantity(Number(raw)); };
  const handleQuantityInputBlur = () => { updateQuantity(quantity); };

  const handleAddToCart = async () => {
    if (isOutOfStock) { toast.error('Sản phẩm hiện đang hết hàng.'); return; }
    const nq = normalizeQuantity(quantity);
    if (nq <= 0) { toast.error('Số lượng không hợp lệ.'); return; }
    setIsSubmitting(true);
    try { await cartService.addItem(productId, nq); window.dispatchEvent(new Event(CART_ITEMS_UPDATED_EVENT)); toast.success('Đã thêm sản phẩm vào giỏ hàng.'); }
    catch (error) { const apiError = error as AxiosError<{ message?: string }>; toast.error(apiError.response?.data?.message || 'Thêm vào giỏ hàng thất bại.'); }
    finally { setIsSubmitting(false); }
  };

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm text-neutral-400 mb-3">Còn lại: <span className="text-neutral-900 font-semibold">{availableStock}</span></p>
        <div className="flex items-center border border-neutral-200 rounded-full w-fit overflow-hidden">
          <button type="button" className="h-12 w-12 flex items-center justify-center text-xl font-medium text-neutral-500 hover:bg-neutral-50 transition-colors disabled:opacity-30"
            onClick={() => updateQuantity(quantity - 1)} disabled={isOutOfStock || isSubmitting || quantity <= MIN_QUANTITY}>−</button>
          <input type="number" inputMode="numeric" min={MIN_QUANTITY} value={quantity} onChange={handleQuantityInputChange} onBlur={handleQuantityInputBlur}
            disabled={isOutOfStock || isSubmitting} className="w-12 text-center font-semibold border-none focus:ring-0 disabled:bg-transparent text-neutral-900 bg-transparent" />
          <button type="button" className="h-12 w-12 flex items-center justify-center text-xl font-medium text-neutral-500 hover:bg-neutral-50 transition-colors disabled:opacity-30"
            onClick={() => updateQuantity(quantity + 1)} disabled={isOutOfStock || isSubmitting}>+</button>
        </div>
      </div>
      <Button type="button" className="w-full bg-neutral-900 hover:bg-neutral-800 h-14 text-base gap-2 rounded-full text-white font-semibold transition-all" onClick={handleAddToCart} disabled={isOutOfStock || isSubmitting}>
        <ShoppingCart size={18} />{isSubmitting ? 'Đang thêm...' : 'Thêm vào giỏ hàng'}
      </Button>
    </div>
  );
}
