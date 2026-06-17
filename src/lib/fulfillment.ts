import { prisma } from "@/lib/prisma";
import { PaymentStatus } from "@/generated/prisma";

function addCycle(from: Date, cycle: string) {
  const d = new Date(from);
  switch (cycle) {
    case "MONTHLY":
      d.setMonth(d.getMonth() + 1);
      break;
    case "QUARTERLY":
      d.setMonth(d.getMonth() + 3);
      break;
    default: // YEARLY
      d.setFullYear(d.getFullYear() + 1);
  }
  return d;
}

function invoiceNumber() {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
  return `INV-${stamp}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

/**
 * Mark an order paid, record the payment, and extend the service renewal date.
 * Idempotent — safe to call from both the verify endpoint and the webhook.
 */
export async function fulfillOrder(args: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature?: string;
  method?: string;
}) {
  const order = await prisma.order.findUnique({
    where: { razorpayOrderId: args.razorpayOrderId },
    include: { service: true, payment: true },
  });
  if (!order) return { ok: false, reason: "order_not_found" as const };
  if (order.status === PaymentStatus.PAID) return { ok: true, already: true };

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: order.id },
      data: { status: PaymentStatus.PAID },
    });

    await tx.payment.upsert({
      where: { orderId: order.id },
      create: {
        clientId: order.clientId,
        orderId: order.id,
        serviceId: order.serviceId,
        amount: order.amount,
        status: PaymentStatus.PAID,
        razorpayPaymentId: args.razorpayPaymentId,
        razorpaySignature: args.razorpaySignature,
        method: args.method,
        invoiceNumber: invoiceNumber(),
        paidAt: new Date(),
      },
      update: {
        status: PaymentStatus.PAID,
        razorpayPaymentId: args.razorpayPaymentId,
        paidAt: new Date(),
      },
    });

    if (order.service) {
      // Extend from whichever is later: today or current renewal date.
      const base =
        order.service.renewalDate > new Date() ? order.service.renewalDate : new Date();
      await tx.service.update({
        where: { id: order.service.id },
        data: { renewalDate: addCycle(base, order.service.billingCycle), active: true },
      });
    }
  });

  return { ok: true };
}
