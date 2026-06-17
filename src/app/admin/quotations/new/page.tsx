import { prisma } from "@/lib/prisma";
import { quotationFontVars } from "@/lib/fonts";
import { QuotationBuilder } from "./builder";

export const dynamic = "force-dynamic";

export default async function NewQuotationPage() {
  const clients = await prisma.client.findMany({
    orderBy: { companyName: "asc" },
    select: { id: true, companyName: true },
  });

  // Font CSS variables cascade down to the preview document.
  return (
    <div className={quotationFontVars}>
      <QuotationBuilder clients={clients} />
    </div>
  );
}
