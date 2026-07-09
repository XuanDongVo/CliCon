"use client";
import { useState, useEffect } from "react";
import Container from "@/components/ui/container";
import { auctionService } from "@/services/auctionService";
import { AuctionCard } from "@/components/auction/auction-card";
import { Auction } from "@/types/auction";
import { Loader2, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { subscribeService } from "@/services/subscribeService";
import { toast } from "sonner";

export default function AuctionsPage() {
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [isSubscribing, setIsSubscribing] = useState(false);
  const PAGE_SIZE = 20;

  useEffect(() => {
    const loadAuctions = async () => {
      setIsLoading(true);
      try {
        const response = await auctionService.getAuctions(page, PAGE_SIZE);
        setAuctions(response.data?.content || []);
        setHasMore(!response.data?.last);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load auctions",
        );
        setAuctions([]);
      } finally {
        setIsLoading(false);
      }
    };
    loadAuctions();
  }, [page]);

  const handleSubscribe = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      toast.error("Vui lòng nhập địa chỉ email để đăng ký.");
      return;
    }
    setIsSubscribing(true);
    try {
      await subscribeService.dailySubscribe(trimmedEmail);
      toast.success(
        "Đăng ký thành công. Bạn sẽ nhận được cập nhật đấu giá hàng ngày qua email.",
      );
      setEmail("");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Không thể đăng ký lúc này.");
    } finally {
      setIsSubscribing(false);
    }
  };

  if (error)
    return (
      <Container className="py-12">
        <div className="text-center text-red-500">
          <h1 className="text-2xl font-bold">Lỗi</h1>
          <p className="mt-2">{error}</p>
        </div>
      </Container>
    );

  return (
    <Container className="py-10 space-y-8">
      <Card className="p-6 flex flex-col md:flex-row items-center justify-between gap-4 bg-gradient-to-r from-primary/5 via-[#faf8f5] to-white border-border rounded-2xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Bell size={18} className="text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Đừng bỏ lỡ các cuộc đấu giá
            </h2>
            <p className="text-xs text-muted-foreground">
              Nhận thông báo mới nhất về những cuộc đấu giá ngay hôm nay
            </p>
          </div>
        </div>
        <div className="flex w-full md:w-auto gap-2">
          <Input
            placeholder="Nhập email của bạn"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="min-w-[280px] rounded-xl border-border bg-white text-foreground placeholder:text-muted-foreground"
          />
          <Button
            onClick={handleSubscribe}
            disabled={isSubscribing}
            className="bg-primary text-white hover:bg-primary/90 rounded-xl"
          >
            {isSubscribing ? "Đang đăng ký..." : "Đăng ký"}
          </Button>
        </div>
      </Card>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">
            Danh sách đấu giá
          </h1>
          <p className="text-muted-foreground text-sm">
            Tham gia và khám phá đấu giá mô hình
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            asChild
            variant="outline"
            className="rounded-xl border-border text-muted-foreground hover:text-primary hover:border-primary/30 hover:bg-primary/5 text-xs"
          >
            <a href="/user/auction/payments">Thanh toán đấu giá</a>
          </Button>
          {["Sắp kết thúc", "Mới nhất"].map((f) => (
            <Button
              key={f}
              variant="outline"
              className="rounded-xl border-border text-muted-foreground hover:text-primary hover:border-primary/30 hover:bg-primary/5 text-xs"
            >
              {f}
            </Button>
          ))}
        </div>
      </div>

      {isLoading && page === 0 ? (
        <div className="flex items-center justify-center min-h-80">
          <Loader2 className="animate-spin h-8 w-8 text-primary" />
        </div>
      ) : auctions.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground text-lg">
            Hiện không có phiên đấu giá nào
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {auctions.map((auction) => (
              <div key={auction.id} className="relative group">
                <AuctionCard auction={auction} />
              </div>
            ))}
          </div>
          <div className="flex items-center justify-center gap-4 pt-4">
            <Button
              variant="outline"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="rounded-xl border-border"
            >
              Trước
            </Button>
            <span className="text-sm text-muted-foreground">
              Trang {page + 1}
            </span>
            <Button
              variant="outline"
              onClick={() => setPage((p) => p + 1)}
              disabled={!hasMore}
              className="rounded-xl border-border"
            >
              Sau
            </Button>
          </div>
        </>
      )}
    </Container>
  );
}
