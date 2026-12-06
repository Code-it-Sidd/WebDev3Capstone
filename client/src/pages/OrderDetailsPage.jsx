import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Package, 
  Truck, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  CreditCard, 
  ArrowLeft 
} from 'lucide-react';
import API from '../services/api';

const OrderDetailsPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data } = await API.get(`/api/orders/${id}`);
        setOrder(data);
      } catch (err) {
        console.error('Failed to load order', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto my-16 text-center bg-white p-8 rounded-3xl border border-slate-200">
        <h2 className="text-xl font-bold text-slate-800">Order Not Found</h2>
        <Link to="/my-orders" className="inline-block mt-4 text-sm font-semibold text-indigo-600">
          Back to Orders
        </Link>
      </div>
    );
  }

  // Steps for timeline
  const steps = [
    { key: 'Placed', label: 'Order Placed', desc: 'Received & logged' },
    { key: 'Confirmed', label: 'Confirmed', desc: 'Inventory verified' },
    { key: 'Shipped', label: 'Dispatched', desc: 'In transit to destination' },
    { key: 'Delivered', label: 'Delivered', desc: 'Completed package handover' },
  ];

  const getStepIndex = (status) => {
    if (status === 'Cancelled') return -1;
    if (status === 'Delivered') return 3;
    if (status === 'Shipped') return 2;
    if (status === 'Processing' || status === 'Confirmed') return 1;
    return 0;
  };

  const currentStep = getStepIndex(order.orderStatus);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      
      {/* Back button & Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <Link
            to="/my-orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to My Orders
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Order Tracking & Summary
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Reference: <span className="font-mono font-bold text-slate-800">{order._id}</span>
          </p>
        </div>

        <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
          Status: {order.orderStatus}
        </span>
      </div>

      {/* Visual Timeline Card */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-6">
          Delivery Progress
        </h3>

        {order.orderStatus === 'Cancelled' ? (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold">
            This order has been cancelled.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 relative">
            {steps.map((step, idx) => {
              const isPassed = idx <= currentStep;
              const isCurrent = idx === currentStep;
              return (
                <div key={step.key} className="flex flex-col items-center text-center relative z-10">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all mb-2 ${
                      isPassed
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                        : 'bg-slate-100 text-slate-400 border border-slate-200'
                    }`}
                  >
                    {isPassed ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                  </div>
                  <span className={`text-xs font-bold ${isPassed ? 'text-slate-900' : 'text-slate-400'}`}>
                    {step.label}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-0.5">{step.desc}</span>
                  {isCurrent && (
                    <span className="mt-1 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-bold text-[10px]">
                      Active Stage
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Items & Receipt Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Ordered items */}
        <div className="md:col-span-2 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
            Package Contents
          </h3>

          <div className="divide-y divide-slate-100">
            {order.orderItems.map((item, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <img
                    src={item.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100'}
                    alt={item.title}
                    className="w-12 h-12 rounded-xl object-cover bg-slate-100"
                  />
                  <div>
                    <p className="font-bold text-slate-800">{item.title}</p>
                    <p className="text-slate-500">
                      Qty: {item.quantity} {item.selectedVariant && `(${item.selectedVariant})`}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-slate-900">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Address and Financial Summary */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
          <div>
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-indigo-600" /> Destination
            </h4>
            <div className="text-xs text-slate-600 space-y-0.5">
              <p className="font-semibold text-slate-800">{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.addressLine}</p>
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
              <p>{order.shippingAddress.phone}</p>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-indigo-600" /> Payment Status
            </h4>
            <p className="text-xs text-slate-600">{order.paymentMethod}</p>
            <span className="inline-block mt-1 px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold text-[10px]">
              Paid (${order.totalPrice.toFixed(2)})
            </span>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-1.5 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Items Subtotal</span>
              <span className="font-semibold text-slate-800">${order.itemsPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping Charge</span>
              <span className="font-semibold text-slate-800">${order.shippingPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Sales Tax</span>
              <span className="font-semibold text-slate-800">${order.taxPrice.toFixed(2)}</span>
            </div>
            <div className="border-t border-slate-100 pt-2 flex justify-between text-sm font-black text-slate-900">
              <span>Total Amount</span>
              <span className="text-indigo-600">${order.totalPrice.toFixed(2)}</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default OrderDetailsPage;
