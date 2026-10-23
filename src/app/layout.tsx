import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import { AuthProvider } from '@/context/AuthContext';

export const metadata: Metadata = {
  title: 'FreshBazaar – Online Supermarket, Grocery Delivery in India',
  description:
    'Shop for grocery, fresh fruits, vegetables, dairy, snacks, beverages, personal care and household products at the best prices. Free home delivery on orders above ₹499.',
  keywords:
    'online grocery, supermarket, grocery delivery India, fresh vegetables, dairy, FreshBazaar',
  openGraph: {
    title: 'FreshBazaar – Online Supermarket',
    description: 'Best prices on Groceries, Fresh Vegetables, Fruits, Dairy & Daily Essentials',
    type: 'website',
    locale: 'en_IN',
    siteName: 'FreshBazaar',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans bg-white text-gray-900 antialiased min-h-screen">
        <AuthProvider>
          <CartProvider>
            {children}
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
