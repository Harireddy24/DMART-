'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import {
  User,
  Package,
  MapPin,
  ShieldCheck,
  FileText,
  LogOut,
  CheckCircle2,
  Lock,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';

export default function AccountPage() {
  const { user, isAdmin, signOut, switchDemoRole } = useAuth();

  const [fullName, setFullName] = useState(user?.full_name || 'Customer');
  const [phone, setPhone] = useState(user?.phone || '9876543210');
  const [isSaved, setIsSaved] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header Profile Card */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/80 shadow-xs flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <div className="w-20 h-20 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-black text-2xl border-4 border-white shadow-md shrink-0">
          {user?.full_name?.charAt(0) || user?.email?.charAt(0).toUpperCase() || 'U'}
        </div>

        <div className="flex-1 text-center sm:text-left min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1">
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">
              {user?.full_name || 'Customer'}
            </h1>
            <Badge variant={isAdmin ? 'warning' : 'success'}>
              {isAdmin ? 'Admin / Store Manager' : 'Verified Customer'}
            </Badge>
          </div>
          <p className="text-xs text-gray-500 font-mono">{user?.email || 'customer@freshbazaar.com'}</p>
          <p className="text-xs text-gray-400 mt-1">
            Member of FreshBazaar Supermarket club
          </p>
        </div>

        <button
          onClick={() => signOut()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Demo Role Switcher (For Evaluation and Testing) */}
      <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 shadow-xs">
        <div className="flex items-center gap-2.5 mb-2">
          <ShieldAlert className="w-5 h-5 text-amber-700" />
          <h2 className="text-sm font-black text-amber-900 uppercase tracking-wide">
            Demo Role Switcher
          </h2>
        </div>
        <p className="text-xs text-amber-800 mb-4 leading-relaxed">
          Switch between regular <b>Customer</b> role and elevated <b>Admin</b> role to test access permissions, store controls, and order handling.
        </p>

        <div className="flex flex-wrap gap-3">
          <Button
            size="sm"
            variant={!isAdmin ? 'primary' : 'outline'}
            onClick={() => switchDemoRole('customer')}
          >
            Switch to Customer Role
          </Button>

          <Button
            size="sm"
            variant={isAdmin ? 'primary' : 'outline'}
            onClick={() => switchDemoRole('admin')}
          >
            Switch to Admin Role
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Quick Links Menu */}
        <div className="space-y-3">
          <Link
            href="/orders"
            className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-200/80 shadow-xs hover:border-brand-300 transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900 group-hover:text-brand-600">
                  My Orders
                </p>
                <p className="text-[11px] text-gray-400">Track and view history</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-all" />
          </Link>

          <Link
            href="/cart"
            className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-200/80 shadow-xs hover:border-brand-300 transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent-50 text-accent-600 flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900 group-hover:text-brand-600">
                  Saved Addresses
                </p>
                <p className="text-[11px] text-gray-400">Manage delivery locations</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-all" />
          </Link>

          <Link
            href="/privacy"
            className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-200/80 shadow-xs hover:border-brand-300 transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900 group-hover:text-brand-600">
                  Privacy Policy
                </p>
                <p className="text-[11px] text-gray-400">Your data protection rights</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-all" />
          </Link>

          <Link
            href="/terms"
            className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-200/80 shadow-xs hover:border-brand-300 transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900 group-hover:text-brand-600">
                  Terms of Service
                </p>
                <p className="text-[11px] text-gray-400">Return &amp; refund guidelines</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-all" />
          </Link>
        </div>

        {/* Edit Profile Form */}
        <div className="md:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/80 shadow-xs">
          <h2 className="text-lg font-black text-gray-900 mb-1 flex items-center gap-2">
            <User className="w-5 h-5 text-brand-600" />
            Edit Profile Information
          </h2>
          <p className="text-xs text-gray-500 mb-6">
            Keep your contact details up-to-date for delivery notifications and invoice updates
          </p>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <Input
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Rahul Sharma"
              required
            />

            <Input
              label="Email Address"
              value={user?.email || 'customer@freshbazaar.com'}
              disabled
              helpText="Email address cannot be changed in demo mode"
            />

            <Input
              label="Primary Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 9876543210"
              required
            />

            {isSaved && (
              <p className="text-xs text-emerald-600 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Profile updated successfully!
              </p>
            )}

            <div className="pt-2">
              <Button type="submit" size="md">
                Save Changes
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
