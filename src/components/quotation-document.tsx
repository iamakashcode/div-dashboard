import type { CSSProperties } from "react";

export type QuotationItem = { title: string; description: string };

export type QuotationDocData = {
  number: string;
  issuedDate: string; // e.g. "16 Jun 2026"
  validDays: number;
  fromName: string;
  fromDetails: string;
  billedToName: string;
  billedToDesc: string;
  items: QuotationItem[];
  subtotalStr: string;
  taxLabel: string;
  taxStr: string;
  totalStr: string;
  terms: string;
  paymentTo: string;
};

const INK = "#1A1714";
const RED = "#FF3838";
const LABEL = "#AEA89F";
const BODY = "#6E6860";
const BODY2 = "#7A746C";
const BORDER = "#E6E2DB";
const HAIR = "#EFECE6";

const mono: CSSProperties = { fontFamily: "var(--font-jetbrains-mono), monospace" };
const grotesk: CSSProperties = { fontFamily: "var(--font-space-grotesk), sans-serif" };

const kicker: CSSProperties = {
  ...mono,
  fontSize: 9,
  letterSpacing: ".18em",
  textTransform: "uppercase",
  color: LABEL,
};

function multiline(text: string) {
  return text.split("\n").map((line, i) => (
    <span key={i}>
      {i > 0 && <br />}
      {line}
    </span>
  ));
}

/**
 * The editorial A4 quotation document. Rendered identically in the live
 * builder preview and on the print/view page. Content flows naturally;
 * print CSS (see globals.css `.quotation-print`) handles page breaks.
 */
export function QuotationDocument({
  data,
  logoSrc = "/brand/desirediv-logo.png",
}: {
  data: QuotationDocData;
  logoSrc?: string;
}) {
  return (
    <div
      className="quotation-sheet"
      style={{
        width: 794,
        background: "#fff",
        color: INK,
        padding: "56px 60px 40px",
        borderRadius: 5,
        boxShadow: "0 10px 44px rgba(20,16,12,.13)",
        fontFamily: "var(--font-instrument-sans), sans-serif",
        position: "relative",
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} alt="Desire Div" style={{ height: 30, width: "auto", display: "block" }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-end", ...mono }}>
          {[
            ["No.", data.number],
            ["Issued", data.issuedDate],
            ["Valid", `${data.validDays} days`],
          ].map(([k, v]) => (
            <div key={k} style={{ display: "flex", gap: 16, alignItems: "baseline" }}>
              <span style={{ fontSize: 9, letterSpacing: ".16em", color: LABEL, textTransform: "uppercase" }}>{k}</span>
              <span style={{ fontSize: 12, color: INK, letterSpacing: ".02em", whiteSpace: "nowrap" }}>{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Title */}
      <h1 style={{ ...grotesk, fontWeight: 600, fontSize: 50, lineHeight: 1, letterSpacing: "-.025em", margin: "38px 0 0", color: INK }}>
        Quotation<span style={{ color: RED }}>.</span>
      </h1>

      {/* From / Billed to */}
      <div style={{ marginTop: 30, borderTop: `1px solid ${BORDER}`, paddingTop: 22, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }}>
        <div>
          <div style={{ ...kicker, marginBottom: 12 }}>From</div>
          <div style={{ ...grotesk, fontWeight: 600, fontSize: 16, color: INK, marginBottom: 7 }}>{data.fromName}</div>
          <div style={{ fontSize: 13, lineHeight: 1.65, color: BODY }}>{multiline(data.fromDetails)}</div>
        </div>
        <div>
          <div style={{ ...kicker, marginBottom: 12 }}>Billed to</div>
          <div style={{ ...grotesk, fontWeight: 600, fontSize: 16, color: INK, marginBottom: 7 }}>{data.billedToName}</div>
          <div style={{ fontSize: 13, lineHeight: 1.65, color: BODY }}>{multiline(data.billedToDesc)}</div>
        </div>
      </div>

      {/* Scope of work header */}
      <div style={{ marginTop: 30, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ ...kicker, whiteSpace: "nowrap" }}>Scope of work</div>
        <div style={{ ...kicker, whiteSpace: "nowrap" }}>
          {data.items.length} module{data.items.length === 1 ? "" : "s"}
        </div>
      </div>

      {/* Table header */}
      <div style={{ marginTop: 14, display: "flex", gap: 18, paddingBottom: 9, borderBottom: `1.5px solid ${INK}` }}>
        <span style={{ width: 26, flexShrink: 0 }} />
        <div style={{ width: 222, flexShrink: 0, ...mono, fontSize: 9, letterSpacing: ".16em", textTransform: "uppercase", color: LABEL }}>Module</div>
        <div style={{ flex: 1, ...mono, fontSize: 9, letterSpacing: ".16em", textTransform: "uppercase", color: LABEL }}>What&apos;s included</div>
      </div>

      {/* Rows */}
      {data.items.map((item, i) => (
        <div
          key={i}
          style={{ breakInside: "avoid", display: "flex", alignItems: "baseline", gap: 18, padding: "15px 0", borderBottom: `1px solid ${HAIR}` }}
        >
          <span style={{ ...mono, fontSize: 12, color: RED, fontWeight: 500, width: 26, flexShrink: 0 }}>
            {String(i + 1).padStart(2, "0")}
          </span>
          <div style={{ width: 222, flexShrink: 0, ...grotesk, fontWeight: 600, fontSize: 14.5, color: INK, lineHeight: 1.3 }}>
            {item.title}
          </div>
          <div style={{ flex: 1, fontSize: 13, lineHeight: 1.55, color: BODY2 }}>{item.description}</div>
        </div>
      ))}

      {/* Totals */}
      <div style={{ marginTop: 28, display: "flex", justifyContent: "flex-end", breakInside: "avoid" }}>
        <div style={{ width: 320 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "9px 2px", borderTop: `1px solid ${BORDER}` }}>
            <span style={{ fontSize: 13, color: BODY }}>Subtotal</span>
            <span style={{ ...mono, fontSize: 13, color: INK }}>{data.subtotalStr}</span>
          </div>
          {data.taxLabel && (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "9px 2px", borderTop: `1px solid ${BORDER}` }}>
              <span style={{ fontSize: 13, color: BODY }}>{data.taxLabel}</span>
              <span style={{ ...mono, fontSize: 13, color: INK }}>{data.taxStr}</span>
            </div>
          )}
          <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center", background: RED, color: "#fff", padding: "15px 18px", borderRadius: 7 }}>
            <span style={{ ...grotesk, fontWeight: 600, fontSize: 13, letterSpacing: ".04em", textTransform: "uppercase" }}>Grand Total</span>
            <span style={{ ...grotesk, fontWeight: 700, fontSize: 21, letterSpacing: "-.01em" }}>{data.totalStr}</span>
          </div>
        </div>
      </div>

      {/* Terms / Payment to */}
      <div style={{ marginTop: 28, borderTop: `1px solid ${BORDER}`, paddingTop: 20, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, breakInside: "avoid" }}>
        <div>
          <div style={{ ...kicker, marginBottom: 12 }}>Terms</div>
          <div style={{ fontSize: 12.5, lineHeight: 1.85, color: BODY }}>{multiline(data.terms)}</div>
        </div>
        <div>
          <div style={{ ...kicker, marginBottom: 12 }}>Payment to</div>
          <div style={{ fontSize: 12.5, lineHeight: 1.85, color: BODY }}>{multiline(data.paymentTo)}</div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ marginTop: 28, borderTop: `1px solid ${BORDER}`, paddingTop: 16, display: "flex", justifyContent: "space-between", alignItems: "center", ...mono, fontSize: 11, letterSpacing: ".02em", color: "#8A857E" }}>
        <span style={{ color: INK }}>Thank you for your business.</span>
        <span>www.desirediv.com</span>
      </div>
    </div>
  );
}
