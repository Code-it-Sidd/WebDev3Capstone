import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Package, ArrowRight, Truck, MapPin, CreditCard } from 'lucide-react';
import API from '../services/api';

const OrderConfirmationPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data } = await API.get(`/api/orders/${id}`);
        setOrder(data);
      } catch (err) {
        console.error('Error fetching confirmed order:', err);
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
        <h2 className="text-xl font-bold text-slate-800">Order not found</h2>
        <Link to="/" className="inline-block mt-4 text-sm font-semibold text-indigo-600">
          Return to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      
      {/* Success Card */}
      <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 shadow-md text-center">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
          Payment & Order Confirmed
        </span>

        <h1 className="text-3xl font-black text-slate-900 tracking-tight mt-3">
          Thank you for your purchase!
        </h1>

        <p className="text-sm text-slate-500 mt-2">
          Order reference: <span className="font-mono font-bold text-slate-800">{order._id}</span>
        </p>

        {/* Status Callout */}
        <div className="mt-8 p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 flex items-center justify-between text-left">
          <div className="flex items-center gap-3">
            <Truck className="w-6 h-6 text-indigo-600" />
            <div>
              <p className="text-xs font-bold text-indigo-900">Current Order Status</p>
              <p className="text-sm font-black text-indigo-700">{order.orderStatus}</p>
            </div>
          </div>
          <Link
            to={`/order/${order._id}`}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all"
          >
            Track Status
          </Link>
        </div>

        {/* Order Details Breakdown */}
        <div className="mt-8 text-left border-t border-slate-100 pt-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Ordered Items</h3>

          <div className="divide-y divide-slate-100">
            {order.orderItems.map((item, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <img
                    src={item.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100'}
                    alt={item.title}
                    className="w-12 h-12 rounded-lg object-cover bg-slate-100"
                  />
                  <div>
                    <p className="font-bold text-slate-800">{item.title}</p>
                    <p className="text-slate-500">
                      Qty: {item.quantity} {item.selectedVariant && `(${item.selectedVariant})`}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-slate-900">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          {/* Pricing Totals */}
          <div className="bg-slate-50 p-4 rounded-2xl space-y-2 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Items Total</span>
              <span className="font-semibold text-slate-800">${order.itemsPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="font-semibold text-slate-800">${order.shippingPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Sales Tax</span>
              <span className="font-semibold text-slate-800">${order.taxPrice.toFixed(2)}</span>
            </div>
            <div className="border-t border-slate-200/60 pt-2 flex justify-between text-sm font-black text-slate-900">
              <span>Paid Total</span>
              <span className="text-indigo-600">${order.totalPrice.toFixed(2)}</span>
            </div>
          </div>

          {/* Shipping Address & Method */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl border border-slate-200 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-slate-800 mb-1">
                <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                <span>Shipping Address</span>
              </div>
              <p className="text-slate-600">{order.shippingAddress.fullName}</p>
              <p className="text-slate-500">{order.shippingAddress.addressLine}</p>
              <p className="text-slate-500">
                {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
              </p>
              <p className="text-slate-500">{order.shippingAddress.phone}</p>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-slate-800 mb-1">
                <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
                <span>Payment Details</span>
              </div>
              <p className="text-slate-600">{order.paymentMethod}</p>
              <p className="text-slate-500">Transaction: {order.paymentResult?.id || 'MOCK_APPROVED'}</p>
              <span className="inline-block mt-2 px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded">
                Status: Paid
              </span>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
          <Link
            to="/my-orders"
            className="px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-md transition-all"
          >
            View All My Orders
          </Link>
          <Link
            to="/shop"
            className="px-6 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition-all"
          >
            Continue Shopping
          </Link>
        </div>

      </div>

    </div>
  );
};

export default OrderConfirmationPage;
