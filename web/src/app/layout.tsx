import type { Metadata } from "next";
import { Geist_Mono, Inter, Plus_Jakarta_Sans } from "next/font/google";
import { isyeriGetir } from "@/modules/isyeri/queries";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const ofis = await isyeriGetir();
  const unvan = ofis?.unvan?.trim() || "Başkent Emlak";
  return {
    title: {
      default: `${unvan} — Satılık, Kiralık Emlak ve Portföy Platformu`,
      template: `%s · ${unvan}`,
    },
    description:
      "Satılık ve kiralık konut, villa, residence ve ticari emlak ilanları, AI danışman ve akıllı talep eşleştirme platformu.",
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${inter.variable} ${jakarta.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zemin text-metin">{children}</body>
    </html>
  );
}
