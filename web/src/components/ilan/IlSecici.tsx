"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Check, Search } from "lucide-react";

/**
 * İL SEÇİCİ
 *
 * Yerleşik <select> öğesinin açılır listesini tarayıcı çizer; yüksekliği
 * CSS ile sınırlandırılamaz. 81 il olunca liste ekranı boydan boya
 * kaplıyordu. Bu bileşen listeyi sabit yükseklikte tutar, kendi içinde
 * kaydırır ve yazarak süzmeye izin verir.
 */

/** Türkçe karakterleri ve büyük/küçük farkını yok sayan karşılaştırma. */
function normalize(metin: string): string {
  return metin
    .toLocaleLowerCase("tr")
    .replaceAll("ı", "i")
    .replaceAll("ğ", "g")
    .replaceAll("ü", "u")
    .replaceAll("ş", "s")
    .replaceAll("ö", "o")
    .replaceAll("ç", "c");
}

export function IlSecici({
  deger,
  onDegisim,
  iller,
  tumuEtiketi = "Tüm Türkiye",
  id,
  dugmeSinifi,
  menuSinifi = "w-60",
}: {
  deger: string;
  onDegisim: (yeni: string) => void;
  iller: readonly string[];
  tumuEtiketi?: string;
  id?: string;
  /** Tetikleyici düğmenin görünümü; verilmezse satır içi (hero) stili. */
  dugmeSinifi?: string;
  /** Açılan menünün genişliği. */
  menuSinifi?: string;
}) {
  const [acik, setAcik] = useState(false);
  const [sorgu, setSorgu] = useState("");
  const sarmalRef = useRef<HTMLDivElement>(null);
  const aramaRef = useRef<HTMLInputElement>(null);

  const suzulmus = useMemo(() => {
    const q = normalize(sorgu.trim());
    if (!q) return iller;
    return iller.filter((i) => normalize(i).includes(q));
  }, [iller, sorgu]);

  // Dışarı tıklama ve Escape ile kapanma
  useEffect(() => {
    if (!acik) return;

    const disariTikla = (e: MouseEvent) => {
      if (!sarmalRef.current?.contains(e.target as Node)) setAcik(false);
    };
    const tusaBas = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAcik(false);
    };

    document.addEventListener("mousedown", disariTikla);
    document.addEventListener("keydown", tusaBas);
    // Açılır açılmaz arama kutusuna odaklan
    aramaRef.current?.focus();

    return () => {
      document.removeEventListener("mousedown", disariTikla);
      document.removeEventListener("keydown", tusaBas);
    };
  }, [acik]);

  const sec = (yeni: string) => {
    onDegisim(yeni);
    setAcik(false);
    setSorgu("");
  };

  return (
    <div ref={sarmalRef} className="relative">
      <button
        id={id}
        type="button"
        onClick={() => setAcik((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={acik}
        className={
          dugmeSinifi ??
          "mt-0.5 flex w-full items-center justify-between gap-2 bg-transparent text-left text-[14px] font-medium text-metin-ikincil outline-none! focus:outline-none! cursor-pointer"
        }
      >
        <span className="truncate">{deger || tumuEtiketi}</span>
        <ChevronDown
          className={`size-3.5 shrink-0 text-metin-silik transition-transform ${acik ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {acik && (
        <div className={`absolute left-0 top-[calc(100%+0.625rem)] z-50 overflow-hidden rounded-2xl border border-cizgi-koyu bg-yuzey shadow-[0_12px_40px_rgba(0,0,0,0.18)] ${menuSinifi}`}>
          <div className="border-b border-cizgi p-2">
            <div className="flex items-center gap-2 rounded-xl bg-yuzey-alt px-2.5 py-1.5">
              <Search
                className="size-3.5 shrink-0 text-metin-silik"
                aria-hidden
              />
              <input
                ref={aramaRef}
                value={sorgu}
                onChange={(e) => setSorgu(e.target.value)}
                placeholder="İl ara…"
                aria-label="İl ara"
                className="w-full bg-transparent text-[13px] text-metin outline-none! focus:outline-none! placeholder:text-metin-silik"
              />
            </div>
          </div>

          {/* Sabit yükseklik: liste kendi içinde kayar, sayfayı itmez. */}
          <ul role="listbox" className="max-h-60 overflow-y-auto overscroll-contain py-1">
            {!sorgu.trim() && (
              <li>
                <button
                  type="button"
                  role="option"
                  aria-selected={deger === ""}
                  onClick={() => sec("")}
                  className={`flex w-full items-center justify-between px-3 py-2 text-left text-[13px] transition-colors cursor-pointer ${
                    deger === ""
                      ? "bg-marka-50 font-semibold text-marka-700"
                      : "text-metin hover:bg-yuzey-alt"
                  }`}
                >
                  {tumuEtiketi}
                  {deger === "" && <Check className="size-3.5 text-marka-600" />}
                </button>
              </li>
            )}

            {suzulmus.map((il) => (
              <li key={il}>
                <button
                  type="button"
                  role="option"
                  aria-selected={deger === il}
                  onClick={() => sec(il)}
                  className={`flex w-full items-center justify-between px-3 py-2 text-left text-[13px] transition-colors cursor-pointer ${
                    deger === il
                      ? "bg-marka-50 font-semibold text-marka-700"
                      : "text-metin hover:bg-yuzey-alt"
                  }`}
                >
                  {il}
                  {deger === il && <Check className="size-3.5 text-marka-600" />}
                </button>
              </li>
            ))}

            {suzulmus.length === 0 && (
              <li className="px-3 py-3 text-center text-[13px] text-metin-silik">
                Eşleşen il yok
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
