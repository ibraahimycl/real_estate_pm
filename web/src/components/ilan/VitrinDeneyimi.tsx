"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Building,
  Building2,
  ChevronDown,
  ChevronUp,
  Home,
  KeyRound,
  Landmark,
  LayoutGrid,
  Map as MapIcon,
  Printer,
  Scale,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sofa,
  Sparkles,
  Store,
  Trees,
  X,
} from "lucide-react";
import { IlanKarti } from "@/components/ilan/IlanKarti";
import { FiltreModal } from "@/components/ilan/FiltreModal";
import { KarsilastirmaModal } from "@/components/ilan/KarsilastirmaModal";
import { PopulerSehirlerSeridi } from "@/components/ilan/PopulerSehirlerSeridi";
import { TurkiyeHaritasi } from "@/components/ilan/TurkiyeHaritasi";
import { KrediHesaplayici } from "@/components/ilan/KrediHesaplayici";
import { BosDurum } from "@/components/ui/BosDurum";
import { BagButon } from "@/components/ui/Buton";
import { HERO_FOTOGRAF } from "@/lib/fotograf";
import { EMLAK_TURU, ISLEM_TURU } from "@/lib/etiketler";
import { TURKIYE_ILLERI, konumKoordinati } from "@/lib/turkiye";
import { para } from "@/lib/bicim";
import type { AramaFiltresi } from "@/modules/arama/schema";
import type { IlanPublic } from "@/types/database";

const KATEGORILER = [
  { id: "tumu", etiket: "Tümü", ikon: LayoutGrid, parametre: {} },
  { id: "satilik", etiket: "Satılık", ikon: Home, parametre: { islem: "satilik" } },
  { id: "kiralik", etiket: "Kiralık", ikon: KeyRound, parametre: { islem: "kiralik" } },
  { id: "daire", etiket: "Daire", ikon: Building2, parametre: { tur: "daire" } },
  { id: "villa", etiket: "Villa", ikon: Trees, parametre: { tur: "villa" } },
  { id: "residence", etiket: "Residence", ikon: Building, parametre: { tur: "residence" } },
  { id: "ofis", etiket: "Ofis", ikon: Landmark, parametre: { tur: "ofis" } },
  { id: "dukkan", etiket: "Dükkan", ikon: Store, parametre: { tur: "dukkan" } },
  { id: "esyali", etiket: "Eşyalı", ikon: Sofa, parametre: { esyali: "1" } },
  { id: "site_icinde", etiket: "Site İçi", ikon: ShieldCheck, parametre: { site_icinde: "1" } },
  { id: "krediye_uygun", etiket: "Krediye Uygun", ikon: Landmark, parametre: { krediye_uygun: "1" } },
] as const;

const SIRALAMA_SECENEKLERI = [
  { deger: "yeni", etiket: "Önerilen (En yeni)" },
  { deger: "fiyat_artan", etiket: "Fiyat: Düşükten yükseğe" },
  { deger: "fiyat_azalan", etiket: "Fiyat: Yüksekten düşüğe" },
  { deger: "m2_azalan", etiket: "Alan: Büyükten küçüğe" },
] as const;

function aktifFiltreSayisi(f: AramaFiltresi): number {
  let n = 0;
  if (f.q) n++;
  if (f.islem_turu) n++;
  if (f.emlak_turu) n++;
  if (f.il) n++;
  if (f.ilce) n++;
  if (f.min_fiyat != null || f.max_fiyat != null) n++;
  if (f.min_m2 != null) n++;
  if (f.max_bina_yasi != null) n++;
  if (f.oda_sayilari?.length) n++;
  if (f.asansor) n++;
  if (f.otopark) n++;
  if (f.esyali) n++;
  if (f.site_icinde) n++;
  if (f.krediye_uygun) n++;
  return n;
}

function aktifKategoriBul(f: AramaFiltresi): string {
  if (f.emlak_turu === "daire") return "daire";
  if (f.emlak_turu === "villa") return "villa";
  if (f.emlak_turu === "residence") return "residence";
  if (f.emlak_turu === "ofis") return "ofis";
  if (f.emlak_turu === "dukkan") return "dukkan";
  if (f.esyali) return "esyali";
  if (f.site_icinde) return "site_icinde";
  if (f.krediye_uygun) return "krediye_uygun";
  if (f.islem_turu === "satilik") return "satilik";
  if (f.islem_turu === "kiralik") return "kiralik";
  return "tumu";
}

export function VitrinDeneyimi({
  ilanlar,
  toplam,
  filtre,
  aramaYapildi,
  iller,
  ilceler,
  populerSehirler = [],
  favoriIdler,
  ciktiYolu,
  sayfalama,
}: {
  ilanlar: IlanPublic[];
  toplam: number;
  filtre: AramaFiltresi;
  aramaYapildi: boolean;
  iller: string[];
  ilceler: string[];
  populerSehirler?: string[];
  favoriIdler: string[];
  ciktiYolu: string;
  sayfalama: React.ReactNode;
}) {
  const router = useRouter();
  const [modalAcik, setModalAcik] = useState(false);
  const [haritaAcik, setHaritaAcik] = useState(aramaYapildi);
  const [vurguluId, setVurguluId] = useState<string | null>(null);
  const [yaricapMerkez, setYaricapMerkez] = useState<[number, number] | null>(null);
  const [yaricapKm, setYaricapKm] = useState(75);
  const [karsilastirmaListesi, setKarsilastirmaListesi] = useState<IlanPublic[]>([]);
  const [karsilastirmaAcik, setKarsilastirmaAcik] = useState(false);

  // Hero arama çubuğu yerel state'i
  const [heroSorgu, setHeroSorgu] = useState(filtre.q ?? "");
  const [heroIl, setHeroIl] = useState(filtre.il ?? "");
  const [heroIslem, setHeroIslem] = useState(filtre.islem_turu ?? "");
  const [heroOda, setHeroOda] = useState(filtre.oda_sayilari?.[0] ?? "");

  const favoriSet = new Set(favoriIdler);
  const filtreSayisi = aktifFiltreSayisi(filtre);
  const aktifKategori = aktifKategoriBul(filtre);

  const gorunenIlanlar = useMemo(() => {
    if (!yaricapMerkez) return ilanlar;
    const [mLat, mLng] = yaricapMerkez;
    const R = 6371;
    return ilanlar.filter((ilan) => {
      const [iLat, iLng] = konumKoordinati(ilan.il, ilan.ilce, 0);
      const dLat = ((iLat - mLat) * Math.PI) / 180;
      const dLng = ((iLng - mLng) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((mLat * Math.PI) / 180) *
          Math.cos((iLat * Math.PI) / 180) *
          Math.sin(dLng / 2) ** 2;
      const mesafeKm = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return mesafeKm <= yaricapKm;
    });
  }, [ilanlar, yaricapMerkez, yaricapKm]);

  const vitrinGenis = filtre.gorunum === "genis";
  const gorunumDegistirilebilir = !aramaYapildi && !yaricapMerkez && toplam > 4;
  const gorunumYolu = (genis: boolean) => {
    const p = new URLSearchParams();
    if (filtre.siralama && filtre.siralama !== "yeni") {
      p.set("sirala", filtre.siralama);
    }
    if (genis) p.set("gorunum", "genis");
    const q = p.toString();
    return q ? `/?${q}#ilan-sonuclari` : "/#ilan-sonuclari";
  };

  function karsilastirToggle(ilan: IlanPublic) {
    setKarsilastirmaListesi((prev) => {
      if (prev.some((x) => x.id === ilan.id)) {
        return prev.filter((x) => x.id !== ilan.id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), ilan];
      }
      return [...prev, ilan];
    });
  }

  function heroAra(e: React.FormEvent) {
    e.preventDefault();
    const p = new URLSearchParams();
    const temizQ = heroSorgu.trim();
    if (temizQ) p.set("q", temizQ);
    if (heroIl) p.set("il", heroIl);
    if (heroIslem) p.set("islem", heroIslem);
    if (heroOda) p.append("oda", heroOda);
    const q = p.toString();
    router.push(q ? `/?${q}#ilan-sonuclari` : "/#ilan-sonuclari");
  }

  function kategoriSec(parametre: Record<string, string>) {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(parametre)) {
      p.set(k, v);
    }
    const q = p.toString();
    router.push(q ? `/?${q}#ilan-sonuclari` : "/#ilan-sonuclari");
  }

  function siralamaDegistir(yeniSirala: string) {
    const p = new URLSearchParams();
    if (filtre.q) p.set("q", filtre.q);
    if (filtre.islem_turu) p.set("islem", filtre.islem_turu);
    if (filtre.emlak_turu) p.set("tur", filtre.emlak_turu);
    if (filtre.il) p.set("il", filtre.il);
    if (filtre.ilce) p.set("ilce", filtre.ilce);
    if (filtre.min_fiyat != null) p.set("min_fiyat", String(filtre.min_fiyat));
    if (filtre.max_fiyat != null) p.set("max_fiyat", String(filtre.max_fiyat));
    if (filtre.min_m2 != null) p.set("min_m2", String(filtre.min_m2));
    if (filtre.max_bina_yasi != null) p.set("max_bina_yasi", String(filtre.max_bina_yasi));
    for (const o of filtre.oda_sayilari ?? []) p.append("oda", o);
    if (filtre.asansor) p.set("asansor", "1");
    if (filtre.otopark) p.set("otopark", "1");
    if (filtre.esyali) p.set("esyali", "1");
    if (filtre.site_icinde) p.set("site_icinde", "1");
    if (filtre.krediye_uygun) p.set("krediye_uygun", "1");
    if (yeniSirala !== "yeni") p.set("sirala", yeniSirala);
    const q = p.toString();
    router.push(q ? `/?${q}#ilan-sonuclari` : "/#ilan-sonuclari");
  }

  // Aktif filtre etiketleri
  const aktifCipListesi: string[] = [
    filtre.q ? `“${filtre.q}”` : "",
    filtre.islem_turu ? ISLEM_TURU[filtre.islem_turu] : "",
    filtre.emlak_turu ? EMLAK_TURU[filtre.emlak_turu] : "",
    filtre.il ?? "",
    filtre.ilce ?? "",
    filtre.min_fiyat != null ? `Min ${para(filtre.min_fiyat)}` : "",
    filtre.max_fiyat != null ? `Max ${para(filtre.max_fiyat)}` : "",
    ...(filtre.oda_sayilari ?? []),
    filtre.min_m2 != null ? `${filtre.min_m2}+ m²` : "",
    filtre.max_bina_yasi != null ? `≤ ${filtre.max_bina_yasi} yaş` : "",
    filtre.asansor ? "Asansör" : "",
    filtre.otopark ? "Otopark" : "",
    filtre.esyali ? "Eşyalı" : "",
    filtre.site_icinde ? "Site içinde" : "",
    filtre.krediye_uygun ? "Krediye uygun" : "",
  ].filter(Boolean);

  return (
    <div>
      {/* 1. ZILLOW FULL-BLEED ARCHITECTURAL HERO + AIRBNB FLOATING SEARCH PILL */}
      {!aramaYapildi && (
        <section className="relative overflow-hidden bg-metin">
          <div className="relative flex min-h-[480px] sm:h-[470px] w-full items-center py-10 sm:py-0">
            <Image
              src={HERO_FOTOGRAF}
              alt="Modern mimari konut dış görünümü"
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
              unoptimized
            />
            {/* Zillow tarzı sol okunaklılık gradyanı */}
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/45 to-black/15"
            />

            <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
              <div className="max-w-[860px]">
                <h1 className="font-display text-[36px] sm:text-[52px] lg:text-[58px] font-extrabold leading-[1.06] tracking-[-0.03em] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]">
                  Satılık. Kiralık.
                  <br />
                  Doğru Ev.
                </h1>
                <p className="mt-3 max-w-lg text-[15px] sm:text-[17px] font-medium text-white/90 drop-shadow-xs">
                  Türkiye&apos;nin 81 ilinde seçkin konut, villa ve ticari portföyü etkileşimli harita ve yapay zekâ danışmanıyla keşfedin.
                </p>

                {/* Airbnb + Zillow Yüzer Arama Kapsülü (Metin + 81 İl + İşlem + Oda) */}
                <form
                  onSubmit={heroAra}
                  className="mt-6 flex flex-col gap-2 rounded-2xl bg-white p-2.5 shadow-[0_8px_30px_rgba(0,0,0,0.24)] lg:flex-row lg:items-center lg:gap-0 lg:rounded-full lg:p-2"
                >
                  {/* Segment 1: Serbest Metin Arama Kutusu */}
                  <div className="flex-1 min-w-0 rounded-xl px-4 py-2 hover:bg-yuzey-alt focus-within:bg-yuzey-alt lg:rounded-full transition-colors">
                    <label
                      htmlFor="hero-q"
                      className="block text-[11px] font-bold uppercase tracking-[0.04em] text-metin"
                    >
                      Arama
                    </label>
                    <div className="mt-0.5 flex items-center gap-1.5">
                      <input
                        id="hero-q"
                        type="text"
                        value={heroSorgu}
                        onChange={(e) => setHeroSorgu(e.target.value)}
                        placeholder="İlçe, mahalle, ilan no veya kelime..."
                        className="w-full min-w-0 bg-transparent text-[14px] font-medium text-metin placeholder:font-normal placeholder:text-metin-silik outline-none! focus:outline-none! focus-visible:outline-none!"
                      />
                      {heroSorgu && (
                        <button
                          type="button"
                          onClick={() => setHeroSorgu("")}
                          aria-label="Arama metnini temizle"
                          className="grid size-5 shrink-0 place-items-center rounded-full text-metin-silik hover:bg-cizgi hover:text-metin transition-colors cursor-pointer"
                        >
                          <X className="size-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="hidden h-8 w-px bg-cizgi-koyu lg:block" aria-hidden />

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex lg:items-center lg:gap-0">
                    {/* Segment 2: Konum (81 İl) */}
                    <div className="lg:w-44 rounded-xl px-4 py-2 hover:bg-yuzey-alt lg:rounded-full transition-colors">
                      <label
                        htmlFor="hero-il"
                        className="block text-[11px] font-bold uppercase tracking-[0.04em] text-metin"
                      >
                        Konum
                      </label>
                      <select
                        id="hero-il"
                        value={heroIl}
                        onChange={(e) => setHeroIl(e.target.value)}
                        className="mt-0.5 w-full bg-transparent text-[14px] font-medium text-metin-ikincil outline-none! focus:outline-none! focus-visible:outline-none! cursor-pointer"
                      >
                        <option value="">Tüm Türkiye (81 il)</option>
                        {TURKIYE_ILLERI.map((i) => (
                          <option key={i} value={i}>
                            {i}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="hidden h-8 w-px bg-cizgi-koyu lg:block" aria-hidden />

                    {/* Segment 3: İşlem */}
                    <div className="lg:w-40 rounded-xl px-4 py-2 hover:bg-yuzey-alt lg:rounded-full transition-colors">
                      <label
                        htmlFor="hero-islem"
                        className="block text-[11px] font-bold uppercase tracking-[0.04em] text-metin"
                      >
                        İşlem türü
                      </label>
                      <select
                        id="hero-islem"
                        value={heroIslem}
                        onChange={(e) => setHeroIslem(e.target.value)}
                        className="mt-0.5 w-full bg-transparent text-[14px] font-medium text-metin-ikincil outline-none! focus:outline-none! focus-visible:outline-none! cursor-pointer"
                      >
                        <option value="">Satılık &amp; Kiralık</option>
                        <option value="satilik">Satılık</option>
                        <option value="kiralik">Kiralık</option>
                      </select>
                    </div>

                    <div className="hidden h-8 w-px bg-cizgi-koyu lg:block" aria-hidden />

                    {/* Segment 4: Oda */}
                    <div className="lg:w-32 rounded-xl px-4 py-2 hover:bg-yuzey-alt lg:rounded-full transition-colors">
                      <label
                        htmlFor="hero-oda"
                        className="block text-[11px] font-bold uppercase tracking-[0.04em] text-metin"
                      >
                        Oda sayısı
                      </label>
                      <select
                        id="hero-oda"
                        value={heroOda}
                        onChange={(e) => setHeroOda(e.target.value)}
                        className="mt-0.5 w-full bg-transparent text-[14px] font-medium text-metin-ikincil outline-none! focus:outline-none! focus-visible:outline-none! cursor-pointer"
                      >
                        <option value="">Tüm odalar</option>
                        <option value="1+1">1+1</option>
                        <option value="2+1">2+1</option>
                        <option value="3+1">3+1</option>
                        <option value="4+1">4+1</option>
                      </select>
                    </div>
                  </div>

                  {/* Dairesel Arama Butonu (Airbnb 48x48 + Zillow Blue) */}
                  <button
                    type="submit"
                    aria-label="İlanları ara"
                    className="inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-marka-600 px-5 text-[14px] font-bold text-white shadow-sm hover:bg-marka-700 transition-colors lg:size-12 lg:rounded-full lg:px-0 cursor-pointer"
                  >
                    <Search className="size-5 stroke-[2.5]" />
                    <span className="lg:hidden">İlanları Ara</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. AIRBNB KATEGORİ ŞERİDİ + FİLTRELER & HARİTA KONTROL ÇUBUĞU */}
      <div className="sticky top-20 z-30 border-b border-cizgi bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          {/* Yatay kategori ikon sekmeleri */}
          <div className="kaydirma-gizle flex items-center gap-6 overflow-x-auto py-3">
            {KATEGORILER.map(({ id, etiket, ikon: Ikon, parametre }) => {
              const aktif = aktifKategori === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => kategoriSec(parametre)}
                  className={`group relative flex shrink-0 flex-col items-center gap-1.5 pb-1.5 text-[12px] font-semibold transition-colors cursor-pointer ${
                    aktif
                      ? "text-metin"
                      : "text-metin-silik hover:text-metin"
                  }`}
                >
                  <Ikon
                    className={`size-5 transition-transform group-hover:scale-105 ${
                      aktif ? "stroke-[2.1] text-metin" : "stroke-[1.6]"
                    }`}
                  />
                  <span className="whitespace-nowrap">{etiket}</span>
                  <span
                    aria-hidden
                    className={`absolute inset-x-0 -bottom-3 h-[2px] rounded-full transition-opacity ${
                      aktif ? "bg-metin opacity-100" : "bg-cizgi-koyu opacity-0 group-hover:opacity-100"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Sağ aksiyonlar: Airbnb Filtreler kapsülü + Harita/Liste geçişi */}
          <div className="flex shrink-0 items-center gap-2 py-2.5">
            <button
              type="button"
              onClick={() => setModalAcik(true)}
              className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-all cursor-pointer ${
                filtreSayisi > 0
                  ? "border-2 border-metin bg-yuzey-alt text-metin"
                  : "border-cizgi-koyu bg-white text-metin hover:border-metin"
              }`}
            >
              <SlidersHorizontal className="size-4" />
              <span>Filtreler</span>
              {filtreSayisi > 0 && (
                <span className="rakam grid size-5 place-items-center rounded-full bg-metin text-[11px] font-bold text-white">
                  {filtreSayisi}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setHaritaAcik((v) => !v);
                document
                  .getElementById("ilan-sonuclari")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className={`inline-flex h-10 items-center gap-2 rounded-full border px-3.5 sm:px-4 text-[13px] font-semibold transition-all cursor-pointer ${
                haritaAcik
                  ? "border-metin bg-metin text-white hover:bg-black"
                  : "border-cizgi-koyu bg-white text-metin hover:border-metin"
              }`}
            >
              {haritaAcik ? (
                <>
                  <LayoutGrid className="size-4" />
                  <span className="hidden sm:inline">Izgara</span>
                </>
              ) : (
                <>
                  <MapIcon className="size-4" />
                  <span className="hidden sm:inline">Harita</span>
                </>
              )}
            </button>

            <Link
              href="/hesabim/taleplerim/yeni"
              className="hidden sm:inline-flex h-10 items-center rounded-lg bg-marka-600 px-4 text-[13px] font-bold text-white hover:bg-marka-700 transition-colors"
            >
              Aramayı kaydet
            </Link>
          </div>
        </div>
      </div>

      {/* 2.5 BUBİLET TARZI KAYAN ŞEHİRLER ŞERİDİ (Yalnızca Anasayfa) */}
      {!aramaYapildi && (
        <PopulerSehirlerSeridi
          sehirler={iller}
          populerSehirler={populerSehirler}
        />
      )}

      {/* 3. İLAN SONUÇLARI VE HARİTA BÖLÜNMÜŞ GÖRÜNÜMÜ */}
      <section
        id="ilan-sonuclari"
        aria-labelledby="ilan-sonuclari-baslik"
        className="mx-auto max-w-[1440px] px-4 py-7 sm:px-6 lg:px-10"
      >
        {/* Sonuç başlığı, sıralama, aktif filtreler ve yazdırma çıktısı */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="ilan-sonuclari-baslik"
              className="font-display text-[20px] sm:text-[22px] font-bold tracking-[-0.02em] text-metin"
            >
              {aramaYapildi ? (
                <>
                  <span className="rakam">{toplam}</span> ilan bulundu
                </>
              ) : (
                <>Türkiye genelinde öne çıkan ilanlar</>
              )}
            </h2>
            <p className="mt-0.5 text-[13.5px] text-metin-silik">
              {aramaYapildi
                ? "Seçili kriterlere göre güncel portföy sonuçları"
                : `Yayında toplam ${toplam} doğrulanmış satılık ve kiralık emlak`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="sr-only" htmlFor="vitrin-sirala">
              Sıralama
            </label>
            <select
              id="vitrin-sirala"
              value={filtre.siralama ?? "yeni"}
              onChange={(e) => siralamaDegistir(e.target.value)}
              className="min-h-10 rounded-full border border-cizgi-koyu bg-white px-4 py-2 text-[13px] font-semibold text-metin hover:border-metin focus:border-metin focus:outline-none cursor-pointer"
            >
              {SIRALAMA_SECENEKLERI.map((s) => (
                <option key={s.deger} value={s.deger}>
                  {s.etiket}
                </option>
              ))}
            </select>

            {toplam > 0 && (
              <Link
                href={ciktiYolu}
                aria-label="Yazdır / PDF"
                title="Yazdır / PDF"
                className="inline-grid size-10 place-items-center rounded-full border border-cizgi-koyu bg-white text-metin-silik hover:border-metin hover:bg-yuzey-alt hover:text-metin transition-colors"
              >
                <Printer className="size-4" />
              </Link>
            )}
          </div>
        </div>

        {/* Aktif Filtre Çipleri */}
        {aktifCipListesi.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {aktifCipListesi.map((cip) => (
              <span
                key={cip}
                className="inline-flex items-center rounded-full bg-yuzey-alt border border-cizgi-koyu px-3 py-1 text-[12.5px] font-semibold text-metin"
              >
                {cip}
              </span>
            ))}
            <Link
              href="/#ilan-sonuclari"
              className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[12.5px] font-semibold text-marka-600 hover:bg-marka-50 transition-colors"
            >
              <X className="size-3.5" />
              Filtreleri temizle
            </Link>
          </div>
        )}

        {/* Sonuç Listesi veya Boş Durum */}
        {ilanlar.length === 0 ? (
          <div className="rounded-2xl border border-cizgi-koyu bg-white">
            <BosDurum
              baslik={
                aramaYapildi
                  ? "Kriterlerinize uygun ilan bulunamadı"
                  : "Henüz yayında ilan bulunmuyor"
              }
              aciklama={
                aramaYapildi
                  ? "Fiyat aralığını veya ilçeyi esnetebilir ya da arama talebi bırakarak uygun ilan düştüğünde anında haberdar olabilirsiniz."
                  : "Aradığınız emlağı tarif eden bir talep oluşturabilirsiniz."
              }
              eylem={
                <div className="flex flex-wrap justify-center gap-3">
                  {aramaYapildi && (
                    <BagButon href="/" gorunum="ikincil">
                      Tüm ilanları göster
                    </BagButon>
                  )}
                  <BagButon href="/hesabim/taleplerim/yeni">
                    Arama talebi oluştur
                  </BagButon>
                  <BagButon href="/ai-danisman" gorunum="koyu">
                    AI danışmana sor
                  </BagButon>
                </div>
              }
            />
          </div>
        ) : haritaAcik ? (
          /* Zillow + Airbnb Split View: Sol 2 sütun ilanlar + Sağ yapışkan harita */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.15fr)_44%] items-start">
            <div>
              {gorunenIlanlar.length === 0 && yaricapMerkez ? (
                <div className="rounded-2xl border border-cizgi-koyu bg-white p-8 text-center">
                  <p className="font-display text-[16px] font-bold text-metin">
                    Seçili {yaricapKm} km yarıçap içinde ilan bulunamadı
                  </p>
                  <p className="mt-1 text-[13.5px] text-metin-silik">
                    Yarıçapı büyütebilir veya haritada başka bir bölgeye tıklayabilirsiniz.
                  </p>
                  <button
                    type="button"
                    onClick={() => setYaricapMerkez(null)}
                    className="mt-4 inline-flex h-9 items-center rounded-full bg-marka-600 px-4 text-[13px] font-semibold text-white hover:bg-marka-700 cursor-pointer"
                  >
                    Yarıçap filtresini kaldır
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2">
                  {gorunenIlanlar.map((ilan) => (
                    <IlanKarti
                      key={ilan.id}
                      ilan={ilan}
                      favori={favoriSet.has(ilan.id)}
                      vurgulu={vurguluId === ilan.id}
                      karsilastirmada={karsilastirmaListesi.some((x) => x.id === ilan.id)}
                      onKarsilastirToggle={karsilastirToggle}
                      onHover={setVurguluId}
                    />
                  ))}
                </div>
              )}
              {gorunumDegistirilebilir && (
                <div className="mt-6 flex justify-center">
                  <Link
                    href={gorunumYolu(!vitrinGenis)}
                    scroll={false}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border border-cizgi-koyu bg-white px-5 text-[13px] font-semibold text-metin hover:border-metin hover:bg-yuzey-alt transition-colors"
                  >
                    {vitrinGenis ? (
                      <>
                        Daha az göster
                        <ChevronUp className="size-4" />
                      </>
                    ) : (
                      <>
                        Daha fazla göster
                        <ChevronDown className="size-4" />
                      </>
                    )}
                  </Link>
                </div>
              )}
              {!yaricapMerkez && sayfalama}
            </div>
            <div className="lg:sticky lg:top-[164px] h-[380px] lg:h-[calc(100dvh-188px)] lg:min-h-[540px] order-first lg:order-none">
              <TurkiyeHaritasi
                ilanlar={gorunenIlanlar}
                vurguluId={vurguluId}
                onPinHover={setVurguluId}
                yaricapDestekli
                yaricapMerkez={yaricapMerkez}
                yaricapKm={yaricapKm}
                onYaricapDegis={(merkez, km) => {
                  setYaricapMerkez(merkez);
                  setYaricapKm(km);
                }}
              />
            </div>
          </div>
        ) : (
          /* Airbnb Ferah 4 Sütunlu Kart Izgarası */
          <div>
            <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {gorunenIlanlar.map((ilan) => (
                <IlanKarti
                  key={ilan.id}
                  ilan={ilan}
                  favori={favoriSet.has(ilan.id)}
                  karsilastirmada={karsilastirmaListesi.some((x) => x.id === ilan.id)}
                  onKarsilastirToggle={karsilastirToggle}
                  onHover={setVurguluId}
                />
              ))}
            </div>
            {gorunumDegistirilebilir && (
              <div className="mt-7 flex justify-center">
                <Link
                  href={gorunumYolu(!vitrinGenis)}
                  scroll={false}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-cizgi-koyu bg-white px-5 text-[13px] font-semibold text-metin hover:border-metin hover:bg-yuzey-alt transition-colors"
                >
                  {vitrinGenis ? (
                    <>
                      Daha az göster
                      <ChevronUp className="size-4" />
                    </>
                  ) : (
                    <>
                      Daha fazla göster
                      <ChevronDown className="size-4" />
                    </>
                  )}
                </Link>
              </div>
            )}
            {sayfalama}
          </div>
        )}
      </section>

      {/* 4. ZILLOW TANITIM BANDI + BUYABILITY HESAPLAYICI + 3 SÜTUN AKSİYON KARTLARI */}
      {!aramaYapildi && (
        <>
          {/* Zillow "New tools. Your way home." karşılığı: AI Danışman & Eşleştirme Bandı */}
          <section className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10">
            <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-yuzey-alt px-6 py-8 sm:px-10 sm:py-10 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.06em] text-marka-600">
                  <Sparkles className="size-3.5" />
                  Yapay Zekâ Destekli Portföy Eşleştirme
                </p>
                <h2 className="mt-2 font-display text-[26px] sm:text-[34px] font-extrabold leading-tight tracking-[-0.03em] text-metin">
                  Yeni nesil arama.{" "}
                  <span className="text-marka-600">Size özel eşleştirme.</span>
                </h2>
                <p className="mt-2 text-[15px] text-metin-ikincil leading-relaxed">
                  Aradığınız ev portföyde henüz yoksa AI danışmanımıza kriterlerinizi anlatın; uygun ilan eklendiği anda eşleşme skoruyla ilk size haber verelim.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/ai-danisman"
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-marka-600 px-6 text-[14px] font-bold text-white hover:bg-marka-700 transition-colors"
                >
                  AI Danışman ile Görüş
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/hesabim/taleplerim/yeni"
                  className="inline-flex h-12 items-center rounded-xl border border-cizgi-koyu bg-white px-5 text-[14px] font-semibold text-metin hover:border-metin transition-colors"
                >
                  Talep Bırak
                </Link>
              </div>
            </div>
          </section>

          {/* Zillow BuyAbility Bölünmüş Konut Kredisi & 3 Aksiyon Kartı */}
          <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
            <div className="mb-6">
              <h2 className="font-display text-[22px] sm:text-[26px] font-extrabold tracking-[-0.02em] text-metin">
                Bütçenize uygun ilanları kolayca bulun
              </h2>
              <p className="mt-1 text-[14px] text-metin-silik">
                Peşinat ve vade seçerek tahmini aylık taksit tutarını anında görün, bütçenize uyan krediye uygun ilanlara geçin.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[400px_minmax(0,1fr)] items-stretch">
              <KrediHesaplayici />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  {
                    ikon: Home,
                    baslik: "Ev satın alın",
                    aciklama:
                      "Türkiye'nin 81 ilinde krediye uygun, tapusu doğrulanmış satılık konut, residence ve villaları inceleyin.",
                    cta: "Satılık ilanları keşfet",
                    href: "/?islem=satilik#ilan-sonuclari",
                  },
                  {
                    ikon: KeyRound,
                    baslik: "Ev kiralayın",
                    aciklama:
                      "Eşyalı stüdyolardan bahçe katı aile dairelerine kadar güncel kiralık portföyde gün bazında hemen randevu oluşturun.",
                    cta: "Kiralık ilanları gör",
                    href: "/?islem=kiralik#ilan-sonuclari",
                  },
                  {
                    ikon: Building2,
                    baslik: "Mülkünüzü ilan verin",
                    aciklama:
                      "Satmak veya kiralamak istediğiniz mülkü birkaç dakikada iletin; danışmanlarımız onaylayıp potansiyel alıcılarla eşleştirsin.",
                    cta: "Yeni ilan oluştur",
                    href: "/hesabim/ilanlarim/yeni",
                  },
                ].map(({ ikon: Ikon, baslik, aciklama, cta, href }) => (
                  <div
                    key={baslik}
                    className="flex flex-col items-center rounded-2xl border border-cizgi bg-white p-5 text-center shadow-[0_2px_19px_-4px_rgba(1,1,63,0.1)]"
                  >
                    <div className="grid size-11 place-items-center rounded-xl bg-marka-50 text-marka-600">
                      <Ikon className="size-5.5 stroke-[1.75]" />
                    </div>
                    <h3 className="mt-3.5 font-display text-[17px] font-extrabold tracking-[-0.02em] text-metin">
                      {baslik}
                    </h3>
                    <p className="mt-2 flex-1 text-[13px] leading-relaxed text-metin-ikincil">
                      {aciklama}
                    </p>
                    <Link
                      href={href}
                      className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-xl border border-marka-600 px-3 text-[13px] font-bold text-marka-600 hover:bg-marka-50 transition-colors"
                    >
                      {cta}
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {/* Yüzen Yan Yana Karşılaştırma Çubuğu */}
      {karsilastirmaListesi.length > 0 && (
        <div className="fixed bottom-20 lg:bottom-6 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
          <div className="pointer-events-auto flex flex-wrap items-center gap-3 rounded-full border border-[#cfe0ff] bg-white/95 px-4 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.16)] backdrop-blur-md">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-metin">
              <Scale className="size-4 text-marka-600" />
              <span className="rakam">{karsilastirmaListesi.length}/3</span> ilan seçildi
            </span>
            <div className="hidden sm:flex items-center gap-1.5">
              {karsilastirmaListesi.map((i) => (
                <span
                  key={i.id}
                  className="inline-flex items-center gap-1 rounded-full bg-yuzey-alt px-2.5 py-0.5 text-[11.5px] font-semibold text-metin-ikincil"
                >
                  {i.ilce} · {i.oda_sayisi}
                  <button
                    type="button"
                    onClick={() => karsilastirToggle(i)}
                    aria-label={`${i.baslik} çıkar`}
                    className="hover:text-metin cursor-pointer"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}
            </div>
            <button
              type="button"
              disabled={karsilastirmaListesi.length < 2}
              onClick={() => setKarsilastirmaAcik(true)}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-marka-600 px-3.5 text-[12.5px] font-bold text-white hover:bg-marka-700 disabled:opacity-45 transition-colors cursor-pointer"
            >
              {karsilastirmaListesi.length < 2
                ? "1 ilan daha seçin"
                : "Yan Yana Karşılaştır"}
            </button>
            <button
              type="button"
              onClick={() => setKarsilastirmaListesi([])}
              aria-label="Karşılaştırmayı temizle"
              className="grid size-7 place-items-center rounded-full text-metin-silik hover:bg-yuzey-alt hover:text-metin cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}

      {/* Yan Yana Karşılaştırma Modalı */}
      <KarsilastirmaModal
        acik={karsilastirmaAcik}
        kapat={() => setKarsilastirmaAcik(false)}
        ilanlar={karsilastirmaListesi}
        favoriIdler={favoriIdler}
        onCikar={(id) =>
          setKarsilastirmaListesi((prev) => {
            const kalan = prev.filter((x) => x.id !== id);
            if (kalan.length < 2) setKarsilastirmaAcik(false);
            return kalan;
          })
        }
      />

      {/* Airbnb Filtreler Modalı */}
      <FiltreModal
        acik={modalAcik}
        kapat={() => setModalAcik(false)}
        filtre={filtre}
        iller={iller}
        ilceler={ilceler}
        toplamSonuc={toplam}
      />
    </div>
  );
}
