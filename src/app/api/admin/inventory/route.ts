import { NextResponse } from 'next/server';
import { memoryDb } from '@/lib/mock-data';
import { DbService } from '@/lib/db-service';
import { stockAdjustmentSchema } from '@/lib/validations';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const q = url.searchParams.get('q')?.toLowerCase() || '';
    const status = url.searchParams.get('status') || ''; // 'low' | 'out' | ''

    let products = memoryDb.getProducts();

    if (q) {
      products = products.filter(
        (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
      );
    }

    if (status === 'low') {
      products = products.filter(
        (p) => p.stock_quantity <= p.low_stock_threshold && p.stock_quantity > 0
      );
    } else if (status === 'out') {
      products = products.filter((p) => p.stock_quantity === 0);
    }

    // Sort by stock ascending (lowest first)
    products.sort((a, b) => a.stock_quantity - b.stock_quantity);

    const lowStockCount = memoryDb.getProducts().filter(
      (p) => p.stock_quantity <= p.low_stock_threshold && p.stock_quantity > 0
    ).length;

    const outOfStockCount = memoryDb.getProducts().filter((p) => p.stock_quantity === 0).length;

    return NextResponse.json({
      products,
      meta: {
        totalProducts: memoryDb.getProducts().length,
        lowStockCount,
        outOfStockCount,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch inventory' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = stockAdjustmentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation error', details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { product_id, quantity_changed, movement_type, notes } = parsed.data;

    const updatedProduct = memoryDb.adjustStock(
      product_id,
      quantity_changed,
      movement_type,
      notes
    );

    if (!updatedProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      product: updatedProduct,
      message: `Stock ${quantity_changed > 0 ? 'increased' : 'decreased'} by ${Math.abs(quantity_changed)} units`,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to adjust inventory' }, { status: 500 });
  }
}
