"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Maximize2, X } from "lucide-react";

/**
 * Stripe + Airbnb Host estetiğinde genişletilebilir analitik kart kabuğu.
 * Her grafik kartı tek tıkla tam ekran inceleme modalına büyütülebilir.
 */
export function GrafikKarti({
  baslik,
  altBaslik,
  rozet,
  eylem,
  dipnot,
  children,
  buyutulmusIcerik,
  className = "",
}: {
  baslik: string;
  altBaslik?: string;
  rozet?: ReactNode;
  eylem?: ReactNode;
  dipnot?: ReactNode;
  children: ReactNode;
  buyutulmusIcerik?: ReactNode;
  className?: string;
}) {
  const [buyuk, setBuyuk] = useState(false);

  useEffect(() => {
    if (!buyuk) return;
    function tus(e: KeyboardEvent) {
      if (e.key === "Escape") setBuyuk(false);
    }
    const onceki = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", tus);
    return () => {
      document.body.style.overflow = onceki;
      document.removeEventListener("keydown", tus);
    };
  }, [buyuk]);

  return (
    <>
      <section
        className={`min-w-0 flex flex-col overflow-hidden rounded-2xl border border-cizgi-koyu bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] ${className}`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-cizgi px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-[15.5px] font-bold tracking-[-0.015em] text-metin">
                {baslik}
              </h2>
              {rozet}
            </div>
            {altBaslik && (
              <p className="mt-0.5 text-[12.5px] text-metin-silik">{altBaslik}</p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {eylem}
            {buyutulmusIcerik && (
              <button
                type="button"
                onClick={() => setBuyuk(true)}
                aria-label={`${baslik} grafiğini büyüt`}
                title="Tam ekranda incele"
                className="grid size-8 place-items-center rounded-lg border border-cizgi-koyu bg-white text-metin-silik hover:border-metin hover:text-metin transition-colors cursor-pointer"
              >
                <Maximize2 className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 p-5">{children}</div>

        {dipnot && (
          <div className="border-t border-cizgi bg-yuzey-alt/60 px-5 py-2.5 text-[12px] text-metin-silik rounded-b-2xl">
            {dipnot}
          </div>
        )}
      </section>

      {buyuk && buyutulmusIcerik && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${baslik} — Detaylı görünüm`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setBuyuk(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 sm:p-8 backdrop-blur-[2px]"
        >
          <div className="flex max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-cizgi-koyu bg-white shadow-[0_16px_48px_rgba(0,0,0,0.28)]">
            <div className="flex items-center justify-between gap-4 border-b border-cizgi px-6 py-4">
              <div>
                <h2 className="font-display text-[18px] font-bold text-metin">
                  {baslik}
                </h2>
                {altBaslik && (
                  <p className="text-[13px] text-metin-silik">{altBaslik}</p>
                )}
              </div>
              <div className="flex items-center gap-3">
                {eylem}
                <button
                  type="button"
                  onClick={() => setBuyuk(false)}
                  aria-label="Kapat"
                  className="grid size-9 place-items-center rounded-full border border-cizgi-koyu text-metin hover:bg-yuzey-alt transition-colors cursor-pointer"
                >
                  <X className="size-4.5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6">{buyutulmusIcerik}</div>
            {dipnot && (
              <div className="border-t border-cizgi bg-yuzey-alt px-6 py-3 text-[12.5px] text-metin-silik">
                {dipnot}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
