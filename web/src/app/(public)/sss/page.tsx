import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, HelpCircle } from "lucide-react";
import { oturumProfili } from "@/lib/auth";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import type { IletisimIlanSecenegi } from "@/components/IletisimFormu";
import { SssIcerik } from "./SssIcerik";

export const metadata: Metadata = {
  title: "Sıkça Sorulan Sorular (SSS)",
  description:
    "Üyelik, ilan arama, karşılaştırma, randevu, AI Emlak Danışmanı ve finansal araçlar hakkında sıkça sorulan sorular.",
};

export default async function SssSayfasi() {
  const supabase = await sunucuIstemcisi();
  const [profil, { data: ilanData }] = await Promise.all([
    oturumProfili(),
    supabase
      .from("ilanlar_public")
      .select("id, ilan_no, baslik")
      .order("ilan_no", { ascending: false })
      .limit(50),
  ]);

  const ilanlar = (ilanData ?? []) as IletisimIlanSecenegi[];
  const adSoyad = profil ? `${profil.ad} ${profil.soyad}`.trim() : "";

  return (
    <div className="mx-auto max-w-[960px] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mb-6">
        <Link
          href="/"
          className="mb-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-marka-600 hover:underline"
        >
          <ArrowLeft className="size-3.5" />
          İlanlara dön
        </Link>
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-marka-50 text-marka-600">
            <HelpCircle className="size-5" />
          </span>
          <div>
            <h1 className="font-display text-[24px] font-bold tracking-[-0.02em] text-metin">
              Sıkça Sorulan Sorular
            </h1>
            <p className="text-[13.5px] text-metin-silik">
              Platform kullanımı, alım-satım süreçleri, randevular ve araçlarımızla ilgili merak ettikleriniz
            </p>
          </div>
        </div>
      </div>

      <SssIcerik
        oturumAdSoyad={adSoyad}
        oturumEposta={profil?.eposta ?? ""}
        ilanlar={ilanlar}
      />
    </div>
  );
}
