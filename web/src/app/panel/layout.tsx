import { gerektirEmlakci } from "@/lib/auth";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import { isyeriGetir } from "@/modules/isyeri/queries";
import {
  gorulmemisMusteriIptaliMi,
  gorulenIptalleriGetir,
} from "@/modules/randevu/iptalBildirim";
import { Marka } from "@/components/Marka";
import { CikisButonu } from "@/components/CikisButonu";
import { TemaDugmesi } from "@/components/TemaDugmesi";
import { PanelMenu, type MenuGrubu } from "@/components/panel/PanelMenu";
import { ROL } from "@/lib/etiketler";
import Link from "next/link";

export default async function PanelLayout({ children }: LayoutProps<"/panel">) {
  const profil = await gerektirEmlakci();
  const supabase = await sunucuIstemcisi();

  const [
    { count: bekleyenRandevu },
    { data: iptalRandevular },
    { count: okunmamisMesaj },
    { count: bekleyenIlanTalebi },
    { count: okunmamisPosta },
    ofis,
    gorulenIptaller,
  ] = await Promise.all([
    supabase
      .from("randevular")
      .select("id", { count: "exact", head: true })
      .eq("durum", "talep"),
    supabase
      .from("randevular")
      .select("id, durum, musteri_notu, updated_at")
      .eq("durum", "iptal"),
    supabase
      .from("mesajlar")
      .select("id", { count: "exact", head: true })
      .eq("okundu", false),
    supabase
      .from("emlaklar")
      .select("id", { count: "exact", head: true })
      .eq("durum", "pasif")
      .is("danisman_id", null),
    supabase
      .from("posta_mesajlari")
      .select("id", { count: "exact", head: true })
      .eq("okundu", false)
      .then((res) => (res.error ? { count: 0 } : res)),
    isyeriGetir(),
    gorulenIptalleriGetir(profil.id),
  ]);

  const gorulmemisIptalSayisi = (iptalRandevular ?? []).filter((r) =>
    gorulmemisMusteriIptaliMi(r, gorulenIptaller),
  ).length;
  const randevuRozetSayisi = (bekleyenRandevu ?? 0) + gorulmemisIptalSayisi;

  const gruplar: MenuGrubu[] = [
    {
      baslik: "Genel",
      ogeler: [{ yol: "/panel", etiket: "Genel Bakış" }],
    },
    {
      baslik: "Ofis ve Portföy",
      ogeler: [
        { yol: "/panel/isyeri", etiket: "İş Yeri Tanımı" },
        { yol: "/panel/musteriler", etiket: "Müşteriler" },
        { yol: "/panel/emlaklar", etiket: "Emlak Kayıtları" },
      ],
    },
    {
      baslik: "Arama ve Takip",
      ogeler: [
        { yol: "/panel/arama", etiket: "Emlak Arama" },
        {
          yol: "/panel/ilan-talepleri",
          etiket: "İlan Talepleri",
          rozet: bekleyenIlanTalebi ?? 0,
        },
        { yol: "/panel/talepler", etiket: "Müşteri Talepleri" },
        { yol: "/panel/talep-analizi", etiket: "Talep Analizi" },
        {
          yol: "/panel/randevular",
          etiket: "Randevular",
          rozet: randevuRozetSayisi,
        },
        {
          yol: "/panel/mesajlar",
          etiket: "AI Mesajları",
          rozet: okunmamisMesaj ?? 0,
        },
        {
          yol: "/panel/posta-kutusu",
          etiket: "Posta Kutusu",
          rozet: okunmamisPosta ?? 0,
        },
        { yol: "/panel/gorusmeler", etiket: "AI Görüşmeleri" },
        { yol: "/panel/sozlesmeler", etiket: "Sözleşmeler" },
      ],
    },
    {
      baslik: "Mevzuat & Finans",
      ogeler: [
        { yol: "/panel/vergi-analizi", etiket: "Vergi & Maliyet Analizi" },
        { yol: "/panel/uyumluluk", etiket: "EİDS, Şablon & Ödeme" },
      ],
    },
    {
      baslik: "Destek",
      ogeler: [{ yol: "/panel/yardim", etiket: "Yardım & Rehber" }],
    },
  ];

  const basHarfler = `${profil.ad.charAt(0)}${profil.soyad.charAt(0)}`.toUpperCase();

  return (
    <div className="flex min-h-dvh bg-yuzey-alt">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-metin focus:px-4 focus:py-2 focus:text-white yazdirma-gizle"
        href="#ana-icerik"
      >
        İçeriğe geç
      </a>

      {/* Temiz beyaz sabit yan menü */}
      <aside className="hidden lg:flex lg:sticky lg:top-0 lg:h-dvh w-64 shrink-0 flex-col border-r border-cizgi-koyu bg-white yazdirma-gizle">
        <div className="flex h-20 items-center px-5 border-b border-cizgi">
          <Marka boyut="sm" href="/" unvan={ofis?.unvan} altBaslikGoster />
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-5">
          <PanelMenu gruplar={gruplar} />
        </div>
        <div className="border-t border-cizgi px-5 py-4">
          <div className="flex items-center gap-2.5 mb-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-metin text-[11px] font-bold text-white">
              {basHarfler}
            </span>
            <div className="min-w-0">
              <p className="text-[13.5px] font-semibold text-metin truncate">
                {profil.ad} {profil.soyad}
              </p>
              <p className="text-[11.5px] text-metin-silik">{ROL[profil.rol]}</p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 text-[13px]">
            <div className="flex items-center gap-2.5">
              <Link
                href="/"
                className="font-semibold text-marka-600 hover:underline"
              >
                Siteyi gör
              </Link>
              <span className="text-cizgi-koyu">·</span>
              <CikisButonu />
            </div>
            <TemaDugmesi boyut="sm" />
          </div>
        </div>
      </aside>

      {/* Ana içerik */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden flex h-16 items-center justify-between gap-3 border-b border-cizgi bg-white px-4 yazdirma-gizle">
          <Marka boyut="sm" href="/" unvan={ofis?.unvan} />
          <div className="flex items-center gap-2">
            <TemaDugmesi boyut="sm" />
            <CikisButonu />
          </div>
        </header>
        <details className="border-b border-cizgi bg-white px-4 lg:hidden yazdirma-gizle">
          <summary className="cursor-pointer py-3 text-[14px] font-semibold text-metin">
            Panel menüsü
          </summary>
          <div className="pb-4">
            <PanelMenu gruplar={gruplar} />
          </div>
        </details>

        <main
          id="ana-icerik"
          tabIndex={-1}
          className="flex-1 px-4 py-6 sm:px-8 sm:py-8 max-w-[1360px] w-full"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
