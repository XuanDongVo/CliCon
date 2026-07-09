'use client';
import {useEffect, useState} from 'react';

interface PriceDisplayProps {
	price: number;
	startPrice: number;
	maxPrice?: number;
	isHighestBidder?: boolean;
	isOutbid?: boolean;
}

export function PriceDisplay({price, startPrice, maxPrice, isHighestBidder, isOutbid}: PriceDisplayProps) {
	const [displayPrice, setDisplayPrice] = useState(price);
	const [animate, setAnimate] = useState(false);

	useEffect(() => {
		if (displayPrice !== price) {
			setAnimate(true);
			setDisplayPrice(price);
			setTimeout(() => setAnimate(false), 600);
		}
	}, [price, displayPrice]);

	const increase = ((price - startPrice) / startPrice) * 100;
	const isSold = maxPrice && price >= maxPrice;

	return (
		<div className="space-y-4">
			<div className={`transition-all duration-600 ${animate ? 'scale-110' : 'scale-100'}`}>
				<div className="text-sm text-muted-foreground mb-1">{isSold ? 'Auction Status' : 'Giá hiện tại'}</div>
				<div className={`text-5xl font-bold ${isSold ? 'text-amber-600' : 'text-primary'}`}>{isSold ? 'SOLD' : displayPrice.toLocaleString()}</div>
				{isSold && (<div className="text-sm text-amber-600 mt-2 font-semibold">Đã bán</div>)}
			</div>
			<div className="flex justify-between text-sm text-muted-foreground bg-muted/50 p-3 rounded-xl"><span>Giá khởi điểm</span><span className="font-semibold text-foreground">{startPrice.toLocaleString()}</span></div>
			{price > startPrice && !isSold && (
				<div className="flex items-center gap-2 bg-primary/5 p-3 rounded-xl border border-primary/10">
					<div className="text-sm text-muted-foreground">Tăng</div>
					<div className="text-lg font-bold text-primary">+{increase.toFixed(1)}%</div>
				</div>
			)}
			{maxPrice && (
				<div className={`flex justify-between text-sm p-3 rounded-xl border ${isSold ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-accent border-border text-muted-foreground'}`}>
					<span className="font-medium">Giá mua ngay</span>
					<span className={`font-bold ${isSold ? 'text-amber-700' : 'text-primary'}`}>{maxPrice.toLocaleString()}</span>
				</div>
			)}
			<div className="space-y-2">
				{!isSold && isHighestBidder && (<div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm p-3 rounded-xl font-medium">Bạn đang có bước giá cao nhất</div>)}
				{!isSold && isOutbid && (<div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-xl font-medium animate-pulse">Bạn đã bị vượt giá</div>)}
				{isSold && isHighestBidder && (<div className="bg-amber-50 border border-amber-300 text-amber-700 text-sm p-3 rounded-xl font-bold text-center">Bạn đã thắng buổi đấu giá!</div>)}
			</div>
		</div>
	);
}
