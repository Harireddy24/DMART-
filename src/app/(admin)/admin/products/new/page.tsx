'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Category } from '@/types';
import { useToast } from '@/components/ui/Toast';
import { Spinner } from '@/components/ui/Spinner';
import {
  ArrowLeft,
  Package,
  Upload,
  CheckCircle,
  AlertCircle,
  Percent,
} from 'lucide-react';

export default function NewProductPage() {
  const router = useRouter();
  const { success, error } = useToast();

  const [categories, setCategories] = useState<Category[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    category_id: '',
    sku: '',
    unit: '1 kg',
    original_price: '',
    selling_price: '',
    stock_quantity: '50',
    low_stock_threshold: '10',
    image_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80',
    is_active: true,
    is_featured: false,
    is_best_seller: false,
  });

  // Calculate live discount
  const originalPriceNum = parseFloat(formData.original_price) || 0;
  const sellingPriceNum = parseFloat(formData.selling_price) || 0;
  const discountPct =
    originalPriceNum > 0 && sellingPriceNum <= originalPriceNum
      ? Math.round(((originalPriceNum - sellingPriceNum) / originalPriceNum) * 100)
      : 0;

  // Fetch categories on mount
  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await fetch('/api/products?categories=true');
        if (res.ok) {
          const data = await res.json();
          if (data.categories && data.categories.length > 0) {
            setCategories(data.categories);
            setFormData((prev) => ({ ...prev, category_id: data.categories[0].id }));
            return;
          }
        }
      } catch {
        // Fallback or retry
      }

      // Hardcoded fallback categories if API not available
      const defaultCategories = [
        { id: 'c1111111-1111-1111-1111-111111111101', name: 'Grocery & Staples', slug: 'grocery-staples' },
        { id: 'c1111111-1111-1111-1111-111111111102', name: 'Fresh Fruits & Vegetables', slug: 'fruits-vegetables' },
        { id: 'c1111111-1111-1111-1111-111111111103', name: 'Dairy & Bakery', slug: 'dairy-bakery' },
        { id: 'c1111111-1111-1111-1111-111111111104', name: 'Snacks & Packaged Food', slug: 'snacks-packaged-food' },
        { id: 'c1111111-1111-1111-1111-111111111105', name: 'Beverages', slug: 'beverages' },
        { id: 'c1111111-1111-1111-1111-111111111106', name: 'Personal Care', slug: 'personal-care' },
        { id: 'c1111111-1111-1111-1111-111111111107', name: 'Home & Kitchen Care', slug: 'home-care' },
        { id: 'c1111111-1111-1111-1111-111111111108', name: 'Household Essentials', slug: 'household-items' },
      ];
      setCategories(defaultCategories as any);
      setFormData((prev) => ({ ...prev, category_id: defaultCategories[0].id }));
    }

    loadCategories();
  }, []);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const generatedSlug = val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    const generatedSku = val
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '-')
      .slice(0, 15);

    setFormData((prev) => ({
      ...prev,
      name: val,
      slug: generatedSlug,
      sku: prev.sku && prev.sku !== '' ? prev.sku : (generatedSku ? `FB-${generatedSku}` : ''),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setIsSubmitting(true);

    try {
      const payload = {
        name: formData.name,
        slug: formData.slug,
        description: formData.description,
        category_id: formData.category_id,
        sku: formData.sku.toUpperCase(),
        unit: formData.unit,
        original_price: parseFloat(formData.original_price),
        selling_price: parseFloat(formData.selling_price),
        stock_quantity: parseInt(formData.stock_quantity, 10),
        low_stock_threshold: parseInt(formData.low_stock_threshold, 10),
        image_url: formData.image_url,
        is_active: formData.is_active,
        is_featured: formData.is_featured,
        is_best_seller: formData.is_best_seller,
      };

      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.details?.fieldErrors) {
          const fieldErrs: Record<string, string> = {};
          Object.entries(data.details.fieldErrors).forEach(([field, msgArr]: any) => {
            fieldErrs[field] = msgArr[0];
          });
          setErrors(fieldErrs);
        }
        throw new Error(data.error || 'Failed to create product');
      }

      success(`Product "${data.name}" created successfully!`);
      router.push('/admin/products');
    } catch (err: any) {
      error(err.message || 'Error saving product');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex items-center space-x-3">
        <Link
          href="/admin/products"
          className="p-2 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg text-slate-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Add New Product</h2>
          <p className="text-xs text-slate-500">
            Publish a new grocery SKU into the FreshBazaar catalog
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Details Card */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle space-y-4">
          <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            General Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Product Name */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Product Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Fortune Sunlite Refined Sunflower Oil"
                value={formData.name}
                onChange={handleNameChange}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
            </div>

            {/* Slug */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                URL Slug <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="fortune-sunlite-sunflower-oil"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              {errors.slug && <p className="text-xs text-red-600 mt-1">{errors.slug}</p>}
            </div>

            {/* Category Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.category_id && (
                <p className="text-xs text-red-600 mt-1">{errors.category_id}</p>
              )}
            </div>

            {/* SKU */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                SKU / Barcode <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="GROC-OIL-1L"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              {errors.sku && <p className="text-xs text-red-600 mt-1">{errors.sku}</p>}
            </div>

            {/* Unit */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Packaging Unit <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 1 kg, 500g, 1 L Pouch"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              {errors.unit && <p className="text-xs text-red-600 mt-1">{errors.unit}</p>}
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={3}
                placeholder="Provide details about quality, packaging, origin, and freshness..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              {errors.description && (
                <p className="text-xs text-red-600 mt-1">{errors.description}</p>
              )}
            </div>
          </div>
        </div>

        {/* Pricing & Inventory Card */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle space-y-4">
          <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            Pricing & Warehouse Stock
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* MRP */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Original Price (MRP ₹) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="250"
                value={formData.original_price}
                onChange={(e) => setFormData({ ...formData, original_price: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              {errors.original_price && (
                <p className="text-xs text-red-600 mt-1">{errors.original_price}</p>
              )}
            </div>

            {/* Selling Price */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                FreshBazaar Selling Price (₹) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="199"
                value={formData.selling_price}
                onChange={(e) => setFormData({ ...formData, selling_price: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              {errors.selling_price && (
                <p className="text-xs text-red-600 mt-1">{errors.selling_price}</p>
              )}
            </div>

            {/* Calculated Discount Pill */}
            <div className="flex flex-col justify-center">
              <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Calculated Savings
              </span>
              <div className="flex items-center space-x-2 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-lg text-emerald-800">
                <Percent className="w-4 h-4 text-emerald-600" />
                <span className="font-bold text-sm">
                  {discountPct > 0 ? `${discountPct}% Discount` : 'No Discount'}
                </span>
              </div>
            </div>

            {/* Stock Quantity */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Stock Quantity (Units) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                required
                value={formData.stock_quantity}
                onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              {errors.stock_quantity && (
                <p className="text-xs text-red-600 mt-1">{errors.stock_quantity}</p>
              )}
            </div>

            {/* Low Stock Threshold */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Low Stock Threshold <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                required
                value={formData.low_stock_threshold}
                onChange={(e) => setFormData({ ...formData, low_stock_threshold: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <span className="text-[11px] text-slate-400 mt-0.5 block">
                Triggers dashboard alert when below this
              </span>
            </div>
          </div>
        </div>

        {/* Media & Image Preview */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle space-y-4">
          <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            Product Image
          </h3>

          <div className="flex flex-col sm:flex-row gap-4 items-start">
            <div className="flex-1 w-full">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Image Web URL <span className="text-red-500">*</span>
              </label>
              <input
                type="url"
                required
                placeholder="https://images.unsplash.com/..."
                value={formData.image_url}
                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              {errors.image_url && <p className="text-xs text-red-600 mt-1">{errors.image_url}</p>}
              <p className="text-[11px] text-slate-500 mt-1">
                Paste any high quality image link (Unsplash, CDN, or Cloudinary)
              </p>
            </div>

            {/* Live Preview */}
            <div className="w-28 h-28 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center shrink-0 p-1">
              {formData.image_url ? (
                <img
                  src={formData.image_url}
                  alt="Preview"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&auto=format&fit=crop&q=80';
                  }}
                />
              ) : (
                <Package className="w-8 h-8 text-slate-300" />
              )}
            </div>
          </div>
        </div>

        {/* Visibility & Badges Toggles */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle">
          <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">
            Visibility & Merchandising
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Is Active */}
            <label className="flex items-center space-x-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="w-4 h-4 text-brand-600 rounded border-slate-300 focus:ring-brand-500"
              />
              <div>
                <span className="text-xs font-bold text-slate-900 block">Active Status</span>
                <span className="text-[11px] text-slate-500">Visible for customer purchase</span>
              </div>
            </label>

            {/* Is Featured */}
            <label className="flex items-center space-x-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_featured}
                onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                className="w-4 h-4 text-brand-600 rounded border-slate-300 focus:ring-brand-500"
              />
              <div>
                <span className="text-xs font-bold text-slate-900 block">Featured Item</span>
                <span className="text-[11px] text-slate-500">Highlighted on homepage showcase</span>
              </div>
            </label>

            {/* Is Best Seller */}
            <label className="flex items-center space-x-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_best_seller}
                onChange={(e) => setFormData({ ...formData, is_best_seller: e.target.checked })}
                className="w-4 h-4 text-brand-600 rounded border-slate-300 focus:ring-brand-500"
              />
              <div>
                <span className="text-xs font-bold text-slate-900 block">Best Seller</span>
                <span className="text-[11px] text-slate-500">Shows hot bestseller ribbon</span>
              </div>
            </label>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end space-x-3 pt-2">
          <Link
            href="/admin/products"
            className="px-5 py-2.5 border border-slate-300 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-semibold shadow-sm disabled:opacity-50 flex items-center space-x-2 transition-colors"
          >
            {isSubmitting && <Spinner size="sm" className="text-white" />}
            <span>Save & Publish Product</span>
          </button>
        </div>
      </form>
    </div>
  );
}
