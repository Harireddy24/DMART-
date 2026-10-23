import { NextResponse } from 'next/server';

// Mock payment order creation. In production, call Razorpay API.
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { amount, currency = 'INR', order_number } = body;

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: 'Invalid payment amount' }, { status: 400 });
    }

    const paymentMode = process.env.NEXT_PUBLIC_PAYMENT_MODE || 'mock';

    if (paymentMode === 'mock') {
      // Simulate payment gateway response
      const mockOrderId = `mock_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
      return NextResponse.json({
        mock: true,
        order_id: mockOrderId,
        amount,
        currency,
        key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_mock',
        order_number,
      });
    }

    if (paymentMode === 'razorpay') {
      // Validate env vars
      const razorpayKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      const razorpaySecret = process.env.RAZORPAY_KEY_SECRET;

      if (!razorpayKeyId || !razorpaySecret) {
        return NextResponse.json(
          { error: 'Razorpay credentials not configured' },
          { status: 503 }
        );
      }

      // In a real implementation, call Razorpay API:
      // const response = await fetch('https://api.razorpay.com/v1/orders', {
      //   method: 'POST',
      //   headers: {
      //     Authorization: `Basic ${Buffer.from(`${razorpayKeyId}:${razorpaySecret}`).toString('base64')}`,
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({
      //     amount: Math.round(amount * 100), // Razorpay uses paise
      //     currency,
      //     receipt: order_number,
      //   }),
      // });

      return NextResponse.json({
        error: 'Live Razorpay integration requires credentials. Using mock mode.',
        suggestion: 'Set NEXT_PUBLIC_PAYMENT_MODE=mock to use the test simulator.',
      }, { status: 503 });
    }

    return NextResponse.json({ error: 'Invalid payment mode configured' }, { status: 500 });
  } catch (error) {
    console.error('Payment create order error:', error);
    return NextResponse.json({ error: 'Failed to create payment order' }, { status: 500 });
  }
}
