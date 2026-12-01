"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { EChartsCoreOption } from "echarts/core";
import {
  ArrowRight,
  Bell,
  Flame,
  PlusCircle,
  Search,
  Users,
} from "lucide-react";
import { EChart, type EChartClickEvent } from "@/components/grafik/EChart";
import {
  ANALITIK_RENKLER,
  TEMEL_TOOLTIP,
  tamTL,
} from "@/components/grafik/echartsTheme";
import { GrafikKarti } from "@/components/grafik/GrafikKarti";
import { Rozet } from "@/components/ui/Rozet";
import { ISLEM_TURU } from "@/lib/etiketler";
import { gorece, telefon } from "@/lib/bicim";
import type {
  AnalitikEmlak,
  AnalitikTalep,
} from "@/modules/kpi/queries";
import type { IslemTuru, KarsilanamayanTalep } from "@/types/database";

const STANDART_ODALAR = ["1+1", "2+1", "3+1", "4+1", "5+1"];

type SeciliHucre = {
  ilce: string;
  il: string;
  oda: string;
  islem: IslemTuru;
};

export function BoslukMatrisi({
  satirlar,
  aktifEmlaklar,
  aktifTalepler,
}: {
  satirlar: KarsilanamayanTalep[];
  aktifEmlaklar: AnalitikEmlak[];
  aktifTalepler: AnalitikTalep[];
}) {
  const [islemFiltre, setIslemFiltre] = useState<IslemTuru>("kiralik");
  const [seciliIl, setSeciliIl] = useState<string>("");

  const iller = useMemo(() => {
    const set = new Set<string>();
    for (const s of satirlar) if (s.il) set.add(s.il);
    return [...set].sort((a, b) => a.localeCompare(b, "tr"));
  }, [satirlar]);

  const filtreliSatirlar = useMemo(
    () =>
      satirlar.filter(
        (s) =>
          s.islem_turu === islemFiltre &&
          (!seciliIl || s.il === seciliIl),
      ),
    [satirlar, islemFiltre, seciliIl],
  );

  // İlçe ve oda eksenleri (yüksek boşluklu ilçeler öncelikli, en fazla 12 satır okunaklılık için)
  const ilceler = useMemo(() => {
    const toplamlar = new Map<string, number>();
    for (const s of filtreliSatirlar) {
      if (!s.ilce) continue;
      toplamlar.set(s.ilce, (toplamlar.get(s.ilce) ?? 0) + s.arama_sayisi);
    }
    if (toplamlar.size === 0) {
      for (const e of aktifEmlaklar) {
        if (e.ilce && (!seciliIl || e.il === seciliIl)) {
          toplamlar.set(e.ilce, toplamlar.get(e.ilce) ?? 0);
        }
      }
    }
    return [...toplamlar.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "tr"))
      .slice(0, 12)
      .map(([ilce]) => ilce)
      .reverse();
  }, [filtreliSatirlar, aktifEmlaklar, seciliIl]);

  const odalar = useMemo(() => {
    const set = new Set<string>(STANDART_ODALAR);
    for (const s of satirlar) {
      if (s.oda_sayisi && s.oda_sayisi !== "Diğer") set.add(s.oda_sayisi);
    }
    return [...set];
  }, [satirlar]);

  // İlçe -> İl eşleştirme haritası (hardcoded il olmadan gerçek veriden)
  const ilceIlHaritasi = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of satirlar) {
      if (s.ilce && s.il && !map.has(s.ilce)) map.set(s.ilce, s.il);
    }
    for (const e of aktifEmlaklar) {
      if (e.ilce && e.il && !map.has(e.ilce)) map.set(e.ilce, e.il);
    }
    return map;
  }, [satirlar, aktifEmlaklar]);

  // Hücre bazlı gerçek sonuçsuz arama toplamı + mevcut portföy sayısı
  const matrisVerisi = useMemo(() => {
    const aramaHarita = new Map<string, { sayi: number; il: string; sonArama: string | null }>();
    for (const s of filtreliSatirlar) {
      if (!s.ilce || !s.oda_sayisi) continue;
      const key = `${s.ilce}||${s.oda_sayisi}`;
      const mevcut = aramaHarita.get(key);
      aramaHarita.set(key, {
        sayi: (mevcut?.sayi ?? 0) + s.arama_sayisi,
        il: s.il,
        sonArama: mevcut?.sonArama ?? s.son_arama,
      });
    }

    const arzHarita = new Map<string, number>();
    for (const e of aktifEmlaklar) {
      if (e.islem_turu !== islemFiltre) continue;
      const key = `${e.ilce}||${e.oda_sayisi}`;
      arzHarita.set(key, (arzHarita.get(key) ?? 0) + 1);
    }

    let enYuksek = 1;
    let enKritik: SeciliHucre | null = null;
    let enKritikSayi = -1;

    const hucreler: {
      value: [number, number, number, number];
      ilce: string;
      il: string;
      oda: string;
    }[] = [];

    ilceler.forEach((ilce, yi) => {
      odalar.forEach((oda, xi) => {
        const key = `${ilce}||${oda}`;
        const a = aramaHarita.get(key);
        const aramaSayisi = a?.sayi ?? 0;
        const arzSayisi = arzHarita.get(key) ?? 0;
        const ilAdi = a?.il ?? ilceIlHaritasi.get(ilce) ?? "";
        if (aramaSayisi > enYuksek) enYuksek = aramaSayisi;
        if (aramaSayisi > enKritikSayi) {
          enKritikSayi = aramaSayisi;
          enKritik = {
            ilce,
            il: ilAdi,
            oda,
            islem: islemFiltre,
          };
        }
        hucreler.push({
          value: [xi, yi, aramaSayisi, arzSayisi],
          ilce,
          il: ilAdi,
          oda,
        });
      });
    });

    return { hucreler, enYuksek, enKritik, aramaHarita, arzHarita };
  }, [filtreliSatirlar, aktifEmlaklar, ilceler, odalar, islemFiltre, ilceIlHaritasi]);

  const [elleSecim, setElleSecim] = useState<SeciliHucre | null>(null);

  const seciliHucre: SeciliHucre | null =
    elleSecim && elleSecim.islem === islemFiltre
      ? elleSecim
      : matrisVerisi.enKritik;

  const seciliOzet = useMemo(() => {
    if (!seciliHucre) return null;
    const key = `${seciliHucre.ilce}||${seciliHucre.oda}`;
    const arama = matrisVerisi.aramaHarita.get(key);
    const mevcutArz = matrisVerisi.arzHarita.get(key) ?? 0;

    const eslesenTalepler = aktifTalepler.filter((t) => {
      if (t.islem_turu !== seciliHucre.islem) return false;
      if (t.ilce && t.ilce.toLowerCase() !== seciliHucre.ilce.toLowerCase())
        return false;
      if (
        t.oda_sayilari &&
        t.oda_sayilari.length > 0 &&
        !t.oda_sayilari.includes(seciliHucre.oda)
      )
        return false;
      return true;
    });

    return {
      ...seciliHucre,
      sonucsuzArama: arama?.sayi ?? 0,
      sonArama: arama?.sonArama ?? null,
      mevcutArz,
      eslesenTalepler,
    };
  }, [seciliHucre, matrisVerisi, aktifTalepler]);

  const heatmapOption = useMemo<EChartsCoreOption>(() => {
    return {
      tooltip: {
        ...TEMEL_TOOLTIP,
        position: "top",
        formatter: (params: unknown) => {
          const p = params as {
            data: { ilce: string; oda: string; value: number[] };
          };
          const [, , sonucsuz, arz] = p.data.value;
          return `
            <div style="font-weight:700;margin-bottom:4px;">${p.data.ilce} · ${p.data.oda} · ${ISLEM_TURU[islemFiltre]}</div>
            <div>Sonuçsuz arama: <b style="color:#ff8da1;">${sonucsuz}</b></div>
            <div>Mevcut aktif portföy: <b>${arz} ilan</b></div>
            <div style="margin-top:6px;font-size:11px;color:#93c1ff;">Aksiyon panelini açmak için tıklayın</div>
          `;
        },
      },
      grid: { left: 108, right: 20, top: 20, bottom: 52 },
      xAxis: {
        type: "category",
        data: odalar,
        splitArea: { show: true },
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: ANALITIK_RENKLER.metin,
          fontWeight: 700,
          fontSize: 12.5,
        },
      },
      yAxis: {
        type: "category",
        data: ilceler,
        splitArea: { show: true },
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: ANALITIK_RENKLER.metin,
          fontWeight: 600,
          fontSize: 12.5,
        },
      },
      visualMap: {
        min: 0,
        max: Math.max(1, matrisVerisi.enYuksek),
        dimension: 2,
        calculable: false,
        orient: "horizontal",
        left: "center",
        bottom: 4,
        itemWidth: 12,
        itemHeight: 140,
        text: ["Yoğun Boşluk", "0"],
        textStyle: { color: ANALITIK_RENKLER.metinSilik, fontSize: 11 },
        inRange: {
          color: ["#F7F7F7", "#FFE4E8", "#FF9EB0", "#FF385C", "#B91C1C"],
        },
      },
      series: [
        {
          name: "Sonuçsuz Arama",
          type: "heatmap",
          data: matrisVerisi.hucreler.map((h) => {
            const secili =
              seciliHucre?.ilce === h.ilce && seciliHucre?.oda === h.oda;
            const yogun = h.value[2] >= Math.max(4, matrisVerisi.enYuksek * 0.55);
            return {
              ...h,
              label: {
                color: yogun ? "#FFFFFF" : h.value[2] > 0 ? "#111116" : "#9CA3AF",
              },
              itemStyle: {
                borderColor: secili ? "#111116" : "#FFFFFF",
                borderWidth: secili ? 2.5 : 2,
                borderRadius: 6,
              },
            };
          }),
          label: {
            show: true,
            formatter: (params: unknown) => {
              const p = params as { value: number[] };
              return p.value[2] > 0 ? String(p.value[2]) : "—";
            },
            fontWeight: 700,
            fontSize: 13,
            color: "#111116",
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowColor: "rgba(0, 0, 0, 0.2)",
            },
          },
        },
      ],
    };
  }, [ilceler, odalar, matrisVerisi, seciliHucre, islemFiltre]);

  function hucreTikla(params: EChartClickEvent) {
    const d = params.data as { ilce?: string; il?: string; oda?: string } | undefined;
    if (d?.ilce && d?.oda) {
      setElleSecim({
        ilce: d.ilce,
        il: d.il ?? ilceIlHaritasi.get(d.ilce) ?? "",
        oda: d.oda,
        islem: islemFiltre,
      });
    }
  }

  return (
    <div className="space-y-6">
      {/* Üst Sekme: Kiralık / Satılık Boşluk Matrisi */}
      <div className="grid gap-5 xl:grid-cols-12 items-start">
        <div className="min-w-0 xl:col-span-7">
          <GrafikKarti
            baslik="Portföy Boşluğu Isı Matrisi (İlçe × Oda)"
            altBaslik="Sonuç dönmeyen aramaların (arama_loglari) ilçe ve oda düzenine göre yoğunluğu"
            eylem={
              <div className="flex flex-wrap items-center gap-2">
                {iller.length > 1 && (
                  <select
                    aria-label="Boşluk matrisi il filtresi"
                    value={seciliIl}
                    onChange={(e) => setSeciliIl(e.target.value)}
                    className="min-h-8 rounded-full border border-cizgi-koyu bg-yuzey-alt px-3 py-1 text-[12px] font-semibold text-metin cursor-pointer"
                  >
                    <option value="">Tüm Türkiye (İlk 12)</option>
                    {iller.map((il) => (
                      <option key={il} value={il}>
                        {il}
                      </option>
                    ))}
                  </select>
                )}
                <div className="inline-flex rounded-full border border-cizgi-koyu bg-yuzey-alt p-0.5">
                  {(["kiralik", "satilik"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setIslemFiltre(t)}
                      className={`rounded-full px-3.5 py-1 text-[12.5px] font-semibold transition-all cursor-pointer ${
                        islemFiltre === t
                          ? "bg-metin text-white shadow-xs"
                          : "text-metin-silik hover:text-metin"
                      }`}
                    >
                      {ISLEM_TURU[t]}
                    </button>
                  ))}
                </div>
              </div>
            }
            dipnot="Herhangi bir hücreye tıklayarak sağdaki aksiyon kartında eşleşen müşteri taleplerini görün ve önceden doldurulmuş ilan formunu açın."
            buyutulmusIcerik={
              <EChart
                option={heatmapOption}
                height={520}
                ariaLabel="Portföy boşluğu ısı matrisi detaylı görünüm"
                onClick={hucreTikla}
              />
            }
          >
            <EChart
              option={heatmapOption}
              height={360}
              ariaLabel="Portföy boşluğu ısı matrisi"
              onClick={hucreTikla}
            />
          </GrafikKarti>
        </div>

        {/* Seçili Portföy Boşluğu Aksiyon Paneli */}
        <div className="min-w-0 xl:col-span-5">
          {seciliOzet ? (
            <section className="overflow-hidden rounded-2xl border border-cizgi-koyu bg-white shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
              {/* Yumuşak Tonlu Seçili Boşluk Üst Şeridi */}
              <div className="border-b border-[#f3d4db] bg-gradient-to-b from-[#fff5f7] to-white p-6 text-metin">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-vurgu-100 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.05em] text-vurgu-600">
                    <Flame className="size-3.5" />
                    Seçili Portföy Boşluğu
                  </span>
                  <span className="rounded-full border border-cizgi-koyu bg-white px-2.5 py-1 text-[11px] font-semibold text-metin-ikincil">
                    {ISLEM_TURU[seciliOzet.islem]}
                  </span>
                </div>

                <h2 className="mt-3 font-display text-[22px] font-extrabold tracking-[-0.02em] text-metin">
                  {seciliOzet.ilce}
                  {seciliOzet.il ? ` / ${seciliOzet.il}` : ""} · {seciliOzet.oda} · {ISLEM_TURU[seciliOzet.islem]}
                </h2>

                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-cizgi bg-white p-4">
                  <div>
                    <p className="rakam font-display text-[30px] font-extrabold leading-none text-vurgu-600">
                      {seciliOzet.sonucsuzArama}
                    </p>
                    <p className="mt-1 text-[12px] text-metin-silik">
                      sonuçsuz arama
                    </p>
                  </div>
                  <div>
                    <p className="rakam font-display text-[30px] font-extrabold leading-none text-metin">
                      {seciliOzet.mevcutArz}
                    </p>
                    <p className="mt-1 text-[12px] text-metin-silik">
                      mevcut aktif ilan
                    </p>
                  </div>
                </div>

                {seciliOzet.sonArama && (
                  <p className="mt-3 text-[11.5px] text-metin-silik">
                    Son sonuçsuz arama: {gorece(seciliOzet.sonArama)}
                  </p>
                )}

                {/* Karardan Doğrudan İş Aksiyonuna: Önceden Doldurulmuş İlan Formu */}
                <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                  <Link
                    href={`/panel/emlaklar/yeni?islem=${seciliOzet.islem}&il=${encodeURIComponent(
                      seciliOzet.il,
                    )}&ilce=${encodeURIComponent(seciliOzet.ilce)}&oda=${encodeURIComponent(
                      seciliOzet.oda,
                    )}`}
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-marka-600 px-4 text-[13.5px] font-bold text-white hover:bg-marka-700 transition-colors"
                  >
                    <PlusCircle className="size-4" />
                    Bu Kriterle İlan Ekle
                  </Link>
                  <Link
                    href={`/panel/arama?islem=${seciliOzet.islem}&il=${encodeURIComponent(
                      seciliOzet.il,
                    )}&ilce=${encodeURIComponent(seciliOzet.ilce)}&oda=${encodeURIComponent(
                      seciliOzet.oda,
                    )}`}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-cizgi-koyu bg-white px-4 text-[13px] font-semibold text-metin hover:border-metin transition-colors"
                  >
                    <Search className="size-4" />
                    Sorgula
                  </Link>
                </div>
              </div>

              {/* İlgili Bekleyen Müşteri Talepleri (Drill-Through) */}
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="inline-flex items-center gap-2 font-display text-[14.5px] font-bold text-metin">
                    <Users className="size-4 text-marka-600" />
                    Bu Kriteri Bekleyen Müşteriler ({seciliOzet.eslesenTalepler.length})
                  </h3>
                  <Link
                    href="/panel/talepler"
                    className="text-[12px] font-semibold text-marka-600 hover:underline"
                  >
                    Tüm talepler →
                  </Link>
                </div>

                {seciliOzet.eslesenTalepler.length === 0 ? (
                  <p className="mt-3 rounded-xl bg-yuzey-alt p-4 text-[13px] text-metin-silik">
                    Bu hücre için kayıtlı aktif müşteri talebi yok; talep sinyali anonim site aramalarından geliyor.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2.5">
                    {seciliOzet.eslesenTalepler.map((t) => (
                      <li
                        key={t.id}
                        className="rounded-xl border border-cizgi bg-yuzey-alt/60 p-3.5 hover:border-metin/40 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              href={`/panel/talepler/${t.id}`}
                              className="font-semibold text-metin hover:text-marka-600"
                            >
                              {t.ad_soyad}
                            </Link>
                            <p className="rakam text-[12px] text-metin-silik">
                              {telefon(t.telefon)}
                              {t.max_fiyat ? ` · Max ${tamTL(t.max_fiyat)}` : ""}
                            </p>
                          </div>
                          {t.bildirim_izni && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-basari-100 px-2 py-0.5 text-[11px] font-semibold text-basari-600 shrink-0">
                              <Bell className="size-3" />
                              AI Bildirim Açık
                            </span>
                          )}
                        </div>
                        {t.notlar && (
                          <p className="mt-1.5 line-clamp-2 text-[12px] text-metin-ikincil">
                            {t.notlar}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          ) : null}
        </div>
      </div>

      {/* Alt Detay Tablosu (Tüm Karşılanamayan Kriterler) */}
      <section className="overflow-hidden rounded-2xl border border-cizgi-koyu bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cizgi px-5 py-4">
          <div>
            <h2 className="font-display text-[15.5px] font-bold text-metin">
              Tüm Karşılanamayan Arama Kümeleri ({satirlar.length})
            </h2>
            <p className="text-[12.5px] text-metin-silik">
              Veri kaynağı: <code>arama_loglari</code> tablosunda sonuç sayısı sıfır dönen aramalar
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-[13.5px] border-collapse">
            <thead>
              <tr className="bg-yuzey-alt text-left text-[11.5px] uppercase tracking-[0.04em] text-metin-silik border-b border-cizgi">
                <th className="px-5 py-3 font-semibold">İşlem</th>
                <th className="px-4 py-3 font-semibold">Konum</th>
                <th className="px-4 py-3 font-semibold">Oda Sayısı</th>
                <th className="px-4 py-3 font-semibold">Sonuçsuz Arama</th>
                <th className="px-4 py-3 font-semibold">Son Arama</th>
                <th className="px-5 py-3 font-semibold text-right">Doğrudan Aksiyon</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cizgi">
              {satirlar.map((s, i) => {
                const max = satirlar[0]?.arama_sayisi ?? 1;
                return (
                  <tr
                    key={`${s.islem_turu}-${s.ilce}-${s.oda_sayisi}-${i}`}
                    className="hover:bg-yuzey-alt/70 transition-colors"
                  >
                    <td className="px-5 py-3">
                      <Rozet ton={s.islem_turu === "kiralik" ? "marka" : "vurgu"}>
                        {ISLEM_TURU[s.islem_turu]}
                      </Rozet>
                    </td>
                    <td className="px-4 py-3 font-semibold text-metin">
                      {s.ilce ?? "—"}{" "}
                      <span className="font-normal text-metin-silik">/ {s.il}</span>
                    </td>
                    <td className="px-4 py-3 rakam font-medium text-metin">
                      {s.oda_sayisi ?? "Fark etmez"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="rakam w-8 font-bold text-metin">
                          {s.arama_sayisi}
                        </span>
                        <span
                          className="h-2 rounded-full bg-vurgu-500"
                          style={{
                            width: `${Math.max(10, (s.arama_sayisi / Math.max(1, max)) * 130)}px`,
                          }}
                          aria-hidden
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-metin-ikincil">
                      {gorece(s.son_arama)}
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/panel/emlaklar/yeni?islem=${s.islem_turu}&il=${encodeURIComponent(
                            s.il,
                          )}${s.ilce ? `&ilce=${encodeURIComponent(s.ilce)}` : ""}${
                            s.oda_sayisi ? `&oda=${encodeURIComponent(s.oda_sayisi)}` : ""
                          }`}
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-marka-600 px-3 text-[12px] font-semibold text-white hover:bg-marka-700"
                        >
                          İlan Ekle
                          <ArrowRight className="size-3" />
                        </Link>
                        <Link
                          href={`/panel/arama?islem=${s.islem_turu}&il=${encodeURIComponent(
                            s.il,
                          )}${s.ilce ? `&ilce=${encodeURIComponent(s.ilce)}` : ""}${
                            s.oda_sayisi ? `&oda=${encodeURIComponent(s.oda_sayisi)}` : ""
                          }`}
                          className="inline-flex h-8 items-center rounded-lg border border-cizgi-koyu px-3 text-[12px] font-semibold text-metin hover:border-metin"
                        >
                          Sorgula
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
