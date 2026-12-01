"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Info,
  Printer,
  Scale,
} from "lucide-react";
import {
  degerArtisKazanciHesapla,
  type IktisapSekli,
} from "@/lib/vergi/degerArtis";
import { para, tarih } from "@/lib/bicim";

const IKTISAP_SEKILLERI: { deger: IktisapSekli; etiket: string }[] = [
  { deger: "satin_alma", etiket: "Satın Alma (Bedel Karşılığı)" },
  { deger: "miras", etiket: "Miras (İvazsız — Vergi Dışı)" },
  { deger: "bagis", etiket: "Bağış / Hibe (İvazsız — Vergi Dışı)" },
  { deger: "kat_karsiligi", etiket: "Kat Karşılığı İnşaat" },
  { deger: "diger", etiket: "Diğer Bedelli İktisap" },
];

export function DegerArtisHesaplayici({
  varsayilanSatisBedeli = 6_500_000,
  varsayilanBaslik,
}: {
  varsayilanSatisBedeli?: number;
  varsayilanBaslik?: string;
}) {
  const [iktisapTarihi, setIktisapTarihi] = useState("2023-03-15");
  const [satisTarihi, setSatisTarihi] = useState("2025-11-20");
  const [iktisapSekli, setIktisapSekli] = useState<IktisapSekli>("satin_alma");
  const [iktisapBedeli, setIktisapBedeli] = useState(
    Math.round(varsayilanSatisBedeli * 0.42),
  );
  const [satisBedeli, setSatisBedeli] = useState(varsayilanSatisBedeli);
  const [giderler, setGiderler] = useState(Math.round(varsayilanSatisBedeli * 0.04));
  const [payYuzde, setPayYuzde] = useState(100);
  const [digerGelir, setDigerGelir] = useState(0);
  const [kullanilmisIstisna, setKullanilmisIstisna] = useState(0);
  const [manuelAlisEndeks, setManuelAlisEndeks] = useState("");
  const [manuelSatisEndeks, setManuelSatisEndeks] = useState("");

  const sonuc = useMemo(
    () =>
      degerArtisKazanciHesapla({
        iktisapTarihi,
        satisTarihi,
        iktisapSekli,
        iktisapBedeli,
        satisBedeli,
        indirilebilirGiderler: giderler,
        mulkiyetPayiYuzde: payYuzde,
        digerVergiyeTabiGelir: digerGelir,
        kullanilmisIstisna,
        manuelAlisEndeksi: manuelAlisEndeks ? Number(manuelAlisEndeks) : null,
        manuelSatisEndeksi: manuelSatisEndeks ? Number(manuelSatisEndeks) : null,
      }),
    [
      iktisapTarihi,
      satisTarihi,
      iktisapSekli,
      iktisapBedeli,
      satisBedeli,
      giderler,
      payYuzde,
      digerGelir,
      kullanilmisIstisna,
      manuelAlisEndeks,
      manuelSatisEndeks,
    ],
  );

  // Senaryo karşılaştırması: %10 yüksek fiyat ve 5 yıl dolunca satış
  const yuksekFiyatSenaryo = useMemo(
    () =>
      degerArtisKazanciHesapla({
        iktisapTarihi,
        satisTarihi,
        iktisapSekli,
        iktisapBedeli,
        satisBedeli: Math.round(satisBedeli * 1.1),
        indirilebilirGiderler: giderler,
        mulkiyetPayiYuzde: payYuzde,
        digerVergiyeTabiGelir: digerGelir,
        kullanilmisIstisna,
        manuelAlisEndeksi: manuelAlisEndeks ? Number(manuelAlisEndeks) : null,
        manuelSatisEndeksi: manuelSatisEndeks ? Number(manuelSatisEndeks) : null,
      }),
    [
      iktisapTarihi,
      satisTarihi,
      iktisapSekli,
      iktisapBedeli,
      satisBedeli,
      giderler,
      payYuzde,
      digerGelir,
      kullanilmisIstisna,
      manuelAlisEndeks,
      manuelSatisEndeks,
    ],
  );

  const durumStil = {
    vergi_cikar: "border-[#fed7aa] bg-[#fff7ed] text-[#9a3412]",
    ivazsiz_muaf: "border-[#bbf7d0] bg-[#f0fdf4] text-[#166534]",
    bes_yil_muaf: "border-[#bbf7d0] bg-[#f0fdf4] text-[#166534]",
    istisna_alti: "border-[#bbf7d0] bg-[#f0fdf4] text-[#166534]",
    zarar_veya_sifir: "border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]",
    eksik_veri: "border-[#fde68a] bg-[#fffbeb] text-[#92400e]",
    hatali_girdi: "border-[#fecdd3] bg-[#fff1f2] text-[#be123c]",
  }[sonuc.durum];

  const iktisapYili = iktisapTarihi.slice(0, 4);
  const besYilYili = sonuc.besYilTamamlanmaTarihi.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Üst Bilgi & Yazdır Butonu */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-marka-100 bg-marka-50 px-3 py-1 text-[11.5px] font-bold text-marka-600">
              <Scale className="size-3.5" />
              GVK Mükerrer Madde 80 &amp; 81
            </span>
            {sonuc.tebligAdi && (
              <span className="rounded-full bg-yuzey-alt px-3 py-1 text-[11.5px] font-semibold text-metin-ikincil">
                {sonuc.tebligAdi}
              </span>
            )}
          </div>
          <h2 className="mt-2 font-display text-[22px] font-extrabold tracking-[-0.02em] text-metin">
            Gayrimenkul Değer Artış Kazancı Vergisi Hesaplayıcısı
          </h2>
          {varsayilanBaslik && (
            <p className="mt-0.5 text-[13.5px] text-marka-600 font-medium">
              Seçili portföy: {varsayilanBaslik}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 yazdirma-gizle">
          <a
            href="https://intvrg.gib.gov.tr/hazirbeyan/artisHesapla.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-cizgi-koyu bg-white px-3.5 text-[12.5px] font-semibold text-metin hover:border-metin"
          >
            <span>GİB Resmi Hesaplayıcı</span>
            <ExternalLink className="size-3.5 text-metin-silik" />
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-marka-600 px-3.5 text-[12.5px] font-semibold text-white hover:bg-marka-700 cursor-pointer"
          >
            <Printer className="size-3.5" />
            <span>Özeti Yazdır / PDF</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-12 items-start">
        {/* SOL: GİRDİ FORMU */}
        <div className="space-y-4 rounded-2xl border border-cizgi-koyu bg-white p-5 xl:col-span-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <h3 className="font-display text-[15px] font-bold text-metin">
            Taşınmaz &amp; İşlem Bilgileri
          </h3>

          <div>
            <label htmlFor="da-sekil" className="block text-[12px] font-semibold text-metin-silik mb-1">
              İktisap (Edinim) Şekli
            </label>
            <select
              id="da-sekil"
              value={iktisapSekli}
              onChange={(e) => setIktisapSekli(e.target.value as IktisapSekli)}
              className="min-h-11 w-full rounded-xl border border-cizgi-koyu bg-white px-3.5 py-2.5 text-[13.5px] font-medium text-metin cursor-pointer"
            >
              {IKTISAP_SEKILLERI.map((s) => (
                <option key={s.deger} value={s.deger}>
                  {s.etiket}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="da-alis-tarih" className="block text-[12px] font-semibold text-metin-silik mb-1">
                İktisap Tarihi
              </label>
              <input
                id="da-alis-tarih"
                type="date"
                value={iktisapTarihi}
                onChange={(e) => setIktisapTarihi(e.target.value)}
                className="rakam min-h-11 w-full rounded-xl border border-cizgi-koyu bg-white px-3 py-2 text-[13.5px] font-semibold text-metin"
              />
            </div>
            <div>
              <label htmlFor="da-satis-tarih" className="block text-[12px] font-semibold text-metin-silik mb-1">
                Satış / Planlanan Tarih
              </label>
              <input
                id="da-satis-tarih"
                type="date"
                value={satisTarihi}
                onChange={(e) => setSatisTarihi(e.target.value)}
                className="rakam min-h-11 w-full rounded-xl border border-cizgi-koyu bg-white px-3 py-2 text-[13.5px] font-semibold text-metin"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="da-alis-bedel" className="block text-[12px] font-semibold text-metin-silik mb-1">
                İktisap (Alış) Bedeli (₺)
              </label>
              <input
                id="da-alis-bedel"
                type="number"
                min={0}
                step={50_000}
                value={iktisapBedeli}
                onChange={(e) => setIktisapBedeli(Math.max(0, Number(e.target.value)))}
                className="rakam min-h-11 w-full rounded-xl border border-cizgi-koyu bg-white px-3 py-2 text-[14px] font-semibold text-metin"
              />
            </div>
            <div>
              <label htmlFor="da-satis-bedel" className="block text-[12px] font-semibold text-metin-silik mb-1">
                Satış Bedeli (₺)
              </label>
              <input
                id="da-satis-bedel"
                type="number"
                min={0}
                step={50_000}
                value={satisBedeli}
                onChange={(e) => setSatisBedeli(Math.max(0, Number(e.target.value)))}
                className="rakam min-h-11 w-full rounded-xl border border-cizgi-koyu bg-white px-3 py-2 text-[14px] font-semibold text-metin"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="da-gider" className="block text-[12px] font-semibold text-metin-silik mb-1">
                İndirilebilir Giderler (₺)
              </label>
              <input
                id="da-gider"
                type="number"
                min={0}
                step={5_000}
                value={giderler}
                onChange={(e) => setGiderler(Math.max(0, Number(e.target.value)))}
                className="rakam min-h-11 w-full rounded-xl border border-cizgi-koyu bg-white px-3 py-2 text-[13.5px] font-semibold text-metin"
              />
              <p className="mt-1 text-[11px] text-metin-silik">
                Belgeli tapu harcı, emlak komisyonu vb.
              </p>
            </div>
            <div>
              <label htmlFor="da-pay" className="block text-[12px] font-semibold text-metin-silik mb-1">
                Mülkiyet Payı (%)
              </label>
              <input
                id="da-pay"
                type="number"
                min={1}
                max={100}
                value={payYuzde}
                onChange={(e) =>
                  setPayYuzde(Math.max(1, Math.min(100, Number(e.target.value) || 100)))
                }
                className="rakam min-h-11 w-full rounded-xl border border-cizgi-koyu bg-white px-3 py-2 text-[13.5px] font-semibold text-metin"
              />
            </div>
          </div>

          {/* İleri Seçenekler (Diğer gelir, istisna, manuel Yİ-ÜFE) */}
          <details
            open={sonuc.durum === "eksik_veri"}
            className="rounded-xl border border-cizgi bg-yuzey-alt/70 p-3.5"
          >
            <summary className="cursor-pointer text-[12.5px] font-bold text-metin">
              Gelişmiş Parametreler &amp; Manuel Yİ-ÜFE Girişi
            </summary>
            <div className="mt-3 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="da-diger" className="block text-[11.5px] font-medium text-metin-silik mb-1">
                    Yıl İçi Diğer Gelir Matrahı (₺)
                  </label>
                  <input
                    id="da-diger"
                    type="number"
                    min={0}
                    step={10_000}
                    value={digerGelir}
                    onChange={(e) => setDigerGelir(Math.max(0, Number(e.target.value)))}
                    className="rakam h-9 w-full rounded-lg border border-cizgi-koyu bg-white px-2.5 text-[13px]"
                  />
                </div>
                <div>
                  <label htmlFor="da-istisna-kull" className="block text-[11.5px] font-medium text-metin-silik mb-1">
                    Kullanılmış İstisna (₺)
                  </label>
                  <input
                    id="da-istisna-kull"
                    type="number"
                    min={0}
                    step={5_000}
                    value={kullanilmisIstisna}
                    onChange={(e) =>
                      setKullanilmisIstisna(Math.max(0, Number(e.target.value)))
                    }
                    className="rakam h-9 w-full rounded-lg border border-cizgi-koyu bg-white px-2.5 text-[13px]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="da-m-alis" className="block text-[11.5px] font-medium text-metin-silik mb-1">
                    Alış Yİ-ÜFE ({sonuc.alisEndeksAyi})
                  </label>
                  <input
                    id="da-m-alis"
                    type="number"
                    step="0.01"
                    placeholder={sonuc.alisEndeksi?.toFixed(2) ?? "Manuel girin"}
                    value={manuelAlisEndeks}
                    onChange={(e) => setManuelAlisEndeks(e.target.value)}
                    className="rakam h-9 w-full rounded-lg border border-cizgi-koyu bg-white px-2.5 text-[13px]"
                  />
                </div>
                <div>
                  <label htmlFor="da-m-satis" className="block text-[11.5px] font-medium text-metin-silik mb-1">
                    Satış Yİ-ÜFE ({sonuc.satisEndeksAyi})
                  </label>
                  <input
                    id="da-m-satis"
                    type="number"
                    step="0.01"
                    placeholder={sonuc.satisEndeksi?.toFixed(2) ?? "Manuel girin"}
                    value={manuelSatisEndeks}
                    onChange={(e) => setManuelSatisEndeks(e.target.value)}
                    className="rakam h-9 w-full rounded-lg border border-cizgi-koyu bg-white px-2.5 text-[13px]"
                  />
                </div>
              </div>
              <p className="text-[11px] text-metin-silik">
                2026 ve sonrası aylar için TÜİK Yİ-ÜFE verisi henüz yayımlanmadığından tahmini senaryo adına manuel endeks değeri girebilirsiniz.
              </p>
            </div>
          </details>
        </div>

        {/* SAĞ: 5 YILLIK SÜRE ÇUBUĞU + DETAYLI VERGİ ANALİZİ */}
        <div className="space-y-4 xl:col-span-7">
          {/* 5 Yıllık Elde Tutma Çizelgesi */}
          <div className="rounded-2xl border border-cizgi-koyu bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.04em] text-metin-silik">
                <CalendarClock className="size-4 text-marka-600" />
                5 Yıllık Elde Tutma Süresi Analizi
              </span>
              <span className="rakam rounded-full bg-marka-50 px-2.5 py-0.5 text-[12px] font-bold text-marka-600">
                %{sonuc.besYilIlerlemeYuzde} tamamlandı
              </span>
            </div>

            <div className="mt-3.5">
              <div className="h-3 w-full overflow-hidden rounded-full bg-yuzey-alt">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    sonuc.besYilDolduMu ? "bg-basari-600" : "bg-marka-600"
                  }`}
                  style={{ width: `${sonuc.besYilIlerlemeYuzde}%` }}
                />
              </div>
              <div className="rakam mt-2 flex items-center justify-between text-[12px] text-metin-silik">
                <span>İktisap: {iktisapYili} ({tarih(iktisapTarihi)})</span>
                <span className="font-semibold text-metin">
                  {sonuc.besYilDolduMu
                    ? "5 yıllık süre tamamlandı"
                    : `Muafiyete ${sonuc.kalanGun} gün kaldı`}
                </span>
                <span>
                  5. Yıl: {besYilYili} ({sonuc.besYilTamamlanmaTarihi ? tarih(sonuc.besYilTamamlanmaTarihi) : "—"})
                </span>
              </div>
            </div>

            {/* Yasal Sonuç Durum Kartı */}
            <div className={`mt-4 rounded-xl border p-4 ${durumStil}`}>
              <div className="flex items-start gap-2.5">
                {sonuc.durum === "vergi_cikar" || sonuc.durum === "eksik_veri" ? (
                  <AlertTriangle className="mt-0.5 size-5 shrink-0" />
                ) : (
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
                )}
                <div>
                  <p className="font-display text-[15.5px] font-bold">
                    {sonuc.baslik}
                  </p>
                  <p className="mt-1 text-[13px] leading-relaxed opacity-90">
                    {sonuc.aciklama}
                  </p>
                </div>
              </div>
            </div>

            {sonuc.uyarilar.length > 0 && (
              <ul className="mt-3 space-y-1.5 rounded-xl bg-yuzey-alt p-3 text-[12px] text-metin-ikincil">
                {sonuc.uyarilar.map((u) => (
                  <li key={u} className="flex items-start gap-2">
                    <Info className="mt-0.5 size-3.5 shrink-0 text-marka-600" />
                    <span>{u}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Parasal Döküm */}
          <div className="rounded-2xl border border-[#d6e4ff] bg-gradient-to-b from-[#f4f8ff] to-white p-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-cizgi bg-white p-3.5">
                <p className="text-[11.5px] text-metin-silik">Tahmini Gelir Vergisi</p>
                <p className="rakam mt-1 font-display text-[22px] font-extrabold text-vurgu-600">
                  {para(sonuc.tahminiGelirVergisi)}
                </p>
                <p className="rakam text-[11px] text-metin-silik">
                  Efektif oran: %{sonuc.efektifVergiOrani.toFixed(1).replace(".", ",")}
                </p>
              </div>
              <div className="rounded-xl border border-cizgi bg-white p-3.5">
                <p className="text-[11.5px] text-metin-silik">Vergiye Tabi Matrah</p>
                <p className="rakam mt-1 font-display text-[22px] font-extrabold text-metin">
                  {para(sonuc.vergiMatrahi)}
                </p>
                <p className="rakam text-[11px] text-metin-silik">
                  İstisna: {para(sonuc.uygulananIstisna)}
                </p>
              </div>
              <div className="rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-3.5">
                <p className="text-[11.5px] font-semibold text-[#166534]">
                  Tahmini Net Satış Geliri
                </p>
                <p className="rakam mt-1 font-display text-[22px] font-extrabold text-[#15803d]">
                  {para(sonuc.tahminiNetSatisGeliri)}
                </p>
                <p className="text-[11px] text-[#166534]/80">
                  Gider + vergi sonrası
                </p>
              </div>
            </div>

            <dl className="mt-4 divide-y divide-cizgi rounded-xl border border-cizgi bg-white px-4 text-[13px]">
              <div className="flex justify-between py-2.5">
                <dt className="text-metin-ikincil">
                  Paylı satış bedeli (%{payYuzde})
                </dt>
                <dd className="rakam font-semibold text-metin">{para(sonuc.payliSatisBedeli)}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-metin-ikincil">
                  Endekslenmiş iktisap maliyeti{" "}
                  {sonuc.endeksArtisOrani != null && (
                    <span className="text-[11.5px] text-metin-silik">
                      (Yİ-ÜFE %{Math.round(sonuc.endeksArtisOrani * 100)} ·{" "}
                      {sonuc.endekslemeUygulandi ? "uygulandı" : "%10 altı, uygulanmadı"})
                    </span>
                  )}
                </dt>
                <dd className="rakam font-semibold text-metin">
                  −{para(sonuc.endekslenmisMaliyet)}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-metin-ikincil">İndirilebilir belgeli giderler</dt>
                <dd className="rakam font-semibold text-metin">
                  −{para(sonuc.indirilebilirGider)}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="font-semibold text-metin">Safi değer artış kazancı</dt>
                <dd className="rakam font-bold text-metin">{para(sonuc.safiDegerArtisi)}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-metin-ikincil">
                  {sonuc.vergiYili} yılı istisna düşümü
                </dt>
                <dd className="rakam font-semibold text-basari-600">
                  −{para(sonuc.uygulananIstisna)}
                </dd>
              </div>
            </dl>

            {/* Dilim Kırılımı */}
            {sonuc.dilimKirilimi.length > 0 && (
              <div className="mt-4 rounded-xl border border-cizgi bg-white p-4">
                <p className="text-[12px] font-bold uppercase tracking-[0.04em] text-metin-silik mb-2">
                  {sonuc.vergiYili} Artan Oranlı Gelir Vergisi Dilim Kırılımı
                </p>
                <div className="space-y-1.5 text-[12.5px]">
                  {sonuc.dilimKirilimi.map((d, i) => (
                    <div key={i} className="flex items-center justify-between rakam">
                      <span className="font-semibold text-metin">
                        %{Math.round(d.oran * 100)} dilimi ({para(d.dilimMatrahi)})
                      </span>
                      <span className="font-bold text-vurgu-600">
                        {para(d.dilimVergisi)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Alternatif Senaryo Karşılaştırması */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-cizgi bg-white p-3.5">
                <p className="text-[11.5px] font-bold uppercase tracking-[0.04em] text-metin-silik">
                  Senaryo A · %10 Yüksek Satış ({para(Math.round(satisBedeli * 1.1))})
                </p>
                <p className="rakam mt-1 text-[13.5px] font-bold text-metin">
                  Vergi: {para(yuksekFiyatSenaryo.tahminiGelirVergisi)} · Net:{" "}
                  <span className="text-marka-600">
                    {para(yuksekFiyatSenaryo.tahminiNetSatisGeliri)}
                  </span>
                </p>
              </div>
              <div className="rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-3.5">
                <p className="text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#166534]">
                  Senaryo B · 5. Yılda Satış ({sonuc.besYilTamamlanmaTarihi ? tarih(sonuc.besYilTamamlanmaTarihi) : "—"})
                </p>
                <p className="rakam mt-1 text-[13.5px] font-bold text-[#15803d]">
                  Vergi: ₺0 · Vergi Avantajı: +{para(sonuc.tahminiGelirVergisi)}
                </p>
              </div>
            </div>

            <p className="mt-4 text-[11.5px] leading-relaxed text-metin-silik">
              <strong>Yasal Uyarı:</strong> Bu hesaplayıcı 193 sayılı GVK Mükerrer 80–81 esaslarına göre ön bilgilendirme üretir; kesin vergi tahakkuku veya mali müşavirlik hizmeti yerine geçmez. Kesin beyan için GİB Hazır Beyan Sistemi ve mali müşavirinize başvurunuz.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
