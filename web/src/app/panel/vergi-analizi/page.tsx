import type { Metadata } from "next";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import { SayfaBasligi } from "@/components/panel/SayfaBasligi";
import { IslemMaliyetAraclari } from "@/components/finans/IslemMaliyetAraclari";
import { BagButon } from "@/components/ui/Buton";

export const metadata: Metadata = {
  title: "Vergi & Finansal Karar Desteği",
};

export default async function PanelVergiAnaliziSayfasi({
  searchParams,
}: PageProps<"/panel/vergi-analizi">) {
  const sp = await searchParams;
  const emlakId = typeof sp.emlak === "string" ? sp.emlak : null;

  let seciliFiyat = 6_500_000;
  let seciliBaslik: string | undefined;

  if (emlakId) {
    const supabase = await sunucuIstemcisi();
    const { data } = await supabase
      .from("emlaklar")
      .select("baslik, fiyat, islem_turu")
      .eq("id", emlakId)
      .maybeSingle();
    const kayit = data as { baslik: string; fiyat: number; islem_turu: string } | null;
    if (kayit) {
      seciliBaslik = kayit.baslik;
      if (kayit.islem_turu === "satilik") seciliFiyat = Number(kayit.fiyat);
    }
  }

  return (
    <>
      <SayfaBasligi
        baslik="Vergi & Satış Maliyet Analizi"
        aciklama="Satıcı müşterilerinize satış öncesinde GVK Mükerrer 80–81 değer artış kazancı vergisi, tapu harcı ve net satış geliri özeti sunun."
        eylem={
          <BagButon href="/panel/emlaklar" gorunum="ikincil">
            Portföye Dön
          </BagButon>
        }
      />
      <IslemMaliyetAraclari
        varsayilanFiyat={seciliFiyat}
        varsayilanBaslik={seciliBaslik}
      />
    </>
  );
}
