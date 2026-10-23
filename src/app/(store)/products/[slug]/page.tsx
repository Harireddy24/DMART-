import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DbService } from '@/lib/db-service';
import { ProductDetailClient } from '@/components/products/ProductDetailClient';
import { ProductSection } from '@/components/home/ProductSection';
import { ChevronRight, Home } from 'lucide-react';

export interface ProductDetailPageProps {
  params: {
    slug: string;
  };
}

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const product = await DbService.getProductBySlug(params.slug);

  if (!product) {
    notFound();
  }

  // Fetch related products in the same category
  const relatedProducts = (
    await DbService.getProducts({
      categorySlug: product.category?.slug,
    })
  ).filter((p) => p.id !== product.id);

  return (
    <div className="space-y-8">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="text-xs text-gray-500">
        <ol className="flex items-center gap-1.5 flex-wrap">
          <li>
            <Link href="/" className="hover:text-brand-600 flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
          </li>
          <li>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          </li>
          <li>
            <Link href="/products" className="hover:text-brand-600">
              Products
            </Link>
          </li>
          {product.category && (
            <>
              <li>
                <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              </li>
              <li>
                <Link
                  href={`/products?category=${product.category.slug}`}
                  className="hover:text-brand-600"
                >
                  {product.category.name}
                </Link>
              </li>
            </>
          )}
          <li>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          </li>
          <li className="font-semibold text-gray-800 truncate max-w-[200px] sm:max-w-none">
            {product.name}
          </li>
        </ol>
      </nav>

      {/* Main Product Info & Gallery */}
      <ProductDetailClient product={product} />

      {/* Related Products from same category */}
      {relatedProducts.length > 0 && (
        <ProductSection
          title="Similar Products You May Like"
          subtitle={`More quality selections from ${product.category?.name || 'this category'}`}
          products={relatedProducts.slice(0, 8)}
          viewAllLink={
            product.category
              ? `/products?category=${product.category.slug}`
              : '/products'
          }
        />
      )}
    </div>
  );
}
