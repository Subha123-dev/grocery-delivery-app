import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

export default function AdminOrders({ onBackToStore }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');

  const fetchOrders = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching orders:', error.message);
    } else {
      setOrders(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();

    // Subscribe to real-time incoming orders
    const channel = supabase
      .channel('realtime_orders')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => fetchOrders()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const updateStatus = async (orderId, newStatus) => {
    const { error } = await supabase
      .from('orders')
      .update({ order_status: newStatus })
      .eq('id', orderId);

    if (error) {
      alert('Failed to update status: ' + error.message);
    } else {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, order_status: newStatus } : o))
      );
    }
  };

  const filteredOrders = filterStatus === 'All' 
    ? orders 
    : orders.filter((o) => o.order_status === filterStatus);

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Store Order Management</h1>
            <p className="text-sm text-slate-500">Live order stream & fulfillment tracker</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchOrders}
              className="px-4 py-2 bg-slate-100 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-200 transition"
            >
              Refresh Orders
            </button>
            <button
              onClick={onBackToStore}
              className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition"
            >
              Back to Store
            </button>
          </div>
        </div>

        {/* Status Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {['All', 'Confirmed', 'Packed', 'Out for Delivery', 'Delivered', 'Cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition ${
                filterStatus === st
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {st} ({st === 'All' ? orders.length : orders.filter((o) => o.order_status === st).length})
            </button>
          ))}
        </div>

        {/* Order Cards */}
        {loading ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
            <p className="text-slate-500 font-medium animate-pulse">Loading orders...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
            <p className="text-slate-500 font-medium">No orders found under "{filterStatus}".</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOrders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between shadow-sm">
                <div className="space-y-4">
                  {/* Top Bar */}
                  <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-xs font-bold text-emerald-600">ORDER #{order.id}</span>
                      <p className="text-xs text-slate-400">
                        {new Date(order.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                      </p>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                      order.order_status === 'Delivered' ? 'bg-emerald-100 text-emerald-800' :
                      order.order_status === 'Out for Delivery' ? 'bg-amber-100 text-amber-800' :
                      order.order_status === 'Packed' ? 'bg-blue-100 text-blue-800' :
                      order.order_status === 'Cancelled' ? 'bg-rose-100 text-rose-800' :
                      'bg-slate-100 text-slate-800'
                    }`}>
                      {order.order_status}
                    </span>
                  </div>

                  {/* Customer Details */}
                  <div className="bg-slate-50 p-3 rounded-xl space-y-1 text-sm">
                    <p className="font-semibold text-slate-800">{order.customer_name}</p>
                    <p className="text-slate-600 text-xs font-mono">{order.customer_phone}</p>
                    <p className="text-slate-500 text-xs leading-relaxed">
                      {order.customer_address}, {order.customer_city} - {order.customer_pincode}
                    </p>
                  </div>

                  {/* Items List */}
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Items Ordered</p>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {Array.isArray(order.items) && order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-xs text-slate-700">
                          <span>{item.name} <strong className="text-slate-500">× {item.quantity}</strong></span>
                          <span className="font-semibold">₹{item.price * item.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottom Total & Status Controller */}
                <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-500 font-medium">Payment: {order.payment_method}</span>
                    <span className="text-base font-bold text-slate-900">₹{order.total_amount}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="text-xs font-medium text-slate-500">Status:</label>
                    <select
                      value={order.order_status}
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                      className="w-full text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="Confirmed">Confirmed</option>
                      <option value="Packed">Packed</option>
                      <option value="Out for Delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}