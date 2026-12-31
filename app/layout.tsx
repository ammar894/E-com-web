import type { Metadata, Viewport } from "next";
import { Figtree, Tenor_Sans } from "next/font/google";
import { getStore } from "@/lib/store";
import "./globals.css";

const body = Figtree({ subsets: ["latin"], variable: "--font-body" });
const display = Tenor_Sans({ subsets: ["latin"], weight: "400", variable: "--font-display" });

// Render every page on request, so admin changes show immediately.
export const dynamic = "force-dynamic";

export const viewport: Viewport = { themeColor: "#ffffff" };

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getStore();
  return {
    title: { default: `${settings.storeName} | Pakistani clothing for women`, template: `%s | ${settings.storeName}` },
    description: "Pret, formal, festive and unstitched Pakistani clothing for women, with cash on delivery.",
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
