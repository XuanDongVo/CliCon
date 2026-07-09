"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, CheckCircle, Loader2, Zap } from "lucide-react";
import { AuctionStatus } from "@/types/auction";
import { auctionService } from "@/services/auctionService";

interface BidFormProps {
  auctionId: string;
  currentPrice: number;
  maxPrice?: number;
  status: AuctionStatus;
  onBidPlaced?: (bidAmount: number) => void;
  isWebSocketConnected?: boolean;
}

export function BidForm({
  auctionId,
  currentPrice,
  maxPrice,
  status,
  onBidPlaced,
  isWebSocketConnected = false,
}: BidFormProps) {
  const [bidAmount, setBidAmount] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const isAuctionActive = status === "OPEN";
  const minimumBid = currentPrice + 1000;
  const bidAmountNum = Number(bidAmount);
  const isValidNumber = !isNaN(bidAmountNum);
  const isBidAboveMaxPrice =
    maxPrice !== undefined && isValidNumber && bidAmountNum >= maxPrice;
  const quickBidAmounts = [
    currentPrice + 5000,
    currentPrice + 10000,
    currentPrice + 50000,
    currentPrice + 100000,
  ];
  const resetMessages = () => {
    setError(null);
    setSuccess(null);
  };

  const submitBid = async (amount: number) => {
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Vui lòng nhập số tiền hợp lệ");
      return;
    }
    if (amount < minimumBid) {
      setError(`Giá tối thiểu là ${minimumBid.toLocaleString()}`);
      return;
    }
    setIsLoading(true);
    try {
      await auctionService.placeBid(auctionId, { amount });
      const isInstantWin = maxPrice !== undefined && amount >= maxPrice;
      const message =
        isInstantWin
          ? `Bạn đã thắng đấu giá với ${amount.toLocaleString()}`
          : `Đã đặt giá: ${amount.toLocaleString()}`;
      setSuccess(message);
      setBidAmount("");
      onBidPlaced?.(amount);

      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đặt giá thất bại");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    if (!isValidNumber) {
      setError("Vui lòng nhập số tiền hợp lệ");
      return;
    }
    await submitBid(bidAmountNum);
  };
  const handleQuickBid = (amount: number) => {
    setBidAmount(String(amount));
    resetMessages();
  };
  const handleBuyNow = () => {
    if (maxPrice) {
      setBidAmount(String(maxPrice));
      resetMessages();
      void submitBid(maxPrice);
    }
  };

  if (!isAuctionActive) {
    return (
      <Card className="p-6 bg-muted/30 rounded-2xl border-border">
        <Alert className="flex items-center gap-2 bg-muted border-border rounded-xl">
          <AlertCircle className="h-4 w-4 text-muted-foreground" />
          <AlertDescription className="text-muted-foreground">
            Đấu giá không nhận lượt đặt giá
          </AlertDescription>
        </Alert>
      </Card>
    );
  }

  return (
    <Card className="p-6 space-y-5 rounded-2xl border-border bg-white shadow-sm">
      <div className="flex items-center gap-2 text-sm">
        <div
          className={`w-2 h-2 rounded-full ${isWebSocketConnected ? "bg-emerald-500" : "bg-amber-400 animate-pulse"}`}
        />
        <span className="text-muted-foreground">
          {isWebSocketConnected ? "Cập nhật trực tiếp" : "Đang kết nối..."}
        </span>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Alert className="flex items-center gap-2 bg-red-50 border-red-200 rounded-xl">
            <AlertCircle className="h-4 w-4 text-red-500" />
            <AlertDescription className="text-red-600">
              {error}
            </AlertDescription>
          </Alert>
        )}
        {isBidAboveMaxPrice && !error && (
          <Alert className="flex items-center gap-2 bg-amber-50 border-amber-200 rounded-xl">
            <Zap className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-amber-700 font-medium">
              Lượt đặt giá này sẽ thắng ngay lập tức!
            </AlertDescription>
          </Alert>
        )}
        {success && (
          <Alert className="flex items-center gap-2 bg-emerald-50 border-emerald-200 rounded-xl">
            <CheckCircle className="h-4 w-4 text-emerald-500" />
            <AlertDescription className="text-emerald-700">
              {success}
            </AlertDescription>
          </Alert>
        )}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            Giá của bạn
          </label>
          <Input
            type="number"
            placeholder={`Tối thiểu: ${minimumBid.toLocaleString()}`}
            value={bidAmount}
            onChange={(e) => {
              setBidAmount(e.target.value);
              resetMessages();
            }}
            min={minimumBid}
            step="1000"
            disabled={isLoading}
            className={`rounded-xl border-border bg-white text-foreground transition ${isBidAboveMaxPrice ? "border-amber-300 bg-amber-50" : ""}`}
          />
          <div className="text-xs text-muted-foreground">
            Tối thiểu: {minimumBid.toLocaleString()}
            {maxPrice && ` • Mua ngay: ${maxPrice.toLocaleString()}`}
          </div>
        </div>
        <Button
          type="submit"
          disabled={isLoading || !isWebSocketConnected}
          className={`w-full rounded-xl h-11 font-semibold ${isBidAboveMaxPrice ? "bg-amber-500 hover:bg-amber-600 text-white" : "bg-primary hover:bg-primary/90 text-white"}`}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Đang xử lý...
            </>
          ) : isBidAboveMaxPrice ? (
            "Thắng ngay"
          ) : (
            "Đặt bước giá"
          )}
        </Button>
        {maxPrice && (
          <Button
            type="button"
            variant="outline"
            onClick={handleBuyNow}
            disabled={isLoading}
            className="w-full border-amber-300 text-amber-600 hover:bg-amber-50 rounded-xl"
          >
            Mua ngay ({maxPrice.toLocaleString()})
          </Button>
        )}
        <div className="pt-4 border-t border-border space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {quickBidAmounts.map((qb) => {
              const isBuyNow = maxPrice && qb >= maxPrice;
              return (
                <Button
                  key={qb}
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handleQuickBid(qb)}
                  disabled={isLoading}
                  className={`flex items-center justify-center gap-1 rounded-xl text-xs ${isBuyNow ? "border-amber-300 bg-amber-50 text-amber-700 font-semibold" : "border-border text-muted-foreground hover:text-primary hover:border-primary/30"}`}
                >
                  <Zap className="w-3 h-3" />
                  {isBuyNow
                    ? "Mua ngay"
                    : `+${((qb - currentPrice) / 1000).toFixed(0)}k`}
                </Button>
              );
            })}
          </div>
        </div>
      </form>
    </Card>
  );
}
