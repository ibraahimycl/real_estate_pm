"use client";

import { useState } from "react";
import { Calculator, Coins, Landmark, Scale } from "lucide-react";
import { DegerArtisHesaplayici } from "@/components/finans/DegerArtisHesaplayici";
import { KrediHesaplayici } from "@/components/ilan/KrediHesaplayici";
import { EMLAK_MEVZUAT_ORANLARI } from "@/lib/vergi/vergiTarifeleri";
import { para } from "@/lib/bicim";

type Sekme = "vergi" | "maliyet" | "senaryo";

/**
 * Emlak Finansal Karar Destek Merkezi:
 * 1) Gayrimenkul Değer Artış Kazancı Vergisi (GVK Mükerrer 80-81)
 * 2) Alıcı & Satıcı İşlem Maliyetleri (Tapu Harcı + %4 Emlak Hizmet Bedeli Tavanı + KDV)
 * 3) Satmak mı Kiralamak mı? & Konut Kredisi Karşılaştırması
 */
export function IslemMaliyetAraclari({
  varsayilanFiyat = 6_500_000,
  varsayilanKira = 32_000,
  varsayilanBaslik,
  baslangicSekme = "vergi",
}: {
  varsayilanFiyat?: number;
  varsayilanKira?: number;
  varsayilanBaslik?: string;
  baslangicSekme?: Sekme;
}) {
  const [sekme, setSekme] = useState<Sekme>(baslangicSekme);

  // İşlem maliyetleri durumu
  const [satisFiyati, setSatisFiyati] = useState(varsayilanFiyat);
  const [aliciKomisyonOrani, setAliciKomisyonOrani] = useState(2);
  const [saticiKomisyonOrani, setSaticiKomisyonOrani] = useState(2);

  // Sat vs. Kirala durumu
  const [aylikKira, setAylikKira] = useState(varsayilanKira);
  const [yillikKiraArtis, setYillikKiraArtis] = useState(32);

  const toplamKomisyonYuzde = aliciKomisyonOrani + saticiKomisyonOrani;
  const tavanAsildi = toplamKomisyonYuzde > EMLAK_MEVZUAT_ORANLARI.satisKomisyonYasalTavan * 100;

  const aliciTapuHarci = Math.round(satisFiyati * EMLAK_MEVZUAT_ORANLARI.tapuHarciAliciOrani);
  const saticiTapuHarci = Math.round(satisFiyati * EMLAK_MEVZUAT_ORANLARI.tapuHarciSaticiOrani);
  const aliciKomisyonMatrah = Math.round((satisFiyati * aliciKomisyonOrani) / 100);
  const aliciKomisyonKdv = Math.round(
    aliciKomisyonMatrah * EMLAK_MEVZUAT_ORANLARI.hizmetBedeliKdvOrani,
  );
  const saticiKomisyonMatrah = Math.round((satisFiyati * saticiKomisyonOrani) / 100);
  const saticiKomisyonKdv = Math.round(
    saticiKomisyonMatrah * EMLAK_MEVZUAT_ORANLARI.hizmetBedeliKdvOrani,
  );

  const aliciToplam =
    satisFiyati +
    aliciTapuHarci +
    EMLAK_MEVZUAT_ORANLARI.tapuDonerSermayeTahmini +
    aliciKomisyonMatrah +
    aliciKomisyonKdv;
  const saticiNetEleGecen =
    satisFiyati - saticiTapuHarci - saticiKomisyonMatrah - saticiKomisyonKdv;

  // 5 yıllık kümülatif kira geliri projeksiyonu (varsayımsal)
  let besYillikKira = 0;
  let yilKirasi = aylikKira * 12;
  for (let y = 0; y < 5; y++) {
    besYillikKira += yilKirasi;
    yilKirasi = Math.round(yilKirasi * (1 + yillikKiraArtis / 100));
  }
  const brutGetiri = satisFiyati > 0 ? ((aylikKira * 12) / satisFiyati) * 100 : 0;
  const amortisman = aylikKira > 0 ? satisFiyati / (aylikKira * 12) : 0;

  return (
    <div className="space-y-6">
      {/* Sekme Şeridi */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-cizgi-koyu bg-white p-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        {[
          {
            id: "vergi" as const,
            etiket: "Değer Artış Kazancı Vergisi",
            ikon: Scale,
          },
          {
            id: "maliyet" as const,
            etiket: "Tapu Harcı & Komisyon Maliyetleri",
            ikon: Coins,
          },
          {
            id: "senaryo" as const,
            etiket: "Kira Getirisi, Sat/Kirala & Kredi",
            ikon: Landmark,
          },
        ].map(({ id, etiket, ikon: Ikon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setSekme(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13.5px] font-semibold transition-all cursor-pointer ${
              sekme === id
                ? "bg-marka-600 text-white shadow-xs"
                : "text-metin-ikincil hover:bg-yuzey-alt hover:text-metin"
            }`}
          >
            <Ikon className="size-4" />
            <span>{etiket}</span>
          </button>
        ))}
      </div>

      {sekme === "vergi" && (
        <DegerArtisHesaplayici
          varsayilanSatisBedeli={varsayilanFiyat}
          varsayilanBaslik={varsayilanBaslik}
        />
      )}

      {sekme === "maliyet" && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-cizgi-koyu bg-white p-5">
            <h2 className="font-display text-[20px] font-extrabold text-metin">
              Alıcı &amp; Satıcı Toplam İşlem Maliyeti Dökümü
            </h2>
            <p className="mt-1 text-[13.5px] text-metin-silik">
              Harçlar Kanunu (%2 alıcı + %2 satıcı tapu harcı) ve Taşınmaz Ticareti Hakkında Yönetmelik (en fazla %4 + %20 KDV aracılık hizmet bedeli) esaslarına göre hesaplanır.
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="m-fiyat" className="block text-[12px] font-semibold text-metin-silik mb-1">
                  Tapu Satış Bedeli (₺)
                </label>
                <input
                  id="m-fiyat"
                  type="number"
                  min={100_000}
                  step={50_000}
                  value={satisFiyati}
                  onChange={(e) => setSatisFiyati(Math.max(0, Number(e.target.value)))}
                  className="rakam min-h-11 w-full rounded-xl border border-cizgi-koyu px-3.5 py-2 text-[14px] font-bold text-metin"
                />
              </div>
              <div>
                <label htmlFor="m-ak" className="block text-[12px] font-semibold text-metin-silik mb-1">
                  Alıcı Hizmet Bedeli (% · KDV hariç)
                </label>
                <input
                  id="m-ak"
                  type="number"
                  min={0}
                  max={4}
                  step={0.5}
                  value={aliciKomisyonOrani}
                  onChange={(e) => setAliciKomisyonOrani(Math.max(0, Number(e.target.value)))}
                  className="rakam min-h-11 w-full rounded-xl border border-cizgi-koyu px-3.5 py-2 text-[14px] font-bold text-metin"
                />
              </div>
              <div>
                <label htmlFor="m-sk" className="block text-[12px] font-semibold text-metin-silik mb-1">
                  Satıcı Hizmet Bedeli (% · KDV hariç)
                </label>
                <input
                  id="m-sk"
                  type="number"
                  min={0}
                  max={4}
                  step={0.5}
                  value={saticiKomisyonOrani}
                  onChange={(e) => setSaticiKomisyonOrani(Math.max(0, Number(e.target.value)))}
                  className="rakam min-h-11 w-full rounded-xl border border-cizgi-koyu px-3.5 py-2 text-[14px] font-bold text-metin"
                />
              </div>
            </div>

            {tavanAsildi && (
              <p className="mt-3 rounded-xl border border-[#fecdd3] bg-[#fff1f2] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#be123c]">
                Uyarı: Toplam komisyon oranı (%{toplamKomisyonYuzde}) Taşınmaz Ticareti Hakkında Yönetmelik m.20 yasal tavanı olan KDV hariç %4 sınırını aşmaktadır.
              </p>
            )}
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {/* Alıcı Maliyet Kartı */}
            <div className="rounded-2xl border border-[#d6e4ff] bg-gradient-to-b from-[#f4f8ff] to-white p-5">
              <p className="text-[12px] font-bold uppercase tracking-[0.04em] text-marka-600">
                Alıcı Tarafı Toplam Maliyet
              </p>
              <p className="rakam mt-1 font-display text-[26px] font-extrabold text-metin">
                {para(aliciToplam)}
              </p>
              <dl className="mt-4 divide-y divide-cizgi rounded-xl border border-cizgi bg-white px-4 text-[13px]">
                <div className="flex justify-between py-2.5">
                  <dt className="text-metin-ikincil">Taşınmaz bedeli</dt>
                  <dd className="rakam font-semibold">{para(satisFiyati)}</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-metin-ikincil">Alıcı tapu harcı (%2)</dt>
                  <dd className="rakam font-semibold">{para(aliciTapuHarci)}</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-metin-ikincil">Tapu döner sermaye (tahmini)</dt>
                  <dd className="rakam font-semibold">
                    {para(EMLAK_MEVZUAT_ORANLARI.tapuDonerSermayeTahmini)}
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-metin-ikincil">
                    Hizmet bedeli (%{aliciKomisyonOrani}) + %20 KDV
                  </dt>
                  <dd className="rakam font-semibold">
                    {para(aliciKomisyonMatrah + aliciKomisyonKdv)}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Satıcı Net Gelir Kartı */}
            <div className="rounded-2xl border border-[#bbf7d0] bg-gradient-to-b from-[#f0fdf4] to-white p-5">
              <p className="text-[12px] font-bold uppercase tracking-[0.04em] text-[#166534]">
                Satıcı Net Ele Geçen (Vergi Öncesi)
              </p>
              <p className="rakam mt-1 font-display text-[26px] font-extrabold text-[#15803d]">
                {para(saticiNetEleGecen)}
              </p>
              <dl className="mt-4 divide-y divide-cizgi rounded-xl border border-cizgi bg-white px-4 text-[13px]">
                <div className="flex justify-between py-2.5">
                  <dt className="text-metin-ikincil">Brüt satış bedeli</dt>
                  <dd className="rakam font-semibold">{para(satisFiyati)}</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-metin-ikincil">Satıcı tapu harcı (%2)</dt>
                  <dd className="rakam font-semibold text-vurgu-600">
                    −{para(saticiTapuHarci)}
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-metin-ikincil">
                    Hizmet bedeli (%{saticiKomisyonOrani}) + %20 KDV
                  </dt>
                  <dd className="rakam font-semibold text-vurgu-600">
                    −{para(saticiKomisyonMatrah + saticiKomisyonKdv)}
                  </dd>
                </div>
                <div className="flex justify-between py-2.5 text-[12px] text-metin-silik">
                  <dt>Not: 5 yıl altı satışlarda gelir vergisi ayrıca hesaplanır.</dt>
                  <dd>
                    <button
                      type="button"
                      onClick={() => setSekme("vergi")}
                      className="font-semibold text-marka-600 hover:underline cursor-pointer"
                    >
                      Vergi sekmesi →
                    </button>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}

      {sekme === "senaryo" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-cizgi-koyu bg-white p-5">
            <div className="flex items-center gap-2 mb-3">
              <Calculator className="size-5 text-marka-600" />
              <h2 className="font-display text-[19px] font-extrabold text-metin">
                Satmak mı Kiralamak mı? (5 Yıllık Varsayımsal Projeksiyon)
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="s-fiyat" className="block text-[12px] font-semibold text-metin-silik mb-1">
                  Güncel Satış Değeri (₺)
                </label>
                <input
                  id="s-fiyat"
                  type="number"
                  step={50_000}
                  value={satisFiyati}
                  onChange={(e) => setSatisFiyati(Math.max(0, Number(e.target.value)))}
                  className="rakam min-h-11 w-full rounded-xl border border-cizgi-koyu px-3.5 py-2 text-[14px] font-bold"
                />
              </div>
              <div>
                <label htmlFor="s-kira" className="block text-[12px] font-semibold text-metin-silik mb-1">
                  Aylık Kira Potansiyeli (₺)
                </label>
                <input
                  id="s-kira"
                  type="number"
                  step={1_000}
                  value={aylikKira}
                  onChange={(e) => setAylikKira(Math.max(0, Number(e.target.value)))}
                  className="rakam min-h-11 w-full rounded-xl border border-cizgi-koyu px-3.5 py-2 text-[14px] font-bold"
                />
              </div>
              <div>
                <label htmlFor="s-artis" className="block text-[12px] font-semibold text-metin-silik mb-1">
                  Varsayılan Yıllık Kira Artışı (%)
                </label>
                <input
                  id="s-artis"
                  type="number"
                  min={0}
                  max={100}
                  value={yillikKiraArtis}
                  onChange={(e) => setYillikKiraArtis(Math.max(0, Number(e.target.value)))}
                  className="rakam min-h-11 w-full rounded-xl border border-cizgi-koyu px-3.5 py-2 text-[14px] font-bold"
                />
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-cizgi bg-yuzey-alt p-4">
                <p className="text-[12px] text-metin-silik">Yıllık Brüt Kira Getirisi</p>
                <p className="rakam mt-1 font-display text-[22px] font-extrabold text-basari-600">
                  %{brutGetiri.toFixed(1).replace(".", ",")}
                </p>
              </div>
              <div className="rounded-xl border border-cizgi bg-yuzey-alt p-4">
                <p className="text-[12px] text-metin-silik">Amortisman Süresi</p>
                <p className="rakam mt-1 font-display text-[22px] font-extrabold text-metin">
                  {amortisman.toFixed(1).replace(".", ",")} yıl
                </p>
              </div>
              <div className="rounded-xl border border-[#cfe0ff] bg-[#eef5ff] p-4">
                <p className="text-[12px] font-semibold text-marka-600">
                  5 Yıllık Toplam Brüt Kira (Varsayımsal)
                </p>
                <p className="rakam mt-1 font-display text-[22px] font-extrabold text-marka-700">
                  {para(besYillikKira)}
                </p>
              </div>
            </div>
            <p className="mt-3 text-[11.5px] text-metin-silik">
              Varsayımsal senaryo aracıdır; kira gelir vergisi, bakım giderleri ve gelecek enflasyon oranları garanti edilmez.
            </p>
          </div>

          <KrediHesaplayici varsayilanFiyat={satisFiyati} />
        </div>
      )}
    </div>
  );
}
