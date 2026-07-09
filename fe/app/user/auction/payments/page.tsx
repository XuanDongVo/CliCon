"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Loader2, Timer, CircleAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  auctionOrderFilterOptions,
  auctionOrderStatusLabels,
  auctionPaymentStatusLabels,
  getAuctionOrderRemainingText,
  getAuctionPaymentStatusBadgeClass,
  getAuctionOrderStatusBadgeClass,
  type AuctionOrderFilterValue,
} from "@/lib/auction-order-status";
import { orderService } from "@/services/orderService";
import type { AuctionOrder } from "@/types/order";

const PAGE_SIZE = 20;

const formatVnd = (amount: number) =>
  `${amount.toLocaleString("vi-VN").replace(/,/g, ".")}đ`;

const formatDeadline = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("vi-VN");
};

export default function AuctionPaymentsPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<AuctionOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [last, setLast] = useState(true);
  const [tick, setTick] = useState(0);
  const [filter, setFilter] = useState<AuctionOrderFilterValue>("ALL");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await orderService.getMyAuctionOrders(page, PAGE_SIZE);
      if (!response.success || !response.data) {
        throw new Error(response.message || "Không thể tải đơn đấu giá");
      }

      setOrders(response.data.content);
      setLast(response.data.last);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Không thể tải đơn đấu giá";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchOrders();
  }, [page]);

  useEffect(() => {
    const timer = setInterval(() => setTick((prev) => prev + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) =>
      filter === "ALL" ? true : order.orderStatus === filter,
    );
  }, [orders, filter, tick]);

  const pendingOrders = useMemo(
    () => orders.filter((order) => order.orderStatus === "PENDING_PAYMENT"),
    [orders, tick],
  );

  const handlePay = async (orderId: string) => {
    router.push(`/user/checkout?auctionOrderId=${orderId}`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-6">
      <div className="rounded-2xl border border-neutral-200 bg-white p-6">
        <h1 className="text-2xl font-bold text-neutral-900">
          Thanh toán đấu giá của tôi
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          Khi bạn thắng đấu giá, hệ thống giữ đơn trong 1 giờ để bạn hoàn tất
          thanh toán.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {auctionOrderFilterOptions.map((option) => {
          const isActive = filter === option.value;
          return (
            <Button
              key={option.value}
              variant={isActive ? "default" : "outline"}
              onClick={() => setFilter(option.value)}
              className={isActive ? "bg-neutral-900 text-white" : ""}
            >
              {option.label}
            </Button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-neutral-700" />
        </div>
      ) : filteredOrders.length === 0 ? (
        <Card className="p-8 text-center text-neutral-600">
          Không có đơn đấu giá phù hợp bộ lọc hiện tại.
        </Card>
      ) : (
        <div className="space-y-4">
          {pendingOrders.length > 0 && (
            <Card className="border-amber-200 bg-amber-50 p-4 text-amber-900">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <CircleAlert className="h-4 w-4" />
                Bạn có {pendingOrders.length} đơn đang chờ thanh toán.
              </div>
            </Card>
          )}

          {filteredOrders.map((order) => (
            <Card key={order.id} className="p-5">
              <div className="grid gap-4 md:grid-cols-[96px_1fr_auto] md:items-center">
                <div className="relative h-24 w-24 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50">
                  {order.bidProductImage ? (
                    <Image
                      src={order.bidProductImage}
                      alt={order.bidProductName}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-neutral-400">
                      No image
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <p className="text-base font-semibold text-neutral-900">
                    {order.bidProductName}
                  </p>
                  <p className="text-sm text-neutral-500">
                    Mã phiên: {order.auctionId}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <span className="font-semibold text-neutral-900">
                      Giá thắng: {formatVnd(order.winningAmount)}
                    </span>
                    <span
                      className={`inline-flex rounded-full border px-2 py-1 text-xs font-medium ${getAuctionOrderStatusBadgeClass(order.orderStatus)}`}
                    >
                      {auctionOrderStatusLabels[order.orderStatus]}
                    </span>
                    {/* <span className={`inline-flex rounded-full border px-2 py-1 text-xs font-medium ${getAuctionPaymentStatusBadgeClass(order.paymentStatus)}`}>
                      {auctionPaymentStatusLabels[order.paymentStatus]}
                    </span> */}
                  </div>
                  {order.orderStatus === "PENDING_PAYMENT" && (
                    <div className="flex items-center gap-2 text-sm text-amber-700">
                      <Timer className="h-4 w-4" />
                      Hạn thanh toán: {formatDeadline(
                        order.paymentDeadlineAt,
                      )}{" "}
                      ({getAuctionOrderRemainingText(order.paymentDeadlineAt)})
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 md:items-end">
                  {order.canPay ? (
                    <Button
                      onClick={() => void handlePay(order.id)}
                      className="bg-neutral-900 text-white hover:bg-neutral-800"
                    >
                      Thanh toán
                    </Button>
                  ) : (
                    <Button variant="outline" disabled>
                      Không thể thanh toán
                    </Button>
                  )}

                  <Link href={`/user/auction/${order.auctionId}`}>
                    <Button variant="ghost">Xem phiên đấu giá</Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}

          <div className="flex items-center justify-center gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setPage((prev) => Math.max(prev - 1, 0))}
              disabled={page === 0}
            >
              Trước
            </Button>
            <span className="text-sm text-neutral-500">Trang {page + 1}</span>
            <Button
              variant="outline"
              onClick={() => setPage((prev) => prev + 1)}
              disabled={last}
            >
              Sau
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
