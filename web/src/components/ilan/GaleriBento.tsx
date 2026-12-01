"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Grid3X3, X } from "lucide-react";

/**
 * Airbnb birebir 5-fotoğraflı Bento Mozaik Galeri + Tam Ekran Lightbox.
 * - Desktop: 1120px genişlik içinde 468px yükseklik, sol 50% büyük kapak + sağ 2x2 ızgara, 8px boşluk, 12px dış yuvarlatma.
 * - Sağ alt: "Tüm fotoğrafları göster" beyaz kenarlıklı buton.
 * - Lightbox: Klavye ok tuşları ve Escape destekli tam ekran görüntüleyici.
 */
export function GaleriBento({
  fotograflar,
  baslik,
}: {
  fotograflar: string[];
  baslik: string;
}) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [mobilIndex, setMobilIndex] = useState(0);

  const toplam = fotograflar.length;

  useEffect(() => {
    if (lightboxIndex === null) return;
    function tus(e: KeyboardEvent) {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((i) => (i === null ? 0 : (i + 1) % toplam));
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((i) => (i === null ? 0 : (i - 1 + toplam) % toplam));
      }
    }
    const onceki = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", tus);
    return () => {
      document.body.style.overflow = onceki;
      document.removeEventListener("keydown", tus);
    };
  }, [lightboxIndex, toplam]);

  if (toplam === 0) return null;

  const gosterilenler = fotograflar.slice(0, 5);

  return (
    <>
      {/* Mobil Karusel (< md) */}
      <div className="relative overflow-hidden rounded-xl bg-yuzey-alt md:hidden">
        <button
          type="button"
          onClick={() => setLightboxIndex(mobilIndex)}
          className="relative block aspect-[4/3] w-full cursor-pointer"
        >
          <Image
            src={fotograflar[mobilIndex]}
            alt={`${baslik} — Fotoğraf ${mobilIndex + 1}`}
            fill
            priority
            sizes="100vw"
            className="object-cover"
            unoptimized
          />
        </button>

        {toplam > 1 && (
          <>
            <button
              type="button"
              onClick={() => setMobilIndex((i) => (i === 0 ? toplam - 1 : i - 1))}
              aria-label="Önceki fotoğraf"
              className="absolute left-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-metin shadow-md cursor-pointer"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => setMobilIndex((i) => (i + 1) % toplam)}
              aria-label="Sonraki fotoğraf"
              className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-metin shadow-md cursor-pointer"
            >
              <ChevronRight className="size-5" />
            </button>
            <span className="rakam absolute bottom-3 right-3 rounded-md bg-black/70 px-2.5 py-1 text-[12px] font-semibold text-white">
              {mobilIndex + 1} / {toplam}
            </span>
          </>
        )}
      </div>

      {/* Desktop 5-Fotoğraflı Airbnb Bento Mozaik (md+) */}
      <div className="relative hidden md:grid h-[420px] lg:h-[468px] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-xl bg-yuzey-alt">
        {/* Sol büyük kapak fotoğrafı */}
        <button
          type="button"
          onClick={() => setLightboxIndex(0)}
          className="group relative col-span-2 row-span-2 overflow-hidden bg-yuzey-alt cursor-pointer"
        >
          <Image
            src={gosterilenler[0]}
            alt={baslik}
            fill
            priority
            sizes="(min-width: 1120px) 560px, 50vw"
            className="object-cover transition-all duration-300 group-hover:brightness-95"
            unoptimized
          />
        </button>

        {/* Sağ 2x2 ikincil fotoğraflar */}
        {[1, 2, 3, 4].map((idx) => {
          const url = gosterilenler[idx] ?? gosterilenler[idx % gosterilenler.length];
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setLightboxIndex(Math.min(idx, toplam - 1))}
              className="group relative overflow-hidden bg-yuzey-alt cursor-pointer"
            >
              <Image
                src={url}
                alt={`${baslik} — Fotoğraf ${idx + 1}`}
                fill
                sizes="(min-width: 1120px) 276px, 25vw"
                className="object-cover transition-all duration-300 group-hover:brightness-95"
                unoptimized
              />
            </button>
          );
        })}

        {/* Airbnb sağ alt "Tüm fotoğrafları göster" butonu */}
        <button
          type="button"
          onClick={() => setLightboxIndex(0)}
          className="absolute right-4 bottom-4 inline-flex h-8.5 items-center gap-2 rounded-lg border border-metin bg-white px-3.5 text-[13px] font-semibold text-metin shadow-xs hover:bg-yuzey-alt transition-colors cursor-pointer"
        >
          <Grid3X3 className="size-3.5" />
          <span>Tüm fotoğrafları göster</span>
        </button>
      </div>

      {/* Tam Ekran Lightbox Modal */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white"
          role="dialog"
          aria-modal="true"
          aria-label="Fotoğraf galerisi"
        >
          <div className="flex h-16 items-center justify-between px-4 sm:px-8">
            <span className="rakam text-[14px] font-semibold">
              {lightboxIndex + 1} / {toplam}
            </span>
            <p className="hidden sm:block max-w-md truncate text-[14px] text-white/80">
              {baslik}
            </p>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/10 px-4 text-[13px] font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <X className="size-4" />
              Kapat
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center px-4 sm:px-16 pb-6">
            <div className="relative h-full max-h-[74dvh] w-full max-w-5xl">
              <Image
                src={fotograflar[lightboxIndex]}
                alt={`${baslik} — Fotoğraf ${lightboxIndex + 1}`}
                fill
                sizes="100vw"
                className="object-contain"
                unoptimized
              />
            </div>

            {toplam > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((i) => ((i ?? 0) - 1 + toplam) % toplam)
                  }
                  aria-label="Önceki fotoğraf"
                  className="absolute left-3 sm:left-6 grid size-11 place-items-center rounded-full border border-white/25 bg-black/50 text-white hover:bg-white hover:text-metin transition-colors cursor-pointer"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((i) => ((i ?? 0) + 1) % toplam)
                  }
                  aria-label="Sonraki fotoğraf"
                  className="absolute right-3 sm:right-6 grid size-11 place-items-center rounded-full border border-white/25 bg-black/50 text-white hover:bg-white hover:text-metin transition-colors cursor-pointer"
                >
                  <ChevronRight className="size-5" />
                </button>
              </>
            )}
          </div>

          {/* Alt küçük resim şeridi */}
          <div className="flex items-center justify-center gap-2 overflow-x-auto px-4 pb-6">
            {fotograflar.map((url, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all cursor-pointer ${
                  idx === lightboxIndex
                    ? "border-white opacity-100"
                    : "border-transparent opacity-50 hover:opacity-80"
                }`}
              >
                <Image
                  src={url}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                  unoptimized
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
