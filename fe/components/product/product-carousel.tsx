"use client";
import { useRef, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Product } from "@/types";
import HomeProductCard from "./home-product-card";

export default function ProductCarousel({ products, showNextPrev = true }: { products: Product[]; showNextPrev?: boolean; }) {
  const ref = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);
  const CARD_WIDTH = 220 + 20;

  const check = useCallback(() => {
    if (!ref.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = ref.current;
    setCanLeft(scrollLeft > 0); setCanRight(scrollLeft + clientWidth < scrollWidth - 5);
  }, []);

  useEffect(() => { check(); const el = ref.current; if (!el) return; el.addEventListener("scroll", check); window.addEventListener("resize", check); return () => { el.removeEventListener("scroll", check); window.removeEventListener("resize", check); }; }, [check]);

  const scroll = (dir: "left" | "right") => { if (!ref.current) return; ref.current.scrollBy({ left: dir === "left" ? -CARD_WIDTH * 4 : CARD_WIDTH * 4, behavior: "smooth" }); };

  if (!products.length) return null;

  return (
    <div className="relative group">
      <div ref={ref} className="flex gap-4 overflow-x-auto overflow-y-hidden scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden py-2 px-1">
        {products.map((p) => (<div key={p.id} className="snap-start shrink-0"><HomeProductCard product={p} /></div>))}
      </div>
      {showNextPrev && (
        <button onClick={() => scroll("left")} disabled={!canLeft}
          className={`absolute -left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full transition-all duration-200 flex items-center justify-center ${canLeft ? "bg-neutral-900 text-white shadow-xl hover:scale-110 cursor-pointer" : "bg-neutral-200 text-neutral-400 cursor-not-allowed opacity-0"}`}
          aria-label="Scroll left"><ChevronLeft size={18} strokeWidth={2.5} /></button>
      )}
      {showNextPrev && (
        <button onClick={() => scroll("right")} disabled={!canRight}
          className={`absolute -right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full transition-all duration-200 flex items-center justify-center ${canRight ? "bg-neutral-900 text-white shadow-xl hover:scale-110 cursor-pointer" : "bg-neutral-200 text-neutral-400 cursor-not-allowed opacity-0"}`}
          aria-label="Scroll right"><ChevronRight size={18} strokeWidth={2.5} /></button>
      )}
    </div>
  );
}
