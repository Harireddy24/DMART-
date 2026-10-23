'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ToastProvider } from '@/components/ui/Toast';
import {
  LayoutDashboard,
  Package,
  Grid,
  ShoppingCart,
  Warehouse,
  Tag,
  Users,
  Settings,
  Menu,
  X,
  LogOut,
  Store,
  ChevronRight,
  ShieldCheck,
  Bell,
} from 'lucide-react';
import { Spinner } from '@/components/ui/Spinner';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard, exact: true },
  { name: 'Products', href: '/admin/products', icon: Package },
  { name: 'Categories', href: '/admin/categories', icon: Grid },
  { name: 'Orders', href: '/admin/orders', icon: ShoppingCart },
  { name: 'Inventory', href: '/admin/inventory', icon: Warehouse },
  { name: 'Offers', href: '/admin/offers', icon: Tag },
  { name: 'Customers', href: '/admin/customers', icon: Users },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, isLoading, signOut, switchDemoRole } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAdmin) {
      router.push('/auth/login?redirect=/admin');
    }
  }, [isAdmin, isLoading, router]);

  // Close mobile menu on page transition
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <Spinner size="lg" className="text-brand-600 mb-4" />
        <p className="text-slate-600 text-sm font-medium">Verifying admin credentials...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl shadow-md border border-slate-200 max-w-md w-full text-center">
          <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Admin Access Required</h2>
          <p className="text-sm text-slate-600 mb-6">
            You must be logged in with administrator privileges to access this area.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => switchDemoRole('admin')}
              className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Switch to Demo Admin
            </button>
            <Link
              href="/auth/login?redirect=/admin"
              className="px-4 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors"
            >
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isLinkActive = (item: NavItem) => {
    if (item.exact) {
      return pathname === item.href;
    }
    return pathname.startsWith(item.href);
  };

  return (
    <ToastProvider>
      <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row text-slate-800">
        {/* Mobile Header */}
        <header className="lg:hidden bg-brand-700 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-40 shadow-sm">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center font-black text-white text-base">
              FB
            </div>
            <div>
              <span className="font-bold text-base tracking-tight">FreshBazaar</span>
              <span className="ml-1.5 text-[10px] bg-amber-400 text-brand-950 font-bold px-1.5 py-0.5 rounded">
                ADMIN
              </span>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white focus:outline-none"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </header>

        {/* Sidebar Overlay for Mobile */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 text-slate-200 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-auto ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Brand Header */}
          <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800 bg-slate-950">
            <Link href="/admin" className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center font-black text-white shadow-sm">
                FB
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-white text-base tracking-tight">FreshBazaar</span>
                <span className="text-[10px] uppercase tracking-wider text-brand-400 font-semibold">
                  Admin Central
                </span>
              </div>
            </Link>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Admin Info Pill */}
          <div className="px-4 py-3 mx-3 my-3 bg-slate-800/80 rounded-lg border border-slate-700/60 flex items-center space-x-3">
            <div className="w-9 h-9 rounded-full bg-brand-500/20 text-brand-400 flex items-center justify-center font-bold text-sm shrink-0 border border-brand-500/30">
              {user?.full_name ? user.full_name[0].toUpperCase() : 'A'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">
                {user?.full_name || 'Admin User'}
              </p>
              <p className="text-[11px] text-slate-400 truncate capitalize">
                {user?.role?.replace('_', ' ') || 'Store Manager'}
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
            <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Management
            </div>
            {NAV_ITEMS.map((item) => {
              const active = isLinkActive(item);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-brand-600 text-white font-semibold shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`}
                    />
                    <span>{item.name}</span>
                  </div>
                  {active && <ChevronRight className="w-3.5 h-3.5 opacity-80" />}
                </Link>
              );
            })}
          </nav>

          {/* Storefront Link & Signout */}
          <div className="p-3 border-t border-slate-800 space-y-1 bg-slate-950/60">
            <Link
              href="/"
              target="_blank"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <Store className="w-4 h-4 text-slate-400" />
              <span>Customer Storefront ↗</span>
            </Link>
            <button
              onClick={() => signOut()}
              className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 transition-colors text-left"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Content Container */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          {/* Top Header Bar */}
          <header className="hidden lg:flex h-16 bg-white border-b border-slate-200 px-8 items-center justify-between sticky top-0 z-30 shadow-subtle">
            <div className="flex items-center space-x-3">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">Admin Panel</h1>
              <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Store
              </span>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <span className="text-xs font-semibold text-slate-900 block">
                  {user?.full_name || 'Admin'}
                </span>
                <span className="text-[11px] text-slate-500 block">
                  {user?.email || 'admin@freshbazaar.local'}
                </span>
              </div>
              <button
                onClick={() => signOut()}
                className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-rose-600 transition-colors flex items-center space-x-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          </header>

          {/* Page Body */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}
