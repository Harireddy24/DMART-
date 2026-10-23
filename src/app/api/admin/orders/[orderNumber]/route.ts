import { NextResponse } from 'next/server';
import { memoryDb } from '@/lib/mock-data';
import { verifyAdminAuth } from '@/lib/admin-auth';
import { OrderStatus } from '@/types';

interface RouteParams {
  params: {
    orderNumber: string;
  };
}

const VALID_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'return_requested',
  'returned',
];

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const auth = await verifyAdminAuth(request);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error || 'Unauthorized' }, { status: 401 });
    }

    const { orderNumber } = params;
    const order = memoryDb.orders.find(
      (o) => o.order_number === orderNumber || o.id === orderNumber
    );

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error('Error fetching order:', error);
    return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const auth = await verifyAdminAuth(request);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error || 'Unauthorized' }, { status: 401 });
    }

    const { orderNumber } = params;
    const order = memoryDb.orders.find(
      (o) => o.order_number === orderNumber || o.id === orderNumber
    );

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const body = await request.json();
    const newStatus = body.status as OrderStatus;
    const adminNotes = body.admin_notes as string | undefined;

    if (newStatus && !VALID_STATUSES.includes(newStatus)) {
      return NextResponse.json(
        { error: `Invalid order status. Allowed values: ${VALID_STATUSES.join(', ')}` },
        { status: 400 }
      );
    }

    const previousStatus = order.status;

    if (newStatus) {
      // Restock inventory if transitioning to cancelled and was not cancelled before
      if (newStatus === 'cancelled' && previousStatus !== 'cancelled') {
        order.cancelled_at = new Date().toISOString();
        order.cancellation_reason = adminNotes || 'Cancelled by administrator';
        if (order.order_items) {
          for (const item of order.order_items) {
            memoryDb.restoreStock(
              item.product_id,
              item.quantity,
              order.order_number,
              `Admin cancellation: ${adminNotes || 'Order status updated to cancelled'}`
            );
          }
        }
      }

      // Mark delivered
      if (newStatus === 'delivered' && !order.delivered_at) {
        order.delivered_at = new Date().toISOString();
        if (order.payment_method === 'cod') {
          order.payment_status = 'paid';
        }
      }

      order.status = newStatus;
    }

    if (adminNotes) {
      order.notes = order.notes ? `${order.notes} | Admin: ${adminNotes}` : `Admin: ${adminNotes}`;
    }

    order.updated_at = new Date().toISOString();

    return NextResponse.json(order);
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}
