import React, { useState } from 'react';
import {
  ShoppingCart,
  X,
  Plus,
  Minus,
  Trash2,
  CheckCircle,
  Banknote,
  QrCode,
  CreditCard,
  MapPin,
  ArrowLeft,
  ShieldCheck,
  Clock
} from 'lucide-react';

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  updateQuantity,
  removeFromCart,
  orderPlaced,
  onCheckout
}) {
  const [checkoutStep, setCheckoutStep] = useState('cart'); // 'cart' | 'address' | 'payment'
  const [paymentMethod, setPaymentMethod] = useState('upi'); // default 'upi'

  const [address, setAddress] = useState({
    name: '',
    phone: '',
    street: '',
    city: '',
    pincode: ''
  });

  const [cardDetails, setCardDetails] = useState({ cardNumber: '', expiry: '', cvv: '' });
  const [transactionRef, setTransactionRef] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const deliveryFee = subtotal > 0 ? (subtotal > 499 ? 0 : 40) : 0;
  const total = subtotal + deliveryFee;

  // Dynamic UPI payment URL for QR Generation
  // Change your-upi-id@bank to your merchant/personal UPI ID (e.g., 9876543210@paytm or yourname@oksbi)
  const upiId = 'freshbasket@upi';
  const merchantName = 'FreshBasket Grocery';
  const upiPayUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(merchantName)}&am=${total}&cu=INR&tn=Grocery%20Order`;
  const qrCodeImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiPayUrl)}`;

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    if (!address.name || !address.phone || !address.street || !address.pincode) {
      alert('Please fill all delivery address details.');
      return;
    }
    setCheckoutStep('payment');
  };

  const handleFinalPlaceOrder = () => {
    if (paymentMethod === 'card' && (!cardDetails.cardNumber || !cardDetails.expiry || !cardDetails.cvv)) {
      alert('Please enter complete card details.');
      return;
    }

    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onCheckout({
        address,
        paymentMethod,
        transactionRef,
        total
      });
      setCheckoutStep('cart');
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-30 flex justify-end">
      {/* Backdrop overlay */}
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose}></div>

      {/* Drawer Panel */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-40">
        
        {/* Header */}
        <div className="p-4 border-b flex items-center justify-between bg-emerald-50">
          <div className="flex items-center gap-2">
            {checkoutStep !== 'cart' && !orderPlaced && (
              <button
                onClick={() => setCheckoutStep(checkoutStep === 'payment' ? 'address' : 'cart')}
                className="p-1 rounded-full hover:bg-emerald-100 text-slate-600 mr-1 cursor-pointer transition-colors"
                title="Go back"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <ShoppingCart className="w-5 h-5 text-emerald-600" />
            <h2 className="font-bold text-lg text-slate-800">
              {orderPlaced
                ? 'Order Placed'
                : checkoutStep === 'cart'
                ? 'Your Basket'
                : checkoutStep === 'address'
                ? 'Delivery Address'
                : 'Payment & QR Scan'}
            </h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200 text-slate-500 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {orderPlaced ? (
            /* STEP 4: ORDER CONFIRMED */
            <div className="text-center py-10 space-y-3">
              <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto animate-bounce" />
              <h3 className="text-2xl font-bold text-slate-800">Order Confirmed!</h3>
              <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl text-left space-y-1 text-sm text-slate-700">
                <p><span className="font-semibold">Recipient:</span> {address.name}</p>
                <p><span className="font-semibold">Phone:</span> {address.phone}</p>
                <p><span className="font-semibold">Address:</span> {address.street}, {address.city} - {address.pincode}</p>
                <p><span className="font-semibold">Payment Mode:</span> <span className="uppercase font-bold text-emerald-700">{paymentMethod}</span></p>
                <p><span className="font-semibold">Amount Paid:</span> ₹{total}</p>
              </div>
              <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 pt-2">
                <Clock className="w-4 h-4 text-emerald-600" />
                <span>Estimated Delivery: Within 30 to 45 minutes</span>
              </div>
            </div>
          ) : cart.length === 0 ? (
            /* EMPTY BASKET */
            <div className="text-center py-16 text-slate-400">
              <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>Your basket is currently empty.</p>
            </div>
          ) : checkoutStep === 'cart' ? (
            /* STEP 1: CART ITEMS */
            cart.map((item) => {
              const itemImg = item.images ? item.images[0] : item.image;
              return (
                <div key={item.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <img src={itemImg} alt={item.name} className="w-16 h-16 object-cover rounded-lg" />
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-800 text-sm">{item.name}</h4>
                    <p className="text-xs text-slate-500">₹{item.price} each</p>

                    <div className="flex items-center gap-2 mt-2">
                      <button onClick={() => updateQuantity(item.id, -1)} className="p-1 rounded bg-white border border-slate-200 cursor-pointer">
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, 1)} className="p-1 rounded bg-white border border-slate-200 cursor-pointer">
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-bold text-slate-800 text-sm">₹{item.price * item.quantity}</p>
                    <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-600 p-1 mt-2 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          ) : checkoutStep === 'address' ? (
            /* STEP 2: ADDRESS FORM */
            <form id="address-form" onSubmit={handleAddressSubmit} className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-emerald-700 font-semibold mb-2">
                <MapPin className="w-4 h-4" /> Enter Delivery Address
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Subhadip Roy"
                  value={address.name}
                  onChange={(e) => setAddress({ ...address, name: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. +91 9876543210"
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Street Address & Landmark *</label>
                <input
                  type="text"
                  required
                  placeholder="Flat No, Apartment, Street name"
                  value={address.street}
                  onChange={(e) => setAddress({ ...address, street: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">City *</label>
                  <input
                    type="text"
                    required
                    placeholder="City"
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">PIN Code *</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="700001"
                    value={address.pincode}
                    onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
              </div>
            </form>
          ) : (
            /* STEP 3: PAYMENT & QR SCANNER */
            <div className="space-y-4">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Choose Payment Method
              </p>

              {/* 1. UPI QR Option (Highlighted) */}
              <label className={`flex flex-col gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${paymentMethod === 'upi' ? 'border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-600' : 'border-slate-200'}`}>
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'upi'}
                    onChange={() => setPaymentMethod('upi')}
                    className="accent-emerald-600"
                  />
                  <QrCode className="w-5 h-5 text-emerald-600" />
                  <div>
                    <p className="font-bold text-sm text-slate-800">Instant UPI & QR Scanner</p>
                    <p className="text-xs text-slate-500">Scan via Google Pay, PhonePe, Paytm, BHIM</p>
                  </div>
                </div>

                {/* QR Code Container when UPI is active */}
                {paymentMethod === 'upi' && (
                  <div className="mt-2 p-4 bg-white rounded-xl border border-emerald-200 text-center space-y-3 shadow-inner">
                    <p className="text-xs font-semibold text-slate-600">
                      Scan this QR code with any UPI app to pay <span className="font-bold text-emerald-700 text-sm">₹{total}</span>
                    </p>
                    <div className="inline-block p-2 bg-white rounded-lg border border-slate-200 shadow-sm">
                      <img
                        src={qrCodeImageUrl}
                        alt="UPI Payment QR Code"
                        className="w-44 h-44 mx-auto rounded"
                      />
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Verified UPI ID: <b className="text-slate-700">{upiId}</b></span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 text-left mb-1">
                        UTR / Transaction Reference No. (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 4235XXXXXXXX"
                        value={transactionRef}
                        onChange={(e) => setTransactionRef(e.target.value)}
                        className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:outline-emerald-500"
                      />
                    </div>
                  </div>
                )}
              </label>

              {/* 2. Cash on Delivery (COD) */}
              <label className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${paymentMethod === 'cod' ? 'border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-600' : 'border-slate-200'}`}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="accent-emerald-600"
                />
                <Banknote className="w-5 h-5 text-emerald-600" />
                <div>
                  <p className="font-semibold text-sm text-slate-800">Cash On Delivery (COD)</p>
                  <p className="text-xs text-slate-500">Pay cash directly at your doorstep</p>
                </div>
              </label>

              {/* 3. Card Option */}
              <label className={`flex flex-col gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${paymentMethod === 'card' ? 'border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-600' : 'border-slate-200'}`}>
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                    className="accent-emerald-600"
                  />
                  <CreditCard className="w-5 h-5 text-emerald-600" />
                  <div>
                    <p className="font-semibold text-sm text-slate-800">Credit / Debit Card</p>
                    <p className="text-xs text-slate-500">Visa, MasterCard, RuPay</p>
                  </div>
                </div>

                {paymentMethod === 'card' && (
                  <div className="space-y-2 pt-2 text-xs">
                    <input
                      type="text"
                      placeholder="Card Number (16 Digits)"
                      maxLength={16}
                      value={cardDetails.cardNumber}
                      onChange={(e) => setCardDetails({ ...cardDetails, cardNumber: e.target.value })}
                      className="w-full p-2 border border-slate-200 rounded-lg focus:outline-emerald-500"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="MM/YY"
                        maxLength={5}
                        value={cardDetails.expiry}
                        onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                        className="p-2 border border-slate-200 rounded-lg focus:outline-emerald-500"
                      />
                      <input
                        type="password"
                        placeholder="CVV"
                        maxLength={3}
                        value={cardDetails.cvv}
                        onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                        className="p-2 border border-slate-200 rounded-lg focus:outline-emerald-500"
                      />
                    </div>
                  </div>
                )}
              </label>
            </div>
          )}
        </div>

        {/* Footer Summary & Action Buttons */}
        {cart.length > 0 && !orderPlaced && (
          <div className="p-4 border-t bg-slate-50 space-y-3">
            <div className="space-y-1 text-sm text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span>{deliveryFee === 0 ? <span className="text-emerald-600 font-bold">FREE</span> : `₹${deliveryFee}`}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-900 text-base pt-2 border-t">
                <span>Total Payable</span>
                <span className="text-emerald-700 font-extrabold">₹{total}</span>
              </div>
            </div>

            {/* Step Transitions */}
            {checkoutStep === 'cart' && (
              <button
                onClick={() => setCheckoutStep('address')}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow-md cursor-pointer transition-colors"
              >
                Proceed to Address
              </button>
            )}

            {checkoutStep === 'address' && (
              <button
                type="submit"
                form="address-form"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow-md cursor-pointer transition-colors"
              >
                Proceed to Payment
              </button>
            )}

            {checkoutStep === 'payment' && (
              <button
                disabled={isProcessing}
                onClick={handleFinalPlaceOrder}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow-md cursor-pointer transition-colors flex items-center justify-center gap-2"
              >
                {isProcessing ? 'Verifying Payment...' : `Confirm & Place Order (₹${total})`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}