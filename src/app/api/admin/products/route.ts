import { NextResponse } from 'next/server';
import { memoryDb } from '@/lib/mock-data';
import { productSchema } from '@/lib/validations';
import { Product } from '@/types';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const q = url.searchParams.get('q')?.toLowerCase() || '';
    const categoryId = url.searchParams.get('category_id') || '';
    const status = url.searchParams.get('status') || ''; // 'active' | 'inactive' | ''

    let products = memoryDb.getProducts();

    if (q) {
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (categoryId) {
      products = products.filter((p) => p.category_id === categoryId);
    }

    if (status === 'active') {
      products = products.filter((p) => p.is_active);
    } else if (status === 'inactive') {
      products = products.filter((p) => !p.is_active);
    }

    return NextResponse.json({ products });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = productSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation error', details: parsed.error.format() },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Check for duplicate SKU
    const existing = memoryDb.getProducts().find((p) => p.sku === data.sku);
    if (existing) {
      return NextResponse.json({ error: 'A product with this SKU already exists' }, { status: 409 });
    }

    const newProduct: Product = {
      id: `p-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      ...data,
      discount_percentage: data.original_price > 0
        ? Math.round(((data.original_price - data.selling_price) / data.original_price) * 100)
        : 0,
      rating: 4.5,
      reviews_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    memoryDb.products.push(newProduct);

    // Add initial inventory movement
    memoryDb.adjustStock(
      newProduct.id,
      data.stock_quantity,
      'purchase',
      'Initial stock on product creation'
    );

    return NextResponse.json({ product: newProduct }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}
