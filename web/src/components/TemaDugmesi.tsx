"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

const DEPOLAMA_ANAHTARI = "wemax-tema";
const OLAY_ADI = "wemax-tema-degisti";

function aboneOl(geriCagirim: () => void) {
  if (typeof window === "undefined") return () => {};
  const dinle = () => geriCagirim();
  window.addEventListener(OLAY_ADI, dinle);
  window.addEventListener("storage", dinle);
  return () => {
    window.removeEventListener(OLAY_ADI, dinle);
    window.removeEventListener("storage", dinle);
  };
}

function istemciAnlikGoruntu(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.classList.contains("dark");
}

function sunucuAnlikGoruntu(): boolean {
  return false;
}

export function temayiDegistir() {
  if (typeof document === "undefined") return;
  const kok = document.documentElement;
  const simdiKaranlik = !kok.classList.contains("dark");
  kok.classList.toggle("dark", simdiKaranlik);
  try {
    localStorage.setItem(DEPOLAMA_ANAHTARI, simdiKaranlik ? "dark" : "light");
  } catch {
    // Depolama kısıtlı tarayıcı ortamlarında sessizce geç
  }
  window.dispatchEvent(new Event(OLAY_ADI));
}

export function TemaDugmesi({
  etiketli = false,
  boyut = "md",
  className = "",
}: {
  etiketli?: boolean;
  boyut?: "sm" | "md";
  className?: string;
}) {
  const karanlik = useSyncExternalStore(
    aboneOl,
    istemciAnlikGoruntu,
    sunucuAnlikGoruntu,
  );

  const etiket = karanlik ? "Aydınlık moda geç" : "Karanlık moda geç";

  if (etiketli) {
    return (
      <button
        type="button"
        onClick={temayiDegistir}
        aria-label={etiket}
        aria-pressed={karanlik}
        title={etiket}
        className={`inline-flex items-center gap-2 rounded-full border border-cizgi-koyu bg-yuzey px-3 py-1.5 text-[12.5px] font-semibold text-metin shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:bg-yuzey-alt transition-colors cursor-pointer ${className}`}
      >
        <Sun className="hidden dark:block size-3.5 text-amber-400 shrink-0" />
        <Moon className="block dark:hidden size-3.5 text-marka-600 shrink-0" />
        <span className="hidden dark:inline">Aydınlık</span>
        <span className="inline dark:hidden">Karanlık</span>
      </button>
    );
  }

  const olcu = boyut === "sm" ? "size-9" : "size-9 sm:size-10";

  return (
    <button
      type="button"
      onClick={temayiDegistir}
      aria-label={etiket}
      aria-pressed={karanlik}
      title={etiket}
      className={`inline-flex ${olcu} shrink-0 items-center justify-center rounded-full border border-[#d8dee8] dark:border-cizgi-koyu bg-white dark:bg-yuzey-alt text-metin shadow-[0_1px_2px_rgba(0,0,0,0.06)] hover:border-marka-500/60 hover:bg-yuzey-alt dark:hover:bg-yuzey-yuksek active:scale-[0.96] transition-all cursor-pointer ${className}`}
    >
      <Sun className="hidden dark:block size-4 text-amber-400" />
      <Moon className="block dark:hidden size-4 text-metin-ikincil" />
    </button>
  );
}
