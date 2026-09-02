import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

const TRACKING_STEPS = ['Confirmed', 'Packed', 'Out for Delivery', 'Delivered'];

export default function UserProfileModal({
  isOpen,
  onClose,
  currentUser,
  userProfile,
  onProfileUpdated,
  onLogout,
}) {
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'profile'
  const [customerOrders, setCustomerOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Editable Profile Form State
  const [profileForm, setProfileForm] = useState({
    full_name: '',
    phone: '',
    address: '',
    city: 'Barrackpore',
    pincode: '700120',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setProfileForm({
        full_name: userProfile.full_name || '',
        phone: userProfile.phone || '',
        address: userProfile.address || '',
        city: userProfile.city || 'Barrackpore',
        pincode: userProfile.pincode || '700120',
      });
    }
  }, [userProfile]);

  useEffect(() => {
    if (isOpen && currentUser) {
      fetchCustomerOrders();

      const channel = supabase
        .channel('customer-orders-live')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'orders',
            filter: `user_id=eq.${currentUser.id}`,
          },
          () => {
            fetchCustomerOrders();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [isOpen, currentUser]);

  const fetchCustomerOrders = async () => {
    if (!currentUser) return;
    setLoadingOrders(true);

    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', currentUser.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setCustomerOrders(data);
    }
    setLoadingOrders(false);
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!currentUser) return;

    setIsSaving(true);
    setSaveSuccess(false);

    const payload = {
      id: currentUser.id,
      full_name: profileForm.full_name,
      phone: profileForm.phone,
      address: profileForm.address,
      city: profileForm.city,
      pincode: profileForm.pincode,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from('users_profile')
      .upsert(payload);

    if (error) {
      alert('Failed to update profile: ' + error.message);
    } else {
      if (onProfileUpdated) {
        onProfileUpdated(payload);
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
    setIsSaving(false);
  };

  const getStepIndex = (status) => {
    if (status === 'Cancelled') return -1;
    const idx = TRACKING_STEPS.indexOf(status);
    return idx >= 0 ? idx : 0;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-800">
              My Account & Delivery Settings
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-100 bg-white px-6 pt-3 gap-6">
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 text-xs font-bold uppercase tracking-wider transition border-b-2 cursor-pointer ${
              activeTab === 'orders'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            Order Tracking ({customerOrders.length})
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`pb-3 text-xs font-bold uppercase tracking-wider transition border-b-2 cursor-pointer ${
              activeTab === 'profile'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            Edit Profile & Address
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 text-xs space-y-4">
          {activeTab === 'orders' && (
            <div>
              {loadingOrders ? (
                <p className="text-center py-10 text-slate-400 font-medium">
                  Loading order history...
                </p>
              ) : customerOrders.length === 0 ? (
                <div className="text-center py-12 text-slate-400 space-y-2">
                  <p className="text-sm font-bold text-slate-700">No active orders</p>
                  <p className="text-xs">Place an order to track delivery status in real-time.</p>
                </div>
              ) : (
                <div className="space-y-5">
                  {customerOrders.map((order) => {
                    const displayId = order.order_code || `ORD${String(order.id).slice(0, 4).toUpperCase()}`;
                    const currentStatus = order.order_status || 'Confirmed';
                    const activeStepIdx = getStepIndex(currentStatus);
                    const isCancelled = currentStatus === 'Cancelled';

                    return (
                      <div
                        key={order.id}
                        className="bg-slate-50 rounded-2xl border border-slate-200/90 p-5 space-y-4 shadow-xs"
                      >
                        {/* Order Header */}
                        <div className="flex justify-between items-start border-b border-slate-200/70 pb-3">
                          <div>
                            <span className="font-black text-slate-900 text-xs tracking-wider bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-xs">
                              ORDER ID: {displayId}
                            </span>
                            <p className="text-[11px] text-slate-400 mt-1.5">
                              {new Date(order.created_at).toLocaleDateString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                          </div>

                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                              isCancelled
                                ? 'bg-rose-100 text-rose-800'
                                : currentStatus === 'Delivered'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-emerald-700 text-white shadow-xs'
                            }`}
                          >
                            {currentStatus}
                          </span>
                        </div>

                        {/* Tracker / Cancellation Reason */}
                        {!isCancelled ? (
                          <div className="py-2 px-1">
                            <div className="relative flex justify-between items-center">
                              <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-1 bg-slate-200 z-0"></div>
                              <div
                                className="absolute top-1/2 left-0 -translate-y-1/2 h-1 bg-emerald-600 z-0 transition-all duration-500"
                                style={{
                                  width: `${(activeStepIdx / (TRACKING_STEPS.length - 1)) * 100}%`,
                                }}
                              ></div>

                              {TRACKING_STEPS.map((stepName, sIdx) => {
                                const isPassed = sIdx <= activeStepIdx;
                                const isCurrent = sIdx === activeStepIdx;

                                return (
                                  <div key={stepName} className="relative z-10 flex flex-col items-center">
                                    <div
                                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black transition-all ${
                                        isPassed
                                          ? 'bg-emerald-600 text-white ring-4 ring-emerald-100'
                                          : 'bg-white border-2 border-slate-300 text-slate-400'
                                      } ${isCurrent ? 'scale-110' : ''}`}
                                    >
                                      {isPassed ? '✓' : sIdx + 1}
                                    </div>
                                    <span
                                      className={`mt-1.5 text-[9px] font-bold uppercase tracking-tight text-center ${
                                        isPassed ? 'text-emerald-800' : 'text-slate-400'
                                      }`}
                                    >
                                      {stepName}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-left space-y-1">
                            <p className="text-rose-800 font-extrabold text-xs">⚠️ Order Cancelled</p>
                            <p className="text-[11px] text-rose-700">
                              <strong>Reason:</strong> {order.cancellation_reason || 'Item unavailable or unserviceable address.'}
                            </p>
                          </div>
                        )}

                        {/* Items Summary */}
                        <div className="bg-white p-3 rounded-xl border border-slate-200/80 space-y-1 text-[11px]">
                          {order.items?.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-slate-700">
                              <span>
                                {item.name} <strong className="text-slate-400">× {item.quantity}</strong>
                              </span>
                              <span className="font-semibold text-slate-900">
                                ₹{item.price * item.quantity}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Total */}
                        <div className="flex justify-between items-center pt-1 text-xs">
                          <span className="text-slate-500 font-medium">
                            Payment: <strong>{order.payment_method || 'COD'}</strong>
                          </span>
                          <span className="text-sm text-emerald-800 font-black">
                            Total: ₹{order.total_amount}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* EDIT PROFILE TAB */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <p className="font-bold text-slate-900 text-sm">Personal & Delivery Details</p>
                <p className="text-slate-500 text-[11px]">
                  Keep your delivery information updated for quick single-click checkouts.
                </p>
              </div>

              {saveSuccess && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl font-bold text-xs flex items-center gap-2">
                  <span>✓</span> Profile details updated successfully!
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    name="full_name"
                    required
                    value={profileForm.full_name}
                    onChange={handleProfileChange}
                    placeholder="e.g. Subhajit Sar"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-emerald-500 font-semibold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={profileForm.phone}
                    onChange={handleProfileChange}
                    placeholder="e.g. +91 9876543210"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-emerald-500 font-semibold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Default Delivery Address</label>
                  <textarea
                    name="address"
                    rows="2"
                    required
                    value={profileForm.address}
                    onChange={handleProfileChange}
                    placeholder="e.g. House No., Street, Landmark"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-emerald-500 font-semibold text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">City</label>
                    <input
                      type="text"
                      name="city"
                      required
                      value={profileForm.city}
                      onChange={handleProfileChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-emerald-500 font-semibold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Pincode</label>
                    <input
                      type="text"
                      name="pincode"
                      required
                      value={profileForm.pincode}
                      onChange={handleProfileChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-emerald-500 font-semibold text-slate-900"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-2xl text-xs uppercase tracking-wider transition shadow-sm cursor-pointer"
                >
                  {isSaving ? 'Saving Changes...' : 'Save Profile Details'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <button
            onClick={onLogout}
            className="text-xs font-bold text-rose-600 hover:text-rose-700 transition cursor-pointer"
          >
            Sign Out
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}