import React from 'react';

export default function Header({
  searchQuery,
  setSearchQuery,
  cartItemCount,
  onOpenCart,
  currentUser,
  userProfile,
  onOpenAuth,
  onOpenProfile,
}) {
  const getInitials = (name) => {
    if (!name) return 'ME';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 py-3 shadow-xs">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-2 cursor-pointer">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
          <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 uppercase">
            Home Made <span className="text-emerald-700">Bazaar</span>
          </h1>
        </div>

        {/* Search Bar */}
        <div className="flex-1 max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search groceries and essentials..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
          />
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {currentUser ? (
            <button
              onClick={onOpenProfile}
              className="flex items-center gap-2.5 bg-slate-50 hover:bg-slate-100 p-1 pl-1 pr-3 rounded-full border border-slate-200 transition shadow-xs"
            >
              {userProfile?.avatar_url ? (
                <img
                  src={userProfile.avatar_url}
                  alt="Profile"
                  className="w-7 h-7 rounded-full object-cover border border-emerald-600"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-emerald-700 text-white font-bold text-[10px] flex items-center justify-center">
                  {getInitials(userProfile?.full_name)}
                </div>
              )}
              <span className="text-xs font-semibold text-slate-800 hidden md:inline">
                {userProfile?.full_name?.split(' ')[0] || 'Account'}
              </span>
            </button>
          ) : (
            <button
              onClick={onOpenAuth}
              className="text-xs sm:text-sm font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-4 py-2 rounded-xl transition border border-emerald-200"
            >
              Sign In
            </button>
          )}

          {/* Modern Cart Button with Pure SVG Icon */}
          <button
            onClick={onOpenCart}
            aria-label="Open Shopping Cart"
            className="relative flex items-center justify-center w-10 h-10 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl transition shadow-sm"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
              />
            </svg>

            {cartItemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-extrabold shadow-sm ring-2 ring-white">
                {cartItemCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}