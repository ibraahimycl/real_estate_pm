"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Bell,
  Calculator,
  Calendar,
  ChevronDown,
  FileLock2,
  Heart,
  HelpCircle,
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
  X,
} from "lucide-react";
import { Marka } from "@/components/Marka";
import { TemaDugmesi } from "@/components/TemaDugmesi";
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
  const [mobilAramaAcik, setMobilAramaAcik] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const islem = searchParams.get("islem");
  const urlSorgu = searchParams.get("q") ?? "";
  const anaSayfa = pathname === "/";

  useEffect(() => {
    function disTikla(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuAcik(false);
      }
    }
    function tus(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuAcik(false);
        setMobilAramaAcik(false);
      }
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

  const aramaSenkronAnahtar = `${urlSorgu}|${islem ?? ""}`;

  return (
    <header className="sticky top-0 z-40 border-b border-cizgi bg-white/95 backdrop-blur-md yazdirma-gizle">
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:gap-4 lg:px-10">
        {/* SOL: Wemax Emlak Logosu + Hızlı Satılık / Kiralık Seçici */}
        <div className="flex shrink-0 items-center gap-3.5">
          <Marka boyut="md" unvan={unvan} />

          <span
            aria-hidden
            className="hidden xl:block h-6 w-px bg-[#e4e8ef]"
          />

          <nav
            aria-label="İşlem türü"
            className="hidden xl:inline-flex items-center rounded-full border border-[#e3e7ee] bg-[#f5f7fa] p-1"
          >
            <Link
              href={
                urlSorgu
                  ? `/?islem=satilik&q=${encodeURIComponent(urlSorgu)}#ilan-sonuclari`
                  : "/?islem=satilik#ilan-sonuclari"
              }
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold transition-all ${
                satilikAktif
                  ? "bg-white text-marka-600 shadow-[0_1px_3px_rgba(0,0,0,0.10)] ring-1 ring-black/5"
                  : "text-metin hover:bg-white/75 hover:text-marka-600"
              }`}
            >
              <Home
                className={`size-3.5 ${satilikAktif ? "text-marka-600" : "text-metin-silik"}`}
              />
              <span>Satılık</span>
            </Link>
            <Link
              href={
                urlSorgu
                  ? `/?islem=kiralik&q=${encodeURIComponent(urlSorgu)}#ilan-sonuclari`
                  : "/?islem=kiralik#ilan-sonuclari"
              }
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold transition-all ${
                kiralikAktif
                  ? "bg-white text-marka-600 shadow-[0_1px_3px_rgba(0,0,0,0.10)] ring-1 ring-black/5"
                  : "text-metin hover:bg-white/75 hover:text-marka-600"
              }`}
            >
              <KeyRound
                className={`size-3.5 ${kiralikAktif ? "text-marka-600" : "text-metin-silik"}`}
              />
              <span>Kiralık</span>
            </Link>
          </nav>
        </div>

        {/* ORTA: Merkezî Akıllı Arama Çubuğu (Desktop & Tablet) */}
        <div className="hidden md:flex flex-1 justify-center px-1">
          <MerkeziAramaCubugu
            key={aramaSenkronAnahtar}
            baslangicSorgu={urlSorgu}
            mevcutIslem={islem}
          />
        </div>

        {/* SAĞ: Eylem Kapsülleri + Tema Düğmesi + Kullanıcı Menüsü */}
        <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
          {/* Mobil Arama Tetikleyicisi */}
          <button
            type="button"
            onClick={() => setMobilAramaAcik((v) => !v)}
            aria-expanded={mobilAramaAcik}
            aria-label="İlanlarda ara"
            className="inline-flex md:hidden h-9 w-9 sm:h-10 sm:w-auto items-center justify-center gap-2 rounded-full border border-[#d8dee8] bg-[#f7f9fc] sm:px-3.5 text-[13px] font-medium text-metin-ikincil shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:border-marka-500/50 hover:text-metin transition-all cursor-pointer"
          >
            <Search className="size-4 text-marka-600 shrink-0" />
            <span className="hidden sm:inline max-w-[110px] truncate">
              {urlSorgu ? urlSorgu : "İlan ara..."}
            </span>
          </button>

          {/* AI Danışman */}
          <Link
            href="/ai-danisman"
            className={`hidden lg:inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-[13.5px] font-semibold transition-all ${
              aiAktif
                ? "border-marka-600 bg-marka-600 text-white shadow-[0_2px_8px_rgba(0,106,255,0.28)]"
                : "border-[#cfe0ff] bg-gradient-to-r from-[#eef5ff] to-[#f4f1ff] text-marka-700 shadow-[0_1px_2px_rgba(0,106,255,0.08)] hover:border-marka-500/60 hover:from-[#e3efff] hover:to-[#ece7ff]"
            }`}
          >
            <Sparkles
              className={`size-3.5 ${aiAktif ? "text-white" : "text-marka-600"}`}
            />
            <span>AI Danışman</span>
          </Link>

          {/* İlan Ver */}
          <Link
            href="/hesabim/ilanlarim/yeni"
            className={`hidden lg:inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-[13.5px] font-semibold transition-all ${
              ilanVerAktif
                ? "border-metin bg-metin text-white shadow-xs"
                : "border-[#d8dee8] bg-white text-metin shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-metin/60 hover:bg-[#f7f8fa]"
            }`}
          >
            <PlusCircle
              className={`size-3.5 ${ilanVerAktif ? "text-white" : "text-marka-600"}`}
            />
            <span>İlan Ver</span>
          </Link>

          {profil?.yonetici && (
            <Link
              href="/panel"
              className="hidden xl:inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-cizgi-koyu bg-white px-3.5 py-2 text-[13px] font-semibold text-metin hover:border-metin hover:bg-yuzey-alt transition-colors"
            >
              <LayoutDashboard className="size-3.5 text-marka-600" />
              <span>Panel</span>
            </Link>
          )}

          {!profil && (
            <div className="hidden xl:flex items-center gap-1.5">
              <Link
                href="/giris"
                className="whitespace-nowrap rounded-full px-3.5 py-2 text-[13.5px] font-semibold text-metin hover:bg-yuzey-alt transition-colors"
              >
                Giriş Yap
              </Link>
              <Link
                href="/kayit"
                className="whitespace-nowrap rounded-full bg-marka-600 px-3.5 py-2 text-[13.5px] font-semibold text-white hover:bg-marka-700 transition-colors"
              >
                Kayıt Ol
              </Link>
            </div>
          )}

          {/* Karanlık / Aydınlık Tema Düğmesi */}
          <TemaDugmesi />

          {/* Airbnb tarzı kullanıcı & menü kapsülü */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuAcik((v) => !v)}
              aria-expanded={menuAcik}
              aria-haspopup="menu"
              aria-label="Hesap menüsü"
              className="inline-flex h-10 sm:h-11 items-center gap-2 sm:gap-2.5 rounded-full border border-cizgi-koyu bg-white pl-3 sm:pl-3.5 pr-1.5 sm:pr-2 text-metin shadow-[0_1px_2px_rgba(0,0,0,0.08)] hover:shadow-[0_2px_6px_rgba(0,0,0,0.14)] transition-shadow cursor-pointer"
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
                    <Link
                      href="/hesabim"
                      role="menuitem"
                      onClick={() => setMenuAcik(false)}
                      className="block border-b border-cizgi px-4 py-3 hover:bg-yuzey-alt transition-colors"
                    >
                      <p className="text-[14px] font-semibold text-metin truncate">
                        {profil.ad} {profil.soyad}
                      </p>
                      <p className="text-[12px] text-metin-silik truncate">
                        {profil.eposta}
                      </p>
                    </Link>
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
                      <MenuLink
                        href="/hesabim/bildirimler"
                        onClick={() => setMenuAcik(false)}
                        ikon={<Bell className="size-4" />}
                      >
                        Bildirimler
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
                        href="/hesabim/taleplerim/yeni"
                        onClick={() => setMenuAcik(false)}
                        ikon={<Sparkles className="size-4" />}
                      >
                        Talep Oluştur
                      </MenuLink>
                    </div>
                    <div className="border-t border-cizgi py-1.5">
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
                      {profil.yonetici && (
                        <MenuLink
                          href="/panel"
                          onClick={() => setMenuAcik(false)}
                          ikon={
                            <LayoutDashboard className="size-4 text-marka-600" />
                          }
                          vurgulu
                        >
                          Emlakçı Yönetim Paneli
                        </MenuLink>
                      )}
                      <MenuLink
                        href="/sss"
                        onClick={() => setMenuAcik(false)}
                        ikon={<HelpCircle className="size-4" />}
                      >
                        Yardım ve SSS
                      </MenuLink>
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
                      <MenuLink
                        href="/sss"
                        onClick={() => setMenuAcik(false)}
                        ikon={<HelpCircle className="size-4" />}
                      >
                        Yardım ve SSS
                      </MenuLink>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobil Açılır Arama Çubuğu */}
      {mobilAramaAcik && (
        <div className="border-t border-cizgi bg-white px-4 py-3 md:hidden">
          <MerkeziAramaCubugu
            key={`mobil-${aramaSenkronAnahtar}`}
            baslangicSorgu={urlSorgu}
            mevcutIslem={islem}
            mobil
            aramadanSonra={() => setMobilAramaAcik(false)}
          />
        </div>
      )}
    </header>
  );
}

function MerkeziAramaCubugu({
  baslangicSorgu,
  mevcutIslem,
  mobil = false,
  aramadanSonra,
}: {
  baslangicSorgu: string;
  mevcutIslem: string | null;
  mobil?: boolean;
  aramadanSonra?: () => void;
}) {
  const router = useRouter();
  const [sorgu, setSorgu] = useState(baslangicSorgu);
  const [seciliIslem, setSeciliIslem] = useState<string>(
    mevcutIslem === "satilik" || mevcutIslem === "kiralik" ? mevcutIslem : "",
  );

  function gonder(e: React.FormEvent) {
    e.preventDefault();
    const p = new URLSearchParams();
    if (seciliIslem) p.set("islem", seciliIslem);
    const temiz = sorgu.trim();
    if (temiz) p.set("q", temiz);
    const qs = p.toString();
    aramadanSonra?.();
    router.push(qs ? `/?${qs}#ilan-sonuclari` : "/#ilan-sonuclari");
  }

  function temizle() {
    setSorgu("");
    const p = new URLSearchParams();
    if (seciliIslem) p.set("islem", seciliIslem);
    const qs = p.toString();
    router.push(qs ? `/?${qs}#ilan-sonuclari` : "/");
  }

  return (
    <form
      onSubmit={gonder}
      role="search"
      aria-label="Türkiye geneli ilan arama"
      className={`group flex w-full items-center rounded-full border border-[#d6dce6] bg-[#f8fafc] p-1 pl-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.06)] transition-all hover:border-[#bcc6d6] hover:bg-white hover:shadow-[0_3px_12px_rgba(15,23,42,0.08)] focus-within:border-marka-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-marka-500/12 ${
        mobil ? "max-w-none" : "max-w-[490px]"
      }`}
    >
      {/* xl altında görünür kompakt işlem seçici (xl üstünde sol menüde yer alır) */}
      <div
        className={`${
          mobil ? "relative inline-flex" : "relative inline-flex xl:hidden"
        } mr-2 shrink-0 items-center border-r border-[#e2e7f0] pr-2`}
      >
        <select
          aria-label="İşlem filtresi"
          value={seciliIslem}
          onChange={(e) => setSeciliIslem(e.target.value)}
          className="appearance-none whitespace-nowrap bg-transparent py-1 pr-4.5 text-[12.5px] font-semibold text-metin outline-none! focus:outline-none! focus-visible:outline-none! cursor-pointer"
        >
          <option value="">Tümü</option>
          <option value="satilik">Satılık</option>
          <option value="kiralik">Kiralık</option>
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute right-2 size-3.5 text-metin-silik"
        />
      </div>

      <Search
        aria-hidden
        className="hidden xl:block mr-2 size-4 shrink-0 text-metin-silik group-focus-within:text-marka-600 transition-colors"
      />

      <input
        type="text"
        value={sorgu}
        onChange={(e) => setSorgu(e.target.value)}
        placeholder="İl, ilçe, mahalle veya ilan no ara..."
        aria-label="İlan arama metni"
        className="min-w-0 flex-1 bg-transparent py-1.5 pr-2 text-[13.5px] font-medium text-metin placeholder:font-normal placeholder:text-metin-silik outline-none! focus:outline-none! focus-visible:outline-none!"
      />

      {sorgu && (
        <button
          type="button"
          onClick={temizle}
          aria-label="Aramayı temizle"
          className="mr-1 grid size-6 shrink-0 place-items-center rounded-full text-metin-silik hover:bg-yuzey-alt hover:text-metin transition-colors cursor-pointer"
        >
          <X className="size-3.5" />
        </button>
      )}

      <button
        type="submit"
        aria-label="Ara"
        className="inline-flex h-8.5 shrink-0 items-center justify-center gap-1.5 rounded-full bg-marka-600 px-3.5 text-[13px] font-semibold text-white shadow-[0_1px_3px_rgba(0,106,255,0.3)] hover:bg-marka-700 active:scale-[0.98] transition-all cursor-pointer"
      >
        <Search className="size-3.5" />
        <span className="hidden sm:inline">Ara</span>
      </button>
    </form>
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
