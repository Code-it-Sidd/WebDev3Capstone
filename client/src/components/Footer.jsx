import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Truck, Lock, ShieldCheck } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-12 pb-8 mt-16 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Simple Store Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-10 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-indigo-400">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Free Shipping</h4>
              <p className="text-xs text-slate-400">On orders over $100</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-indigo-400">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Safe Mock Checkout</h4>
              <p className="text-xs text-slate-400">Demo payments for testing</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-indigo-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Role-Based Security</h4>
              <p className="text-xs text-slate-400">JWT &amp; Admin Protection</p>
            </div>
          </div>
        </div>

        {/* Navigation & Demo Login Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-10 border-b border-slate-800">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <span className="font-bold text-lg text-white">ShopHub</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              A full-stack MERN e-commerce capstone project built with MongoDB, Express, React, and Node.js.
            </p>
          </div>

          <div>
            <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Quick Links</h5>
            <ul className="space-y-2 text-xs">
              <li><Link to="/" className="hover:text-white">Home</Link></li>
              <li><Link to="/shop" className="hover:text-white">Shop All Products</Link></li>
              <li><Link to="/cart" className="hover:text-white">Shopping Cart</Link></li>
              <li><Link to="/my-orders" className="hover:text-white">My Orders</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Demo Credentials</h5>
            <div className="bg-slate-800/70 p-3 rounded-xl text-xs space-y-2">
              <div>
                <span className="text-indigo-400 font-bold">Admin:</span>{' '}
                <span className="font-mono text-slate-200">admin@shophub.com</span> /{' '}
                <span className="font-mono text-slate-200">admin123</span>
              </div>
              <div>
                <span className="text-emerald-400 font-bold">Customer:</span>{' '}
                <span className="font-mono text-slate-200">alex@example.com</span> /{' '}
                <span className="font-mono text-slate-200">alex123</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 text-center sm:text-left text-xs text-slate-500">
          &copy; {new Date().getFullYear()} ShopHub — Final Capstone Project
        </div>
      </div>
    </footer>
  );
};

export default Footer;
