import React, { useState } from 'react';

export default function ProductCard({ product, onAddToCart }) {
  const images = product.images && product.images.length > 0 
    ? product.images 
    : [product.image];
    
  const [selectedImgIndex, setSelectedImgIndex] = useState(0);
  const activeImage = images[selectedImgIndex] || product.image;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-4 shadow-xs hover:shadow-md transition flex flex-col justify-between group">
      <div>
        {/* Product Image Area */}
        <div className="relative w-full h-48 rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 mb-3.5">
          {activeImage ? (
            <img
              src={activeImage}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs font-bold text-slate-400">
              No Image
            </div>
          )}

          {/* Discount Badge */}
          {product.discount_percentage > 0 && (
            <span className="absolute top-2.5 left-2.5 bg-rose-600 text-white font-extrabold text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
              {product.discount_percentage}% OFF
            </span>
          )}

          {/* Multi-image indicator dots */}
          {images.length > 1 && (
            <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5 z-10">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedImgIndex(i);
                  }}
                  className={`w-2 h-2 rounded-full transition ${
                    selectedImgIndex === i ? 'bg-emerald-600 scale-125' : 'bg-slate-300/80 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Product Meta */}
        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
          {product.category}
        </span>
        <h3 className="font-bold text-slate-900 text-sm mt-1.5 tracking-tight line-clamp-1">
          {product.name}
        </h3>
        {product.description && (
          <p className="text-slate-500 text-xs mt-0.5 line-clamp-2 leading-relaxed font-normal">
            {product.description}
          </p>
        )}
      </div>

      {/* Price & Add to Cart Button */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
        <div>
          {product.discount_percentage > 0 && (
            <span className="text-xs text-slate-400 line-through block font-medium">
              ₹{product.original_price}
            </span>
          )}
          <span className="text-base font-black text-slate-900">₹{product.price}</span>
        </div>

        <button
          onClick={() => onAddToCart(product)}
          className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow-xs"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}