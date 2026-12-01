"use client";

import { useState } from "react";
import { Calculator, FileText, TrendingUp } from "lucide-react";
import { para } from "@/lib/bicim";

/**
 * Satılık ilanlar için Türkiye gerçeklerine uygun Yatırım Amortisman Süresi,
 * Brüt Kira Getirisi ve Tapu Harcı (%2 Alıcı + %2 Satıcı) + Döner Sermaye hesaplayıcısı.
 */
export function YatirimVeTapuAnalizi({
  satisFiyati,
  emsalKira,
  emsalAdet,
  emsalKapsami,
}: {
  satisFiyati: number;
  emsalKira: number | null;
  emsalAdet: number;
  emsalKapsami: string;
}) {
  const varsayilanKira =
    emsalKira && emsalKira > 0
      ? Math.round(emsalKira / 500) * 500
      : Math.max(12000, Math.round((satisFiyati * 0.0048) / 500) * 500);

  const [tahminiKira, setTahminiKira] = useState(varsayilanKira);

  const yillikKira = tahminiKira * 12;
  const amortismanYil = yillikKira > 0 ? satisFiyati / yillikKira : 0;
  const brutGetiriYuzde = satisFiyati > 0 ? (yillikKira / satisFiyati) * 100 : 0;

  // 2026 Türkiye Tapu Devri Kalemleri
  const aliciTapuHarci = Math.round(satisFiyati * 0.02);
  const saticiTapuHarci = Math.round(satisFiyati * 0.02);
  const donerSermaye = 5_324;
  const tahminiDask = 2_450;
  const aliciToplamEkMasraf = aliciTapuHarci + donerSermaye + tahminiDask;

  return (
    <div className="mt-5 grid gap-4 sm:grid-cols-2">
      {/* Sol: Kira Getirisi & Amortisman Simülatörü */}
      <div className="rounded-2xl border border-[#d6e4ff] bg-gradient-to-b from-[#f4f8ff] to-white p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.04em] text-marka-600">
            <TrendingUp className="size-4" />
            Yatırım &amp; Amortisman
          </span>
          {emsalAdet > 0 && (
            <span className="rounded-full bg-white border border-marka-100 px-2.5 py-0.5 text-[11px] font-semibold text-marka-600">
              {emsalAdet} emsal kiralık ({emsalKapsami})
            </span>
          )}
        </div>

        <div className="mt-3.5 grid grid-cols-2 gap-3 rounded-xl border border-cizgi bg-white p-3.5">
          <div>
            <p className="text-[11.5px] text-metin-silik">Amortisman süresi</p>
            <p className="rakam mt-0.5 font-display text-[22px] font-extrabold text-metin">
              {amortismanYil.toFixed(1).replace(".", ",")} yıl
            </p>
          </div>
          <div>
            <p className="text-[11.5px] text-metin-silik">Yıllık brüt getiri</p>
            <p className="rakam mt-0.5 font-display text-[22px] font-extrabold text-basari-600">
              %{brutGetiriYuzde.toFixed(1).replace(".", ",")}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-[12.5px]">
            <label htmlFor="kira-slider" className="font-medium text-metin-ikincil">
              Varsayılan aylık kira
            </label>
            <span className="rakam font-bold text-metin">{para(tahminiKira)} / ay</span>
          </div>
          <input
            id="kira-slider"
            type="range"
            min={Math.max(5000, Math.round(varsayilanKira * 0.5))}
            max={Math.round(varsayilanKira * 1.8)}
            step={500}
            value={tahminiKira}
            onChange={(e) => setTahminiKira(Number(e.target.value))}
            className="mt-2 w-full accent-marka-600 cursor-pointer"
          />
          <p className="mt-1.5 text-[11px] text-metin-silik">
            {emsalAdet > 0
              ? `Başlangıç değeri portföydeki ${emsalKapsami} kiralık ilanların medyan kirasından alınmıştır.`
              : "Bölgede kiralık emsal az olduğundan yaklaşık piyasa oranı başlangıç alınmıştır."}
          </p>
        </div>
      </div>

      {/* Sağ: Gerçek Tapu Harcı & Devir Masrafları */}
      <div className="rounded-2xl border border-cizgi-koyu bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.04em] text-metin">
            <FileText className="size-4 text-marka-600" />
            Tapu &amp; Alım Masrafları
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-yuzey-alt px-2.5 py-0.5 text-[11px] font-semibold text-metin-silik">
            <Calculator className="size-3" />
            %2 + %2 Harç
          </span>
        </div>

        <dl className="mt-3.5 space-y-2.5 text-[13px]">
          <div className="flex justify-between">
            <dt className="text-metin-ikincil">Alıcı tapu harcı (%2)</dt>
            <dd className="rakam font-semibold text-metin">{para(aliciTapuHarci)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-metin-ikincil">Tapu döner sermaye bedeli</dt>
            <dd className="rakam font-semibold text-metin">{para(donerSermaye)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-metin-ikincil">Tahmini yıllık DASK poliçesi</dt>
            <dd className="rakam font-semibold text-metin">{para(tahminiDask)}</dd>
          </div>
          <div className="flex justify-between border-t border-cizgi pt-2.5 text-[14px] font-bold text-metin">
            <dt>Alıcı toplam tapu masrafı</dt>
            <dd className="rakam text-marka-600">{para(aliciToplamEkMasraf)}</dd>
          </div>
          <div className="flex justify-between text-[12px] text-metin-silik">
            <dt>Satıcı tapu harcı (%2 · ayrı ödenir)</dt>
            <dd className="rakam">{para(saticiTapuHarci)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
