import type { Metadata } from "next";
import { musteriSecenekleri } from "@/modules/musteri/queries";
import { SayfaBasligi } from "@/components/panel/SayfaBasligi";
import { Uyari } from "@/components/ui/Uyari";
import { BagButon } from "@/components/ui/Buton";
import { ISLEM_TURU } from "@/lib/etiketler";
import { EmlakFormu, type EmlakOnDoldurma } from "../EmlakFormu";

export const metadata: Metadata = { title: "Yeni İlan" };

export default async function YeniEmlakSayfasi({
  searchParams,
}: PageProps<"/panel/emlaklar/yeni">) {
  const sp = await searchParams;
  const sahip = typeof sp.sahip === "string" ? sp.sahip : undefined;
  const islemHam = typeof sp.islem === "string" ? sp.islem : undefined;
  const islem =
    islemHam === "kiralik" || islemHam === "satilik" ? islemHam : undefined;
  const il = typeof sp.il === "string" && sp.il.trim() ? sp.il.trim() : undefined;
  const ilce =
    typeof sp.ilce === "string" && sp.ilce.trim() ? sp.ilce.trim() : undefined;
  const oda =
    typeof sp.oda === "string" && sp.oda.trim() ? sp.oda.trim() : undefined;

  const onDoldurma: EmlakOnDoldurma | undefined =
    islem || il || ilce || oda
      ? { islem_turu: islem, il, ilce, oda_sayisi: oda }
      : undefined;

  const musteriler = await musteriSecenekleri();

  return (
    <>
      <SayfaBasligi
        baslik="Yeni İlan"
        aciklama="Müşteriye ait emlak kaydı. Kaydedildiğinde sistem, kriterleri tutan aktif müşteri taleplerini otomatik tarar."
      />

      {onDoldurma && (
        <div className="mb-5 max-w-4xl">
          <Uyari tur="bilgi" baslik="Portföy boşluğu analizinden ön dolduruldu">
            {[
              onDoldurma.ilce && `${onDoldurma.ilce}`,
              onDoldurma.islem_turu && ISLEM_TURU[onDoldurma.islem_turu],
              onDoldurma.oda_sayisi && `${onDoldurma.oda_sayisi}`,
            ]
              .filter(Boolean)
              .join(" · ")}{" "}
            kriterleri forma aktarıldı. Kaydettiğinizde bu kriteri bekleyen müşteriler otomatik eşleştirilir.
          </Uyari>
        </div>
      )}

      {musteriler.length === 0 ? (
        <Uyari tur="uyari" baslik="Önce müşteri kaydı gerekiyor.">
          <p className="mb-3">
            Her emlak kaydı bir sahibe bağlanır. Lütfen önce emlağın sahibini
            müşteri olarak kaydedin.
          </p>
          <BagButon href="/panel/musteriler/yeni" boyut="sm">
            Müşteri kaydına git
          </BagButon>
        </Uyari>
      ) : (
        <div className="max-w-4xl">
          <EmlakFormu
            musteriler={musteriler}
            varsayilanSahip={sahip}
            onDoldurma={onDoldurma}
          />
        </div>
      )}
    </>
  );
}
