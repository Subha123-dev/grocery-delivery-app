import React, { useState, useEffect } from 'react';

// Play a pleasant, modern success chime using the Web Audio API
const playOrderSuccessSound = () => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    const notes = [
      { freq: 523.25, time: 0, duration: 0.12 },    // C5
      { freq: 659.25, time: 0.1, duration: 0.12 },  // E5
      { freq: 783.99, time: 0.2, duration: 0.15 },  // G5
      { freq: 1046.50, time: 0.32, duration: 0.35 } // C6 (final chime)
    ];

    notes.forEach((note) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, ctx.currentTime + note.time);

      gain.gain.setValueAtTime(0.2, ctx.currentTime + note.time);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + note.time + note.duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + note.time);
      osc.stop(ctx.currentTime + note.time + note.duration);
    });
  } catch (err) {
    console.error('Audio playback error:', err);
  }
};

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  updateQuantity,
  removeFromCart,
  orderPlaced,
  onCheckout,
  currentUser,
  userProfile,
  onOpenAuth,
}) {
  const [step, setStep] = useState('cart');

  const [addressData, setAddressData] = useState({
    name: '',
    phone: '',
    street: '',
    city: 'Barrackpore',
    pincode: '700120',
  });

  useEffect(() => {
    if (userProfile) {
      setAddressData({
        name: userProfile.full_name || '',
        phone: userProfile.phone || '',
        street: userProfile.address || '',
        city: userProfile.city || 'Barrackpore',
        pincode: userProfile.pincode || '700120',
      });
    }
  }, [userProfile]);

  useEffect(() => {
    if (!isOpen || orderPlaced) {
      setStep('cart');
    }
  }, [isOpen, orderPlaced]);

  if (!isOpen) return null;

  const totalAmount = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setAddressData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProceedToPayment = (e) => {
    e.preventDefault();
    if (!addressData.name.trim() || !addressData.phone.trim() || !addressData.street.trim()) {
      alert('Please fill in your Name, Phone Number, and Complete Address.');
      return;
    }
    setStep('payment');
  };

  const handleConfirmOrder = () => {
    // 1. Play pleasant confirmation chime instantly
    playOrderSuccessSound();

    // 2. Submit order to database
    onCheckout({
      address: addressData,
      paymentMethod: 'Cash On Delivery',
      paymentId: 'COD-' + Date.now().toString().slice(-6),
      total: totalAmount,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-xs">
      <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col justify-between">
        
        {/* Top Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-800">
              {step === 'cart' && `Shopping Cart (${cart.length})`}
              {step === 'address' && 'Delivery Address'}
              {step === 'payment' && 'Payment & Confirmation'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs transition"
          >
            ✕
          </button>
        </div>

        {/* Dynamic Body */}
        <div className="p-5 overflow-y-auto flex-1 text-xs">
          {orderPlaced ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-12">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-2xl font-bold shadow-xs">
                ✓
              </div>
              <h3 className="text-lg font-black text-slate-900">Order Placed Successfully!</h3>
              <p className="text-slate-500 max-w-xs leading-relaxed">
                Thank you for ordering with Home Made Bazaar. We are packing your fresh essentials.
              </p>
              <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                Payment: Cash on Delivery
              </span>
            </div>
          ) : cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 space-y-2">
              <p className="text-sm font-bold text-slate-700">Your Cart is Empty</p>
              <p className="text-xs">Add items from the store to begin checkout.</p>
            </div>
          ) : (
            <>
              {/* STEP 1: CART REVIEW */}
              {step === 'cart' && (
                <div className="space-y-3">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-between gap-3"
                    >
                      <div className="w-12 h-12 bg-white rounded-xl overflow-hidden border border-slate-200 flex-shrink-0">
                        <img
                          src={item.images?.[0] || item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-slate-900 truncate">{item.name}</h4>
                        <p className="text-slate-500 font-semibold">₹{item.price}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-100"
                        >
                          -
                        </button>
                        <span className="font-bold text-slate-900 w-4 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-100"
                        >
                          +
                        </button>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-rose-500 hover:text-rose-700 ml-1 text-sm font-bold"
                          title="Remove item"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* STEP 2: ADDRESS FORM */}
              {step === 'address' && (
                <form id="address-form" onSubmit={handleProceedToPayment} className="space-y-3.5">
                  {!currentUser && (
                    <div className="bg-amber-50 border border-amber-200 p-3 rounded-2xl text-[11px] text-amber-900 flex justify-between items-center">
                      <span>Have an account? Sign in for fast auto-fill.</span>
                      <button
                        type="button"
                        onClick={onOpenAuth}
                        className="font-bold underline text-amber-950 ml-2"
                      >
                        Sign In
                      </button>
                    </div>
                  )}

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={addressData.name}
                      onChange={handleAddressChange}
                      placeholder="e.g. Subhajit Sar"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Phone Number *</label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={addressData.phone}
                      onChange={handleAddressChange}
                      placeholder="e.g. +91 9876543210"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Street Address / House No. *</label>
                    <textarea
                      name="street"
                      required
                      rows="2"
                      value={addressData.street}
                      onChange={handleAddressChange}
                      placeholder="e.g. Holding No. 42, Main Road, Near Kali Temple"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">City / Town *</label>
                      <input
                        type="text"
                        name="city"
                        required
                        value={addressData.city}
                        onChange={handleAddressChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Pincode *</label>
                      <input
                        type="text"
                        name="pincode"
                        required
                        value={addressData.pincode}
                        onChange={handleAddressChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
                      />
                    </div>
                  </div>
                </form>
              )}

              {/* STEP 3: PAYMENT CONFIRMATION */}
              {step === 'payment' && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Delivering To:</p>
                    <p className="font-bold text-slate-900">{addressData.name} ({addressData.phone})</p>
                    <p className="text-slate-500 text-[11px]">{addressData.street}, {addressData.city} - {addressData.pincode}</p>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-800 mb-2">Payment Method</label>
                    <div className="bg-emerald-50 border-2 border-emerald-600 p-4 rounded-2xl flex items-center justify-between shadow-xs">
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 rounded-full border-4 border-emerald-700 bg-white"></div>
                        <div>
                          <p className="font-black text-slate-900 text-xs">Cash on Delivery (COD)</p>
                          <p className="text-[11px] text-emerald-800 font-medium">Pay cash or UPI directly upon doorstep delivery</p>
                        </div>
                      </div>
                      <span className="text-xs font-black text-emerald-800">FREE</span>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-[11px] text-slate-500 space-y-1">
                    <div className="flex justify-between">
                      <span>Items Subtotal:</span>
                      <span className="font-semibold text-slate-800">₹{totalAmount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery Charges:</span>
                      <span className="font-semibold text-emerald-700">FREE</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Action Controls */}
        {!orderPlaced && cart.length > 0 && (
          <div className="p-5 border-t border-slate-100 bg-slate-50/50 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-semibold">Total Payable Amount:</span>
              <span className="text-lg font-black text-slate-900">₹{totalAmount}</span>
            </div>

            {step === 'cart' && (
              <button
                onClick={() => setStep('address')}
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-2xl text-xs uppercase tracking-wider transition shadow-sm cursor-pointer"
              >
                Go to Order Details →
              </button>
            )}

            {step === 'address' && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="w-1/3 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-2xl text-xs transition"
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  form="address-form"
                  className="w-2/3 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-2xl text-xs uppercase tracking-wider transition shadow-sm cursor-pointer"
                >
                  Go to Payment →
                </button>
              </div>
            )}

            {step === 'payment' && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('address')}
                  className="w-1/3 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-2xl text-xs transition"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={handleConfirmOrder}
                  className="w-2/3 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-2xl text-xs uppercase tracking-wider transition shadow-sm cursor-pointer"
                >
                  Confirm Order ✓
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}