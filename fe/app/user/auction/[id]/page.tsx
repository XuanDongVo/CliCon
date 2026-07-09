"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Container from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { AuctionDetail, BidUpdateEvent } from "@/types/auction";
import { auctionService } from "@/services/auctionService";
import { userService } from "@/services/userService";
import { useAuctionSocket } from "@/hooks/useAuctionSocket";
import { CountdownTimer } from "@/components/auction/countdown-timer";
import { PriceDisplay } from "@/components/auction/price-display";
import { BidForm } from "@/components/auction/bid-form";
import { BidHistory } from "@/components/auction/bid-history";
// removed icon imports per request
import { useToast } from "@/hooks/use-toast";

export default function AuctionDetailPage() {
  const params = useParams();
  const auctionId = params.id as string;

  const [auction, setAuction] = useState<AuctionDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const currentUserRef = useRef<string | null>(null);

  const [isHighestBidder, setIsHighestBidder] = useState(false);
  const [isOutbid, setIsOutbid] = useState(false);
  const activityFeedRef = useRef<HTMLDivElement>(null);

  const { toast } = useToast();

  const handleBidUpdate = (event: BidUpdateEvent) => {
    setAuction((prev) => {
      if (!prev) return prev;

      const isBuyNowTriggered =
        prev.maxPrice && event.newPrice >= prev.maxPrice;

      const updated = {
        ...prev,
        currentPrice: event.newPrice,
        winnerId: event.userId,
        winnerUsername: event.username,
        lastBidTime: event.timestamp,
      };

      const currentUser = currentUserRef.current;

      if (currentUser === event.userId) {
        setIsHighestBidder(true);
        setIsOutbid(false);

        if (isBuyNowTriggered) {
          toast({
            title: "You Won!",
            description: `Your bid of ${event.newPrice.toLocaleString()} won the auction!`,
          });
        } else {
          toast({
            title: "Bid Placed",
            description: `Your bid of ${event.newPrice.toLocaleString()} is now the highest!`,
          });
        }
      } else if (currentUser && currentUser !== event.userId) {
        setIsHighestBidder(false);
        setIsOutbid(true);

        const toastTitle = isBuyNowTriggered
          ? "Auction Ended"
          : "You have been outbid!";

        const toastDesc = isBuyNowTriggered
          ? `${event.username} won with ${event.newPrice.toLocaleString()}`
          : `${event.username} bid ${event.newPrice.toLocaleString()}`;

        toast({
          title: toastTitle,
          description: toastDesc,
        });

        if (!isBuyNowTriggered) {
          setTimeout(() => setIsOutbid(false), 3000);
        }
      }

      return updated;
    });
  };

  const { isConnected: isWsConnected } = useAuctionSocket({
    auctionId,
    onBidUpdate: handleBidUpdate,
    onError: (socketError) => console.error('WebSocket error:', socketError),
  });

  useEffect(() => {
    const loadCurrentUser = async () => {
      try {
        const response = await userService.getMe();
        const userId = response.success && response.data ? response.data.id : null;
        setCurrentUserId(userId);
        currentUserRef.current = userId;
      } catch {
        setCurrentUserId(null);
        currentUserRef.current = null;
      }
    };

    void loadCurrentUser();
  }, []);

  useEffect(() => {
    const loadAuction = async () => {
      try {
        const data = await auctionService.getAuctionDetail(auctionId);
        setAuction(data.data);

        const userId = currentUserRef.current;
        if (userId && data.data.winnerId === userId) {
          setIsHighestBidder(true);
          setIsOutbid(false);
        } else {
          setIsHighestBidder(false);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load auction');
      } finally {
        setIsLoading(false);
      }
    };

    loadAuction();
    const interval = setInterval(loadAuction, 5000);
    return () => clearInterval(interval);
  }, [auctionId]);

  useEffect(() => {
    if (activityFeedRef.current) {
      activityFeedRef.current.scrollTop = 0;
    }
  }, [auction?.currentPrice]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-dashed rounded-full" />
      </div>
    );
  }

  if (error || !auction) {
    return (
      <Container>
        <div className="py-12 text-center">
          <h1 className="text-2xl font-bold text-red-600">Auction Not Found</h1>
          <p className="text-gray-600 mt-2">{error}</p>
        </div>
      </Container>
    );
  }

  const isSoldOut =
    auction.maxPrice !== undefined && auction.currentPrice >= auction.maxPrice;
  const isAuctionClosed =
    auction.status === "ENDED" || auction.status === "CANCELLED" || isSoldOut;
  const isWinner = 
    // isHighestBidder ||
    Boolean(currentUserId && auction.winnerId && auction.winnerId === currentUserId);
  const shouldShowWinnerPayment = isAuctionClosed && isWinner;

  return (
    <Container className="py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT */}
        <div className="lg:col-span-2">
          <Card className="overflow-hidden rounded-2xl shadow-lg">
            <div className="relative h-96 bg-gray-100">
              {auction.productImage ? (
                <Image
                  src={auction.productImage}
                  alt={auction.productName}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  No Image
                </div>
              )}
            </div>

            <div className="p-6 space-y-6">
              <div>
                <h1 className="text-3xl font-bold">{auction.productName}</h1>
                {/* <p className="text-gray-500 text-sm">Auction #{auction.id}</p> */}
              </div>

              <PriceDisplay
                price={auction.currentPrice}
                startPrice={auction.startPrice}
                maxPrice={auction.maxPrice}
                isHighestBidder={isHighestBidder}
                isOutbid={isOutbid}
              />

              <CountdownTimer
                endTime={auction.endTime}
                isEnded={isAuctionClosed}
              />

              {shouldShowWinnerPayment && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-sm font-semibold text-amber-800">Bạn đã thắng phiên đấu giá này.</p>
                  <p className="mt-1 text-sm text-amber-700">Vui lòng thanh toán trong vòng 1 giờ để giữ đơn.</p>
                  <Link
                    href="/user/auction/payments"
                    className="mt-3 inline-flex rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
                  >
                    Đi đến thanh toán đấu giá
                  </Link>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* RIGHT */}
        <div className="space-y-6">
          <BidForm
            auctionId={auctionId}
            currentPrice={auction.currentPrice}
            maxPrice={auction.maxPrice}
            status={auction.status}
            isWebSocketConnected={isWsConnected}
            onBidPlaced={() => {
              setIsHighestBidder(true);
              setIsOutbid(false);
            }}
          />

          <div ref={activityFeedRef}>
            <BidHistory
              auctionId={auctionId}
              currentUserId={currentUserId || undefined}
              onNewBid={handleBidUpdate}
            />
          </div>
        </div>
      </div>
    </Container>
  );
}
