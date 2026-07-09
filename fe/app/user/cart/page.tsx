"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CART_ITEMS_UPDATED_EVENT, cartService } from "@/services/cartService";
import { CartItem } from "@/types/order";
import { toast } from "sonner";

const CHECKOUT_SELECTION_KEY = "checkout:selected-product-ids";

export default function Cart() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { loadCart(); }, []);
  const loadCart = async () => {
    try { setLoading(true); setError(null); const response = await cartService.getCart(); if (response.success && response.data) { setCartItems(response.data); setSelectedProductIds(response.data.map((item) => item.productId)); } else { setError(response.message || "Lấy giỏ hàng thất bại"); } }
    catch (err) { setError(err instanceof Error ? err.message : "Lấy giỏ hàng thất bại"); toast.error("Không thể tải giỏ hàng"); } finally { setLoading(false); }
  };
  const handleRemoveItem = async (productId: string) => {
    try { setLoadingAction(`remove-${productId}`); const r = await cartService.removeItem(productId); if (r.success) { setCartItems(cartItems.filter((i) => i.productId !== productId)); setSelectedProductIds((c) => c.filter((id) => id !== productId)); window.dispatchEvent(new Event(CART_ITEMS_UPDATED_EVENT)); toast.success("Đã xóa sản phẩm"); } else throw new Error(r.message); } catch (err) { toast.error(err instanceof Error ? err.message : "Xóa thất bại"); } finally { setLoadingAction(null); }
  };
  const handleUpdateQuantity = async (productId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    try { setLoadingAction(`update-${productId}`); const r = await cartService.updateItemQuantity(productId, newQuantity); if (r.success) { setCartItems(cartItems.map((i) => i.productId === productId ? { ...i, quantity: newQuantity } : i)); window.dispatchEvent(new Event(CART_ITEMS_UPDATED_EVENT)); } else { toast.error(r.message || "Cập nhật thất bại"); if (r.code === "OUT_OF_STOCK") await loadCart(); } } catch (err) { toast.error("Cập nhật thất bại"); loadCart(); } finally { setLoadingAction(null); }
  };
  const handleClearCart = async () => {
    if (!confirm("Xóa toàn bộ giỏ hàng?")) return;
    try { setLoadingAction("clear"); const r = await cartService.clearCart(); if (r.success) { setCartItems([]); setSelectedProductIds([]); toast.success("Đã xóa toàn bộ"); window.dispatchEvent(new Event(CART_ITEMS_UPDATED_EVENT)); } } catch { toast.error("Xóa thất bại"); } finally { setLoadingAction(null); }
  };

  const selectedItems = useMemo(() => cartItems.filter((i) => selectedProductIds.includes(i.productId)), [cartItems, selectedProductIds]);
  const selectedSubtotal = selectedItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const selectedShipping = selectedItems.length > 0 ? 15 : 0;
  const selectedTax = Math.round(selectedSubtotal * 0.1 * 100) / 100;
  const selectedTotal = selectedSubtotal + selectedShipping + selectedTax;
  const allSelected = cartItems.length > 0 && selectedProductIds.length === cartItems.length;
  const someSelected = selectedProductIds.length > 0 && selectedProductIds.length < cartItems.length;
  const toggleSelectAll = () => { allSelected ? setSelectedProductIds([]) : setSelectedProductIds(cartItems.map((i) => i.productId)); };
  const toggleSelectedProduct = (pid: string) => { setSelectedProductIds((c) => c.includes(pid) ? c.filter((id) => id !== pid) : [...c, pid]); };
  const persistSelectionForCheckout = () => { if (typeof window !== "undefined") sessionStorage.setItem(CHECKOUT_SELECTION_KEY, JSON.stringify(selectedProductIds)); };

  if (loading) return (<div className="min-h-screen bg-neutral-50 flex items-center justify-center"><div className="text-center"><div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-neutral-900 border-t-transparent" /><p className="text-neutral-500">Đang tải giỏ hàng...</p></div></div>);
  if (error && cartItems.length === 0) return (<div className="min-h-screen bg-neutral-50 flex items-center justify-center"><div className="text-center"><p className="mb-4 text-rose-600">{error}</p><Button onClick={loadCart} className="bg-neutral-900 text-white">Thử lại</Button></div></div>);
  if (cartItems.length === 0) return (<div className="min-h-screen bg-neutral-50 flex items-center justify-center"><div className="text-center"><ShoppingBag size={56} className="mx-auto mb-4 text-neutral-200" strokeWidth={1} /><h2 className="text-2xl font-bold text-neutral-900 mb-2">Giỏ hàng trống</h2><p className="text-neutral-500 mb-6">Hãy thêm sản phẩm vào giỏ hàng.</p><Link href="/user/products"><Button className="bg-neutral-900 text-white rounded-full px-8 h-12">Tiếp tục mua sắm</Button></Link></div></div>);

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-[1400px] mx-auto px-6 py-10">
        {/* HEADER */}
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-neutral-400 font-medium mb-2">Giỏ hàng</p>
            <h1 className="text-4xl font-bold text-neutral-900 tracking-tight">Túi mua sắm</h1>
          </div>
          <Button variant="ghost" onClick={handleClearCart} disabled={loadingAction === "clear"} className="text-neutral-400 hover:text-rose-600">
            <Trash2 size={16} className="mr-2" />{loadingAction === "clear" ? "Đang xóa..." : "Xóa tất cả"}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* ITEMS — takes 8 cols */}
          <div className="lg:col-span-8 space-y-0">
            {/* Select all bar */}
            <div className="flex items-center justify-between py-4 border-b border-neutral-200 mb-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={allSelected} ref={(input) => { if (input) input.indeterminate = someSelected; }} onChange={toggleSelectAll} className="h-4 w-4 rounded border-neutral-300 accent-neutral-900" />
                <span className="text-sm font-medium text-neutral-700">Chọn tất cả</span>
              </label>
              <span className="text-sm text-neutral-400">{selectedProductIds.length} / {cartItems.length} đã chọn</span>
            </div>

            {/* ITEMS LIST — horizontal card layout */}
            {cartItems.map((item) => {
              const isSelected = selectedProductIds.includes(item.productId);
              return (
                <div key={item.productId} className={`flex gap-6 py-6 border-b border-neutral-100 transition-all ${isSelected ? 'bg-white -mx-4 px-4 rounded-2xl shadow-sm my-2' : ''}`}>
                  <input type="checkbox" checked={isSelected} onChange={() => toggleSelectedProduct(item.productId)} className="mt-6 h-4 w-4 rounded border-neutral-300 accent-neutral-900 shrink-0" />
                  <div className="w-28 h-28 bg-neutral-100 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center">
                    {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" /> : <span className="text-xs text-neutral-400 text-center px-2">{item.name}</span>}
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <Link href={`/user/products/${item.productId}`}><h3 className="font-semibold text-neutral-900 truncate hover:underline">{item.name}</h3></Link>
                      <p className="text-sm text-neutral-400 mt-1">{item.price.toLocaleString('vi-VN').replace(/,/g, '.')}đ / sản phẩm</p>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-0 border border-neutral-200 rounded-full overflow-hidden">
                        <button onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)} disabled={item.quantity <= 1 || !!loadingAction} className="w-10 h-10 flex items-center justify-center text-neutral-500 hover:bg-neutral-100 transition-colors disabled:opacity-30"><Minus size={14} /></button>
                        <span className="w-10 text-center text-sm font-semibold text-neutral-900">{item.quantity}</span>
                        <button onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)} disabled={!!loadingAction} className="w-10 h-10 flex items-center justify-center text-neutral-500 hover:bg-neutral-100 transition-colors disabled:opacity-30"><Plus size={14} /></button>
                      </div>
                      <p className="text-lg font-bold text-neutral-900">{(item.price * item.quantity).toLocaleString('vi-VN').replace(/,/g, '.')}đ</p>
                      <button onClick={() => handleRemoveItem(item.productId)} disabled={!!loadingAction} className="text-neutral-300 hover:text-rose-500 transition-colors"><X size={20} /></button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* SUMMARY — takes 4 cols, sticky */}
          <div className="lg:col-span-4">
            <div className="sticky top-36 bg-white rounded-3xl p-8 shadow-sm border border-neutral-100">
              <h2 className="text-xl font-bold text-neutral-900 mb-6">Tóm tắt đơn hàng</h2>
              <div className="space-y-4 pb-6 border-b border-neutral-100 text-sm">
                <div className="flex justify-between text-neutral-500"><span>Tạm tính ({selectedItems.length})</span><span className="text-neutral-900 font-medium">{selectedSubtotal.toLocaleString('vi-VN').replace(/,/g, '.')}đ</span></div>
                {selectedShipping > 0 && <div className="flex justify-between text-neutral-500"><span>Vận chuyển</span><span className="text-neutral-900 font-medium">{selectedShipping.toLocaleString('vi-VN').replace(/,/g, '.')}đ</span></div>}
                <div className="flex justify-between text-neutral-500"><span>Thuế (10%)</span><span className="text-neutral-900 font-medium">{selectedTax.toLocaleString('vi-VN').replace(/,/g, '.')}đ</span></div>
              </div>
              <div className="flex justify-between py-6 text-lg font-bold"><span className="text-neutral-900">Tổng cộng</span><span className="text-neutral-900">{selectedTotal.toLocaleString('vi-VN').replace(/,/g, '.')}đ</span></div>
              <Link href="/user/checkout"><Button onClick={persistSelectionForCheckout} disabled={selectedItems.length === 0} className="w-full bg-neutral-900 text-white hover:bg-neutral-800 h-14 rounded-full font-semibold text-base disabled:opacity-40 transition-all group">
                Thanh toán <ArrowRight size={16} className="ml-2 transition-transform group-hover:translate-x-1" />
              </Button></Link>
              <Link href="/user/products"><Button variant="ghost" className="w-full mt-3 text-neutral-500 hover:text-neutral-900 h-12 font-medium">Tiếp tục mua sắm</Button></Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
