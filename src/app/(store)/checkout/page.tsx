'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { addressSchema } from '@/lib/validations';
import { formatCurrency } from '@/lib/utils';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import {
  MapPin,
  CreditCard,
  Banknote,
  ShieldCheck,
  ShoppingBag,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Truck,
} from 'lucide-react';

const SAVED_ADDRESSES = [
  {
    id: 'addr-1',
    recipient_name: 'Rahul Sharma',
    phone: '9876543210',
    address_line1: 'Flat 402, Sai Heights, Link Road',
    address_line2: 'Andheri West',
    landmark: 'Opposite Infinity Mall',
    city: 'Mumbai',
    state: 'Maharashtra',
    postal_code: '400053',
    address_type: 'Home' as const,
    is_default: true,
  },
  {
    id: 'addr-2',
    recipient_name: 'Rahul Sharma (Office)',
    phone: '9876543210',
    address_line1: '7th Floor, Mindspace Tech Park',
    address_line2: 'Malad West',
    landmark: 'Near Western Express Highway',
    city: 'Mumbai',
    state: 'Maharashtra',
    postal_code: '400064',
    address_type: 'Work' as const,
    is_default: false,
  },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, summary, couponCode, clearCart } = useCart();

  const [useCustomAddress, setUseCustomAddress] = useState(false);
  const [selectedSavedId, setSelectedSavedId] = useState('addr-1');

  // Address form fields
  const [recipientName, setRecipientName] = useState(
    user?.full_name || SAVED_ADDRESSES[0].recipient_name
  );
  const [phone, setPhone] = useState(user?.phone || SAVED_ADDRESSES[0].phone);
  const [address1, setAddress1] = useState(SAVED_ADDRESSES[0].address_line1);
  const [address2, setAddress2] = useState(SAVED_ADDRESSES[0].address_line2 || '');
  const [landmark, setLandmark] = useState(SAVED_ADDRESSES[0].landmark || '');
  const [city, setCity] = useState(SAVED_ADDRESSES[0].city);
  const [stateName, setStateName] = useState(SAVED_ADDRESSES[0].state);
  const [postalCode, setPostalCode] = useState(SAVED_ADDRESSES[0].postal_code);
  const [addressType, setAddressType] = useState<'Home' | 'Work' | 'Other'>('Home');

  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'mock'>('cod');
  const [deliverySlot, setDeliverySlot] = useState('Tomorrow Morning (7:00 AM - 10:00 AM)');
  const [notes, setNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center bg-white p-8 rounded-3xl border border-gray-200">
        <ShoppingBag className="w-16 h-16 text-brand-600 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Your basket is empty</h2>
        <p className="text-sm text-gray-500 mb-6">
          Please add products to your cart before proceeding to checkout.
        </p>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 bg-brand-600 text-white font-bold px-6 py-2.5 rounded-xl text-sm"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const handleSelectSaved = (addr: (typeof SAVED_ADDRESSES)[0]) => {
    setSelectedSavedId(addr.id);
    setRecipientName(addr.recipient_name);
    setPhone(addr.phone);
    setAddress1(addr.address_line1);
    setAddress2(addr.address_line2 || '');
    setLandmark(addr.landmark || '');
    setCity(addr.city);
    setStateName(addr.state);
    setPostalCode(addr.postal_code);
    setAddressType(addr.address_type);
    setUseCustomAddress(false);
    setErrors({});
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);
    setErrors({});

    const addressPayload = {
      recipient_name: recipientName.trim(),
      phone: phone.trim(),
      address_line1: address1.trim(),
      address_line2: address2.trim() || undefined,
      landmark: landmark.trim() || undefined,
      city: city.trim(),
      state: stateName.trim(),
      postal_code: postalCode.trim(),
      address_type: addressType,
      is_default: false,
    };

    const validation = addressSchema.safeParse(addressPayload);
    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.issues.forEach((issue) => {
        const path = issue.path[0] as string;
        fieldErrors[path] = issue.message;
      });
      setErrors(fieldErrors);
      setUseCustomAddress(true);
      return;
    }

    setIsSubmitting(true);

    try {
      const orderPayload = {
        user_id: user?.id || 'demo-customer-1',
        items: items.map((i) => ({
          productId: i.product_id,
          quantity: i.quantity,
        })),
        shippingAddress: addressPayload,
        paymentMethod: paymentMethod,
        couponCode: couponCode || undefined,
        notes: notes.trim() || undefined,
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();

      if (!res.ok || !data.order) {
        setApiError(data.error || 'Failed to place order. Please try again.');
        setIsSubmitting(false);
        return;
      }

      // If mock payment, call mock verify or process
      if (paymentMethod === 'mock') {
        await fetch('/api/payment/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            order_id: data.order.id,
            payment_id: `mock_pay_${Date.now()}`,
          }),
        });
      }

      clearCart();
      router.push(`/orders/${data.order.order_number}`);
    } catch {
      setApiError('A network error occurred. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb / Top Bar */}
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Link href="/cart" className="hover:text-brand-600 flex items-center gap-1 font-semibold">
          <ArrowLeft className="w-4 h-4" /> Back to Cart
        </Link>
        <span>/</span>
        <span className="font-bold text-gray-900">Secure Checkout</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Delivery Address & Payment */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section 1: Delivery Address */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h2 className="text-lg font-black text-gray-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-brand-600" /> 1. Delivery Address
              </h2>
              <button
                type="button"
                onClick={() => setUseCustomAddress(!useCustomAddress)}
                className="text-xs font-bold text-brand-600 hover:text-brand-800"
              >
                {useCustomAddress ? 'Choose Saved Address' : '+ Add New Address'}
              </button>
            </div>

            {/* Saved Addresses Selector */}
            {!useCustomAddress && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {SAVED_ADDRESSES.map((addr) => (
                  <div
                    key={addr.id}
                    onClick={() => handleSelectSaved(addr)}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                      selectedSavedId === addr.id
                        ? 'border-brand-600 bg-brand-50/40'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold bg-brand-100 text-brand-800 px-2 py-0.5 rounded">
                        {addr.address_type}
                      </span>
                      {selectedSavedId === addr.id && (
                        <CheckCircle2 className="w-4 h-4 text-brand-600" />
                      )}
                    </div>
                    <p className="text-sm font-bold text-gray-900">{addr.recipient_name}</p>
                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                      {addr.address_line1}, {addr.address_line2}, {addr.city} - {addr.postal_code}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Phone: {addr.phone}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Custom / Editable Address Form */}
            {useCustomAddress && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <Input
                  label="Full Name"
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  error={errors.recipient_name}
                  placeholder="e.g. Ramesh Patel"
                />

                <Input
                  label="10-digit Mobile Number"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  error={errors.phone}
                  placeholder="e.g. 9876543210"
                />

                <div className="sm:col-span-2">
                  <Input
                    label="Flat / House No. / Building / Street Address"
                    required
                    value={address1}
                    onChange={(e) => setAddress1(e.target.value)}
                    error={errors.address_line1}
                    placeholder="e.g. Flat 301, Royal Gardens, Station Road"
                  />
                </div>

                <Input
                  label="Area / Colony / Sector (Optional)"
                  value={address2}
                  onChange={(e) => setAddress2(e.target.value)}
                  placeholder="e.g. Sector 14"
                />

                <Input
                  label="Landmark (Optional)"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="e.g. Near Metro Station"
                />

                <Input
                  label="City"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  error={errors.city}
                  placeholder="e.g. Mumbai"
                />

                <Input
                  label="State"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  error={errors.state}
                  placeholder="e.g. Maharashtra"
                />

                <Input
                  label="6-digit PIN Code"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  error={errors.postal_code}
                  placeholder="e.g. 400053"
                />

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700">Address Type</label>
                  <div className="flex gap-2">
                    {(['Home', 'Work', 'Other'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setAddressType(type)}
                        className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-colors ${
                          addressType === type
                            ? 'bg-brand-600 text-white border-brand-600'
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Delivery Slot */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200/80 shadow-xs space-y-4">
            <h2 className="text-lg font-black text-gray-900 flex items-center gap-2 pb-3 border-b border-gray-100">
              <Truck className="w-5 h-5 text-brand-600" /> 2. Preferred Delivery Slot
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                'Tomorrow Morning (7:00 AM - 10:00 AM)',
                'Tomorrow Afternoon (1:00 PM - 4:00 PM)',
                'Tomorrow Evening (6:00 PM - 9:00 PM)',
                'Standard Express (Within 24 Hours)',
              ].map((slot) => (
                <label
                  key={slot}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                    deliverySlot === slot
                      ? 'border-brand-600 bg-brand-50/40 text-brand-900 font-bold'
                      : 'border-gray-200 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="delivery_slot"
                    checked={deliverySlot === slot}
                    onChange={() => setDeliverySlot(slot)}
                    className="w-4 h-4 text-brand-600 focus:ring-brand-500"
                  />
                  <span className="text-xs">{slot}</span>
                </label>
              ))}
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-600 block mb-1">
                Delivery Instructions (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Leave with security guard, ring door bell twice..."
                className="w-full text-xs p-3 border border-gray-300 rounded-xl focus:outline-none focus:border-brand-600 resize-none h-16"
              />
            </div>
          </div>

          {/* Section 3: Payment Method */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200/80 shadow-xs space-y-4">
            <h2 className="text-lg font-black text-gray-900 flex items-center gap-2 pb-3 border-b border-gray-100">
              <CreditCard className="w-5 h-5 text-brand-600" /> 3. Payment Method
            </h2>

            <div className="space-y-3">
              {/* Cash On Delivery */}
              <label
                className={`flex items-start gap-3.5 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                  paymentMethod === 'cod'
                    ? 'border-brand-600 bg-brand-50/40'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="payment_method"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="mt-1 w-4 h-4 text-brand-600 focus:ring-brand-500"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Banknote className="w-5 h-5 text-emerald-600" />
                    <span className="text-sm font-bold text-gray-900">
                      Cash / UPI on Delivery (COD)
                    </span>
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      Most Popular
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Pay at your doorstep with Cash, UPI QR code scanner or debit card upon arrival.
                  </p>
                </div>
              </label>

              {/* Mock Online Payment */}
              <label
                className={`flex items-start gap-3.5 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                  paymentMethod === 'mock'
                    ? 'border-brand-600 bg-brand-50/40'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="payment_method"
                  value="mock"
                  checked={paymentMethod === 'mock'}
                  onChange={() => setPaymentMethod('mock')}
                  className="mt-1 w-4 h-4 text-brand-600 focus:ring-brand-500"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-brand-600" />
                    <span className="text-sm font-bold text-gray-900">
                      Instant Online Payment (Mock UPI / Card / NetBanking)
                    </span>
                    <span className="bg-brand-100 text-brand-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      Instant Sandbox
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Instant zero-risk mock payment simulator for testing seamless checkout orders.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Order Summary & Place Order */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-gray-200/80 shadow-xs space-y-5 sticky top-24">
            <h3 className="text-base font-black text-gray-900 pb-3 border-b border-gray-100 flex items-center justify-between">
              <span>Order Summary</span>
              <span className="text-xs font-bold text-gray-500">
                {items.reduce((acc, it) => acc + it.quantity, 0)} items
              </span>
            </h3>

            {/* Items Mini List */}
            <div className="max-h-56 overflow-y-auto space-y-3 pr-1 divide-y divide-gray-100">
              {items.map((it) => (
                <div key={it.product_id} className="pt-2 flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-lg bg-gray-50 overflow-hidden shrink-0 border border-gray-100">
                    <Image
                      src={it.product.image_url || '/placeholder.png'}
                      alt={it.product.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 text-xs">
                    <p className="font-bold text-gray-900 truncate">{it.product.name}</p>
                    <p className="text-gray-400">Qty: {it.quantity} &bull; {it.product.unit}</p>
                  </div>
                  <span className="text-xs font-bold text-gray-900">
                    {formatCurrency(it.product.selling_price * it.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Bill Details */}
            <div className="border-t border-gray-200 pt-3 space-y-2 text-xs text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal (MRP)</span>
                <span className="font-semibold text-gray-800">{formatCurrency(summary.subtotal)}</span>
              </div>

              {summary.productDiscount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Product Savings</span>
                  <span>- {formatCurrency(summary.productDiscount)}</span>
                </div>
              )}

              {summary.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Coupon Discount ({couponCode})</span>
                  <span>- {formatCurrency(summary.couponDiscount)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Delivery Charge</span>
                <span>
                  {summary.deliveryFee === 0 ? (
                    <span className="text-emerald-600 font-bold uppercase text-[11px]">Free</span>
                  ) : (
                    formatCurrency(summary.deliveryFee)
                  )}
                </span>
              </div>

              <div className="pt-3 border-t border-gray-200 flex justify-between items-baseline font-black text-gray-900 text-sm">
                <span>Total Amount</span>
                <span className="text-xl text-brand-700">{formatCurrency(summary.finalTotal)}</span>
              </div>

              {summary.totalSavings > 0 && (
                <p className="text-[11px] text-center font-bold text-emerald-700 bg-emerald-50 py-1.5 rounded-lg">
                  🎉 Total Savings: {formatCurrency(summary.totalSavings)}
                </p>
              )}
            </div>

            {apiError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{apiError}</span>
              </div>
            )}

            <Button
              type="button"
              onClick={handlePlaceOrder}
              isLoading={isSubmitting}
              className="w-full py-3.5 text-base shadow-md"
            >
              Place Order &bull; {formatCurrency(summary.finalTotal)}
            </Button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>100% Safe &amp; Encrypted Checkout</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
