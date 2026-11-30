"use client";

import Link from "next/link";
import { PlusCircle, X } from "lucide-react";
import { tamTL } from "@/components/grafik/echartsTheme";

export type IlceIstihbarat = {
  ilce: string;
  aktifPortfoy: number;
  sonucsuzArama: number;
  aktifTalep: number;
  talepBaskisi: number;
  ortFiyatM2: number | null;
  toplamGoruntulenme: number;
};

const ILCE_KOORDINAT: Record<string, { x: number; y: number }> = {
  "Çankaya": { x: 53, y: 55 },
  "Keçiören": { x: 54, y: 21 },
  "Yenimahalle": { x: 34, y: 34 },
  "Etimesgut": { x: 18, y: 49 },
  "Gölbaşı": { x: 50, y: 80 },
  "Mamak": { x: 77, y: 44 },
  "Altındağ": { x: 67, y: 30 },
  "Sincan": { x: 14, y: 33 },
  "Pursaklar": { x: 69, y: 15 },
};

/**
 * Ankara Arz–Talep İstihbarat Haritası.
 * Her ilçede aktif portföy (mavi) ve karşılanamayan talep baskısı (kırmızı) birlikte görünür.
 * İlçeye tıklamak tüm yönetim paneli grafiklerini ve tablolarını cross-filter eder.
 */
export function PanelHaritaIstihbarati({
  ilceler,
  seciliIlce,
  onIlceSec,
  yukseklik = 360,
}: {
  ilceler: IlceIstihbarat[];
  seciliIlce: string | null;
  onIlceSec: (ilce: string | null) => void;
  yukseklik?: number;
}) {
  const seciliVeri = ilceler.find((i) => i.ilce === seciliIlce) ?? null;

  return (
    <div
      style={{ height: `${yukseklik}px` }}
      className="relative w-full overflow-hidden rounded-xl border border-cizgi-koyu bg-[#f2f1ec] select-none"
    >
      {/* Ankara Topografya & Bulvar Vektör Haritası */}
      <svg
        viewBox="0 0 800 620"
        className="h-full w-full object-cover"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <rect width="800" height="620" fill="#f3f4f6" />
        <path d="M160 190 Q230 155 310 200 Q340 245 270 285 Q180 275 160 190Z" fill="#e2efe0" />
        <path d="M260 345 Q350 325 390 390 Q370 460 290 440 Q240 405 260 345Z" fill="#dfeedc" />
        <path d="M480 435 Q570 425 610 490 Q560 545 490 505Z" fill="#e2efe0" />
        <path d="M560 75 Q660 65 710 140 Q650 195 570 160Z" fill="#e6f2e4" />

        {/* Mogan & Eymir Gölleri */}
        <path
          d="M368 492 Q415 475 448 502 Q462 552 418 582 Q375 578 362 536 Z"
          fill="#c4e0f9"
          stroke="#9cc9f2"
          strokeWidth="2"
        />
        <path
          d="M472 460 Q506 446 530 462 Q516 482 480 480 Z"
          fill="#c4e0f9"
          stroke="#9cc9f2"
          strokeWidth="1.5"
        />

        {/* Çevre Yolu & Bulvarlar */}
        <ellipse
          cx="415"
          cy="290"
          rx="320"
          ry="210"
          fill="none"
          stroke="#ffffff"
          strokeWidth="6"
        />
        <ellipse
          cx="415"
          cy="290"
          rx="320"
          ry="210"
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="2"
        />
        <path d="M40 330 Q220 322 425 300" fill="none" stroke="#ffffff" strokeWidth="6" />
        <path d="M425 300 Q435 405 410 585" fill="none" stroke="#ffffff" strokeWidth="6" />
        <path d="M425 300 Q310 220 110 155" fill="none" stroke="#ffffff" strokeWidth="5.5" />
        <path d="M425 300 Q560 282 755 272" fill="none" stroke="#ffffff" strokeWidth="5.5" />
        <path d="M425 300 Q450 185 470 55" fill="none" stroke="#ffffff" strokeWidth="5.5" />

        <text
          x="412"
          y="532"
          textAnchor="middle"
          fill="#4b83b5"
          fontFamily="sans-serif"
          fontWeight="700"
          fontSize="11"
          letterSpacing="0.06em"
        >
          MOGAN GÖLÜ
        </text>
      </svg>

      {/* Sol Üst Gösterge */}
      <div className="pointer-events-none absolute top-3 left-3 z-20 flex flex-wrap items-center gap-2.5 rounded-full border border-black/10 bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-metin shadow-xs backdrop-blur-xs">
        <span className="inline-flex items-center gap-1">
          <span className="size-2 rounded-full bg-marka-500" />
          Portföy
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="size-2 rounded-full bg-vurgu-500" />
          Talep Boşluğu
        </span>
      </div>

      {/* İlçe Arz-Talep İstihbarat Düğümleri */}
      {ilceler.map((d) => {
        const konum = ILCE_KOORDINAT[d.ilce];
        if (!konum) return null;
        const secili = seciliIlce === d.ilce;
        const yuksekFirsat = d.talepBaskisi >= 6 && d.aktifPortfoy <= 3;

        return (
          <button
            key={d.ilce}
            type="button"
            onClick={() => onIlceSec(secili ? null : d.ilce)}
            style={{ left: `${konum.x}%`, top: `${konum.y}%` }}
            aria-pressed={secili}
            className={`group absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11.5px] font-bold transition-all duration-150 cursor-pointer ${
              secili
                ? "z-30 scale-110 bg-[#111116] text-white shadow-[0_8px_20px_rgba(0,0,0,0.28)] ring-2 ring-white"
                : yuksekFirsat
                  ? "z-20 bg-white text-metin shadow-[0_4px_12px_rgba(255,56,92,0.28)] border border-vurgu-500/70 hover:scale-105"
                  : "z-10 bg-white text-metin shadow-[0_2px_8px_rgba(0,0,0,0.14)] border border-black/10 hover:z-20 hover:scale-105"
            }`}
          >
            {yuksekFirsat && !secili && (
              <span
                aria-hidden
                className="absolute -inset-1 -z-10 rounded-full bg-vurgu-500/20 animate-pulse"
              />
            )}
            <span>{d.ilce}</span>
            <span
              className={`rakam rounded-full px-1.5 py-0.5 text-[10.5px] ${
                secili
                  ? "bg-[#006AFF] text-white"
                  : "bg-marka-50 text-marka-600"
              }`}
              title="Aktif portföy"
            >
              {d.aktifPortfoy}
            </span>
            {d.talepBaskisi > 0 && (
              <span
                className={`rakam rounded-full px-1.5 py-0.5 text-[10.5px] ${
                  secili
                    ? "bg-vurgu-500 text-white"
                    : "bg-vurgu-100 text-vurgu-600"
                }`}
                title="Sonuçsuz arama + aktif talep"
              >
                {d.talepBaskisi}
              </span>
            )}
          </button>
        );
      })}

      {/* Seçili İlçe İstihbarat Çubuğu */}
      {seciliVeri && (
        <div className="absolute inset-x-3 bottom-3 z-30 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#111116]/95 px-4 py-3 text-white shadow-lg backdrop-blur-xs">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-display text-[14px] font-bold">{seciliVeri.ilce}</p>
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10.5px] font-semibold">
                Cross-filter aktif
              </span>
            </div>
            <p className="rakam mt-0.5 text-[12px] text-white/75">
              {seciliVeri.aktifPortfoy} aktif ilan ·{" "}
              <strong className="text-[#ff8da1]">{seciliVeri.sonucsuzArama} sonuçsuz arama</strong> ·{" "}
              {seciliVeri.aktifTalep} aktif talep
              {seciliVeri.ortFiyatM2 ? ` · Ort. ${tamTL(seciliVeri.ortFiyatM2)}/m²` : ""}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/panel/emlaklar/yeni?il=Ankara&ilce=${encodeURIComponent(seciliVeri.ilce)}`}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#006AFF] px-3 text-[12px] font-semibold text-white hover:bg-[#0041D9] transition-colors"
            >
              <PlusCircle className="size-3.5" />
              İlan Ekle
            </Link>
            <button
              type="button"
              onClick={() => onIlceSec(null)}
              aria-label="İlçe filtresini kaldır"
              className="grid size-8 place-items-center rounded-lg bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
