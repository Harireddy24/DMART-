import { NextResponse } from 'next/server';
import { DbService } from '@/lib/db-service';

export async function GET(request: Request) {
  try {
    const offers = await DbService.getActiveOffers();
    return NextResponse.json({ offers });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch offers' }, { status: 500 });
  }
}
