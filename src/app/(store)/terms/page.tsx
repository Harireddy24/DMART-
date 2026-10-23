import React from 'react';
import { FileText, RotateCcw, XCircle, ShoppingBag, Truck } from 'lucide-react';

export default function TermsOfServicePage() {
  return (
    <div className="max-w-4xl mx-auto bg-white p-6 sm:p-12 rounded-3xl border border-gray-200/80 shadow-xs space-y-8">
      <div className="border-b border-gray-100 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-brand-50 text-brand-700 mb-3">
          <FileText className="w-4 h-4" />
          <span>FreshBazaar Terms &amp; Policies</span>
        </div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">
          Terms of Service
        </h1>
        <p className="text-xs text-gray-400 mt-1">
          Effective Date: October 2026 &bull; FreshBazaar Retail Pvt. Ltd.
        </p>
      </div>

      <div className="prose prose-sm max-w-none text-gray-600 space-y-6 text-sm leading-relaxed">
        <section>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-2">
            <ShoppingBag className="w-5 h-5 text-brand-600" /> 1. Terms of Purchase &amp; Pricing
          </h2>
          <p>
            All products displayed on FreshBazaar are subject to physical stock availability. While we strive for wholesale precision, product weights, packaging art, and prices may be updated without prior notice. The price charged will always match the verified price at the time of placing your order.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-2">
            <Truck className="w-5 h-5 text-brand-600" /> 2. Delivery Guidelines &amp; Free Shipping
          </h2>
          <p>
            FreshBazaar offers <b>FREE Home Delivery</b> on all grocery orders valued at ₹499 or above (after coupons and discounts). For orders below ₹499, a nominal standard handling fee of ₹40 applies. Deliveries are scheduled within morning and evening time slots chosen during checkout.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-2">
            <RotateCcw className="w-5 h-5 text-brand-600" /> 3. 7-Day Return &amp; Refund Policy
          </h2>
          <p>
            We take pride in the quality of every product we stock. If you receive an item that is damaged, sub-standard, or incorrect, you may request a return within <b>7 days of delivery</b> directly from your Orders page.
          </p>
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl mt-3 text-amber-900 text-xs">
            <b>Exceptions &amp; Perishables:</b> Highly perishable items (fresh milk, cut vegetables, paneer, and eggs) must be inspected at the doorstep and reported within 24 hours of delivery. Once verified, refunds are credited back to your original payment method or wallet within 48 to 72 hours.
          </div>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-2">
            <XCircle className="w-5 h-5 text-brand-600" /> 4. Order Cancellation Policy
          </h2>
          <p>
            Orders can be cancelled free of charge at any time while their status is <b>Confirmed</b> or <b>Packing Essentials</b>. Once an order is handed over to the courier partner and marked as <b>Out for Delivery</b>, cancellations cannot be processed; however, you may refuse delivery at your doorstep or initiate a return upon receipt.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900 mb-2">
            5. Contact Customer Grievances
          </h2>
          <p>
            For inquiries, dispute escalation or assistance regarding your orders, write to our helpdesk at <span className="font-semibold text-brand-700">support@freshbazaar.com</span> or call 1800-FRESH-BAZAAR (toll-free).
          </p>
        </section>
      </div>
    </div>
  );
}
