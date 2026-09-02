import React from 'react';

export default function LegalPoliciesModal({ isOpen, initialTab = 'terms', onClose }) {
  const [activeTab, setActiveTab] = React.useState(initialTab);

  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-800">
            Store Policies & Support
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs transition"
          >
            ✕
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-100 bg-white px-6 pt-3 gap-6">
          {['terms', 'privacy', 'refund', 'contact'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-xs font-bold uppercase tracking-wider transition border-b-2 ${
                activeTab === tab
                  ? 'border-emerald-600 text-emerald-700'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              {tab === 'terms' && 'Terms'}
              {tab === 'privacy' && 'Privacy'}
              {tab === 'refund' && 'Refund'}
              {tab === 'contact' && 'Contact Us'}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto flex-1 text-xs text-slate-600 leading-relaxed space-y-4">
          {activeTab === 'contact' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Customer Support & Helpdesk</h3>
              <p>For any inquiries, order updates, or assistance, reach out to us directly:</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-2xl space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Phone Support</p>
                  <a
                    href="tel:+918101370322"
                    className="text-xs font-bold text-emerald-700 hover:underline block"
                  >
                    +91 81013 70322
                  </a>
                  <p className="text-[11px] text-slate-500">Available: 9:00 AM – 8:00 PM</p>
                </div>

                <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-2xl space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Email Inquiries</p>
                  <a
                    href="mailto:afridinislam@gmail.com"
                    className="text-xs font-bold text-emerald-700 hover:underline block"
                  >
                    afridinislam@gmail.com
                  </a>
                  <p className="text-[11px] text-slate-500">Response within 24 hours</p>
                </div>
              </div>

              <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl text-emerald-900 space-y-1 mt-4">
                <p className="font-bold text-xs">Home Made Bazaar Store Office</p>
                <p className="text-[11px] text-emerald-800">
                  Barrackpore, Kolkata, West Bengal - 700120, India
                </p>
              </div>
            </div>
          )}

          {activeTab === 'terms' && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Terms and Conditions</h3>
              <p>Welcome to Home Made Bazaar. By placing an order with us, you agree to our standard terms of service, delivery timings, and product availability policies.</p>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Privacy Policy</h3>
              <p>We respect your personal privacy. Customer details including name, address, and phone numbers are strictly used to fulfill delivery requests.</p>
            </div>
          )}

          {activeTab === 'refund' && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Refund & Replacement Policy</h3>
              <p>If an item arrives damaged or missing, report within 24 hours of delivery at <strong>+91 81013 70322</strong> or <strong>afridinislam@gmail.com</strong> for a full replacement or refund.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}