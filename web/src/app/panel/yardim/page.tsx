import type { Metadata } from "next";
import { HelpCircle } from "lucide-react";
import { PanelYardimIcerik } from "./PanelYardimIcerik";

export const metadata: Metadata = {
  title: "Danışman Yardım & Rehber | Yönetim Paneli",
};

export default function PanelYardimSayfasi() {
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-marka-50 text-marka-600">
          <HelpCircle className="size-5" />
        </span>
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-[-0.02em] text-metin">
            Danışman Yardım &amp; Kullanım Rehberi
          </h1>
          <p className="mt-0.5 text-[13.5px] text-metin-silik">
            Portföy ekleme, müşteri &amp; talep eşleştirme, randevular, sözleşmeler ve mevzuat araçları hakkında hızlı kullanım kılavuzu.
          </p>
        </div>
      </div>

      <PanelYardimIcerik />
    </div>
  );
}
