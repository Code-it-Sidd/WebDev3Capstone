import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ArrowRight, Clock, CheckCircle2, ChevronRight } from 'lucide-react';
import API from '../services/api';

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await API.get('/api/orders/my-orders');
        setOrders(data);
      } catch (err) {
        console.error('Failed to load orders', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getStatusBadge = (status) => {
    const styles = {
      Placed: 'bg-blue-50 text-blue-700 border-blue-200',
      Confirmed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      Processing: 'bg-amber-50 text-amber-700 border-amber-200',
      Shipped: 'bg-purple-50 text-purple-700 border-purple-200',
      Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
    };
    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${styles[status] || 'bg-slate-100 text-slate-700'}`}>
        {status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      <div className="pb-6 border-b border-slate-200">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Order History</h1>
        <p className="text-slate-500 text-sm mt-1">Manage and track your recent purchases</p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 my-8 max-w-md mx-auto">
          <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-800">No Orders Placed Yet</h3>
          <p className="text-slate-500 text-xs mt-1">When you checkout, your order tracking updates will appear here.</p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 mt-6 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-md hover:bg-indigo-700 transition-all"
          >
            Start Browsing <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all space-y-4"
            >
              {/* Order Meta Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 text-xs">
                <div>
                  <span className="text-slate-400 font-medium">Order ID: </span>
                  <span className="font-mono font-bold text-slate-800">{order._id}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Date Placed: </span>
                  <span className="font-semibold text-slate-700">
                    {new Date(order.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                <div>
                  {getStatusBadge(order.orderStatus)}
                </div>
              </div>

              {/* Order Items Preview */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3 overflow-x-auto py-1">
                  {order.orderItems.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <img
                        src={item.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=80'}
                        alt={item.title}
                        className="w-10 h-10 rounded-lg object-cover bg-white"
                      />
                      <div className="text-xs max-w-[140px] truncate">
                        <p className="font-bold text-slate-800 truncate">{item.title}</p>
                        <p className="text-slate-500 text-[11px]">Qty: {item.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Total and Action */}
                <div className="flex items-center gap-4 ml-auto">
                  <div className="text-right">
                    <span className="text-xs text-slate-400 block">Total Amount</span>
                    <span className="text-base font-black text-slate-900">${order.totalPrice.toFixed(2)}</span>
                  </div>

                  <Link
                    to={`/order/${order._id}`}
                    className="inline-flex items-center gap-1 px-4 py-2 bg-slate-900 hover:bg-indigo-600 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                  >
                    Track Details <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default MyOrdersPage;
