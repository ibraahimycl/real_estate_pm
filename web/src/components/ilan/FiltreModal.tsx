"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building,
  Building2,
  Car,
  Check,
  Home,
  KeyRound,
  Landmark,
  ShieldCheck,
  SlidersHorizontal,
  Sofa,
  Store,
  Trees,
  X,
} from "lucide-react";
import { EMLAK_TURU } from "@/lib/etiketler";
import { ODA_ON_TANIMLI } from "@/lib/oda";
import { TURKIYE_ILLERI } from "@/lib/turkiye";
import { ilIlceleri } from "@/lib/turkiyeIlceler";
import type { AramaFiltresi } from "@/modules/arama/schema";
import type { EmlakTuru, IslemTuru } from "@/types/database";

const EMLAK_TURLERI_KART: { deger: EmlakTuru; etiket: string; ikon: React.ComponentType<{ className?: string }> }[] = [
  { deger: "daire", etiket: "Daire", ikon: Building2 },
  { deger: "villa", etiket: "Villa", ikon: Trees },
  { deger: "residence", etiket: "Residence", ikon: Building },
  { deger: "mustakil_ev", etiket: "Müstakil Ev", ikon: Home },
  { deger: "ofis", etiket: "Ofis", ikon: KeyRound },
  { deger: "dukkan", etiket: "Dükkan", ikon: Store },
];

const OZELLIKLER = [
  { anahtar: "asansor" as const, etiket: "Asansör", ikon: Building2 },
  { anahtar: "otopark" as const, etiket: "Otopark", ikon: Car },
  { anahtar: "esyali" as const, etiket: "Eşyalı", ikon: Sofa },
  { anahtar: "site_icinde" as const, etiket: "Site içinde", ikon: ShieldCheck },
  { anahtar: "krediye_uygun" as const, etiket: "Krediye uygun", ikon: Landmark },
];

/**
 * Airbnb birebir ölçülü Filtreler Modalı (568px genişlik, 64px sabit üst başlık,
 * bölümlü işlem seçici, oda kapsülleri, özellik kartları, sabit alt aksiyon çubuğu).
 */
export function FiltreModal({
  acik,
  kapat,
  filtre,
  iller,
  ilceler,
  toplamSonuc,
}: {
  acik: boolean;
  kapat: () => void;
  filtre: AramaFiltresi;
  iller: string[];
  ilceler: string[];
  toplamSonuc: number;
}) {
  const router = useRouter();

  const [islem, setIslem] = useState<IslemTuru | "">(filtre.islem_turu ?? "");
  const [tur, setTur] = useState<EmlakTuru | "">(filtre.emlak_turu ?? "");
  const [il, setIl] = useState(filtre.il ?? "");
  const [ilce, setIlce] = useState(filtre.ilce ?? "");
  const [minFiyat, setMinFiyat] = useState(filtre.min_fiyat?.toString() ?? "");
  const [maxFiyat, setMaxFiyat] = useState(filtre.max_fiyat?.toString() ?? "");
  const [odalar, setOdalar] = useState<string[]>(filtre.oda_sayilari ?? []);
  const [odaN, setOdaN] = useState("");
  const [salonN, setSalonN] = useState("");
  const [minM2, setMinM2] = useState(filtre.min_m2?.toString() ?? "");
  const [maxYas, setMaxYas] = useState(filtre.max_bina_yasi?.toString() ?? "");
  const [ozellikler, setOzellikler] = useState({
    asansor: Boolean(filtre.asansor),
    otopark: Boolean(filtre.otopark),
    esyali: Boolean(filtre.esyali),
    site_icinde: Boolean(filtre.site_icinde),
    krediye_uygun: Boolean(filtre.krediye_uygun),
  });
  const [butceHatasi, setButceHatasi] = useState(false);

  useEffect(() => {
    if (!acik) return;
    function tus(e: KeyboardEvent) {
      if (e.key === "Escape") kapat();
    }
    const oncekiOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", tus);
    return () => {
      document.body.style.overflow = oncekiOverflow;
      document.removeEventListener("keydown", tus);
    };
  }, [acik, kapat]);

  if (!acik) return null;

  function odaToggle(oda: string) {
    setOdalar((prev) =>
      prev.includes(oda) ? prev.filter((x) => x !== oda) : [...prev, oda],
    );
  }

  function temizle() {
    setIslem("");
    setTur("");
    setIl("");
    setIlce("");
    setMinFiyat("");
    setMaxFiyat("");
    setOdalar([]);
    setOdaN("");
    setSalonN("");
    setMinM2("");
    setMaxYas("");
    setOzellikler({
      asansor: false,
      otopark: false,
      esyali: false,
      site_icinde: false,
      krediye_uygun: false,
    });
    setButceHatasi(false);
  }

  function uygula(e: React.FormEvent) {
    e.preventDefault();
    const minVal = minFiyat ? Number(minFiyat) : undefined;
    const maxVal = maxFiyat ? Number(maxFiyat) : undefined;
    if (minVal !== undefined && maxVal !== undefined && minVal > maxVal) {
      setButceHatasi(true);
      return;
    }
    setButceHatasi(false);

    const p = new URLSearchParams();
    if (islem) p.set("islem", islem);
    if (tur) p.set("tur", tur);
    if (il) p.set("il", il);
    if (ilce) p.set("ilce", ilce);
    if (minFiyat) p.set("min_fiyat", minFiyat);
    if (maxFiyat) p.set("max_fiyat", maxFiyat);
    for (const o of odalar) p.append("oda", o);
    if (odaN) p.set("oda_n", odaN);
    if (salonN) p.set("salon_n", salonN);
    if (minM2) p.set("min_m2", minM2);
    if (maxYas) p.set("max_bina_yasi", maxYas);
    if (ozellikler.asansor) p.set("asansor", "1");
    if (ozellikler.otopark) p.set("otopark", "1");
    if (ozellikler.esyali) p.set("esyali", "1");
    if (ozellikler.site_icinde) p.set("site_icinde", "1");
    if (ozellikler.krediye_uygun) p.set("krediye_uygun", "1");
    if (filtre.siralama && filtre.siralama !== "yeni") {
      p.set("sirala", filtre.siralama);
    }

    const q = p.toString();
    kapat();
    router.push(q ? `/?${q}#ilan-sonuclari` : "/#ilan-sonuclari");
  }

  const odaSecenekleri = [...new Set([...ODA_ON_TANIMLI, ...odalar])];
  const ilSecenekleri = Array.from(
    new Set([...TURKIYE_ILLERI, ...iller, ...(il ? [il] : [])]),
  ).sort((a, b) => a.localeCompare(b, "tr"));
  const ilceSecenekleri = il
    ? Array.from(new Set([...ilIlceleri(il), ...(ilce ? [ilce] : [])])).sort((a, b) =>
        a.localeCompare(b, "tr"),
      )
    : ilceler;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="filtre-modal-baslik"
      onClick={(e) => {
        if (e.target === e.currentTarget) kapat();
      }}
    >
      <form
        onSubmit={uygula}
        className="flex max-h-[88dvh] w-full max-w-[568px] flex-col overflow-hidden rounded-3xl bg-white shadow-[0_8px_28px_rgba(0,0,0,0.28)]"
      >
        {/* 64px Sabit Başlık (Airbnb modal header) */}
        <div className="relative flex h-16 shrink-0 items-center justify-center border-b border-cizgi px-6">
          <button
            type="button"
            onClick={kapat}
            aria-label="Kapat"
            className="absolute left-4 grid size-8 place-items-center rounded-full text-metin hover:bg-yuzey-alt transition-colors cursor-pointer"
          >
            <X className="size-4.5 stroke-[2.25]" />
          </button>
          <h2
            id="filtre-modal-baslik"
            className="font-display text-[16px] font-bold text-metin"
          >
            Filtreler
          </h2>
        </div>

        {/* Kaydırılabilir İçerik */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-7">
          {/* 1. İşlem Türü — Airbnb 3-segment radiogroup */}
          <section>
            <h3 className="font-display text-[17px] font-bold text-metin">
              İşlem türü
            </h3>
            <p className="mt-0.5 text-[13px] text-metin-silik">
              Satılık veya kiralık portföyü daraltın.
            </p>
            <div className="mt-3.5 grid grid-cols-3 rounded-xl border border-cizgi-koyu p-1">
              {[
                { deger: "" as const, etiket: "Tümü" },
                { deger: "satilik" as const, etiket: "Satılık" },
                { deger: "kiralik" as const, etiket: "Kiralık" },
              ].map((sec) => {
                const secili = islem === sec.deger;
                return (
                  <button
                    key={sec.etiket}
                    type="button"
                    onClick={() => setIslem(sec.deger)}
                    className={`h-11 rounded-lg text-[14px] font-semibold transition-all cursor-pointer ${
                      secili
                        ? "border-2 border-metin bg-yuzey-alt text-metin"
                        : "text-metin-ikincil hover:bg-yuzey-alt/60"
                    }`}
                  >
                    {sec.etiket}
                  </button>
                );
              })}
            </div>
          </section>

          <hr className="border-cizgi" />

          {/* 2. Konum */}
          <section>
            <h3 className="font-display text-[17px] font-bold text-metin">
              Konum
            </h3>
            <div className="mt-3.5 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="m-il" className="block text-[12px] font-semibold text-metin-silik mb-1">
                  İl
                </label>
                <select
                  id="m-il"
                  value={il}
                  onChange={(e) => {
                    setIl(e.target.value);
                    setIlce("");
                  }}
                  className="min-h-11 w-full rounded-xl border border-[#b0b0b0] bg-white px-3.5 py-2.5 text-[14px] text-metin focus:border-metin focus:outline-none cursor-pointer"
                >
                  <option value="">Tüm Türkiye (81 İl)</option>
                  {ilSecenekleri.map((i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="m-ilce" className="block text-[12px] font-semibold text-metin-silik mb-1">
                  İlçe {il ? `(${ilceSecenekleri.length})` : ""}
                </label>
                <select
                  id="m-ilce"
                  value={ilce}
                  onChange={(e) => setIlce(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-[#b0b0b0] bg-white px-3.5 py-2.5 text-[14px] text-metin focus:border-metin focus:outline-none cursor-pointer"
                >
                  <option value="">Tüm İlçeler</option>
                  {ilceSecenekleri.map((i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <hr className="border-cizgi" />

          {/* 3. Fiyat Aralığı */}
          <section>
            <h3 className="font-display text-[17px] font-bold text-metin">
              Fiyat aralığı (TL)
            </h3>
            <p className="mt-0.5 text-[13px] text-metin-silik">
              {islem === "kiralik"
                ? "Aylık kira bütçenizi belirleyin."
                : "Satış fiyatı veya kira bütçe aralığı girin."}
            </p>
            <div className="mt-3.5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#b0b0b0] px-3.5 py-2 focus-within:border-metin focus-within:ring-1 focus-within:ring-metin">
                <label htmlFor="m-min-fiyat" className="block text-[11px] font-medium text-metin-silik">
                  Minimum (₺)
                </label>
                <input
                  id="m-min-fiyat"
                  type="number"
                  min={0}
                  step="any"
                  value={minFiyat}
                  onChange={(e) => setMinFiyat(e.target.value)}
                  placeholder="0"
                  className="rakam mt-0.5 w-full bg-transparent text-[14px] font-semibold text-metin focus:outline-none"
                />
              </div>
              <div
                className={`rounded-xl border px-3.5 py-2 focus-within:ring-1 ${
                  butceHatasi
                    ? "border-hata-500 bg-hata-100/50 focus-within:border-hata-600 focus-within:ring-hata-500"
                    : "border-[#b0b0b0] focus-within:border-metin focus-within:ring-metin"
                }`}
              >
                <label htmlFor="m-max-fiyat" className="block text-[11px] font-medium text-metin-silik">
                  Maksimum (₺)
                </label>
                <input
                  id="m-max-fiyat"
                  type="number"
                  min={0}
                  step="any"
                  value={maxFiyat}
                  onChange={(e) => setMaxFiyat(e.target.value)}
                  placeholder="Sınır yok"
                  className="rakam mt-0.5 w-full bg-transparent text-[14px] font-semibold text-metin focus:outline-none"
                />
              </div>
            </div>
            {butceHatasi && (
              <p role="alert" className="mt-2 text-[12px] font-medium text-hata-600">
                Maksimum fiyat, minimum fiyattan düşük olamaz.
              </p>
            )}
          </section>

          <hr className="border-cizgi" />

          {/* 4. Emlak Türü — Airbnb seçilebilir kart ızgarası */}
          <section>
            <h3 className="font-display text-[17px] font-bold text-metin">
              Emlak türü
            </h3>
            <div className="mt-3.5 grid grid-cols-3 gap-2.5">
              {EMLAK_TURLERI_KART.map(({ deger, etiket, ikon: Ikon }) => {
                const secili = tur === deger;
                return (
                  <button
                    key={deger}
                    type="button"
                    onClick={() => setTur(secili ? "" : deger)}
                    className={`flex flex-col items-start gap-2.5 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                      secili
                        ? "border-2 border-metin bg-yuzey-alt"
                        : "border-cizgi-koyu hover:border-metin"
                    }`}
                  >
                    <Ikon className="size-5 text-metin stroke-[1.75]" />
                    <span className="text-[13px] font-semibold text-metin">
                      {etiket}
                    </span>
                  </button>
                );
              })}
            </div>
            {tur && !EMLAK_TURLERI_KART.some((x) => x.deger === tur) && (
              <p className="mt-2 text-[12px] text-metin-silik">
                Seçili tür: {EMLAK_TURU[tur]}
              </p>
            )}
          </section>

          <hr className="border-cizgi" />

          {/* 5. Oda Düzeni — Airbnb kapsül butonlar */}
          <section>
            <h3 className="font-display text-[17px] font-bold text-metin">
              Oda sayısı
            </h3>
            <div className="mt-3.5 flex flex-wrap gap-2">
              {odaSecenekleri.map((oda) => {
                const secili = odalar.includes(oda);
                return (
                  <button
                    key={oda}
                    type="button"
                    onClick={() => odaToggle(oda)}
                    className={`rakam h-10 rounded-full border px-4 text-[13px] font-semibold transition-all cursor-pointer ${
                      secili
                        ? "border-metin bg-metin text-white"
                        : "border-cizgi-koyu bg-white text-metin hover:border-metin"
                    }`}
                  >
                    {oda}
                  </button>
                );
              })}
            </div>
            <div className="mt-3.5 flex items-center gap-2 rounded-xl bg-yuzey-alt p-3">
              <span className="text-[12px] font-medium text-metin-silik shrink-0">
                Özel düzen:
              </span>
              <input
                type="number"
                min={1}
                max={99}
                value={odaN}
                onChange={(e) => setOdaN(e.target.value)}
                placeholder="Oda"
                aria-label="Özel oda sayısı"
                className="rakam h-9 w-20 rounded-lg border border-cizgi-koyu bg-white px-2.5 text-[13px] text-metin"
              />
              <span className="text-metin-silik">+</span>
              <input
                type="number"
                min={0}
                max={99}
                value={salonN}
                onChange={(e) => setSalonN(e.target.value)}
                placeholder="Salon"
                aria-label="Özel salon sayısı"
                className="rakam h-9 w-20 rounded-lg border border-cizgi-koyu bg-white px-2.5 text-[13px] text-metin"
              />
            </div>
          </section>

          <hr className="border-cizgi" />

          {/* 6. Alan ve Bina Yaşı */}
          <section>
            <h3 className="font-display text-[17px] font-bold text-metin">
              Alan ve bina yaşı
            </h3>
            <div className="mt-3.5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#b0b0b0] px-3.5 py-2 focus-within:border-metin">
                <label htmlFor="m-min-m2" className="block text-[11px] font-medium text-metin-silik">
                  En az brüt alan (m²)
                </label>
                <input
                  id="m-min-m2"
                  type="number"
                  min={0}
                  value={minM2}
                  onChange={(e) => setMinM2(e.target.value)}
                  placeholder="Örn: 90"
                  className="rakam mt-0.5 w-full bg-transparent text-[14px] font-semibold text-metin focus:outline-none"
                />
              </div>
              <div className="rounded-xl border border-[#b0b0b0] px-3.5 py-2 focus-within:border-metin">
                <label htmlFor="m-max-yas" className="block text-[11px] font-medium text-metin-silik">
                  En çok bina yaşı
                </label>
                <input
                  id="m-max-yas"
                  type="number"
                  min={0}
                  value={maxYas}
                  onChange={(e) => setMaxYas(e.target.value)}
                  placeholder="Örn: 10"
                  className="rakam mt-0.5 w-full bg-transparent text-[14px] font-semibold text-metin focus:outline-none"
                />
              </div>
            </div>
          </section>

          <hr className="border-cizgi" />

          {/* 7. Özellikler — Airbnb kapsül rozetleri */}
          <section>
            <h3 className="font-display text-[17px] font-bold text-metin">
              Olanaklar ve özellikler
            </h3>
            <div className="mt-3.5 flex flex-wrap gap-2.5">
              {OZELLIKLER.map(({ anahtar, etiket, ikon: Ikon }) => {
                const secili = ozellikler[anahtar];
                return (
                  <button
                    key={anahtar}
                    type="button"
                    onClick={() =>
                      setOzellikler((prev) => ({
                        ...prev,
                        [anahtar]: !prev[anahtar],
                      }))
                    }
                    className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-all cursor-pointer ${
                      secili
                        ? "border-2 border-metin bg-yuzey-alt text-metin"
                        : "border-cizgi-koyu bg-white text-metin hover:border-metin"
                    }`}
                  >
                    {secili ? (
                      <Check className="size-4 text-metin stroke-[2.5]" />
                    ) : (
                      <Ikon className="size-4 text-metin-silik stroke-[1.75]" />
                    )}
                    {etiket}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Sabit Alt Aksiyon Çubuğu (Airbnb modal footer) */}
        <div className="flex h-20 shrink-0 items-center justify-between border-t border-cizgi px-6 bg-white">
          <button
            type="button"
            onClick={temizle}
            className="text-[14px] font-semibold text-metin underline underline-offset-4 hover:text-metin-ikincil cursor-pointer"
          >
            Tümünü temizle
          </button>
          <button
            type="submit"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-metin px-6 text-[14px] font-semibold text-white hover:bg-black transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="size-4" />
            <span>Sonuçları göster ({toplamSonuc})</span>
          </button>
        </div>
      </form>
    </div>
  );
}
