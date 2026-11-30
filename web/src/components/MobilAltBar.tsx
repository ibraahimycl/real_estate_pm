"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, Heart, Search, Sparkles, User } from "lucide-react";

/**
 * Airbnb + Zillow tarzı sabit mobil alt gezinme çubuğu (< lg ekranlar).
 */
export function MobilAltBar({ girisli }: { girisli: boolean }) {
  const pathname = usePathname();

  const ogeler = [
    { href: "/", etiket: "Keşfet", ikon: Search, aktif: pathname === "/" || pathname.startsWith("/ilan") },
    { href: "/hesabim/favorilerim", etiket: "Favoriler", ikon: Heart, aktif: pathname === "/hesabim/favorilerim" },
    { href: "/ai-danisman", etiket: "AI Danışman", ikon: Sparkles, aktif: pathname === "/ai-danisman" },
    { href: "/hesabim/randevularim", etiket: "Randevular", ikon: Calendar, aktif: pathname === "/hesabim/randevularim" },
    {
      href: girisli ? "/hesabim" : "/giris",
      etiket: girisli ? "Hesabım" : "Giriş",
      ikon: User,
      aktif: pathname === "/hesabim" || pathname === "/giris",
    },
  ];

  return (
    <nav
      aria-label="Mobil alt menü"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-cizgi bg-white/95 backdrop-blur-md lg:hidden yazdirma-gizle"
    >
      <ul className="grid grid-cols-5">
        {ogeler.map(({ href, etiket, ikon: Ikon, aktif }) => (
          <li key={href}>
            <Link
              href={href}
              className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition-colors ${
                aktif ? "text-marka-600 font-semibold" : "text-metin-silik"
              }`}
            >
              <Ikon className={`size-5 ${aktif ? "stroke-[2.25]" : "stroke-[1.75]"}`} />
              <span>{etiket}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
