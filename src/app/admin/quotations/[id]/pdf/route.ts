import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { createElement } from "react";
import puppeteer from "puppeteer";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { quotationHtmlShell } from "@/lib/quotation-html";
import { QuotationDocument, type QuotationItem } from "@/components/quotation-document";
import { formatINR, formatDate } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { id } = await params;
  const q = await prisma.quotation.findUnique({ where: { id } });
  if (!q) return new NextResponse("Not found", { status: 404 });

  const items = (q.items as unknown as QuotationItem[]) ?? [];
  const data = {
    number: q.number,
    issuedDate: formatDate(q.issuedDate),
    validDays: q.validDays,
    fromName: q.fromName,
    fromDetails: q.fromDetails ?? "",
    billedToName: q.billedToName,
    billedToDesc: q.billedToDesc ?? "",
    items,
    subtotalStr: formatINR(q.subtotal),
    taxLabel: q.taxLabel ?? "",
    taxStr: formatINR(q.taxAmount),
    totalStr: formatINR(q.total),
    terms: q.terms ?? "",
    paymentTo: q.paymentTo ?? "",
  };

  // Embed the logo so the headless browser doesn't need a server URL.
  const logoPath = path.join(process.cwd(), "public", "brand", "desirediv-logo.png");
  const logoSrc = `data:image/png;base64,${(await fs.readFile(logoPath)).toString("base64")}`;

  // Dynamic import avoids Next's static `react-dom/server` import restriction.
  const { renderToStaticMarkup } = await import("react-dom/server");
  const body = renderToStaticMarkup(createElement(QuotationDocument, { data, logoSrc }));
  const html = quotationHtmlShell(body);

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    // Wait for the linked web fonts to finish loading before rendering.
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    // Top/bottom margins apply to EVERY page, so content that flows onto a
    // second page no longer hugs the top edge. Left/right gutters come from
    // the sheet's own horizontal padding (see quotationHtmlShell).
    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "16mm", right: "0", bottom: "14mm", left: "0" },
    });

    return new NextResponse(Buffer.from(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${q.number}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } finally {
    await browser.close();
  }
}
