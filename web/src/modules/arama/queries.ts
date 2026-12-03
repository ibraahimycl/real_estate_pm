import "server-only";

import { sunucuIstemcisi } from "@/lib/supabase/server";
import { yoneticiIstemcisi } from "@/lib/supabase/admin";
import type { IlanPublic } from "@/types/database";
import {
  butceGecerli,
  filtreDolu,
  type AramaFiltresi,
} from "./schema";

export const SAYFA_BOYUTU = 12;
export const VITRIN_OZET_BOYUTU = 4;

export function aktifSayfaBoyutu(filtre: AramaFiltresi): number {
  if (filtreDolu(filtre) || filtre.gorunum === "genis") {
    return SAYFA_BOYUTU;
  }
  return VITRIN_OZET_BOYUTU;
}

export type AramaSonucu = {
  ilanlar: IlanPublic[];
  toplam: number;
  sayfa: number;
  sayfaSayisi: number;
  hata?: "butce" | "baglanti";
};

/**
 * Filtreli ilan araması.
 * Yalnızca ilanlar_public görünümü sorgulanır: bu görünüm sahip bilgisi
 * ve açık adres içermez, dolayısıyla ziyaretçiye kişisel veri sızmaz.
 */
function filtreleriUygula(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sorgu: any,
  filtre: AramaFiltresi,
) {
  let s = sorgu;
  if (filtre.q) {
    const temiz = filtre.q.replace(/[,()*%\\]/g, " ").trim().slice(0, 80);
    if (temiz) {
      const ilanNoAdayi = temiz.replace(/^#/, "");
      if (/^\d+$/.test(ilanNoAdayi)) {
        s = s.or(
          `ilan_no.eq.${ilanNoAdayi},baslik.ilike.%${temiz}%,il.ilike.%${temiz}%,ilce.ilike.%${temiz}%,mahalle.ilike.%${temiz}%`,
        );
      } else {
        s = s.or(
          `baslik.ilike.%${temiz}%,il.ilike.%${temiz}%,ilce.ilike.%${temiz}%,mahalle.ilike.%${temiz}%,aciklama.ilike.%${temiz}%`,
        );
      }
    }
  }
  if (filtre.islem_turu) s = s.eq("islem_turu", filtre.islem_turu);
  if (filtre.emlak_turu) s = s.eq("emlak_turu", filtre.emlak_turu);
  if (filtre.il) s = s.ilike("il", filtre.il);
  if (filtre.ilce) s = s.ilike("ilce", filtre.ilce);
  if (filtre.min_fiyat !== undefined) s = s.gte("fiyat", filtre.min_fiyat);
  if (filtre.max_fiyat !== undefined) s = s.lte("fiyat", filtre.max_fiyat);
  if (filtre.min_m2 !== undefined) s = s.gte("m2_brut", filtre.min_m2);
  if (filtre.oda_sayilari?.length) s = s.in("oda_sayisi", filtre.oda_sayilari);
  if (filtre.max_bina_yasi !== undefined)
    s = s.lte("bina_yasi", filtre.max_bina_yasi);
  if (filtre.asansor) s = s.eq("asansor", true);
  if (filtre.otopark) s = s.eq("otopark", true);
  if (filtre.esyali) s = s.eq("esyali", true);
  if (filtre.site_icinde) s = s.eq("site_icinde", true);
  if (filtre.krediye_uygun) s = s.eq("krediye_uygun", true);

  switch (filtre.siralama) {
    case "fiyat_artan":
      return s.order("fiyat", { ascending: true });
    case "fiyat_azalan":
      return s.order("fiyat", { ascending: false });
    case "m2_azalan":
      return s.order("m2_brut", { ascending: false });
    default:
      return s.order("created_at", { ascending: false });
  }
}

export async function ilanlariAra(
  filtre: AramaFiltresi,
): Promise<AramaSonucu> {
  const sayfa = filtre.sayfa ?? 1;
  const bos = { ilanlar: [], toplam: 0, sayfa, sayfaSayisi: 1 };
  if (!butceGecerli(filtre)) {
    return { ...bos, hata: "butce" };
  }

  const supabase = await sunucuIstemcisi();
  const sayfaBoyutu = aktifSayfaBoyutu(filtre);
  const baslangic = (sayfa - 1) * sayfaBoyutu;
  const sorgu = filtreleriUygula(
    supabase
      .from("ilanlar_public")
      .select("*", { count: "exact" })
      .range(baslangic, baslangic + sayfaBoyutu - 1),
    filtre,
  );

  const { data, count, error } = await sorgu;
  if (error) {
    return { ...bos, hata: "baglanti" };
  }
  const toplam = count ?? 0;

  return {
    ilanlar: (data ?? []) as IlanPublic[],
    toplam,
    sayfa,
    sayfaSayisi: Math.max(1, Math.ceil(toplam / sayfaBoyutu)),
  };
}

/** Toplu yazıcı/PDF çıktısı için sayfalamasız tüm eşleşen ilanlar. */
export async function tumIlanlariAra(
  filtre: AramaFiltresi,
): Promise<IlanPublic[]> {
  const supabase = await sunucuIstemcisi();
  const sorgu = filtreleriUygula(
    supabase.from("ilanlar_public").select("*").limit(500),
    filtre,
  );
  const { data } = await sorgu;
  return (data ?? []) as IlanPublic[];
}

/**
 * Her aramayı kaydeder. Sonuç sayısı 0 olan kayıtlar, emlakçı panelindeki
 * "Karşılanamayan Talepler" analizini besler — portföyde eksik olan
 * kriter kombinasyonları böylece görünür hale gelir.
 *
 * Yönetici istemcisi kullanılır: log yazımı ziyaretçinin oturumundan
 * bağımsız olmalı ve hiçbir koşulda arama akışını bozmamalıdır.
 */
export async function aramayiLogla(
  filtre: AramaFiltresi,
  sonucSayisi: number,
  profilId: string | null,
): Promise<void> {
  try {
    const admin = yoneticiIstemcisi();
    await admin.from("arama_loglari").insert({
      profil_id: profilId,
      filtreler: filtre as unknown as Record<string, unknown>,
      islem_turu: filtre.islem_turu ?? null,
      il: filtre.il ?? null,
      ilce: filtre.ilce ?? null,
      oda_sayisi: filtre.oda_sayilari?.[0] ?? null,
      sonuc_sayisi: sonucSayisi,
    });
  } catch {
    // Log yazılamazsa arama yine de sonuç döndürmelidir.
  }
}

/** Filtre açılır listelerini doldurmak için mevcut il/ilçe değerleri. */
export async function konumSecenekleri(): Promise<{
  iller: string[];
  ilceler: string[];
}> {
  const supabase = await sunucuIstemcisi();
  const { data } = await supabase
    .from("ilanlar_public")
    .select("il, ilce")
    .limit(500);

  const kayitlar = (data ?? []) as { il: string; ilce: string }[];
  return {
    iller: [...new Set(kayitlar.map((k) => k.il))].sort((a, b) =>
      a.localeCompare(b, "tr"),
    ),
    ilceler: [...new Set(kayitlar.map((k) => k.ilce))].sort((a, b) =>
      a.localeCompare(b, "tr"),
    ),
  };
}

/**
 * Yalnızca site arama kayıtlarına (arama_loglari) göre en çok aranan
 * popüler şehirleri döndürür; ilan sayısı skoru etkilemez.
 */
export async function populerSehirleriGetir(limit = 8): Promise<string[]> {
  try {
    const admin = yoneticiIstemcisi();
    const { data: loglar } = await admin
      .from("arama_loglari")
      .select("il")
      .not("il", "is", null)
      .order("created_at", { ascending: false })
      .limit(500);

    const skorlar = new Map<string, number>();

    for (const satir of (loglar ?? []) as { il: string | null }[]) {
      if (satir.il) {
        skorlar.set(satir.il, (skorlar.get(satir.il) ?? 0) + 1);
      }
    }

    return [...skorlar.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([il]) => il);
  } catch {
    return [];
  }
}

/** Karşılanamayan talep analizi (emlakçı paneli). */
export async function karsilanamayanTalepler() {
  const supabase = await sunucuIstemcisi();
  const { data } = await supabase
    .from("karsilanamayan_talepler")
    .select("*")
    .limit(50);
  return data ?? [];
}
