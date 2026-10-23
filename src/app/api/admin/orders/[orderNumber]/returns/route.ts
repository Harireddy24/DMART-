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
    const { action, admin_notes, refund_amount } = body;

    if (action !== 'approve' && action !== 'reject') {
      return NextResponse.json(
        { error: 'Invalid action. Must be "approve" or "reject"' },
        { status: 400 }
      );
    }

    if (!order.return_request) {
      return NextResponse.json(
        { error: 'No return request found for this order' },
        { status: 400 }
      );
    }

    const resolvedAt = new Date().toISOString();

    if (action === 'approve') {
      order.return_request.status = 'approved';
      order.return_request.admin_notes = admin_notes || 'Return approved by admin';
      order.return_request.resolved_at = resolvedAt;

      if (refund_amount !== undefined && refund_amount !== null) {
        order.return_request.refund_amount = Number(refund_amount);
      }

      order.status = 'returned';
      order.payment_status = 'refunded';

      // Restock returned items
      if (order.return_request.items && Array.isArray(order.return_request.items)) {
        for (const item of order.return_request.items) {
          // Find matching product in order items or by item_id
          const matchingOrderItem = order.order_items?.find(
            (oi) => oi.id === item.item_id || oi.product_id === item.item_id
          );
          const productId = matchingOrderItem ? matchingOrderItem.product_id : item.item_id;

          memoryDb.adjustStock(
            productId,
            item.quantity,
            'return_restock',
            `Return approved: ${order.return_request.reason}`
          );
        }
      }
    } else {
      order.return_request.status = 'rejected';
      order.return_request.admin_notes = admin_notes || 'Return request rejected by admin';
      order.return_request.resolved_at = resolvedAt;
      order.status = 'delivered';
    }

    order.updated_at = resolvedAt;

    return NextResponse.json({
      success: true,
      message: `Return request ${action}d successfully`,
      order,
    });
  } catch (error) {
    console.error('Error handling return request:', error);
    return NextResponse.json({ error: 'Failed to process return request' }, { status: 500 });
  }
}
