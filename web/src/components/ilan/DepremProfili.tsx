"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import { binaYonetmeligi, ilSismikProfili } from "@/lib/deprem";
import { konumKoordinati } from "@/lib/turkiye";
import type { YakinDeprem } from "@/app/api/turkiye/deprem/route";

/**
 * Türkiye Deprem Yönetmeliği (TBDY 2018 / DBYBHY 2007 / 1998) analizi,
 * AFAD TDTH 2019 bölgesel yer ivmesi profili ve EMSC canlı son 30 gün yakın depremler.
 */
export function DepremProfili({
  il,
  ilce,
  binaYasi,
}: {
  il: string;
  ilce: string;
  binaYasi: number;
}) {
  const yonetmelik = useMemo(() => binaYonetmeligi(binaYasi), [binaYasi]);
  const sismik = useMemo(() => ilSismikProfili(il), [il]);
  const [lat, lng] = useMemo(() => konumKoordinati(il, ilce, 0), [il, ilce]);

  const [depremler, setDepremler] = useState<YakinDeprem[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);

  useEffect(() => {
    let iptal = false;
    fetch(`/api/turkiye/deprem?lat=${lat.toFixed(3)}&lng=${lng.toFixed(3)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { depremler?: YakinDeprem[] } | null) => {
        if (!iptal) {
          setDepremler(json?.depremler ?? []);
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

  const yonetmelikStil = {
    guncel: "border-[#bbf7d0] bg-[#f0fdf4] text-[#166534]",
    orta: "border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]",
    eski: "border-[#fde68a] bg-[#fffbeb] text-[#92400e]",
    kritik: "border-[#fecdd3] bg-[#fff1f2] text-[#be123c]",
  }[yonetmelik.seviye];

  const sismikRozet = {
    hata: "bg-vurgu-100 text-vurgu-600",
    uyari: "bg-uyari-100 text-uyari-600",
    marka: "bg-marka-50 text-marka-600",
    basari: "bg-basari-100 text-basari-600",
  }[sismik.ton];

  return (
    <section className="border-b border-cizgi py-7 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-[20px] font-bold tracking-[-0.01em] text-metin">
            Deprem Yönetmeliği &amp; Sismik Profil
          </h2>
          <p className="mt-0.5 text-[13.5px] text-metin-silik">
            Bina yaşına göre yürürlükteki yapı yönetmeliği ve AFAD TDTH bölgesel tehlike özeti
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-cizgi-koyu bg-yuzey-alt px-3 py-1 text-[11.5px] font-semibold text-metin-ikincil">
          <Activity className="size-3.5 text-marka-600" />
          Canlı Sismik Akış
        </span>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2">
        {/* Bina Yönetmeliği Kartı */}
        <div className={`rounded-2xl border p-4 ${yonetmelikStil}`}>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.04em]">
              {yonetmelik.seviye === "guncel" ? (
                <CheckCircle2 className="size-4" />
              ) : (
                <AlertTriangle className="size-4" />
              )}
              Yapı Yönetmeliği
            </span>
            <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11.5px] font-extrabold">
              {yonetmelik.kod}
            </span>
          </div>
          <p className="mt-2 font-display text-[15px] font-bold">
            {yonetmelik.donem}
          </p>
          <p className="mt-1 text-[12.5px] leading-relaxed opacity-90">
            {yonetmelik.ozet}
          </p>
        </div>

        {/* Bölgesel AFAD TDTH Profili */}
        <div className="rounded-2xl border border-cizgi-koyu bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.04em] text-metin-silik">
              <ShieldAlert className="size-4 text-metin" />
              AFAD TDTH ({il})
            </span>
            <span className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${sismikRozet}`}>
              {sismik.derece} Tehlike
            </span>
          </div>
          <p className="rakam mt-2 font-display text-[15px] font-bold text-metin">
            PGA: {sismik.pgaAraligi}
          </p>
          <p className="mt-1 text-[12.5px] text-metin-ikincil leading-relaxed">
            {sismik.fayHatti}. Tapu devri ve aboneliklerde zorunlu DASK poliçesi gerekir.
          </p>
        </div>
      </div>

      {/* Canlı Son 30 Gün Yakın Depremler */}
      <div className="rounded-2xl border border-cizgi bg-yuzey-alt/70 p-4">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <p className="text-[12.5px] font-bold text-metin">
            Son 30 Günde {il} Çevresinde Kaydedilen Depremler (M ≥ 2.5 · ~240 km)
          </p>
          <span className="text-[11px] text-metin-silik">Kaynak: EMSC / FDSN</span>
        </div>

        {yukleniyor ? (
          <p className="text-[12.5px] text-metin-silik">Canlı sismik kayıtlar yükleniyor…</p>
        ) : depremler.length === 0 ? (
          <p className="text-[12.5px] text-metin-ikincil">
            Son 30 günde yakın çevrede M ≥ 2.5 büyüklüğünde deprem kaydedilmedi.
          </p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-3">
            {depremler.slice(0, 6).map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-cizgi bg-white px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-semibold text-metin">
                    {d.yer}
                  </p>
                  <p className="rakam text-[11px] text-metin-silik">
                    {d.mesafeKm} km · {d.derinlikKm} km derinlik
                  </p>
                </div>
                <span
                  className={`rakam shrink-0 rounded-lg px-2 py-1 text-[12px] font-extrabold ${
                    d.buyukluk >= 4
                      ? "bg-vurgu-100 text-vurgu-600"
                      : d.buyukluk >= 3
                        ? "bg-uyari-100 text-uyari-600"
                        : "bg-yuzey-alt text-metin"
                  }`}
                >
                  M {d.buyukluk.toFixed(1)}
                </span>
              </div>
            ))}
          </div>
        )}
        <p className="mt-2.5 text-[11px] text-metin-silik">
          Bilgilendirme amaçlıdır; kesin bina güvenliği için lisanslı kuruluştan zemin etüdü ve yapı performans analizi alınmalıdır.
        </p>
      </div>
    </section>
  );
}
