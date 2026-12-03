"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Check, ChevronLeft, ChevronRight, Scale } from "lucide-react";
import { favoriDegistir } from "@/modules/favori/actions";
import { EMLAK_TURU, ISLEM_TURU } from "@/lib/etiketler";
import { kat, para } from "@/lib/bicim";
import { ilanGaleriFotograflari } from "@/lib/fotograf";
import type { IlanPublic } from "@/types/database";

/**
 * Airbnb + Zillow Hibrit Emlak İlan Kartı:
 * - Airbnb: 12px-16px köşeli büyük fotoğraf, hover ile fotoğraf karuseli ve nokta göstergeleri,
 *   sağ üstte 24px SVG kalp butonu (rgba(0,0,0,0.5) dolgu + 2px beyaz kenarlık),
 *   sol üstte yarı saydam beyaz rozet, temiz çerçevesiz / ince hiyerarşi.
 * - Zillow: Belirgin fiyat, oda · m² · kat satırı, ilan başlığı ve mahalle/ilçe hiyerarşisi.
 */
export function IlanKarti({
  ilan,
  favori = false,
  vurgulu = false,
  karsilastirmada = false,
  onKarsilastirToggle,
  onHover,
}: {
  ilan: IlanPublic;
  favori?: boolean;
  vurgulu?: boolean;
  karsilastirmada?: boolean;
  onKarsilastirToggle?: (ilan: IlanPublic) => void;
  onHover?: (id: string | null) => void;
}) {
  const fotograflar = ilanGaleriFotograflari({
    id: ilan.id,
    ilanNo: ilan.ilan_no,
    baslik: ilan.baslik,
    emlakTuru: ilan.emlak_turu,
    kapakFoto: ilan.kapak_foto,
  });

  const [aktifIndex, setAktifIndex] = useState(0);
  const [kayitli, setKayitli] = useState(favori);
  const [bekliyor, baslat] = useTransition();

  // Sunucudan gelen değer değişirse yerel state'i hizala. Efekt yerine
  // render sırasında ayarlamak React'in önerdiği kalıptır: fazladan render
  // turu olmaz ve kullanıcı eski değeri bir kare boyunca görmez.
  const [oncekiProp, setOncekiProp] = useState(favori);
  if (oncekiProp !== favori) {
    setOncekiProp(favori);
    setKayitli(favori);
  }

  const toplam = fotograflar.length;

  function oncekiFoto(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setAktifIndex((i) => (i === 0 ? toplam - 1 : i - 1));
  }

  function sonrakiFoto(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setAktifIndex((i) => (i === toplam - 1 ? 0 : i + 1));
  }

  function kalpTikla(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const sonraki = !kayitli;
    setKayitli(sonraki);
    const fd = new FormData();
    fd.set("emlak_id", ilan.id);
    baslat(async () => {
      try {
        await favoriDegistir(fd);
      } catch {
        setKayitli(!sonraki);
      }
    });
  }

  return (
    <article
      onMouseEnter={() => onHover?.(ilan.id)}
      onMouseLeave={() => onHover?.(null)}
      className={`group relative flex min-w-0 flex-col rounded-2xl transition-all duration-200 ${
        vurgulu ? "ring-2 ring-marka-600 ring-offset-2" : ""
      }`}
    >
      {/* Fotoğraf Alanı (Airbnb 4:3 / 20:19 oran, karusel + kalp + rozet) */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-yuzey-alt">
        <Link href={`/ilan/${ilan.id}`} className="relative block h-full w-full">
          <Image
            src={fotograflar[aktifIndex]}
            alt={ilan.baslik}
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            unoptimized
          />
        </Link>

        {/* Sol üst durum & işlem rozeti (Airbnb translucent pill) */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[12px] font-semibold text-metin shadow-[0_2px_6px_rgba(0,0,0,0.12)] backdrop-blur-xs">
            <span
              className={`size-2 rounded-full ${
                ilan.islem_turu === "satilik" ? "bg-marka-500" : "bg-basari-600"
              }`}
              aria-hidden
            />
            {ISLEM_TURU[ilan.islem_turu]}
          </span>
          {ilan.durum === "rezerve" && (
            <span className="inline-flex items-center rounded-full bg-uyari-100/95 px-2.5 py-1 text-[12px] font-semibold text-uyari-600 shadow-xs">
              Rezerve
            </span>
          )}
        </div>

        {/* Sağ üst Airbnb favori kalbi (24px SVG, rgba(0,0,0,0.5) fill + 2px beyaz stroke) */}
        <button
          type="button"
          onClick={kalpTikla}
          disabled={bekliyor}
          aria-label={kayitli ? "Favorilerden çıkar" : "Favorilere kaydet"}
          aria-pressed={kayitli}
          className="absolute top-2.5 right-2.5 z-10 grid size-8 place-items-center rounded-full transition-transform duration-150 hover:scale-110 active:scale-95 cursor-pointer"
        >
          <svg
            viewBox="0 0 32 32"
            aria-hidden="true"
            className="size-6 drop-shadow-[0_1px_3px_rgba(0,0,0,0.25)]"
            fill={kayitli ? "#FF385C" : "rgba(0, 0, 0, 0.45)"}
            stroke="#FFFFFF"
            strokeWidth="2.2"
          >
            <path d="M16 28c7-4.73 14-10 14-17a6.98 6.98 0 0 0-7-7c-1.8 0-3.58.68-4.95 2.05L16 8.1l-2.05-2.05a6.98 6.98 0 0 0-9.9 0A6.98 6.98 0 0 0 2 11c0 7 7 12.27 14 17z" />
          </svg>
        </button>

        {/* Karusel okları (hover'da görünür) */}
        {toplam > 1 && (
          <>
            <button
              type="button"
              onClick={oncekiFoto}
              aria-label="Önceki fotoğraf"
              className="absolute left-2.5 top-1/2 z-10 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-metin opacity-0 shadow-[0_2px_6px_rgba(0,0,0,0.18)] transition-all duration-150 hover:scale-105 hover:bg-white group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer"
            >
              <ChevronLeft className="size-4 stroke-[2.25]" />
            </button>
            <button
              type="button"
              onClick={sonrakiFoto}
              aria-label="Sonraki fotoğraf"
              className="absolute right-2.5 top-1/2 z-10 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-metin opacity-0 shadow-[0_2px_6px_rgba(0,0,0,0.18)] transition-all duration-150 hover:scale-105 hover:bg-white group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer"
            >
              <ChevronRight className="size-4 stroke-[2.25]" />
            </button>

            {/* Alt karusel noktaları */}
            <div className="pointer-events-none absolute inset-x-0 bottom-2.5 flex items-center justify-center gap-1.5">
              {fotograflar.slice(0, 5).map((_, idx) => (
                <span
                  key={idx}
                  className={`rounded-full transition-all duration-150 ${
                    idx === aktifIndex
                      ? "size-1.5 bg-white shadow-xs"
                      : "size-1.5 bg-white/60"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Zillow + Airbnb Bilgi Hiyerarşisi (8px-10px üst boşluk, net tipografi) */}
      <Link href={`/ilan/${ilan.id}`} className="flex flex-1 flex-col pt-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <p className="rakam font-display text-[19px] font-extrabold tracking-[-0.02em] text-metin">
            {para(ilan.fiyat)}
            {ilan.islem_turu === "kiralik" && (
              <span className="text-[13px] font-medium text-metin-silik"> / ay</span>
            )}
          </p>
          <span className="shrink-0 text-[12px] font-medium text-metin-silik">
            {EMLAK_TURU[ilan.emlak_turu]}
          </span>
        </div>

        {/* Zillow temel özellik satırı: Oda · m² · Kat */}
        <p className="rakam mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[13.5px] text-metin">
          <strong className="font-semibold">{ilan.oda_sayisi}</strong>
          <span className="text-cizgi-koyu" aria-hidden>·</span>
          <span>
            <strong className="font-semibold">{ilan.m2_brut}</strong> m²
          </span>
          <span className="text-cizgi-koyu" aria-hidden>·</span>
          <span className="text-metin-ikincil">{kat(ilan.bulundugu_kat)}</span>
          {ilan.krediye_uygun && ilan.islem_turu === "satilik" && (
            <>
              <span className="text-cizgi-koyu" aria-hidden>·</span>
              <span className="text-marka-600 font-medium">Krediye uygun</span>
            </>
          )}
        </p>

        {/* İlan başlığı */}
        <h3 className="mt-1 line-clamp-1 text-[14px] font-medium text-metin group-hover:underline">
          {ilan.baslik}
        </h3>

        {/* Konum & Karşılaştır butonu */}
        <div className="mt-0.5 flex items-center justify-between gap-2">
          <p className="truncate text-[13px] text-metin-silik">
            {ilan.mahalle ? `${ilan.mahalle}, ` : ""}
            {ilan.ilce} · {ilan.il}
          </p>
          {onKarsilastirToggle && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onKarsilastirToggle(ilan);
              }}
              aria-pressed={karsilastirmada}
              className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold transition-all cursor-pointer ${
                karsilastirmada
                  ? "border-marka-600 bg-marka-50 text-marka-600"
                  : "border-cizgi-koyu bg-white text-metin-silik opacity-85 hover:border-metin hover:text-metin"
              }`}
            >
              {karsilastirmada ? <Check className="size-3" /> : <Scale className="size-3" />}
              <span>{karsilastirmada ? "Seçildi" : "Kıyasla"}</span>
            </button>
          )}
        </div>
      </Link>
    </article>
  );
}
