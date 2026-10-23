import React from 'react';
import { DbService } from '@/lib/db-service';
import { HeroSection } from '@/components/home/HeroSection';
import { CategoryGrid } from '@/components/home/CategoryGrid';
import { OffersSection } from '@/components/home/OffersSection';
import { ProductSection } from '@/components/home/ProductSection';

export const revalidate = 60; // Revalidate every minute

export default async function HomePage() {
  const [categories, featuredProducts, bestSellers, activeOffers, allProducts] =
    await Promise.all([
      DbService.getCategories(),
      DbService.getProducts({ isFeatured: true }),
      DbService.getProducts({ isBestSeller: true }),
      DbService.getActiveOffers(),
      DbService.getProducts(),
    ]);

  // Today's Deals: products with discount >= 20%
  const todayDeals = allProducts.filter((p) => {
    const discount =
      p.discount_percentage ??
      (p.original_price > 0
        ? Math.round(((p.original_price - p.selling_price) / p.original_price) * 100)
        : 0);
    return discount >= 20;
  });

  return (
    <div className="space-y-6 sm:space-y-10">
      {/* 1. Hero Promotional Banner Carousel */}
      <HeroSection />

      {/* 2. Category Grid */}
      <CategoryGrid categories={categories} />

      {/* 3. Active Offers & Coupons with Countdowns */}
      <OffersSection offers={activeOffers} />

      {/* 4. Today's Super Deals (20%+ Discount) */}
      {todayDeals.length > 0 && (
        <ProductSection
          title="🔥 Today's Mega Deals (Min 20% OFF)"
          subtitle="Stock up your monthly pantry with unbeatable DMart prices"
          products={todayDeals}
          viewAllLink="/products?sort=discount"
        />
      )}

      {/* 5. Featured Picks */}
      <ProductSection
        title="🌟 Top Handpicked Essentials"
        subtitle="Trusted daily essentials carefully selected for your family"
        products={featuredProducts}
        viewAllLink="/products?featured=true"
      />

      {/* 6. Best Sellers */}
      <ProductSection
        title="🏆 Supermarket Best Sellers"
        subtitle="Most frequently ordered groceries by thousands of happy households"
        products={bestSellers}
        viewAllLink="/products?bestSeller=true"
      />
    </div>
  );
}
