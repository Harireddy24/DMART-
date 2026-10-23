import { NextResponse } from 'next/server';
import { memoryDb } from '@/lib/mock-data';
import { verifyAdminAuth } from '@/lib/admin-auth';

interface RouteParams {
  params: {
    orderNumber: string;
  };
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
    const { action, admin_notes } = body;

    if (action !== 'approve' && action !== 'reject') {
      return NextResponse.json(
        { error: 'Invalid action. Must be "approve" or "reject"' },
        { status: 400 }
      );
    }

    if (!order.cancellation_request) {
      return NextResponse.json(
        { error: 'No cancellation request found for this order' },
        { status: 400 }
      );
    }

    const resolvedAt = new Date().toISOString();

    if (action === 'approve') {
      order.cancellation_request.status = 'approved';
      order.cancellation_request.admin_notes = admin_notes || 'Cancellation approved by admin';
      order.cancellation_request.resolved_at = resolvedAt;

      const previousStatus = order.status;
      order.status = 'cancelled';
      order.cancelled_at = resolvedAt;
      order.cancellation_reason = order.cancellation_request.reason;

      if (order.payment_status === 'paid') {
        order.payment_status = 'refunded';
      }

      // Restock items if not already cancelled
      if (previousStatus !== 'cancelled' && order.order_items) {
        for (const item of order.order_items) {
          memoryDb.restoreStock(
            item.product_id,
            item.quantity,
            order.order_number,
            `Cancellation request approved: ${order.cancellation_request.reason}`
          );
        }
      }
    } else {
      order.cancellation_request.status = 'rejected';
      order.cancellation_request.admin_notes = admin_notes || 'Cancellation rejected by admin';
      order.cancellation_request.resolved_at = resolvedAt;
    }

    order.updated_at = resolvedAt;

    return NextResponse.json({
      success: true,
      message: `Cancellation request ${action}d successfully`,
      order,
    });
  } catch (error) {
    console.error('Error handling cancellation request:', error);
    return NextResponse.json(
      { error: 'Failed to process cancellation request' },
      { status: 500 }
    );
  }
}
