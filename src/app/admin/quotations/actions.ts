"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function assertAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") throw new Error("Unauthorized");
  return session.user;
}

export type QuotationInput = {
  clientId?: string | null;
  fromName: string;
  fromDetails: string;
  billedToName: string;
  billedToDesc: string;
  issuedDate: string; // ISO date (yyyy-mm-dd)
  validDays: number;
  items: { title: string; description: string }[];
  subtotal: number; // paise
  taxLabel: string;
  taxAmount: number; // paise
  total: number; // paise
  terms: string;
  paymentTo: string;
};

// DDWD + yyyymmdd + 2-digit daily sequence, e.g. DDWD2026061605
async function nextQuotationNumber(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const dayStart = new Date(y, date.getMonth(), date.getDate());
  const dayEnd = new Date(y, date.getMonth(), date.getDate() + 1);
  const countToday = await prisma.quotation.count({
    where: { createdAt: { gte: dayStart, lt: dayEnd } },
  });
  const seq = String(countToday + 1).padStart(2, "0");
  return `DDWD${y}${m}${d}${seq}`;
}

export async function createQuotation(input: QuotationInput) {
  await assertAdmin();

  if (!input.billedToName?.trim()) throw new Error("Client name is required");
  if (!input.items?.length) throw new Error("Add at least one module");

  const now = new Date();
  const number = await nextQuotationNumber(now);

  const quotation = await prisma.quotation.create({
    data: {
      number,
      clientId: input.clientId || null,
      fromName: input.fromName,
      fromDetails: input.fromDetails,
      billedToName: input.billedToName,
      billedToDesc: input.billedToDesc,
      issuedDate: input.issuedDate ? new Date(input.issuedDate) : now,
      validDays: input.validDays,
      items: input.items,
      subtotal: input.subtotal,
      taxLabel: input.taxLabel || null,
      taxAmount: input.taxAmount,
      total: input.total,
      terms: input.terms,
      paymentTo: input.paymentTo,
    },
  });

  revalidatePath("/admin/quotations");
  return { id: quotation.id };
}

// Update an existing quotation in place. The number, status and created date
// are preserved; only the editable content changes.
export async function updateQuotation(id: string, input: QuotationInput) {
  await assertAdmin();

  if (!input.billedToName?.trim()) throw new Error("Client name is required");
  if (!input.items?.length) throw new Error("Add at least one module");

  await prisma.quotation.update({
    where: { id },
    data: {
      clientId: input.clientId || null,
      fromName: input.fromName,
      fromDetails: input.fromDetails,
      billedToName: input.billedToName,
      billedToDesc: input.billedToDesc,
      issuedDate: input.issuedDate ? new Date(input.issuedDate) : undefined,
      validDays: input.validDays,
      items: input.items,
      subtotal: input.subtotal,
      taxLabel: input.taxLabel || null,
      taxAmount: input.taxAmount,
      total: input.total,
      terms: input.terms,
      paymentTo: input.paymentTo,
    },
  });

  revalidatePath("/admin/quotations");
  revalidatePath(`/admin/quotations/${id}`);
  return { id };
}

export async function setQuotationStatus(formData: FormData) {
  await assertAdmin();
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));
  await prisma.quotation.update({ where: { id }, data: { status: status as never } });
  revalidatePath("/admin/quotations");
  revalidatePath(`/admin/quotations/${id}`);
}

export async function deleteQuotation(formData: FormData) {
  await assertAdmin();
  const id = String(formData.get("id"));
  await prisma.quotation.delete({ where: { id } });
  revalidatePath("/admin/quotations");
  redirect("/admin/quotations");
}

// Clone an existing quotation as a fresh DRAFT with a new number, then open it.
export async function duplicateQuotation(formData: FormData) {
  await assertAdmin();
  const id = String(formData.get("id"));
  const src = await prisma.quotation.findUnique({ where: { id } });
  if (!src) throw new Error("Quotation not found");

  const now = new Date();
  const number = await nextQuotationNumber(now);

  const copy = await prisma.quotation.create({
    data: {
      number,
      status: "DRAFT",
      clientId: src.clientId,
      fromName: src.fromName,
      fromDetails: src.fromDetails,
      billedToName: src.billedToName,
      billedToDesc: src.billedToDesc,
      issuedDate: now,
      validDays: src.validDays,
      items: src.items ?? [],
      subtotal: src.subtotal,
      taxLabel: src.taxLabel,
      taxAmount: src.taxAmount,
      total: src.total,
      terms: src.terms,
      paymentTo: src.paymentTo,
    },
  });

  revalidatePath("/admin/quotations");
  redirect(`/admin/quotations/${copy.id}`);
}
