import { NextResponse } from 'next/server';
import { memoryDb } from '@/lib/mock-data';
import { offerSchema } from '@/lib/validations';
import { Offer } from '@/types';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const activeOnly = url.searchParams.get('active') === 'true';
    let offers = memoryDb.getOffers();

    if (activeOnly) {
      const now = Date.now();
      offers = offers.filter(
        (o) =>
          o.is_active &&
          new Date(o.starts_at).getTime() <= now &&
          new Date(o.ends_at).getTime() >= now
      );
    }

    return NextResponse.json({ offers });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch offers' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = offerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation error', details: parsed.error.format() },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (data.code) {
      const existing = memoryDb.getOffers().find(
        (o) => o.code?.toUpperCase() === data.code!.toUpperCase()
      );
      if (existing) {
        return NextResponse.json({ error: 'An offer with this code already exists' }, { status: 409 });
      }
    }

    const newOffer: Offer = {
      id: `o-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      code: data.code || null,
      title: data.title,
      description: data.description,
      banner_url: data.banner_url || null,
      discount_type: data.discount_type,
      discount_value: data.discount_value,
      max_discount_amount: data.max_discount_amount || null,
      min_order_amount: data.min_order_amount,
      starts_at: new Date(data.starts_at).toISOString(),
      ends_at: new Date(data.ends_at).toISOString(),
      usage_limit: data.usage_limit || null,
      usage_count: 0,
      per_user_limit: data.per_user_limit || 1,
      is_active: data.is_active,
    };

    memoryDb.offers.push(newOffer);

    return NextResponse.json({ offer: newOffer }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create offer' }, { status: 500 });
  }
}
