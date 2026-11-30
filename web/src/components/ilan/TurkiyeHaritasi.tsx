"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Globe, Minus, Plus, X } from "lucide-react";
import type LType from "leaflet";
import { EMLAK_TURU, ISLEM_TURU } from "@/lib/etiketler";
import { para } from "@/lib/bicim";
import { ilanGaleriFotograflari } from "@/lib/fotograf";
import {
  TURKIYE_MERKEZ,
  TURKIYE_SINIRLARI,
  konumKoordinati,
} from "@/lib/turkiye";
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

/**
 * Airbnb + Zillow tarzı gerçek etkileşimli Türkiye haritası (Leaflet + CartoDB Voyager).
 * 81 il ve başlıca ilçelerin gerçek coğrafi koordinatlarını kullanır;
 * beyaz kapsül fiyat pinleri, kart hover senkronizasyonu ve önizleme kartı içerir.
 */
export function TurkiyeHaritasi({
  ilanlar,
  vurguluId,
  onPinHover,
}: {
  ilanlar: IlanPublic[];
  vurguluId: string | null;
  onPinHover?: (id: string | null) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LType.Map | null>(null);
  const leafletRef = useRef<typeof LType | null>(null);
  const markersRef = useRef<Map<string, LType.Marker>>(new Map());
  const onPinHoverRef = useRef(onPinHover);

  const [seciliId, setSeciliId] = useState<string | null>(null);
  const [haritaHazir, setHaritaHazir] = useState(false);

  useEffect(() => {
    onPinHoverRef.current = onPinHover;
  }, [onPinHover]);

  const seciliIlan = ilanlar.find((i) => i.id === seciliId) ?? null;

  // Her ilan için deterministik Türkiye enlem/boylam koordinatı hesapla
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

  // Leaflet haritasını tarayıcıda başlat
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
        maxZoom: 16,
        zoomControl: false,
        scrollWheelZoom: true,
        maxBounds: [
          [34.5, 24.0],
          [43.5, 46.5],
        ],
      });

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
        maxZoom: 19,
      }).addTo(map);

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
      setHaritaHazir(false);
    };
  }, []);

  // İlanlar değiştikçe pinleri güncelle ve haritayı uygun kapsama odakla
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

    if (pinler.length === 1) {
      map.setView(pinler[0].koordinat, 12, { animate: false });
    } else if (pinler.length > 1) {
      const bounds = L.latLngBounds(pinler.map((p) => p.koordinat));
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 12, animate: false });
    } else {
      map.fitBounds(TURKIYE_SINIRLARI, { padding: [20, 20], animate: false });
    }
  }, [haritaHazir, pinler]);

  // Hover veya seçim değiştiğinde sadece ilgili pinin aktif stilini güncelle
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

  function turkiyeGeneliGoster() {
    mapRef.current?.fitBounds(TURKIYE_SINIRLARI, {
      padding: [20, 20],
      animate: true,
    });
  }

  const konumEtiketi =
    benzersizIlSayisi === 1 && ilanlar[0]?.il
      ? `${ilanlar[0].il} · ${ilanlar.length} ilan`
      : `Türkiye · ${ilanlar.length} ilan`;

  return (
    <div className="eyp-harita-vitrin relative isolate h-full min-h-[340px] w-full overflow-hidden rounded-2xl border border-cizgi-koyu bg-[#edf2f7]">
      <div ref={containerRef} className="h-full w-full" />

      {/* Üst Sol Harita Özet Kapsülü */}
      <div className="pointer-events-none absolute top-3.5 left-3.5 z-[400] rounded-full border border-black/10 bg-white/95 px-3.5 py-1.5 text-[12px] font-semibold text-metin shadow-[0_2px_8px_rgba(0,0,0,0.12)] backdrop-blur-xs">
        <span className="rakam">{konumEtiketi}</span>
      </div>

      {/* Sağ Üst Harita Kontrolleri (Türkiye Geneli + Yakınlaştır / Uzaklaştır) */}
      <div className="absolute top-3.5 right-3.5 z-[400] flex flex-col gap-2">
        <button
          type="button"
          onClick={turkiyeGeneliGoster}
          title="Tüm Türkiye görünümü"
          aria-label="Tüm Türkiye görünümü"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-black/10 bg-white/95 px-3 text-[12px] font-semibold text-metin shadow-[0_2px_8px_rgba(0,0,0,0.14)] hover:bg-white cursor-pointer"
        >
          <Globe className="size-3.5 text-marka-600" />
          <span>Türkiye</span>
        </button>

        <div className="ml-auto flex flex-col overflow-hidden rounded-xl border border-black/10 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.14)]">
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

      {/* Seçili Pin Önizleme Kartı (Airbnb/Zillow floating map card) */}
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
