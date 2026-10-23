'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  X,
  ChevronDown,
  Package,
  LogOut,
  ShieldAlert,
} from 'lucide-react';

export function Navbar() {
  const router = useRouter();
  const { user, isAdmin, signOut } = useAuth();
  const { items, setIsCartOpen } = useCart();

  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const totalCartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
      setIsMobileMenuOpen(false);
    }
  };

  const navCategories = [
    { name: 'All Products', href: '/products' },
    { name: 'Grocery & Staples', href: '/products?category=grocery-staples' },
    { name: 'Fresh Vegetables', href: '/products?category=fruits-vegetables' },
    { name: 'Dairy & Bakery', href: '/products?category=dairy-bakery' },
    { name: 'Snacks & Packaged Food', href: '/products?category=snacks-packaged-food' },
    { name: 'Beverages', href: '/products?category=beverages' },
    { name: 'Personal Care', href: '/products?category=personal-care' },
    { name: 'Home Care', href: '/products?category=home-care' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
      {/* Top Banner Notice */}
      <div className="bg-brand-700 text-white text-xs py-1.5 px-4 text-center font-medium flex items-center justify-center gap-2">
        <span>✨ Best Everyday Prices Guaranteed | Free Delivery on Orders Above ₹499!</span>
        <Link href="/products" className="underline font-bold hover:text-brand-100 hidden sm:inline">
          Shop Now
        </Link>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          {/* Logo & Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-gray-600 hover:text-brand-600 md:hidden"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-full bg-brand-600 flex items-center justify-center text-white font-extrabold text-xl shadow-md group-hover:bg-brand-700 transition-colors">
                FB
              </div>
              <div className="flex flex-col">
                <span className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight leading-none group-hover:text-brand-600 transition-colors">
                  Fresh<span className="text-brand-600">Bazaar</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-widest text-brand-700">
                  Daily Supermarket
                </span>
              </div>
            </Link>
          </div>

          {/* Search Bar - Center */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex-1 max-w-2xl mx-2 hidden sm:block"
          >
            <div className="relative">
              <input
                type="text"
                placeholder="Search for atta, dal, fresh vegetables, snacks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-24 py-2.5 text-sm rounded-full border border-gray-300 focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100 bg-gray-50/70"
              />
              <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold px-4 py-1.5 rounded-full transition-colors"
              >
                Search
              </button>
            </div>
          </form>

          {/* Right Action Icons: User & Cart */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            {/* User Dropdown */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
                  aria-expanded={isUserMenuOpen}
                >
                  <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-sm">
                    {user.full_name?.charAt(0) || user.email.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-semibold hidden md:inline truncate max-w-[120px]">
                    {user.full_name || user.email.split('@')[0]}
                  </span>
                  <ChevronDown className="w-4 h-4 text-gray-400 hidden md:inline" />
                </button>

                {isUserMenuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-hover border border-gray-100 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100"
                    onMouseLeave={() => setIsUserMenuOpen(false)}
                  >
                    <div className="px-4 py-2.5 border-b border-gray-100">
                      <p className="text-xs text-gray-500">Signed in as</p>
                      <p className="text-sm font-bold text-gray-900 truncate">
                        {user.full_name || 'Customer'}
                      </p>
                      <p className="text-xs text-gray-400 truncate">{user.email}</p>
                    </div>

                    <Link
                      href="/account"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-brand-50 hover:text-brand-700 transition-colors"
                    >
                      <User className="w-4 h-4" />
                      My Profile
                    </Link>

                    <Link
                      href="/orders"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-brand-50 hover:text-brand-700 transition-colors"
                    >
                      <Package className="w-4 h-4" />
                      My Orders
                    </Link>

                    {isAdmin && (
                      <Link
                        href="/account"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-amber-700 bg-amber-50/50 hover:bg-amber-100/70 transition-colors font-medium"
                      >
                        <ShieldAlert className="w-4 h-4" />
                        Admin Mode Active
                      </Link>
                    )}

                    <div className="border-t border-gray-100 my-1" />

                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        signOut();
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/auth/login"
                  className="text-sm font-semibold text-gray-700 hover:text-brand-600 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  Log In
                </Link>
                <Link
                  href="/auth/signup"
                  className="text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white px-3.5 py-1.5 rounded-lg shadow-sm transition-colors hidden sm:inline-block"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2 bg-brand-50 hover:bg-brand-100 text-brand-700 px-3 py-2 rounded-xl transition-all font-semibold text-sm border border-brand-200"
              aria-label="View shopping cart"
            >
              <ShoppingCart className="w-5 h-5 text-brand-600" />
              <span className="hidden sm:inline">Cart</span>
              {totalCartCount > 0 && (
                <span className="bg-accent-600 text-white text-xs font-black px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                  {totalCartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <form onSubmit={handleSearchSubmit} className="pb-3 sm:hidden">
          <div className="relative">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-20 py-2 text-sm rounded-full border border-gray-300 focus:outline-none focus:border-brand-600 bg-gray-50"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <button
              type="submit"
              className="absolute right-1 top-1/2 -translate-y-1/2 bg-brand-600 text-white text-xs font-semibold px-3 py-1 rounded-full"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Navigation Quick Links Strip */}
      <nav className="bg-gray-50 border-t border-gray-200 hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ul className="flex items-center space-x-6 overflow-x-auto py-2.5 text-xs sm:text-sm font-semibold text-gray-700 whitespace-nowrap">
            {navCategories.map((item) => (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className="hover:text-brand-600 transition-colors py-1"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Mobile Drawer Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 pt-3 pb-6 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-gray-400 px-2">
            Categories
          </div>
          <div className="grid grid-cols-2 gap-2">
            {navCategories.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-sm font-medium text-gray-700 hover:text-brand-600 px-3 py-2 rounded-lg bg-gray-50 hover:bg-brand-50"
              >
                {item.name}
              </Link>
            ))}
          </div>

          <div className="border-t border-gray-100 pt-3">
            {user ? (
              <div className="space-y-2">
                <Link
                  href="/account"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 text-sm font-medium text-gray-700 px-3 py-2"
                >
                  <User className="w-4 h-4 text-brand-600" /> My Profile
                </Link>
                <Link
                  href="/orders"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 text-sm font-medium text-gray-700 px-3 py-2"
                >
                  <Package className="w-4 h-4 text-brand-600" /> My Orders
                </Link>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    signOut();
                  }}
                  className="flex w-full items-center gap-2 text-sm font-medium text-red-600 px-3 py-2"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2 pt-1">
                <Link
                  href="/auth/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full text-center py-2 text-sm font-semibold border border-gray-300 rounded-lg text-gray-700"
                >
                  Log In
                </Link>
                <Link
                  href="/auth/signup"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full text-center py-2 text-sm font-semibold bg-brand-600 text-white rounded-lg shadow-sm"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
