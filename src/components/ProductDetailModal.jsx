import React, { useState } from 'react';

export default function ProductDetailModal({ product, isOpen, onClose, onAddToCart }) {
  if (!isOpen || !product) return null;

  const images = product.images && product.images.length > 0 
    ? product.images 
    : [product.image].filter(Boolean);

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const handleAdd = () => {
    onAddToCart(product);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
            {product.category}
          </span>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column: Image Gallery */}
          <div className="space-y-3">
            <div className="w-full aspect-square rounded-2xl bg-slate-50 border border-slate-200 overflow-hidden flex items-center justify-center">
              {images.length > 0 ? (
                <img
                  src={images[activeImageIndex] || images[0]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs text-slate-400 font-bold">No Image Available</span>
              )}
            </div>

            {/* Thumbnail Carousel */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-14 h-14 rounded-xl border-2 overflow-hidden flex-shrink-0 transition cursor-pointer ${
                      activeImageIndex === idx
                        ? 'border-emerald-600 ring-2 ring-emerald-100'
                        : 'border-slate-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Product Info & Pricing */}
          <div className="flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <h2 className="text-lg font-black text-slate-900 leading-snug">
                {product.name}
              </h2>

              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl font-black text-emerald-800">
                  ₹{product.price}
                </span>
                {product.discount_percentage > 0 && (
                  <>
                    <span className="text-xs text-slate-400 line-through">
                      ₹{product.original_price}
                    </span>
                    <span className="text-[10px] font-extrabold bg-rose-50 text-rose-600 border border-rose-200 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {product.discount_percentage}% OFF
                    </span>
                  </>
                )}
              </div>

              <div className="border-t border-slate-100 pt-3">
                <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                  Product Description
                </p>
                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                  {product.description || 'Fresh and authentic essentials directly procured and packaged for everyday household needs.'}
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200/70 p-3 rounded-2xl space-y-1 text-[11px] text-slate-500">
                <p>✓ 100% Genuine & Quality Assured</p>
                <p>✓ Cash on Delivery Available</p>
                <p>✓ Fast doorstep delivery across local area</p>
              </div>
            </div>

            <button
              onClick={handleAdd}
              className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-2xl text-xs uppercase tracking-wider transition shadow-sm cursor-pointer"
            >
              Add to Shopping Cart 🛒
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}