import { NextResponse } from 'next/server';
import { DbService } from '@/lib/db-service';
import { memoryDb } from '@/lib/mock-data';
import { OrderStatus } from '@/types';

export async function GET(
  request: Request,
  { params }: { params: { orderNumber: string } }
) {
  try {
    const order = await DbService.getOrderById(params.orderNumber);
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }
    return NextResponse.json({ order });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { orderNumber: string } }
) {
  try {
    const body = await request.json();
    const { status } = body as { status: OrderStatus };

    const validStatuses: OrderStatus[] = [
      'pending', 'confirmed', 'processing', 'shipped',
      'delivered', 'cancelled', 'return_requested', 'returned'
    ];

    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const order = memoryDb.orders.find(
      (o) => o.id === params.orderNumber || o.order_number === params.orderNumber
    );

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    order.status = status;
    order.updated_at = new Date().toISOString();

    if (status === 'delivered') {
      order.delivered_at = new Date().toISOString();
    }

    return NextResponse.json({ order });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}
