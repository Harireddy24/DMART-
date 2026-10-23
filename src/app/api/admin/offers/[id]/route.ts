import { NextResponse } from 'next/server';
import { memoryDb } from '@/lib/mock-data';
import { baseOfferSchema } from '@/lib/validations';

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const offer = memoryDb.getOffers().find((o) => o.id === params.id);
  if (!offer) return NextResponse.json({ error: 'Offer not found' }, { status: 404 });
  return NextResponse.json({ offer });
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const offer = memoryDb.offers.find((o) => o.id === params.id);
    if (!offer) return NextResponse.json({ error: 'Offer not found' }, { status: 404 });

    const body = await request.json();
    const parsed = baseOfferSchema.partial().safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation error', details: parsed.error.format() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    Object.assign(offer, {
      ...data,
      starts_at: data.starts_at ? new Date(data.starts_at).toISOString() : offer.starts_at,
      ends_at: data.ends_at ? new Date(data.ends_at).toISOString() : offer.ends_at,
      updated_at: new Date().toISOString(),
    });

    return NextResponse.json({ offer });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update offer' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const idx = memoryDb.offers.findIndex((o) => o.id === params.id);
  if (idx === -1) return NextResponse.json({ error: 'Offer not found' }, { status: 404 });

  memoryDb.offers.splice(idx, 1);
  return NextResponse.json({ message: 'Offer deleted successfully' });
}
