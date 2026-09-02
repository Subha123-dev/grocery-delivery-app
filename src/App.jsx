import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import CategoryFilter from './components/CategoryFilter';
import ProductCard from './components/ProductCard';
import CartDrawer from './components/CartDrawer';
import LegalPoliciesModal from './components/LegalPoliciesModal';
import AuthModal from './components/AuthModal';
import UserProfileModal from './components/UserProfileModal';
import { supabase } from './supabaseClient';
import { PRODUCTS as STATIC_PRODUCTS, CATEGORIES } from './data/products';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Storefront State
  const [dynamicProducts, setDynamicProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [policyModal, setPolicyModal] = useState({ isOpen: false, tab: 'terms' });

  useEffect(() => {
    fetchStoreProducts();

    // Setup Realtime product updates from database
    const productSubscription = supabase
      .channel('public-products-catalog')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        fetchStoreProducts();
      })
      .subscribe();

    // Check active auth session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setCurrentUser(session.user);
        fetchUserProfile(session.user.id);
      }
    });

    const { data: { subscription: authSub } } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUser(session?.user || null);
      if (session?.user) {
        fetchUserProfile(session.user.id);
      } else {
        setUserProfile(null);
      }
    });

    return () => {
      productSubscription.unsubscribe();
      authSub.unsubscribe();
    };
  }, []);

  const fetchStoreProducts = async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setDynamicProducts(data);
    }
  };

  const fetchUserProfile = async (userId) => {
    const { data, error } = await supabase
      .from('users_profile')
      .select('*')
      .eq('id', userId)
      .single();

    if (!error && data) {
      setUserProfile(data);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
    setUserProfile(null);
    setIsProfileOpen(false);
  };

  const handleAddToCart = (product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (id, delta) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.id === id) {
            const updatedQty = item.quantity + delta;
            return updatedQty > 0 ? { ...item, quantity: updatedQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const handleRemoveFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  // Generate 3 Letters + 3 Numbers Order ID (e.g. HMB482)
  const generateOrderId = () => {
    const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const numbers = '0123456789';
    let code = '';
    for (let i = 0; i < 3; i++) {
      code += letters.charAt(Math.floor(Math.random() * letters.length));
    }
    for (let i = 0; i < 3; i++) {
      code += numbers.charAt(Math.floor(Math.random() * numbers.length));
    }
    return code;
  };

  const handleCheckout = async (checkoutData) => {
    const customOrderId = generateOrderId();
    const address = checkoutData?.address || {
      name: userProfile?.full_name || 'Customer',
      phone: userProfile?.phone || 'N/A',
      street: userProfile?.address || 'Standard Delivery',
      city: userProfile?.city || 'Barrackpore',
      pincode: userProfile?.pincode || '700120',
    };
    const paymentMethod = checkoutData?.paymentMethod || 'Cash On Delivery';
    const paymentId = checkoutData?.paymentId || 'N/A';
    const totalAmount = checkoutData?.total || cart.reduce((t, i) => t + i.price * i.quantity, 0);

    try {
      const { error } = await supabase.from('orders').insert([
        {
          order_code: customOrderId,
          user_id: currentUser?.id,
          customer_name: address.name,
          customer_phone: address.phone,
          customer_address: address.street,
          customer_city: address.city,
          customer_pincode: address.pincode,
          items: cart,
          total_amount: totalAmount,
          payment_method: paymentMethod,
          payment_id: paymentId,
          order_status: 'Confirmed',
        },
      ]);

      if (error) {
        alert('Failed to save order: ' + error.message);
        return;
      }
    } catch (err) {
      console.error('Order checkout error:', err);
      alert('Order processing error. Please try again.');
      return;
    }

    setOrderPlaced(true);
    setCart([]);
    setTimeout(() => {
      setOrderPlaced(false);
      setIsCartOpen(false);
    }, 3500);
  };

  // Merge static fallback catalog with dynamic Supabase inventory
  const allProducts = [...dynamicProducts, ...STATIC_PRODUCTS];

  const filteredProducts = allProducts.filter((product) => {
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    const matchesSearch = product.name?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col justify-between">
      <div>
        <Header
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          cartItemCount={cartItemCount}
          onOpenCart={() => setIsCartOpen(true)}
          currentUser={currentUser}
          userProfile={userProfile}
          onOpenAuth={() => setIsAuthOpen(true)}
          onOpenProfile={() => setIsProfileOpen(true)}
        />

        <main className="max-w-7xl mx-auto px-4 py-8">
          <CategoryFilter
            categories={CATEGORIES}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />

          {filteredProducts.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200">
              <p className="text-slate-500 text-sm font-medium">No grocery items found in this section.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Customer Footer */}
      <footer className="bg-slate-900 text-slate-400 py-10 border-t border-slate-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6 text-xs">
          <div className="text-center md:text-left space-y-1">
            <p className="font-extrabold text-slate-200 text-sm tracking-tight">Home Made Bazaar</p>
            <p className="text-slate-400">Authentic Homemade Essentials & Fast Local Grocery Delivery.</p>
            <p className="text-slate-500">FSSAI Reg: 22826000000000 (Applied/Registered)</p>
            
            <div className="pt-2 text-slate-400 text-xs space-y-0.5">
              <p>Support: <a href="tel:+918101370322" className="text-slate-300 font-semibold hover:text-emerald-400 transition">+91 81013 70322</a></p>
              <p>Email: <a href="mailto:afridinislam@gmail.com" className="text-slate-300 font-semibold hover:text-emerald-400 transition">afridinislam@gmail.com</a></p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-5 text-slate-300 font-semibold">
            <button onClick={() => setPolicyModal({ isOpen: true, tab: 'terms' })} className="hover:text-emerald-400 transition">Terms & Conditions</button>
            <button onClick={() => setPolicyModal({ isOpen: true, tab: 'privacy' })} className="hover:text-emerald-400 transition">Privacy Policy</button>
            <button onClick={() => setPolicyModal({ isOpen: true, tab: 'refund' })} className="hover:text-emerald-400 transition">Refund Policy</button>
            <button onClick={() => setPolicyModal({ isOpen: true, tab: 'contact' })} className="hover:text-emerald-400 transition">Contact Us</button>
          </div>
        </div>
      </footer>

      {/* Drawers & Modals */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        updateQuantity={handleUpdateQuantity}
        removeFromCart={handleRemoveFromCart}
        orderPlaced={orderPlaced}
        onCheckout={handleCheckout}
        currentUser={currentUser}
        userProfile={userProfile}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      <UserProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        currentUser={currentUser}
        userProfile={userProfile}
        onProfileUpdated={(updated) => setUserProfile(updated)}
        onLogout={handleLogout}
      />

      <LegalPoliciesModal
        isOpen={policyModal.isOpen}
        initialTab={policyModal.tab}
        onClose={() => setPolicyModal({ isOpen: false, tab: 'terms' })}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={(user) => {
          setCurrentUser(user);
          fetchUserProfile(user.id);
        }}
      />
    </div>
  );
}