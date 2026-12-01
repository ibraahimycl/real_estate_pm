"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { EChartsCoreOption } from "echarts/core";
import {
  ArrowRight,
  Calendar,
  FileCheck2,
  Filter,
  MapPin,
  RotateCcw,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { EChart, type EChartClickEvent } from "@/components/grafik/EChart";
import {
  ANALITIK_RENKLER,
  TEMEL_EKSEN_STILI,
  TEMEL_TOOLTIP,
  TREEMAP_PALETI,
  kisaTL,
  sayiTR,
  tamTL,
} from "@/components/grafik/echartsTheme";
import { GrafikKarti } from "@/components/grafik/GrafikKarti";
import { SparklineKpi } from "@/components/panel/analitik/SparklineKpi";
import { KomisyonSimulatoru } from "@/components/panel/analitik/KomisyonSimulatoru";
import {
  PanelHaritaIstihbarati,
  type IlIstihbarat,
  type IlceIstihbarat,
} from "@/components/panel/analitik/PanelHaritaIstihbarati";
import { Rozet, durumTonu } from "@/components/ui/Rozet";
import { EMLAK_DURUMU, EMLAK_TURU, ISLEM_TURU } from "@/lib/etiketler";
import { tekFotoCoz } from "@/lib/fotograf";
import { tarih } from "@/lib/bicim";
import type { PanelAnalitik } from "@/modules/kpi/queries";
import type { IslemTuru } from "@/types/database";

type Donem = "30g" | "6a" | "tumu";
type IslemFiltre = "tumu" | IslemTuru;

function donemBaslangici(donem: Donem): Date | null {
  if (donem === "tumu") return null;
  const d = new Date();
  if (donem === "30g") {
    d.setDate(d.getDate() - 30);
    return d;
  }
  d.setMonth(d.getMonth() - 6);
  d.setDate(1);
  return d;
}

function medyan(degerler: number[]): number {
  if (degerler.length === 0) return 0;
  const sirali = [...degerler].sort((a, b) => a - b);
  const orta = Math.floor(sirali.length / 2);
  return sirali.length % 2 === 0
    ? (sirali[orta - 1] + sirali[orta]) / 2
    : sirali[orta];
}

function sonGunKutukleri(tarihler: string[], kutukSayisi = 6, gunPencere = 30): number[] {
  const bugun = Date.now();
  const pencereMs = gunPencere * 86_400_000;
  const dilimMs = pencereMs / kutukSayisi;
  const sayac = Array.from({ length: kutukSayisi }, () => 0);

  for (const t of tarihler) {
    const fark = bugun - new Date(t).getTime();
    if (fark < 0 || fark > pencereMs) continue;
    const idx = Math.min(
      kutukSayisi - 1,
      kutukSayisi - 1 - Math.floor(fark / dilimMs),
    );
    sayac[idx]++;
  }
  return sayac;
}

export function KomutaMerkezi({ veri }: { veri: PanelAnalitik }) {
  const router = useRouter();

  // Birleşik Cross-Filtering Durumu
  const [seciliIl, setSeciliIl] = useState<string | null>(null);
  const [seciliIlce, setSeciliIlce] = useState<string | null>(null);
  const [islemFiltre, setIslemFiltre] = useState<IslemFiltre>("tumu");
  const [donem, setDonem] = useState<Donem>("30g");

  // Kart içi yerel görünümler
  const [huniSekme, setHuniSekme] = useState<"ilan" | "operasyon">("ilan");
  const [scatterIslem, setScatterIslem] = useState<IslemTuru>("kiralik");
  const [treemapMetrik, setTreemapMetrik] = useState<"adet" | "hacim">("adet");
  const [aksiyonSekme, setAksiyonSekme] = useState<"randevu" | "ilan" | "talep">("randevu");

  const aktifScatterIslem: IslemTuru =
    islemFiltre === "tumu" ? scatterIslem : islemFiltre;

  const kesimTarihi = useMemo(() => donemBaslangici(donem), [donem]);

  // Tüm il ve ilçe listeleri (cross-filter dropdown ve Türkiye haritası için)
  const tumIller = useMemo(() => {
    const set = new Set<string>();
    for (const e of veri.emlaklar) if (e.il) set.add(e.il);
    for (const a of veri.sonucsuzAramalar) if (a.il) set.add(a.il);
    for (const t of veri.talepler) if (t.il) set.add(t.il);
    return [...set].sort((a, b) => a.localeCompare(b, "tr"));
  }, [veri]);

  const ilceIlHaritasi = useMemo(() => {
    const map = new Map<string, string>();
    for (const e of veri.emlaklar) {
      if (e.ilce && e.il && !map.has(e.ilce)) map.set(e.ilce, e.il);
    }
    for (const a of veri.sonucsuzAramalar) {
      if (a.ilce && a.il && !map.has(a.ilce)) map.set(a.ilce, a.il);
    }
    for (const t of veri.talepler) {
      if (t.ilce && t.il && !map.has(t.ilce)) map.set(t.ilce, t.il);
    }
    return map;
  }, [veri]);

  const tumIlceler = useMemo(() => {
    const set = new Set<string>();
    for (const e of veri.emlaklar) {
      if (e.ilce && (!seciliIl || e.il === seciliIl)) set.add(e.ilce);
    }
    for (const a of veri.sonucsuzAramalar) {
      if (a.ilce && (!seciliIl || a.il === seciliIl)) set.add(a.ilce);
    }
    for (const t of veri.talepler) {
      if (t.ilce && (!seciliIl || t.il === seciliIl)) set.add(t.ilce);
    }
    return [...set].sort((a, b) => a.localeCompare(b, "tr"));
  }, [veri, seciliIl]);

  // 1) İlçe HARİÇ filtrelenmiş veri (Harita ve Fırsat Matrisi tüm bölgeleri karşılaştırabilsin diye)
  const donemVeIslemEmlaklar = useMemo(
    () =>
      veri.emlaklar.filter(
        (e) =>
          (islemFiltre === "tumu" || e.islem_turu === islemFiltre) &&
          (!seciliIl || e.il === seciliIl),
      ),
    [veri.emlaklar, islemFiltre, seciliIl],
  );

  const donemVeIslemSonucsuz = useMemo(
    () =>
      veri.sonucsuzAramalar.filter((a) => {
        if (seciliIl && a.il !== seciliIl) return false;
        if (islemFiltre !== "tumu" && a.islem_turu && a.islem_turu !== islemFiltre)
          return false;
        if (kesimTarihi && new Date(a.created_at) < kesimTarihi) return false;
        return true;
      }),
    [veri.sonucsuzAramalar, seciliIl, islemFiltre, kesimTarihi],
  );

  const donemVeIslemTalepler = useMemo(
    () =>
      veri.talepler.filter((t) => {
        if (seciliIl && t.il !== seciliIl) return false;
        if (islemFiltre !== "tumu" && t.islem_turu !== islemFiltre) return false;
        return true;
      }),
    [veri.talepler, seciliIl, islemFiltre],
  );

  // İl seçimi için ülke geneli (il filtresi uygulanmamış) dönem/işlem kümeleri
  const ulkeGeneliEmlaklar = useMemo(
    () =>
      veri.emlaklar.filter(
        (e) => islemFiltre === "tumu" || e.islem_turu === islemFiltre,
      ),
    [veri.emlaklar, islemFiltre],
  );

  const ulkeGeneliSonucsuz = useMemo(
    () =>
      veri.sonucsuzAramalar.filter((a) => {
        if (islemFiltre !== "tumu" && a.islem_turu && a.islem_turu !== islemFiltre)
          return false;
        if (kesimTarihi && new Date(a.created_at) < kesimTarihi) return false;
        return true;
      }),
    [veri.sonucsuzAramalar, islemFiltre, kesimTarihi],
  );

  const ulkeGeneliTalepler = useMemo(
    () =>
      veri.talepler.filter(
        (t) => islemFiltre === "tumu" || t.islem_turu === islemFiltre,
      ),
    [veri.talepler, islemFiltre],
  );

  // 2) İl & İlçe DAHİL tam cross-filtered veri
  const filtreliEmlaklar = useMemo(
    () =>
      donemVeIslemEmlaklar.filter((e) => !seciliIlce || e.ilce === seciliIlce),
    [donemVeIslemEmlaklar, seciliIlce],
  );

  const filtreliAktifEmlaklar = useMemo(
    () => filtreliEmlaklar.filter((e) => e.durum === "aktif" || e.durum === "rezerve"),
    [filtreliEmlaklar],
  );

  const filtreliIslemler = useMemo(
    () =>
      veri.islemler.filter((i) => {
        if (seciliIl && i.il !== seciliIl) return false;
        if (seciliIlce && i.ilce !== seciliIlce) return false;
        if (
          islemFiltre !== "tumu" &&
          ((islemFiltre === "kiralik" && i.tur !== "kiralama") ||
            (islemFiltre === "satilik" && i.tur !== "satis"))
        )
          return false;
        if (kesimTarihi && new Date(i.tarih) < kesimTarihi) return false;
        return true;
      }),
    [veri.islemler, seciliIl, seciliIlce, islemFiltre, kesimTarihi],
  );

  const filtreliRandevular = useMemo(
    () =>
      veri.randevular.filter((r) => {
        if (seciliIl && r.il !== seciliIl) return false;
        if (seciliIlce && r.ilce !== seciliIlce) return false;
        if (islemFiltre !== "tumu" && r.islem_turu !== islemFiltre) return false;
        if (kesimTarihi && new Date(r.created_at) < kesimTarihi) return false;
        return true;
      }),
    [veri.randevular, seciliIl, seciliIlce, islemFiltre, kesimTarihi],
  );

  const filtreliSonucsuz = useMemo(
    () =>
      donemVeIslemSonucsuz.filter((a) => !seciliIlce || a.ilce === seciliIlce),
    [donemVeIslemSonucsuz, seciliIlce],
  );

  const filtreliTalepler = useMemo(
    () =>
      donemVeIslemTalepler.filter((t) => !seciliIlce || t.ilce === seciliIlce),
    [donemVeIslemTalepler, seciliIlce],
  );

  // Bekleyen operasyonel işler
  const bekleyenRandevular = useMemo(
    () => filtreliRandevular.filter((r) => r.durum === "talep"),
    [filtreliRandevular],
  );
  const onayBekleyenIlanlar = useMemo(
    () =>
      filtreliEmlaklar.filter((e) => e.durum === "pasif" && e.danisman_id === null),
    [filtreliEmlaklar],
  );
  const aktifTalepler = useMemo(
    () => filtreliTalepler.filter((t) => t.durum === "aktif"),
    [filtreliTalepler],
  );

  // Komisyon istatistikleri (gerçekleşen & birim ortalamalar)
  const komisyonVerisi = useMemo(() => {
    let toplam = 0;
    let kiralamaAdet = 0;
    let satisAdet = 0;
    for (const i of filtreliIslemler) {
      toplam += i.komisyon;
      if (i.tur === "kiralama") kiralamaAdet++;
      else satisAdet++;
    }

    const tumKiralamalar = veri.islemler.filter((i) => i.tur === "kiralama");
    const tumSatislar = veri.islemler.filter((i) => i.tur === "satis");
    const filtreliKiralamalar = filtreliIslemler.filter((i) => i.tur === "kiralama");
    const filtreliSatislar = filtreliIslemler.filter((i) => i.tur === "satis");

    const ortKiralamaKaynak = filtreliKiralamalar.length ? filtreliKiralamalar : tumKiralamalar;
    const ortSatisKaynak = filtreliSatislar.length ? filtreliSatislar : tumSatislar;

    const ortKiralama = ortKiralamaKaynak.length
      ? Math.round(
          ortKiralamaKaynak.reduce((t, i) => t + i.komisyon, 0) / ortKiralamaKaynak.length,
        )
      : 22_000;
    const ortSatis = ortSatisKaynak.length
      ? Math.round(
          ortSatisKaynak.reduce((t, i) => t + i.komisyon, 0) / ortSatisKaynak.length,
        )
      : 45_000;

    return {
      toplam,
      kiralamaAdet,
      satisAdet,
      ortKiralama,
      ortSatis,
      ortVeriKaynakli: filtreliKiralamalar.length > 0 || filtreliSatislar.length > 0,
    };
  }, [filtreliIslemler, veri.islemler]);

  // İl İstihbarat Özeti (Türkiye Geneli Harita Görünümü için)
  const ilIstihbarati = useMemo<IlIstihbarat[]>(() => {
    return tumIller.map((il) => {
      const aktifler = ulkeGeneliEmlaklar.filter(
        (e) => e.il === il && (e.durum === "aktif" || e.durum === "rezerve"),
      );
      const sonucsuz = ulkeGeneliSonucsuz.filter((a) => a.il === il).length;
      const talep = ulkeGeneliTalepler.filter(
        (t) => t.il === il && t.durum === "aktif",
      ).length;
      const m2Fiyatlari = aktifler
        .filter((e) => e.m2_brut > 0)
        .map((e) => e.fiyat / e.m2_brut);

      return {
        il,
        aktifPortfoy: aktifler.length,
        sonucsuzArama: sonucsuz,
        aktifTalep: talep,
        talepBaskisi: sonucsuz + talep * 2,
        ortFiyatM2: m2Fiyatlari.length ? Math.round(medyan(m2Fiyatlari)) : null,
        toplamGoruntulenme: aktifler.reduce((t, e) => t + e.goruntulenme, 0),
      };
    });
  }, [tumIller, ulkeGeneliEmlaklar, ulkeGeneliSonucsuz, ulkeGeneliTalepler]);

  // İlçe İstihbarat Özeti (Harita + 4-Bölgeli Fırsat Matrisi)
  const ilceIstihbarati = useMemo<IlceIstihbarat[]>(() => {
    return tumIlceler.map((ilce) => {
      const aktifler = donemVeIslemEmlaklar.filter(
        (e) => e.ilce === ilce && (e.durum === "aktif" || e.durum === "rezerve"),
      );
      const sonucsuz = donemVeIslemSonucsuz.filter((a) => a.ilce === ilce).length;
      const talep = donemVeIslemTalepler.filter(
        (t) => t.ilce === ilce && t.durum === "aktif",
      ).length;
      const m2Fiyatlari = aktifler
        .filter((e) => e.m2_brut > 0)
        .map((e) => e.fiyat / e.m2_brut);

      return {
        il: seciliIl ?? ilceIlHaritasi.get(ilce) ?? tumIller[0] ?? "Türkiye",
        ilce,
        aktifPortfoy: aktifler.length,
        sonucsuzArama: sonucsuz,
        aktifTalep: talep,
        talepBaskisi: sonucsuz + talep * 2,
        ortFiyatM2: m2Fiyatlari.length ? Math.round(medyan(m2Fiyatlari)) : null,
        toplamGoruntulenme: aktifler.reduce((t, e) => t + e.goruntulenme, 0),
      };
    });
  }, [
    tumIlceler,
    donemVeIslemEmlaklar,
    donemVeIslemSonucsuz,
    donemVeIslemTalepler,
    seciliIl,
    ilceIlHaritasi,
    tumIller,
  ]);

  const ilBazliMod = !seciliIl && ilIstihbarati.length > 1;

  // =====================================================================
  // ECHARTS 1: 4-BÖLGELİ EMLAK FIRSAT MATRİSİ (Türkiye'de İl, İl seçilince İlçe)
  // =====================================================================
  const firsatMatrisiOption = useMemo<EChartsCoreOption>(() => {
    const kaynak = ilBazliMod
      ? [...ilIstihbarati]
          .sort(
            (a, b) =>
              b.talepBaskisi * 2 + b.aktifPortfoy - (a.talepBaskisi * 2 + a.aktifPortfoy),
          )
          .slice(0, 14)
          .map((p) => ({
            ad: p.il,
            aktifPortfoy: p.aktifPortfoy,
            sonucsuzArama: p.sonucsuzArama,
            aktifTalep: p.aktifTalep,
            talepBaskisi: p.talepBaskisi,
          }))
      : ilceIstihbarati.map((d) => ({
          ad: d.ilce,
          aktifPortfoy: d.aktifPortfoy,
          sonucsuzArama: d.sonucsuzArama,
          aktifTalep: d.aktifTalep,
          talepBaskisi: d.talepBaskisi,
        }));

    const arzMedyan = Math.max(
      1.5,
      medyan(kaynak.map((d) => d.aktifPortfoy)),
    );
    const talepMedyan = Math.max(
      2,
      medyan(kaynak.map((d) => d.talepBaskisi)),
    );
    const maxArz = Math.max(4, ...kaynak.map((d) => d.aktifPortfoy)) + 2;
    const hamMaxTalep = Math.max(6, ...kaynak.map((d) => d.talepBaskisi));
    const maxTalep = Math.ceil(hamMaxTalep * 1.25);

    const xTekrarSayaci = new Map<number, number>();
    const noktalar = kaynak.map((d) => {
      const acilFirsat = d.aktifPortfoy <= arzMedyan && d.talepBaskisi >= talepMedyan;
      const secili = ilBazliMod ? seciliIl === d.ad : seciliIlce === d.ad;
      const ayniXSira = xTekrarSayaci.get(d.aktifPortfoy) ?? 0;
      xTekrarSayaci.set(d.aktifPortfoy, ayniXSira + 1);
      const pozisyon =
        d.talepBaskisi <= 4
          ? ayniXSira % 2 === 0
            ? "right"
            : "left"
          : "top";

      return {
        name: d.ad,
        value: [d.aktifPortfoy, d.talepBaskisi, d.sonucsuzArama, d.aktifTalep],
        symbolSize: Math.max(20, Math.min(48, 16 + Math.sqrt(d.talepBaskisi) * 4.5)),
        label: {
          position: pozisyon,
          distance: 7,
        },
        itemStyle: {
          color: secili
            ? ANALITIK_RENKLER.koyu
            : acilFirsat
              ? ANALITIK_RENKLER.rausch
              : ANALITIK_RENKLER.marka,
          opacity: (ilBazliMod ? seciliIl : seciliIlce) && !secili ? 0.35 : 0.88,
          borderColor: "#FFFFFF",
          borderWidth: secili ? 3 : 2,
          shadowBlur: secili ? 14 : 6,
          shadowColor: acilFirsat
            ? "rgba(255,56,92,0.35)"
            : "rgba(0,106,255,0.22)",
        },
      };
    });

    return {
      tooltip: {
        ...TEMEL_TOOLTIP,
        trigger: "item",
        formatter: (params: unknown) => {
          const p = params as { name: string; value: number[] };
          const [arz, baski, sonucsuz, talep] = p.value;
          const durum =
            arz <= arzMedyan && baski >= talepMedyan
              ? "Acil Portföy Fırsatı"
              : arz > arzMedyan && baski >= talepMedyan
                ? "Yüksek Hareketli Pazar"
                : arz <= arzMedyan
                  ? "Düşük Hacimli Bölge"
                  : "Yüksek Arz / Düşük Boşluk";
          return `
            <div style="font-weight:700;margin-bottom:4px;">${p.name}</div>
            <div style="color:#93c1ff;font-size:11px;margin-bottom:6px;">${durum}</div>
            <div>Aktif portföy: <b>${arz} ilan</b></div>
            <div>Sonuçsuz arama: <b>${sonucsuz}</b></div>
            <div>Aktif müşteri talebi: <b>${talep}</b></div>
            <div style="margin-top:6px;font-size:11px;color:#9ca3af;">Tüm paneli filtrelemek için tıklayın</div>
          `;
        },
      },
      grid: { left: 48, right: 24, top: 44, bottom: 44 },
      xAxis: {
        name: "Aktif Portföy (İlan)",
        nameLocation: "middle",
        nameGap: 28,
        nameTextStyle: { color: ANALITIK_RENKLER.metinSilik, fontSize: 11.5, fontWeight: 600 },
        type: "value",
        min: 0,
        max: maxArz,
        minInterval: 1,
        ...TEMEL_EKSEN_STILI,
      },
      yAxis: {
        name: "Talep Baskısı",
        nameGap: 14,
        nameTextStyle: { color: ANALITIK_RENKLER.metinSilik, fontSize: 11.5, fontWeight: 600 },
        type: "value",
        min: 0,
        max: maxTalep,
        ...TEMEL_EKSEN_STILI,
      },
      series: [
        {
          type: "scatter",
          data: noktalar,
          label: {
            show: true,
            formatter: "{b}",
            position: "top",
            distance: 6,
            color: ANALITIK_RENKLER.metin,
            fontSize: 11.5,
            fontWeight: 600,
          },
          labelLayout: {
            hideOverlap: true,
            moveOverlap: "shiftY",
          },
          markLine: {
            silent: true,
            symbol: "none",
            lineStyle: { color: "#CBD5E1", type: "dashed", width: 1.5 },
            label: { show: false },
            data: [{ xAxis: arzMedyan }, { yAxis: talepMedyan }],
          },
          markArea: {
            silent: true,
            data: [
              [
                {
                  xAxis: 0,
                  yAxis: talepMedyan,
                  name: "Acil Portföy Fırsatı",
                  itemStyle: { color: "rgba(255, 56, 92, 0.06)" },
                  label: {
                    show: true,
                    position: "insideTopLeft",
                    distance: 8,
                    color: "#C13515",
                    fontSize: 11,
                    fontWeight: 700,
                  },
                },
                { xAxis: arzMedyan, yAxis: maxTalep },
              ],
            ],
          },
        },
      ],
    };
  }, [ilBazliMod, ilIstihbarati, ilceIstihbarati, seciliIl, seciliIlce]);

  // =====================================================================
  // ECHARTS 2: GELİR VE İŞLEM AKIŞI (30 Günlük / 6 Aylık Combo Grafik)
  // =====================================================================
  const gelirAkisiOption = useMemo<EChartsCoreOption>(() => {
    const kisaTarih = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short" });
    const kisaAy = new Intl.DateTimeFormat("tr-TR", { month: "short" });

    let etiketler: string[] = [];
    let gelirler: number[] = [];
    let kiralamalar: number[] = [];
    let satislar: number[] = [];

    if (donem === "30g") {
      // Son 30 günü 6 adet 5 günlük dilime böl (gerçek işlem tarihleri 12-20 güne yayılır)
      const bugun = new Date();
      bugun.setHours(23, 59, 59, 999);
      const dilimler = Array.from({ length: 6 }, (_, i) => {
        const bitis = new Date(bugun.getTime() - (5 - i) * 5 * 86_400_000);
        const baslangic = new Date(bitis.getTime() - 5 * 86_400_000);
        return { baslangic, bitis, etiket: kisaTarih.format(bitis), gelir: 0, kiralama: 0, satis: 0 };
      });

      for (const islem of filtreliIslemler) {
        const t = new Date(islem.tarih).getTime();
        const hedef = dilimler.find((d) => t > d.baslangic.getTime() && t <= d.bitis.getTime());
        if (!hedef) continue;
        hedef.gelir += islem.komisyon;
        if (islem.tur === "kiralama") hedef.kiralama++;
        else hedef.satis++;
      }

      etiketler = dilimler.map((d) => d.etiket);
      gelirler = dilimler.map((d) => d.gelir);
      kiralamalar = dilimler.map((d) => d.kiralama);
      satislar = dilimler.map((d) => d.satis);
    } else {
      const bugun = new Date();
      const aylar = Array.from({ length: 6 }, (_, i) => {
        const t = new Date(bugun.getFullYear(), bugun.getMonth() - (5 - i), 1);
        const anahtar = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}`;
        return {
          anahtar,
          etiket: kisaAy.format(t).replace(".", ""),
          gelir: 0,
          kiralama: 0,
          satis: 0,
        };
      });

      for (const islem of filtreliIslemler) {
        const anahtar = islem.tarih.slice(0, 7);
        const hedef = aylar.find((a) => a.anahtar === anahtar);
        if (!hedef) continue;
        hedef.gelir += islem.komisyon;
        if (islem.tur === "kiralama") hedef.kiralama++;
        else hedef.satis++;
      }

      etiketler = aylar.map((a) => a.etiket);
      gelirler = aylar.map((a) => a.gelir);
      kiralamalar = aylar.map((a) => a.kiralama);
      satislar = aylar.map((a) => a.satis);
    }

    const maxGelir = Math.max(0, ...gelirler);
    const maxIslem = Math.max(0, ...kiralamalar.map((k, idx) => k + satislar[idx]));

    return {
      tooltip: {
        ...TEMEL_TOOLTIP,
        trigger: "axis",
        axisPointer: { type: "shadow" },
      },
      legend: {
        top: 0,
        left: 0,
        itemWidth: 10,
        itemHeight: 10,
        textStyle: { color: ANALITIK_RENKLER.metinIkincil, fontSize: 11.5 },
      },
      grid: { left: 56, right: 42, top: 56, bottom: 28 },
      xAxis: {
        type: "category",
        data: etiketler,
        ...TEMEL_EKSEN_STILI,
      },
      yAxis: [
        {
          type: "value",
          name: "Komisyon",
          nameGap: 14,
          min: 0,
          ...(maxGelir === 0 ? { max: 50_000 } : {}),
          nameTextStyle: { color: ANALITIK_RENKLER.metinSilik, fontSize: 11 },
          axisLabel: {
            ...TEMEL_EKSEN_STILI.axisLabel,
            formatter: (v: number) => kisaTL(v),
          },
          splitLine: TEMEL_EKSEN_STILI.splitLine,
        },
        {
          type: "value",
          name: "İşlem",
          nameGap: 14,
          min: 0,
          ...(maxIslem === 0 ? { max: 4 } : {}),
          minInterval: 1,
          nameTextStyle: { color: ANALITIK_RENKLER.metinSilik, fontSize: 11 },
          axisLabel: TEMEL_EKSEN_STILI.axisLabel,
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: "Kiralama",
          type: "bar",
          yAxisIndex: 1,
          stack: "islem",
          barMaxWidth: 24,
          itemStyle: { color: ANALITIK_RENKLER.marka, borderRadius: [0, 0, 0, 0] },
          data: kiralamalar,
        },
        {
          name: "Satış",
          type: "bar",
          yAxisIndex: 1,
          stack: "islem",
          barMaxWidth: 24,
          itemStyle: { color: ANALITIK_RENKLER.koyu, borderRadius: [5, 5, 0, 0] },
          data: satislar,
        },
        {
          name: "Komisyon (₺)",
          type: "line",
          smooth: 0.35,
          symbol: "circle",
          symbolSize: 8,
          lineStyle: { color: ANALITIK_RENKLER.basari, width: 2.5 },
          itemStyle: { color: ANALITIK_RENKLER.basari, borderColor: "#FFF", borderWidth: 2 },
          areaStyle: {
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: "rgba(0, 122, 69, 0.2)" },
                { offset: 1, color: "rgba(0, 122, 69, 0.01)" },
              ],
            },
          },
          data: gelirler,
        },
      ],
    };
  }, [filtreliIslemler, donem]);

  // =====================================================================
  // ECHARTS 3: KOHORT DOĞRULAMALI İLAN ETKİLEŞİM & OPERASYON HUNİSİ
  // =====================================================================
  const kohortVerisi = useMemo(() => {
    const toplam = filtreliEmlaklar.length;
    const goruntulenen = filtreliEmlaklar.filter((e) => e.goruntulenme > 0).length;
    const favoriAlan = filtreliEmlaklar.filter(
      (e) => e.goruntulenme > 0 && e.favori > 0,
    ).length;
    const randevuAlan = filtreliEmlaklar.filter(
      (e) => e.randevu > 0,
    ).length;
    const islemeDonen = filtreliEmlaklar.filter(
      (e) => e.islem > 0 || e.durum === "kiralandi" || e.durum === "satildi",
    ).length;

    const randevuToplam = filtreliRandevular.filter((r) => r.durum !== "iptal").length;
    const randevuOnayli = filtreliRandevular.filter(
      (r) => r.durum === "onaylandi" || r.durum === "tamamlandi",
    ).length;
    const randevuTamamlanan = filtreliRandevular.filter(
      (r) => r.durum === "tamamlandi",
    ).length;

    const talepToplam = filtreliTalepler.filter((t) => t.durum !== "kapandi").length;
    const talepMesajli = filtreliTalepler.filter((t) => t.mesaj_sayisi > 0).length;
    const talepKarsilanan = filtreliTalepler.filter((t) => t.durum === "karsilandi").length;

    return {
      ilan: [
        { name: "Portföy İlanı", value: toplam },
        { name: "Görüntülenen İlan", value: goruntulenen },
        { name: "Favori Alan İlan", value: favoriAlan },
        { name: "Randevu Alan İlan", value: randevuAlan },
        { name: "İşleme Dönen İlan", value: islemeDonen },
      ],
      operasyon: [
        { name: "Randevu Talebi", value: randevuToplam },
        { name: "Onaylanan Randevu", value: randevuOnayli },
        { name: "Tamamlanan Randevu", value: randevuTamamlanan },
        { name: "Müşteri Talebi", value: talepToplam },
        { name: "AI Mesajı Giden Talep", value: talepMesajli },
        { name: "Karşılanan Talep", value: talepKarsilanan },
      ],
    };
  }, [filtreliEmlaklar, filtreliRandevular, filtreliTalepler]);

  const huniOption = useMemo<EChartsCoreOption>(() => {
    const kaynak = huniSekme === "ilan" ? kohortVerisi.ilan : kohortVerisi.operasyon;
    const baz = Math.max(1, kaynak[0]?.value ?? 1);
    const renkler =
      huniSekme === "ilan"
        ? ["#111116", "#0041D9", "#006AFF", "#3B82F6", "#007A45"]
        : ["#0041D9", "#006AFF", "#007A45", "#111116", "#D97706", "#007A45"];

    return {
      tooltip: {
        ...TEMEL_TOOLTIP,
        trigger: "axis",
        axisPointer: { type: "shadow" },
        formatter: (params: unknown) => {
          const p = (params as { name: string; value: number }[])[0];
          const oran =
            huniSekme === "ilan" ? Math.round((p.value / baz) * 100) : null;
          return `
            <div style="font-weight:700;margin-bottom:4px;">${p.name}</div>
            <div>Kayıt adedi: <b>${p.value}</b>${oran !== null ? ` <span style="color:#93c1ff;">(Portföyün %${oran}'i)</span>` : ""}</div>
          `;
        },
      },
      grid: { left: 146, right: 76, top: 12, bottom: 16 },
      xAxis: {
        type: "value",
        minInterval: 1,
        ...TEMEL_EKSEN_STILI,
      },
      yAxis: {
        type: "category",
        inverse: true,
        data: kaynak.map((k) => k.name),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: ANALITIK_RENKLER.metin,
          fontSize: 12,
          fontWeight: 600,
        },
      },
      series: [
        {
          type: "bar",
          barMaxWidth: 22,
          data: kaynak.map((k, idx) => ({
            value: k.value,
            itemStyle: {
              color: renkler[idx % renkler.length],
              borderRadius: [0, 6, 6, 0],
            },
          })),
          label: {
            show: true,
            position: "right",
            color: ANALITIK_RENKLER.metin,
            fontWeight: 700,
            fontSize: 12,
            formatter: (params: unknown) => {
              const p = params as { value: number };
              if (huniSekme === "ilan") {
                return `${p.value} (%${Math.round((p.value / baz) * 100)})`;
              }
              return String(p.value);
            },
          },
        },
      ],
    };
  }, [kohortVerisi, huniSekme]);

  // =====================================================================
  // ECHARTS 4: FİYAT / m² DAĞILIM & EMSAL SCATTER PLOT (Ayrı Ölçekli!)
  // =====================================================================
  const scatterAnalizi = useMemo(() => {
    const adaylar = veri.emlaklar.filter((e) => {
      if (seciliIl && e.il !== seciliIl) return false;
      if (seciliIlce && e.ilce !== seciliIlce) return false;
      if (e.islem_turu !== aktifScatterIslem) return false;
      if (e.m2_brut <= 0 || e.fiyat <= 0) return false;
      return true;
    });

    const yeterliEmsal = adaylar.length >= 3;
    const m2Birimler = adaylar.map((e) => e.fiyat / e.m2_brut);
    const medyanBirim = yeterliEmsal ? medyan(m2Birimler) : 0;

    const maxM2 = Math.ceil((Math.max(100, ...adaylar.map((e) => e.m2_brut)) * 1.1) / 20) * 20;
    const maxFiyat = Math.max(1, ...adaylar.map((e) => e.fiyat)) * 1.12;
    const cizgiSonX =
      yeterliEmsal && medyanBirim > 0
        ? Math.min(maxM2, Math.round(maxFiyat / medyanBirim))
        : maxM2;
    const cizgiSonY = Math.round(cizgiSonX * medyanBirim);

    const noktalar = adaylar.map((e) => {
      const birim = e.fiyat / e.m2_brut;
      const farkYuzde = yeterliEmsal
        ? Math.round(((birim - medyanBirim) / medyanBirim) * 100)
        : 0;
      const renk = !yeterliEmsal
        ? ANALITIK_RENKLER.marka
        : farkYuzde > 15
          ? ANALITIK_RENKLER.rausch
          : farkYuzde < -15
            ? ANALITIK_RENKLER.basari
            : ANALITIK_RENKLER.marka;

      return {
        name: e.baslik,
        value: [e.m2_brut, e.fiyat, Math.round(birim), farkYuzde],
        emlakId: e.id,
        ilce: e.ilce,
        oda: e.oda_sayisi,
        tur: EMLAK_TURU[e.emlak_turu],
        itemStyle: {
          color: renk,
          borderColor: "#FFFFFF",
          borderWidth: 2,
          opacity: 0.9,
        },
      };
    });

    const option: EChartsCoreOption = {
      tooltip: {
        ...TEMEL_TOOLTIP,
        trigger: "item",
        formatter: (params: unknown) => {
          const p = params as {
            name: string;
            data: {
              value: number[];
              ilce: string;
              oda: string;
              tur: string;
            };
          };
          const [m2, fiyat, birim, fark] = p.data.value;
          const farkSatiri = yeterliEmsal
            ? `<div>Portföy medyanına göre: <b style="color:${
                fark > 15 ? "#ff8da1" : fark < -15 ? "#4ade80" : "#93c1ff"
              }">${fark > 0 ? "+" : ""}%${fark}</b></div>`
            : "";
          return `
            <div style="font-weight:700;max-width:240px;white-space:normal;margin-bottom:4px;">${p.name}</div>
            <div style="color:#9ca3af;font-size:11px;margin-bottom:6px;">${p.data.ilce} · ${p.data.tur} · ${p.data.oda}</div>
            <div>Fiyat: <b>${tamTL(fiyat)}${aktifScatterIslem === "kiralik" ? "/ay" : ""}</b></div>
            <div>Brüt alan: <b>${m2} m²</b> · Birim: <b>${tamTL(birim)}/m²</b></div>
            ${farkSatiri}
            <div style="margin-top:6px;font-size:11px;color:#93c1ff;">İlan kaydını açmak için tıklayın →</div>
          `;
        },
      },
      grid: { left: 60, right: 32, top: 32, bottom: 44 },
      xAxis: {
        name: "Brüt Alan (m²)",
        nameLocation: "middle",
        nameGap: 28,
        nameTextStyle: { color: ANALITIK_RENKLER.metinSilik, fontSize: 11.5, fontWeight: 600 },
        type: "value",
        min: 0,
        max: maxM2,
        ...TEMEL_EKSEN_STILI,
      },
      yAxis: {
        name: aktifScatterIslem === "kiralik" ? "Aylık Kira (₺)" : "Satış Fiyatı (₺)",
        nameGap: 14,
        nameTextStyle: { color: ANALITIK_RENKLER.metinSilik, fontSize: 11.5, fontWeight: 600 },
        type: "value",
        min: 0,
        axisLabel: {
          ...TEMEL_EKSEN_STILI.axisLabel,
          formatter: (v: number) => kisaTL(v),
        },
        splitLine: TEMEL_EKSEN_STILI.splitLine,
      },
      series: [
        ...(yeterliEmsal
          ? [
              {
                name: "Portföy Medyanı",
                type: "line",
                silent: true,
                symbol: "none",
                lineStyle: {
                  color: "#64748B",
                  type: "dashed",
                  width: 2,
                },
                endLabel: {
                  show: true,
                  formatter: `Medyan ${tamTL(medyanBirim)}/m²`,
                  align: "right",
                  offset: [-8, -10],
                  color: "#475569",
                  backgroundColor: "rgba(255,255,255,0.92)",
                  padding: [2, 6],
                  borderRadius: 4,
                  fontSize: 11,
                  fontWeight: 700,
                },
                data: [
                  [0, 0],
                  [cizgiSonX, cizgiSonY],
                ],
              },
            ]
          : []),
        {
          name: "İlanlar",
          type: "scatter",
          symbolSize: 14,
          z: 5,
          data: noktalar,
        },
      ],
    };

    return { option, adet: adaylar.length, yeterliEmsal, medyanBirim };
  }, [veri.emlaklar, seciliIl, seciliIlce, aktifScatterIslem]);

  // =====================================================================
  // ECHARTS 5: PORTFÖY DAĞILIMI TREEMAP (Türkiye'de İl, İl seçilince İlçe → Emlak Türü)
  // =====================================================================
  const treemapOption = useMemo<EChartsCoreOption>(() => {
    const gruplar = new Map<
      string,
      { toplam: number; turler: Map<string, { adet: number; hacim: number }> }
    >();

    for (const e of donemVeIslemEmlaklar) {
      const bolge = ilBazliMod ? e.il : e.ilce;
      if (!gruplar.has(bolge)) {
        gruplar.set(bolge, { toplam: 0, turler: new Map() });
      }
      const g = gruplar.get(bolge)!;
      const turAd = EMLAK_TURU[e.emlak_turu];
      const mevcut = g.turler.get(turAd) ?? { adet: 0, hacim: 0 };
      mevcut.adet++;
      mevcut.hacim += e.fiyat;
      g.turler.set(turAd, mevcut);
      g.toplam += treemapMetrik === "adet" ? 1 : e.fiyat;
    }

    const sirali = [...gruplar.entries()].sort((a, b) => b[1].toplam - a[1].toplam);
    const gorunen = ilBazliMod ? sirali.slice(0, 12) : sirali;

    const veriler = gorunen.map(([bolge, g], idx) => ({
      name: bolge,
      bolge,
      ilBazli: ilBazliMod,
      itemStyle: {
        color:
          !ilBazliMod && seciliIlce && seciliIlce !== bolge
            ? "#CBD5E1"
            : TREEMAP_PALETI[idx % TREEMAP_PALETI.length],
        borderColor: "#FFFFFF",
        borderWidth: 2,
        gapWidth: 2,
      },
      children: [...g.turler.entries()].map(([turAd, s]) => ({
        name: `${bolge}\n${turAd} (${s.adet})`,
        turAd,
        bolge,
        ilBazli: ilBazliMod,
        adet: s.adet,
        hacim: s.hacim,
        value: treemapMetrik === "adet" ? s.adet : s.hacim,
      })),
    }));

    return {
      tooltip: {
        ...TEMEL_TOOLTIP,
        formatter: (params: unknown) => {
          const p = params as {
            name: string;
            data?: { bolge?: string; turAd?: string; adet?: number; hacim?: number; ilBazli?: boolean };
            value?: number;
          };
          const d = p.data;
          if (d?.adet != null && d?.hacim != null) {
            return `
              <div style="font-weight:700;margin-bottom:4px;">${d.bolge} · ${d.turAd ?? p.name}</div>
              <div>İlan adedi: <b>${d.adet}</b></div>
              <div>Toplam fiyat hacmi: <b>${tamTL(d.hacim)}</b></div>
              <div style="margin-top:6px;font-size:11px;color:#93c1ff;">${d.ilBazli ? "İli" : "İlçeyi"} filtrelemek için tıklayın</div>
            `;
          }
          return `<div style="font-weight:700;">${p.name}</div>`;
        },
      },
      series: [
        {
          type: "treemap",
          roam: false,
          nodeClick: false,
          breadcrumb: { show: false },
          left: 0,
          right: 0,
          top: 4,
          bottom: 4,
          levels: [
            {
              itemStyle: {
                borderColor: "#FFFFFF",
                borderWidth: 3,
                gapWidth: 3,
              },
              upperLabel: {
                show: true,
                height: 24,
                color: "#FFFFFF",
                backgroundColor: "rgba(17, 17, 22, 0.28)",
                fontWeight: 700,
                fontSize: 11.5,
                padding: [0, 8],
              },
            },
            {
              label: {
                show: true,
                color: "#FFFFFF",
                fontWeight: 600,
                fontSize: 11.5,
                lineHeight: 16,
              },
              itemStyle: {
                borderColor: "rgba(255,255,255,0.45)",
                borderWidth: 1.5,
                borderRadius: 6,
              },
            },
          ],
          data: veriler,
        },
      ],
    };
  }, [donemVeIslemEmlaklar, treemapMetrik, seciliIlce, ilBazliMod]);

  // Sparkline verileri (son 30 günün 6 dilimi, tamamen gerçek tarihlerden)
  const sparkPortfoy = useMemo(
    () => sonGunKutukleri(filtreliEmlaklar.map((e) => e.created_at)),
    [filtreliEmlaklar],
  );
  const sparkIslem = useMemo(
    () => sonGunKutukleri(filtreliIslemler.map((i) => i.tarih)),
    [filtreliIslemler],
  );
  const sparkSonucsuz = useMemo(
    () => sonGunKutukleri(filtreliSonucsuz.map((a) => a.created_at)),
    [filtreliSonucsuz],
  );
  const sparkRandevu = useMemo(
    () => sonGunKutukleri(filtreliRandevular.map((r) => r.created_at)),
    [filtreliRandevular],
  );

  // En çok etkileşim alan filtrelenmiş ilanlar (drill-through listesi)
  const ilgiGorenFiltreli = useMemo(
    () =>
      [...filtreliAktifEmlaklar]
        .sort((a, b) => b.goruntulenme + b.favori * 5 - (a.goruntulenme + a.favori * 5))
        .slice(0, 6),
    [filtreliAktifEmlaklar],
  );

  const aktifFiltreVar = Boolean(
    seciliIl || seciliIlce || islemFiltre !== "tumu" || donem !== "30g",
  );
  const seciliKonumEtiketi = seciliIlce
    ? seciliIl
      ? `${seciliIlce} / ${seciliIl}`
      : seciliIlce
    : seciliIl ?? "Tüm Türkiye";

  const filtreEtiketi = [
    seciliKonumEtiketi,
    islemFiltre === "tumu" ? "Tüm İşlemler" : ISLEM_TURU[islemFiltre],
    donem === "30g" ? "Son 30 Gün" : donem === "6a" ? "Son 6 Ay" : "Tüm Zamanlar",
  ].join(" · ");

  function ilDegistir(yeniIl: string | null) {
    setSeciliIl(yeniIl);
    setSeciliIlce(null);
  }

  function firsatTikla(params: EChartClickEvent) {
    if (!params.name) return;
    if (ilBazliMod) {
      ilDegistir(seciliIl === params.name ? null : params.name);
    } else {
      setSeciliIlce((prev) => (prev === params.name ? null : params.name!));
    }
  }

  function scatterTikla(params: EChartClickEvent) {
    const d = params.data as { emlakId?: string } | undefined;
    if (d?.emlakId) {
      router.push(`/panel/emlaklar/${d.emlakId}`);
    }
  }

  function treemapTikla(params: EChartClickEvent) {
    const d = params.data as { bolge?: string; ilBazli?: boolean } | undefined;
    const bolge = d?.bolge ?? params.name;
    if (!bolge) return;
    if (ilBazliMod && tumIller.includes(bolge)) {
      ilDegistir(seciliIl === bolge ? null : bolge);
    } else if (tumIlceler.includes(bolge)) {
      setSeciliIlce((prev) => (prev === bolge ? null : bolge));
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. BİRLEŞİK CROSS-FILTER KONTROL ÇUBUĞU */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cizgi-koyu bg-white px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-metin">
            <Filter className="size-3.5 text-marka-600" />
            Canlı Filtre
          </span>

          {/* İl seçimi (Türkiye geneli) */}
          <select
            aria-label="İl filtresi"
            value={seciliIl ?? ""}
            onChange={(e) => ilDegistir(e.target.value || null)}
            className="min-h-9 rounded-full border border-cizgi-koyu bg-yuzey-alt px-3.5 py-1.5 text-[13px] font-semibold text-metin hover:border-metin focus:border-metin focus:outline-none cursor-pointer"
          >
            <option value="">Tüm Türkiye ({tumIller.length} İl)</option>
            {tumIller.map((il) => (
              <option key={il} value={il}>
                {il}
              </option>
            ))}
          </select>

          {/* İlçe seçimi */}
          <select
            aria-label="İlçe filtresi"
            value={seciliIlce ?? ""}
            onChange={(e) => setSeciliIlce(e.target.value || null)}
            className="min-h-9 rounded-full border border-cizgi-koyu bg-yuzey-alt px-3.5 py-1.5 text-[13px] font-semibold text-metin hover:border-metin focus:border-metin focus:outline-none cursor-pointer"
          >
            <option value="">Tüm İlçeler ({tumIlceler.length})</option>
            {tumIlceler.map((ilce) => (
              <option key={ilce} value={ilce}>
                {ilce}
              </option>
            ))}
          </select>

          {/* İşlem türü segmenti */}
          <div className="inline-flex rounded-full border border-cizgi-koyu bg-yuzey-alt p-0.5">
            {(
              [
                { v: "tumu", l: "Tümü" },
                { v: "kiralik", l: "Kiralık" },
                { v: "satilik", l: "Satılık" },
              ] as const
            ).map(({ v, l }) => (
              <button
                key={v}
                type="button"
                onClick={() => setIslemFiltre(v)}
                className={`rounded-full px-3 py-1 text-[12.5px] font-semibold transition-all cursor-pointer ${
                  islemFiltre === v
                    ? "bg-white text-metin shadow-xs"
                    : "text-metin-silik hover:text-metin"
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          {/* Dönem segmenti */}
          <div className="inline-flex rounded-full border border-cizgi-koyu bg-yuzey-alt p-0.5">
            {(
              [
                { v: "30g", l: "30 Gün" },
                { v: "6a", l: "6 Ay" },
                { v: "tumu", l: "Tümü" },
              ] as const
            ).map(({ v, l }) => (
              <button
                key={v}
                type="button"
                onClick={() => setDonem(v)}
                className={`rounded-full px-3 py-1 text-[12.5px] font-semibold transition-all cursor-pointer ${
                  donem === v
                    ? "bg-metin text-white shadow-xs"
                    : "text-metin-silik hover:text-metin"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {(seciliIl || seciliIlce) && (
            <span className="inline-flex items-center gap-1 rounded-full bg-marka-50 border border-marka-100 px-3 py-1 text-[12px] font-semibold text-marka-600">
              <MapPin className="size-3" />
              {seciliKonumEtiketi}
            </span>
          )}
          {aktifFiltreVar && (
            <button
              type="button"
              onClick={() => {
                setSeciliIl(null);
                setSeciliIlce(null);
                setIslemFiltre("tumu");
                setDonem("30g");
              }}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12.5px] font-semibold text-metin-ikincil hover:bg-yuzey-alt hover:text-metin cursor-pointer"
            >
              <RotateCcw className="size-3.5" />
              Sıfırla
            </button>
          )}
        </div>
      </div>

      {/* 2. İMZA SATIR: KOYU KOMİSYON SİMÜLATÖRÜ + 4 SPARKLINE KPI + HIZLI AKSİYON MERKEZİ */}
      <div className="grid gap-5 xl:grid-cols-12 items-stretch">
        <div className="min-w-0 xl:col-span-5 flex flex-col">
          <KomisyonSimulatoru
            gerceklesenGelir={komisyonVerisi.toplam}
            kiralamaAdedi={komisyonVerisi.kiralamaAdet}
            satisAdedi={komisyonVerisi.satisAdet}
            ortKiralamaKomisyon={komisyonVerisi.ortKiralama}
            ortSatisKomisyon={komisyonVerisi.ortSatis}
            ortVeriKaynakli={komisyonVerisi.ortVeriKaynakli}
            filtreEtiketi={filtreEtiketi}
          />
        </div>

        <div className="min-w-0 xl:col-span-7 flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <SparklineKpi
              etiket="Aktif Portföy"
              deger={sayiTR(filtreliAktifEmlaklar.length)}
              altBilgi={`Toplam ${filtreliEmlaklar.length} kayıt içinde yayında olanlar`}
              noktalar={sparkPortfoy}
              renk={ANALITIK_RENKLER.marka}
              href="/panel/emlaklar"
              vurguRozeti={`${filtreliAktifEmlaklar.filter((e) => e.islem_turu === "kiralik").length} kiralık · ${filtreliAktifEmlaklar.filter((e) => e.islem_turu === "satilik").length} satılık`}
              vurguTon="marka"
            />
            <SparklineKpi
              etiket="Karşılanamayan Arama"
              deger={sayiTR(filtreliSonucsuz.length)}
              altBilgi={`${aktifTalepler.length} aktif müşteri talebi bekliyor`}
              noktalar={sparkSonucsuz}
              renk={ANALITIK_RENKLER.rausch}
              href="/panel/talep-analizi"
              vurguRozeti={filtreliSonucsuz.length > 0 ? "Portföy fırsatı" : "Boşluk yok"}
              vurguTon={filtreliSonucsuz.length > 0 ? "hata" : "basari"}
            />
            <SparklineKpi
              etiket="Gerçekleşen İşlem"
              deger={`${komisyonVerisi.kiralamaAdet} / ${komisyonVerisi.satisAdet}`}
              altBilgi="Kiralama / Satış (kayıtlı işlemler)"
              noktalar={sparkIslem}
              renk={ANALITIK_RENKLER.basari}
              href="/panel/sozlesmeler"
              vurguRozeti={`Toplam ${komisyonVerisi.kiralamaAdet + komisyonVerisi.satisAdet} işlem`}
              vurguTon="basari"
            />
            <SparklineKpi
              etiket="Bekleyen Aksiyon"
              deger={sayiTR(
                bekleyenRandevular.length +
                  onayBekleyenIlanlar.length +
                  veri.okunmamisMesaj,
              )}
              altBilgi={`${bekleyenRandevular.length} randevu · ${onayBekleyenIlanlar.length} ilan onayı · ${veri.okunmamisMesaj} mesaj`}
              noktalar={sparkRandevu}
              renk={ANALITIK_RENKLER.uyari}
              href="/panel/randevular"
              vurguRozeti={
                bekleyenRandevular.length + onayBekleyenIlanlar.length > 0
                  ? "İnceleme bekliyor"
                  : "Tümü güncel"
              }
              vurguTon={
                bekleyenRandevular.length + onayBekleyenIlanlar.length > 0
                  ? "uyari"
                  : "basari"
              }
            />
          </div>

          {/* Hızlı Aksiyon Merkezi (Sekmeli Canlı Kuyruk) */}
          <div className="min-w-0 flex-1 overflow-hidden rounded-2xl border border-cizgi-koyu bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cizgi pb-3.5">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-[15px] font-bold text-metin">
                  Hızlı Aksiyon Merkezi
                </h2>
              </div>
              <div className="flex items-center gap-1 rounded-full bg-yuzey-alt p-0.5">
                {(
                  [
                    {
                      id: "randevu",
                      etiket: "Randevular",
                      adet: bekleyenRandevular.length,
                    },
                    {
                      id: "ilan",
                      etiket: "İlan Onayı",
                      adet: onayBekleyenIlanlar.length,
                    },
                    {
                      id: "talep",
                      etiket: "Talepler",
                      adet: aktifTalepler.length,
                    },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setAksiyonSekme(s.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold transition-all cursor-pointer ${
                      aksiyonSekme === s.id
                        ? "bg-white text-metin shadow-xs"
                        : "text-metin-silik hover:text-metin"
                    }`}
                  >
                    <span>{s.etiket}</span>
                    <span className="rakam rounded-full bg-yuzey-alt px-1.5 text-[10.5px] font-bold text-metin">
                      {s.adet}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 divide-y divide-cizgi">
              {aksiyonSekme === "randevu" &&
                (bekleyenRandevular.length === 0 ? (
                  <p className="py-5 text-center text-[13px] text-metin-silik">
                    Seçili filtrede yanıt bekleyen randevu talebi yok.
                  </p>
                ) : (
                  bekleyenRandevular.slice(0, 3).map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-semibold text-metin">
                          {r.ad_soyad} · <span className="font-normal text-metin-ikincil">{r.ilan_baslik}</span>
                        </p>
                        <p className="rakam text-[12px] text-metin-silik">
                          <Calendar className="mr-1 inline size-3" />
                          Tercih: {tarih(r.tercih_gun)} · {r.ilce}
                        </p>
                      </div>
                      <Link
                        href="/panel/randevular"
                        className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-cizgi-koyu px-3 text-[12px] font-semibold text-metin hover:border-metin"
                      >
                        Yönet
                        <ArrowRight className="size-3" />
                      </Link>
                    </div>
                  ))
                ))}

              {aksiyonSekme === "ilan" &&
                (onayBekleyenIlanlar.length === 0 ? (
                  <p className="py-5 text-center text-[13px] text-metin-silik">
                    Onay bekleyen müşteri ilan talebi yok.
                  </p>
                ) : (
                  onayBekleyenIlanlar.slice(0, 3).map((e) => (
                    <div
                      key={e.id}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-semibold text-metin">
                          {e.baslik}
                        </p>
                        <p className="rakam text-[12px] text-metin-silik">
                          <FileCheck2 className="mr-1 inline size-3" />
                          {e.ilce} · {e.oda_sayisi} · {tamTL(e.fiyat)}
                        </p>
                      </div>
                      <Link
                        href="/panel/ilan-talepleri"
                        className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-marka-600 px-3 text-[12px] font-semibold text-white hover:bg-marka-700"
                      >
                        İncele
                        <ArrowRight className="size-3" />
                      </Link>
                    </div>
                  ))
                ))}

              {aksiyonSekme === "talep" &&
                (aktifTalepler.length === 0 ? (
                  <p className="py-5 text-center text-[13px] text-metin-silik">
                    Seçili filtrede aktif müşteri talebi yok.
                  </p>
                ) : (
                  aktifTalepler.slice(0, 3).map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-semibold text-metin">
                          {t.ad_soyad} ·{" "}
                          <span className="text-marka-600">
                            {t.ilce ?? t.il ?? "Türkiye"} · {ISLEM_TURU[t.islem_turu]}
                          </span>
                        </p>
                        <p className="rakam text-[12px] text-metin-silik">
                          {t.oda_sayilari?.join(", ") || "Tüm odalar"}
                          {t.max_fiyat ? ` · Max ${tamTL(t.max_fiyat)}` : ""}
                        </p>
                      </div>
                      <Link
                        href={`/panel/talepler/${t.id}`}
                        className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-cizgi-koyu px-3 text-[12px] font-semibold text-metin hover:border-metin"
                      >
                        Detay
                        <ArrowRight className="size-3" />
                      </Link>
                    </div>
                  ))
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. COĞRAFİ & FIRSAT İSTİHBARATI (HARİTA + 4 BÖLGELİ FIRSAT MATRİSİ) */}
      <div className="grid gap-5 xl:grid-cols-2">
        <GrafikKarti
          baslik="Türkiye Arz–Talep İstihbarat Haritası"
          altBaslik="81 il ve ilçelerde portföy ve talep boşluğu — tıklayarak tüm paneli anlık filtreleyin"
          rozet={
            <Link
              href="/panel/talep-analizi"
              className="rounded-full bg-vurgu-100 px-2.5 py-0.5 text-[11px] font-semibold text-vurgu-600 hover:bg-vurgu-500 hover:text-white transition-colors"
            >
              Boşluk Matrisi →
            </Link>
          }
          dipnot="Mavi rozet: aktif portföy · Kırmızı rozet: sonuçsuz aramalar + aktif talepler. Türkiye (İller) ve İlçe Detayı arasında tek tıkla geçebilirsiniz."
          buyutulmusIcerik={
            <PanelHaritaIstihbarati
              iller={ilIstihbarati}
              ilceler={ilceIstihbarati}
              seciliIl={seciliIl}
              seciliIlce={seciliIlce}
              onIlSec={ilDegistir}
              onIlceSec={setSeciliIlce}
              yukseklik={540}
            />
          }
        >
          <PanelHaritaIstihbarati
            iller={ilIstihbarati}
            ilceler={ilceIstihbarati}
            seciliIl={seciliIl}
            seciliIlce={seciliIlce}
            onIlSec={ilDegistir}
            onIlceSec={setSeciliIlce}
            yukseklik={340}
          />
        </GrafikKarti>

        <GrafikKarti
          baslik="Emlak Fırsat Matrisi"
          altBaslik="Düşük portföy + yüksek talep baskısı olan öncelikli büyüme ilçeleri"
          rozet={
            <span className="inline-flex items-center gap-1 rounded-full bg-marka-50 px-2.5 py-0.5 text-[11px] font-semibold text-marka-600">
              <TrendingUp className="size-3" />
              4 Bölge Analizi
            </span>
          }
          dipnot="Balon büyüklüğü toplam talep baskısını (sonuçsuz arama + ağırlıklı aktif talep) temsil eder. Herhangi bir ilçeye tıklayarak paneli filtreleyin."
          buyutulmusIcerik={
            <EChart
              option={firsatMatrisiOption}
              height={500}
              ariaLabel="Emlak fırsat matrisi detaylı görünüm"
              onClick={firsatTikla}
            />
          }
        >
          <EChart
            option={firsatMatrisiOption}
            height={340}
            ariaLabel="Emlak fırsat matrisi"
            onClick={firsatTikla}
          />
        </GrafikKarti>
      </div>

      {/* 4. FİNANSAL AKIŞ + KOHORT DOĞRULAMALI HUNİ */}
      <div className="grid gap-5 xl:grid-cols-2">
        <GrafikKarti
          baslik="Gelir ve İşlem Akışı"
          altBaslik={
            donem === "30g"
              ? "Son 30 günde 5 günlük dilimlerle gerçekleşen komisyon ve işlem adedi"
              : "Son 6 ayda gerçekleşen komisyon geliri ve kiralama/satış dağılımı"
          }
          dipnot="Yalnızca islemler tablosuna kaydedilmiş gerçek komisyon ve işlemler gösterilir; tahmini veri eklenmez."
          buyutulmusIcerik={
            <EChart
              option={gelirAkisiOption}
              height={480}
              ariaLabel="Gelir ve işlem akışı detaylı görünüm"
            />
          }
        >
          <EChart
            option={gelirAkisiOption}
            height={300}
            ariaLabel="Gelir ve işlem akışı"
          />
        </GrafikKarti>

        <GrafikKarti
          baslik="Kohort Doğrulamalı Süreç Hunisi"
          altBaslik={
            huniSekme === "ilan"
              ? "Aynı emlak_id kümesinin aşama bazlı etkileşim ve kapanış dağılımı"
              : "Randevu ve AI müşteri taleplerinin operasyonel durum akışı"
          }
          eylem={
            <div className="inline-flex rounded-full border border-cizgi-koyu bg-yuzey-alt p-0.5">
              <button
                type="button"
                onClick={() => setHuniSekme("ilan")}
                className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold cursor-pointer ${
                  huniSekme === "ilan"
                    ? "bg-white text-metin shadow-xs"
                    : "text-metin-silik"
                }`}
              >
                İlan Kohortu
              </button>
              <button
                type="button"
                onClick={() => setHuniSekme("operasyon")}
                className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold cursor-pointer ${
                  huniSekme === "operasyon"
                    ? "bg-white text-metin shadow-xs"
                    : "text-metin-silik"
                }`}
              >
                Randevu &amp; Talep
              </button>
            </div>
          }
          dipnot={
            huniSekme === "ilan"
              ? "Metodoloji: Her aşama aynı emlak_id kümesinin alt kümesidir; anonim görüntülenme sayıları sözleşmelere bölünmez."
              : "Randevu durum makinesi (talep → onay → tamamlandı) ve AI talep eşleşme akışı doğrudan tablo durumlarından hesaplanır."
          }
          buyutulmusIcerik={
            <EChart
              option={huniOption}
              height={460}
              ariaLabel="Süreç hunisi detaylı görünüm"
            />
          }
        >
          <EChart
            option={huniOption}
            height={300}
            ariaLabel="Kohort doğrulamalı süreç hunisi"
          />
        </GrafikKarti>
      </div>

      {/* 5. FİYATLANDIRMA ZEKÂSI (SCATTER PLOT) + PORTFÖY KOMPOZİSYONU (TREEMAP) */}
      <div className="grid gap-5 xl:grid-cols-2">
        <GrafikKarti
          baslik="Portföy Fiyatlandırma Zekâsı (Fiyat / m²)"
          altBaslik={`${seciliKonumEtiketi} · ${ISLEM_TURU[aktifScatterIslem]} ilanlarda metrekare bazlı dağılım`}
          eylem={
            islemFiltre === "tumu" ? (
              <div className="inline-flex rounded-full border border-cizgi-koyu bg-yuzey-alt p-0.5">
                {(["kiralik", "satilik"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setScatterIslem(t)}
                    className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold cursor-pointer ${
                      aktifScatterIslem === t
                        ? "bg-white text-metin shadow-xs"
                        : "text-metin-silik"
                    }`}
                  >
                    {ISLEM_TURU[t]}
                  </button>
                ))}
              </div>
            ) : undefined
          }
          dipnot={
            scatterAnalizi.yeterliEmsal
              ? `Portföy içi medyan: ${tamTL(scatterAnalizi.medyanBirim)}/m² (n=${scatterAnalizi.adet}). Kırmızı: +%15 üstü · Yeşil: -%15 altı. Piyasa ekspertiz değerlemesi değildir.`
              : `Bu filtrede ${scatterAnalizi.adet} ilan bulunuyor — emsal medyan çizgisi en az 3 ilan olduğunda hesaplanır. Her noktaya tıklayarak ilana geçebilirsiniz.`
          }
          buyutulmusIcerik={
            <EChart
              option={scatterAnalizi.option}
              height={500}
              ariaLabel="Fiyat metrekare dağılımı detaylı görünüm"
              onClick={scatterTikla}
            />
          }
        >
          {scatterAnalizi.adet === 0 ? (
            <p className="py-16 text-center text-[13.5px] text-metin-silik">
              Bu ilçe ve işlem türünde fiyatlandırma karşılaştırması için ilan bulunamadı.
            </p>
          ) : (
            <EChart
              option={scatterAnalizi.option}
              height={320}
              ariaLabel="Portföy fiyatlandırma dağılım grafiği"
              onClick={scatterTikla}
            />
          )}
        </GrafikKarti>

        <GrafikKarti
          baslik="Portföy Kompozisyonu (Treemap)"
          altBaslik="İlçe ve emlak türüne göre portföy yoğunluğu — tıklayarak filtreleyin"
          eylem={
            <div className="inline-flex rounded-full border border-cizgi-koyu bg-yuzey-alt p-0.5">
              {(
                [
                  { id: "adet", etiket: "Adet" },
                  { id: "hacim", etiket: "Hacim (₺)" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setTreemapMetrik(m.id)}
                  className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold cursor-pointer ${
                    treemapMetrik === m.id
                      ? "bg-white text-metin shadow-xs"
                      : "text-metin-silik"
                  }`}
                >
                  {m.etiket}
                </button>
              ))}
            </div>
          }
          dipnot="Herhangi bir ilçe bloğuna tıklamak harita, fırsat matrisi, scatter ve alt tabloyu aynı ilçeye senkronize eder."
          buyutulmusIcerik={
            <EChart
              option={treemapOption}
              height={500}
              ariaLabel="Portföy kompozisyonu treemap detaylı görünüm"
              onClick={treemapTikla}
            />
          }
        >
          <EChart
            option={treemapOption}
            height={320}
            ariaLabel="Portföy kompozisyonu treemap"
            onClick={treemapTikla}
          />
        </GrafikKarti>
      </div>

      {/* 6. CROSS-FILTERED ALTTA YATAN İLANLAR DRILL-THROUGH TABLOSU */}
      <section className="rounded-2xl border border-cizgi-koyu bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cizgi px-5 py-4">
          <div>
            <h2 className="font-display text-[15.5px] font-bold text-metin">
              En Yüksek Etkileşimli İlanlar ·{" "}
              <span className="text-marka-600">{seciliKonumEtiketi}</span>
            </h2>
            <p className="text-[12.5px] text-metin-silik">
              Görüntülenme, kaydetme ve randevu ilgisine göre seçili filtrenin öne çıkan portföy kayıtları
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/panel/talep-analizi"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-vurgu-100 px-3.5 text-[12.5px] font-semibold text-vurgu-600 hover:bg-vurgu-500 hover:text-white transition-colors"
            >
              <Sparkles className="size-3.5" />
              Portföy Boşluğu Matrisi
            </Link>
            <Link
              href="/panel/emlaklar"
              className="inline-flex h-9 items-center rounded-lg border border-cizgi-koyu px-3.5 text-[12.5px] font-semibold text-metin hover:border-metin"
            >
              Tüm Portföy →
            </Link>
          </div>
        </div>

        {ilgiGorenFiltreli.length === 0 ? (
          <p className="px-5 py-10 text-center text-[13.5px] text-metin-silik">
            Seçili cross-filter kriterine uyan aktif ilan bulunamadı.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13.5px] border-collapse">
              <thead>
                <tr className="bg-yuzey-alt text-left text-[11.5px] uppercase tracking-[0.04em] text-metin-silik border-b border-cizgi">
                  <th className="px-5 py-3 font-semibold">İlan</th>
                  <th className="px-4 py-3 font-semibold">Konum &amp; Nitelik</th>
                  <th className="px-4 py-3 font-semibold text-right">Fiyat / m²</th>
                  <th className="px-4 py-3 font-semibold text-right">Etkileşim</th>
                  <th className="px-5 py-3 font-semibold text-right">Durum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cizgi">
                {ilgiGorenFiltreli.map((e) => (
                  <tr key={e.id} className="hover:bg-yuzey-alt/70 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-lg bg-yuzey-alt">
                          <Image
                            src={tekFotoCoz(null, e.id, e.emlak_turu, 0, e.baslik)}
                            alt=""
                            fill
                            sizes="56px"
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/panel/emlaklar/${e.id}`}
                            className="font-semibold text-metin hover:text-marka-600 line-clamp-1"
                          >
                            {e.baslik}
                          </Link>
                          <p className="rakam text-[11.5px] text-metin-silik">
                            #{e.ilan_no} · {ISLEM_TURU[e.islem_turu]} · {EMLAK_TURU[e.emlak_turu]}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-metin-ikincil">
                      <span className="font-medium text-metin">
                        {e.ilce}
                        <span className="font-normal text-metin-silik"> / {e.il}</span>
                      </span>
                      <span className="rakam block text-[12px] text-metin-silik">
                        {e.oda_sayisi} · {e.m2_brut} m²
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <p className="rakam font-semibold text-metin">{tamTL(e.fiyat)}</p>
                      <p className="rakam text-[11.5px] text-metin-silik">
                        {e.m2_brut > 0 ? `${tamTL(Math.round(e.fiyat / e.m2_brut))}/m²` : "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap rakam text-[12px] text-metin-ikincil">
                      <span className="font-semibold text-metin">{e.goruntulenme}</span> görüntülenme
                      <span className="block text-metin-silik">
                        {e.favori} favori · {e.randevu} randevu
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <Rozet ton={durumTonu(e.durum)}>{EMLAK_DURUMU[e.durum]}</Rozet>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
