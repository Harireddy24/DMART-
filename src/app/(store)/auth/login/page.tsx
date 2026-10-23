'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { Mail, Lock, AlertCircle, Sparkles, ShieldAlert, UserCheck } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { signInWithEmail } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter your email and password');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    const res = await signInWithEmail(email, password);
    setIsLoading(false);

    if (res.error) {
      setErrorMsg(res.error);
    } else {
      router.push('/products');
    }
  };

  const handleQuickLogin = async (role: 'customer' | 'admin') => {
    setIsLoading(true);
    setErrorMsg(null);
    const demoEmail =
      role === 'admin' ? 'admin@freshbazaar.com' : 'customer@freshbazaar.com';
    setEmail(demoEmail);
    setPassword('demo123456');

    const res = await signInWithEmail(demoEmail, 'demo123456');
    setIsLoading(false);
    if (res.error) {
      setErrorMsg(res.error);
    } else {
      router.push('/products');
    }
  };

  return (
    <div className="max-w-md mx-auto my-8 sm:my-16">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/80 shadow-card space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-brand-600 text-white font-black flex items-center justify-center text-xl mx-auto shadow-md">
            FB
          </div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            Welcome to FreshBazaar
          </h1>
          <p className="text-xs text-gray-500">
            Sign in to manage your grocery orders, saved cart and addresses
          </p>
        </div>

        {/* Demo Fast Login Bar */}
        <div className="p-4 bg-brand-50/80 border border-brand-100 rounded-2xl space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-brand-800">
            <Sparkles className="w-3.5 h-3.5 text-brand-600" />
            <span>Instant Demo Quick-Login:</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleQuickLogin('customer')}
              className="flex items-center justify-center gap-1.5 py-2 px-3 bg-white text-brand-700 hover:bg-brand-100/60 border border-brand-200 rounded-xl text-xs font-bold transition-colors"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Customer</span>
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleQuickLogin('admin')}
              className="flex items-center justify-center gap-1.5 py-2 px-3 bg-amber-50 text-amber-800 hover:bg-amber-100/70 border border-amber-300 rounded-xl text-xs font-bold transition-colors"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
              <span>Admin</span>
            </button>
          </div>
        </div>

        {/* Standard Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            required
            leftAddon={<Mail className="w-4 h-4" />}
          />

          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            leftAddon={<Lock className="w-4 h-4" />}
          />

          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <Button type="submit" isLoading={isLoading} className="w-full py-3">
            Sign In
          </Button>
        </form>

        {/* Footer Link */}
        <div className="text-center text-xs text-gray-500 pt-2 border-t border-gray-100">
          Don&apos;t have an account yet?{' '}
          <Link
            href="/auth/signup"
            className="font-bold text-brand-600 hover:text-brand-800 underline ml-1"
          >
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
}
