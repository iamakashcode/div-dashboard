import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { fulfillOrder } from "@/lib/fulfillment";

// Razorpay -> our server. Configure in Dashboard -> Settings -> Webhooks,
// subscribe to `payment.captured`, and set RAZORPAY_WEBHOOK_SECRET.
// This is the durable source of truth for marking renewals paid.
export async function POST(req: Request) {
  const signature = req.headers.get("x-razorpay-signature") ?? "";
  const rawBody = await req.text();

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(rawBody);

  if (event.event === "payment.captured") {
    const payment = event.payload?.payment?.entity;
    if (payment?.order_id && payment?.id) {
      await fulfillOrder({
        razorpayOrderId: payment.order_id,
        razorpayPaymentId: payment.id,
        method: payment.method,
      });
    }
  }

  // Always 200 quickly so Razorpay doesn't retry a handled event.
  return NextResponse.json({ received: true });
}
