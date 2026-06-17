import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { razorpay } from "@/lib/razorpay";
import { z } from "zod";

const bodySchema = z.object({
  serviceId: z.string().min(1),
});

// Creates a Razorpay order for renewing one of the client's services.
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "CLIENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const client = await prisma.client.findUnique({
    where: { userId: session.user.id },
  });
  if (!client) {
    return NextResponse.json({ error: "Client profile missing" }, { status: 404 });
  }

  const service = await prisma.service.findFirst({
    where: { id: parsed.data.serviceId, clientId: client.id },
  });
  if (!service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  // Create our internal order first, then the Razorpay order.
  const order = await prisma.order.create({
    data: {
      clientId: client.id,
      serviceId: service.id,
      amount: service.amount,
      currency: "INR",
      description: `Renewal: ${service.name}`,
    },
  });

  const rzpOrder = await razorpay().orders.create({
    amount: service.amount, // paise
    currency: "INR",
    receipt: order.id,
    notes: { orderId: order.id, serviceId: service.id, clientId: client.id },
  });

  await prisma.order.update({
    where: { id: order.id },
    data: { razorpayOrderId: rzpOrder.id },
  });

  return NextResponse.json({
    orderId: order.id,
    razorpayOrderId: rzpOrder.id,
    amount: service.amount,
    currency: "INR",
    keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    serviceName: service.name,
    customer: { name: session.user.name, email: session.user.email },
  });
}
