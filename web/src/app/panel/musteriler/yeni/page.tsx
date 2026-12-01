import type { Metadata } from "next";
import { SayfaBasligi } from "@/components/panel/SayfaBasligi";
import { MusteriFormu } from "../MusteriFormu";

export const metadata: Metadata = { title: "Yeni Müşteri" };

export default function YeniMusteriSayfasi() {
  return (
    <>
      <SayfaBasligi
        baslik="Yeni Müşteri"
        aciklama="Müşterinin iletişim ve kimlik bilgilerini kaydedin."
      />
      <div className="max-w-3xl">
        <MusteriFormu />
      </div>
    </>
  );
}
