"use client";

import { useState } from "react";
import { Minus, Plus, RotateCcw, Sliders, TrendingUp } from "lucide-react";
import { tamTL } from "@/components/grafik/echartsTheme";

/**
 * Yumuşak Zillow buz-mavisi (#F5F8FF -> #FFFFFF) tonlu Komisyon Geliri & Senaryo Simülatörü.
 * Paneldeki beyaz kartlarla tam uyumlu, göz yormayan odak kartı.
 * Gerçekleşen komisyon geliri ile hipotetik senaryo simülasyonunu görsel ve
 * metinsel olarak kesin çizgiyle ayırır.
 */
export function KomisyonSimulatoru({
  gerceklesenGelir,
  kiralamaAdedi,
  satisAdedi,
  ortKiralamaKomisyon,
  ortSatisKomisyon,
  ortVeriKaynakli,
  filtreEtiketi,
}: {
  gerceklesenGelir: number;
  kiralamaAdedi: number;
  satisAdedi: number;
  ortKiralamaKomisyon: number;
  ortSatisKomisyon: number;
  ortVeriKaynakli: boolean;
  filtreEtiketi: string;
}) {
  const [hedef, setHedef] = useState(250_000);
  const [ekKiralama, setEkKiralama] = useState(0);
  const [ekSatis, setEkSatis] = useState(0);

  const senaryoEkGelir =
    ekKiralama * ortKiralamaKomisyon + ekSatis * ortSatisKomisyon;
  const projeksiyonToplam = gerceklesenGelir + senaryoEkGelir;
  const senaryoAktif = ekKiralama > 0 || ekSatis > 0;

  const gercekOran = Math.min(100, Math.round((gerceklesenGelir / Math.max(1, hedef)) * 100));
  const toplamOran = Math.min(100, Math.round((projeksiyonToplam / Math.max(1, hedef)) * 100));
  const senaryoPay = Math.max(0, toplamOran - gercekOran);
  const kalanFark = hedef - projeksiyonToplam;

  const gerekenKiralama =
    kalanFark > 0 && ortKiralamaKomisyon > 0
      ? Math.ceil(kalanFark / ortKiralamaKomisyon)
      : 0;
  const gerekenSatis =
    kalanFark > 0 && ortSatisKomisyon > 0
      ? Math.ceil(kalanFark / ortSatisKomisyon)
      : 0;

  return (
    <section className="min-w-0 flex flex-1 flex-col justify-between overflow-hidden rounded-2xl border border-[#d6e4ff] bg-gradient-to-b from-[#f4f8ff] via-[#f9fbff] to-white p-5 sm:p-6 text-metin shadow-[0_2px_12px_rgba(0,65,217,0.06)]">
      <div className="min-w-0">
        {/* Üst Etiket Satırı */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex size-2 shrink-0 rounded-full bg-basari-600" />
            <span className="text-[11.5px] font-bold uppercase tracking-[0.05em] text-marka-600 break-words">
              Komisyon Geliri · {filtreEtiketi}
            </span>
          </div>
          {senaryoAktif && (
            <button
              type="button"
              onClick={() => {
                setEkKiralama(0);
                setEkSatis(0);
              }}
              className="inline-flex items-center gap-1 rounded-full border border-marka-100 bg-white px-2.5 py-1 text-[11px] font-semibold text-marka-600 hover:bg-marka-50 transition-colors cursor-pointer"
            >
              <RotateCcw className="size-3" />
              Simülasyonu sıfırla
            </button>
          )}
        </div>

        {/* Ana Rakam: Gerçekleşen vs Simülasyon Net Ayrımı */}
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <p className="text-[12px] font-medium text-metin-silik">
              Gerçekleşen komisyon (kayıtlı işlemler)
            </p>
            <p className="rakam mt-1 font-display text-[34px] sm:text-[38px] font-extrabold leading-none tracking-[-0.03em] text-metin">
              {tamTL(gerceklesenGelir)}
            </p>
            <p className="rakam mt-1.5 text-[12.5px] text-metin-ikincil">
              {kiralamaAdedi} kiralama · {satisAdedi} satış tamamlandı
            </p>
          </div>

          {senaryoAktif && (
            <div className="rounded-xl border border-[#bfdbfe] bg-[#eef5ff] px-3.5 py-2.5 text-right">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-marka-600">
                Hipotetik Senaryo Toplamı
              </p>
              <p className="rakam mt-0.5 font-display text-[22px] font-extrabold text-metin">
                {tamTL(projeksiyonToplam)}
              </p>
              <p className="rakam text-[11.5px] font-semibold text-marka-600">
                +{tamTL(senaryoEkGelir)} simüle ek gelir
              </p>
            </div>
          )}
        </div>

        {/* Hedef Çubuğu (Gerçekleşen Yeşil + Senaryo Mavi) */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-[12.5px]">
            <span className="text-metin-ikincil">
              Dönem hedefi:{" "}
              <strong className="rakam text-metin">{tamTL(hedef)}</strong>
            </span>
            <span className="rakam font-bold text-metin">
              %{gercekOran}
              {senaryoAktif && (
                <span className="text-marka-600"> → %{toplamOran}</span>
              )}
            </span>
          </div>

          <div className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full bg-[#e5edf9]">
            <div
              className="bg-basari-600 transition-all duration-300"
              style={{ width: `${gercekOran}%` }}
              title={`Gerçekleşen: ${tamTL(gerceklesenGelir)}`}
            />
            {senaryoPay > 0 && (
              <div
                className="bg-marka-500 transition-all duration-300"
                style={{ width: `${senaryoPay}%` }}
                title={`Simülasyon ek katkısı: ${tamTL(senaryoEkGelir)}`}
              />
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-metin-silik">
            <span className="inline-flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <span className="size-2 rounded-full bg-basari-600" /> Gerçekleşen
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="size-2 rounded-full bg-marka-500" /> Simülasyon
              </span>
            </span>
            <span className="rakam">
              {kalanFark > 0 ? (
                <>
                  Hedefe <strong className="text-metin">{tamTL(kalanFark)}</strong> kaldı
                </>
              ) : (
                <span className="font-semibold text-basari-600">
                  Hedef +{tamTL(Math.abs(kalanFark))} aşıldı
                </span>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Etkileşimli Senaryo Simülatörü Kontrolleri */}
      <div className="mt-5 rounded-xl border border-[#dce7fb] bg-white p-4 space-y-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-metin">
            <Sliders className="size-3.5 text-marka-600" />
            Senaryo Simülatörü
          </span>
          <div className="flex flex-wrap items-center gap-1">
            {[150_000, 250_000, 400_000, 600_000].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setHedef(t)}
                className={`rakam rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  hedef === t
                    ? "bg-marka-600 text-white"
                    : "bg-yuzey-alt text-metin-ikincil hover:bg-marka-50 hover:text-marka-600"
                }`}
              >
                ₺{t / 1000}B
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Ek Kiralama Stepper */}
          <div className="rounded-xl border border-cizgi bg-yuzey-alt/70 px-3 py-2.5">
            <p className="text-[11px] font-medium text-metin-silik">Ek kiralama işlemi</p>
            <div className="mt-1.5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setEkKiralama((v) => Math.max(0, v - 1))}
                aria-label="Ek kiralama azalt"
                className="grid size-7 place-items-center rounded-lg border border-cizgi-koyu bg-white text-metin hover:border-metin cursor-pointer"
              >
                <Minus className="size-3.5" />
              </button>
              <span className="rakam font-display text-[17px] font-bold text-metin">
                +{ekKiralama}
              </span>
              <button
                type="button"
                onClick={() => setEkKiralama((v) => Math.min(15, v + 1))}
                aria-label="Ek kiralama artır"
                className="grid size-7 place-items-center rounded-lg border border-cizgi-koyu bg-white text-metin hover:border-metin cursor-pointer"
              >
                <Plus className="size-3.5" />
              </button>
            </div>
            <p className="rakam mt-1 text-[10.5px] text-metin-silik">
              × {tamTL(ortKiralamaKomisyon)}/işlem
            </p>
          </div>

          {/* Ek Satış Stepper */}
          <div className="rounded-xl border border-cizgi bg-yuzey-alt/70 px-3 py-2.5">
            <p className="text-[11px] font-medium text-metin-silik">Ek satış işlemi</p>
            <div className="mt-1.5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setEkSatis((v) => Math.max(0, v - 1))}
                aria-label="Ek satış azalt"
                className="grid size-7 place-items-center rounded-lg border border-cizgi-koyu bg-white text-metin hover:border-metin cursor-pointer"
              >
                <Minus className="size-3.5" />
              </button>
              <span className="rakam font-display text-[17px] font-bold text-metin">
                +{ekSatis}
              </span>
              <button
                type="button"
                onClick={() => setEkSatis((v) => Math.min(10, v + 1))}
                aria-label="Ek satış artır"
                className="grid size-7 place-items-center rounded-lg border border-cizgi-koyu bg-white text-metin hover:border-metin cursor-pointer"
              >
                <Plus className="size-3.5" />
              </button>
            </div>
            <p className="rakam mt-1 text-[10.5px] text-metin-silik">
              × {tamTL(ortSatisKomisyon)}/işlem
            </p>
          </div>
        </div>

        <p className="flex items-start gap-1.5 text-[11.5px] leading-relaxed text-metin-ikincil">
          <TrendingUp className="mt-0.5 size-3.5 shrink-0 text-basari-600" />
          <span>
            {kalanFark > 0 ? (
              <>
                Hedefe ulaşmak için yaklaşık{" "}
                <strong className="rakam text-metin">{gerekenSatis} satış</strong> veya{" "}
                <strong className="rakam text-metin">{gerekenKiralama} kiralama</strong>{" "}
                gerekiyor.{" "}
              </>
            ) : (
              <>Bu senaryo dönem komisyon hedefini karşılıyor. </>
            )}
            <span className="text-metin-silik">
              {ortVeriKaynakli
                ? "(Birim komisyonlar mevcut gerçekleşen işlemlerin ortalamasıdır.)"
                : "(Seçili filtrede işlem kaydı bulunmadığından ofis genel ortalaması baz alınmıştır.)"}
            </span>
          </span>
        </p>
      </div>
    </section>
  );
}
