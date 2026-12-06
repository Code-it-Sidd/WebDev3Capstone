import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, ArrowLeft, ShieldCheck, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const CartPage = () => {
  const { cartItems, updateQuantity, removeFromCart, clearCart, itemsPrice, shippingPrice, taxPrice, totalPrice } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const freeShippingThreshold = 100;
  const progressPercent = Math.min(100, Math.round((itemsPrice / freeShippingThreshold) * 100));
  const amountToFreeShipping = Math.max(0, freeShippingThreshold - itemsPrice);

  if (cartItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xs">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Your Cart is Empty</h2>
        <p className="text-slate-500 text-sm mt-2 max-w-sm mx-auto">
          Explore our collection of premium gear, jackets, and audio essentials to fill your cart.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 mt-8 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-full shadow-lg shadow-indigo-100 transition-all"
        >
          Explore Catalogue <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Title */}
      <div className="flex items-center justify-between pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Shopping Cart</h1>
          <p className="text-slate-500 text-sm mt-1">Review your items before proceeding to checkout</p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:underline"
        >
          Clear All
        </button>
      </div>

      {/* Free Shipping Progress Notification */}
      <div className="my-6 p-4 rounded-2xl bg-indigo-50 border border-indigo-100">
        <div className="flex items-center justify-between text-xs font-bold text-indigo-900 mb-2">
          <span className="flex items-center gap-1.5">
            <Truck className="w-4 h-4 text-indigo-600" />
            {amountToFreeShipping > 0
              ? `Add $${amountToFreeShipping.toFixed(2)} more for FREE Standard Shipping!`
              : '🎉 You have qualified for FREE Standard Shipping!'}
          </span>
          <span>{progressPercent}%</span>
        </div>
        <div className="w-full h-2 bg-indigo-200/60 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-600 transition-all duration-500 rounded-full"
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>
      </div>

      {/* Cart Grid: Items List vs Order Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        
        {/* Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <div
              key={`${item.product}-${item.selectedVariant}`}
              className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center gap-4 sm:gap-6 justify-between"
            >
              {/* Product Info */}
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <img
                  src={item.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200'}
                  alt={item.title}
                  className="w-20 h-20 rounded-xl object-cover bg-slate-100 flex-shrink-0 border border-slate-100"
                />
                <div>
                  <Link
                    to={`/product/${item.product}`}
                    className="text-sm font-bold text-slate-800 hover:text-indigo-600 transition-colors line-clamp-1"
                  >
                    {item.title}
                  </Link>
                  {item.selectedVariant && (
                    <span className="text-xs text-slate-500 block mt-0.5">
                      {item.selectedVariant}
                    </span>
                  )}
                  <span className="text-sm font-extrabold text-slate-900 block mt-1">
                    ${item.price.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Quantity Stepper & Removal */}
              <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                <div className="flex items-center border border-slate-200 bg-slate-50 rounded-xl overflow-hidden">
                  <button
                    onClick={() => updateQuantity(item.product, item.selectedVariant, item.quantity - 1)}
                    className="px-2.5 py-1 text-slate-600 hover:bg-slate-200 text-xs font-bold"
                  >
                    -
                  </button>
                  <span className="px-3 py-1 text-xs font-bold text-slate-800">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.product, item.selectedVariant, item.quantity + 1)}
                    disabled={item.quantity >= item.stock}
                    className="px-2.5 py-1 text-slate-600 hover:bg-slate-200 text-xs font-bold disabled:opacity-40"
                  >
                    +
                  </button>
                </div>

                <div className="text-right min-w-[70px]">
                  <span className="text-sm font-black text-slate-900 block">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>

                <button
                  onClick={() => removeFromCart(item.product, item.selectedVariant)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                  title="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

            </div>
          ))}

          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 hover:text-indigo-700 pt-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Continue Shopping
          </Link>
        </div>

        {/* Order Summary Sidebar */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
          <h3 className="text-lg font-black text-slate-900">Order Summary</h3>

          <div className="space-y-3 text-sm text-slate-600">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-800">${itemsPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Estimated Shipping</span>
              <span className="font-semibold text-slate-800">
                {shippingPrice === 0 ? <span className="text-emerald-600 font-bold">FREE</span> : `$${shippingPrice.toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Sales Tax (8%)</span>
              <span className="font-semibold text-slate-800">${taxPrice.toFixed(2)}</span>
            </div>
            <div className="border-t border-slate-100 pt-3 flex justify-between text-base font-black text-slate-900">
              <span>Total</span>
              <span className="text-indigo-600">${totalPrice.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={() => navigate('/checkout')}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md shadow-indigo-100 transition-all"
          >
            Proceed to Checkout <ArrowRight className="w-4 h-4" />
          </button>

          <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Guaranteed Safe & Secure Mock Checkout</span>
          </div>
        </div>

      </div>

    </div>
  );
};

export default CartPage;
