import React from 'react';
import { ShieldCheck, Lock, Eye, Database, Bell } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto bg-white p-6 sm:p-12 rounded-3xl border border-gray-200/80 shadow-xs space-y-8">
      <div className="border-b border-gray-100 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-brand-50 text-brand-700 mb-3">
          <ShieldCheck className="w-4 h-4" />
          <span>FreshBazaar Data Protection</span>
        </div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">
          Privacy Policy
        </h1>
        <p className="text-xs text-gray-400 mt-1">
          Last revised: October 2026 &bull; Applicable to all FreshBazaar platforms
        </p>
      </div>

      <div className="prose prose-sm max-w-none text-gray-600 space-y-6 text-sm leading-relaxed">
        <section>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-2">
            <Eye className="w-5 h-5 text-brand-600" /> 1. Information We Collect
          </h2>
          <p>
            When you visit or place an order on FreshBazaar, we collect personal details you provide to us, including your full name, email address, mobile telephone number, delivery addresses, and payment preferences.
          </p>
          <p className="mt-2">
            We also automatically record diagnostic data, device IP addresses, browser types, and order activity logs to optimize delivery logistics and store experience.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-2">
            <Database className="w-5 h-5 text-brand-600" /> 2. How We Use Your Data
          </h2>
          <ul className="list-disc list-inside space-y-1.5 pl-2">
            <li>Process, confirm, pack, dispatch and deliver your grocery orders.</li>
            <li>Send order confirmation SMS notifications, delivery tracking links, and digital receipts.</li>
            <li>Maintain inventory stock forecasting and prevent grocery stockouts.</li>
            <li>Prevent fraud, abusive coupon redemptions, and unauthorized account logins.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-2">
            <Lock className="w-5 h-5 text-brand-600" /> 3. Payment &amp; Card Security
          </h2>
          <p>
            FreshBazaar never stores your full credit/debit card numbers or UPI PINs on our servers. All digital transactions are processed through RBI-compliant, PCI-DSS Level 1 certified payment gateways (such as Razorpay).
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-2">
            <Bell className="w-5 h-5 text-brand-600" /> 4. Cookies &amp; Storage
          </h2>
          <p>
            We use essential session tokens and LocalStorage keys to keep your shopping basket persistent across visits and to keep you securely signed in to your account. You can manage or clear cookie preferences in your browser at any time.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900 mb-2">
            5. Your Rights &amp; Data Deletion
          </h2>
          <p>
            Under applicable Indian Data Protection regulations, you have the right to request access to your profile data, request corrections, or request deletion of your account history by reaching out to our privacy officer at <span className="font-semibold text-brand-700">privacy@freshbazaar.com</span>.
          </p>
        </section>
      </div>
    </div>
  );
}
