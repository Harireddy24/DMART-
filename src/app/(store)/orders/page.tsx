'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import { Order } from '@/types';
import { formatCurrency, formatISTDate } from '@/lib/utils';
import Badge from '@/components/ui/Badge';
import Spinner from '@/components/ui/Spinner';
import {
  Package,
  Calendar,
  ChevronRight,
  ShoppingBag,
  ArrowRight,
  Truck,
  RotateCcw,
} from 'lucide-react';

export default function MyOrdersPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await fetch('/api/orders');
        const data = await res.json();
        if (data.orders) {
          setOrders(data.orders);
        }
      } catch (err) {
        console.error('Failed to load orders', err);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, [user]);

  if (authLoading || loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" />
        <p className="text-sm font-semibold text-gray-500">Loading your orders...</p>
      </div>
    );
  }

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'confirmed':
        return <Badge variant="success">Confirmed</Badge>;
      case 'processing':
        return <Badge variant="warning">Packing Essentials</Badge>;
      case 'shipped':
        return <Badge variant="default">Out for Delivery</Badge>;
      case 'delivered':
        return <Badge variant="success">Delivered</Badge>;
      case 'cancelled':
        return <Badge variant="error">Cancelled</Badge>;
      case 'return_requested':
        return <Badge variant="warning">Return Requested</Badge>;
      case 'returned':
        return <Badge variant="outline">Returned</Badge>;
      default:
        return <Badge variant="default">{status}</Badge>;
    }
  };

  if (!orders || orders.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center bg-white p-8 rounded-3xl border border-gray-200/80 shadow-xs">
        <div className="w-20 h-20 bg-brand-50 rounded-full flex items-center justify-center text-brand-600 mx-auto mb-4">
          <Package className="w-10 h-10" />
        </div>
        <h1 className="text-2xl font-black text-gray-900 mb-2">No orders placed yet</h1>
        <p className="text-sm text-gray-500 mb-6">
          You haven&apos;t placed any grocery orders with us yet. Stock up your pantry with fresh items today!
        </p>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-colors"
        >
          <span>Start Shopping</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="border-b border-gray-200 pb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            My Orders
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 font-medium">
            Track and manage your current and previous grocery deliveries
          </p>
        </div>
        <span className="text-xs font-bold bg-brand-50 text-brand-700 px-3 py-1 rounded-full border border-brand-200">
          {orders.length} {orders.length === 1 ? 'Order' : 'Orders'}
        </span>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {orders.map((order) => {
          const itemCount = order.order_items?.reduce((sum, it) => sum + it.quantity, 0) || 0;

          return (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 shadow-xs hover:border-brand-200 transition-all flex flex-col gap-4"
            >
              {/* Order Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <span className="text-sm sm:text-base font-extrabold text-gray-900">
                    #{order.order_number}
                  </span>
                  {getStatusBadge(order.status)}
                </div>

                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Placed on {formatISTDate(order.created_at)}</span>
                </div>
              </div>

              {/* Items Preview & Total */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                {/* Images thumbnails */}
                <div className="flex items-center gap-2 overflow-x-auto max-w-md py-1">
                  {order.order_items?.slice(0, 4).map((it) => (
                    <div
                      key={it.id}
                      className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-50 border border-gray-100 shrink-0"
                      title={it.product_name}
                    >
                      <Image
                        src={it.product_image || '/placeholder.png'}
                        alt={it.product_name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                  {order.order_items && order.order_items.length > 4 && (
                    <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500 shrink-0">
                      +{order.order_items.length - 4}
                    </div>
                  )}
                </div>

                {/* Amount & CTA */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-0 border-gray-100">
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-gray-400">Total ({itemCount} items)</p>
                    <p className="text-base sm:text-lg font-black text-brand-700">
                      {formatCurrency(order.total_amount)}
                    </p>
                  </div>

                  <Link
                    href={`/orders/${order.order_number}`}
                    className="inline-flex items-center gap-1.5 bg-brand-50 hover:bg-brand-100 text-brand-700 font-bold px-4 py-2 rounded-xl text-xs transition-colors border border-brand-200"
                  >
                    <span>View Details</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
