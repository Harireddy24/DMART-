'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, ShoppingBag, Sparkles, Truck } from 'lucide-react';

export function HeroSection() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title: 'Best Prices Guaranteed',
      subtitle: 'DMart wholesale rates on daily grocery & household staples',
      tag: 'Everyday Savings',
      ctaText: 'Shop Groceries',
      ctaLink: '/products?category=grocery-staples',
      bgColor: 'bg-gradient-to-r from-brand-700 via-brand-600 to-emerald-600',
      textColor: 'text-white',
      accentColor: 'bg-white/20 text-white',
      icon: <ShoppingBag className="w-6 h-6 text-brand-200" />,
      features: ['Up to 30% OFF MRP', '100% Genuine Brands', 'No Minimum Order'],
    },
    {
      title: 'Fresh From Farms Daily',
      subtitle: 'Crisp handpicked fruits and farm-fresh organic vegetables',
      tag: 'Morning Harvest',
      ctaText: 'Explore Fresh Produce',
      ctaLink: '/products?category=fruits-vegetables',
      bgColor: 'bg-gradient-to-r from-amber-600 via-orange-500 to-accent-600',
      textColor: 'text-white',
      accentColor: 'bg-black/20 text-amber-100',
      icon: <Sparkles className="w-6 h-6 text-amber-200" />,
      features: ['Hygienically Packed', 'Grade-A Freshness', 'Direct Farmer Sourced'],
    },
    {
      title: 'Free Delivery Above ₹499',
      subtitle: 'Quick and safe door delivery right across your city neighborhoods',
      tag: 'Express Delivery',
      ctaText: 'Start Shopping',
      ctaLink: '/products',
      bgColor: 'bg-gradient-to-r from-brand-900 via-emerald-800 to-brand-700',
      textColor: 'text-white',
      accentColor: 'bg-white/10 text-emerald-200',
      icon: <Truck className="w-6 h-6 text-emerald-300" />,
      features: ['Morning & Evening Slots', 'Contactless Drop-off', 'Live Order Tracking'],
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const slide = slides[currentSlide];

  return (
    <div className="relative overflow-hidden rounded-3xl mx-auto max-w-7xl my-4 sm:my-6 shadow-card">
      <div
        className={`w-full transition-all duration-700 ease-out py-12 px-6 sm:py-16 sm:px-12 md:px-16 flex flex-col justify-center min-h-[340px] sm:min-h-[400px] ${slide.bgColor} ${slide.textColor}`}
      >
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold tracking-wide backdrop-blur-md bg-white/20 border border-white/20">
            {slide.icon}
            <span>{slide.tag}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            {slide.title}
          </h1>

          <p className="text-base sm:text-lg text-white/90 max-w-lg font-medium leading-relaxed">
            {slide.subtitle}
          </p>

          <div className="flex flex-wrap gap-3 py-1">
            {slide.features.map((feat) => (
              <span
                key={feat}
                className="text-xs bg-black/20 backdrop-blur-xs px-2.5 py-1 rounded-md text-white/90 font-medium"
              >
                ✓ {feat}
              </span>
            ))}
          </div>

          <div className="pt-2">
            <Link
              href={slide.ctaLink}
              className="inline-flex items-center gap-2.5 bg-white text-gray-900 hover:bg-gray-100 font-extrabold px-6 py-3 rounded-xl shadow-lg transition-transform active:scale-95 text-sm"
            >
              <span>{slide.ctaText}</span>
              <ArrowRight className="w-4 h-4 text-brand-700" />
            </Link>
          </div>
        </div>
      </div>

      {/* Dots navigation */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentSlide(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              currentSlide === idx ? 'w-8 bg-white' : 'w-2.5 bg-white/50 hover:bg-white/80'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default HeroSection;
