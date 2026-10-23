'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/image';
import NextLink from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Order } from '@/types';
import { formatCurrency, formatISTDate } from '@/lib/utils';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Spinner from '@/components/ui/Spinner';
import {
  Package,
  Calendar,
  MapPin,
  CreditCard,
  Truck,
  CheckCircle2,
  Clock,
  ArrowLeft,
  AlertCircle,
  RotateCcw,
  XCircle,
  FileText,
} from 'lucide-react';

export default function OrderDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const orderNumber = params.orderNumber as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cancellation modal state
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  // Return modal state
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [returnReason, setReturnReason] = useState('');
  const [selectedReturnItems, setSelectedReturnItems] = useState<string[]>([]);
  const [isReturning, setIsReturning] = useState(false);
  const [returnError, setReturnError] = useState<string | null>(null);

  const fetchOrder = useCallback(async () => {
    try {
      const res = await fetch(`/api/orders/${orderNumber}`);
      const data = await res.json();
      if (!res.ok || !data.order) {
        setError(data.error || 'Order not found');
      } else {
        setOrder(data.order);
      }
    } catch {
      setError('Failed to fetch order details');
    } finally {
      setLoading(false);
    }
  }, [orderNumber]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const handleCancelOrder = async () => {
    if (!cancelReason.trim()) {
      setCancelError('Please enter a cancellation reason');
      return;
    }

    setIsCancelling(true);
    setCancelError(null);

    try {
      const res = await fetch(`/api/orders/${orderNumber}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: cancelReason }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCancelError(data.error || 'Failed to cancel order');
      } else {
        setIsCancelModalOpen(false);
        fetchOrder();
      }
    } catch {
      setCancelError('Network error while cancelling order');
    } finally {
      setIsCancelling(false);
    }
  };

  const handleRequestReturn = async () => {
    if (!returnReason.trim()) {
      setReturnError('Please specify why you want to return items');
      return;
    }
    if (selectedReturnItems.length === 0) {
      setReturnError('Please select at least one item to return');
      return;
    }

    setIsReturning(true);
    setReturnError(null);

    const itemsToReturn = order?.order_items
      ?.filter((it) => selectedReturnItems.includes(it.id))
      .map((it) => ({
        item_id: it.id,
        product_name: it.product_name,
        quantity: it.quantity,
        refund_amount: it.total_price,
      })) || [];

    try {
      const res = await fetch(`/api/orders/${orderNumber}/return`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: returnReason,
          items: itemsToReturn,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReturnError(data.error || 'Failed to submit return request');
      } else {
        setIsReturnModalOpen(false);
        fetchOrder();
      }
    } catch {
      setReturnError('Network error while submitting return request');
    } finally {
      setIsReturning(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" />
        <p className="text-sm font-semibold text-gray-500">Loading order #{orderNumber}...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center bg-white p-8 rounded-3xl border border-gray-200">
        <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Order Not Found</h2>
        <p className="text-sm text-gray-500 mb-6">{error || 'We could not locate this order.'}</p>
        <NextLink
          href="/orders"
          className="inline-flex items-center gap-2 bg-brand-600 text-white font-bold px-6 py-2.5 rounded-xl text-sm"
        >
          View All Orders
        </NextLink>
      </div>
    );
  }

  // Delivery status timeline steps
  const steps = [
    { key: 'confirmed', label: 'Order Confirmed', icon: <CheckCircle2 className="w-4 h-4" /> },
    { key: 'processing', label: 'Packing Items', icon: <Package className="w-4 h-4" /> },
    { key: 'shipped', label: 'Out for Delivery', icon: <Truck className="w-4 h-4" /> },
    { key: 'delivered', label: 'Delivered', icon: <CheckCircle2 className="w-4 h-4" /> },
  ];

  const statusOrder = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
  const currentStepIdx = statusOrder.indexOf(order.status);
  const isCancelled = order.status === 'cancelled';
  const isReturnRequested = order.status === 'return_requested' || order.status === 'returned';

  // Can cancel if status is confirmed or processing
  const canCancel = order.status === 'confirmed' || order.status === 'processing';

  // Can return if status is delivered
  const canReturn = order.status === 'delivered';

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Back button & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 gap-3">
        <div className="flex items-center gap-3">
          <NextLink
            href="/orders"
            className="p-2 bg-white rounded-xl border border-gray-200 text-gray-600 hover:text-brand-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </NextLink>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                Order #{order.order_number}
              </h1>
              <Badge
                variant={
                  isCancelled
                    ? 'error'
                    : order.status === 'delivered'
                    ? 'success'
                    : 'warning'
                }
              >
                {order.status}
              </Badge>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Placed on {formatISTDate(order.created_at)}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {canCancel && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                setCancelReason('');
                setCancelError(null);
                setIsCancelModalOpen(true);
              }}
            >
              Cancel Order
            </Button>
          )}

          {canReturn && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setReturnReason('');
                setSelectedReturnItems(order.order_items?.map((it) => it.id) || []);
                setReturnError(null);
                setIsReturnModalOpen(true);
              }}
            >
              Return / Refund
            </Button>
          )}
        </div>
      </div>

      {/* Cancellation Notice Banner */}
      {isCancelled && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-2xl flex items-start gap-3 text-red-800 text-xs">
          <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">This order was cancelled on {formatISTDate(order.cancelled_at)}</p>
            {order.cancellation_reason && (
              <p className="mt-1 text-red-700">Reason: &ldquo;{order.cancellation_reason}&rdquo;</p>
            )}
          </div>
        </div>
      )}

      {/* Return Request Banner */}
      {isReturnRequested && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-start gap-3 text-amber-800 text-xs">
          <RotateCcw className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Return Request Submitted</p>
            <p className="mt-0.5 text-amber-700">
              Our executive will pick up the items and process the refund within 48 business hours.
            </p>
          </div>
        </div>
      )}

      {/* Order Status Timeline (if not cancelled) */}
      {!isCancelled && (
        <div className="bg-white p-6 rounded-3xl border border-gray-200/80 shadow-xs">
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-6">
            Delivery Status
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 relative">
            {steps.map((st, idx) => {
              const isPastOrCurrent = currentStepIdx >= idx + 1;
              const isCurrent = currentStepIdx === idx + 1;

              return (
                <div key={st.key} className="flex flex-col items-center text-center relative z-10">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm mb-2 transition-colors ${
                      isCurrent
                        ? 'bg-brand-600 text-white ring-4 ring-brand-100 shadow-md'
                        : isPastOrCurrent
                        ? 'bg-emerald-500 text-white'
                        : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    {st.icon}
                  </div>
                  <span
                    className={`text-xs ${
                      isPastOrCurrent ? 'font-bold text-gray-900' : 'text-gray-400'
                    }`}
                  >
                    {st.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Order Items Table */}
      <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
          <h3 className="font-extrabold text-sm text-gray-900">
            Items in this order ({order.order_items?.length || 0})
          </h3>
          <span className="text-xs text-gray-500 font-medium">All prices inclusive of taxes</span>
        </div>

        <div className="divide-y divide-gray-100">
          {order.order_items?.map((item) => (
            <div key={item.id} className="p-4 sm:p-6 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-gray-50 shrink-0 border border-gray-100">
                  <img
                    src={item.product_image || '/placeholder.png'}
                    alt={item.product_name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm text-gray-900 truncate">{item.product_name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {item.product_unit} &bull; Qty: {item.quantity}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">SKU: {item.product_sku}</p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p className="text-sm font-extrabold text-gray-900">
                  {formatCurrency(item.total_price)}
                </p>
                <p className="text-xs text-gray-400">
                  {formatCurrency(item.selling_unit_price)} each
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2-Column Info Grid: Shipping Address & Payment Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Shipping Address */}
        <div className="bg-white p-6 rounded-3xl border border-gray-200/80 shadow-xs space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-100 text-brand-700 font-bold text-sm">
            <MapPin className="w-4 h-4" />
            <span>Shipping Destination</span>
          </div>
          <div className="text-xs text-gray-600 space-y-1">
            <p className="text-sm font-bold text-gray-900">{order.recipient_name}</p>
            <p>{order.shipping_address_line1}</p>
            {order.shipping_address_line2 && <p>{order.shipping_address_line2}</p>}
            {order.shipping_landmark && <p>Landmark: {order.shipping_landmark}</p>}
            <p>
              {order.shipping_city}, {order.shipping_state} - {order.shipping_postal_code}
            </p>
            <p className="pt-1 font-semibold text-gray-800">Phone: {order.recipient_phone}</p>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="bg-white p-6 rounded-3xl border border-gray-200/80 shadow-xs space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-100 text-brand-700 font-bold text-sm">
            <CreditCard className="w-4 h-4" />
            <span>Payment Summary</span>
          </div>
          <div className="space-y-1.5 text-xs text-gray-600">
            <div className="flex justify-between">
              <span>Subtotal (MRP)</span>
              <span className="font-semibold text-gray-800">{formatCurrency(order.subtotal)}</span>
            </div>
            {order.product_discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Product Savings</span>
                <span>- {formatCurrency(order.product_discount)}</span>
              </div>
            )}
            {order.coupon_discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Coupon Discount</span>
                <span>- {formatCurrency(order.coupon_discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Delivery Charge</span>
              <span>{order.delivery_fee === 0 ? 'FREE' : formatCurrency(order.delivery_fee)}</span>
            </div>
            <div className="pt-2 border-t border-gray-200 flex justify-between font-black text-sm text-gray-900">
              <span>Total Paid / Payable</span>
              <span className="text-base text-brand-700">{formatCurrency(order.total_amount)}</span>
            </div>
            <div className="pt-1 text-[11px] text-gray-500 flex justify-between">
              <span>Payment Mode:</span>
              <span className="font-bold uppercase text-gray-700">
                {order.payment_method} ({order.payment_status})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Order Modal */}
      <Modal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        title="Cancel Order Confirmation"
      >
        <div className="space-y-4">
          <p className="text-xs text-gray-600">
            Are you sure you want to cancel order #{order.order_number}? Items will be restocked immediately.
          </p>

          <div>
            <label className="text-xs font-semibold text-gray-700 block mb-1">
              Please tell us the reason for cancellation:
            </label>
            <select
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full text-xs p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-brand-600 bg-white"
            >
              <option value="">Select a reason...</option>
              <option value="Ordered by mistake">Ordered by mistake</option>
              <option value="Item not required anymore">Item not required anymore</option>
              <option value="Expected faster delivery">Expected faster delivery</option>
              <option value="Found a better price elsewhere">Found a better price elsewhere</option>
              <option value="Want to change delivery address">Want to change delivery address</option>
            </select>
          </div>

          {cancelError && (
            <p className="text-xs text-red-600 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> {cancelError}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsCancelModalOpen(false)}
            >
              Keep Order
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={isCancelling}
              onClick={handleCancelOrder}
            >
              Confirm Cancellation
            </Button>
          </div>
        </div>
      </Modal>

      {/* Return Order Modal */}
      <Modal
        isOpen={isReturnModalOpen}
        onClose={() => setIsReturnModalOpen(false)}
        title="Request Return &amp; Refund"
      >
        <div className="space-y-4">
          <p className="text-xs text-gray-600">
            Select items you want to return. Return requests can be placed within 7 days of delivery.
          </p>

          {/* Selectable Items */}
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {order.order_items?.map((it) => (
              <label
                key={it.id}
                className="flex items-center gap-3 p-2 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50 text-xs"
              >
                <input
                  type="checkbox"
                  checked={selectedReturnItems.includes(it.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedReturnItems([...selectedReturnItems, it.id]);
                    } else {
                      setSelectedReturnItems(selectedReturnItems.filter((id) => id !== it.id));
                    }
                  }}
                  className="rounded text-brand-600 focus:ring-brand-500"
                />
                <span className="font-bold flex-1">{it.product_name}</span>
                <span className="text-gray-600">{formatCurrency(it.total_price)}</span>
              </label>
            ))}
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700 block mb-1">
              Reason for Return:
            </label>
            <textarea
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value)}
              placeholder="e.g. Received damaged packaging, expired item, wrong unit..."
              className="w-full text-xs p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-brand-600 resize-none h-20"
            />
          </div>

          {returnError && (
            <p className="text-xs text-red-600 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> {returnError}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsReturnModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={isReturning}
              onClick={handleRequestReturn}
            >
              Submit Return Request
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
