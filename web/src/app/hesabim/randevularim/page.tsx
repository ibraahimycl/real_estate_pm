import Link from "next/link";
import type { Metadata } from "next";
import { Check } from "lucide-react";
import { gerektirGiris } from "@/lib/auth";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import {
  emlakciIptaliMi,
  gorulmemisEmlakciIptaliMi,
  musteriGorulenIptalleriGetir,
} from "@/modules/randevu/iptalBildirim";
import { musteriIptalBildirimleriniGor } from "@/modules/randevu/actions";
import { Kart } from "@/components/ui/Kart";
import { Rozet, durumTonu } from "@/components/ui/Rozet";
import { BosDurum } from "@/components/ui/BosDurum";
import { Uyari } from "@/components/ui/Uyari";
import { BagButon } from "@/components/ui/Buton";
import { Tablo, TabloSarmal, Td, Th, Tr } from "@/components/ui/Tablo";
import { RandevuIptalButonu } from "./RandevuIptalButonu";
import { RANDEVU_DURUMU } from "@/lib/etiketler";
import { gunAdi, gorece } from "@/lib/bicim";
import type { Emlak, Randevu } from "@/types/database";

export const metadata: Metadata = { title: "Randevularım" };

export default async function RandevularimSayfasi() {
  const profil = await gerektirGiris("/hesabim/randevularim");
  const supabase = await sunucuIstemcisi();

  const [{ data }, gorulenler] = await Promise.all([
    supabase
      .from("randevular")
      .select("*")
      .eq("profil_id", profil.id)
      .order("tercih_gun", { ascending: false }),
    musteriGorulenIptalleriGetir(profil.id),
  ]);

  const randevular = (data ?? []) as Randevu[];
  const gorulmemisIptaller = randevular.filter((r) =>
    gorulmemisEmlakciIptaliMi(r, gorulenler),
  );

  const { data: emlakKayitlari } = randevular.length
    ? await supabase
        .from("ilanlar_public")
        .select("id, ilan_no, baslik")
        .in("id", [...new Set(randevular.map((r) => r.emlak_id))])
    : { data: [] };

  const emlakHarita = new Map(
    ((emlakKayitlari ?? []) as Pick<Emlak, "id" | "ilan_no" | "baslik">[]).map(
      (e) => [e.id, e],
    ),
  );

  return (
    <>
      <h1 className="text-xl font-semibold text-metin">Randevularım</h1>
      <p className="mt-1 mb-5 text-sm text-metin-ikincil">
        Gün bazında bıraktığınız randevu talepleri. Saati danışmanımız sizi
        arayarak netleştirir.
      </p>

      {gorulmemisIptaller.length > 0 && (
        <div className="mb-5">
          <Uyari
            tur="uyari"
            baslik={`${gorulmemisIptaller.length} randevunuz danışman tarafından iptal edildi`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>
                Detayları ve danışman notunu aşağıdaki listeden inceleyebilirsiniz.
              </span>
              <form action={musteriIptalBildirimleriniGor}>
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
            baslik="Randevu talebiniz yok"
            aciklama="Beğendiğiniz bir ilanın sayfasından gün seçerek randevu talebi bırakabilirsiniz."
            eylem={<BagButon href="/">İlanlara göz at</BagButon>}
          />
        ) : (
          <TabloSarmal>
            <Tablo>
              <thead>
                <tr>
                  <Th>İlan</Th>
                  <Th>Tercih Ettiğim Gün</Th>
                  <Th>Durum</Th>
                  <Th>Danışman Notu</Th>
                  <Th sagaYasli>İşlem</Th>
                </tr>
              </thead>
              <tbody>
                {randevular.map((r) => {
                  const emlak = emlakHarita.get(r.emlak_id);
                  const iptalEdilebilir = r.durum === "talep" || r.durum === "onaylandi";
                  return (
                    <Tr key={r.id}>
                      <Td>
                        {emlak ? (
                          <Link
                            href={`/ilan/${r.emlak_id}`}
                            className="text-sm font-medium text-metin hover:text-marka-600"
                          >
                            {emlak.baslik}
                          </Link>
                        ) : (
                          <span className="text-metin-silik">
                            İlan yayından kalkmış
                          </span>
                        )}
                      </Td>
                      <Td className="whitespace-nowrap">
                        <p className="text-sm">{gunAdi(r.tercih_gun)}</p>
                        {r.alternatif_gun && (
                          <p className="text-xs text-metin-silik">
                            Alternatif: {gunAdi(r.alternatif_gun)}
                          </p>
                        )}
                        <p className="text-xs text-metin-silik">
                          Talep: {gorece(r.created_at)}
                        </p>
                      </Td>
                      <Td>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Rozet ton={durumTonu(r.durum)}>
                            {RANDEVU_DURUMU[r.durum]}
                          </Rozet>
                          {emlakciIptaliMi(r) && (
                            <Rozet ton="uyari">Danışman İptali</Rozet>
                          )}
                        </div>
                      </Td>
                      <Td className="max-w-56 text-xs text-metin-ikincil">
                        {r.danisman_notu ?? "—"}
                      </Td>
                      <Td sagaYasli>
                        {iptalEdilebilir ? (
                          <RandevuIptalButonu
                            randevuId={r.id}
                            ilanBaslik={emlak?.baslik}
                          />
                        ) : (
                          <span className="text-xs text-metin-silik">—</span>
                        )}
                      </Td>
                    </Tr>
                  );
                })}
              </tbody>
            </Tablo>
          </TabloSarmal>
        )}
      </Kart>
    </>
  );
}
