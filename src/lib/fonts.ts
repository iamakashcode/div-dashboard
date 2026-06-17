import { Space_Grotesk, JetBrains_Mono, Instrument_Sans } from "next/font/google";

// Brand fonts used by the quotation document (matches the source design).
export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-instrument-sans",
  display: "swap",
});

export const quotationFontVars = `${spaceGrotesk.variable} ${jetbrainsMono.variable} ${instrumentSans.variable}`;
