"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, useCallback } from "react";
import { ShoppingCart, Star } from "lucide-react";
import { Props } from "@/types/product";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { WishlistHeartButton } from "@/components/product/wishlist-heart-button";

const formatVND = (price: number) => price.toLocaleString('vi-VN').replace(/,/g, '.') + 'đ';

export default function HomeProductCard({ product }: Props) {
  const images = product.images && product.images.length > 0 ? product.images : ["https://via.placeholder.com/520x360?text=Product"];
  const [index, setIndex] = useState(0);
  const [secondImageLoaded, setSecondImageLoaded] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const hasMultipleImages = images.length > 1;

  useEffect(() => {
    if (!hasMultipleImages) return;
    const observer = new IntersectionObserver((entries) => { entries.forEach((entry) => { if (entry.isIntersecting) { const img = new window.Image(); img.onload = () => setSecondImageLoaded(true); img.src = images[1]; observer.unobserve(entry.target); } }); }, { rootMargin: "100px" });
    if (cardRef.current) observer.observe(cardRef.current);
    return () => { if (cardRef.current) observer.unobserve(cardRef.current); };
  }, [hasMultipleImages, images]);

  const handleMouseEnter = useCallback(() => { if (hasMultipleImages && secondImageLoaded) setIndex(1); }, [hasMultipleImages, secondImageLoaded]);
  const handleMouseLeave = useCallback(() => { setIndex(0); }, []);

  return (
    <Card ref={cardRef} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}
      className="group relative w-[220px] shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-none transition-all duration-300 hover:-translate-y-1 hover:shadow-xl py-0 pb-4">
      <div className="relative h-[200px] w-[220px] overflow-hidden bg-neutral-50">
        <Link href={`/user/products/${product.id}`}>
          <Image src={images[0]} alt={product.name} fill sizes="220px" priority={false}
            className={`h-full w-full object-contain p-4 transition-all duration-500 group-hover:scale-110 ${index === 0 ? "opacity-100" : "opacity-0"}`}
            onError={(e) => { (e.target as HTMLImageElement).src = "https://via.placeholder.com/520x360?text=Product"; }} />
          {hasMultipleImages && secondImageLoaded && (
            <Image src={images[1]} alt={`${product.name} - angle 2`} fill sizes="220px" priority={false}
              className={`absolute inset-0 h-full w-full object-contain p-4 transition-all duration-500 group-hover:scale-110 ${index === 1 ? "opacity-100" : "opacity-0"}`}
              onError={(e) => { (e.target as HTMLImageElement).src = "https://via.placeholder.com/520x360?text=Product"; }} />
          )}
        </Link>
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-all z-10">
          <WishlistHeartButton
            productId={product.id}
            initialWishlisted={Boolean(product.wishlist)}
            className="h-8 w-8 p-0 shadow-sm"
            size={14}
          />
        </div>
      </div>
      <div className="space-y-2 p-3">
        <Link href={`/user/products/${product.id}`}><p className="line-clamp-2 h-[36px] text-xs text-neutral-700 font-medium leading-[18px]">{product.name}</p></Link>
        <div className="flex items-center gap-1"><span className="text-sm font-bold text-neutral-900">{formatVND(product.price)}</span></div>
        <div className="flex items-center justify-between text-[11px] text-neutral-400">
          <div className="flex items-center gap-1"><Star size={11} className="fill-amber-400 text-amber-400" /><span>{product.rating || 4.5}</span></div>
          <span>Đã bán {product.totalSold || 0}</span>
        </div>
      </div>
      <div className="px-3">
        <Link href={`/user/products/${product.id}`}>
          <Button size="sm" className="w-full bg-neutral-900 text-white transition-all duration-200 hover:bg-neutral-800 active:scale-95 rounded-full h-9 text-xs font-medium">
            <ShoppingCart size={13} className="mr-1.5" />Xem ngay
          </Button>
        </Link>
      </div>
    </Card>
  );
}
