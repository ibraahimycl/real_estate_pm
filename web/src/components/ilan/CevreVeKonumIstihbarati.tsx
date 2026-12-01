"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Footprints,
  GraduationCap,
  HeartPulse,
  MapPin,
  TrainFront,
  Trees,
} from "lucide-react";
import { TurkiyeHaritasi } from "@/components/ilan/TurkiyeHaritasi";
import { konumKoordinati } from "@/lib/turkiye";
import type { CevreKategori, CevreYaniti } from "@/app/api/turkiye/cevre/route";
import type { IlanPublic } from "@/types/database";

const KATEGORI_META: {
  id: CevreKategori;
  etiket: string;
  renk: string;
  rozet: string;
  ikon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "ulasim",
    etiket: "Ulaşım",
    renk: "bg-[#006AFF]",
    rozet: "bg-marka-50 text-marka-600 border-marka-100",
    ikon: TrainFront,
  },
  {
    id: "saglik",
    etiket: "Sağlık",
    renk: "bg-[#E11D48]",
    rozet: "bg-vurgu-100 text-vurgu-600 border-[#fecdd3]",
    ikon: HeartPulse,
  },
  {
    id: "egitim",
    etiket: "Eğitim",
    renk: "bg-[#7C3AED]",
    rozet: "bg-[#f3e8ff] text-[#6d28d9] border-[#e9d5ff]",
    ikon: GraduationCap,
  },
  {
    id: "yasam",
    etiket: "Park & Market",
    renk: "bg-[#059669]",
    rozet: "bg-basari-100 text-basari-600 border-[#bbf7d0]",
    ikon: Trees,
  },
];

function skorEtiketi(skor: number): string {
  if (skor >= 85) return "Yaya Cenneti";
  if (skor >= 70) return "Çok Yüksek Erişim";
  if (skor >= 50) return "İyi Ulaşılabilirlik";
  return "Sakin / Araç Odaklı";
}

/**
 * İlan detayında canlı OpenStreetMap Overpass API ile 1.2 km çevredeki gerçek
 * metro/durak, hastane, okul ve parkları tarar; WalkScore TR puanı + harita POI katmanı sunar.
 */
export function CevreVeKonumIstihbarati({
  ilan,
  parselEtiketi,
}: {
  ilan: IlanPublic;
  parselEtiketi: { ada: number; parsel: number };
}) {
  const [veri, setVeri] = useState<CevreYaniti | null>(null);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [aktifKategori, setAktifKategori] = useState<CevreKategori | "tumu">("tumu");

  const [lat, lng] = useMemo(
    () => konumKoordinati(ilan.il, ilan.ilce, 0),
    [ilan.il, ilan.ilce],
  );

  useEffect(() => {
    let iptal = false;
    fetch(`/api/turkiye/cevre?lat=${lat.toFixed(5)}&lng=${lng.toFixed(5)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json: CevreYaniti | null) => {
        if (!iptal) {
          setVeri(json);
          setYukleniyor(false);
        }
      })
      .catch(() => {
        if (!iptal) setYukleniyor(false);
      });
    return () => {
      iptal = true;
    };
  }, [lat, lng]);

  const gorunenNoktalar = useMemo(() => {
    if (!veri?.noktalar.length) return [];
    if (aktifKategori === "tumu") return veri.noktalar;
    return veri.noktalar.filter((n) => n.kategori === aktifKategori);
  }, [veri, aktifKategori]);

  const skor = veri?.skor ?? 0;
  const cevre = 2 * Math.PI * 26;
  const doluluk = cevre * (1 - skor / 100);

  return (
    <section className="border-b border-cizgi py-7 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[20px] font-bold tracking-[-0.01em] text-metin">
            Konum, Uydu &amp; Canlı Yaşam Skoru
          </h2>
          <p className="mt-1 text-[14px] text-metin-silik">
            {ilan.mahalle ? `${ilan.mahalle}, ` : ""}
            {ilan.ilce} · {ilan.il} — Ada {parselEtiketi.ada} / Parsel {parselEtiketi.parsel}{" "}
            (Açık adres randevu onayında paylaşılır)
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-marka-100 bg-marka-50 px-3 py-1 text-[11.5px] font-semibold text-marka-600">
          <Footprints className="size-3.5" />
          Canlı OpenStreetMap Analizi
        </span>
      </div>

      {/* Etkileşimli Harita (Sokak ↔ Uydu ↔ Parsel ↔ Gerçek POI Pinleri) */}
      <div className="h-[370px]">
        <TurkiyeHaritasi
          ilanlar={[ilan]}
          vurguluId={ilan.id}
          poiNoktalari={gorunenNoktalar}
          parselEtiketi={parselEtiketi}
        />
      </div>

      {/* Canlı WalkScore TR Özeti + Gerçek Yakın Noktalar */}
      <div className="rounded-2xl border border-cizgi-koyu bg-gradient-to-b from-[#f8faff] to-white p-5">
        {yukleniyor ? (
          <div className="flex items-center gap-3 py-4 text-[13.5px] text-metin-silik">
            <span className="size-4 animate-spin rounded-full border-2 border-marka-600 border-t-transparent" />
            <span>
              {ilan.ilce} / {ilan.il} 1,2 km yarıçapındaki gerçek ulaşım, sağlık, okul ve park noktaları taranıyor…
            </span>
          </div>
        ) : veri && veri.kaynak === "canli_osm" && veri.noktalar.length > 0 ? (
          <div className="space-y-5">
            {/* Üst Skor & 4 Kategori Barı */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="relative grid size-16 place-items-center shrink-0">
                  <svg className="size-16 -rotate-90" viewBox="0 0 64 64">
                    <circle
                      cx="32"
                      cy="32"
                      r="26"
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth="6"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="26"
                      fill="none"
                      stroke="#006AFF"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={cevre}
                      strokeDashoffset={doluluk}
                    />
                  </svg>
                  <span className="rakam absolute font-display text-[18px] font-extrabold text-metin">
                    {skor}
                  </span>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.05em] text-marka-600">
                    WalkScore TR
                  </p>
                  <p className="font-display text-[16px] font-bold text-metin">
                    {skorEtiketi(skor)}
                  </p>
                  <p className="text-[12px] text-metin-silik">
                    1,2 km çevrede {Object.values(veri.sayilar).reduce((a, b) => a + b, 0)} gerçek nokta
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {KATEGORI_META.map((k) => {
                  const Ikon = k.ikon;
                  const puan = veri.altSkorlar[k.id];
                  return (
                    <div
                      key={k.id}
                      className="min-w-0 rounded-xl border border-cizgi bg-white p-3"
                    >
                      <div className="flex items-center justify-between gap-1.5 text-[12px]">
                        <span className="inline-flex min-w-0 items-center gap-1 font-semibold text-metin">
                          <Ikon className="size-3.5 shrink-0 text-metin-ikincil" />
                          <span className="truncate">{k.etiket}</span>
                        </span>
                        <span className="rakam shrink-0 font-bold text-metin">{puan}</span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-yuzey-alt">
                        <div
                          className={`h-full rounded-full ${k.renk}`}
                          style={{ width: `${puan}%` }}
                        />
                      </div>
                      <p className="rakam mt-1.5 text-[11px] text-metin-silik">
                        {veri.sayilar[k.id]} nokta
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Kategori Filtresi + Gerçek İsimli Noktalar */}
            <div className="border-t border-cizgi pt-4">
              <div className="flex flex-wrap items-center gap-1.5 mb-3">
                <button
                  type="button"
                  onClick={() => setAktifKategori("tumu")}
                  className={`rounded-full px-3 py-1 text-[12px] font-semibold transition-all cursor-pointer ${
                    aktifKategori === "tumu"
                      ? "bg-metin text-white"
                      : "bg-yuzey-alt text-metin-ikincil hover:text-metin"
                  }`}
                >
                  Tümü ({veri.noktalar.length})
                </button>
                {KATEGORI_META.map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => setAktifKategori(k.id)}
                    className={`rounded-full px-3 py-1 text-[12px] font-semibold transition-all cursor-pointer ${
                      aktifKategori === k.id
                        ? "bg-metin text-white"
                        : "bg-yuzey-alt text-metin-ikincil hover:text-metin"
                    }`}
                  >
                    {k.etiket} ({veri.noktalar.filter((n) => n.kategori === k.id).length})
                  </button>
                ))}
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {gorunenNoktalar.slice(0, 8).map((n) => {
                  const meta = KATEGORI_META.find((k) => k.id === n.kategori)!;
                  return (
                    <div
                      key={n.id}
                      className="flex items-center justify-between gap-2.5 rounded-xl border border-cizgi bg-white px-3 py-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`grid size-7 shrink-0 place-items-center rounded-lg border text-[11px] font-bold ${meta.rozet}`}
                        >
                          <MapPin className="size-3.5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold text-metin">
                            {n.ad}
                          </p>
                          <p className="text-[11.5px] text-metin-silik">{n.altTur}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0 rakam">
                        <p className="text-[12.5px] font-bold text-metin">
                          {n.yurumeDk} dk
                        </p>
                        <p className="text-[11px] text-metin-silik">
                          {n.mesafeMetre >= 1000
                            ? `${(n.mesafeMetre / 1000).toFixed(1)} km`
                            : `${n.mesafeMetre} m`}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-[13px] text-metin-silik">
            Canlı OpenStreetMap Overpass servisi bu bölge için şu an yoğun — harita üzerinden Uydu ve Parsel katmanlarını doğrudan inceleyebilirsiniz.
          </p>
        )}
      </div>
    </section>
  );
}
