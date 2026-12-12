import type { Metadata } from "next";
import { Manrope, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { getInstellingen } from "@/lib/instellingen";
import { InstellingenProvider } from "@/components/InstellingenProvider";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Popkoor Divers — Koor uit Gilze",
  description:
    "Popkoor Divers is een bruisend popkoor uit Gilze. Samen zingen, samen genieten. Ontdek wie we zijn en kom een keer luisteren!",
  icons: {
    icon: [
      { url: "/favicon/favicon.ico" },
      { url: "/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/favicon/apple-touch-icon.png",
    other: [
      { url: "/favicon/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
    ],
  },
  manifest: "/favicon/site.webmanifest",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const instellingen = await getInstellingen();
  return (
    <html lang="nl" data-scroll-behavior="smooth" className={`${manrope.variable} ${bricolage.variable}`}>
      <body>
        {/* Zonder JavaScript komt niets "in beeld": dan alles meteen tonen */}
        <noscript>
          <style>{`.reveal, .reveal-tekst > span { opacity: 1 !important; animation: none !important; }`}</style>
        </noscript>
        <InstellingenProvider value={instellingen}>{children}</InstellingenProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
