import { NextResponse } from 'next/server';
import { DbService } from '@/lib/db-service';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const code = url.searchParams.get('code');

    if (!code) {
      return NextResponse.json({ error: 'Coupon code is required' }, { status: 400 });
    }

    const offer = await DbService.getOfferByCode(code);

    if (!offer) {
      return NextResponse.json({ error: 'Invalid or expired coupon code' }, { status: 404 });
    }

    const now = new Date();
    if (!offer.is_active) {
      return NextResponse.json({ error: 'This coupon is currently inactive' }, { status: 404 });
    }

    if (now < new Date(offer.starts_at)) {
      return NextResponse.json({ error: 'This coupon has not started yet' }, { status: 400 });
    }

    if (now > new Date(offer.ends_at)) {
      return NextResponse.json({ error: 'This coupon has expired' }, { status: 400 });
    }

    if (offer.usage_limit && offer.usage_count >= offer.usage_limit) {
      return NextResponse.json({ error: 'This coupon usage limit has been reached' }, { status: 400 });
    }

    // Return the offer (stripped of sensitive fields)
    return NextResponse.json({
      offer: {
        id: offer.id,
        code: offer.code,
        title: offer.title,
        description: offer.description,
        discount_type: offer.discount_type,
        discount_value: offer.discount_value,
        max_discount_amount: offer.max_discount_amount,
        min_order_amount: offer.min_order_amount,
        starts_at: offer.starts_at,
        ends_at: offer.ends_at,
        is_active: offer.is_active,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to validate coupon' }, { status: 500 });
  }
}
