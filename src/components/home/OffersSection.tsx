'use client';

import React, { useState, useEffect } from 'react';
import { Offer } from '@/types';
import { Tag, Clock, Copy, Check, Sparkles } from 'lucide-react';

export interface OffersSectionProps {
  offers: Offer[];
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getTimeRemaining(endsAt: string): TimeLeft {
  const total = Math.max(0, new Date(endsAt).getTime() - Date.now());
  const seconds = Math.floor((total / 1000) % 60);
  const minutes = Math.floor((total / 1000 / 60) % 60);
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  return { days, hours, minutes, seconds };
}

export function OffersSection({ offers }: OffersSectionProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [timeLeftList, setTimeLeftList] = useState<Record<string, TimeLeft>>({});

  useEffect(() => {
    // Initial compute
    const initialMap: Record<string, TimeLeft> = {};
    offers.forEach((o) => {
      initialMap[o.id] = getTimeRemaining(o.ends_at);
    });
    setTimeLeftList(initialMap);

    // 1-second interval
    const timer = setInterval(() => {
      const updated: Record<string, TimeLeft> = {};
      offers.forEach((o) => {
        updated[o.id] = getTimeRemaining(o.ends_at);
      });
      setTimeLeftList(updated);
    }, 1000);

    return () => clearInterval(timer);
  }, [offers]);

  if (!offers || offers.length === 0) return null;

  const handleCopy = (code?: string | null) => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => {
      setCopiedCode(null);
    }, 2000);
  };

  return (
    <section className="my-8 sm:my-12">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-accent-100 text-accent-700 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-accent-600" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
              Exclusive Super Savers
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 font-medium">
              Apply coupon codes at checkout to grab maximum discounts
            </p>
          </div>
        </div>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 pt-1 snap-x scrollbar-thin scrollbar-thumb-gray-200">
        {offers.map((offer) => {
          const t = timeLeftList[offer.id] || getTimeRemaining(offer.ends_at);
          const isCopied = copiedCode === offer.code;

          return (
            <div
              key={offer.id}
              className="min-w-[300px] sm:min-w-[340px] flex-1 snap-start bg-gradient-to-br from-amber-500 via-orange-600 to-accent-600 rounded-2xl p-5 text-white shadow-card relative overflow-hidden flex flex-col justify-between"
            >
              {/* Background decorative circle */}
              <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10 pointer-events-none" />

              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center gap-1.5 bg-black/25 backdrop-blur-xs px-2.5 py-1 rounded-full text-xs font-bold text-amber-100">
                    <Tag className="w-3.5 h-3.5" />
                    {offer.discount_type === 'percentage'
                      ? `${offer.discount_value}% OFF`
                      : `₹${offer.discount_value} OFF`}
                  </span>

                  {/* Countdown */}
                  <div className="flex items-center gap-1 text-[11px] font-mono font-bold bg-white/20 backdrop-blur-xs px-2 py-0.5 rounded-md text-white">
                    <Clock className="w-3 h-3" />
                    <span>
                      {t.days > 0 ? `${t.days}d ` : ''}
                      {String(t.hours).padStart(2, '0')}:{String(t.minutes).padStart(2, '0')}:
                      {String(t.seconds).padStart(2, '0')}
                    </span>
                  </div>
                </div>

                <h3 className="text-lg font-black tracking-tight mb-1">{offer.title}</h3>
                <p className="text-xs text-amber-100/90 line-clamp-2 mb-4 leading-relaxed">
                  {offer.description || `Min. order ₹${offer.min_order_amount} to avail discount.`}
                </p>
              </div>

              {/* Coupon Code & Copy */}
              {offer.code && (
                <div className="flex items-center justify-between bg-black/30 rounded-xl p-2.5 backdrop-blur-xs border border-white/20">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-amber-200 font-semibold uppercase tracking-wider">
                      Promo Code
                    </span>
                    <span className="font-mono font-black text-sm tracking-widest text-white">
                      {offer.code}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(offer.code)}
                    className="flex items-center gap-1.5 bg-white text-gray-900 hover:bg-amber-100 font-bold px-3 py-1.5 rounded-lg text-xs transition-colors shadow-xs active:scale-95"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default OffersSection;
