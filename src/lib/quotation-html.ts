/**
 * Wrap pre-rendered quotation body markup in a self-contained HTML document
 * for server-side PDF generation. Fonts come from Google Fonts (mapped onto
 * the same CSS variables the component uses); the logo is a data URI in the body.
 */
export function quotationHtmlShell(bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; }
  :root {
    --font-space-grotesk: 'Space Grotesk';
    --font-jetbrains-mono: 'JetBrains Mono';
    --font-instrument-sans: 'Instrument Sans';
  }
  html, body { margin: 0; padding: 0; background: #fff;
    -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  /* Page top/bottom whitespace is handled by the PDF page margins so every
     page (including continuation pages) breathes. Keep only side gutters. */
  .quotation-sheet { box-shadow: none !important; border-radius: 0 !important;
    width: 100% !important; padding-top: 0 !important; padding-bottom: 0 !important; }
  /* No CSS @page margin here — it would override the Puppeteer page margins
     (top/bottom) that give every continuation page its top breathing room. */
  @page { size: A4; }
</style>
</head>
<body>${bodyHtml}</body>
</html>`;
}
