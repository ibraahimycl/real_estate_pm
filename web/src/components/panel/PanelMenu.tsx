"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

export type MenuOgesi = { yol: string; etiket: string; rozet?: number };
export type MenuGrubu = { baslik: string; ogeler: MenuOgesi[] };

export function PanelMenu({ gruplar }: { gruplar: MenuGrubu[] }) {
  const simdikiYol = usePathname();

  const aktifYol = gruplar
    .flatMap((grup) => grup.ogeler)
    .filter(
      ({ yol }) =>
        simdikiYol === yol ||
        (yol !== "/panel" &&
          yol !== "/hesabim" &&
          simdikiYol.startsWith(`${yol}/`)),
    )
    .sort((a, b) => b.yol.length - a.yol.length)[0]?.yol;

  const aktifGrupBaslik = gruplar.find((g) =>
    g.ogeler.some((o) => o.yol === aktifYol),
  )?.baslik;

  const [acikGruplar, setAcikGruplar] = useState<Record<string, boolean>>(() =>
    aktifGrupBaslik ? { [aktifGrupBaslik]: true } : {},
  );

  // Aktif sayfanın grubu her zaman açık görünür. Bunu efektle state'e
  // yazmak yerine okuma anında türetiyoruz; kullanıcı grubu elle kapatırsa
  // o tercih acikGruplar'da saklandığı için korunur.
  const grupAcikMi = (baslik: string) =>
    acikGruplar[baslik] ?? baslik === aktifGrupBaslik;

  function grupToggle(baslik: string) {
    setAcikGruplar((prev) => ({ ...prev, [baslik]: !prev[baslik] }));
  }

  return (
    <nav aria-label="Çalışma alanı" className="space-y-3">
      {gruplar.map((grup) => {
        const acik = grupAcikMi(grup.baslik);
        const uyariVar = grup.ogeler.some(
          (o) => o.rozet !== undefined && o.rozet > 0,
        );

        return (
          <div key={grup.baslik}>
            <button
              type="button"
              onClick={() => grupToggle(grup.baslik)}
              aria-expanded={acik}
              className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-left text-[11px] font-bold uppercase tracking-[0.06em] text-metin-silik hover:bg-yuzey-alt hover:text-metin transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <span>{grup.baslik}</span>
                {!acik && uyariVar && (
                  <span
                    className="size-2 rounded-full bg-marka-600"
                    title="Dikkat gerektiren bildirim var"
                    aria-label="Bildirim var"
                  />
                )}
              </span>
              <ChevronDown
                className={`size-3.5 shrink-0 transition-transform duration-150 ${
                  acik ? "rotate-180" : ""
                }`}
              />
            </button>
            {acik && (
              <ul className="mt-1 space-y-0.5">
                {grup.ogeler.map((oge) => {
                  const aktif = oge.yol === aktifYol;
                  return (
                    <li key={oge.yol}>
                      <Link
                        href={oge.yol}
                        aria-current={
                          aktif
                            ? simdikiYol === oge.yol
                              ? "page"
                              : "location"
                            : undefined
                        }
                        onClick={(event) => {
                          if (
                            event.metaKey ||
                            event.ctrlKey ||
                            event.shiftKey ||
                            event.altKey
                          )
                            return;
                          const menu = event.currentTarget.closest("details");
                          menu?.removeAttribute("open");
                          menu?.querySelector("summary")?.focus();
                        }}
                        className={`flex items-center justify-between gap-2 min-h-10 rounded-xl px-3 py-2 text-[14px] transition-colors ${
                          aktif
                            ? "bg-marka-50 text-marka-600 font-semibold"
                            : "text-metin-ikincil hover:bg-yuzey-alt hover:text-metin"
                        }`}
                      >
                        <span>{oge.etiket}</span>
                        {oge.rozet !== undefined && oge.rozet > 0 && (
                          <span className="rakam shrink-0 rounded-full bg-marka-600 px-2 py-0.5 text-[11px] font-bold text-white">
                            {oge.rozet}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}
