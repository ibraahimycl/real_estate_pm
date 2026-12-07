import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Bell,
  Building2,
  Calendar,
  Heart,
  MessageSquare,
  PlusCircle,
  Sparkles,
} from "lucide-react";
import { gerektirGiris, emlakciMi } from "@/lib/auth";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import { Kart, KartGovde } from "@/components/ui/Kart";
import { SayfaBasligi } from "@/components/panel/SayfaBasligi";
import { BagButon } from "@/components/ui/Buton";
import { sayi } from "@/lib/bicim";

export const metadata: Metadata = { title: "Hesabım" };

export default async function HesabimSayfasi() {
  const profil = await gerektirGiris();
  // Emlakçı kendi girdiği ilanı onaylamak zorunda kalmasın: panelden girilen
  // ilan doğrudan yayına girer, müşterinin ilanını ise danışman onaylar.
  const ilanVerYolu = emlakciMi(profil)
    ? "/panel/emlaklar/yeni"
    : "/hesabim/ilanlarim/yeni";

  const supabase = await sunucuIstemcisi();

  const [
    { count: favori },
    { count: talep },
    { count: randevu },
    { count: ilan },
    { count: mesaj },
  ] = await Promise.all([
    supabase
      .from("favoriler")
      .select("emlak_id", { count: "exact", head: true })
      .eq("profil_id", profil.id),
    supabase
      .from("talepler")
      .select("id", { count: "exact", head: true })
      .eq("profil_id", profil.id)
      .eq("durum", "aktif"),
    supabase
      .from("randevular")
      .select("id", { count: "exact", head: true })
      .eq("profil_id", profil.id),
    supabase
      .from("emlaklar")
      .select("id", { count: "exact", head: true })
      .eq("sahip_profil_id", profil.id),
    supabase
      .from("mesajlar")
      .select("id", { count: "exact", head: true })
      .eq("profil_id", profil.id)
      .eq("okundu", false),
  ]);

  const ozetKartlari = [
    {
      etiket: "Favorilerim",
      aciklama: "Kaydettiğiniz satılık ve kiralık ilanlar",
      adet: favori,
      yol: "/hesabim/favorilerim",
      ikon: Heart,
    },
    {
      etiket: "Aktif taleplerim",
      aciklama: "Eşleşme takibindeki arama kriterleriniz",
      adet: talep,
      yol: "/hesabim/taleplerim",
      ikon: Bell,
    },
    {
      etiket: "Randevularım",
      aciklama: "Yerinde inceleme ve görüşme planları",
      adet: randevu,
      yol: "/hesabim/randevularim",
      ikon: Calendar,
    },
    {
      etiket: "Okunmamış mesajlar",
      aciklama: "Yeni eşleşen ilan bildirimleri",
      adet: mesaj,
      yol: "/hesabim/mesajlarim",
      ikon: MessageSquare,
    },
  ];

  return (
    <>
      <SayfaBasligi
        baslik={`Hoş geldiniz, ${profil.ad}`}
        aciklama="Favori ilanlarınızı, randevularınızı ve mülk taleplerinizi tek yerden yönetin."
        eylem={<BagButon href="/">İlanları keşfet</BagButon>}
      />

      {/* Airbnb hesap özet kart ızgarası */}
      <section aria-labelledby="hesap-takip">
        <h2 id="hesap-takip" className="sr-only">
          Hesap özeti
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {ozetKartlari.map(({ etiket, aciklama, adet, yol, ikon: Ikon }) => (
            <Link
              key={yol}
              href={yol}
              className="group flex items-start justify-between gap-4 rounded-2xl border border-cizgi-koyu bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.05)] hover:border-metin transition-all"
            >
              <div>
                <Ikon className="size-6 text-metin stroke-[1.75]" />
                <p className="mt-3 font-display text-[16px] font-bold text-metin group-hover:underline">
                  {etiket}
                </p>
                <p className="mt-0.5 text-[13px] text-metin-silik">{aciklama}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="rakam font-display text-[22px] font-extrabold text-metin">
                  {adet === null ? "—" : sayi(adet)}
                </span>
                <ArrowRight className="size-4 text-metin-silik transition-transform group-hover:translate-x-0.5 group-hover:text-metin" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Kart>
          <KartGovde>
            <div className="flex items-center gap-2 text-marka-600 mb-2">
              <Sparkles className="size-4.5" />
              <span className="text-[12px] font-bold uppercase tracking-[0.05em]">
                Akıllı Eşleştirme
              </span>
            </div>
            <h2 className="font-display text-[18px] font-bold text-metin">
              Arama talebi oluşturun
            </h2>
            <p className="mt-1.5 text-[14px] text-metin-ikincil leading-relaxed">
              Aradığınız kriterleri kaydedin; portföyümüze uygun ilan girdiği anda otomatik bildirim alın.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <BagButon href="/hesabim/taleplerim/yeni">Talep oluştur</BagButon>
              <BagButon href="/ai-danisman" gorunum="ikincil">
                AI danışmana sor
              </BagButon>
            </div>
          </KartGovde>
        </Kart>

        <Kart>
          <KartGovde>
            <div className="flex items-center gap-2 text-metin-silik mb-2">
              <Building2 className="size-4.5" />
              <span className="text-[12px] font-bold uppercase tracking-[0.05em]">
                Mülk Sahipleri
              </span>
            </div>
            <h2 className="font-display text-[18px] font-bold text-metin">
              {(ilan ?? 0) > 0
                ? "Mülklerinizin performansı"
                : "Satılık veya kiralık ilan verin"}
            </h2>
            <p className="mt-1.5 text-[14px] text-metin-ikincil leading-relaxed">
              {(ilan ?? 0) > 0 ? (
                <>
                  Emlak ofisine verdiğiniz{" "}
                  <strong className="text-metin">{ilan}</strong> ilan bulunuyor.
                  Yeni bir mülk için ilan talebi oluşturup danışman onayına
                  gönderebilirsiniz.
                </>
              ) : (
                "Satmak veya kiralamak istediğiniz mülkün bilgilerini girip emlak danışmanı onayına gönderebilirsiniz."
              )}
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <BagButon href={ilanVerYolu}>
                <PlusCircle className="size-4" />
                Yeni İlan Oluştur
              </BagButon>
              {(ilan ?? 0) > 0 && (
                <BagButon href="/hesabim/ilanlarim" gorunum="ikincil">
                  İlanlarımı gör
                </BagButon>
              )}
            </div>
          </KartGovde>
        </Kart>
      </div>
    </>
  );
}
