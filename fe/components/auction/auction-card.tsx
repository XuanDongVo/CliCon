"use client";
import { useEffect, useState } from 'react';
import { Auction, AuctionStatus } from "@/types/auction";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Clock, Gavel, Eye, Timer } from "lucide-react";

interface AuctionCardProps { auction: Auction; }

const statusColors: Record<AuctionStatus, string> = {
  DRAFT: "bg-muted text-muted-foreground border-border",
  SCHEDULED: "bg-amber-50 text-amber-700 border-amber-200",
  OPEN: "bg-emerald-50 text-emerald-700 border-emerald-200",
  ENDED: "bg-red-50 text-red-600 border-red-200",
  CANCELLED: "bg-muted text-muted-foreground border-border",
};

export function AuctionCard({ auction }: AuctionCardProps) {
  const router = useRouter();
  const maxPrice = auction.maxPrice;
  const price = auction.currentPrice;
  const isScheduled = auction.status === "SCHEDULED";
  const isOpen = auction.status === "OPEN";
  const isEnded = auction.status === "ENDED";
  const handleNavigate = () => { router.push(`/user/auction/${auction.id}`); };

  const endTime = auction.endTime ? new Date(auction.endTime).getTime() : null;
  const startTime = auction.startTime ? new Date(auction.startTime).getTime() : null;

  const [timeLeft, setTimeLeft] = useState<number | null>(() => {
    // Render deterministic value on server: null (will be updated on client)
    return null;
  });

  const [timeToStart, setTimeToStart] = useState<number | null>(null);

  useEffect(() => {
    const update = () => {
      const now = Date.now();
      setTimeLeft(endTime ? endTime - now : null);
      setTimeToStart(startTime ? startTime - now : null);
    };
    update();
    const t = setInterval(update, 60 * 1000);
    return () => clearInterval(t);
  }, [endTime, startTime]);

  const isEndingSoon = isOpen && timeLeft !== null && timeLeft < 1000 * 60 * 60;

  const formatTime = (ms: number | null) => {
    if (!ms || ms <= 0) return "0m";
    const h = Math.floor(ms / (1000 * 60 * 60));
    const m = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    return `${h}h ${m}m`;
  };

  return (
    <Card className="overflow-hidden rounded-2xl border-border bg-white shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
      <div className="relative h-48 bg-[#faf8f5]">
        {auction.productImage ? (
          <Image src={auction.productImage} alt={auction.productName} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground/40 text-sm">Không có hình ảnh</div>
        )}
        <div className="absolute top-3 left-3"><Badge className={`${statusColors[auction.status]} border text-xs font-semibold rounded-lg`}>{auction.status}</Badge></div>
        {isEndingSoon && (<div className="absolute top-3 right-3 bg-red-500 text-white text-[10px] px-2.5 py-1 rounded-lg flex items-center gap-1 font-semibold"><Timer className="w-3 h-3" />Sắp kết thúc</div>)}
      </div>
      <div className="p-5 space-y-3">
        <h3 className="font-semibold text-foreground line-clamp-2 min-h-[40px] text-sm">{auction.productName}</h3>
        <div>
          <div className="text-[11px] text-muted-foreground uppercase tracking-wider">Giá cao nhất hiện tại</div>
          <div className={`text-xl font-bold ${maxPrice && price >= maxPrice ? "text-amber-600" : "text-primary"}`}>{price.toLocaleString()}</div>
          <div className="text-[11px] text-muted-foreground mt-1">Khởi điểm: {auction.startPrice.toLocaleString()}</div>
          {maxPrice && (<div className="text-[11px] text-amber-600 font-medium">Mua ngay: {maxPrice.toLocaleString()}</div>)}
        </div>
        <div className="flex justify-between text-[11px] text-muted-foreground border-t border-border/60 pt-3">
          <div className="flex items-center gap-1"><Clock className="w-3 h-3" />
            {isScheduled && formatTime(timeToStart)}
            {isOpen && (<span className={isEndingSoon ? "text-red-500 font-medium" : ""}>{formatTime(timeLeft)}</span>)}
            {isEnded && "Kết thúc"}
          </div>
          <div className="flex items-center gap-1"><Gavel className="w-3 h-3" />{auction.totalBids}</div>
        </div>
        <div className="flex gap-2 pt-1">
          <Button size="sm" variant="outline" className="flex-1 flex items-center justify-center gap-1 rounded-xl border-border text-muted-foreground hover:text-primary hover:border-primary/30 hover:bg-primary/5 text-xs"
            onClick={(e) => { e.stopPropagation(); }}><Eye className="w-3.5 h-3.5" />Xem</Button>
          {isOpen && (<Button size="sm" className="flex-1 bg-primary text-white hover:bg-primary/90 rounded-xl text-xs" onClick={(e) => { e.stopPropagation(); handleNavigate(); }}>Tham gia</Button>)}
          {isScheduled && (<Button size="sm" disabled className="flex-1 rounded-xl text-xs">Sắp diễn ra</Button>)}
          {isEnded && (<Button size="sm" disabled className="flex-1 rounded-xl text-xs">Đã kết thúc</Button>)}
        </div>
      </div>
    </Card>
  );
}
