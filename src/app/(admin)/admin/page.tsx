'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardStats, Order, OrderStatus } from '@/types';
import { formatCurrency, formatISTDate } from '@/lib/utils';
import { Spinner } from '@/components/ui/Spinner';
import {
  TrendingUp,
  ShoppingBag,
  Users,
  Package,
  Clock,
  RotateCcw,
  AlertTriangle,
  ArrowUpRight,
  Eye,
  ArrowUpDown,
  RefreshCw,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Sorting state for recent orders
  const [orderSortField, setOrderSortField] = useState<keyof Order>('created_at');
  const [orderSortAsc, setOrderSortAsc] = useState(false);

  // Sorting state for top selling products
  const [productSortField, setProductSortField] = useState<'name' | 'units_sold' | 'total_revenue'>('units_sold');
  const [productSortAsc, setProductSortAsc] = useState(false);

  const fetchStats = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/stats');
      if (!res.ok) {
        throw new Error('Failed to load dashboard data');
      }
      const data = await res.json();
      setStats(data);
    } catch (err: any) {
      setError(err.message || 'Unable to connect to admin API');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const getStatusBadge = (status: OrderStatus) => {
    const styles: Record<OrderStatus, string> = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      confirmed: 'bg-blue-100 text-blue-800 border-blue-200',
      processing: 'bg-purple-100 text-purple-800 border-purple-200',
      shipped: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      delivered: 'bg-green-100 text-green-800 border-green-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200',
      return_requested: 'bg-orange-100 text-orange-800 border-orange-200',
      returned: 'bg-amber-100 text-amber-800 border-amber-200',
    };

    return (
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${
          styles[status] || 'bg-slate-100 text-slate-800 border-slate-200'
        }`}
      >
        {status.replace('_', ' ')}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Spinner size="lg" className="text-brand-600 mb-3" />
        <p className="text-slate-500 text-sm">Loading FreshBazaar analytics...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center my-8">
        <AlertTriangle className="w-8 h-8 text-red-600 mx-auto mb-2" />
        <h3 className="text-base font-semibold text-red-900 mb-1">Failed to Load Dashboard</h3>
        <p className="text-sm text-red-700 mb-4">{error || 'Unknown error occurred'}</p>
        <button
          onClick={fetchStats}
          className="inline-flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  // Sorted orders
  const sortedOrders = [...(stats.recentOrders || [])].sort((a, b) => {
    let aVal = a[orderSortField] ?? '';
    let bVal = b[orderSortField] ?? '';
    if (orderSortField === 'total_amount') {
      return orderSortAsc ? Number(aVal) - Number(bVal) : Number(bVal) - Number(aVal);
    }
    if (aVal < bVal) return orderSortAsc ? -1 : 1;
    if (aVal > bVal) return orderSortAsc ? 1 : -1;
    return 0;
  });

  // Sorted top products
  const sortedTopProducts = [...(stats.topSellingProducts || [])].sort((a, b) => {
    const aVal = a[productSortField];
    const bVal = b[productSortField];
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return productSortAsc ? aVal - bVal : bVal - aVal;
    }
    return productSortAsc
      ? String(aVal).localeCompare(String(bVal))
      : String(bVal).localeCompare(String(aVal));
  });

  // SVG Chart Calculations
  const dailySales = stats.dailySales || [];
  const maxSale = Math.max(...dailySales.map((d) => d.sales), 1000);
  const chartHeight = 180;
  const chartWidth = 500;
  const barWidth = 36;
  const gap = (chartWidth - dailySales.length * barWidth) / (dailySales.length + 1);

  return (
    <div className="space-y-6">
      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Overview & Performance</h2>
          <p className="text-sm text-slate-500">Live operational data, sales metrics and alerts</p>
        </div>
        <button
          onClick={fetchStats}
          className="self-start sm:self-auto inline-flex items-center space-x-2 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg text-xs font-semibold shadow-subtle transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* 4 Key Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Total Revenue</p>
            <h3 className="text-2xl font-black text-slate-900">{formatCurrency(stats.totalRevenue)}</h3>
            <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1 font-medium">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Paid & Valid Orders</span>
            </p>
          </div>
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center shrink-0 border border-emerald-100">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Total Orders</p>
            <h3 className="text-2xl font-black text-slate-900">{stats.totalOrders}</h3>
            <p className="text-xs text-slate-500 mt-1">Processed till date</p>
          </div>
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0 border border-blue-100">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

        {/* Total Customers */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Total Customers</p>
            <h3 className="text-2xl font-black text-slate-900">{stats.totalCustomers}</h3>
            <p className="text-xs text-slate-500 mt-1">Registered accounts</p>
          </div>
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center shrink-0 border border-purple-100">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Total Products */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Catalog Products</p>
            <h3 className="text-2xl font-black text-slate-900">{stats.totalProducts}</h3>
            <p className="text-xs text-slate-500 mt-1">Active grocery items</p>
          </div>
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center shrink-0 border border-amber-100">
            <Package className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* 3 Operational Alert Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Pending Orders Alert */}
        <Link
          href="/admin/orders?status=pending"
          className="bg-amber-50 border border-amber-200 hover:border-amber-300 rounded-xl p-4 flex items-center justify-between transition-shadow hover:shadow-sm"
        >
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-amber-800 uppercase tracking-wider">Pending Orders</p>
              <h4 className="text-xl font-bold text-amber-950">{stats.pendingOrdersCount}</h4>
            </div>
          </div>
          <span className="text-xs font-semibold text-amber-700 bg-amber-100/70 px-2.5 py-1 rounded-md">
            Review →
          </span>
        </Link>

        {/* Return Requests Alert */}
        <Link
          href="/admin/orders?status=return_requested"
          className="bg-orange-50 border border-orange-200 hover:border-orange-300 rounded-xl p-4 flex items-center justify-between transition-shadow hover:shadow-sm"
        >
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-lg bg-orange-100 text-orange-700 flex items-center justify-center">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-orange-800 uppercase tracking-wider">Return Requests</p>
              <h4 className="text-xl font-bold text-orange-950">{stats.returnRequestsCount}</h4>
            </div>
          </div>
          <span className="text-xs font-semibold text-orange-700 bg-orange-100/70 px-2.5 py-1 rounded-md">
            Resolve →
          </span>
        </Link>

        {/* Low Stock Items Alert */}
        <Link
          href="/admin/inventory?filter=low_stock"
          className="bg-red-50 border border-red-200 hover:border-red-300 rounded-xl p-4 flex items-center justify-between transition-shadow hover:shadow-sm"
        >
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-lg bg-red-100 text-red-700 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-red-800 uppercase tracking-wider">Low Stock Items</p>
              <h4 className="text-xl font-bold text-red-950">{stats.lowStockCount}</h4>
            </div>
          </div>
          <span className="text-xs font-semibold text-red-700 bg-red-100/70 px-2.5 py-1 rounded-md">
            Restock →
          </span>
        </Link>
      </div>

      {/* Daily Sales Bar Chart (Clean SVG) */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-slate-100 gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">7-Day Sales Trend</h3>
            <p className="text-xs text-slate-500">Daily gross revenue and order frequency</p>
          </div>
          <div className="flex items-center space-x-4 text-xs">
            <span className="flex items-center gap-1.5 text-slate-600">
              <span className="w-3 h-3 bg-brand-500 rounded-sm" /> Gross Sales (₹)
            </span>
          </div>
        </div>

        {/* Responsive SVG Chart */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[480px]">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight + 40}`} className="w-full h-52">
              {/* Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
                const y = chartHeight - pct * (chartHeight - 30);
                const value = Math.round(pct * maxSale);
                return (
                  <g key={idx}>
                    <line
                      x1="40"
                      y1={y}
                      x2={chartWidth - 10}
                      y2={y}
                      stroke="#f1f5f9"
                      strokeDasharray="4"
                    />
                    <text x="35" y={y + 3} textAnchor="end" fontSize="10" fill="#94a3b8">
                      ₹{value >= 1000 ? `${Math.round(value / 1000)}k` : value}
                    </text>
                  </g>
                );
              })}

              {/* Bars */}
              {dailySales.map((item, idx) => {
                const x = 50 + idx * (barWidth + gap);
                const barHeight = Math.max(8, (item.sales / maxSale) * (chartHeight - 30));
                const y = chartHeight - barHeight;

                return (
                  <g key={item.date} className="group cursor-pointer">
                    {/* Bar rectangle */}
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      rx="4"
                      className="fill-brand-500 hover:fill-brand-600 transition-colors"
                    />
                    {/* Sales Value on Top of Bar */}
                    <text
                      x={x + barWidth / 2}
                      y={y - 6}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="bold"
                      fill="#0f172a"
                    >
                      ₹{item.sales}
                    </text>
                    {/* Date Label */}
                    <text
                      x={x + barWidth / 2}
                      y={chartHeight + 20}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="600"
                      fill="#64748b"
                    >
                      {item.date}
                    </text>
                    {/* Orders count label */}
                    <text
                      x={x + barWidth / 2}
                      y={chartHeight + 33}
                      textAnchor="middle"
                      fontSize="9"
                      fill="#94a3b8"
                    >
                      {item.orders} orders
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Top Selling Products & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 5 Selling Products */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-subtle overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Top Selling Products</h3>
              <p className="text-xs text-slate-500">Highest volume performers</p>
            </div>
            <Link
              href="/admin/products"
              className="text-xs text-brand-600 font-semibold hover:underline"
            >
              View All Products →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-semibold">
                <tr>
                  <th
                    className="px-4 py-3 cursor-pointer hover:bg-slate-100"
                    onClick={() => {
                      if (productSortField === 'name') setProductSortAsc(!productSortAsc);
                      else {
                        setProductSortField('name');
                        setProductSortAsc(true);
                      }
                    }}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Product</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th
                    className="px-4 py-3 cursor-pointer hover:bg-slate-100 text-right"
                    onClick={() => {
                      if (productSortField === 'units_sold') setProductSortAsc(!productSortAsc);
                      else {
                        setProductSortField('units_sold');
                        setProductSortAsc(false);
                      }
                    }}
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>Units Sold</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th
                    className="px-4 py-3 cursor-pointer hover:bg-slate-100 text-right"
                    onClick={() => {
                      if (productSortField === 'total_revenue') setProductSortAsc(!productSortAsc);
                      else {
                        setProductSortField('total_revenue');
                        setProductSortAsc(false);
                      }
                    }}
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>Revenue</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedTopProducts.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-xs text-slate-400">
                      No sales data available yet
                    </td>
                  </tr>
                ) : (
                  sortedTopProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center space-x-3">
                          {p.image_url ? (
                            <img
                              src={p.image_url}
                              alt={p.name}
                              className="w-10 h-10 object-contain rounded bg-white p-0.5 border border-slate-200"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded bg-slate-100 flex items-center justify-center text-slate-400">
                              <Package className="w-5 h-5" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800 truncate max-w-[200px]">
                              {p.name}
                            </p>
                            <p className="text-[11px] text-slate-400 font-mono">{p.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-700">
                        {p.units_sold}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-slate-900">
                        {formatCurrency(p.total_revenue)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-subtle overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Recent Orders</h3>
              <p className="text-xs text-slate-500">Latest customer checkouts</p>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs text-brand-600 font-semibold hover:underline"
            >
              All Orders →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-semibold">
                <tr>
                  <th
                    className="px-4 py-3 cursor-pointer hover:bg-slate-100"
                    onClick={() => {
                      setOrderSortField('order_number');
                      setOrderSortAsc(!orderSortAsc);
                    }}
                  >
                    Order #
                  </th>
                  <th className="px-4 py-3">Customer</th>
                  <th
                    className="px-4 py-3 cursor-pointer hover:bg-slate-100 text-right"
                    onClick={() => {
                      setOrderSortField('total_amount');
                      setOrderSortAsc(!orderSortAsc);
                    }}
                  >
                    Total
                  </th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-400">
                      No recent orders found
                    </td>
                  </tr>
                ) : (
                  sortedOrders.slice(0, 5).map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/orders/${order.order_number}`}
                          className="font-mono font-bold text-xs text-brand-700 hover:underline"
                        >
                          {order.order_number}
                        </Link>
                        <p className="text-[11px] text-slate-400">{formatISTDate(order.created_at)}</p>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {order.recipient_name}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-slate-900">
                        {formatCurrency(order.total_amount)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {getStatusBadge(order.status)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/admin/orders/${order.order_number}`}
                          className="p-1.5 text-slate-500 hover:text-brand-600 hover:bg-slate-100 rounded inline-flex items-center"
                          title="View Order Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
