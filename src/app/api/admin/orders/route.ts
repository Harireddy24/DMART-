import { NextResponse } from 'next/server';
import { DbService } from '@/lib/db-service';
import { memoryDb } from '@/lib/mock-data';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const status = url.searchParams.get('status') || '';
    const search = url.searchParams.get('search') || '';
    const from = url.searchParams.get('from') || '';
    const to = url.searchParams.get('to') || '';

    let orders = await DbService.getOrders();

    if (status) {
      orders = orders.filter((o) => o.status === status);
    }

    if (search) {
      const q = search.toLowerCase();
      orders = orders.filter(
        (o) =>
          o.order_number.toLowerCase().includes(q) ||
          o.recipient_name.toLowerCase().includes(q) ||
          o.recipient_phone.includes(q)
      );
    }

    if (from) {
      orders = orders.filter((o) => new Date(o.created_at) >= new Date(from));
    }

    if (to) {
      orders = orders.filter((o) => new Date(o.created_at) <= new Date(to));
    }

    return NextResponse.json({ orders });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}
