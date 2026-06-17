"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { QuotationDocument, type QuotationDocData } from "@/components/quotation-document";
import { createQuotation, updateQuotation } from "@/app/admin/quotations/actions";

type Item = { title: string; description: string };

export type QuotationInitial = {
  id: string;
  number: string;
  clientId: string | null;
  billedToName: string;
  billedToDesc: string;
  issuedDate: string; // yyyy-mm-dd
  validDays: number;
  fromDetails: string;
  items: Item[];
  subtotalRupees: number;
  taxRate: number;
  terms: string;
  paymentTo: string;
};

const DEFAULT_ITEMS: Item[] = [
  { title: "Website Design & Development", description: "Custom-built on Next.js for speed & scale · Node.js backend for APIs & server-side logic · modern UI/UX tailored to your brand" },
  { title: "Web Hosting (1 Year)", description: "Fast, secure hosting included for one full year" },
  { title: "Payment Gateway Integration", description: "Integration with major providers — Razorpay, PhonePe & more" },
  { title: "Social Media Integration", description: "Connect Instagram, Facebook & other platforms" },
  { title: "Admin Panel (CMS)", description: "Easy dashboard to manage content, categories, orders & more" },
  { title: "Customer Reviews / Ratings", description: "Let customers leave feedback & rate products" },
  { title: "Voucher / Coupon System", description: "Generate & manage discount codes to boost sales" },
  { title: "User Authentication", description: "Secure login & sign-up" },
  { title: "SEO Optimized", description: "Search-friendly URLs, meta tags & fast loading" },
  { title: "Mobile-Friendly Design", description: "Fully responsive across smartphones & tablets" },
];

const DEFAULT_FROM = "641, Satya The Hive, Sector 102\nGurgaon, Haryana\nhello@desirediv.com · +91 98712 28880";
const DEFAULT_TERMS = "All quoted rates are valid for 15 days.\n50% of the total is payable in advance.\nBalance due on project delivery.";
const DEFAULT_PAYMENT = "Desire Div · Account details shared\non acceptance of this quotation.\nQuestions? hello@desirediv.com";

const inr = (paise: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(paise / 100);

const input = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none";
const label = "mb-1 block text-xs font-medium text-gray-500";

export function QuotationBuilder({
  clients,
  initial,
}: {
  clients: { id: string; companyName: string }[];
  initial?: QuotationInitial;
}) {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const isEdit = Boolean(initial);

  const [clientId, setClientId] = useState(initial?.clientId ?? "");
  const [billedToName, setBilledToName] = useState(initial?.billedToName ?? "");
  const [billedToDesc, setBilledToDesc] = useState(
    initial?.billedToDesc ?? "Scope, pricing and terms for your\nwebsite design & development build.",
  );
  const [issuedDate, setIssuedDate] = useState(initial?.issuedDate ?? today);
  const [validDays, setValidDays] = useState(initial?.validDays ?? 15);
  const [fromName] = useState("Desire Div");
  const [fromDetails, setFromDetails] = useState(initial?.fromDetails ?? DEFAULT_FROM);
  const [items, setItems] = useState<Item[]>(initial?.items?.length ? initial.items : DEFAULT_ITEMS);
  const [subtotalRupees, setSubtotalRupees] = useState(initial?.subtotalRupees ?? 0);
  const [taxRate, setTaxRate] = useState(initial?.taxRate ?? 18);
  const [terms, setTerms] = useState(initial?.terms ?? DEFAULT_TERMS);
  const [paymentTo, setPaymentTo] = useState(initial?.paymentTo ?? DEFAULT_PAYMENT);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // money
  const subtotalPaise = Math.round((Number(subtotalRupees) || 0) * 100);
  const taxAmount = Math.round((subtotalPaise * (Number(taxRate) || 0)) / 100);
  const total = subtotalPaise + taxAmount;
  const taxLabel = taxRate > 0 ? `GST (${taxRate}%)` : "";

  const cleanItems = useMemo(
    () => items.filter((it) => it.title.trim() || it.description.trim()),
    [items],
  );

  const docData: QuotationDocData = {
    number: initial?.number ?? "DDWD••••••••",
    issuedDate: new Date(issuedDate + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
    validDays: Number(validDays) || 0,
    fromName,
    fromDetails,
    billedToName: billedToName || "Client name",
    billedToDesc,
    items: cleanItems.length ? cleanItems : [{ title: "Add a module…", description: "" }],
    subtotalStr: inr(subtotalPaise),
    taxLabel,
    taxStr: inr(taxAmount),
    totalStr: inr(total),
    terms,
    paymentTo,
  };

  function updateItem(i: number, patch: Partial<Item>) {
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  }
  function addItem() {
    setItems((prev) => [...prev, { title: "", description: "" }]);
  }
  function removeItem(i: number) {
    setItems((prev) => prev.filter((_, idx) => idx !== i));
  }
  function move(i: number, dir: -1 | 1) {
    setItems((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  async function save() {
    setError("");
    if (!billedToName.trim()) return setError("Enter the client (billed to) name.");
    if (!cleanItems.length) return setError("Add at least one module.");
    setSaving(true);
    const payload = {
      clientId: clientId || null,
      fromName,
      fromDetails,
      billedToName: billedToName.trim(),
      billedToDesc,
      issuedDate,
      validDays: Number(validDays) || 15,
      items: cleanItems,
      subtotal: subtotalPaise,
      taxLabel,
      taxAmount,
      total,
      terms,
      paymentTo,
    };
    try {
      const { id } = initial
        ? await updateQuotation(initial.id, payload)
        : await createQuotation(payload);
      router.push(`/admin/quotations/${id}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save quotation");
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEdit ? `Edit ${initial?.number}` : "Quotation builder"}
          </h1>
          <p className="mt-1 text-sm text-gray-500">Live preview on the right · matches the print design exactly</p>
        </div>
        <div className="flex items-center gap-3">
          {error && <span className="text-sm text-red-600">{error}</span>}
          <button
            onClick={save}
            disabled={saving}
            className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
          >
            {saving ? "Saving…" : isEdit ? "Save changes" : "Save quotation"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        {/* Controls */}
        <div className="space-y-6">
          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-semibold text-gray-900">Billed to</h2>
            <div className="space-y-3">
              <div>
                <label className={label}>Link to existing client (optional)</label>
                <select
                  className={input}
                  value={clientId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setClientId(id);
                    const c = clients.find((x) => x.id === id);
                    if (c && !billedToName) setBilledToName(c.companyName);
                  }}
                >
                  <option value="">— Not linked —</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>{c.companyName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={label}>Client / company name *</label>
                <input className={input} value={billedToName} onChange={(e) => setBilledToName(e.target.value)} placeholder="e.g. Skill Serve" />
              </div>
              <div>
                <label className={label}>Sub-line (under client name)</label>
                <textarea className={input} rows={2} value={billedToDesc} onChange={(e) => setBilledToDesc(e.target.value)} />
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-semibold text-gray-900">Details</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={label}>Issued date</label>
                <input type="date" className={input} value={issuedDate} onChange={(e) => setIssuedDate(e.target.value)} />
              </div>
              <div>
                <label className={label}>Valid for (days)</label>
                <input type="number" min={1} className={input} value={validDays} onChange={(e) => setValidDays(Number(e.target.value))} />
              </div>
            </div>
            <div className="mt-3">
              <label className={label}>From (your details)</label>
              <textarea className={input} rows={3} value={fromDetails} onChange={(e) => setFromDetails(e.target.value)} />
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900">Scope of work · {cleanItems.length} modules</h2>
              <button onClick={addItem} className="flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium hover:bg-gray-50">
                <Plus size={14} /> Add module
              </button>
            </div>
            <div className="space-y-3">
              {items.map((it, i) => (
                <div key={i} className="rounded-lg border border-gray-200 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-red-500">{String(i + 1).padStart(2, "0")}</span>
                    <div className="flex items-center gap-1">
                      <button onClick={() => move(i, -1)} disabled={i === 0} className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-30" title="Move up"><ArrowUp size={14} /></button>
                      <button onClick={() => move(i, 1)} disabled={i === items.length - 1} className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-30" title="Move down"><ArrowDown size={14} /></button>
                      <button onClick={() => removeItem(i)} className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600" title="Remove"><Trash2 size={14} /></button>
                    </div>
                  </div>
                  <input className={`${input} mb-2 font-medium`} value={it.title} onChange={(e) => updateItem(i, { title: e.target.value })} placeholder="Module title" />
                  <textarea className={input} rows={2} value={it.description} onChange={(e) => updateItem(i, { description: e.target.value })} placeholder="What's included" />
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-semibold text-gray-900">Pricing</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={label}>Subtotal (₹)</label>
                <input type="number" min={0} className={input} value={subtotalRupees} onChange={(e) => setSubtotalRupees(Number(e.target.value))} />
              </div>
              <div>
                <label className={label}>GST / tax rate (%)</label>
                <input type="number" min={0} max={100} className={input} value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))} />
              </div>
            </div>
            <div className="mt-3 space-y-1 rounded-lg bg-gray-50 p-3 text-sm">
              <div className="flex justify-between text-gray-600"><span>Subtotal</span><span className="font-mono">{inr(subtotalPaise)}</span></div>
              {taxRate > 0 && <div className="flex justify-between text-gray-600"><span>{taxLabel}</span><span className="font-mono">{inr(taxAmount)}</span></div>}
              <div className="flex justify-between border-t border-gray-200 pt-1 font-semibold text-gray-900"><span>Grand total</span><span className="font-mono">{inr(total)}</span></div>
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-semibold text-gray-900">Terms & payment</h2>
            <div className="space-y-3">
              <div>
                <label className={label}>Terms</label>
                <textarea className={input} rows={3} value={terms} onChange={(e) => setTerms(e.target.value)} />
              </div>
              <div>
                <label className={label}>Payment to</label>
                <textarea className={input} rows={3} value={paymentTo} onChange={(e) => setPaymentTo(e.target.value)} />
              </div>
            </div>
          </section>
        </div>

        {/* Live preview */}
        <div className="lg:sticky lg:top-4">
          <div className="overflow-auto rounded-xl bg-[#EDEAE3] p-6">
            <div className="mx-auto origin-top" style={{ width: 794, zoom: 0.66 }}>
              <QuotationDocument data={docData} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
