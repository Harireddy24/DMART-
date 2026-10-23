'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { Product, Category } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';
import { Spinner } from '@/components/ui/Spinner';
import { Modal } from '@/components/ui/Modal';
import {
  Package,
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ArrowUpDown,
  Filter,
  Eye,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');

  // Sorting
  const [sortField, setSortField] = useState<keyof Product>('name');
  const [sortAsc, setSortAsc] = useState(true);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Delete modal state
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { success, error } = useToast();

  const fetchProductsAndCategories = async () => {
    setIsLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch('/api/admin/products'),
        fetch('/api/products?categories=true').catch(() => null),
      ]);

      if (!prodRes.ok) throw new Error('Failed to fetch products');
      const prodData = await prodRes.json();
      setProducts(Array.isArray(prodData) ? prodData : prodData.products || []);

      if (catRes && catRes.ok) {
        const catData = await catRes.json();
        setCategories(catData.categories || []);
      }
    } catch (err: any) {
      error(err.message || 'Error loading products catalog');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProductsAndCategories();
  }, []);

  const handleToggleActive = async (product: Product) => {
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !product.is_active }),
      });

      if (!res.ok) throw new Error('Failed to update product status');
      const updated = await res.json();

      setProducts((prev) => prev.map((p) => (p.id === product.id ? updated : p)));
      success(
        `Product marked as ${updated.is_active ? 'Active' : 'Inactive'} successfully`
      );
    } catch (err: any) {
      error(err.message || 'Error toggling product status');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!productToDelete) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${productToDelete.id}?hard=true`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to delete product');

      setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id));
      success(`Product "${productToDelete.name}" deleted successfully`);
      setProductToDelete(null);
    } catch (err: any) {
      error(err.message || 'Error deleting product');
    } finally {
      setIsDeleting(false);
    }
  };

  // Filtered and Sorted products
  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q)
      );
    }

    if (selectedCategory !== 'all') {
      result = result.filter((p) => p.category_id === selectedCategory);
    }

    if (stockFilter === 'low') {
      result = result.filter((p) => p.stock_quantity <= p.low_stock_threshold && p.stock_quantity > 0);
    } else if (stockFilter === 'out') {
      result = result.filter((p) => p.stock_quantity === 0);
    }

    result.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortAsc ? aVal - bVal : bVal - aVal;
      }
      return sortAsc
        ? String(aVal ?? '').localeCompare(String(bVal ?? ''))
        : String(bVal ?? '').localeCompare(String(aVal ?? ''));
    });

    return result;
  }, [products, searchQuery, selectedCategory, stockFilter, sortField, sortAsc]);

  // Pagination slices
  const totalPages = Math.ceil(filteredProducts.length / pageSize) || 1;
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, currentPage, pageSize]);

  const handleSort = (field: keyof Product) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Products Catalog</h2>
          <p className="text-sm text-slate-500">
            Manage your grocery inventory, prices, and status ({products.length} Total SKUs)
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={fetchProductsAndCategories}
            className="p-2 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg text-slate-600 transition-colors"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center space-x-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-semibold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-subtle flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search by product name, SKU or barcode..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Stock Filter */}
          <select
            value={stockFilter}
            onChange={(e) => {
              setStockFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
          >
            <option value="all">All Stock Status</option>
            <option value="low">Low Stock Only</option>
            <option value="out">Out of Stock Only</option>
          </select>
        </div>
      </div>

      {/* Products Table Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-subtle overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Spinner size="lg" className="text-brand-600 mb-3" />
            <p className="text-slate-500 text-sm">Loading grocery products...</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-semibold">
                  <tr>
                    <th className="px-4 py-3.5">Image</th>
                    <th
                      className="px-4 py-3.5 cursor-pointer hover:bg-slate-100"
                      onClick={() => handleSort('name')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Product Name</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>
                    <th
                      className="px-4 py-3.5 cursor-pointer hover:bg-slate-100"
                      onClick={() => handleSort('sku')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>SKU</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>
                    <th
                      className="px-4 py-3.5 cursor-pointer hover:bg-slate-100 text-right"
                      onClick={() => handleSort('original_price')}
                    >
                      <div className="flex items-center justify-end space-x-1">
                        <span>MRP</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>
                    <th
                      className="px-4 py-3.5 cursor-pointer hover:bg-slate-100 text-right"
                      onClick={() => handleSort('selling_price')}
                    >
                      <div className="flex items-center justify-end space-x-1">
                        <span>Our Price</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>
                    <th className="px-4 py-3.5 text-center">Discount</th>
                    <th
                      className="px-4 py-3.5 cursor-pointer hover:bg-slate-100 text-center"
                      onClick={() => handleSort('stock_quantity')}
                    >
                      <div className="flex items-center justify-center space-x-1">
                        <span>Stock</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>
                    <th className="px-4 py-3.5 text-center">Status</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedProducts.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-12 text-center text-sm text-slate-500">
                        No products match your search or filter criteria.
                      </td>
                    </tr>
                  ) : (
                    paginatedProducts.map((product) => {
                      const isOutOfStock = product.stock_quantity === 0;
                      const isLowStock =
                        product.stock_quantity <= product.low_stock_threshold && !isOutOfStock;

                      const rowBg = isOutOfStock
                        ? 'bg-red-50/60 hover:bg-red-50'
                        : isLowStock
                        ? 'bg-amber-50/60 hover:bg-amber-50'
                        : 'hover:bg-slate-50/60';

                      return (
                        <tr key={product.id} className={`${rowBg} transition-colors`}>
                          {/* Image */}
                          <td className="px-4 py-3">
                            <div className="w-12 h-12 rounded-lg bg-white border border-slate-200 overflow-hidden flex items-center justify-center p-0.5">
                              {product.image_url ? (
                                <img
                                  src={product.image_url}
                                  alt={product.name}
                                  className="w-full h-full object-contain"
                                />
                              ) : (
                                <Package className="w-6 h-6 text-slate-400" />
                              )}
                            </div>
                          </td>

                          {/* Name & Unit */}
                          <td className="px-4 py-3">
                            <div className="font-semibold text-slate-900 leading-snug">
                              {product.name}
                            </div>
                            <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                              <span className="font-medium bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-[11px]">
                                {product.unit}
                              </span>
                              {product.is_featured && (
                                <span className="bg-purple-100 text-purple-700 font-bold px-1.5 py-0.5 rounded text-[10px]">
                                  Featured
                                </span>
                              )}
                              {product.is_best_seller && (
                                <span className="bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded text-[10px]">
                                  Best Seller
                                </span>
                              )}
                            </div>
                          </td>

                          {/* SKU */}
                          <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-600">
                            {product.sku}
                          </td>

                          {/* MRP */}
                          <td className="px-4 py-3 text-right text-slate-400 line-through text-xs font-medium">
                            {formatCurrency(product.original_price)}
                          </td>

                          {/* Selling Price */}
                          <td className="px-4 py-3 text-right font-bold text-slate-900 text-sm">
                            {formatCurrency(product.selling_price)}
                          </td>

                          {/* Discount % */}
                          <td className="px-4 py-3 text-center">
                            {product.discount_percentage ? (
                              <span className="inline-block bg-emerald-100 text-emerald-800 font-bold text-xs px-2 py-0.5 rounded-full">
                                {product.discount_percentage}% OFF
                              </span>
                            ) : (
                              <span className="text-xs text-slate-400">-</span>
                            )}
                          </td>

                          {/* Stock Quantity */}
                          <td className="px-4 py-3 text-center">
                            {isOutOfStock ? (
                              <span className="inline-flex items-center gap-1 font-bold text-xs text-red-600 bg-red-100 px-2.5 py-1 rounded-full">
                                <AlertTriangle className="w-3.5 h-3.5" /> Out of stock
                              </span>
                            ) : isLowStock ? (
                              <span className="inline-flex items-center gap-1 font-bold text-xs text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full">
                                <AlertTriangle className="w-3.5 h-3.5" /> Low: {product.stock_quantity} left
                              </span>
                            ) : (
                              <span className="font-semibold text-slate-700 text-xs">
                                {product.stock_quantity}
                              </span>
                            )}
                          </td>

                          {/* Status */}
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => handleToggleActive(product)}
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border transition-all ${
                                product.is_active
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                  : 'bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200'
                              }`}
                              title="Click to toggle active status"
                            >
                              {product.is_active ? (
                                <>
                                  <CheckCircle className="w-3 h-3 text-emerald-600" /> Active
                                </>
                              ) : (
                                <>
                                  <XCircle className="w-3 h-3 text-slate-400" /> Inactive
                                </>
                              )}
                            </button>
                          </td>

                          {/* Actions */}
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <Link
                                href={`/admin/products/${product.id}/edit`}
                                className="p-1.5 text-slate-500 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                                title="Edit Product"
                              >
                                <Edit2 className="w-4 h-4" />
                              </Link>
                              <button
                                onClick={() => setProductToDelete(product)}
                                className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete Product"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="p-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50/50">
              <span className="text-xs text-slate-500">
                Showing{' '}
                <span className="font-semibold text-slate-700">
                  {filteredProducts.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
                </span>{' '}
                to{' '}
                <span className="font-semibold text-slate-700">
                  {Math.min(currentPage * pageSize, filteredProducts.length)}
                </span>{' '}
                of <span className="font-semibold text-slate-700">{filteredProducts.length}</span>{' '}
                entries
              </span>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Previous
                </button>
                <span className="text-xs font-semibold px-2 text-slate-600">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!productToDelete}
        onClose={() => setProductToDelete(null)}
        title="Confirm Delete Product"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to delete{' '}
            <strong className="text-slate-900">{productToDelete?.name}</strong>? This action cannot
            be undone.
          </p>
          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={() => setProductToDelete(null)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold disabled:opacity-50 flex items-center space-x-2"
            >
              {isDeleting && <Spinner size="sm" className="text-white" />}
              <span>Delete Permanently</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
