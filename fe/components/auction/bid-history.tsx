/**
 * BidHistory Component
 * Displays bid history with real-time updates
 */
'use client';
import { useEffect, useState } from 'react';
import { Bid, BidUpdateEvent } from '@/types/auction';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { auctionService } from '@/services/auctionService';

interface BidHistoryProps { auctionId: string; currentUserId?: string; onNewBid?: (event: BidUpdateEvent) => void; }

export function BidHistory({ auctionId, currentUserId, onNewBid }: BidHistoryProps) {
  const [bids, setBids] = useState<Bid[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newBidAnimation, setNewBidAnimation] = useState<string | null>(null);

  useEffect(() => {
    const loadBids = async () => {
      try { const data = await auctionService.getBidHistory(auctionId); setBids(Array.isArray(data.data) ? data.data : []); }
      catch (error) { console.error('Error loading bids:', error); } finally { setIsLoading(false); }
    };
    loadBids();
  }, [auctionId]);

  const handleNewBid = (event: BidUpdateEvent) => {
    const newBid: Bid = { id: event.bidId, userId: event.userId, username: event.username, amount: event.newPrice, createdAt: event.timestamp, isWinning: true };
    setBids((prev) => { const updated = prev.map((bid) => ({ ...bid, isWinning: false })); return [newBid, ...updated]; });
    setNewBidAnimation(event.bidId); setTimeout(() => setNewBidAnimation(null), 2000);
    onNewBid?.(event);
  };

  if (isLoading) return (<Card className="p-6 rounded-2xl border-border bg-white shadow-sm"><div className="text-center text-muted-foreground">Đang tải lịch sử đấu giá...</div></Card>);

  return (
    <Card className="p-6 rounded-2xl border-border bg-white shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <h3 className="text-lg font-bold text-foreground">Lịch sử đấu giá</h3>
        <Badge variant="outline" className="rounded-lg border-border text-muted-foreground text-xs">{bids.length} lượt</Badge>
      </div>
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {bids.length === 0 ? (
          <div className="text-center text-muted-foreground py-8 text-sm">Hiện chưa có ai tham gia! Bạn là người đầu tiên</div>
        ) : (
          bids.map((bid) => (
            <div key={bid.id} className={`flex items-center justify-between p-3 rounded-xl border-l-4 transition-all ${newBidAnimation === bid.id ? 'bg-emerald-50 border-l-emerald-500 shadow-md' : bid.isWinning ? 'bg-primary/5 border-l-primary' : 'bg-muted/30 border-l-border'}`}>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-foreground">{bid.username === currentUserId ? 'Bạn' : bid.username}</span>
                  {bid.isWinning && (<Badge className="bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold rounded-lg">Cao nhất</Badge>)}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">{new Date(bid.createdAt).toLocaleTimeString()}</div>
              </div>
              <div className="text-right"><div className="font-bold text-primary">{bid.amount.toLocaleString()}</div></div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
