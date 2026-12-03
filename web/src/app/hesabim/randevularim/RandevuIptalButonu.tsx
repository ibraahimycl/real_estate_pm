"use client";

import { useActionState, useState } from "react";
import { X, XCircle } from "lucide-react";
import { musteriRandevuIptalEt } from "@/modules/randevu/actions";
import { BOS_SONUC } from "@/modules/ortak/sonuc";
import { GonderButonu } from "@/components/ui/GonderButonu";
import { Uyari } from "@/components/ui/Uyari";

const IPTAL_NEDENLERI = [
  "Programım değişti / uygun değilim",
  "Başka bir mülk ile ilgileniyorum",
  "Tarih veya saat bana uymuyor",
  "Fikrimi değiştirdim",
  "Diğer",
] as const;

export function RandevuIptalButonu({
  randevuId,
  ilanBaslik,
}: {
  randevuId: string;
  ilanBaslik?: string;
}) {
  const [acik, setAcik] = useState(false);
  const [seciliNeden, setSeciliNeden] = useState<string>(IPTAL_NEDENLERI[0]);
  const [ozelNeden, setOzelNeden] = useState("");
  const [durum, eylem] = useActionState(musteriRandevuIptalEt, BOS_SONUC);

  // İşlem başarıyla tamamlandıysa panel kapalı sayılır. Bunu efektle
  // state'e yazmak gereksiz bir render turu başlatırdı.
  const panelAcik = acik && !durum.basarili;

  return (
    <>
      <button
        type="button"
        onClick={() => setAcik(true)}
        className="inline-flex items-center gap-1 rounded-lg border border-hata-500/30 bg-hata-100/50 px-2.5 py-1 text-xs font-semibold text-hata-600 hover:bg-hata-100 transition-colors cursor-pointer"
      >
        <XCircle className="size-3.5" />
        İptal Et
      </button>

      {panelAcik && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Randevuyu iptal et"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAcik(false);
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-cizgi bg-white p-5 shadow-[0_12px_40px_rgba(0,0,0,0.25)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-[17px] font-bold text-metin">
                  Randevuyu İptal Et
                </h2>
                {ilanBaslik && (
                  <p className="mt-0.5 text-xs text-metin-silik line-clamp-1">
                    {ilanBaslik}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setAcik(false)}
                aria-label="Kapat"
                className="grid size-7 place-items-center rounded-full text-metin-silik hover:bg-yuzey-alt hover:text-metin cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <form action={eylem} className="mt-4 space-y-4">
              <input type="hidden" name="id" value={randevuId} />

              {durum.mesaj && !durum.basarili && (
                <Uyari tur="hata">{durum.mesaj}</Uyari>
              )}

              <fieldset className="space-y-2">
                <legend className="text-[13px] font-semibold text-metin">
                  İptal nedeniniz nedir?
                </legend>
                <div className="space-y-1.5">
                  {IPTAL_NEDENLERI.map((neden) => (
                    <label
                      key={neden}
                      className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-[13.5px] cursor-pointer transition-colors ${
                        seciliNeden === neden
                          ? "border-marka-600 bg-marka-50/50 text-metin font-medium"
                          : "border-cizgi bg-white text-metin-ikincil hover:bg-yuzey-alt/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="neden_secim"
                        value={neden}
                        checked={seciliNeden === neden}
                        onChange={() => setSeciliNeden(neden)}
                        className="size-4 accent-marka-600"
                      />
                      <span>{neden}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {seciliNeden === "Diğer" && (
                <div>
                  <label
                    htmlFor={`ozel-neden-${randevuId}`}
                    className="mb-1 block text-xs font-medium text-metin-ikincil"
                  >
                    Özel neden (isteğe bağlı)
                  </label>
                  <textarea
                    id={`ozel-neden-${randevuId}`}
                    name="ozel_neden"
                    rows={3}
                    maxLength={250}
                    value={ozelNeden}
                    onChange={(e) => setOzelNeden(e.target.value)}
                    placeholder="İsteğe bağlı olarak kısaca belirtebilirsiniz..."
                    className="w-full rounded-xl border border-cizgi bg-white px-3 py-2 text-[13.5px] text-metin placeholder:text-metin-silik focus:border-marka-600 focus:outline-none"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAcik(false)}
                  className="h-9 rounded-xl border border-cizgi bg-white px-4 text-[13px] font-semibold text-metin hover:bg-yuzey-alt transition-colors cursor-pointer"
                >
                  Vazgeç
                </button>
                <GonderButonu
                  gorunum="tehlike"
                  boyut="sm"
                  bekleyenMetin="İptal ediliyor…"
                >
                  Randevuyu İptal Et
                </GonderButonu>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
