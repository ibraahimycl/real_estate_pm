import Link from "next/link";
import type { Metadata } from "next";
import { panelAnalitikVerisi } from "@/modules/kpi/queries";
import { isyeriGetir } from "@/modules/isyeri/queries";
import { SayfaBasligi } from "@/components/panel/SayfaBasligi";
import { KomutaMerkezi } from "@/components/panel/analitik/KomutaMerkezi";
import { BagButon } from "@/components/ui/Buton";
import { Uyari } from "@/components/ui/Uyari";

export const metadata: Metadata = { title: "Genel Bakış — Karar Destek Paneli" };

/** Emlakçı Karar Destek ve Analitik Komuta Merkezi. */
export default async function PanelAnaSayfa() {
  const [veri, ofis] = await Promise.all([panelAnalitikVerisi(), isyeriGetir()]);

  return (
    <>
      <SayfaBasligi
        baslik="Karar Destek Merkezi"
        aciklama={`${ofis?.unvan ?? "Başkent Emlak"} · Canlı portföy istihbaratı, arz–talep analizi ve gelir simülasyonu`}
        eylem={
          <>
            <BagButon href="/panel/talep-analizi" gorunum="ikincil">
              Portföy Boşluğu Matrisi
            </BagButon>
            <BagButon href="/panel/musteriler/yeni" gorunum="ikincil">
              Yeni Müşteri
            </BagButon>
            <BagButon href="/panel/emlaklar/yeni">Yeni İlan</BagButon>
          </>
        }
      />

      {!ofis && (
        <div className="mb-5">
          <Uyari tur="uyari" baslik="İş yeri tanımı eksik">
            Emlak kaydı oluşturabilmek için önce iş yeri bilgilerini
            tanımlamalısınız.{" "}
            <Link href="/panel/isyeri" className="font-semibold underline">
              İş Yeri Tanımı&apos;na git →
            </Link>
          </Uyari>
        </div>
      )}

      <KomutaMerkezi veri={veri} />
    </>
  );
}
