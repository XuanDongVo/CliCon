import Link from "next/link";
import { CheckCircle2, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SuccessCartSync } from "./success-cart-sync";

type SuccessPageProps = {
  searchParams?: Promise<{ orderId?: string; paymentMethod?: string }>;
};

export default async function CheckoutSuccessPage({ searchParams }: SuccessPageProps) {
  const resolvedSearchParams = await searchParams;
  const orderId = resolvedSearchParams?.orderId;
  const paymentMethod = resolvedSearchParams?.paymentMethod;
  const isCodOrder = paymentMethod === "COD";

  return (
    <div className="min-h-[calc(100vh-5rem)] px-4 py-10 text-zinc-100 mt-[-5rem]">
      <div className="mx-auto flex min-h-[calc(100vh-6rem)] max-w-3xl items-center">
        <Card className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgba(24,24,27,0.92),rgba(12,12,14,0.96))] p-8 text-center shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-10">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(245,158,11,0.16),transparent_36%),radial-gradient(circle_at_bottom_right,rgba(16,185,129,0.14),transparent_28%)]" />
          <div className="relative mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-300/20">
            <CheckCircle2 size={32} strokeWidth={2.2} />
          </div>
          {/*<div className="relative mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-zinc-300">*/}
          {/*  <Package size={14} />*/}
          {/*  {isCodOrder ? "Đơn COD đã được ghi nhận" : "Đơn hàng đã được ghi nhận"}*/}
          {/*</div>*/}
          <h1 className="relative text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
            {isCodOrder ? "Đơn hàng của bạn đã được tạo" : "Cảm ơn bạn đã đặt hàng"}
          </h1>
          {/*{orderId && <p className="relative mt-3 text-sm text-zinc-400">Mã đơn hàng: {orderId}</p>}*/}
          <p className="relative mx-auto mt-4 max-w-xl text-sm leading-6 text-zinc-400 sm:text-base">
            {isCodOrder
              ? "Đơn hàng COD của bạn đã được ghi nhận. Đơn đang chờ cửa hàng xử lý."
              : "Chúng tôi đã giữ hàng thành công và đồng bộ lại giỏ hàng của bạn sau khi thanh toán hoàn tất."}
          </p>

          <div className="relative mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/user/products">
              <Button className="h-12 w-full bg-amber-500 px-6 font-semibold text-zinc-950 hover:bg-amber-400 sm:w-auto">
                Tiếp tục mua sắm
              </Button>
            </Link>
            <Link href="/user/cart">
              <Button
                variant="outline"
                className="h-12 w-full border-white/10 bg-white/5 px-6 text-zinc-100 hover:bg-white/10 hover:text-white sm:w-auto"
              >
                Quay lại giỏ hàng
              </Button>
            </Link>
          </div>
        </Card>
      </div>
      <SuccessCartSync />
    </div>
  );
}
