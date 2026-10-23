import { NextResponse } from 'next/server';
import { createHmac } from 'crypto';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const paymentMode = process.env.NEXT_PUBLIC_PAYMENT_MODE || 'mock';

    if (paymentMode === 'mock') {
      // In mock mode, always verify successfully
      const { order_id, payment_id, order_number } = body;

      if (!order_id) {
        return NextResponse.json({ error: 'Missing order ID' }, { status: 400 });
      }

      return NextResponse.json({
        verified: true,
        payment_id: payment_id || `mock_pay_${Date.now()}`,
        order_id,
        order_number,
        message: 'Mock payment verified successfully',
      });
    }

    if (paymentMode === 'razorpay') {
      const razorpaySecret = process.env.RAZORPAY_KEY_SECRET;
      if (!razorpaySecret) {
        return NextResponse.json({ error: 'Razorpay secret not configured' }, { status: 503 });
      }

      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return NextResponse.json({ error: 'Missing payment verification fields' }, { status: 400 });
      }

      // Verify HMAC signature from Razorpay
      const expectedSignature = createHmac('sha256', razorpaySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      if (expectedSignature !== razorpay_signature) {
        return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 });
      }

      return NextResponse.json({
        verified: true,
        payment_id: razorpay_payment_id,
        order_id: razorpay_order_id,
      });
    }

    return NextResponse.json({ error: 'Invalid payment mode' }, { status: 500 });
  } catch (error) {
    console.error('Payment verify error:', error);
    return NextResponse.json({ error: 'Payment verification failed' }, { status: 500 });
  }
}
