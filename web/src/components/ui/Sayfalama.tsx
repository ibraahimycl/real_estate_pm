import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

type SayfaOgesi = number | "bosluk";

function sayfaOgeleriOlustur(sayfa: number, sayfaSayisi: number): SayfaOgesi[] {
  if (sayfaSayisi <= 8) {
    return Array.from({ length: sayfaSayisi }, (_, i) => i + 1);
  }

  const sonBaslangic = sayfaSayisi - 3;
  const pencereBaslangic =
    sayfa <= 2 ? 1 : Math.min(sayfa - 1, sonBaslangic - 4);
  const pencereBitis = pencereBaslangic + 3;

  const ogeler: SayfaOgesi[] = [];
  for (let i = pencereBaslangic; i <= pencereBitis; i++) {
    ogeler.push(i);
  }
  if (pencereBitis + 1 < sonBaslangic) {
    ogeler.push("bosluk");
  }
  for (let i = sonBaslangic; i <= sayfaSayisi; i++) {
    ogeler.push(i);
  }
  return ogeler;
}

export function Sayfalama({
  sayfa,
  sayfaSayisi,
  temelYol,
  parametreler = {},
}: {
  sayfa: number;
  sayfaSayisi: number;
  temelYol: string;
  parametreler?: Record<string, string | string[] | undefined>;
}) {
  if (sayfaSayisi <= 1) return null;

  const yol = (hedef: number) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(parametreler)) {
      if (k === "sayfa") continue;
      for (const secim of Array.isArray(v) ? v : [v]) {
        if (secim) p.append(k, secim);
      }
    }
    if (hedef > 1) p.set("sayfa", String(hedef));
    const q = p.toString();
    return q ? `${temelYol}?${q}` : temelYol;
  };

  const ogeler = sayfaOgeleriOlustur(sayfa, sayfaSayisi);

  return (
    <nav
      aria-label="Sayfalama"
      className="flex flex-wrap items-center justify-center gap-1.5 pt-6 pb-2 yazdirma-gizle"
    >
      {sayfa > 1 ? (
        <>
          <Link
            href={yol(1)}
            aria-label="İlk sayfa"
            title="İlk sayfa"
            className="inline-flex size-9 items-center justify-center rounded-full border border-cizgi-koyu text-metin hover:border-metin hover:bg-yuzey-alt transition-colors"
          >
            <ChevronsLeft className="size-4" />
          </Link>
          <Link
            href={yol(sayfa - 1)}
            aria-label="Önceki sayfa"
            title="Önceki sayfa"
            className="inline-flex size-9 items-center justify-center rounded-full border border-cizgi-koyu text-metin hover:border-metin hover:bg-yuzey-alt transition-colors"
          >
            <ChevronLeft className="size-4" />
          </Link>
        </>
      ) : (
        <>
          <span className="inline-flex size-9 items-center justify-center rounded-full border border-cizgi text-cizgi-koyu cursor-not-allowed">
            <ChevronsLeft className="size-4" />
          </span>
          <span className="inline-flex size-9 items-center justify-center rounded-full border border-cizgi text-cizgi-koyu cursor-not-allowed">
            <ChevronLeft className="size-4" />
          </span>
        </>
      )}

      <div className="flex items-center gap-1 px-1.5">
        {ogeler.map((oge, idx) => {
          if (oge === "bosluk") {
            return (
              <span
                key={`bosluk-${idx}`}
                aria-hidden
                className="inline-flex size-9 items-center justify-center text-[14px] font-semibold text-metin-silik select-none"
              >
                …
              </span>
            );
          }
          const aktif = oge === sayfa;
          return (
            <Link
              key={oge}
              href={yol(oge)}
              aria-current={aktif ? "page" : undefined}
              className={`rakam inline-flex size-9 items-center justify-center rounded-full text-[14px] font-semibold transition-colors ${
                aktif
                  ? "bg-metin text-white"
                  : "text-metin hover:bg-yuzey-alt"
              }`}
            >
              {oge}
            </Link>
          );
        })}
      </div>

      {sayfa < sayfaSayisi ? (
        <>
          <Link
            href={yol(sayfa + 1)}
            aria-label="Sonraki sayfa"
            title="Sonraki sayfa"
            className="inline-flex size-9 items-center justify-center rounded-full border border-cizgi-koyu text-metin hover:border-metin hover:bg-yuzey-alt transition-colors"
          >
            <ChevronRight className="size-4" />
          </Link>
          <Link
            href={yol(sayfaSayisi)}
            aria-label="Son sayfa"
            title="Son sayfa"
            className="inline-flex size-9 items-center justify-center rounded-full border border-cizgi-koyu text-metin hover:border-metin hover:bg-yuzey-alt transition-colors"
          >
            <ChevronsRight className="size-4" />
          </Link>
        </>
      ) : (
        <>
          <span className="inline-flex size-9 items-center justify-center rounded-full border border-cizgi text-cizgi-koyu cursor-not-allowed">
            <ChevronRight className="size-4" />
          </span>
          <span className="inline-flex size-9 items-center justify-center rounded-full border border-cizgi text-cizgi-koyu cursor-not-allowed">
            <ChevronsRight className="size-4" />
          </span>
        </>
      )}
    </nav>
  );
}
