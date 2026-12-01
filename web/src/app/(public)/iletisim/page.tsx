import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { oturumProfili } from "@/lib/auth";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import { IletisimFormu, type IletisimIlanSecenegi } from "@/components/IletisimFormu";

export const metadata: Metadata = {
  title: "Görüş ve Öneri",
  description:
    "Emlak danışmanlarımıza soru, görüş, öneri veya ilan hakkında mesaj gönderin.",
};

export default async function IletisimSayfasi({
  searchParams,
}: PageProps<"/iletisim">) {
  const sp = await searchParams;
  const ilanParam = typeof sp.ilan === "string" ? sp.ilan : "";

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
    <div className="mx-auto max-w-[820px] px-4 py-8 sm:px-6 lg:px-10">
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
            <Mail className="size-5" />
          </span>
          <div>
            <h1 className="font-display text-[24px] font-bold tracking-[-0.02em] text-metin">
              Görüş ve Öneri
            </h1>
            <p className="text-[13.5px] text-metin-silik">
              Sorularınızı, geri bildirimlerinizi veya ilgilendiğiniz ilanla ilgili mesajınızı ekibimize iletin.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-cizgi bg-white p-5 sm:p-7">
        <IletisimFormu
          baslangicAdSoyad={adSoyad}
          baslangicEposta={profil?.eposta ?? ""}
          varsayilanEmlakId={ilanParam}
          ilanlar={ilanlar}
        />
      </div>
    </div>
  );
}
