import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { musteriGetir } from "@/modules/musteri/queries";
import { TalepFormu } from "@/app/hesabim/taleplerim/yeni/TalepFormu";
import { SayfaBasligi } from "@/components/panel/SayfaBasligi";
import { BagButon } from "@/components/ui/Buton";

export const metadata: Metadata = { title: "Arama Talebi Oluştur" };

export default async function MusteriTalebi({
  params,
}: PageProps<"/panel/musteriler/[id]/talep">) {
  const { id } = await params;
  const musteri = await musteriGetir(id);
  if (!musteri) notFound();
  const adSoyad = `${musteri.ad} ${musteri.soyad}`;
  return (
    <div className="max-w-3xl">
      <SayfaBasligi
        baslik="Arama talebi oluştur"
        aciklama={adSoyad}
        eylem={
          <BagButon href={`/panel/musteriler/${id}`} gorunum="ikincil">
            Müşteriye dön
          </BagButon>
        }
      />
      <TalepFormu
        profilId={id}
        adSoyad={adSoyad}
        telefon={musteri.cep_telefon}
        eposta={musteri.eposta}
      />
    </div>
  );
}
