import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, ShieldCheck, AlertCircle, Lock, QrCode, Banknote, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';

const CheckoutPage = () => {
  const { cartItems, itemsPrice, shippingPrice, taxPrice, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Send user back to cart if they open checkout with an empty cart
  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/cart');
    }
  }, [cartItems, navigate]);

  const savedAddress = user?.addresses?.[0];
  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || '',
    addressLine: savedAddress?.addressLine || savedAddress?.street || '100 Silicon Way, Tech Park',
    city: savedAddress?.city || 'Seattle',
    state: savedAddress?.state || 'WA',
    postalCode: savedAddress?.postalCode || '98101',
    phone: savedAddress?.phone || '+1 555-0199',
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [paymentMethod, setPaymentMethod] = useState('Mock Credit Card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [generalError, setGeneralError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setShippingAddress((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // Simple beginner-friendly form validation without external schema libraries
  const validateShippingForm = () => {
    const errors = {};
    if (shippingAddress.fullName.trim().length < 3) {
      errors.fullName = 'Full name must be at least 3 characters.';
    }
    if (shippingAddress.addressLine.trim().length < 5) {
      errors.addressLine = 'Street address must be at least 5 characters.';
    }
    if (shippingAddress.city.trim().length < 2) {
      errors.city = 'City must be at least 2 characters.';
    }
    if (shippingAddress.state.trim().length < 2) {
      errors.state = 'State must be at least 2 characters.';
    }
    if (shippingAddress.postalCode.trim().length < 3) {
      errors.postalCode = 'Please enter a valid postal code.';
    }
    if (shippingAddress.phone.trim().length < 8) {
      errors.phone = 'Please enter a valid phone number.';
    }
    return errors;
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setGeneralError('');

    const errors = validateShippingForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setGeneralError('Please fix the highlighted address fields.');
      return;
    }

    setIsProcessing(true);

    try {
      const orderItems = cartItems.map((item) => ({
        product: item.product,
        title: item.title,
        quantity: item.quantity,
        price: item.price,
        selectedVariant: item.selectedVariant || '',
        image: item.image || '',
      }));

      // Short delay to simulate a payment gateway screen
      await new Promise((res) => setTimeout(res, 800));

      const payload = {
        orderItems,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        shippingPrice,
        taxPrice,
        totalPrice,
        paymentResult: {
          id: `DEMO_TXN_${Date.now()}`,
          status: 'Completed',
          updateTime: new Date().toISOString(),
        },
      };

      const { data } = await API.post('/api/orders', payload);
      clearCart();
      navigate(`/order-confirmation/${data._id}`);
    } catch (err) {
      console.error('Order creation error:', err);
      setGeneralError(err.response?.data?.message || 'Failed to place order. Please try again.');
      setIsProcessing(false);
    }
  };

  const inputClass = (hasError) =>
    `w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none ${
      hasError ? 'border-rose-500' : 'border-slate-200 focus:border-indigo-500'
    }`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="pb-6 border-b border-slate-200">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Checkout</h1>
        <p className="text-slate-500 text-sm mt-1">Enter your shipping address and choose a demo payment method</p>
      </div>

      {generalError && (
        <div className="my-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500" />
          <span>{generalError}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Step 1: Shipping Address */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              1. Shipping Address
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-700 block mb-1">Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  value={shippingAddress.fullName}
                  onChange={handleInputChange}
                  className={inputClass(fieldErrors.fullName)}
                />
                {fieldErrors.fullName && <p className="text-xs text-rose-600 mt-1">{fieldErrors.fullName}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-700 block mb-1">Street Address *</label>
                <input
                  type="text"
                  name="addressLine"
                  value={shippingAddress.addressLine}
                  onChange={handleInputChange}
                  className={inputClass(fieldErrors.addressLine)}
                />
                {fieldErrors.addressLine && <p className="text-xs text-rose-600 mt-1">{fieldErrors.addressLine}</p>}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">City *</label>
                <input
                  type="text"
                  name="city"
                  value={shippingAddress.city}
                  onChange={handleInputChange}
                  className={inputClass(fieldErrors.city)}
                />
                {fieldErrors.city && <p className="text-xs text-rose-600 mt-1">{fieldErrors.city}</p>}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">State *</label>
                <input
                  type="text"
                  name="state"
                  value={shippingAddress.state}
                  onChange={handleInputChange}
                  className={inputClass(fieldErrors.state)}
                />
                {fieldErrors.state && <p className="text-xs text-rose-600 mt-1">{fieldErrors.state}</p>}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Postal Code *</label>
                <input
                  type="text"
                  name="postalCode"
                  value={shippingAddress.postalCode}
                  onChange={handleInputChange}
                  className={inputClass(fieldErrors.postalCode)}
                />
                {fieldErrors.postalCode && <p className="text-xs text-rose-600 mt-1">{fieldErrors.postalCode}</p>}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Phone Number *</label>
                <input
                  type="text"
                  name="phone"
                  value={shippingAddress.phone}
                  onChange={handleInputChange}
                  className={inputClass(fieldErrors.phone)}
                />
                {fieldErrors.phone && <p className="text-xs text-rose-600 mt-1">{fieldErrors.phone}</p>}
              </div>
            </div>
          </div>

          {/* Step 2: Demo Payment Options */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">2. Payment Method (Demo)</h2>
              <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
                Test Mode
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('Mock Credit Card')}
                className={`p-4 rounded-xl border-2 text-left transition-colors ${
                  paymentMethod === 'Mock Credit Card'
                    ? 'border-indigo-600 bg-indigo-50/50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <CreditCard className="w-5 h-5 text-indigo-600 mb-2" />
                <span className="text-sm font-bold text-slate-900 block">Demo Card</span>
                <span className="text-xs text-slate-500">Test credit card</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('Mock UPI / QR')}
                className={`p-4 rounded-xl border-2 text-left transition-colors ${
                  paymentMethod === 'Mock UPI / QR'
                    ? 'border-indigo-600 bg-indigo-50/50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <QrCode className="w-5 h-5 text-indigo-600 mb-2" />
                <span className="text-sm font-bold text-slate-900 block">Demo UPI</span>
                <span className="text-xs text-slate-500">Instant test transfer</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('Cash on Delivery')}
                className={`p-4 rounded-xl border-2 text-left transition-colors ${
                  paymentMethod === 'Cash on Delivery'
                    ? 'border-indigo-600 bg-indigo-50/50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <Banknote className="w-5 h-5 text-indigo-600 mb-2" />
                <span className="text-sm font-bold text-slate-900 block">Cash on Delivery</span>
                <span className="text-xs text-slate-500">Pay when delivered</span>
              </button>
            </div>

            {paymentMethod === 'Mock Credit Card' && (
              <div className="p-4 rounded-xl bg-slate-900 text-white space-y-2 text-xs">
                <div className="flex justify-between items-center text-slate-400">
                  <span>DEMO CARD PREVIEW</span>
                  <Lock className="w-4 h-4" />
                </div>
                <div className="font-mono text-base tracking-widest">4242 •••• •••• 4242</div>
                <div className="flex justify-between text-slate-300">
                  <span>{shippingAddress.fullName || 'Demo Customer'}</span>
                  <span>Exp: 12/28</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5 self-start">
          <h3 className="text-lg font-bold text-slate-900">Order Summary</h3>

          <div className="space-y-3 max-h-60 overflow-y-auto">
            {cartItems.map((item) => (
              <div key={`${item.product}-${item.selectedVariant}`} className="flex items-center gap-3 text-xs">
                <img
                  src={item.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100'}
                  alt={item.title}
                  className="w-11 h-11 rounded-lg object-cover bg-slate-100 flex-shrink-0"
                />
                <div className="flex-1 truncate">
                  <p className="font-bold text-slate-900 truncate">{item.title}</p>
                  <p className="text-slate-500">Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
                </div>
                <span className="font-bold text-slate-900">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-2 text-sm text-slate-600">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900">${itemsPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="font-semibold text-slate-900">
                {shippingPrice === 0 ? 'FREE' : `$${shippingPrice.toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Tax (8%)</span>
              <span className="font-semibold text-slate-900">${taxPrice.toFixed(2)}</span>
            </div>
            <div className="border-t border-slate-200 pt-3 flex justify-between text-base font-black text-slate-900">
              <span>Total</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isProcessing}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm disabled:opacity-60"
          >
            {isProcessing ? 'Processing Order...' : (
              <>
                Place Demo Order
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <p className="text-xs text-slate-500 text-center">
            <ShieldCheck className="w-4 h-4 text-emerald-600 inline mr-1" />
            Practice checkout only — no real money is charged.
          </p>
        </div>
      </form>
    </div>
  );
};

export default CheckoutPage;
