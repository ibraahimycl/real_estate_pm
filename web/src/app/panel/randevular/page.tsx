import Link from "next/link";
import type { Metadata } from "next";
import { Check } from "lucide-react";
import { gerektirEmlakci } from "@/lib/auth";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import {
  gorulmemisMusteriIptaliMi,
  gorulenIptalleriGetir,
  musteriIptaliMi,
  panelNotuMetni,
} from "@/modules/randevu/iptalBildirim";
import { panelIptalBildirimleriniGor } from "@/modules/randevu/actions";
import { SayfaBasligi } from "@/components/panel/SayfaBasligi";
import { Kart } from "@/components/ui/Kart";
import { Rozet, durumTonu } from "@/components/ui/Rozet";
import { BosDurum } from "@/components/ui/BosDurum";
import { Uyari } from "@/components/ui/Uyari";
import { Tablo, TabloSarmal, Td, Th, Tr } from "@/components/ui/Tablo";
import { RandevuEylemleri } from "./RandevuEylemleri";
import { RANDEVU_DURUMU } from "@/lib/etiketler";
import { gunAdi, gorece, telefon } from "@/lib/bicim";
import type { Emlak, Randevu } from "@/types/database";

export const metadata: Metadata = { title: "Randevular" };

/**
 * Randevu modülü — emlakçı görünümü.
 * Randevular GÜN bazında alınır; saati danışman müşteriyi arayarak belirler.
 */
export default async function RandevularSayfasi() {
  const profil = await gerektirEmlakci();
  const supabase = await sunucuIstemcisi();

  const [{ data }, gorulenler] = await Promise.all([
    supabase
      .from("randevular")
      .select("*")
      .order("tercih_gun", { ascending: true }),
    gorulenIptalleriGetir(profil.id),
  ]);

  const randevular = (data ?? []) as Randevu[];
  const gorulmemisIptaller = randevular.filter((r) =>
    gorulmemisMusteriIptaliMi(r, gorulenler),
  );

  const { data: emlakKayitlari } = await supabase
    .from("emlaklar")
    .select("id, ilan_no, baslik")
    .in("id", [...new Set(randevular.map((r) => r.emlak_id))]);

  const emlakHarita = new Map(
    ((emlakKayitlari ?? []) as Pick<Emlak, "id" | "ilan_no" | "baslik">[]).map(
      (e) => [e.id, e],
    ),
  );

  const bekleyen = randevular.filter((r) => r.durum === "talep").length;

  return (
    <>
      <SayfaBasligi
        baslik="Randevular"
        aciklama="Müşteriler gün bazında randevu talep eder; saati siz telefonla netleştirirsiniz."
      />

      {gorulmemisIptaller.length > 0 && (
        <div className="mb-5">
          <Uyari
            tur="uyari"
            baslik={`${gorulmemisIptaller.length} randevu müşteri tarafından iptal edildi`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>
                İptal edilen randevuları ve müşteri iptal nedenlerini aşağıdaki
                listede görebilirsiniz.
              </span>
              <form action={panelIptalBildirimleriniGor}>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-lg border border-cizgi bg-white px-2.5 py-1 text-xs font-semibold text-metin hover:bg-yuzey-alt transition-colors cursor-pointer"
                >
                  <Check className="size-3.5" />
                  Görüldü olarak işaretle
                </button>
              </form>
            </div>
          </Uyari>
        </div>
      )}

      <Kart>
        {randevular.length === 0 ? (
          <BosDurum
            baslik="Randevu talebi yok"
            aciklama="Ziyaretçiler ilan sayfasından randevu bıraktıkça burada listelenir."
          />
        ) : (
          <TabloSarmal>
            <Tablo>
              <thead>
                <tr>
                  <Th>Müşteri</Th>
                  <Th>İlan</Th>
                  <Th>Tercih Edilen Gün</Th>
                  <Th>Not</Th>
                  <Th>Durum</Th>
                  <Th sagaYasli>İşlem</Th>
                </tr>
              </thead>
              <tbody>
                {randevular.map((r) => {
                  const emlak = emlakHarita.get(r.emlak_id);
                  return (
                    <Tr key={r.id}>
                      <Td>
                        <p className="font-medium text-metin">{r.ad_soyad}</p>
                        <a
                          href={`tel:${r.telefon}`}
                          className="rakam text-xs text-marka-600 hover:underline"
                        >
                          {telefon(r.telefon)}
                        </a>
                      </Td>
                      <Td>
                        {emlak ? (
                          <Link
                            href={`/panel/emlaklar/${r.emlak_id}`}
                            className="text-sm text-metin hover:text-marka-600"
                          >
                            #{emlak.ilan_no} {emlak.baslik}
                          </Link>
                        ) : (
                          <span className="text-metin-silik">—</span>
                        )}
                      </Td>
                      <Td className="whitespace-nowrap">
                        <p className="text-sm font-medium">{gunAdi(r.tercih_gun)}</p>
                        {r.alternatif_gun && (
                          <p className="text-xs text-metin-silik">
                            Alternatif: {gunAdi(r.alternatif_gun)}
                          </p>
                        )}
                        <p className="text-xs text-metin-silik">
                          Talep: {gorece(r.created_at)}
                        </p>
                      </Td>
                      <Td className="max-w-48 text-xs text-metin-ikincil whitespace-pre-line">
                        {panelNotuMetni(r)}
                      </Td>
                      <Td>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Rozet ton={durumTonu(r.durum)}>
                            {RANDEVU_DURUMU[r.durum]}
                          </Rozet>
                          {musteriIptaliMi(r) && (
                            <Rozet ton="uyari">Müşteri İptali</Rozet>
                          )}
                        </div>
                      </Td>
                      <Td sagaYasli>
                        <RandevuEylemleri
                          id={r.id}
                          durum={r.durum}
                          danismanNotu={r.danisman_notu}
                        />
                      </Td>
                    </Tr>
                  );
                })}
              </tbody>
            </Tablo>
          </TabloSarmal>
        )}
      </Kart>

      <p className="mt-3 text-xs text-metin-silik">
        Toplam {randevular.length} randevu · {bekleyen} tanesi yanıt bekliyor.
      </p>
    </>
  );
}
