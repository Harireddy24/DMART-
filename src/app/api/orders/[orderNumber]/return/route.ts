import { NextResponse } from 'next/server';
import { DbService } from '@/lib/db-service';
import { returnRequestSchema } from '@/lib/validations';

export async function POST(
  request: Request,
  { params }: { params: { orderNumber: string } }
) {
  try {
    const body = await request.json();
    const parsed = returnRequestSchema.safeParse({
      ...body,
      order_id: params.orderNumber,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid return request', details: parsed.error.format() },
        { status: 400 }
      );
    }

    const userId = body.user_id || 'u1111111-1111-1111-1111-111111111101';

    const result = await DbService.requestReturn(
      params.orderNumber,
      userId,
      {
        reason: parsed.data.reason,
        items: parsed.data.items,
        notes: parsed.data.notes,
      }
    );

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 422 });
    }

    const order = await DbService.getOrderById(params.orderNumber);
    return NextResponse.json({ success: true, order });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to submit return request' }, { status: 500 });
  }
}
