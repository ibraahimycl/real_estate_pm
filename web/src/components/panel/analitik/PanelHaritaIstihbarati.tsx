"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Globe, Layers, Minus, Plus, PlusCircle, X } from "lucide-react";
import type LType from "leaflet";
import { tamTL } from "@/components/grafik/echartsTheme";
import {
  TURKIYE_MERKEZ,
  TURKIYE_SINIRLARI,
  konumKoordinati,
} from "@/lib/turkiye";

export type IlceIstihbarat = {
  il: string;
  ilce: string;
  aktifPortfoy: number;
  sonucsuzArama: number;
  aktifTalep: number;
  talepBaskisi: number;
  ortFiyatM2: number | null;
  toplamGoruntulenme: number;
};

export type IlIstihbarat = {
  il: string;
  aktifPortfoy: number;
  sonucsuzArama: number;
  aktifTalep: number;
  talepBaskisi: number;
  ortFiyatM2: number | null;
  toplamGoruntulenme: number;
};

function htmlKacis(metin: string): string {
  return metin
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Türkiye Arz–Talep İstihbarat Haritası (Leaflet + CartoDB Positron).
 * 81 il ve ilçelerde aktif portföy (mavi) ve karşılanamayan talep baskısı (kırmızı) birlikte görünür.
 * İl veya ilçeye tıklamak tüm yönetim paneli grafiklerini ve tablolarını anlık cross-filter eder.
 */
export function PanelHaritaIstihbarati({
  iller,
  ilceler,
  seciliIl,
  seciliIlce,
  onIlSec,
  onIlceSec,
  yukseklik = 360,
}: {
  iller: IlIstihbarat[];
  ilceler: IlceIstihbarat[];
  seciliIl: string | null;
  seciliIlce: string | null;
  onIlSec: (il: string | null) => void;
  onIlceSec: (ilce: string | null) => void;
  yukseklik?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LType.Map | null>(null);
  const leafletRef = useRef<typeof LType | null>(null);
  const tileLayerRef = useRef<LType.LayerGroup | null>(null);
  const markersRef = useRef<LType.Marker[]>([]);
  const onIlSecRef = useRef(onIlSec);
  const onIlceSecRef = useRef(onIlceSec);

  const [gorunum, setGorunum] = useState<"ilce" | "il">(() =>
    iller.length > 1 && !seciliIl ? "il" : "ilce",
  );
  const [katman, setKatman] = useState<"sokak" | "uydu">("sokak");
  const [haritaHazir, setHaritaHazir] = useState(false);

  // Kullanıcı üst filtreden veya haritadan bir il seçtiğinde ilçe detayına otomatik odaklan
  const etkinGorunum: "ilce" | "il" = seciliIl ? "ilce" : gorunum;

  useEffect(() => {
    onIlSecRef.current = onIlSec;
    onIlceSecRef.current = onIlceSec;
  }, [onIlSec, onIlceSec]);

  // Gösterilecek ilçe listesi (bir il seçiliyse o ilin ilçeleri)
  const gorunenIlceler = useMemo(
    () => (seciliIl ? ilceler.filter((i) => i.il === seciliIl) : ilceler),
    [ilceler, seciliIl],
  );

  // Harita başlatma (CartoDB Positron — temiz analitik altlık)
  useEffect(() => {
    let iptal = false;
    let observer: ResizeObserver | null = null;
    const el = containerRef.current;
    if (!el) return;

    import("leaflet").then((mod) => {
      if (iptal || !el) return;
      const L = mod.default;
      leafletRef.current = L;

      const map = L.map(el, {
        center: TURKIYE_MERKEZ,
        zoom: 6,
        minZoom: 5,
        maxZoom: 15,
        zoomControl: false,
        scrollWheelZoom: true,
        maxBounds: [
          [34.5, 24.0],
          [43.5, 46.5],
        ],
      });

      tileLayerRef.current = L.layerGroup().addTo(map);

      mapRef.current = map;
      setHaritaHazir(true);

      observer = new ResizeObserver(() => {
        map.invalidateSize();
      });
      observer.observe(el);
    });

    return () => {
      iptal = true;
      observer?.disconnect();
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      tileLayerRef.current = null;
      markersRef.current = [];
      setHaritaHazir(false);
    };
  }, []);

  // Sokak ↔ Uydu katmanı geçişi
  useEffect(() => {
    const L = leafletRef.current;
    const grup = tileLayerRef.current;
    if (!haritaHazir || !L || !grup) return;

    grup.clearLayers();
    if (katman === "uydu") {
      L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        { attribution: "&copy; Esri World Imagery", maxZoom: 18 },
      ).addTo(grup);
      L.tileLayer(
        "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
        { maxZoom: 18, opacity: 0.85 },
      ).addTo(grup);
    } else {
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
        maxZoom: 19,
      }).addTo(grup);
    }
  }, [haritaHazir, katman]);

  // Pinleri ve kamera odağını güncelle
  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!haritaHazir || !map || !L) return;

    for (const marker of markersRef.current) {
      marker.remove();
    }
    markersRef.current = [];

    const noktalar: [number, number][] = [];

    if (etkinGorunum === "il") {
      for (const p of iller) {
        const koordinat = konumKoordinati(p.il);
        noktalar.push(koordinat);
        const secili = seciliIl === p.il;
        const yuksekFirsat = p.talepBaskisi >= 6 && p.aktifPortfoy <= 3;

        const siniflar = [
          "eyp-istihbarat-pin",
          yuksekFirsat && !secili ? "eyp-istihbarat-pin--firsat" : "",
          secili ? "eyp-istihbarat-pin--aktif" : "",
        ]
          .filter(Boolean)
          .join(" ");

        const talepHtml =
          p.talepBaskisi > 0
            ? `<span class="eyp-rozet-kirmizi" title="Talep baskısı">${p.talepBaskisi}</span>`
            : "";

        const icon = L.divIcon({
          className: "eyp-pin-kapsayici",
          html: `<div class="${siniflar}"><span>${htmlKacis(p.il)}</span><span class="eyp-rozet-mavi" title="Aktif portföy">${p.aktifPortfoy}</span>${talepHtml}</div>`,
          iconSize: [0, 0],
        });

        const marker = L.marker(koordinat, {
          icon,
          zIndexOffset: secili ? 1000 : yuksekFirsat ? 500 : 0,
        }).addTo(map);

        marker.on("click", () => {
          onIlSecRef.current(secili ? null : p.il);
        });

        markersRef.current.push(marker);
      }

      map.fitBounds(TURKIYE_SINIRLARI, { padding: [22, 22], animate: false });
      return;
    }

    // İlçe Detayı görünümü
    const sayac = new Map<string, number>();
    for (const d of gorunenIlceler) {
      const anahtar = `${d.il}|${d.ilce}`.toLocaleLowerCase("tr-TR");
      const sira = sayac.get(anahtar) ?? 0;
      sayac.set(anahtar, sira + 1);
      const koordinat = konumKoordinati(d.il, d.ilce, sira);
      noktalar.push(koordinat);

      const secili = seciliIlce === d.ilce;
      const yuksekFirsat = d.talepBaskisi >= 6 && d.aktifPortfoy <= 3;

      const siniflar = [
        "eyp-istihbarat-pin",
        yuksekFirsat && !secili ? "eyp-istihbarat-pin--firsat" : "",
        secili ? "eyp-istihbarat-pin--aktif" : "",
      ]
        .filter(Boolean)
        .join(" ");

      const talepHtml =
        d.talepBaskisi > 0
          ? `<span class="eyp-rozet-kirmizi" title="Sonuçsuz arama + aktif talep">${d.talepBaskisi}</span>`
          : "";

      const icon = L.divIcon({
        className: "eyp-pin-kapsayici",
        html: `<div class="${siniflar}"><span>${htmlKacis(d.ilce)}</span><span class="eyp-rozet-mavi" title="Aktif portföy">${d.aktifPortfoy}</span>${talepHtml}</div>`,
        iconSize: [0, 0],
      });

      const marker = L.marker(koordinat, {
        icon,
        zIndexOffset: secili ? 1000 : yuksekFirsat ? 500 : 0,
      }).addTo(map);

      marker.on("click", () => {
        onIlceSecRef.current(secili ? null : d.ilce);
      });

      markersRef.current.push(marker);
    }

    if (noktalar.length === 1) {
      map.setView(noktalar[0], 11, { animate: false });
    } else if (noktalar.length > 1) {
      const bounds = L.latLngBounds(noktalar);
      map.fitBounds(bounds, {
        paddingTopLeft: [24, 68],
        paddingBottomRight: [56, 36],
        maxZoom: 11,
        animate: false,
      });
    } else {
      map.fitBounds(TURKIYE_SINIRLARI, { padding: [22, 22], animate: false });
    }
  }, [haritaHazir, etkinGorunum, iller, gorunenIlceler, seciliIl, seciliIlce]);

  const seciliIlceVerisi = ilceler.find((i) => i.ilce === seciliIlce) ?? null;
  const seciliIlVerisi =
    !seciliIlceVerisi && seciliIl
      ? iller.find((i) => i.il === seciliIl) ?? null
      : null;

  function turkiyeGeneliGoster() {
    onIlSecRef.current(null);
    setGorunum("il");
    mapRef.current?.fitBounds(TURKIYE_SINIRLARI, {
      padding: [22, 22],
      animate: true,
    });
  }

  return (
    <div
      style={{ height: `${yukseklik}px` }}
      className={`eyp-harita-analitik ${
        katman === "uydu" ? "eyp-harita-uydu" : ""
      } relative isolate w-full overflow-hidden rounded-xl border border-cizgi-koyu bg-[#eef2f6] select-none`}
    >
      <div ref={containerRef} className="h-full w-full" />

      {/* Sol Üst Gösterge & İl/İlçe Görünüm Anahtarı */}
      <div className="absolute top-3 left-3 z-[400] flex flex-wrap items-center gap-2">
        <div className="pointer-events-none hidden sm:flex items-center gap-2.5 rounded-full border border-black/10 bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-metin shadow-xs backdrop-blur-xs">
          <span className="inline-flex items-center gap-1">
            <span className="size-2 rounded-full bg-marka-500" />
            Portföy
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="size-2 rounded-full bg-vurgu-500" />
            Talep Boşluğu
          </span>
        </div>

        <div className="inline-flex rounded-full border border-black/10 bg-white/95 p-0.5 text-[11px] font-semibold shadow-xs backdrop-blur-xs">
          <button
            type="button"
            onClick={() => {
              onIlSecRef.current(null);
              setGorunum("il");
            }}
            className={`rounded-full px-2.5 py-1 transition-all cursor-pointer ${
              etkinGorunum === "il"
                ? "bg-marka-600 text-white shadow-xs"
                : "text-metin-ikincil hover:text-metin"
            }`}
          >
            Türkiye ({iller.length} İl)
          </button>
          <button
            type="button"
            onClick={() => setGorunum("ilce")}
            className={`rounded-full px-2.5 py-1 transition-all cursor-pointer ${
              etkinGorunum === "ilce"
                ? "bg-marka-600 text-white shadow-xs"
                : "text-metin-ikincil hover:text-metin"
            }`}
          >
            İlçe Detayı
          </button>
        </div>
      </div>

      {/* Sağ Üst Harita Kontrolleri (Uydu + Türkiye + Yakınlaştır/Uzaklaştır) */}
      <div className="absolute top-3 right-3 z-[400] flex flex-col items-end gap-1.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setKatman((k) => (k === "sokak" ? "uydu" : "sokak"))}
            title="Uydu / Sokak görünümü"
            className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-[11.5px] font-semibold shadow-xs cursor-pointer ${
              katman === "uydu"
                ? "border-marka-600 bg-marka-600 text-white"
                : "border-black/10 bg-white/95 text-metin hover:bg-white"
            }`}
          >
            <Layers className="size-3.5" />
            <span className="hidden sm:inline">{katman === "uydu" ? "Sokak" : "Uydu"}</span>
          </button>

          <button
            type="button"
            onClick={turkiyeGeneliGoster}
            title="Tüm Türkiye görünümü"
            aria-label="Tüm Türkiye görünümü"
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-black/10 bg-white/95 px-2.5 text-[11.5px] font-semibold text-metin shadow-xs hover:bg-white cursor-pointer"
          >
            <Globe className="size-3.5 text-marka-600" />
            <span className="hidden sm:inline">Türkiye</span>
          </button>
        </div>

        <div className="ml-auto flex flex-col overflow-hidden rounded-lg border border-black/10 bg-white/95 shadow-xs">
          <button
            type="button"
            onClick={() => mapRef.current?.zoomIn()}
            aria-label="Haritayı yakınlaştır"
            className="grid size-8 place-items-center text-metin hover:bg-yuzey-alt border-b border-cizgi cursor-pointer"
          >
            <Plus className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => mapRef.current?.zoomOut()}
            aria-label="Haritayı uzaklaştır"
            className="grid size-8 place-items-center text-metin hover:bg-yuzey-alt cursor-pointer"
          >
            <Minus className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Seçili İlçe veya İl İstihbarat Çubuğu (Açık & Yumuşak Tonlu) */}
      {(seciliIlceVerisi || seciliIlVerisi) && (
        <div className="absolute inset-x-3 bottom-3 z-[450] flex flex-wrap items-center justify-between gap-3 rounded-xl border border-marka-200 bg-white/95 px-4 py-3 text-metin shadow-[0_8px_24px_rgba(0,0,0,0.12)] backdrop-blur-md">
          {seciliIlceVerisi ? (
            <>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-[14px] font-bold text-metin">
                    {seciliIlceVerisi.ilce}
                    <span className="font-medium text-metin-silik">
                      {" "}
                      / {seciliIlceVerisi.il}
                    </span>
                  </p>
                  <span className="rounded-full bg-marka-50 border border-marka-100 px-2 py-0.5 text-[10.5px] font-semibold text-marka-600">
                    Cross-filter aktif
                  </span>
                </div>
                <p className="rakam mt-0.5 text-[12px] text-metin-ikincil">
                  {seciliIlceVerisi.aktifPortfoy} aktif ilan ·{" "}
                  <strong className="text-vurgu-600">
                    {seciliIlceVerisi.sonucsuzArama} sonuçsuz arama
                  </strong>{" "}
                  · {seciliIlceVerisi.aktifTalep} aktif talep
                  {seciliIlceVerisi.ortFiyatM2
                    ? ` · Ort. ${tamTL(seciliIlceVerisi.ortFiyatM2)}/m²`
                    : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/panel/emlaklar/yeni?il=${encodeURIComponent(
                    seciliIlceVerisi.il,
                  )}&ilce=${encodeURIComponent(seciliIlceVerisi.ilce)}`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-marka-600 px-3 text-[12px] font-semibold text-white hover:bg-marka-700 transition-colors"
                >
                  <PlusCircle className="size-3.5" />
                  İlan Ekle
                </Link>
                <button
                  type="button"
                  onClick={() => onIlceSec(null)}
                  aria-label="İlçe filtresini kaldır"
                  className="grid size-8 place-items-center rounded-lg border border-cizgi-koyu bg-yuzey-alt text-metin-ikincil hover:text-metin cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>
            </>
          ) : seciliIlVerisi ? (
            <>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-[14px] font-bold text-metin">
                    {seciliIlVerisi.il}
                  </p>
                  <span className="rounded-full bg-marka-50 border border-marka-100 px-2 py-0.5 text-[10.5px] font-semibold text-marka-600">
                    İl filtresi aktif
                  </span>
                </div>
                <p className="rakam mt-0.5 text-[12px] text-metin-ikincil">
                  {seciliIlVerisi.aktifPortfoy} aktif ilan ·{" "}
                  <strong className="text-vurgu-600">
                    {seciliIlVerisi.sonucsuzArama} sonuçsuz arama
                  </strong>{" "}
                  · {seciliIlVerisi.aktifTalep} aktif talep
                  {seciliIlVerisi.ortFiyatM2
                    ? ` · Ort. ${tamTL(seciliIlVerisi.ortFiyatM2)}/m²`
                    : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setGorunum("ilce")}
                  className="inline-flex h-8 items-center rounded-lg border border-cizgi-koyu bg-white px-2.5 text-[12px] font-semibold text-metin hover:border-metin cursor-pointer"
                >
                  İlçeleri Gör
                </button>
                <Link
                  href={`/panel/emlaklar/yeni?il=${encodeURIComponent(seciliIlVerisi.il)}`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-marka-600 px-3 text-[12px] font-semibold text-white hover:bg-marka-700 transition-colors"
                >
                  <PlusCircle className="size-3.5" />
                  İlan Ekle
                </Link>
                <button
                  type="button"
                  onClick={() => onIlSec(null)}
                  aria-label="İl filtresini kaldır"
                  className="grid size-8 place-items-center rounded-lg border border-cizgi-koyu bg-yuzey-alt text-metin-ikincil hover:text-metin cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
