import { NextResponse } from 'next/server';
import { DbService } from '@/lib/db-service';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const categorySlug = url.searchParams.get('category') || undefined;
    const searchQuery = url.searchParams.get('q') || undefined;
    const sortBy = url.searchParams.get('sort') as any || undefined;
    const minPrice = url.searchParams.get('minPrice') ? Number(url.searchParams.get('minPrice')) : undefined;
    const maxPrice = url.searchParams.get('maxPrice') ? Number(url.searchParams.get('maxPrice')) : undefined;
    const featured = url.searchParams.get('featured') === 'true' ? true : undefined;
    const bestSeller = url.searchParams.get('bestSeller') === 'true' ? true : undefined;

    const products = await DbService.getProducts({
      categorySlug,
      searchQuery,
      sortBy,
      minPrice,
      maxPrice,
      isFeatured: featured,
      isBestSeller: bestSeller,
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error('Products API error:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}
