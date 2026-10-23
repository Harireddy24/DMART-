import React from 'react';
import Link from 'next/link';
import {
  CreditCard,
  Banknote,
  Smartphone,
  ShieldCheck,
  Truck,
  RotateCcw,
  Headphones,
  Instagram,
  Facebook,
  Twitter,
  Linkedin,
} from 'lucide-react';

export function Footer() {
  const categories = [
    { name: 'Grocery & Staples', href: '/products?category=grocery-staples' },
    { name: 'Fresh Fruits & Vegetables', href: '/products?category=fruits-vegetables' },
    { name: 'Dairy & Bakery', href: '/products?category=dairy-bakery' },
    { name: 'Snacks & Packaged Food', href: '/products?category=snacks-packaged-food' },
    { name: 'Beverages', href: '/products?category=beverages' },
    { name: 'Personal Care', href: '/products?category=personal-care' },
    { name: 'Home & Kitchen Care', href: '/products?category=home-care' },
    { name: 'Household Essentials', href: '/products?category=household-items' },
  ];

  return (
    <footer className="bg-gray-900 text-gray-300 pt-16 pb-8 border-t border-gray-800">
      {/* Value Propositions Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 border-b border-gray-800">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center sm:text-left">
          <div className="flex items-center gap-4 justify-center sm:justify-start">
            <div className="w-12 h-12 rounded-xl bg-brand-900/60 text-brand-400 flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-bold text-sm sm:text-base">Free Delivery</h4>
              <p className="text-xs text-gray-400">On all orders above ₹499</p>
            </div>
          </div>

          <div className="flex items-center gap-4 justify-center sm:justify-start">
            <div className="w-12 h-12 rounded-xl bg-brand-900/60 text-brand-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-bold text-sm sm:text-base">Best Prices</h4>
              <p className="text-xs text-gray-400">Everyday DMart-level discounts</p>
            </div>
          </div>

          <div className="flex items-center gap-4 justify-center sm:justify-start">
            <div className="w-12 h-12 rounded-xl bg-brand-900/60 text-brand-400 flex items-center justify-center shrink-0">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-bold text-sm sm:text-base">Easy Returns</h4>
              <p className="text-xs text-gray-400">7-day hassle-free return policy</p>
            </div>
          </div>

          <div className="flex items-center gap-4 justify-center sm:justify-start">
            <div className="w-12 h-12 rounded-xl bg-brand-900/60 text-brand-400 flex items-center justify-center shrink-0">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-bold text-sm sm:text-base">Support 24/7</h4>
              <p className="text-xs text-gray-400">Dedicated customer care assistance</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-brand-500 text-white font-black flex items-center justify-center text-xl">
                FB
              </div>
              <span className="text-2xl font-black text-white tracking-tight">
                Fresh<span className="text-brand-400">Bazaar</span>
              </span>
            </Link>
            <p className="text-sm text-gray-400 max-w-sm leading-relaxed">
              India&apos;s beloved everyday online grocery supermarket. Quality staples, farm-fresh produce, and household essentials delivered right to your doorstep at unbeatable wholesale prices.
            </p>
            
            {/* App Coming Soon Banner */}
            <div className="p-4 bg-gray-800/80 border border-gray-700/60 rounded-xl inline-block max-w-sm">
              <div className="flex items-center gap-3">
                <Smartphone className="w-8 h-8 text-brand-400 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-brand-300 uppercase tracking-wide">
                    FreshBazaar Mobile App
                  </p>
                  <p className="text-xs text-gray-300">
                    Coming soon to Android Google Play and Apple App Store!
                  </p>
                </div>
              </div>
            </div>

            {/* Social Icons */}
            <div className="flex items-center gap-3 pt-2">
              <span className="text-xs text-gray-400 mr-2">Follow Us:</span>
              <a href="#" className="w-8 h-8 rounded-full bg-gray-800 hover:bg-brand-600 flex items-center justify-center text-gray-300 hover:text-white transition-colors" aria-label="Facebook">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-gray-800 hover:bg-brand-600 flex items-center justify-center text-gray-300 hover:text-white transition-colors" aria-label="Instagram">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-gray-800 hover:bg-brand-600 flex items-center justify-center text-gray-300 hover:text-white transition-colors" aria-label="Twitter">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-gray-800 hover:bg-brand-600 flex items-center justify-center text-gray-300 hover:text-white transition-colors" aria-label="LinkedIn">
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Categories */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Categories
            </h3>
            <ul className="space-y-2.5 text-sm">
              {categories.map((cat) => (
                <li key={cat.name}>
                  <Link
                    href={cat.href}
                    className="hover:text-brand-400 transition-colors text-gray-400"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="hover:text-brand-400 transition-colors text-gray-400">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/careers" className="hover:text-brand-400 transition-colors text-gray-400">
                  Careers
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-brand-400 transition-colors text-gray-400">
                  Fresh Blog
                </Link>
              </li>
              <li>
                <Link href="/partner" className="hover:text-brand-400 transition-colors text-gray-400">
                  Partner with Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Help & Policies */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Help &amp; Legal
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/orders" className="hover:text-brand-400 transition-colors text-gray-400">
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/faqs" className="hover:text-brand-400 transition-colors text-gray-400">
                  FAQs &amp; Help
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-brand-400 transition-colors text-gray-400">
                  Return Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-brand-400 transition-colors text-gray-400">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-brand-400 transition-colors text-gray-400">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Footer Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 mt-4 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
        <div>
          © 2026 FreshBazaar Retail Pvt. Ltd. All rights reserved.
        </div>

        {/* Accepted Payment Modes */}
        <div className="flex items-center gap-3">
          <span className="text-gray-400 font-medium">Payment Partners:</span>
          <div className="flex items-center gap-2 text-gray-300">
            <span className="inline-flex items-center gap-1 bg-gray-800 px-2 py-1 rounded text-[11px] font-semibold border border-gray-700">
              <Banknote className="w-3.5 h-3.5 text-emerald-400" /> COD
            </span>
            <span className="inline-flex items-center gap-1 bg-gray-800 px-2 py-1 rounded text-[11px] font-semibold border border-gray-700">
              <Smartphone className="w-3.5 h-3.5 text-blue-400" /> UPI
            </span>
            <span className="inline-flex items-center gap-1 bg-gray-800 px-2 py-1 rounded text-[11px] font-semibold border border-gray-700">
              <CreditCard className="w-3.5 h-3.5 text-amber-400" /> Cards &amp; NetBanking
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
