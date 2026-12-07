import Link from "next/link";
import { gerektirGiris, emlakciMi } from "@/lib/auth";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import { isyeriGetir } from "@/modules/isyeri/queries";
import {
  ilanBildirimiOkunmamisMi,
  okunanIlanlariGetir,
} from "@/modules/emlak/bildirim";
import {
  gorulmemisEmlakciIptaliMi,
  musteriGorulenIptalleriGetir,
} from "@/modules/randevu/iptalBildirim";
import { Marka } from "@/components/Marka";
import { CikisButonu } from "@/components/CikisButonu";
import { TemaDugmesi } from "@/components/TemaDugmesi";
import { MobilAltBar } from "@/components/MobilAltBar";
import { PanelMenu, type MenuGrubu } from "@/components/panel/PanelMenu";
import { BagButon } from "@/components/ui/Buton";

export default async function HesabimLayout({
  children,
}: LayoutProps<"/hesabim">) {
  const profil = await gerektirGiris();
  const supabase = await sunucuIstemcisi();

  // Emlakçı kendi girdiği ilanı onaylamak zorunda kalmasın: panelden girilen
  // ilan doğrudan yayına girer, müşterinin ilanını ise danışman onaylar.
  const ilanVerYolu = emlakciMi(profil)
    ? "/panel/emlaklar/yeni"
    : "/hesabim/ilanlarim/yeni";

  const [
    { data: sahipIlanlari },
    { count: okunmamis },
    { data: iptalRandevular },
    ofis,
    okunanIlanlar,
    gorulenRandevuIptalleri,
  ] = await Promise.all([
    supabase
      .from("emlaklar")
      .select("id, durum, danisman_id, updated_at")
      .eq("sahip_profil_id", profil.id),
    supabase
      .from("mesajlar")
      .select("id", { count: "exact", head: true })
      .eq("profil_id", profil.id)
      .eq("okundu", false),
    supabase
      .from("randevular")
      .select("id, durum, musteri_notu, updated_at")
      .eq("profil_id", profil.id)
      .eq("durum", "iptal"),
    isyeriGetir(),
    okunanIlanlariGetir(profil.id),
    musteriGorulenIptalleriGetir(profil.id),
  ]);

  const okunmamisIlanSayisi = (sahipIlanlari ?? []).filter((ilan) =>
    ilanBildirimiOkunmamisMi(ilan, okunanIlanlar),
  ).length;
  const gorulmemisRandevuIptali = (iptalRandevular ?? []).filter((r) =>
    gorulmemisEmlakciIptaliMi(r, gorulenRandevuIptalleri),
  ).length;

  const gruplar: MenuGrubu[] = [
    {
      baslik: "Hesabım",
      ogeler: [
        { yol: "/hesabim", etiket: "Özet" },
        { yol: "/hesabim/profilim", etiket: "Profil Bilgilerim" },
        { yol: "/hesabim/guvenlik", etiket: "Hesap Güvenliği & 2FA" },
        { yol: "/hesabim/gizlilik", etiket: "Gizlilik & KVKK Merkezi" },
        { yol: "/hesabim/bildirimler", etiket: "Bildirim Merkezi" },
        { yol: "/sss", etiket: "Yardım ve SSS" },
      ],
    },
    {
      baslik: "Aramalarım",
      ogeler: [
        { yol: "/hesabim/favorilerim", etiket: "Kaydettiğim İlanlar" },
        { yol: "/hesabim/taleplerim", etiket: "Taleplerim" },
        {
          yol: "/hesabim/mesajlarim",
          etiket: "Mesajlarım",
          rozet: okunmamis ?? 0,
        },
        {
          yol: "/hesabim/randevularim",
          etiket: "Randevularım",
          rozet: gorulmemisRandevuIptali,
        },
        { yol: "/hesabim/gorusmelerim", etiket: "AI Görüşmelerim" },
      ],
    },
    {
      baslik: "Mülklerim",
      ogeler: [
        { yol: ilanVerYolu, etiket: "Yeni İlan Oluştur" },
        {
          yol: "/hesabim/ilanlarim",
          etiket: "İlanlarım",
          rozet: okunmamisIlanSayisi,
        },
        { yol: "/hesabim/sozlesmelerim", etiket: "Sözleşmelerim" },
      ],
    },
  ];

  const basHarfler = `${profil.ad.charAt(0)}${profil.soyad.charAt(0)}`.toUpperCase();

  return (
    <div className="flex min-h-dvh flex-col bg-zemin">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-metin focus:px-4 focus:py-2 focus:text-white yazdirma-gizle"
        href="#ana-icerik"
      >
        İçeriğe geç
      </a>

      <header className="sticky top-0 z-40 h-20 border-b border-cizgi bg-white/95 backdrop-blur-md yazdirma-gizle">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
          <Marka unvan={ofis?.unvan} />
          <div className="flex items-center gap-3">
            {emlakciMi(profil) && (
              <BagButon href="/panel" gorunum="ikincil" boyut="sm">
                Yönetim paneli
              </BagButon>
            )}
            <Link
              href="/"
              className="rounded-full px-3.5 py-2 text-[14px] font-semibold text-metin hover:bg-yuzey-alt transition-colors"
            >
              İlanlar
            </Link>
            <TemaDugmesi boyut="sm" />
            <CikisButonu />
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-8 px-4 py-8 pb-24 sm:px-6 lg:flex-row lg:px-10 lg:pb-10">
        <aside className="hidden w-64 shrink-0 lg:block yazdirma-gizle">
          <div className="mb-5 flex items-center gap-3 rounded-2xl border border-cizgi-koyu bg-white p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-metin text-[13px] font-bold text-white">
              {basHarfler}
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-metin truncate">
                {profil.ad} {profil.soyad}
              </p>
              <p className="truncate text-[12px] text-metin-silik">
                {profil.eposta}
              </p>
            </div>
          </div>
          <PanelMenu gruplar={gruplar} />
        </aside>

        <details className="rounded-xl border border-cizgi-koyu bg-white px-4 lg:hidden yazdirma-gizle">
          <summary className="cursor-pointer py-3.5 text-[14px] font-semibold text-metin">
            Hesap menüsü
          </summary>
          <div className="pb-4">
            <PanelMenu gruplar={gruplar} />
          </div>
        </details>

        <main id="ana-icerik" tabIndex={-1} className="min-w-0 flex-1">
          {children}
        </main>
      </div>

      <MobilAltBar girisli />
    </div>
  );
}
