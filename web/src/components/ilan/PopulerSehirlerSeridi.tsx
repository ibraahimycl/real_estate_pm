"use client";

import Link from "next/link";
import { Flame } from "lucide-react";

const VARSAYILAN_SEHIRLER = [
  "İstanbul",
  "Ankara",
  "İzmir",
  "Antalya",
  "Bursa",
  "Muğla",
];

export function PopulerSehirlerSeridi({
  sehirler = [],
  populerSehirler = [],
}: {
  sehirler?: string[];
  populerSehirler?: string[];
}) {
  const tumSehirler = sehirler.length > 0 ? sehirler : VARSAYILAN_SEHIRLER;
  const populerSet = new Set(populerSehirler);
  const sirali = [...tumSehirler].sort((a, b) => a.localeCompare(b, "tr"));

  const ciftListe = [...sirali, ...sirali, ...sirali];

  return (
    <section
      aria-label="Şehirler ve popüler aramalar"
      className="mx-auto max-w-[1440px] px-4 pt-4 pb-1 sm:px-6 lg:px-10"
    >
      <div className="eyp-marquee relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]">
        <div className="eyp-marquee-track flex w-max items-center gap-3 py-1">
          {ciftListe.map((sehir, idx) => {
            const populer = populerSet.has(sehir);
            return (
              <Link
                key={`${sehir}-${idx}`}
                href={`/?il=${encodeURIComponent(sehir)}#ilan-sonuclari`}
                aria-hidden={idx >= sirali.length || undefined}
                tabIndex={idx >= sirali.length ? -1 : undefined}
                title={populer ? `${sehir} — Şu anda popüler` : sehir}
                className={`group inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-1.5 text-[13px] font-semibold shadow-[0_1px_4px_rgba(0,0,0,0.05)] transition-colors ${
                  populer
                    ? "border-orange-400/50 bg-orange-50/70 dark:bg-orange-950/25 text-metin hover:border-orange-500"
                    : "border-cizgi-koyu bg-white/95 text-metin hover:border-marka-500 hover:bg-marka-50/40"
                }`}
              >
                {populer ? (
                  <Flame
                    aria-hidden
                    className="size-3.5 shrink-0 text-orange-500 fill-orange-500/25"
                  />
                ) : (
                  <span
                    aria-hidden
                    className="size-2 shrink-0 rounded-full bg-marka-500 shadow-[0_0_8px_rgba(59,130,246,0.7)]"
                  />
                )}
                <span className="whitespace-nowrap">{sehir}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
