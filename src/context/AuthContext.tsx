'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '@/types';
import { createClient } from '@/lib/supabase/client';
import { INITIAL_USER, INITIAL_ADMIN_USER } from '@/lib/mock-data';

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  isAdmin: boolean;
  signInWithEmail: (email: string, password?: string) => Promise<{ error?: string }>;
  signUpWithEmail: (email: string, password: string, fullName: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  switchDemoRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const DEMO_USER_KEY = 'freshbazaar_demo_user_v1';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function initAuth() {
      try {
        const supabase = createClient();
        if (supabase) {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            // Fetch profile
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .maybeSingle();

            if (profile) {
              setUser(profile);
              setIsLoading(false);
              return;
            }
          }
        }
      } catch {
        // Fallback to demo storage
      }

      // Check demo user preference in localStorage
      try {
        const savedDemo = localStorage.getItem(DEMO_USER_KEY);
        if (savedDemo === 'admin') {
          setUser(INITIAL_ADMIN_USER);
        } else if (savedDemo === 'guest') {
          setUser(null);
        } else {
          setUser(INITIAL_USER); // Default demo logged in customer
        }
      } catch {
        setUser(INITIAL_USER);
      } finally {
        setIsLoading(false);
      }
    }

    initAuth();
  }, []);

  const signInWithEmail = async (email: string, password?: string) => {
    setIsLoading(true);
    try {
      const supabase = createClient();
      if (supabase && password) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          setIsLoading(false);
          return { error: error.message };
        }
        if (data.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .maybeSingle();
          setUser(profile || {
            id: data.user.id,
            email: data.user.email!,
            full_name: data.user.user_metadata?.full_name || 'Customer',
            phone: '9876543210',
            role: 'customer',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
        }
        setIsLoading(false);
        return {};
      }
    } catch {
      // Demo fallback
    }

    // Demo sign in
    if (email.toLowerCase().includes('admin')) {
      setUser(INITIAL_ADMIN_USER);
      localStorage.setItem(DEMO_USER_KEY, 'admin');
    } else {
      setUser({
        ...INITIAL_USER,
        email,
        full_name: email.split('@')[0],
      });
      localStorage.setItem(DEMO_USER_KEY, 'customer');
    }
    setIsLoading(false);
    return {};
  };

  const signUpWithEmail = async (email: string, password: string, fullName: string) => {
    setIsLoading(true);
    try {
      const supabase = createClient();
      if (supabase) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, role: 'customer' },
          },
        });
        if (error) {
          setIsLoading(false);
          return { error: error.message };
        }
      }
    } catch {
      // Demo fallback
    }

    setUser({
      id: `u-${Date.now()}`,
      email,
      full_name: fullName,
      phone: '9876543210',
      role: 'customer',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    localStorage.setItem(DEMO_USER_KEY, 'customer');
    setIsLoading(false);
    return {};
  };

  const signOut = async () => {
    setIsLoading(true);
    try {
      const supabase = createClient();
      if (supabase) {
        await supabase.auth.signOut();
      }
    } catch {
      // Ignore
    }
    setUser(null);
    localStorage.setItem(DEMO_USER_KEY, 'guest');
    setIsLoading(false);
  };

  const switchDemoRole = (role: UserRole) => {
    if (role === 'admin') {
      setUser(INITIAL_ADMIN_USER);
      localStorage.setItem(DEMO_USER_KEY, 'admin');
    } else {
      setUser(INITIAL_USER);
      localStorage.setItem(DEMO_USER_KEY, 'customer');
    }
  };

  const isAdmin = user?.role === 'admin' || user?.role === 'store_manager';

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAdmin,
        signInWithEmail,
        signUpWithEmail,
        signOut,
        switchDemoRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
