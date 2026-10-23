import { NextResponse } from 'next/server';
import { DbService } from '@/lib/db-service';
import { checkoutSchema } from '@/lib/validations';
import { generateOrderNumber } from '@/lib/utils';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Validate request body
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { delivery_address, payment_method, coupon_code, notes } = parsed.data;

    // Get user ID from body (demo mode) or auth header
    const userId = body.user_id || 'u1111111-1111-1111-1111-111111111101';
    const items = body.items;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    const orderNumber = generateOrderNumber();

    const result = await DbService.createOrder({
      userId,
      orderNumber,
      items,
      shippingAddress: delivery_address,
      paymentMethod: payment_method,
      couponCode: coupon_code,
      notes,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 422 });
    }

    return NextResponse.json({ order: result.order }, { status: 201 });
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const userId = url.searchParams.get('user_id') || undefined;

    const orders = await DbService.getOrders(userId);
    return NextResponse.json({ orders });
  } catch (error) {
    console.error('Get orders error:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}
