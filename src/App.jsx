import React, { useState } from 'react';
import Header from './components/Header';
import CategoryFilter from './components/CategoryFilter';
import ProductCard from './components/ProductCard';
import CartDrawer from './components/CartDrawer';
import AdminOrders from './components/AdminOrders';
import { PRODUCTS, CATEGORIES } from './data/products';
import { supabase } from './supabaseClient';

export default function App() {
  const [currentView, setCurrentView] = useState('store'); // 'store' or 'admin'
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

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

  const handleCheckout = async (checkoutData) => {
    const address = checkoutData?.address || {
      name: 'Customer',
      phone: 'N/A',
      street: 'Standard Delivery',
      city: 'Local',
      pincode: '000000'
    };
    const paymentMethod = checkoutData?.paymentMethod || 'Cash On Delivery';
    const paymentId = checkoutData?.paymentId || 'N/A';
    const totalAmount = checkoutData?.total || cart.reduce((t, i) => t + i.price * i.quantity, 0);

    try {
      const { data, error } = await supabase
        .from('orders')
        .insert([
          {
            customer_name: address.name,
            customer_phone: address.phone,
            customer_address: address.street,
            customer_city: address.city,
            customer_pincode: address.pincode,
            items: cart,
            total_amount: totalAmount,
            payment_method: paymentMethod,
            payment_id: paymentId,
            order_status: 'Confirmed'
          }
        ]);

      if (error) {
        console.error('Supabase save error:', error.message);
        alert('Failed to save order in database: ' + error.message);
        return;
      }

      console.log('Order successfully synced to Supabase:', data);
    } catch (err) {
      console.error('Unexpected error:', err);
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

  // Switch to Admin Dashboard View
  if (currentView === 'admin') {
    return <AdminOrders onBackToStore={() => setCurrentView('store')} />;
  }

  const filteredProducts = PRODUCTS.filter((product) => {
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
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
        />

        <main className="max-w-7xl mx-auto px-4 py-8">
          <CategoryFilter
            categories={CATEGORIES}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />

          {filteredProducts.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
              <p className="text-slate-500 text-lg">No products found matching your search.</p>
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

      {/* Footer with Store Admin Portal access */}
      <footer className="bg-slate-900 text-slate-400 py-8 border-t border-slate-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
          <div>
            <p className="font-semibold text-slate-200">FreshBasket Grocery Store</p>
            <p className="mt-1 text-slate-400">Daily Essentials Delivered to Your Doorstep.</p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setCurrentView('admin')}
              className="bg-slate-800 hover:bg-slate-700 text-emerald-400 px-3 py-1.5 rounded-lg border border-slate-700 font-medium transition"
            >
              🔒 Admin Dashboard
            </button>
          </div>
        </div>
      </footer>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        updateQuantity={handleUpdateQuantity}
        removeFromCart={handleRemoveFromCart}
        orderPlaced={orderPlaced}
        onCheckout={handleCheckout}
      />
    </div>
  );
}