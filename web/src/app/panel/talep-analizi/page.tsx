import type { Metadata } from "next";
import { karsilanamayanTalepler } from "@/modules/arama/queries";
import { panelAnalitikVerisi } from "@/modules/kpi/queries";
import { SayfaBasligi } from "@/components/panel/SayfaBasligi";
import { BoslukMatrisi } from "@/components/panel/analitik/BoslukMatrisi";
import { Kart } from "@/components/ui/Kart";
import { BosDurum } from "@/components/ui/BosDurum";
import { BagButon } from "@/components/ui/Buton";
import type { KarsilanamayanTalep } from "@/types/database";

export const metadata: Metadata = { title: "Talep Analizi — Portföy Boşluğu Matrisi" };

export default async function TalepAnaliziSayfasi() {
  const [satirlarHam, analitik] = await Promise.all([
    karsilanamayanTalepler(),
    panelAnalitikVerisi(),
  ]);
  const satirlar = satirlarHam as KarsilanamayanTalep[];

  const aktifEmlaklar = analitik.emlaklar.filter(
    (e) => e.durum === "aktif" || e.durum === "rezerve",
  );
  const aktifTalepler = analitik.talepler.filter((t) => t.durum === "aktif");

  return (
    <>
      <SayfaBasligi
        baslik="Talep Analizi ve Portföy Boşluğu"
        aciklama="Müşterilerin aradığı ancak portföyde karşılığı bulunmayan kriterler. Bir hücre seçerek bekleyen müşterileri görün ve önceden doldurulmuş ilan ekleme akışını başlatın."
        eylem={
          <>
            <BagButon href="/panel" gorunum="ikincil">
              ← Komuta Merkezi
            </BagButon>
            <BagButon href="/panel/emlaklar/yeni">Yeni İlan</BagButon>
          </>
        }
      />

      {satirlar.length === 0 ? (
        <Kart>
          <BosDurum
            baslik="Karşılanamayan talep yok"
            aciklama="Şu ana kadar yapılan tüm aramalar en az bir sonuç döndürdü. Ziyaretçiler arama yaptıkça bu ekran canlı olarak dolar."
            eylem={<BagButon href="/panel/arama">Arama ekranına git</BagButon>}
          />
        </Kart>
      ) : (
        <BoslukMatrisi
          satirlar={satirlar}
          aktifEmlaklar={aktifEmlaklar}
          aktifTalepler={aktifTalepler}
        />
      )}
    </>
  );
}
