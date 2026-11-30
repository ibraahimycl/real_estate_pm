"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import { EMLAK_TURU, ISLEM_TURU } from "@/lib/etiketler";
import { para } from "@/lib/bicim";
import { ilanGaleriFotograflari } from "@/lib/fotograf";
import type { IlanPublic } from "@/types/database";

/** Ankara ilçelerinin harita üzerindeki orantılı koordinatları (%). */
const ILCE_KOORDINAT: Record<string, { x: number; y: number }> = {
  "Çankaya": { x: 54, y: 55 },
  "Keçiören": { x: 55, y: 20 },
  "Yenimahalle": { x: 35, y: 34 },
  "Etimesgut": { x: 18, y: 49 },
  "Gölbaşı": { x: 50, y: 80 },
  "Mamak": { x: 78, y: 44 },
  "Altındağ": { x: 67, y: 31 },
  "Sincan": { x: 14, y: 33 },
  "Pursaklar": { x: 68, y: 15 },
};

function kisaFiyat(fiyat: number): string {
  if (fiyat >= 1_000_000) {
    const m = fiyat / 1_000_000;
    return `₺${m.toFixed(m % 1 === 0 ? 0 : 2).replace(".", ",")}M`;
  }
  if (fiyat >= 1_000) {
    const k = Math.round(fiyat / 1_000);
    return `₺${k}B`;
  }
  return `₺${fiyat}`;
}

function pinKonumlariniHesapla(ilanlar: IlanPublic[]) {
  const ilceSayaci: Record<string, number> = {};
  const noktalar = ilanlar.map((ilan) => {
    const temel = ILCE_KOORDINAT[ilan.ilce] ?? { x: 50, y: 50 };
    const idx = ilceSayaci[ilan.ilce] ?? 0;
    ilceSayaci[ilan.ilce] = idx + 1;
    const aci = (idx * 137.5 * Math.PI) / 180;
    const yaricap = idx === 0 ? 0 : 7.5 + Math.floor(idx / 4) * 5;
    return {
      ilan,
      x: Math.min(88, Math.max(12, temel.x + Math.cos(aci) * yaricap)),
      y: Math.min(86, Math.max(14, temel.y + Math.sin(aci) * yaricap)),
    };
  });

  // Çakışma önleme: yakın fiyat kapsüllerini birbirinden nazikçe uzaklaştır
  for (let tur = 0; tur < 6; tur++) {
    for (let i = 0; i < noktalar.length; i++) {
      for (let j = i + 1; j < noktalar.length; j++) {
        const dx = noktalar[j].x - noktalar[i].x;
        const dy = noktalar[j].y - noktalar[i].y;
        const minDx = 13.5;
        const minDy = 7.5;
        if (Math.abs(dx) < minDx && Math.abs(dy) < minDy) {
          const itmeX = (dx >= 0 ? 1 : -1) * ((minDx - Math.abs(dx)) / 2 + 0.5);
          const itmeY = (dy >= 0 ? 1 : -1) * ((minDy - Math.abs(dy)) / 2 + 0.4);
          noktalar[i].x = Math.min(88, Math.max(12, noktalar[i].x - itmeX * 0.6));
          noktalar[j].x = Math.min(88, Math.max(12, noktalar[j].x + itmeX * 0.6));
          noktalar[i].y = Math.min(86, Math.max(14, noktalar[i].y - itmeY * 0.6));
          noktalar[j].y = Math.min(86, Math.max(14, noktalar[j].y + itmeY * 0.6));
        }
      }
    }
  }

  return noktalar.map((n) => ({ ilan: n.ilan, konum: { x: n.x, y: n.y } }));
}

/**
 * Airbnb + Zillow bölünmüş ekran etkileşimli Ankara haritası.
 * Her ilan beyaz kapsül fiyat piniyle gösterilir; kart hover'ı pini vurgular,
 * pine tıklamak önizleme kartını açar.
 */
export function AnkaraHaritasi({
  ilanlar,
  vurguluId,
  onPinHover,
}: {
  ilanlar: IlanPublic[];
  vurguluId: string | null;
  onPinHover?: (id: string | null) => void;
}) {
  const [seciliId, setSeciliId] = useState<string | null>(null);
  const [yakinlik, setYakinlik] = useState(1);

  const seciliIlan = ilanlar.find((i) => i.id === seciliId) ?? null;

  const pinler = pinKonumlariniHesapla(ilanlar);

  return (
    <div className="relative h-full min-h-[520px] w-full overflow-hidden rounded-2xl border border-cizgi-koyu bg-[#eef2eb] select-none">
      {/* Vektör Ankara Topografya & Bulvar Haritası */}
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out"
        style={{ transform: `scale(${yakinlik})` }}
      >
        <svg
          viewBox="0 0 800 700"
          className="h-full w-full object-cover"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          {/* Kentsel zemin */}
          <rect width="800" height="700" fill="#f2f1ec" />

          {/* Yeşil park ve vadiler (AOÇ, ODTÜ Ormanı, Eymir çevresi, Dikmen) */}
          <path d="M160 220 Q230 180 310 230 Q340 280 270 320 Q180 310 160 220Z" fill="#dcecd4" />
          <path d="M260 390 Q350 370 390 440 Q370 520 290 500 Q240 460 260 390Z" fill="#d8ebd0" />
          <path d="M480 490 Q570 480 610 550 Q560 610 490 570Z" fill="#dcecd4" />
          <path d="M560 90 Q660 80 710 160 Q650 220 570 180Z" fill="#e1efd9" />
          <path d="M60 460 Q140 440 190 520 Q130 610 50 560Z" fill="#e1efd9" />

          {/* Mogan & Eymir Gölleri (Gölbaşı) */}
          <path
            d="M365 555 Q415 535 450 565 Q465 620 420 655 Q375 650 360 605 Z"
            fill="#badcf7"
            stroke="#97c8f0"
            strokeWidth="2"
          />
          <path
            d="M472 520 Q508 505 532 522 Q518 545 480 542 Z"
            fill="#badcf7"
            stroke="#97c8f0"
            strokeWidth="1.5"
          />

          {/* Çevre Yolu & Ana Bulvarlar */}
          <ellipse
            cx="415"
            cy="330"
            rx="320"
            ry="235"
            fill="none"
            stroke="#fde4a3"
            strokeWidth="7"
            opacity="0.85"
          />
          <ellipse
            cx="415"
            cy="330"
            rx="320"
            ry="235"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
          />

          {/* Eskişehir Yolu (Dumlupınar Blv) */}
          <path d="M40 375 Q220 365 425 340" fill="none" stroke="#ffffff" strokeWidth="8" />
          <path d="M40 375 Q220 365 425 340" fill="none" stroke="#f7d788" strokeWidth="4" />

          {/* Konya Yolu -> Gölbaşı */}
          <path d="M425 340 Q435 460 410 660" fill="none" stroke="#ffffff" strokeWidth="8" />
          <path d="M425 340 Q435 460 410 660" fill="none" stroke="#f7d788" strokeWidth="4" />

          {/* İstanbul Yolu -> Batıkent / Yenimahalle */}
          <path d="M425 340 Q310 250 110 175" fill="none" stroke="#ffffff" strokeWidth="7" />
          <path d="M425 340 Q310 250 110 175" fill="none" stroke="#f7d788" strokeWidth="3.5" />

          {/* Samsun Yolu -> Mamak */}
          <path d="M425 340 Q560 320 755 310" fill="none" stroke="#ffffff" strokeWidth="7" />
          <path d="M425 340 Q560 320 755 310" fill="none" stroke="#f7d788" strokeWidth="3.5" />

          {/* Esenboğa / Keçiören Kuzey Aksı */}
          <path d="M425 340 Q450 215 470 70" fill="none" stroke="#ffffff" strokeWidth="7" />

          {/* Tali şehir ızgarası */}
          <g stroke="#ffffff" strokeWidth="2" opacity="0.75">
            <line x1="250" y1="150" x2="250" y2="520" />
            <line x1="350" y1="140" x2="350" y2="540" />
            <line x1="510" y1="150" x2="510" y2="520" />
            <line x1="600" y1="170" x2="600" y2="480" />
            <line x1="150" y1="260" x2="680" y2="260" />
            <line x1="140" y1="430" x2="660" y2="430" />
          </g>

          {/* İlçe Etiketleri */}
          <g fill="#64748b" fontFamily="sans-serif" fontWeight="700" fontSize="12" letterSpacing="0.06em">
            <text x="430" y="388" textAnchor="middle">ÇANKAYA</text>
            <text x="440" y="168" textAnchor="middle">KEÇİÖREN</text>
            <text x="296" y="255" textAnchor="middle">YENİMAHALLE</text>
            <text x="165" y="340" textAnchor="middle">ETİMESGUT</text>
            <text x="415" y="592" textAnchor="middle" fill="#3b76a8">MOGAN GÖLÜ</text>
            <text x="440" y="550" textAnchor="middle">GÖLBAŞI</text>
            <text x="602" y="318" textAnchor="middle">MAMAK</text>
            <text x="512" y="245" textAnchor="middle">ALTINDAĞ</text>
          </g>
        </svg>

        {/* Etkileşimli Fiyat Pinleri (Airbnb / Zillow tarzı beyaz kapsül rozetler) */}
        {pinler.map(({ ilan, konum }) => {
          const aktif = vurguluId === ilan.id || seciliId === ilan.id;
          return (
            <button
              key={ilan.id}
              type="button"
              onClick={() => setSeciliId(seciliId === ilan.id ? null : ilan.id)}
              onMouseEnter={() => onPinHover?.(ilan.id)}
              onMouseLeave={() => onPinHover?.(null)}
              style={{
                left: `${konum.x}%`,
                top: `${konum.y}%`,
              }}
              className={`rakam absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-3 py-1 text-[12.5px] font-bold transition-all duration-150 cursor-pointer ${
                aktif
                  ? "z-30 scale-110 bg-metin text-white shadow-[0_6px_16px_rgba(0,0,0,0.3)] ring-2 ring-white"
                  : "z-10 bg-white text-metin shadow-[0_2px_8px_rgba(0,0,0,0.18)] border border-black/10 hover:z-20 hover:scale-105 hover:bg-metin hover:text-white"
              }`}
              aria-label={`${ilan.baslik} — ${para(ilan.fiyat)}`}
            >
              {kisaFiyat(ilan.fiyat)}
            </button>
          );
        })}
      </div>

      {/* Üst Sol Harita Etiketi */}
      <div className="pointer-events-none absolute top-4 left-4 z-20 rounded-full bg-white/95 px-3.5 py-1.5 text-[12px] font-semibold text-metin shadow-[0_2px_8px_rgba(0,0,0,0.12)] backdrop-blur-xs">
        Ankara · <span className="rakam">{ilanlar.length}</span> ilan haritada
      </div>

      {/* Sağ Üst Yakınlaştırma Kontrolleri (Airbnb harita kontrolleri) */}
      <div className="absolute top-4 right-4 z-20 flex flex-col overflow-hidden rounded-xl border border-black/10 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.14)]">
        <button
          type="button"
          onClick={() => setYakinlik((z) => Math.min(1.45, +(z + 0.15).toFixed(2)))}
          aria-label="Haritayı yakınlaştır"
          className="grid size-9 place-items-center text-metin hover:bg-yuzey-alt border-b border-cizgi cursor-pointer"
        >
          <Plus className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => setYakinlik((z) => Math.max(1, +(z - 0.15).toFixed(2)))}
          aria-label="Haritayı uzaklaştır"
          className="grid size-9 place-items-center text-metin hover:bg-yuzey-alt cursor-pointer"
        >
          <Minus className="size-4" />
        </button>
      </div>

      {/* Seçili Pin Önizleme Kartı (Airbnb/Zillow floating map card) */}
      {seciliIlan && (
        <div className="absolute bottom-4 left-4 right-4 z-30 mx-auto max-w-[330px] overflow-hidden rounded-2xl border border-cizgi bg-white shadow-[0_8px_28px_rgba(0,0,0,0.22)]">
          <button
            type="button"
            onClick={() => setSeciliId(null)}
            aria-label="Önizlemeyi kapat"
            className="absolute top-2.5 right-2.5 z-10 grid size-7 place-items-center rounded-full bg-white/95 text-metin shadow-sm hover:bg-white cursor-pointer"
          >
            <X className="size-4" />
          </button>
          <Link href={`/ilan/${seciliIlan.id}`} className="block group">
            <div className="relative aspect-[16/10] w-full bg-yuzey-alt">
              <Image
                src={
                  ilanGaleriFotograflari({
                    id: seciliIlan.id,
                    ilanNo: seciliIlan.ilan_no,
                    baslik: seciliIlan.baslik,
                    emlakTuru: seciliIlan.emlak_turu,
                    kapakFoto: seciliIlan.kapak_foto,
                  })[0]
                }
                alt={seciliIlan.baslik}
                fill
                sizes="330px"
                className="object-cover"
                unoptimized
              />
              <span className="absolute top-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-metin">
                {ISLEM_TURU[seciliIlan.islem_turu]} · {EMLAK_TURU[seciliIlan.emlak_turu]}
              </span>
            </div>
            <div className="p-3.5">
              <p className="rakam font-display text-[17px] font-extrabold text-metin">
                {para(seciliIlan.fiyat)}
                {seciliIlan.islem_turu === "kiralik" && (
                  <span className="text-[12px] font-medium text-metin-silik"> / ay</span>
                )}
              </p>
              <p className="mt-0.5 line-clamp-1 text-[13px] font-semibold text-metin group-hover:underline">
                {seciliIlan.baslik}
              </p>
              <p className="rakam mt-0.5 text-[12px] text-metin-silik">
                {seciliIlan.oda_sayisi} · {seciliIlan.m2_brut} m² · {seciliIlan.ilce}
              </p>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}
