"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  auctionOrderFilterOptions,
  auctionOrderStatusLabels,
  auctionPaymentStatusLabels,
  getAuctionOrderRemainingMinutes,
  getAuctionOrderRemainingText,
  getAuctionOrderStatusBadgeClass,
  type AuctionOrderFilterValue,
} from "@/lib/auction-order-status";
import { orderService } from "@/services/orderService";
import type { AuctionOrder } from "@/types/order";

const PAGE_SIZE = 20;

const formatVnd = (amount: number) =>
  `${amount.toLocaleString("vi-VN").replace(/,/g, ".")}đ`;

const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("vi-VN");
};

export default function SellerAuctionOrdersPage() {
  const [orders, setOrders] = useState<AuctionOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [last, setLast] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<AuctionOrderFilterValue>("ALL");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick((prev) => prev + 1), 1000);

    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await orderService.getSellerAuctionOrders(page, PAGE_SIZE);

        if (!response.success || !response.data) {
          throw new Error(response.message || "Khong the tai danh sach don dau gia");
        }

        setOrders(response.data.content);
        setLast(response.data.last);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Khong the tai danh sach don dau gia");
      } finally {
        setLoading(false);
      }
    };

    void fetchOrders();
    return () => clearInterval(timer);
  }, [page]);

  const filteredOrders = orders
    .filter((order) => (filter === "ALL" ? true : order.orderStatus === filter))
    .sort((left, right) => getAuctionOrderRemainingMinutes(left.paymentDeadlineAt) - getAuctionOrderRemainingMinutes(right.paymentDeadlineAt));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Don dau gia cho thanh toan</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Theo doi cac phien da co nguoi thang va trang thai thanh toan.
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
      ) : error ? (
        <Card className="p-6 text-sm text-red-600">{error}</Card>
      ) : filteredOrders.length === 0 ? (
        <Card className="p-6 text-sm text-muted-foreground">Chua co don dau gia nao.</Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-border bg-muted/40">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold">San pham</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Nguoi thang</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Gia thang</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Han thanh toan</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Trang thai</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Hanh dong</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="border-b border-border last:border-0">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative h-14 w-14 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50">
                          {order.bidProductImage ? (
                            <Image src={order.bidProductImage} alt={order.bidProductName} fill className="object-cover" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-[10px] text-neutral-400">No image</div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{order.bidProductName}</p>
                          <p className="text-xs text-muted-foreground">Auction: {order.auctionId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">{order.winnerUsername}</td>
                    <td className="px-6 py-4 text-sm font-semibold">{formatVnd(order.winningAmount)}</td>
                    <td className="px-6 py-4 text-sm">
                      <div className="space-y-1">
                        <div>{formatDate(order.paymentDeadlineAt)}</div>
                        {getAuctionOrderRemainingMinutes(order.paymentDeadlineAt) <= 10 && getAuctionOrderRemainingMinutes(order.paymentDeadlineAt) > 0 ? (
                          <div className="inline-flex rounded-full border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-medium text-rose-700">
                            Sắp hết hạn: {getAuctionOrderRemainingText(order.paymentDeadlineAt)}
                          </div>
                        ) : (
                          <div className={`inline-flex rounded-full border px-2 py-1 text-xs font-medium ${getAuctionOrderStatusBadgeClass(order.orderStatus)}`}>
                            Còn {getAuctionOrderRemainingText(order.paymentDeadlineAt)}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`inline-flex rounded-full border px-2 py-1 text-xs font-medium ${getAuctionOrderStatusBadgeClass(order.orderStatus)}`}>
                        {auctionOrderStatusLabels[order.orderStatus]} / {auctionPaymentStatusLabels[order.paymentStatus]}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Link href={`/user/auction/${order.auctionId}`}>
                        <Button variant="outline" size="sm">Xem phien</Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-center gap-3 py-4">
            <Button variant="outline" onClick={() => setPage((prev) => Math.max(prev - 1, 0))} disabled={page === 0}>
              Truoc
            </Button>
            <span className="text-sm text-muted-foreground">Trang {page + 1}</span>
            <Button variant="outline" onClick={() => setPage((prev) => prev + 1)} disabled={last}>
              Sau
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
