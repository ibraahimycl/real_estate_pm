import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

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

  const sayfalar = Array.from({ length: sayfaSayisi }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Sayfalama"
      className="flex items-center justify-center gap-1.5 pt-6 pb-2 yazdirma-gizle"
    >
      {sayfa > 1 ? (
        <Link
          href={yol(sayfa - 1)}
          aria-label="Önceki sayfa"
          className="inline-flex size-10 items-center justify-center rounded-full border border-cizgi-koyu text-metin hover:border-metin hover:bg-yuzey-alt transition-colors"
        >
          <ChevronLeft className="size-4" />
        </Link>
      ) : (
        <span className="inline-flex size-10 items-center justify-center rounded-full border border-cizgi text-cizgi-koyu cursor-not-allowed">
          <ChevronLeft className="size-4" />
        </span>
      )}

      <div className="flex items-center gap-1 px-2">
        {sayfalar.map((no) => {
          const aktif = no === sayfa;
          return (
            <Link
              key={no}
              href={yol(no)}
              aria-current={aktif ? "page" : undefined}
              className={`rakam inline-flex size-9 items-center justify-center rounded-full text-[14px] font-semibold transition-colors ${
                aktif
                  ? "bg-metin text-white"
                  : "text-metin hover:bg-yuzey-alt"
              }`}
            >
              {no}
            </Link>
          );
        })}
      </div>

      {sayfa < sayfaSayisi ? (
        <Link
          href={yol(sayfa + 1)}
          aria-label="Sonraki sayfa"
          className="inline-flex size-10 items-center justify-center rounded-full border border-cizgi-koyu text-metin hover:border-metin hover:bg-yuzey-alt transition-colors"
        >
          <ChevronRight className="size-4" />
        </Link>
      ) : (
        <span className="inline-flex size-10 items-center justify-center rounded-full border border-cizgi text-cizgi-koyu cursor-not-allowed">
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}
