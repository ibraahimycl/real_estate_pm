import Link from "next/link";
import { Suspense } from "react";
import { Globe, MapPin, Mail, Phone } from "lucide-react";
import { Marka } from "@/components/Marka";
import { SiteHeader } from "@/components/SiteHeader";
import { MobilAltBar } from "@/components/MobilAltBar";
import { oturumProfili, emlakciMi } from "@/lib/auth";
import { isyeriGetir } from "@/modules/isyeri/queries";
import { telefon } from "@/lib/bicim";

const POPULER_ARAMALAR = [
  { baslik: "İstanbul", alt: "Satılık ve kiralık ilanlar", href: "/?il=%C4%B0stanbul#ilan-sonuclari" },
  { baslik: "Ankara", alt: "Tüm aktif portföy", href: "/?il=Ankara#ilan-sonuclari" },
  { baslik: "İzmir", alt: "Konut ve yazlıklar", href: "/?il=%C4%B0zmir#ilan-sonuclari" },
  { baslik: "Antalya", alt: "Villa ve residence", href: "/?il=Antalya#ilan-sonuclari" },
  { baslik: "Bursa", alt: "Satılık 3+1 daireler", href: "/?il=Bursa#ilan-sonuclari" },
  { baslik: "Muğla", alt: "Müstakil ve sahil mülkleri", href: "/?il=Mu%C4%9Fla#ilan-sonuclari" },
];

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  const [profil, ofis] = await Promise.all([oturumProfili(), isyeriGetir()]);
  const yonetici = emlakciMi(profil);

  const headerProfil = profil
    ? {
        ad: profil.ad,
        soyad: profil.soyad,
        eposta: profil.eposta,
        yonetici,
      }
    : null;

  return (
    <div className="flex min-h-dvh flex-col bg-zemin">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-metin focus:px-4 py-2 focus:text-white yazdirma-gizle"
        href="#ana-icerik"
      >
        İçeriğe geç
      </a>

      <Suspense
        fallback={
          <header className="sticky top-0 z-40 h-20 border-b border-cizgi bg-white yazdirma-gizle" />
        }
      >
        <SiteHeader unvan={ofis?.unvan} profil={headerProfil} />
      </Suspense>

      <main id="ana-icerik" tabIndex={-1} className="flex-1 pb-16 lg:pb-0">
        {children}
      </main>

      {/* Airbnb tarzı #F7F7F7 çok sütunlu alt bilgi */}
      <footer className="border-t border-cizgi-koyu bg-yuzey-alt yazdirma-gizle pb-16 lg:pb-0">
        {/* Popüler Bölge Aramaları (Airbnb footer üst ilham şeridi) */}
        <div className="mx-auto max-w-[1440px] border-b border-cizgi-koyu px-4 py-10 sm:px-6 lg:px-10">
          <h2 className="font-display text-[18px] font-bold tracking-[-0.01em] text-metin">
            Türkiye&apos;de popüler aramalar
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-6">
            {POPULER_ARAMALAR.map((item) => (
              <Link
                key={item.baslik}
                href={item.href}
                className="group block"
              >
                <p className="text-[14px] font-semibold text-metin group-hover:underline">
                  {item.baslik}
                </p>
                <p className="text-[13px] text-metin-silik">{item.alt}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* 3 Sütunlu Ana Footer */}
        <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6 lg:px-10">
          <div>
            <p className="text-[14px] font-semibold text-metin">İletişim ve Ofis</p>
            <address className="mt-3 space-y-2 text-[14px] not-italic text-metin-ikincil">
              <p className="font-medium text-metin">
                {ofis?.unvan ?? "Başkent Emlak Yönetim Ltd. Şti."}
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-metin-silik" />
                <span>
                  {ofis
                    ? `${ofis.adres}, ${ofis.ilce} / ${ofis.il}`
                    : "Kızılırmak Mah. Dumlupınar Blv. No:12/5, Çankaya / Ankara"}
                </span>
              </p>
              <p className="flex items-center gap-2 rakam">
                <Phone className="size-4 shrink-0 text-metin-silik" />
                <span>{telefon(ofis?.telefon ?? "03124445566")}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="size-4 shrink-0 text-metin-silik" />
                <span>{ofis?.eposta ?? "info@baskentemlak.com"}</span>
              </p>
            </address>
          </div>

          <div>
            <p className="text-[14px] font-semibold text-metin">Keşfet</p>
            <ul className="mt-3 space-y-2.5 text-[14px] text-metin-ikincil">
              <li>
                <Link href="/?islem=satilik#ilan-sonuclari" className="hover:underline hover:text-metin">
                  Satılık konut ve villalar
                </Link>
              </li>
              <li>
                <Link href="/?islem=kiralik#ilan-sonuclari" className="hover:underline hover:text-metin">
                  Kiralık daire ve ticari alanlar
                </Link>
              </li>
              <li>
                <Link href="/ai-danisman" className="hover:underline hover:text-metin">
                  AI Emlak Danışmanı
                </Link>
              </li>
              <li>
                <Link href="/araclar" className="hover:underline hover:text-metin">
                  Vergi, Tapu &amp; Finansal Araçlar
                </Link>
              </li>
              <li>
                <Link href="/hesabim/taleplerim/yeni" className="hover:underline hover:text-metin">
                  Özel arama talebi oluştur
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[14px] font-semibold text-metin">Mülk Sahipleri ve Hesap</p>
            <ul className="mt-3 space-y-2.5 text-[14px] text-metin-ikincil">
              <li>
                <Link href="/hesabim/ilanlarim/yeni" className="hover:underline hover:text-metin">
                  Mülkünüzü ilan verin
                </Link>
              </li>
              <li>
                <Link href="/hesabim/favorilerim" className="hover:underline hover:text-metin">
                  Kaydettiğim ilanlar
                </Link>
              </li>
              <li>
                <Link href="/hesabim/randevularim" className="hover:underline hover:text-metin">
                  Randevu takibi
                </Link>
              </li>
              <li>
                <Link href={yonetici ? "/panel" : "/giris"} className="hover:underline hover:text-metin">
                  {yonetici ? "Emlakçı yönetim paneli" : "Danışman / Müşteri girişi"}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Alt Yasal & Dil Şeridi */}
        <div className="border-t border-cizgi-koyu">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-5 text-[13px] text-metin-silik sm:px-6 lg:px-10">
            <div className="flex flex-wrap items-center gap-3">
              <Marka boyut="sm" unvan={ofis?.unvan} />
              <span aria-hidden>·</span>
              <span>© {new Date().getFullYear()} {ofis?.unvan ?? "Başkent Emlak"}</span>
              <span className="hidden sm:inline" aria-hidden>·</span>
              <span className="hidden sm:inline">Emlak Yönetim Platformu</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px]">
              <Link href="/hukuki/kvkk-aydinlatma" className="hover:text-metin hover:underline">
                KVKK Aydınlatma
              </Link>
              <Link href="/hukuki/gizlilik-politikasi" className="hover:text-metin hover:underline">
                Gizlilik
              </Link>
              <Link href="/hukuki/uyelik-sozlesmesi" className="hover:text-metin hover:underline">
                Üyelik Sözleşmesi
              </Link>
              <Link href="/hukuki/kullanim-kosullari" className="hover:text-metin hover:underline">
                Kullanım Koşulları
              </Link>
              <Link href="/hukuki/cerez-politikasi" className="hover:text-metin hover:underline">
                Çerezler
              </Link>
              <span className="inline-flex items-center gap-1.5 font-semibold text-metin">
                <Globe className="size-4" />
                Türkçe (TR)
              </span>
              <span className="font-semibold text-metin">₺ TRY</span>
            </div>
          </div>
        </div>
      </footer>

      <MobilAltBar girisli={Boolean(profil)} />
    </div>
  );
}
