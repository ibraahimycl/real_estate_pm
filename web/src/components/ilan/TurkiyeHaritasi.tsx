"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Crosshair,
  Globe,
  Grid2x2,
  Layers,
  Minus,
  Plus,
  TrainFront,
  X,
} from "lucide-react";
import type LType from "leaflet";
import { EMLAK_TURU, ISLEM_TURU } from "@/lib/etiketler";
import { para } from "@/lib/bicim";
import { ilanGaleriFotograflari } from "@/lib/fotograf";
import { METRO_ISTASYONLARI } from "@/lib/metrolar";
import {
  TURKIYE_MERKEZ,
  TURKIYE_SINIRLARI,
  konumKoordinati,
} from "@/lib/turkiye";
import type { CevrePoi } from "@/app/api/turkiye/cevre/route";
import type { IlanPublic } from "@/types/database";

function kisaFiyat(fiyat: number): string {
  if (fiyat >= 1_000_000) {
    const m = fiyat / 1_000_000;
    return `₺${m.toFixed(m % 1 === 0 ? 0 : 2).replace(".", ",")}M`;
  }
  if (fiyat >= 1_000) {
    return `₺${Math.round(fiyat / 1_000)}B`;
  }
  return `₺${fiyat}`;
}

const POI_HARF: Record<CevrePoi["kategori"], string> = {
  ulasim: "U",
  saglik: "S",
  egitim: "E",
  yasam: "P",
};

const METRO_IKON_HTML = `<div class="eyp-poi-pin eyp-poi-pin--metro" aria-label="Metro">M</div>`;

const YARICAP_SECENEKLERI = [5, 25, 75, 150];

/**
 * Airbnb + Zillow tarzı etkileşimli Türkiye haritası (Leaflet).
 * - Sokak (OpenStreetMap) ↔ Uydu (Esri World Imagery) katman geçişi
 * - Zillow tarzı "Yarıçapla Ara" (haritada nokta seçip yarıçap içi ilan filtreleme)
 * - Yakın çevre POI katmanı (Metro, Hastane, Okul, Park) ve Parsel sınırı görünümü
 */
export function TurkiyeHaritasi({
  ilanlar,
  vurguluId,
  onPinHover,
  yaricapDestekli = false,
  yaricapMerkez = null,
  yaricapKm = 50,
  onYaricapDegis,
  poiNoktalari,
  parselEtiketi,
}: {
  ilanlar: IlanPublic[];
  vurguluId: string | null;
  onPinHover?: (id: string | null) => void;
  yaricapDestekli?: boolean;
  yaricapMerkez?: [number, number] | null;
  yaricapKm?: number;
  onYaricapDegis?: (merkez: [number, number] | null, km: number) => void;
  poiNoktalari?: CevrePoi[];
  parselEtiketi?: { ada: number; parsel: number };
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LType.Map | null>(null);
  const leafletRef = useRef<typeof LType | null>(null);
  const markersRef = useRef<Map<string, LType.Marker>>(new Map());
  const poiMarkersRef = useRef<LType.Marker[]>([]);
  const metroMarkersRef = useRef<LType.Marker[]>([]);
  const tileLayerRef = useRef<LType.LayerGroup | null>(null);
  const yaricapLayerRef = useRef<LType.LayerGroup | null>(null);
  const parselLayerRef = useRef<LType.LayerGroup | null>(null);

  const onPinHoverRef = useRef(onPinHover);
  const onYaricapRef = useRef(onYaricapDegis);
  const yaricapCizimRef = useRef(false);
  const yaricapKmRef = useRef(yaricapKm);

  const [seciliId, setSeciliId] = useState<string | null>(null);
  const [haritaHazir, setHaritaHazir] = useState(false);
  const [katman, setKatman] = useState<"sokak" | "uydu">("sokak");
  const [yaricapCizimModu, setYaricapCizimModu] = useState(false);
  const [parselAcik, setParselAcik] = useState(false);
  const [metrolarAcik, setMetrolarAcik] = useState(true);
  const [haritaZoom, setHaritaZoom] = useState(6);

  useEffect(() => {
    onPinHoverRef.current = onPinHover;
    onYaricapRef.current = onYaricapDegis;
    yaricapCizimRef.current = yaricapCizimModu;
    yaricapKmRef.current = yaricapKm;
  }, [onPinHover, onYaricapDegis, yaricapCizimModu, yaricapKm]);

  const seciliIlan = ilanlar.find((i) => i.id === seciliId) ?? null;

  const pinler = useMemo(() => {
    const sayac = new Map<string, number>();
    return ilanlar.map((ilan) => {
      const anahtar = `${ilan.il}|${ilan.ilce}`.toLocaleLowerCase("tr-TR");
      const sira = sayac.get(anahtar) ?? 0;
      sayac.set(anahtar, sira + 1);
      return {
        ilan,
        koordinat: konumKoordinati(ilan.il, ilan.ilce, sira),
      };
    });
  }, [ilanlar]);

  const benzersizIlSayisi = useMemo(
    () => new Set(ilanlar.map((i) => i.il).filter(Boolean)).size,
    [ilanlar],
  );

  // 1) Leaflet haritasını tarayıcıda başlat
  useEffect(() => {
    let iptal = false;
    let observer: ResizeObserver | null = null;
    const el = containerRef.current;
    const markers = markersRef.current;
    if (!el) return;

    import("leaflet").then((mod) => {
      if (iptal || !el) return;
      const L = mod.default;
      leafletRef.current = L;

      const map = L.map(el, {
        center: TURKIYE_MERKEZ,
        zoom: 6,
        minZoom: 5,
        maxZoom: 18,
        zoomControl: false,
        scrollWheelZoom: true,
        maxBounds: [
          [34.5, 24.0],
          [43.5, 46.5],
        ],
      });

      tileLayerRef.current = L.layerGroup().addTo(map);
      yaricapLayerRef.current = L.layerGroup().addTo(map);
      parselLayerRef.current = L.layerGroup().addTo(map);

      map.on("click", (ev: LType.LeafletMouseEvent) => {
        if (!yaricapCizimRef.current) return;
        onYaricapRef.current?.([ev.latlng.lat, ev.latlng.lng], yaricapKmRef.current);
        setYaricapCizimModu(false);
      });

      map.on("zoomend", () => {
        setHaritaZoom(map.getZoom());
      });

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
      markers.clear();
      poiMarkersRef.current = [];
      metroMarkersRef.current = [];
      tileLayerRef.current = null;
      yaricapLayerRef.current = null;
      parselLayerRef.current = null;
      setHaritaHazir(false);
    };
  }, []);

  // 2) Sokak ↔ Uydu altlık katmanını yönet
  useEffect(() => {
    const L = leafletRef.current;
    const grup = tileLayerRef.current;
    if (!haritaHazir || !L || !grup) return;

    grup.clearLayers();
    if (katman === "uydu") {
      L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
          attribution: "&copy; Esri World Imagery",
          maxZoom: 18,
        },
      ).addTo(grup);
      L.tileLayer(
        "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
        {
          maxZoom: 18,
          opacity: 0.85,
        },
      ).addTo(grup);
    } else {
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
        maxZoom: 19,
      }).addTo(grup);
    }
  }, [haritaHazir, katman]);

  // 3) İlan pinlerini güncelle ve haritayı odakla
  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!haritaHazir || !map || !L) return;

    for (const marker of markersRef.current.values()) {
      marker.remove();
    }
    markersRef.current.clear();

    for (const { ilan, koordinat } of pinler) {
      const icon = L.divIcon({
        className: "eyp-pin-kapsayici",
        html: `<div class="eyp-fiyat-pin">${kisaFiyat(ilan.fiyat)}</div>`,
        iconSize: [0, 0],
      });

      const marker = L.marker(koordinat, { icon }).addTo(map);
      marker.on("click", () => {
        setSeciliId((prev) => (prev === ilan.id ? null : ilan.id));
      });
      marker.on("mouseover", () => onPinHoverRef.current?.(ilan.id));
      marker.on("mouseout", () => onPinHoverRef.current?.(null));

      markersRef.current.set(ilan.id, marker);
    }

    if (yaricapMerkez) return; // Yarıçap aktifken odak yarıçapa ait

    if (pinler.length === 1) {
      map.setView(pinler[0].koordinat, parselAcik ? 16 : 13, { animate: false });
    } else if (pinler.length > 1) {
      const bounds = L.latLngBounds(pinler.map((p) => p.koordinat));
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 12, animate: false });
    } else {
      map.fitBounds(TURKIYE_SINIRLARI, { padding: [20, 20], animate: false });
    }
  }, [haritaHazir, pinler, yaricapMerkez, parselAcik]);

  // 4) Hover / aktif pin vurgusu
  useEffect(() => {
    for (const [id, marker] of markersRef.current.entries()) {
      const aktif = id === vurguluId || id === seciliId;
      const el = marker.getElement()?.querySelector(".eyp-fiyat-pin");
      if (el) {
        el.classList.toggle("eyp-fiyat-pin--aktif", aktif);
      }
      marker.setZIndexOffset(aktif ? 1000 : 0);
    }
  }, [vurguluId, seciliId, haritaHazir, pinler]);

  // 5) Yarıçap çemberini çiz
  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    const grup = yaricapLayerRef.current;
    if (!haritaHazir || !map || !L || !grup) return;

    grup.clearLayers();
    if (!yaricapMerkez) return;

    const circle = L.circle(yaricapMerkez, {
      radius: yaricapKm * 1000,
      color: "#006AFF",
      weight: 2.5,
      fillColor: "#006AFF",
      fillOpacity: 0.12,
      dashArray: "6 6",
    }).addTo(grup);

    L.circleMarker(yaricapMerkez, {
      radius: 6,
      color: "#FFFFFF",
      weight: 2,
      fillColor: "#006AFF",
      fillOpacity: 1,
    }).addTo(grup);

    map.fitBounds(circle.getBounds(), { padding: [36, 36], animate: true });
  }, [haritaHazir, yaricapMerkez, yaricapKm]);

  // 6) Yakın çevre POI pinleri (İlan detay sayfası için canlı OSM verisi)
  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!haritaHazir || !map || !L) return;

    for (const m of poiMarkersRef.current) m.remove();
    poiMarkersRef.current = [];

    if (!poiNoktalari?.length) return;

    for (const poi of poiNoktalari) {
      const metroMu = poi.kategori === "ulasim" && poi.altTur === "Raylı Sistem";
      const icon = L.divIcon({
        className: "eyp-pin-kapsayici",
        html: metroMu
          ? METRO_IKON_HTML
          : `<div class="eyp-poi-pin eyp-poi-pin--${poi.kategori}">${POI_HARF[poi.kategori]}</div>`,
        iconSize: [0, 0],
      });
      const marker = L.marker([poi.lat, poi.lng], {
        icon,
        zIndexOffset: metroMu ? 260 : 200,
      }).addTo(map);
      marker.bindTooltip(
        `${metroMu ? "🚇 " : ""}${poi.ad} · ${poi.mesafeMetre}m (${poi.yurumeDk} dk)`,
        { direction: "top", offset: [0, -10] },
      );
      poiMarkersRef.current.push(marker);
    }
  }, [haritaHazir, poiNoktalari]);

  // 6b) Vitrin haritası için büyükşehir metro istasyonları katmanı (zoom >= 10)
  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!haritaHazir || !map || !L) return;

    for (const m of metroMarkersRef.current) m.remove();
    metroMarkersRef.current = [];

    if (!metrolarAcik || (poiNoktalari && poiNoktalari.length > 0) || haritaZoom < 10) {
      return;
    }

    for (const istasyon of METRO_ISTASYONLARI) {
      const icon = L.divIcon({
        className: "eyp-pin-kapsayici",
        html: METRO_IKON_HTML,
        iconSize: [0, 0],
      });
      const marker = L.marker([istasyon.lat, istasyon.lng], {
        icon,
        zIndexOffset: 240,
      }).addTo(map);
      marker.bindTooltip(`🚇 ${istasyon.ad} · ${istasyon.hat}`, {
        direction: "top",
        offset: [0, -10],
      });
      metroMarkersRef.current.push(marker);
    }
  }, [haritaHazir, metrolarAcik, haritaZoom, poiNoktalari]);

  // 7) Kadastral Parsel Poligonu Katmanı (İlan detayında Ada/Parsel görünümü)
  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    const grup = parselLayerRef.current;
    if (!haritaHazir || !map || !L || !grup) return;

    grup.clearLayers();
    if (!parselAcik || !parselEtiketi || pinler.length !== 1) return;

    const [lat, lng] = pinler[0].koordinat;
    const dLat = 0.00042;
    const dLng = 0.00055;
    const poligon = L.polygon(
      [
        [lat + dLat, lng - dLng * 0.85],
        [lat + dLat * 0.9, lng + dLng],
        [lat - dLat * 0.95, lng + dLng * 0.85],
        [lat - dLat, lng - dLng],
      ],
      {
        color: "#F59E0B",
        weight: 2.5,
        fillColor: "#FBBF24",
        fillOpacity: 0.24,
      },
    ).addTo(grup);

    poligon.bindTooltip(
      `Ada ${parselEtiketi.ada} / Parsel ${parselEtiketi.parsel} (Temsili kadastral odak)`,
      { sticky: true },
    );

    map.setView([lat, lng], 16, { animate: true });
  }, [haritaHazir, parselAcik, parselEtiketi, pinler]);

  function turkiyeGeneliGoster() {
    setYaricapCizimModu(false);
    onYaricapRef.current?.(null, yaricapKm);
    mapRef.current?.fitBounds(TURKIYE_SINIRLARI, {
      padding: [20, 20],
      animate: true,
    });
  }

  const konumEtiketi = yaricapMerkez
    ? `${yaricapKm} km yarıçap · ${ilanlar.length} ilan`
    : benzersizIlSayisi === 1 && ilanlar[0]?.il
      ? `${ilanlar[0].il} · ${ilanlar.length} ilan`
      : `Türkiye · ${ilanlar.length} ilan`;

  return (
    <div
      className={`eyp-harita-vitrin ${
        katman === "uydu" ? "eyp-harita-uydu" : ""
      } relative isolate h-full min-h-[340px] w-full overflow-hidden rounded-2xl border border-cizgi-koyu bg-[#edf2f7]`}
    >
      <div
        ref={containerRef}
        className={`h-full w-full ${yaricapCizimModu ? "cursor-crosshair" : ""}`}
      />

      {/* Üst Sol Harita Özet & Yarıçap Çizim Çubuğu */}
      <div className="absolute top-3.5 left-3.5 z-[400] flex max-w-[calc(100%-190px)] flex-col items-start gap-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="pointer-events-none rounded-full border border-black/10 bg-white/95 px-3 py-1.5 text-[12px] font-semibold text-metin shadow-[0_2px_8px_rgba(0,0,0,0.12)] backdrop-blur-xs">
            <span className="rakam">{konumEtiketi}</span>
          </div>

          {!poiNoktalari?.length && (
            <button
              type="button"
              onClick={() => setMetrolarAcik((v) => !v)}
              title={
                haritaZoom < 10
                  ? "Metro istasyonları şehre yakınlaşınca (zoom ≥ 10) görünür"
                  : "Metro istasyonlarını göster/gizle"
              }
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12px] font-semibold shadow-xs transition-all cursor-pointer ${
                metrolarAcik
                  ? "border-[#dc2626] bg-[#dc2626] text-white"
                  : "border-black/10 bg-white/95 text-metin hover:bg-white"
              }`}
            >
              <TrainFront className="size-3.5" />
              <span>Metrolar</span>
            </button>
          )}

          {yaricapDestekli && (
            <button
              type="button"
              onClick={() => {
                if (yaricapMerkez) {
                  onYaricapDegis?.(null, yaricapKm);
                  setYaricapCizimModu(false);
                } else {
                  setYaricapCizimModu((v) => !v);
                }
              }}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12px] font-semibold shadow-xs transition-all cursor-pointer ${
                yaricapCizimModu || yaricapMerkez
                  ? "border-marka-600 bg-marka-600 text-white"
                  : "border-black/10 bg-white/95 text-metin hover:bg-white"
              }`}
            >
              <Crosshair className="size-3.5" />
              <span>
                {yaricapMerkez
                  ? "Yarıçapı Kaldır"
                  : yaricapCizimModu
                    ? "Haritada Nokta Seç…"
                    : "Yarıçapla Ara"}
              </span>
            </button>
          )}
        </div>

        {yaricapDestekli && (yaricapCizimModu || yaricapMerkez) && (
          <div className="inline-flex items-center rounded-full border border-black/10 bg-white/95 p-0.5 shadow-xs">
            {YARICAP_SECENEKLERI.map((km) => (
              <button
                key={km}
                type="button"
                onClick={() => {
                  if (yaricapMerkez) {
                    onYaricapDegis?.(yaricapMerkez, km);
                  } else {
                    onYaricapDegis?.(null, km);
                  }
                }}
                className={`rakam rounded-full px-2.5 py-0.5 text-[11px] font-semibold cursor-pointer ${
                  yaricapKm === km
                    ? "bg-metin text-white"
                    : "text-metin-ikincil hover:text-metin"
                }`}
              >
                {km} km
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Sağ Üst Harita Kontrolleri (Uydu / Parsel / Türkiye / Yakınlaştır) */}
      <div className="absolute top-3.5 right-3.5 z-[400] flex flex-col items-end gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setKatman((k) => (k === "sokak" ? "uydu" : "sokak"))}
            title="Uydu / Sokak görünümü değiştir"
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-[12px] font-semibold shadow-[0_2px_8px_rgba(0,0,0,0.14)] transition-colors cursor-pointer ${
              katman === "uydu"
                ? "border-marka-600 bg-marka-600 text-white"
                : "border-black/10 bg-white/95 text-metin hover:bg-white"
            }`}
          >
            <Layers className="size-3.5" />
            <span>{katman === "uydu" ? "Sokak" : "Uydu"}</span>
          </button>

          {parselEtiketi && (
            <button
              type="button"
              onClick={() => {
                const yeni = !parselAcik;
                setParselAcik(yeni);
                if (yeni) setKatman("uydu");
              }}
              title="Ada / Parsel odağını aç"
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-[12px] font-semibold shadow-[0_2px_8px_rgba(0,0,0,0.14)] transition-colors cursor-pointer ${
                parselAcik
                  ? "border-amber-500 bg-amber-500 text-white"
                  : "border-black/10 bg-white/95 text-metin hover:bg-white"
              }`}
            >
              <Grid2x2 className="size-3.5" />
              <span>Parsel</span>
            </button>
          )}

          <button
            type="button"
            onClick={turkiyeGeneliGoster}
            title="Tüm Türkiye görünümü"
            aria-label="Tüm Türkiye görünümü"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-black/10 bg-white/95 px-3 text-[12px] font-semibold text-metin shadow-[0_2px_8px_rgba(0,0,0,0.14)] hover:bg-white cursor-pointer"
          >
            <Globe className="size-3.5 text-marka-600" />
            <span className="hidden sm:inline">Türkiye</span>
          </button>
        </div>

        <div className="flex flex-col overflow-hidden rounded-xl border border-black/10 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.14)]">
          <button
            type="button"
            onClick={() => mapRef.current?.zoomIn()}
            aria-label="Haritayı yakınlaştır"
            className="grid size-9 place-items-center text-metin hover:bg-yuzey-alt border-b border-cizgi cursor-pointer"
          >
            <Plus className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => mapRef.current?.zoomOut()}
            aria-label="Haritayı uzaklaştır"
            className="grid size-9 place-items-center text-metin hover:bg-yuzey-alt cursor-pointer"
          >
            <Minus className="size-4" />
          </button>
        </div>
      </div>

      {/* Seçili Pin Önizleme Kartı */}
      {seciliIlan && (
        <div className="absolute bottom-4 left-4 right-4 z-[450] mx-auto max-w-[330px] overflow-hidden rounded-2xl border border-cizgi bg-white shadow-[0_8px_28px_rgba(0,0,0,0.22)]">
          <button
            type="button"
            onClick={() => setSeciliId(null)}
            aria-label="Önizlemeyi kapat"
            className="absolute top-2.5 right-2.5 z-10 grid size-7 place-items-center rounded-full bg-white/95 text-metin shadow-sm hover:bg-white cursor-pointer"
          >
            <X className="size-4" />
          </button>
          <Link href={`/ilan/${seciliIlan.id}`} className="block group">
            <div className="relative aspect-[16/10] w-full bg-yuzey-alt">
              <Image
                src={
                  ilanGaleriFotograflari({
                    id: seciliIlan.id,
                    ilanNo: seciliIlan.ilan_no,
                    baslik: seciliIlan.baslik,
                    emlakTuru: seciliIlan.emlak_turu,
                    kapakFoto: seciliIlan.kapak_foto,
                  })[0]
                }
                alt={seciliIlan.baslik}
                fill
                sizes="330px"
                className="object-cover"
                unoptimized
              />
              <span className="absolute top-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-metin">
                {ISLEM_TURU[seciliIlan.islem_turu]} · {EMLAK_TURU[seciliIlan.emlak_turu]}
              </span>
            </div>
            <div className="p-3.5">
              <p className="rakam font-display text-[17px] font-extrabold text-metin">
                {para(seciliIlan.fiyat)}
                {seciliIlan.islem_turu === "kiralik" && (
                  <span className="text-[12px] font-medium text-metin-silik"> / ay</span>
                )}
              </p>
              <p className="mt-0.5 line-clamp-1 text-[13px] font-semibold text-metin group-hover:underline">
                {seciliIlan.baslik}
              </p>
              <p className="rakam mt-0.5 text-[12px] text-metin-silik">
                {seciliIlan.oda_sayisi} · {seciliIlan.m2_brut} m² · {seciliIlan.ilce} / {seciliIlan.il}
              </p>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}
