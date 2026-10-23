import { NextResponse } from 'next/server';
import { DbService } from '@/lib/db-service';

export async function GET() {
  try {
    const movements = await DbService.getInventoryMovements();
    return NextResponse.json({ movements });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch inventory movements' }, { status: 500 });
  }
}
