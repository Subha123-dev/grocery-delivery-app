import React from 'react';
import { ShoppingCart, Search, Store } from 'lucide-react';

export default function Header({ searchQuery, setSearchQuery, cartItemCount, onOpenCart }) {
  return (
    <header className="sticky top-0 z-20 bg-emerald-600 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-2xl font-bold tracking-wide cursor-pointer">
          <Store className="w-8 h-8" />
          <span>FreshBasket</span>
        </div>

        <div className="relative flex-1 max-w-md hidden md:block">
          <input
            type="text"
            placeholder="Search groceries (e.g. Masoor, Mustard Oil, Chal)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full py-2 pl-10 pr-4 rounded-full text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-300 shadow-inner"
          />
          <Search className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" />
        </div>

        <button
          onClick={onOpenCart}
          className="relative flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 px-4 py-2 rounded-full transition-colors font-medium cursor-pointer"
        >
          <ShoppingCart className="w-5 h-5" />
          <span className="hidden sm:inline">Basket</span>
          {cartItemCount > 0 && (
            <span className="bg-amber-400 text-slate-900 font-bold text-xs rounded-full h-5 w-5 flex items-center justify-center">
              {cartItemCount}
            </span>
          )}
        </button>
      </div>

      <div className="px-4 pb-3 md:hidden">
        <div className="relative w-full">
          <input
            type="text"
            placeholder="Search groceries..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full py-2 pl-10 pr-4 rounded-full text-slate-800 bg-white focus:outline-none"
          />
          <Search className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" />
        </div>
      </div>
    </header>
  );
}