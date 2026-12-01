import type { Metadata } from "next";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import { isyeriGetir } from "@/modules/isyeri/queries";
import { SayfaBasligi } from "@/components/panel/SayfaBasligi";
import {
  UyumlulukMerkezi,
  type UyumlulukEmlak,
} from "@/components/panel/UyumlulukMerkezi";

export const metadata: Metadata = {
  title: "EİDS, Sözleşme Şablonları & Güvenli Ödeme",
};

export default async function PanelUyumlulukSayfasi() {
  const supabase = await sunucuIstemcisi();
  const [{ data: emlaklar }, ofis] = await Promise.all([
    supabase
      .from("emlaklar")
      .select(
        "id, ilan_no, baslik, islem_turu, emlak_turu, durum, fiyat, il, ilce, oda_sayisi, m2_brut, yayin_tarihi",
      )
      .order("created_at", { ascending: false })
      .limit(40),
    isyeriGetir(),
  ]);

  return (
    <>
      <SayfaBasligi
        baslik="Mevzuat Uyumluluğu & İşlem Akışları"
        aciklama="EİDS yetkilendirme takibi (demo), Taşınmaz Ticareti Yönetmeliği sözleşme şablonları ve Güvenli Ödeme süreç simülatörü."
      />
      <UyumlulukMerkezi
        emlaklar={(emlaklar ?? []) as UyumlulukEmlak[]}
        ofisUnvan={ofis?.unvan ?? "Wemax Emlak Yönetim Ltd. Şti."}
        ofisYetkili={ofis?.yetkili_ad ?? "Erdal Türk"}
      />
    </>
  );
}
