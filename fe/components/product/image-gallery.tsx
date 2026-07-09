'use client';
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props { images: string[]; productName: string; }

export default function ProductImageGallery({ images, productName }: Props) {
	const [selectedImageIndex, setSelectedImageIndex] = useState(0);
	const [startIndex, setStartIndex] = useState(0);
	const visibleCount = 4;

	if (!images || images.length === 0) {
		return (<div className="bg-neutral-100 aspect-square rounded-2xl flex items-center justify-center"><span className="text-neutral-400">Không có hình ảnh</span></div>);
	}

	const handleNext = () => { if (startIndex + visibleCount < images.length) setStartIndex(startIndex + 1); };
	const handlePrev = () => { if (startIndex > 0) setStartIndex(startIndex - 1); };

	return (
		<div className="w-full flex gap-4">
			{/* VERTICAL THUMBNAILS — on left side */}
			<div className="hidden md:flex flex-col gap-2 relative">
				{images.length > visibleCount && startIndex > 0 && (
					<button onClick={handlePrev} className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 bg-white p-1 rounded-full shadow-md border border-neutral-200 hover:bg-neutral-50"><ChevronLeft size={14} className="rotate-90" /></button>
				)}
				{images.slice(startIndex, startIndex + visibleCount).map((img, i) => {
					const actualIndex = startIndex + i;
					return (
						<div key={actualIndex} onClick={() => setSelectedImageIndex(actualIndex)}
							className={`w-20 h-20 rounded-xl cursor-pointer border-2 overflow-hidden transition-all ${actualIndex === selectedImageIndex ? 'border-neutral-900 shadow-md' : 'border-neutral-200 hover:border-neutral-400'}`}>
							<img src={img} alt={`thumb-${actualIndex}`} className="w-full h-full object-cover" />
						</div>
					);
				})}
				{images.length < visibleCount && Array.from({ length: visibleCount - images.length }).map((_, i) => (<div key={`empty-${i}`} className="w-20 h-20" />))}
				{images.length > visibleCount && startIndex + visibleCount < images.length && (
					<button onClick={handleNext} className="absolute -bottom-3 left-1/2 -translate-x-1/2 z-10 bg-white p-1 rounded-full shadow-md border border-neutral-200 hover:bg-neutral-50"><ChevronRight size={14} className="rotate-90" /></button>
				)}
			</div>
			{/* MAIN IMAGE */}
			<div className="flex-1 bg-neutral-100 aspect-square rounded-2xl flex items-center justify-center overflow-hidden">
				<img src={images[selectedImageIndex]} alt={productName} className="w-full h-full object-contain p-8 hover:scale-110 transition-transform duration-500" />
			</div>
		</div>
	);
}