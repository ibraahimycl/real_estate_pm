"use client";

import { useRef, useState } from "react";
import { Loader2, Sparkles, Zap } from "lucide-react";

type OzetYaniti = {
  baslik: "AI Özeti" | "Akıllı Özet";
  kaynak: "gemini" | "kural";
  ozet: string;
};

export function IlanOzetiKarti({ ilanId }: { ilanId: string }) {
  const [sonuc, setSonuc] = useState<OzetYaniti | null>(null);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  async function ozetOlustur(mod: "ai" | "kural" = "ai") {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setYukleniyor(true);
    setHata(null);
    try {
      const res = await fetch("/api/ai/ilan-ozeti", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ilanId, mod }),
        signal: controller.signal,
      });
      const data = (await res.json()) as OzetYaniti & { hata?: string };
      if (!res.ok || !data.ozet) {
        setHata(data.hata ?? "Özet alınamadı.");
      } else {
        setSonuc(data);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setHata("Bağlantı hatası nedeniyle özet oluşturulamadı.");
    } finally {
      if (abortRef.current === controller) {
        setYukleniyor(false);
      }
    }
  }

  return (
    <section className="border-b border-cizgi py-6">
      <div className="rounded-2xl border border-marka-200/80 bg-marka-50/40 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-xl bg-marka-600 text-white">
              {sonuc?.kaynak === "kural" ? (
                <Zap className="size-4" />
              ) : (
                <Sparkles className="size-4" />
              )}
            </span>
            <div>
              <h2 className="font-display text-[15px] font-bold text-metin">
                {sonuc ? sonuc.baslik : "Kısa İlan Özeti"}
              </h2>
              <p className="text-[12px] text-metin-silik">
                {sonuc
                  ? sonuc.kaynak === "gemini"
                    ? "Gemini AI tarafından ilan verilerinden özetlendi"
                    : "İlan özelliklerinden kural tabanlı oluşturuldu"
                  : "İlanın öne çıkan bilgilerini tek tıkla 2-3 cümlede özetleyin"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!sonuc && !yukleniyor && (
              <button
                type="button"
                onClick={() => ozetOlustur("ai")}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-marka-600 px-3.5 text-[13px] font-semibold text-white hover:bg-marka-700 transition-colors cursor-pointer"
              >
                <Sparkles className="size-4" />
                Kısa Özet Oluştur
              </button>
            )}

            {yukleniyor && (
              <>
                <span className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-marka-600/85 px-3.5 text-[13px] font-semibold text-white">
                  <Loader2 className="size-4 animate-spin" />
                  AI Özetleniyor…
                </span>
                <button
                  type="button"
                  onClick={() => ozetOlustur("kural")}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-cizgi bg-white px-3 text-[12.5px] font-semibold text-metin hover:bg-yuzey-alt transition-colors cursor-pointer"
                >
                  <Zap className="size-3.5 text-marka-600" />
                  Beklemeden Akıllı Özet
                </button>
              </>
            )}

            {sonuc && !yukleniyor && (
              <button
                type="button"
                onClick={() =>
                  ozetOlustur(sonuc.kaynak === "gemini" ? "kural" : "ai")
                }
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-cizgi bg-white px-2.5 text-[12px] font-medium text-metin-ikincil hover:border-metin hover:text-metin transition-colors cursor-pointer"
              >
                {sonuc.kaynak === "gemini" ? (
                  <>
                    <Zap className="size-3.5" />
                    Akıllı Özet&apos;e Geç
                  </>
                ) : (
                  <>
                    <Sparkles className="size-3.5" />
                    AI Özeti Dene
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {hata && (
          <p role="alert" className="mt-3 text-xs font-medium text-hata-600">
            {hata}
          </p>
        )}

        {sonuc && (
          <p className="mt-3.5 text-[14.5px] leading-relaxed text-metin">
            {sonuc.ozet}
          </p>
        )}
      </div>
    </section>
  );
}
