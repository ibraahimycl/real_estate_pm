"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { ArrowRight, Check, Heart, Scale, X } from "lucide-react";
import { favoriDegistir } from "@/modules/favori/actions";
import { EMLAK_TURU, ISINMA_TURU, ISLEM_TURU } from "@/lib/etiketler";
import { kat, para } from "@/lib/bicim";
import { ilanGaleriFotograflari } from "@/lib/fotograf";
import { binaYonetmeligi } from "@/lib/deprem";
import type { IlanPublic } from "@/types/database";

function KarsilastirmaKalpButonu({
  ilanId,
  baslangicKayitli,
}: {
  ilanId: string;
  baslangicKayitli: boolean;
}) {
  const [kayitli, setKayitli] = useState(baslangicKayitli);
  const [bekliyor, baslat] = useTransition();

  // Sunucudan gelen değer değişirse yerel state'i hizala. Efekt yerine
  // render sırasında ayarlamak React'in önerdiği kalıptır: fazladan render
  // turu olmaz ve kullanıcı eski değeri bir kare boyunca görmez.
  const [oncekiProp, setOncekiProp] = useState(baslangicKayitli);
  if (oncekiProp !== baslangicKayitli) {
    setOncekiProp(baslangicKayitli);
    setKayitli(baslangicKayitli);
  }

  function tikla() {
    const sonraki = !kayitli;
    setKayitli(sonraki);
    const fd = new FormData();
    fd.set("emlak_id", ilanId);
    baslat(async () => {
      try {
        await favoriDegistir(fd);
      } catch {
        setKayitli(!sonraki);
      }
    });
  }

  return (
    <button
      type="button"
      onClick={tikla}
      disabled={bekliyor}
      aria-label={kayitli ? "Favorilerden çıkar" : "Favorilere kaydet"}
      aria-pressed={kayitli}
      title={kayitli ? "Favorilerden çıkar" : "Favorilere kaydet"}
      className={`grid size-9 shrink-0 place-items-center rounded-xl border transition-colors cursor-pointer disabled:opacity-60 ${
        kayitli
          ? "border-[#FF385C]/30 bg-[#FF385C]/10 text-[#FF385C] hover:bg-[#FF385C]/15"
          : "border-cizgi bg-white text-metin-ikincil hover:border-metin hover:text-[#FF385C]"
      }`}
    >
      <Heart className={`size-4 ${kayitli ? "fill-[#FF385C] text-[#FF385C]" : ""}`} />
    </button>
  );
}

/**
 * 2 veya 3 ilanı fiyat, m² birim fiyatı, deprem yönetmeliği, ısınma ve olanaklar
 * açısından yan yana kıyaslayan karar destek modalı.
 */
export function KarsilastirmaModal({
  acik,
  kapat,
  ilanlar,
  favoriIdler = [],
  onCikar,
}: {
  acik: boolean;
  kapat: () => void;
  ilanlar: IlanPublic[];
  favoriIdler?: string[];
  onCikar: (id: string) => void;
}) {
  useEffect(() => {
    if (!acik) return;
    function tus(e: KeyboardEvent) {
      if (e.key === "Escape") kapat();
    }
    document.addEventListener("keydown", tus);
    return () => document.removeEventListener("keydown", tus);
  }, [acik, kapat]);

  if (!acik || ilanlar.length < 2) return null;

  const enDusukBirimM2 = Math.min(
    ...ilanlar.map((i) => Math.round(i.fiyat / Math.max(1, i.m2_brut))),
  );
  const enBuyukM2 = Math.max(...ilanlar.map((i) => i.m2_brut));
  const enGencYas = Math.min(...ilanlar.map((i) => i.bina_yasi));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="İlanları yan yana karşılaştır"
      onClick={(e) => {
        if (e.target === e.currentTarget) kapat();
      }}
    >
      <div className="flex max-h-[90dvh] w-full max-w-[980px] flex-col overflow-hidden rounded-3xl bg-white shadow-[0_12px_40px_rgba(0,0,0,0.28)]">
        <div className="flex items-center justify-between border-b border-cizgi px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-xl bg-marka-50 text-marka-600">
              <Scale className="size-4" />
            </span>
            <div>
              <h2 className="font-display text-[17px] font-bold text-metin">
                Yan Yana İlan Karşılaştırma ({ilanlar.length})
              </h2>
              <p className="text-[12px] text-metin-silik">
                En avantajlı m² birim fiyatı, alan ve bina yaşı yeşil vurguyla işaretlenir
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={kapat}
            aria-label="Kapat"
            className="grid size-8 place-items-center rounded-full text-metin hover:bg-yuzey-alt cursor-pointer"
          >
            <X className="size-4.5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-[13.5px]">
              <thead>
                <tr>
                  <th className="w-40 pb-4 text-left align-bottom text-[11.5px] font-bold uppercase tracking-[0.04em] text-metin-silik">
                    Karşılaştırma Kriteri
                  </th>
                  {ilanlar.map((ilan) => (
                    <th key={ilan.id} className="w-64 px-3 pb-4 text-left align-top">
                      <div className="relative overflow-hidden rounded-2xl border border-cizgi bg-yuzey-alt/50 p-2.5">
                        <button
                          type="button"
                          onClick={() => onCikar(ilan.id)}
                          aria-label={`${ilan.baslik} çıkar`}
                          className="absolute top-3.5 right-3.5 z-10 grid size-6 place-items-center rounded-full bg-white/95 text-metin shadow-xs hover:bg-white cursor-pointer"
                        >
                          <X className="size-3.5" />
                        </button>
                        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-yuzey-alt">
                          <Image
                            src={
                              ilanGaleriFotograflari({
                                id: ilan.id,
                                ilanNo: ilan.ilan_no,
                                baslik: ilan.baslik,
                                emlakTuru: ilan.emlak_turu,
                                kapakFoto: ilan.kapak_foto,
                              })[0]
                            }
                            alt={ilan.baslik}
                            fill
                            sizes="240px"
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                        <p className="mt-2 line-clamp-1 font-display text-[13.5px] font-bold text-metin">
                          {ilan.baslik}
                        </p>
                        <p className="text-[12px] font-normal text-metin-silik">
                          {ilan.ilce} / {ilan.il} · {ISLEM_TURU[ilan.islem_turu]}
                        </p>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-cizgi">
                <tr>
                  <td className="py-3 font-medium text-metin-silik">Fiyat</td>
                  {ilanlar.map((i) => (
                    <td key={i.id} className="rakam px-3 py-3 font-display text-[16px] font-extrabold text-metin">
                      {para(i.fiyat)}
                      {i.islem_turu === "kiralik" && (
                        <span className="text-[12px] font-medium text-metin-silik"> / ay</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-medium text-metin-silik">m² Birim Fiyatı</td>
                  {ilanlar.map((i) => {
                    const birim = Math.round(i.fiyat / Math.max(1, i.m2_brut));
                    const enIyi = birim === enDusukBirimM2;
                    return (
                      <td key={i.id} className="rakam px-3 py-3 font-semibold">
                        <span
                          className={
                            enIyi
                              ? "rounded-full bg-basari-100 px-2.5 py-0.5 text-basari-600"
                              : "text-metin"
                          }
                        >
                          {para(birim)}/m²
                        </span>
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="py-3 font-medium text-metin-silik">Alan (Brüt / Net)</td>
                  {ilanlar.map((i) => (
                    <td key={i.id} className="rakam px-3 py-3">
                      <span
                        className={
                          i.m2_brut === enBuyukM2
                            ? "font-bold text-basari-600"
                            : "font-semibold text-metin"
                        }
                      >
                        {i.m2_brut} m²
                      </span>{" "}
                      <span className="text-metin-silik">/ {i.m2_net} m²</span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-medium text-metin-silik">Oda &amp; Emlak Türü</td>
                  {ilanlar.map((i) => (
                    <td key={i.id} className="rakam px-3 py-3 font-medium text-metin">
                      {i.oda_sayisi} · {EMLAK_TURU[i.emlak_turu]}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-medium text-metin-silik">Deprem Yönetmeliği</td>
                  {ilanlar.map((i) => {
                    const yon = binaYonetmeligi(i.bina_yasi);
                    return (
                      <td key={i.id} className="px-3 py-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${
                            yon.seviye === "guncel"
                              ? "bg-basari-100 text-basari-600"
                              : yon.seviye === "orta"
                                ? "bg-marka-50 text-marka-600"
                                : "bg-uyari-100 text-uyari-600"
                          }`}
                        >
                          {yon.kod}
                        </span>
                        <span
                          className={`rakam ml-2 text-[12px] ${
                            i.bina_yasi === enGencYas ? "font-bold text-basari-600" : "text-metin-silik"
                          }`}
                        >
                          ({i.bina_yasi} yaş)
                        </span>
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="py-3 font-medium text-metin-silik">Kat &amp; Isınma</td>
                  {ilanlar.map((i) => (
                    <td key={i.id} className="px-3 py-3 text-metin-ikincil">
                      {kat(i.bulundugu_kat)} / {i.bina_kat_sayisi} kat · {ISINMA_TURU[i.isinma_turu]}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-medium text-metin-silik">Aidat</td>
                  {ilanlar.map((i) => (
                    <td key={i.id} className="rakam px-3 py-3 text-metin">
                      {i.aidat > 0 ? `${para(i.aidat)} / ay` : "Aidatsız"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-medium text-metin-silik">Olanaklar</td>
                  {ilanlar.map((i) => {
                    const oz = [
                      i.asansor && "Asansör",
                      i.otopark && "Otopark",
                      i.site_icinde && "Site içi",
                      i.esyali && "Eşyalı",
                      i.balkon && "Balkon",
                    ].filter(Boolean) as string[];
                    return (
                      <td key={i.id} className="px-3 py-3">
                        <div className="flex flex-wrap gap-1">
                          {oz.map((o) => (
                            <span
                              key={o}
                              className="inline-flex items-center gap-0.5 rounded-md bg-yuzey-alt px-2 py-0.5 text-[11px] font-medium text-metin"
                            >
                              <Check className="size-3 text-basari-600" />
                              {o}
                            </span>
                          ))}
                        </div>
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="pt-4" />
                  {ilanlar.map((i) => (
                    <td key={i.id} className="px-3 pt-4">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/ilan/${i.id}`}
                          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-marka-600 px-3 text-[12.5px] font-semibold text-white hover:bg-marka-700 transition-colors"
                        >
                          İlanı İncele
                          <ArrowRight className="size-3.5" />
                        </Link>
                        <KarsilastirmaKalpButonu
                          ilanId={i.id}
                          baslangicKayitli={favoriIdler.includes(i.id)}
                        />
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
