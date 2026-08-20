import React from 'react';
import { ShoppingBag, ShieldCheck, Truck, Clock, Sparkles } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-16">
      {/* Value props bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 border-b border-slate-800">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-800 border border-slate-700 text-emerald-400 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-white">30-Min Fast Delivery</h4>
              <p className="text-[11px] text-slate-400">Free delivery on orders over $35</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-800 border border-slate-700 text-emerald-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-white">100% Quality Freshness</h4>
              <p className="text-[11px] text-slate-400">Hand-selected produce guarantee</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-800 border border-slate-700 text-emerald-400 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-white">Flexible Windows</h4>
              <p className="text-[11px] text-slate-400">Schedule at your convenience</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-800 border border-slate-700 text-emerald-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-white">AI Recipe Assistant</h4>
              <p className="text-[11px] text-slate-400">Gemini-powered ingredient matching</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 text-xs">
          <div className="col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-xs">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <span className="font-bold text-lg text-white tracking-tight">FreshCart</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
              Your community online supermarket delivering organic produce, grass-fed butcher meats, wild fish, pantry staples, and bakery goods straight to your kitchen.
            </p>
            <div className="text-[11px] text-slate-500 pt-1">
              Powered by Node.js, Express, Postgres & Gemini AI. Stripe-enabled checkout.
            </div>
          </div>

          <div>
            <h5 className="font-bold text-white mb-3 uppercase tracking-wider text-[11px]">Shop Aisles</h5>
            <ul className="space-y-2 text-slate-400">
              <li>Produce & Fruits</li>
              <li>Dairy & Eggs</li>
              <li>Meat & Seafood</li>
              <li>Bakery & Bread</li>
              <li>Pantry & Snacks</li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-white mb-3 uppercase tracking-wider text-[11px]">Customer Care</h5>
            <ul className="space-y-2 text-slate-400">
              <li>Live Order Tracking</li>
              <li>Help & FAQ</li>
              <li>Produce Guarantee</li>
              <li>Contact Support</li>
              <li>Delivery Coverage</li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-white mb-3 uppercase tracking-wider text-[11px]">Delivery Cities</h5>
            <ul className="space-y-2 text-slate-400">
              <li>San Francisco, CA</li>
              <li>Oakland & Berkeley</li>
              <li>San Jose, CA</li>
              <li>Palo Alto & Peninsula</li>
              <li>Marin County</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between text-slate-500 text-[11px] gap-2">
          <span>© {new Date().getFullYear()} FreshCart Grocery Inc. All rights reserved.</span>
          <span>Secure SSL Encrypted Checkout via Stripe</span>
        </div>
      </div>
    </footer>
  );
};
