"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Bell,
  Building2,
  Calculator,
  Calendar,
  FileLock2,
  Heart,
  Home,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { Marka } from "@/components/Marka";
import { cikisYap } from "@/modules/auth/actions";

export type HeaderProfil = {
  ad: string;
  soyad: string;
  eposta: string;
  yonetici: boolean;
};

export function SiteHeader({
  unvan,
  profil,
}: {
  unvan?: string | null;
  profil: HeaderProfil | null;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [menuAcik, setMenuAcik] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const islem = searchParams.get("islem");
  const anaSayfa = pathname === "/";

  useEffect(() => {
    function disTikla(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuAcik(false);
      }
    }
    function tus(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuAcik(false);
    }
    document.addEventListener("mousedown", disTikla);
    document.addEventListener("keydown", tus);
    return () => {
      document.removeEventListener("mousedown", disTikla);
      document.removeEventListener("keydown", tus);
    };
  }, []);

  const basHarfler = profil
    ? `${profil.ad.charAt(0)}${profil.soyad.charAt(0)}`.toUpperCase()
    : "";

  const satilikAktif = anaSayfa && islem === "satilik";
  const kiralikAktif = anaSayfa && islem === "kiralik";
  const ilanVerAktif = pathname.startsWith("/hesabim/ilanlarim");
  const aiAktif = pathname === "/ai-danisman";

  return (
    <header className="sticky top-0 z-40 h-20 border-b border-cizgi bg-white/95 backdrop-blur-md yazdirma-gizle">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        {/* Sol: Zillow tarzı emlak navigasyonu (desktop) + mobilde Marka */}
        <div className="flex items-center gap-2 lg:flex-1">
          <div className="lg:hidden">
            <Marka boyut="md" unvan={unvan} />
          </div>
          <nav
            aria-label="Ana menü"
            className="hidden lg:flex items-center gap-2"
          >
            {/* Satılık & Kiralık — Birleşik kapsül seçici */}
            <div className="inline-flex items-center rounded-full border border-[#e3e7ee] bg-[#f5f7fa] p-1">
              <Link
                href="/?islem=satilik#ilan-sonuclari"
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 xl:px-3.5 py-1.5 text-[13.5px] font-semibold transition-all ${
                  satilikAktif
                    ? "bg-white text-marka-600 shadow-[0_1px_3px_rgba(0,0,0,0.10)] ring-1 ring-black/5"
                    : "text-metin hover:bg-white/75 hover:text-marka-600"
                }`}
              >
                <Home className={`size-3.5 ${satilikAktif ? "text-marka-600" : "text-metin-silik"}`} />
                <span>Satılık</span>
              </Link>
              <Link
                href="/?islem=kiralik#ilan-sonuclari"
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 xl:px-3.5 py-1.5 text-[13.5px] font-semibold transition-all ${
                  kiralikAktif
                    ? "bg-white text-marka-600 shadow-[0_1px_3px_rgba(0,0,0,0.10)] ring-1 ring-black/5"
                    : "text-metin hover:bg-white/75 hover:text-marka-600"
                }`}
              >
                <KeyRound className={`size-3.5 ${kiralikAktif ? "text-marka-600" : "text-metin-silik"}`} />
                <span>Kiralık</span>
              </Link>
            </div>

            {/* İlan Ver — Belirgin çerçeveli eylem kapsülü */}
            <Link
              href="/hesabim/ilanlarim/yeni"
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-[13.5px] font-semibold transition-all ${
                ilanVerAktif
                  ? "border-metin bg-metin text-white shadow-xs"
                  : "border-[#d8dee8] bg-white text-metin shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-metin/60 hover:bg-[#f7f8fa]"
              }`}
            >
              <PlusCircle className={`size-3.5 ${ilanVerAktif ? "text-white" : "text-marka-600"}`} />
              <span>İlan Ver</span>
            </Link>

            {/* AI Danışman — Yumuşak mavi-eflatun vurgulu imza kapsül */}
            <Link
              href="/ai-danisman"
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-[13.5px] font-semibold transition-all ${
                aiAktif
                  ? "border-marka-600 bg-marka-600 text-white shadow-[0_2px_8px_rgba(0,106,255,0.28)]"
                  : "border-[#cfe0ff] bg-gradient-to-r from-[#eef5ff] to-[#f4f1ff] text-marka-700 shadow-[0_1px_2px_rgba(0,106,255,0.08)] hover:border-marka-500/60 hover:from-[#e3efff] hover:to-[#ece7ff]"
              }`}
            >
              <Sparkles className={`size-3.5 ${aiAktif ? "text-white" : "text-marka-600"}`} />
              <span>AI Danışman</span>
            </Link>
          </nav>
        </div>

        {/* Orta: Zillow merkezlenmiş logo (desktop) */}
        <div className="hidden lg:flex shrink-0 items-center justify-center">
          <Marka boyut="md" unvan={unvan} />
        </div>

        {/* Sağ: Zillow hızlı bağlantılar + Airbnb kullanıcı kapsül menüsü */}
        <div className="flex items-center justify-end gap-2 sm:gap-2.5 lg:flex-1">
          <Link
            href="/hesabim/taleplerim/yeni"
            className="hidden xl:inline-flex items-center whitespace-nowrap rounded-full border border-[#e3e7ee] bg-[#f5f7fa] px-3.5 py-2 text-[13.5px] font-semibold text-metin hover:border-[#cfd6e2] hover:bg-white transition-all"
          >
            Talep Oluştur
          </Link>

          {profil?.yonetici && (
            <Link
              href="/panel"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-cizgi-koyu bg-white px-3.5 py-2 text-[13px] font-semibold text-metin hover:border-metin hover:bg-yuzey-alt transition-colors"
            >
              <LayoutDashboard className="size-3.5 text-marka-600" />
              Yönetim Paneli
            </Link>
          )}

          {!profil && (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/giris"
                className="rounded-full px-4 py-2 text-[14px] font-semibold text-metin hover:bg-yuzey-alt transition-colors"
              >
                Giriş Yap
              </Link>
              <Link
                href="/kayit"
                className="rounded-full bg-marka-600 px-4 py-2 text-[14px] font-semibold text-white hover:bg-marka-700 transition-colors"
              >
                Kayıt Ol
              </Link>
            </div>
          )}

          {/* Airbnb tarzı kullanıcı & menü kapsülü */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuAcik((v) => !v)}
              aria-expanded={menuAcik}
              aria-haspopup="menu"
              aria-label="Hesap menüsü"
              className="inline-flex h-11 items-center gap-2.5 rounded-full border border-cizgi-koyu bg-white pl-3.5 pr-2 text-metin shadow-[0_1px_2px_rgba(0,0,0,0.08)] hover:shadow-[0_2px_6px_rgba(0,0,0,0.14)] transition-shadow cursor-pointer"
            >
              <Menu className="size-4 text-metin" />
              {profil ? (
                <span className="grid size-8 place-items-center rounded-full bg-metin text-[12px] font-bold text-white">
                  {basHarfler}
                </span>
              ) : (
                <span className="grid size-8 place-items-center rounded-full bg-metin-silik text-white">
                  <User className="size-4" />
                </span>
              )}
            </button>

            {menuAcik && (
              <div
                role="menu"
                className="absolute right-0 mt-2.5 w-64 origin-top-right rounded-2xl border border-cizgi bg-white py-2 shadow-[0_8px_28px_rgba(0,0,0,0.16)] z-50"
              >
                {profil ? (
                  <>
                    <div className="border-b border-cizgi px-4 py-3">
                      <p className="text-[14px] font-semibold text-metin truncate">
                        {profil.ad} {profil.soyad}
                      </p>
                      <p className="text-[12px] text-metin-silik truncate">
                        {profil.eposta}
                      </p>
                    </div>
                    <div className="py-1.5">
                      <MenuLink
                        href="/hesabim/favorilerim"
                        onClick={() => setMenuAcik(false)}
                        ikon={<Heart className="size-4" />}
                      >
                        Kaydettiğim İlanlar
                      </MenuLink>
                      <MenuLink
                        href="/hesabim/randevularim"
                        onClick={() => setMenuAcik(false)}
                        ikon={<Calendar className="size-4" />}
                      >
                        Randevularım
                      </MenuLink>
                      <MenuLink
                        href="/hesabim/mesajlarim"
                        onClick={() => setMenuAcik(false)}
                        ikon={<MessageSquare className="size-4" />}
                      >
                        Mesajlarım
                      </MenuLink>
                      <MenuLink
                        href="/hesabim/taleplerim"
                        onClick={() => setMenuAcik(false)}
                        ikon={<Search className="size-4" />}
                      >
                        Arama Taleplerim
                      </MenuLink>
                    </div>
                    <div className="border-t border-cizgi py-1.5">
                      <MenuLink
                        href="/araclar"
                        onClick={() => setMenuAcik(false)}
                        ikon={<Calculator className="size-4 text-marka-600" />}
                      >
                        Vergi &amp; Finansal Araçlar
                      </MenuLink>
                      <MenuLink
                        href="/hesabim/ilanlarim/yeni"
                        onClick={() => setMenuAcik(false)}
                        ikon={<PlusCircle className="size-4" />}
                      >
                        Yeni İlan Ver
                      </MenuLink>
                      <MenuLink
                        href="/hesabim"
                        onClick={() => setMenuAcik(false)}
                        ikon={<Building2 className="size-4" />}
                      >
                        Hesap Özeti & Profil
                      </MenuLink>
                      <MenuLink
                        href="/hesabim/guvenlik"
                        onClick={() => setMenuAcik(false)}
                        ikon={<ShieldCheck className="size-4" />}
                      >
                        Hesap Güvenliği &amp; 2FA
                      </MenuLink>
                      <MenuLink
                        href="/hesabim/gizlilik"
                        onClick={() => setMenuAcik(false)}
                        ikon={<FileLock2 className="size-4" />}
                      >
                        Gizlilik &amp; KVKK Merkezi
                      </MenuLink>
                      <MenuLink
                        href="/hesabim/bildirimler"
                        onClick={() => setMenuAcik(false)}
                        ikon={<Bell className="size-4" />}
                      >
                        Bildirimler
                      </MenuLink>
                      {profil.yonetici && (
                        <MenuLink
                          href="/panel"
                          onClick={() => setMenuAcik(false)}
                          ikon={<LayoutDashboard className="size-4 text-marka-600" />}
                          vurgulu
                        >
                          Emlakçı Yönetim Paneli
                        </MenuLink>
                      )}
                    </div>
                    <div className="border-t border-cizgi pt-1.5">
                      <form action={cikisYap}>
                        <button
                          type="submit"
                          role="menuitem"
                          className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[14px] text-metin hover:bg-yuzey-alt transition-colors cursor-pointer"
                        >
                          <LogOut className="size-4 text-metin-silik" />
                          Çıkış yap
                        </button>
                      </form>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="py-1.5">
                      <MenuLink
                        href="/giris"
                        onClick={() => setMenuAcik(false)}
                        vurgulu
                      >
                        Giriş yap
                      </MenuLink>
                      <MenuLink href="/kayit" onClick={() => setMenuAcik(false)}>
                        Hesap oluştur
                      </MenuLink>
                    </div>
                    <div className="border-t border-cizgi py-1.5">
                      <MenuLink
                        href="/?islem=satilik#ilan-sonuclari"
                        onClick={() => setMenuAcik(false)}
                      >
                        Satılık ilanlar
                      </MenuLink>
                      <MenuLink
                        href="/?islem=kiralik#ilan-sonuclari"
                        onClick={() => setMenuAcik(false)}
                      >
                        Kiralık ilanlar
                      </MenuLink>
                      <MenuLink
                        href="/ai-danisman"
                        onClick={() => setMenuAcik(false)}
                        ikon={<Sparkles className="size-4 text-marka-600" />}
                      >
                        AI Emlak Danışmanı
                      </MenuLink>
                      <MenuLink
                        href="/araclar"
                        onClick={() => setMenuAcik(false)}
                        ikon={<Calculator className="size-4 text-marka-600" />}
                      >
                        Vergi &amp; Finansal Araçlar
                      </MenuLink>
                      <MenuLink
                        href="/hesabim/ilanlarim/yeni"
                        onClick={() => setMenuAcik(false)}
                      >
                        Mülkünü ilan ver
                      </MenuLink>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function MenuLink({
  href,
  children,
  ikon,
  vurgulu,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  ikon?: React.ReactNode;
  vurgulu?: boolean;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-2.5 text-[14px] hover:bg-yuzey-alt transition-colors ${
        vurgulu ? "font-semibold text-metin" : "text-metin"
      }`}
    >
      {ikon && <span className="text-metin-silik">{ikon}</span>}
      <span>{children}</span>
    </Link>
  );
}
