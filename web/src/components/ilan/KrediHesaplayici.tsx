"use client";

import Link from "next/link";
import { useState } from "react";
import { Calculator } from "lucide-react";
import { para } from "@/lib/bicim";

/**
 * Zillow BuyAbility / Mortgage Calculator tarzı etkileşimli konut kredisi ve bütçe hesaplayıcı.
 * Ana sayfada ve satılık ilan detay sayfalarında kullanılır.
 */
export function KrediHesaplayici({
  varsayilanFiyat = 3650000,
  kompakt = false,
}: {
  varsayilanFiyat?: number;
  kompakt?: boolean;
}) {
  const [fiyat, setFiyat] = useState(varsayilanFiyat);
  const [pesinatYuzde, setPesinatYuzde] = useState(25);
  const [vadeAy, setVadeAy] = useState(120);
  const [aylikFaiz, setAylikFaiz] = useState(2.89);

  const pesinat = Math.round((fiyat * pesinatYuzde) / 100);
  const krediTutari = Math.max(0, fiyat - pesinat);
  const r = aylikFaiz / 100;
  const aylikTaksit =
    krediTutari === 0
      ? 0
      : r === 0
        ? Math.round(krediTutari / vadeAy)
        : Math.round(
            (krediTutari * (r * Math.pow(1 + r, vadeAy))) /
              (Math.pow(1 + r, vadeAy) - 1),
          );

  const toplamGeriOdeme = aylikTaksit * vadeAy;
  const anaparaOrani =
    toplamGeriOdeme > 0 ? Math.min(100, Math.round((krediTutari / toplamGeriOdeme) * 100)) : 50;

  return (
    <div className="rounded-2xl border border-cizgi-koyu bg-white p-5 sm:p-6 shadow-[0_2px_19px_-4px_rgba(1,1,63,0.08)]">
      <div className="flex items-center gap-2 text-marka-600">
        <Calculator className="size-4.5" />
        <span className="text-[13px] font-bold tracking-[-0.01em]">
          Konut Kredisi &amp; Aylık Maliyet Hesaplayıcı
        </span>
      </div>

      {/* Zillow BuyAbility 2x2 metrik özeti */}
      <div className="mt-4 grid grid-cols-2 gap-4 rounded-xl bg-yuzey-alt p-4">
        <div>
          <p className="rakam font-display text-[22px] sm:text-[26px] font-extrabold tracking-[-0.02em] text-metin">
            {para(aylikTaksit)}
            <span className="text-[13px] font-medium text-metin-silik"> /ay</span>
          </p>
          <p className="mt-0.5 text-[12px] text-metin-silik">Tahmini aylık taksit</p>
        </div>
        <div>
          <p className="rakam font-display text-[18px] sm:text-[20px] font-bold text-metin">
            {para(krediTutari)}
          </p>
          <p className="mt-0.5 text-[12px] text-metin-silik">
            Kredi tutarı (%{100 - pesinatYuzde})
          </p>
        </div>
      </div>

      {/* Anapara / Faiz görsel oranı */}
      <div className="mt-4">
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-yuzey-alt">
          <div
            className="bg-marka-500 transition-all duration-300"
            style={{ width: `${anaparaOrani}%` }}
          />
          <div
            className="bg-metin/25 transition-all duration-300"
            style={{ width: `${100 - anaparaOrani}%` }}
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-metin-silik">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-marka-500" />
            Peşinat: <strong className="rakam text-metin">{para(pesinat)}</strong>
          </span>
          <span className="rakam">
            Vade: <strong className="text-metin">{vadeAy} ay</strong> · Faiz %{aylikFaiz.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Kontroller */}
      <div className={`mt-5 grid gap-4 ${kompakt ? "sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2"}`}>
        {!kompakt && (
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="kredi-fiyat" className="font-semibold text-metin">
                Hedef konut fiyatı
              </label>
              <span className="rakam font-bold text-marka-600">{para(fiyat)}</span>
            </div>
            <input
              id="kredi-fiyat"
              type="range"
              min={1500000}
              max={12000000}
              step={250000}
              value={fiyat}
              onChange={(e) => setFiyat(Number(e.target.value))}
              className="mt-2 w-full accent-marka-600 cursor-pointer"
            />
          </div>
        )}

        <div>
          <div className="flex items-center justify-between text-[13px]">
            <label htmlFor="kredi-pesinat" className="font-semibold text-metin">
              Peşinat oranı
            </label>
            <span className="rakam font-semibold text-metin">%{pesinatYuzde}</span>
          </div>
          <input
            id="kredi-pesinat"
            type="range"
            min={10}
            max={70}
            step={5}
            value={pesinatYuzde}
            onChange={(e) => setPesinatYuzde(Number(e.target.value))}
            className="mt-2 w-full accent-marka-600 cursor-pointer"
          />
        </div>

        <div>
          <div className="flex items-center justify-between text-[13px]">
            <label htmlFor="kredi-faiz" className="font-semibold text-metin">
              Aylık faiz (%)
            </label>
            <span className="rakam font-semibold text-metin">%{aylikFaiz.toFixed(2)}</span>
          </div>
          <input
            id="kredi-faiz"
            type="range"
            min={1.5}
            max={4.5}
            step={0.05}
            value={aylikFaiz}
            onChange={(e) => setAylikFaiz(Number(e.target.value))}
            className="mt-2 w-full accent-marka-600 cursor-pointer"
          />
        </div>

        <div className="sm:col-span-2">
          <span className="block text-[13px] font-semibold text-metin mb-2">
            Vade süresi
          </span>
          <div className="grid grid-cols-4 gap-2">
            {[36, 60, 120, 180].map((ay) => (
              <button
                key={ay}
                type="button"
                onClick={() => setVadeAy(ay)}
                className={`rakam h-9 rounded-lg border text-[13px] font-semibold transition-all cursor-pointer ${
                  vadeAy === ay
                    ? "border-marka-600 bg-marka-50 text-marka-600"
                    : "border-cizgi-koyu text-metin hover:border-metin"
                }`}
              >
                {ay} Ay
              </button>
            ))}
          </div>
        </div>
      </div>

      {!kompakt && (
        <Link
          href={`/?islem=satilik&max_fiyat=${fiyat}&krediye_uygun=1#ilan-sonuclari`}
          className="mt-5 flex h-12 w-full items-center justify-center rounded-xl bg-marka-600 px-5 text-[14px] font-bold text-white hover:bg-marka-700 transition-colors"
        >
          {para(fiyat)} bütçeye uygun kredili ilanları gör
        </Link>
      )}
    </div>
  );
}
