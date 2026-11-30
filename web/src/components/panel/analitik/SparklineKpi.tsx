"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

/**
 * Stripe + Airbnb Host estetiğinde mini trend çizgili (sparkline) KPI kartı.
 * Tamamen gerçek verilerden hesaplanan noktaları çizer.
 */
export function SparklineKpi({
  etiket,
  deger,
  altBilgi,
  noktalar,
  renk = "#006AFF",
  href,
  vurguRozeti,
  vurguTon = "notr",
}: {
  etiket: string;
  deger: string;
  altBilgi: string;
  noktalar: number[];
  renk?: string;
  href?: string;
  vurguRozeti?: string;
  vurguTon?: "notr" | "basari" | "uyari" | "hata" | "marka";
}) {
  const rozetSinif = {
    notr: "bg-yuzey-alt text-metin-ikincil",
    marka: "bg-marka-50 text-marka-600",
    basari: "bg-basari-100 text-basari-600",
    uyari: "bg-uyari-100 text-uyari-600",
    hata: "bg-hata-100 text-hata-600",
  }[vurguTon];

  // Sparkline SVG yolu hesaplama
  const guvenli = noktalar.length >= 2 ? noktalar : [0, ...noktalar, 0];
  const min = Math.min(...guvenli);
  const max = Math.max(...guvenli);
  const aralik = max - min || 1;
  const W = 92;
  const H = 32;
  const koordinatlar = guvenli.map((v, idx) => {
    const x = (idx / (guvenli.length - 1)) * W;
    const y = H - 3 - ((v - min) / aralik) * (H - 6);
    return { x, y };
  });
  const cizgiYolu = koordinatlar
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
  const alanYolu = `${cizgiYolu} L${W},${H} L0,${H} Z`;

  const icerik = (
    <div className="group min-w-0 overflow-hidden flex h-full flex-col justify-between rounded-2xl border border-cizgi-koyu bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-metin/40 transition-all">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[12.5px] font-semibold text-metin-silik">{etiket}</p>
        {href && (
          <ArrowUpRight className="size-4 text-metin-silik transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-metin" />
        )}
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="rakam font-display text-[26px] sm:text-[28px] font-extrabold leading-none tracking-[-0.03em] text-metin">
            {deger}
          </p>
          {vurguRozeti && (
            <span
              className={`mt-2 inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${rozetSinif}`}
            >
              {vurguRozeti}
            </span>
          )}
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-8 w-[92px] shrink-0 overflow-visible"
          aria-hidden="true"
        >
          <path d={alanYolu} fill={renk} opacity="0.1" />
          <path
            d={cizgiYolu}
            fill="none"
            stroke={renk}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx={koordinatlar.at(-1)?.x ?? W}
            cy={koordinatlar.at(-1)?.y ?? H / 2}
            r="2.75"
            fill={renk}
          />
        </svg>
      </div>

      <p className="mt-2.5 text-[12px] text-metin-silik truncate">{altBilgi}</p>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full">
        {icerik}
      </Link>
    );
  }
  return icerik;
}
