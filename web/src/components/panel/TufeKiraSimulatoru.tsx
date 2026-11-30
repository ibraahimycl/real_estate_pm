"use client";

import { useState } from "react";
import { Calculator, Check, Copy, Scale } from "lucide-react";
import { para, tarih } from "@/lib/bicim";

export type TufeSozlesmeOzet = {
  id: string;
  baslik: string;
  kiraciAd: string;
  kiraBedeli: number;
  bitisTarihi: string;
};

const ORNEK_TUFE_ORANLARI = [32.5, 38.0, 44.2, 51.8];

/**
 * Türk Borçlar Kanunu m.344 uyumlu TÜFE (12 Aylık Ortalama) Kira Artış & Yenileme Motoru.
 * Kayıtlı aktif sözleşmelerden birini seçerek yasal artış tavanını hesaplar ve
 * kiracıya gönderilecek resmi yenileme bildirim metnini tek tıkla kopyalar.
 */
export function TufeKiraSimulatoru({
  sozlesmeler,
}: {
  sozlesmeler: TufeSozlesmeOzet[];
}) {
  const [seciliId, setSeciliId] = useState(sozlesmeler[0]?.id ?? "");
  const [tufeOrani, setTufeOrani] = useState(38.0);
  const [kopyalandi, setKopyalandi] = useState(false);

  const secili = sozlesmeler.find((s) => s.id === seciliId) ?? sozlesmeler[0];
  if (!secili) return null;

  const artisTutari = Math.round((secili.kiraBedeli * tufeOrani) / 100);
  const yeniKira = secili.kiraBedeli + artisTutari;
  const yillikEkGelir = artisTutari * 12;

  const bildirimMetni = `Sayın ${secili.kiraciAd},\n\n"${secili.baslik}" konutuna ilişkin ${tarih(
    secili.bitisTarihi,
  )} tarihinde yenilenecek kira döneminiz için Türk Borçlar Kanunu m.344 kapsamında TÜFE 12 aylık ortalama (%${tufeOrani
    .toFixed(1)
    .replace(".", ",")}) tavan oranıyla güncellenen yeni aylık kira bedeliniz ${para(
    yeniKira,
  )} (mevcut ${para(secili.kiraBedeli)} + ${para(
    artisTutari,
  )}) olarak hesaplanmıştır.\n\nBilgilerinize sunar, iyi günler dileriz.\nWemax Emlak Yönetim`;

  function kopyala() {
    navigator.clipboard?.writeText(bildirimMetni).then(() => {
      setKopyalandi(true);
      setTimeout(() => setKopyalandi(false), 2200);
    });
  }

  return (
    <section className="mt-6 overflow-hidden rounded-2xl border border-[#d6e4ff] bg-gradient-to-b from-[#f4f8ff] to-white p-6 shadow-[0_2px_12px_rgba(0,106,255,0.06)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cizgi pb-4">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-marka-600 text-white">
            <Calculator className="size-4.5" />
          </span>
          <div>
            <h2 className="font-display text-[17px] font-bold text-metin">
              TBK m.344 TÜFE Kira Artış &amp; Yenileme Motoru
            </h2>
            <p className="text-[12.5px] text-metin-silik">
              Kayıtlı sözleşmeleriniz için TÜFE 12 aylık ortalama yasal artış tavanı ve kiracı bildirim metni
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-marka-100 bg-white px-3 py-1 text-[11.5px] font-semibold text-marka-600">
          <Scale className="size-3.5" />
          TBK Madde 344 Uyumlu
        </span>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-12 items-start">
        {/* Sol Kontroller */}
        <div className="space-y-4 lg:col-span-6">
          <div>
            <label
              htmlFor="tufe-sozlesme"
              className="block text-[12px] font-bold uppercase tracking-[0.04em] text-metin-silik mb-1.5"
            >
              Sözleşme Seçin ({sozlesmeler.length} kayıt)
            </label>
            <select
              id="tufe-sozlesme"
              value={secili.id}
              onChange={(e) => setSeciliId(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-cizgi-koyu bg-white px-3.5 py-2.5 text-[13.5px] font-semibold text-metin cursor-pointer"
            >
              {sozlesmeler.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.kiraciAd} · {s.baslik} ({para(s.kiraBedeli)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="tufe-oran" className="font-semibold text-metin">
                TÜFE 12 Aylık Ortalama Oranı
              </label>
              <span className="rakam font-display text-[16px] font-extrabold text-marka-600">
                %{tufeOrani.toFixed(1).replace(".", ",")}
              </span>
            </div>
            <input
              id="tufe-oran"
              type="range"
              min={5}
              max={75}
              step={0.1}
              value={tufeOrani}
              onChange={(e) => setTufeOrani(Number(e.target.value))}
              className="mt-2 w-full accent-marka-600 cursor-pointer"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ORNEK_TUFE_ORANLARI.map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => setTufeOrani(o)}
                  className={`rakam rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold cursor-pointer ${
                    Math.abs(tufeOrani - o) < 0.05
                      ? "border-marka-600 bg-marka-600 text-white"
                      : "border-cizgi-koyu bg-white text-metin-ikincil hover:border-metin"
                  }`}
                >
                  %{o.toFixed(1).replace(".", ",")}
                </button>
              ))}
            </div>
          </div>

          {/* 3 Sonuç Kartı */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-cizgi bg-white p-3">
              <p className="text-[11px] text-metin-silik">Mevcut Kira</p>
              <p className="rakam mt-1 font-display text-[16px] font-bold text-metin">
                {para(secili.kiraBedeli)}
              </p>
            </div>
            <div className="rounded-xl border border-[#cfe0ff] bg-[#eef5ff] p-3">
              <p className="text-[11px] font-semibold text-marka-600">Yeni Tavan Kira</p>
              <p className="rakam mt-1 font-display text-[16px] font-extrabold text-marka-700">
                {para(yeniKira)}
              </p>
            </div>
            <div className="rounded-xl border border-cizgi bg-white p-3">
              <p className="text-[11px] text-metin-silik">Yıllık Fark</p>
              <p className="rakam mt-1 font-display text-[16px] font-bold text-basari-600">
                +{para(yillikEkGelir)}
              </p>
            </div>
          </div>
        </div>

        {/* Sağ: Hazır Kiracı Yenileme Metni */}
        <div className="lg:col-span-6 rounded-2xl border border-cizgi-koyu bg-white p-4">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <p className="text-[12px] font-bold uppercase tracking-[0.04em] text-metin-silik">
              Hazır Kiracı Yenileme Bildirimi
            </p>
            <button
              type="button"
              onClick={kopyala}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-marka-600 px-3 text-[12px] font-semibold text-white hover:bg-marka-700 transition-colors cursor-pointer"
            >
              {kopyalandi ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              <span>{kopyalandi ? "Kopyalandı!" : "Metni Kopyala"}</span>
            </button>
          </div>
          <pre className="whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-metin-ikincil rounded-xl bg-yuzey-alt p-3.5">
            {bildirimMetni}
          </pre>
        </div>
      </div>
    </section>
  );
}
