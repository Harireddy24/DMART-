import { NextResponse } from 'next/server';
import { memoryDb } from '@/lib/mock-data';
import { baseProductSchema } from '@/lib/validations';

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const product = memoryDb.getProducts().find((p) => p.id === params.id);
  if (!product) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const product = memoryDb.products.find((p) => p.id === params.id);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const body = await request.json();
    const parsed = baseProductSchema.partial().safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation error', details: parsed.error.format() },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Update fields
    Object.assign(product, {
      ...data,
      updated_at: new Date().toISOString(),
    });

    // Recalculate discount
    if (data.original_price !== undefined || data.selling_price !== undefined) {
      const orig = product.original_price;
      const sell = product.selling_price;
      product.discount_percentage = orig > 0
        ? Math.round(((orig - sell) / orig) * 100)
        : 0;
    }

    return NextResponse.json({ product });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const product = memoryDb.products.find((p) => p.id === params.id);
  if (!product) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }

  // Soft delete
  product.is_active = false;
  product.updated_at = new Date().toISOString();

  return NextResponse.json({ message: 'Product deactivated successfully' });
}
