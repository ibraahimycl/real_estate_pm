import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  Building2,
  Calculator,
  Car,
  ChevronRight,
  Eye,
  Flame,
  Heart,
  Home,
  Landmark,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sofa,
  Sparkles,
  Sun,
} from "lucide-react";
import { ilanGetir } from "@/modules/emlak/queries";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import { goruntulenmeKaydet } from "@/modules/etkilesim/actions";
import { oturumProfili } from "@/lib/auth";
import { isyeriGetir } from "@/modules/isyeri/queries";
import { GaleriBento } from "@/components/ilan/GaleriBento";
import { IlanEylemCubugu } from "@/components/ilan/IlanEylemCubugu";
import { IlanOzetiKarti } from "@/components/ilan/IlanOzetiKarti";
import { KrediHesaplayici } from "@/components/ilan/KrediHesaplayici";
import { CevreVeKonumIstihbarati } from "@/components/ilan/CevreVeKonumIstihbarati";
import { DepremProfili } from "@/components/ilan/DepremProfili";
import { YatirimVeTapuAnalizi } from "@/components/ilan/YatirimVeTapuAnalizi";
import { Rozet } from "@/components/ui/Rozet";
import { RandevuFormu } from "./RandevuFormu";
import { EMLAK_TURU, ISINMA_TURU, ISLEM_TURU } from "@/lib/etiketler";
import { kat, metrekare, para, tarih, telefon } from "@/lib/bicim";
import { ilanGaleriFotograflari } from "@/lib/fotograf";
import { eidsYetkiReferansi } from "@/lib/deprem";
import type { EmlakFotografi } from "@/types/database";

export async function generateMetadata({
  params,
}: PageProps<"/ilan/[id]">): Promise<Metadata> {
  const { id } = await params;
  const ilan = await ilanGetir(id);
  return { title: ilan?.baslik ?? "İlan" };
}

function OzellikSatiri({ etiket, deger }: { etiket: string; deger: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-cizgi py-3 text-[14px]">
      <dt className="text-metin-silik">{etiket}</dt>
      <dd className="rakam font-semibold text-metin text-right">{deger}</dd>
    </div>
  );
}

export default async function IlanDetaySayfasi({
  params,
}: PageProps<"/ilan/[id]">) {
  const { id } = await params;

  const [ilan, profil] = await Promise.all([ilanGetir(id), oturumProfili()]);
  if (!ilan) notFound();

  await goruntulenmeKaydet(ilan.id, profil?.id ?? null);

  const supabase = await sunucuIstemcisi();
  const [{ data: fotoKayitlari }, favoriSorgusu, ofis, { data: emsalKiralar }] = await Promise.all([
    supabase
      .from("emlak_fotograflari")
      .select("*")
      .eq("emlak_id", ilan.id)
      .order("kapak", { ascending: false })
      .order("sira"),
    profil
      ? supabase
          .from("favoriler")
          .select("emlak_id", { count: "exact", head: true })
          .eq("profil_id", profil.id)
          .eq("emlak_id", ilan.id)
      : Promise.resolve({ count: 0 }),
    isyeriGetir(),
    ilan.islem_turu === "satilik"
      ? supabase
          .from("ilanlar_public")
          .select("fiyat, ilce")
          .eq("islem_turu", "kiralik")
          .eq("il", ilan.il)
          .limit(40)
      : Promise.resolve({ data: [] }),
  ]);

  const eids = eidsYetkiReferansi(ilan.ilan_no, ilan.il);
  const kiralarHam = (emsalKiralar ?? []) as { fiyat: number; ilce: string }[];
  const ayniIlceKiralar = kiralarHam.filter((k) => k.ilce === ilan.ilce);
  const emsalKaynak = ayniIlceKiralar.length >= 2 ? ayniIlceKiralar : kiralarHam;
  const siraliKiralar = emsalKaynak.map((k) => Number(k.fiyat)).sort((a, b) => a - b);
  const emsalKiraMedyan =
    siraliKiralar.length > 0
      ? siraliKiralar[Math.floor(siraliKiralar.length / 2)]
      : null;
  const emsalKapsami = ayniIlceKiralar.length >= 2 ? ilan.ilce : ilan.il;

  const fotograflar = ilanGaleriFotograflari({
    id: ilan.id,
    ilanNo: ilan.ilan_no,
    baslik: ilan.baslik,
    emlakTuru: ilan.emlak_turu,
    kapakFoto: ilan.kapak_foto,
    kayitlar: (fotoKayitlari ?? []) as EmlakFotografi[],
  });

  const kayitli = (favoriSorgusu.count ?? 0) > 0;

  const oneCikanlar = [
    ilan.krediye_uygun && {
      ikon: Landmark,
      baslik: "Konut kredisine uygun tapu",
      aciklama: "Banka ekspertizi ve konut finansmanı için hazır mülkiyet.",
    },
    ilan.site_icinde && {
      ikon: ShieldCheck,
      baslik: "Site içerisinde güvenli yaşam",
      aciklama: "Düzenli peyzaj, ortak alanlar ve aile dostu çevre.",
    },
    (ilan.asansor || ilan.otopark) && {
      ikon: Car,
      baslik: [ilan.asansor && "Asansör", ilan.otopark && "Otopark"]
        .filter(Boolean)
        .join(" ve "),
      aciklama: "Günlük ulaşımda ve bina içi erişimde konfor sağlayan altyapı.",
    },
    ilan.esyali && {
      ikon: Sofa,
      baslik: "Eşyalı ve hemen taşınmaya hazır",
      aciklama: "Ekstra kurulum gerektirmeden doğrudan oturuma uygun.",
    },
    {
      ikon: Flame,
      baslik: ISINMA_TURU[ilan.isinma_turu],
      aciklama: `${kat(ilan.bulundugu_kat)} · ${ilan.bina_kat_sayisi} katlı bina (${ilan.bina_yasi} yaşında)`,
    },
  ]
    .filter(Boolean)
    .slice(0, 3) as {
    ikon: React.ComponentType<{ className?: string }>;
    baslik: string;
    aciklama: string;
  }[];

  const olanaklar = [
    ilan.asansor && { etiket: "Asansör", ikon: Building2 },
    ilan.otopark && { etiket: "Otopark", ikon: Car },
    ilan.balkon && { etiket: "Balkon", ikon: Sun },
    ilan.esyali && { etiket: "Eşyalı", ikon: Sofa },
    ilan.site_icinde && { etiket: "Site içinde", ikon: ShieldCheck },
    ilan.krediye_uygun && { etiket: "Krediye uygun", ikon: Landmark },
    { etiket: ISINMA_TURU[ilan.isinma_turu], ikon: Flame },
    { etiket: EMLAK_TURU[ilan.emlak_turu], ikon: Home },
  ].filter(Boolean) as {
    etiket: string;
    ikon: React.ComponentType<{ className?: string }>;
  }[];

  return (
    <div className="mx-auto max-w-[1120px] px-4 py-6 sm:px-6 lg:py-8">
      {/* Üst gezinme + Airbnb Başlık & Paylaş/Kaydet Satırı */}
      <nav
        aria-label="İlan konumu"
        className="mb-3 flex items-center gap-1.5 text-[13px] text-metin-silik"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-1 font-medium text-metin hover:underline"
        >
          <ArrowLeft className="size-3.5" />
          Tüm ilanlar
        </Link>
        <ChevronRight className="size-3.5" />
        <Link
          href={`/?il=${encodeURIComponent(ilan.il)}#ilan-sonuclari`}
          className="hover:underline"
        >
          {ilan.il}
        </Link>
        <ChevronRight className="size-3.5" />
        <Link
          href={`/?il=${encodeURIComponent(ilan.il)}&ilce=${encodeURIComponent(ilan.ilce)}#ilan-sonuclari`}
          className="hover:underline"
        >
          {ilan.ilce}
        </Link>
        {ilan.mahalle && (
          <>
            <ChevronRight className="size-3.5" />
            <span>{ilan.mahalle}</span>
          </>
        )}
      </nav>

      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-[24px] sm:text-[28px] font-bold leading-snug tracking-[-0.02em] text-metin">
            {ilan.baslik}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[14px] text-metin-ikincil">
            <span className="inline-flex items-center gap-1 font-medium text-metin">
              <MapPin className="size-4 text-marka-600" />
              {ilan.mahalle ? `${ilan.mahalle}, ` : ""}
              {ilan.ilce} / {ilan.il}
            </span>
            <span aria-hidden className="text-cizgi-koyu">·</span>
            <span className="rakam text-[13px] text-metin-silik">
              İlan #{ilan.ilan_no} · {tarih(ilan.yayin_tarihi)}
            </span>
            <span
              title="EİDS Yetki Doğrulama Kaydı"
              className="inline-flex items-center gap-1 rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#1d4ed8]"
            >
              <ShieldCheck className="size-3.5" />
              EİDS · <span className="rakam">{eids.yetkiKodu}</span>
            </span>
            {ilan.durum === "rezerve" && <Rozet ton="uyari">Rezerve</Rozet>}
          </div>
        </div>

        <IlanEylemCubugu emlakId={ilan.id} kayitliBaslangic={kayitli} />
      </div>

      {/* Airbnb 5-Fotoğraflı Bento Mozaik Galeri + Fullscreen Lightbox */}
      <GaleriBento fotograflar={fotograflar} baslik={ilan.baslik} />

      {/* 2 Sütunlu Airbnb + Zillow Detay Düzeni (653px + 372px yapışkan kart) */}
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_372px] lg:gap-16 items-start">
        <div className="min-w-0">
          {/* Zillow Fiyat + Temel Ölçüler Şeridi + 5 Özet Bilgi Kartı */}
          <div className="border-b border-cizgi pb-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-yuzey-alt px-2.5 py-1 text-[12px] font-semibold text-metin">
                    <span
                      className={`size-2 rounded-full ${
                        ilan.islem_turu === "satilik" ? "bg-vurgu-500" : "bg-basari-600"
                      }`}
                    />
                    {ISLEM_TURU[ilan.islem_turu]}
                  </span>
                  <Rozet>{EMLAK_TURU[ilan.emlak_turu]}</Rozet>
                </div>
                <p className="rakam mt-2.5 font-display text-[32px] sm:text-[36px] font-extrabold leading-none tracking-[-0.03em] text-metin">
                  {para(ilan.fiyat)}
                  {ilan.islem_turu === "kiralik" && (
                    <span className="text-[18px] font-medium text-metin-silik">
                      {" "}
                      / ay
                    </span>
                  )}
                </p>
                {ilan.islem_turu === "satilik" ? (
                  <a
                    href="#maliyet-hesaplayici"
                    className="mt-2.5 inline-flex items-center gap-2 rounded-lg bg-marka-50 px-3 py-1.5 text-[13px] font-semibold text-marka-600 hover:bg-marka-100 transition-colors"
                  >
                    <span className="rakam text-metin font-medium">
                      m² birim: <strong className="text-metin">{para(Math.round(ilan.fiyat / Math.max(1, ilan.m2_brut)))}/m²</strong>
                    </span>
                    <span aria-hidden>·</span>
                    <span>Kredi hesapla</span>
                  </a>
                ) : (
                  ilan.aidat > 0 && (
                    <p className="rakam mt-2 text-[13px] text-metin-silik">
                      Aylık aidat: <strong className="text-metin">{para(ilan.aidat)}</strong>
                      {ilan.depozito ? (
                        <> · Depozito: <strong className="text-metin">{para(ilan.depozito)}</strong></>
                      ) : null}
                    </p>
                  )
                )}
              </div>

              <div className="flex items-center gap-6">
                <div>
                  <p className="rakam font-display text-[24px] font-extrabold leading-none text-metin">
                    {ilan.oda_sayisi}
                  </p>
                  <p className="mt-1 text-[13px] text-metin-silik">oda</p>
                </div>
                <div>
                  <p className="rakam font-display text-[24px] font-extrabold leading-none text-metin">
                    {ilan.banyo_sayisi ?? 1}
                  </p>
                  <p className="mt-1 text-[13px] text-metin-silik">banyo</p>
                </div>
                <div>
                  <p className="rakam font-display text-[24px] font-extrabold leading-none text-metin">
                    {ilan.m2_brut}
                  </p>
                  <p className="mt-1 text-[13px] text-metin-silik">brüt m²</p>
                </div>
              </div>
            </div>

            {/* Zillow 5'li gri yuvarlatılmış özet gerçekler şeridi */}
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {[
                { ikon: Home, metin: EMLAK_TURU[ilan.emlak_turu] },
                { ikon: Building2, metin: `${ilan.bina_yasi} yaşında · ${kat(ilan.bulundugu_kat)}` },
                { ikon: Sun, metin: `${metrekare(ilan.m2_net)} net alan` },
                {
                  ikon: Landmark,
                  metin: `${para(Math.round(ilan.fiyat / Math.max(1, ilan.m2_brut)))} / m²`,
                },
                { ikon: Flame, metin: ISINMA_TURU[ilan.isinma_turu] },
                {
                  ikon: ShieldCheck,
                  metin: ilan.aidat > 0 ? `${para(ilan.aidat)} / ay aidat` : "Aidatsız",
                },
              ].map(({ ikon: Ikon, metin }) => (
                <div
                  key={metin}
                  className="flex items-center gap-2.5 rounded-xl bg-yuzey-alt px-3.5 py-2.5 text-[13px] font-semibold text-metin"
                >
                  <Ikon className="size-4 shrink-0 text-metin-ikincil stroke-[1.8]" />
                  <span className="truncate rakam">{metin}</span>
                </div>
              ))}
            </div>
          </div>

          <a
            href="#randevu"
            className="mt-4 flex h-11 w-full items-center justify-center rounded-xl bg-marka-600 text-[14px] font-bold text-white lg:hidden"
          >
            Randevu Talebi Oluştur
          </a>

          {/* Airbnb Öne Çıkan Özellikler Listesi */}
          <div className="space-y-5 border-b border-cizgi py-6">
            {oneCikanlar.map(({ ikon: Ikon, baslik, aciklama }) => (
              <div key={baslik} className="flex items-start gap-4">
                <Ikon className="mt-0.5 size-6 shrink-0 text-metin stroke-[1.6]" />
                <div>
                  <p className="text-[15px] font-semibold text-metin">{baslik}</p>
                  <p className="mt-0.5 text-[13.5px] text-metin-silik">
                    {aciklama}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Gemini AI / Kural Tabanlı Kısa İlan Özeti */}
          <IlanOzetiKarti ilanId={ilan.id} />

          {/* Zillow "Öne çıkanlar" & Açıklama */}
          {ilan.aciklama && (
            <section className="border-b border-cizgi py-7">
              <h2 className="font-display text-[20px] font-bold tracking-[-0.01em] text-metin">
                Öne çıkanlar ve açıklama
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {olanaklar.map(({ etiket }) => (
                  <span
                    key={`tag-${etiket}`}
                    className="rounded-md bg-yuzey-alt px-2.5 py-1 text-[12.5px] font-semibold text-metin"
                  >
                    {etiket}
                  </span>
                ))}
              </div>
              <p className="mt-4 whitespace-pre-line text-[15px] leading-[1.65] text-metin-ikincil">
                {ilan.aciklama}
              </p>
            </section>
          )}

          {/* Zillow Yapısal Emlak Özellikleri */}
          <section className="border-b border-cizgi py-7">
            <h2 className="font-display text-[20px] font-bold tracking-[-0.01em] text-metin">
              Emlak bilgileri
            </h2>
            <dl className="mt-4 grid gap-x-10 sm:grid-cols-2">
              <OzellikSatiri etiket="Oda sayısı" deger={ilan.oda_sayisi} />
              <OzellikSatiri etiket="Brüt alan" deger={metrekare(ilan.m2_brut)} />
              <OzellikSatiri etiket="Net alan" deger={metrekare(ilan.m2_net)} />
              <OzellikSatiri etiket="Bulunduğu kat" deger={kat(ilan.bulundugu_kat)} />
              <OzellikSatiri etiket="Bina kat sayısı" deger={`${ilan.bina_kat_sayisi} kat`} />
              <OzellikSatiri etiket="Bina yaşı" deger={`${ilan.bina_yasi} yıl`} />
              <OzellikSatiri etiket="Isıtma sistemi" deger={ISINMA_TURU[ilan.isinma_turu]} />
              <OzellikSatiri
                etiket="Banyo sayısı"
                deger={ilan.banyo_sayisi?.toString() ?? "1"}
              />
              <OzellikSatiri etiket="Aidat" deger={para(ilan.aidat)} />
              {ilan.islem_turu === "kiralik" && (
                <OzellikSatiri etiket="Depozito" deger={para(ilan.depozito)} />
              )}
            </dl>
          </section>

          {/* Airbnb Olanaklar Izgarası */}
          <section className="border-b border-cizgi py-7">
            <h2 className="font-display text-[20px] font-bold tracking-[-0.01em] text-metin">
              Bu mülk neler sunuyor?
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {olanaklar.map(({ etiket, ikon: Ikon }) => (
                <li
                  key={etiket}
                  className="flex items-center gap-3.5 text-[15px] text-metin"
                >
                  <Ikon className="size-5 shrink-0 text-metin stroke-[1.6]" />
                  <span>{etiket}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Zillow Aylık Maliyet / Konut Kredisi Hesaplayıcı */}
          <section id="maliyet-hesaplayici" className="scroll-mt-24 border-b border-cizgi py-7">
            <h2 className="font-display text-[20px] font-bold tracking-[-0.01em] text-metin">
              {ilan.islem_turu === "satilik"
                ? "Tahmini konut kredisi ve aylık taksit"
                : "Aylık kira ve taşınma maliyeti özeti"}
            </h2>
            <div className="mt-4">
              {ilan.islem_turu === "satilik" ? (
                <>
                  <KrediHesaplayici varsayilanFiyat={ilan.fiyat} kompakt />
                  <YatirimVeTapuAnalizi
                    satisFiyati={ilan.fiyat}
                    emsalKira={emsalKiraMedyan}
                    emsalAdet={siraliKiralar.length}
                    emsalKapsami={emsalKapsami}
                  />
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#cfe0ff] bg-marka-50 px-4 py-3.5">
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-bold text-metin">
                        Bu mülk için detaylı vergi &amp; tapu maliyeti analizi
                      </p>
                      <p className="text-[12.5px] text-metin-ikincil">
                        GVK Değer Artış Kazancı vergisi, %4 tapu harcı ve komisyon hesabını bu ilanın fiyatıyla açın.
                      </p>
                    </div>
                    <Link
                      href={`/araclar?fiyat=${ilan.fiyat}&kira=${emsalKiraMedyan ?? Math.round(ilan.fiyat / 220)}&baslik=${encodeURIComponent(ilan.baslik)}&sekme=maliyet&ilanId=${ilan.id}`}
                      className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-marka-600 px-4 text-[13px] font-semibold text-white hover:bg-marka-700 transition-colors"
                    >
                      <Calculator className="size-4" />
                      <span>Vergi &amp; Maliyet Hesapla →</span>
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-2xl border border-cizgi-koyu bg-yuzey-alt p-5 space-y-3">
                    <div className="flex justify-between text-[14px]">
                      <span className="text-metin-ikincil">Aylık kira bedeli</span>
                      <span className="rakam font-semibold text-metin">{para(ilan.fiyat)}</span>
                    </div>
                    <div className="flex justify-between text-[14px]">
                      <span className="text-metin-ikincil">Aylık aidat</span>
                      <span className="rakam font-semibold text-metin">{para(ilan.aidat)}</span>
                    </div>
                    <div className="flex justify-between border-t border-cizgi-koyu pt-3 text-[15px] font-bold text-metin">
                      <span>Toplam aylık gider</span>
                      <span className="rakam">{para(ilan.fiyat + ilan.aidat)}</span>
                    </div>
                    {ilan.depozito ? (
                      <div className="flex justify-between text-[13px] text-metin-silik">
                        <span>Başlangıç depozitosu (tek seferlik)</span>
                        <span className="rakam font-medium text-metin">{para(ilan.depozito)}</span>
                      </div>
                    ) : null}
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#cfe0ff] bg-marka-50 px-4 py-3.5">
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-bold text-metin">
                        Kira getirisi &amp; Sat/Kirala karşılaştırması
                      </p>
                      <p className="text-[12.5px] text-metin-ikincil">
                        Bu ilanın aylık kirasıyla 5 yıllık nakit akışı ve kredi senaryosunu inceleyin.
                      </p>
                    </div>
                    <Link
                      href={`/araclar?kira=${ilan.fiyat}&fiyat=${ilan.fiyat * 220}&baslik=${encodeURIComponent(ilan.baslik)}&sekme=senaryo&ilanId=${ilan.id}`}
                      className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-marka-600 px-4 text-[13px] font-semibold text-white hover:bg-marka-700 transition-colors"
                    >
                      <Calculator className="size-4" />
                      <span>Finansal Analizi Aç →</span>
                    </Link>
                  </div>
                </>
              )}
            </div>
          </section>

          {/* Türkiye Deprem Yönetmeliği & Canlı Sismik Profil */}
          <DepremProfili
            il={ilan.il}
            ilce={ilan.ilce}
            binaYasi={ilan.bina_yasi}
          />

          {/* Konum Haritası (Uydu + Parsel) & Canlı OpenStreetMap WalkScore TR */}
          <CevreVeKonumIstihbarati
            ilan={ilan}
            parselEtiketi={{ ada: eids.ada, parsel: eids.parsel }}
          />

          {/* Görüntülenme ve kaydetme istatistiği */}
          <div className="flex flex-wrap items-center gap-5 pt-6 text-[13px] text-metin-silik rakam">
            <span className="inline-flex items-center gap-1.5">
              <Eye className="size-4" />
              {ilan.goruntulenme_sayisi} görüntülenme
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Heart className="size-4" />
              {ilan.favori_sayisi} kişi kaydetti
            </span>
          </div>
        </div>

        {/* Sağ Yapışkan Sütun (Airbnb Elevated Booking Card + Zillow Agent Contact) */}
        <aside className="space-y-5 lg:sticky lg:top-24">
          <section
            id="randevu"
            tabIndex={-1}
            className="scroll-mt-24 rounded-2xl border border-cizgi-koyu bg-white p-6 shadow-[0_6px_16px_rgba(0,0,0,0.12)]"
          >
            <div className="mb-4 border-b border-cizgi pb-4">
              <p className="rakam font-display text-[22px] font-extrabold text-metin">
                {para(ilan.fiyat)}
                {ilan.islem_turu === "kiralik" && (
                  <span className="text-[14px] font-medium text-metin-silik"> / ay</span>
                )}
              </p>
              <p className="mt-1 text-[13px] text-metin-silik">
                Yerinde inceleme için gün seçin; danışmanımız saati telefonla netleştirsin.
              </p>
            </div>

            <RandevuFormu
              emlakId={ilan.id}
              adSoyad={profil ? `${profil.ad} ${profil.soyad}` : undefined}
              telefon={profil?.cep_telefon}
            />
          </section>

          {/* Zillow Emlak Ofisi / Danışman İletişim Kartı */}
          <div className="rounded-2xl border border-cizgi-koyu bg-white p-5">
            <p className="text-[12px] font-bold uppercase tracking-[0.05em] text-metin-silik">
              Yetkili Emlak Ofisi
            </p>
            <p className="mt-1.5 font-display text-[16px] font-bold text-metin">
              {ofis?.unvan ?? "Başkent Emlak Yönetim Ltd. Şti."}
            </p>
            <p className="text-[13px] text-metin-silik">
              Yetkili: {ofis?.yetkili_ad ?? "Erdal Türk"}
            </p>

            <div className="mt-4 space-y-2 border-t border-cizgi pt-3.5 text-[13.5px]">
              <p className="flex items-center gap-2.5 rakam font-medium text-metin">
                <Phone className="size-4 text-marka-600" />
                <span>{telefon(ofis?.telefon ?? "03124445566")}</span>
              </p>
              <p className="flex items-center gap-2.5 text-metin-ikincil">
                <Mail className="size-4 text-metin-silik" />
                <span className="truncate">{ofis?.eposta ?? "info@baskentemlak.com"}</span>
              </p>
            </div>

            <Link
              href="/ai-danisman"
              className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-cizgi-koyu bg-yuzey-alt text-[13px] font-semibold text-metin hover:border-metin transition-colors"
            >
              <Sparkles className="size-4 text-marka-600" />
              AI Danışmana Bu İlanı Sor
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
