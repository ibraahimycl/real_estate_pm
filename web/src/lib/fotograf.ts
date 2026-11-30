import type { EmlakFotografi, EmlakTuru } from "@/types/database";

export const HERO_FOTOGRAF = "/images/emlak/hero-home.jpg";

/**
 * Seed verisindeki geçici picsum.photos URL'lerini veya test amaçlı yüklenmiş
 * emlak dışı görselleri tespit eder. Gerçek emlak fotoğrafları olduğu gibi korunur.
 */
export function geciciFotoMu(url?: string | null, baslik?: string | null): boolean {
  if (!url || !url.trim()) return true;
  if (/picsum\.photos/i.test(url)) return true;
  // Canlı demo veritabanında test amaçlı yüklenmiş emlak dışı görseller (harita/harf avatarı)
  if (
    baslik &&
    (/^deneme\b/i.test(baslik.trim()) ||
      /etimesgut\s+2\+1\s+kiralık\s+genç\s+daire/i.test(baslik.trim()))
  ) {
    return true;
  }
  return false;
}

const KONUT_IC_MEKANLAR = [
  "/images/emlak/ic-mutfak.jpg",
  "/images/emlak/ic-yatak-odasi.jpg",
  "/images/emlak/ic-balkon.jpg",
  "/images/emlak/daire-cankaya-3plus1.jpg",
  "/images/emlak/daire-kalaba-2plus1.jpg",
];

const TICARI_IC_MEKANLAR = [
  "/images/emlak/ofis-etimesgut.jpg",
  "/images/emlak/dukkan-yenimahalle.jpg",
  "/images/emlak/ic-balkon.jpg",
  "/images/emlak/daire-kalaba-2plus1.jpg",
];

/** Bilinen seed ilanlarının kimliklerine göre birebir eşleşmiş mimari fotoğraflar. */
const ILAN_KAPAK_HARITASI: Record<string, string[]> = {
  "c0000000-0000-4000-8000-000000000001": [
    "/images/emlak/daire-cankaya-3plus1.jpg",
    "/images/emlak/ic-mutfak.jpg",
    "/images/emlak/ic-yatak-odasi.jpg",
    "/images/emlak/ic-balkon.jpg",
    "/images/emlak/daire-batikent-3plus1.jpg",
  ],
  "c0000000-0000-4000-8000-000000000002": [
    "/images/emlak/daire-bahcelievler-1plus1.jpg",
    "/images/emlak/ic-yatak-odasi.jpg",
    "/images/emlak/ic-mutfak.jpg",
    "/images/emlak/ic-balkon.jpg",
    "/images/emlak/daire-ayranci.jpg",
  ],
  "c0000000-0000-4000-8000-000000000003": [
    "/images/emlak/daire-kalaba-2plus1.jpg",
    "/images/emlak/ic-mutfak.jpg",
    "/images/emlak/ic-yatak-odasi.jpg",
    "/images/emlak/ic-balkon.jpg",
    "/images/emlak/daire-kecioren-site.jpg",
  ],
  "c0000000-0000-4000-8000-000000000004": [
    "/images/emlak/daire-kecioren-site.jpg",
    "/images/emlak/ic-mutfak.jpg",
    "/images/emlak/ic-yatak-odasi.jpg",
    "/images/emlak/ic-balkon.jpg",
    "/images/emlak/daire-kalaba-2plus1.jpg",
  ],
  "c0000000-0000-4000-8000-000000000005": [
    "/images/emlak/daire-batikent-3plus1.jpg",
    "/images/emlak/ic-mutfak.jpg",
    "/images/emlak/ic-balkon.jpg",
    "/images/emlak/ic-yatak-odasi.jpg",
    "/images/emlak/daire-cankaya-3plus1.jpg",
  ],
  "c0000000-0000-4000-8000-000000000006": [
    "/images/emlak/dukkan-yenimahalle.jpg",
    "/images/emlak/ofis-etimesgut.jpg",
    "/images/emlak/ic-balkon.jpg",
    "/images/emlak/daire-kalaba-2plus1.jpg",
    "/images/emlak/daire-ayranci.jpg",
  ],
  "c0000000-0000-4000-8000-000000000007": [
    "/images/emlak/villa-golbasi.jpg",
    "/images/emlak/daire-golbasi-bahce.jpg",
    "/images/emlak/ic-mutfak.jpg",
    "/images/emlak/ic-yatak-odasi.jpg",
    "/images/emlak/ic-balkon.jpg",
  ],
  "c0000000-0000-4000-8000-000000000008": [
    "/images/emlak/daire-golbasi-bahce.jpg",
    "/images/emlak/ic-mutfak.jpg",
    "/images/emlak/ic-yatak-odasi.jpg",
    "/images/emlak/ic-balkon.jpg",
    "/images/emlak/villa-golbasi.jpg",
  ],
  "c0000000-0000-4000-8000-000000000009": [
    "/images/emlak/residence-eryaman.jpg",
    "/images/emlak/ic-mutfak.jpg",
    "/images/emlak/ic-balkon.jpg",
    "/images/emlak/ic-yatak-odasi.jpg",
    "/images/emlak/daire-cankaya-3plus1.jpg",
  ],
  "c0000000-0000-4000-8000-000000000010": [
    "/images/emlak/ofis-etimesgut.jpg",
    "/images/emlak/dukkan-yenimahalle.jpg",
    "/images/emlak/residence-eryaman.jpg",
    "/images/emlak/ic-balkon.jpg",
    "/images/emlak/daire-kalaba-2plus1.jpg",
  ],
  "c0000000-0000-4000-8000-000000000011": [
    "/images/emlak/daire-ayranci.jpg",
    "/images/emlak/ic-mutfak.jpg",
    "/images/emlak/ic-yatak-odasi.jpg",
    "/images/emlak/ic-balkon.jpg",
    "/images/emlak/daire-bahcelievler-1plus1.jpg",
  ],
  "c0000000-0000-4000-8000-000000000012": [
    "/images/emlak/ic-balkon.jpg",
    "/images/emlak/daire-kalaba-2plus1.jpg",
    "/images/emlak/ic-mutfak.jpg",
    "/images/emlak/ic-yatak-odasi.jpg",
    "/images/emlak/daire-batikent-3plus1.jpg",
  ],
};

/** Ardışık ilanlarda aynı kapağın tekrar etmemesi için geniş konut fotoğraf havuzu. */
const TUR_VARSAYILANLARI: Record<EmlakTuru, string[]> = {
  daire: [
    "/images/emlak/daire-cankaya-3plus1.jpg",
    "/images/emlak/daire-kalaba-2plus1.jpg",
    "/images/emlak/daire-batikent-3plus1.jpg",
    "/images/emlak/daire-kecioren-site.jpg",
    "/images/emlak/daire-bahcelievler-1plus1.jpg",
    "/images/emlak/daire-ayranci.jpg",
    "/images/emlak/daire-golbasi-bahce.jpg",
    "/images/emlak/residence-eryaman.jpg",
    "/images/emlak/ic-mutfak.jpg",
    "/images/emlak/ic-balkon.jpg",
  ],
  villa: ["/images/emlak/villa-golbasi.jpg", "/images/emlak/daire-golbasi-bahce.jpg"],
  mustakil_ev: ["/images/emlak/daire-golbasi-bahce.jpg", "/images/emlak/villa-golbasi.jpg"],
  residence: ["/images/emlak/residence-eryaman.jpg", "/images/emlak/daire-cankaya-3plus1.jpg"],
  ofis: ["/images/emlak/ofis-etimesgut.jpg"],
  dukkan: ["/images/emlak/dukkan-yenimahalle.jpg"],
  isyeri: ["/images/emlak/ofis-etimesgut.jpg", "/images/emlak/dukkan-yenimahalle.jpg"],
  depo: ["/images/emlak/dukkan-yenimahalle.jpg"],
  arsa: ["/images/emlak/villa-golbasi.jpg"],
};

function kararliIndeks(anahtar: string, uzunluk: number): number {
  let h = 0;
  for (let i = 0; i < anahtar.length; i++) {
    h = (h * 31 + anahtar.charCodeAt(i)) >>> 0;
  }
  return uzunluk > 0 ? h % uzunluk : 0;
}

/**
 * Bir ilan için en az 5 görselden oluşan, emlak türüne uygun galeri listesi üretir.
 * Gerçek yüklenmiş fotoğraflar (Supabase Storage vb.) her zaman en başta korunur.
 */
export function ilanGaleriFotograflari(opts: {
  id: string;
  ilanNo?: number;
  baslik?: string | null;
  emlakTuru: EmlakTuru;
  kapakFoto?: string | null;
  kayitlar?: Pick<EmlakFotografi, "url">[];
}): string[] {
  const gercekler: string[] = [];

  if (opts.kayitlar?.length) {
    for (const k of opts.kayitlar) {
      if (!geciciFotoMu(k.url, opts.baslik) && !gercekler.includes(k.url)) {
        gercekler.push(k.url);
      }
    }
  } else if (opts.kapakFoto && !geciciFotoMu(opts.kapakFoto, opts.baslik)) {
    gercekler.push(opts.kapakFoto);
  }

  if (gercekler.length > 0) {
    return gercekler;
  }

  const ozelSet = ILAN_KAPAK_HARITASI[opts.id];
  if (ozelSet) return ozelSet;

  const turHavuzu = TUR_VARSAYILANLARI[opts.emlakTuru] ?? TUR_VARSAYILANLARI.daire;
  const kapakIndeks =
    typeof opts.ilanNo === "number" && opts.ilanNo > 0
      ? opts.ilanNo % turHavuzu.length
      : kararliIndeks(opts.id, turHavuzu.length);
  const kapak = turHavuzu[kapakIndeks];

  const icHavuz =
    opts.emlakTuru === "ofis" ||
    opts.emlakTuru === "dukkan" ||
    opts.emlakTuru === "isyeri" ||
    opts.emlakTuru === "depo"
      ? TICARI_IC_MEKANLAR
      : KONUT_IC_MEKANLAR;

  const sonuc = [kapak];
  for (const foto of icHavuz) {
    if (!sonuc.includes(foto) && sonuc.length < 5) {
      sonuc.push(foto);
    }
  }
  return sonuc;
}

/** Tek bir fotoğraf URL'ini çözer (paneldeki fotoğraf listesi vb. için). */
export function tekFotoCoz(
  url: string | null | undefined,
  emlakId: string,
  emlakTuru: EmlakTuru,
  sira = 0,
  baslik?: string | null,
): string {
  if (url && !geciciFotoMu(url, baslik)) return url;
  const galeri = ilanGaleriFotograflari({ id: emlakId, emlakTuru, baslik });
  return galeri[sira % galeri.length];
}
