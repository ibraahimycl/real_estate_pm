"use client";

import { useState, useTransition } from "react";
import { Check, Share } from "lucide-react";
import { favoriDegistir } from "@/modules/favori/actions";

/**
 * Airbnb ilan başlığı sağ üst Paylaş & Kaydet eylem çubuğu.
 */
export function IlanEylemCubugu({
  emlakId,
  kayitliBaslangic,
}: {
  emlakId: string;
  kayitliBaslangic: boolean;
}) {
  const [kayitli, setKayitli] = useState(kayitliBaslangic);
  const [kopyalandi, setKopyalandi] = useState(false);
  const [bekliyor, baslat] = useTransition();

  function paylas() {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
      setKopyalandi(true);
      setTimeout(() => setKopyalandi(false), 2000);
    }
  }

  function favoriTikla() {
    const sonraki = !kayitli;
    setKayitli(sonraki);
    const fd = new FormData();
    fd.set("emlak_id", emlakId);
    baslat(async () => {
      try {
        await favoriDegistir(fd);
      } catch {
        setKayitli(!sonraki);
      }
    });
  }

  return (
    <div className="flex items-center gap-2 shrink-0">
      <button
        type="button"
        onClick={paylas}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[14px] font-semibold text-metin underline underline-offset-2 hover:bg-yuzey-alt transition-colors cursor-pointer"
      >
        {kopyalandi ? (
          <>
            <Check className="size-4 text-basari-600" />
            <span>Kopyalandı</span>
          </>
        ) : (
          <>
            <Share className="size-4" />
            <span>Paylaş</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={favoriTikla}
        disabled={bekliyor}
        aria-pressed={kayitli}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[14px] font-semibold text-metin underline underline-offset-2 hover:bg-yuzey-alt transition-colors cursor-pointer"
      >
        <svg
          viewBox="0 0 32 32"
          aria-hidden="true"
          className="size-4"
          fill={kayitli ? "#FF385C" : "none"}
          stroke={kayitli ? "#FF385C" : "currentColor"}
          strokeWidth="2.5"
        >
          <path d="M16 28c7-4.73 14-10 14-17a6.98 6.98 0 0 0-7-7c-1.8 0-3.58.68-4.95 2.05L16 8.1l-2.05-2.05a6.98 6.98 0 0 0-9.9 0A6.98 6.98 0 0 0 2 11c0 7 7 12.27 14 17z" />
        </svg>
        <span>{kayitli ? "Kaydedildi" : "Kaydet"}</span>
      </button>
    </div>
  );
}
