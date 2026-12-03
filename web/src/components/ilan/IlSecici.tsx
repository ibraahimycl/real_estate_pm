"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Check, Search } from "lucide-react";

/**
 * İL SEÇİCİ
 *
 * Yerleşik <select> öğesinin açılır listesini tarayıcı çizer; yüksekliği
 * CSS ile sınırlandırılamaz. 81 il olunca liste ekranı boydan boya
 * kaplıyordu.
 *
 * Liste, portal ile doğrudan <body> altına basılır. Bunun nedeni yığılma
 * bağlamı (stacking context): tetikleyici, z-index'i olan kapsayıcıların
 * içinde durduğu için menüye yüksek bir z-index vermek yetmiyor, sayfadaki
 * yapışkan şerit menünün üstüne çiziliyordu. Portal tüm bağlamların dışına
 * çıkar; konum, tetikleyicinin ekrandaki yerinden hesaplanır.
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

type Konum = { ust: number; sol: number; genislik: number };

const MENU_YUKSEKLIGI = 320;

export function IlSecici({
  deger,
  onDegisim,
  iller,
  tumuEtiketi = "Tüm Türkiye",
  id,
  dugmeSinifi,
  menuGenisligi = 240,
}: {
  deger: string;
  onDegisim: (yeni: string) => void;
  iller: readonly string[];
  tumuEtiketi?: string;
  id?: string;
  /** Tetikleyici düğmenin görünümü; verilmezse satır içi (hero) stili. */
  dugmeSinifi?: string;
  /** Menünün en az genişliği (piksel). Tetikleyici daha genişse o kullanılır. */
  menuGenisligi?: number;
}) {
  const [acik, setAcik] = useState(false);
  const [sorgu, setSorgu] = useState("");
  const [konum, setKonum] = useState<Konum | null>(null);
  const dugmeRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const aramaRef = useRef<HTMLInputElement>(null);

  const suzulmus = useMemo(() => {
    const q = normalize(sorgu.trim());
    if (!q) return iller;
    return iller.filter((i) => normalize(i).includes(q));
  }, [iller, sorgu]);

  /** Menüyü tetikleyicinin altına yerleştirir; yer yoksa üstüne alır. */
  const konumHesapla = () => {
    const d = dugmeRef.current;
    if (!d) return;
    const r = d.getBoundingClientRect();
    const altBosluk = window.innerHeight - r.bottom;
    const ustaAc = altBosluk < MENU_YUKSEKLIGI && r.top > altBosluk;
    const genislik = Math.max(menuGenisligi, r.width);

    setKonum({
      ust: ustaAc ? r.top - MENU_YUKSEKLIGI - 10 : r.bottom + 10,
      // Ekranın sağından taşmasın
      sol: Math.min(r.left, window.innerWidth - genislik - 12),
      genislik,
    });
  };

  useEffect(() => {
    if (!acik) return;

    konumHesapla();
    aramaRef.current?.focus();

    const disariTikla = (e: MouseEvent) => {
      const h = e.target as Node;
      if (!dugmeRef.current?.contains(h) && !menuRef.current?.contains(h)) {
        setAcik(false);
      }
    };
    const tusaBas = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAcik(false);
    };

    document.addEventListener("mousedown", disariTikla);
    document.addEventListener("keydown", tusaBas);
    // Sayfa kaydırılınca veya pencere boyutlanınca menü tetikleyiciyle
    // birlikte hareket etsin.
    window.addEventListener("scroll", konumHesapla, true);
    window.addEventListener("resize", konumHesapla);

    return () => {
      document.removeEventListener("mousedown", disariTikla);
      document.removeEventListener("keydown", tusaBas);
      window.removeEventListener("scroll", konumHesapla, true);
      window.removeEventListener("resize", konumHesapla);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acik]);

  const sec = (yeni: string) => {
    onDegisim(yeni);
    setAcik(false);
    setSorgu("");
  };

  const satirSinifi = (secili: boolean) =>
    `flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[13px] transition-colors cursor-pointer ${
      secili
        ? "bg-marka-50 font-semibold text-marka-700"
        : "text-metin hover:bg-yuzey-alt"
    }`;

  return (
    <>
      <button
        id={id}
        ref={dugmeRef}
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

      {acik &&
        konum &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: "fixed",
              top: konum.ust,
              left: konum.sol,
              width: konum.genislik,
              maxHeight: MENU_YUKSEKLIGI,
            }}
            className="z-[9999] flex flex-col overflow-hidden rounded-2xl border border-cizgi-koyu bg-yuzey shadow-[0_12px_40px_rgba(0,0,0,0.18)]"
          >
            <div className="shrink-0 border-b border-cizgi p-2">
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

            <ul
              role="listbox"
              className="flex-1 overflow-y-auto overscroll-contain py-1"
            >
              {!sorgu.trim() && (
                <li>
                  <button
                    type="button"
                    role="option"
                    aria-selected={deger === ""}
                    onClick={() => sec("")}
                    className={satirSinifi(deger === "")}
                  >
                    {tumuEtiketi}
                    {deger === "" && (
                      <Check className="size-3.5 shrink-0 text-marka-600" />
                    )}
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
                    className={satirSinifi(deger === il)}
                  >
                    {il}
                    {deger === il && (
                      <Check className="size-3.5 shrink-0 text-marka-600" />
                    )}
                  </button>
                </li>
              ))}

              {suzulmus.length === 0 && (
                <li className="px-3 py-3 text-center text-[13px] text-metin-silik">
                  Eşleşen il yok
                </li>
              )}
            </ul>
          </div>,
          document.body,
        )}
    </>
  );
}
