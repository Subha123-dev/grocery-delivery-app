import React, { useState } from 'react';
import { Plus, ChevronLeft, ChevronRight, ImageOff } from 'lucide-react';

export default function ProductCard({ product, onAddToCart }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageError, setImageError] = useState(false);
  const images = product.images && product.images.length > 0 ? product.images : [product.image];

  const handlePrevImage = (e) => {
    e.stopPropagation();
    setImageError(false);
    setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = (e) => {
    e.stopPropagation();
    setImageError(false);
    setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col group">
      {/* 3-4 Multi-Image Gallery */}
      <div className="relative w-full h-44 bg-slate-100 overflow-hidden flex items-center justify-center">
        {!imageError ? (
          <img
            src={images[currentImageIndex]}
            alt={product.name}
            onError={() => setImageError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-400 gap-1">
            <ImageOff className="w-8 h-8" />
            <span className="text-xs">No image preview</span>
          </div>
        )}

        {images.length > 1 && (
          <>
            <button
              onClick={handlePrevImage}
              className="absolute left-1.5 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white rounded-full p-1 transition-opacity opacity-75 hover:opacity-100 cursor-pointer"
              title="Previous photo"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextImage}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white rounded-full p-1 transition-opacity opacity-75 hover:opacity-100 cursor-pointer"
              title="Next photo"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Thumbnail Selector */}
        {images.length > 1 && (
          <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5 px-2">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  setImageError(false);
                  setCurrentImageIndex(idx);
                }}
                className={`w-6 h-6 rounded-md overflow-hidden border-2 transition-all cursor-pointer ${
                  currentImageIndex === idx
                    ? 'border-emerald-500 scale-110 shadow-sm'
                    : 'border-white/80 opacity-70 hover:opacity-100'
                }`}
              >
                <img src={img} alt="thumb" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Item info */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-[11px] uppercase font-bold tracking-wider text-emerald-600">
            {product.category}
          </span>
          <h3 className="font-semibold text-slate-800 mt-1 text-sm line-clamp-1">{product.name}</h3>
          <p className="text-xs text-slate-400">{product.unit}</p>
        </div>

        <div className="flex items-center justify-between mt-4">
          <span className="text-lg font-bold text-slate-900">₹{product.price}</span>
          <button
            onClick={() => onAddToCart(product)}
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors text-xs cursor-pointer shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>
      </div>
    </div>
  );
}