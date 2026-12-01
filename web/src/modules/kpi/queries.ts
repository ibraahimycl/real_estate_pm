import "server-only";

import { sunucuIstemcisi } from "@/lib/supabase/server";
import type {
  Emlak,
  EmlakDurumu,
  EmlakTuru,
  IslemKaydi,
  IslemTuru,
  RandevuDurumu,
  TalepDurumu,
} from "@/types/database";

export type AyKutugu = {
  anahtar: string;
  etiket: string;
  tamEtiket: string;
  kiralikIlan: number;
  satilikIlan: number;
  kiralama: number;
  satis: number;
  gelir: number;
};

export type PanelOzeti = {
  aktifPortfoy: number;
  buAyEklenen: number;
  gecenAyEklenen: number;
  buAyKiralanan: number;
  buAySatilan: number;
  buAyGelir: number;
  gecenAyGelir: number;
  toplamGelir: number;
  bekleyenRandevu: number;
  aktifTalep: number;
  okunmamisMesaj: number;
  karsilanamayanArama: number;
  aylar: AyKutugu[];
};

export type AnalitikEmlak = {
  id: string;
  ilan_no: number;
  baslik: string;
  islem_turu: IslemTuru;
  emlak_turu: EmlakTuru;
  durum: EmlakDurumu;
  fiyat: number;
  m2_brut: number;
  m2_net: number;
  oda_sayisi: string;
  il: string;
  ilce: string;
  mahalle: string | null;
  danisman_id: string | null;
  created_at: string;
  goruntulenme: number;
  favori: number;
  randevu: number;
  islem: number;
};

export type AnalitikIslem = {
  id: string;
  emlak_id: string;
  tur: "kiralama" | "satis";
  tutar: number;
  komisyon: number;
  tarih: string;
  il: string;
  ilce: string;
  ilan_baslik: string;
};

export type AnalitikRandevu = {
  id: string;
  emlak_id: string;
  ad_soyad: string;
  telefon: string;
  tercih_gun: string;
  durum: RandevuDurumu;
  created_at: string;
  il: string;
  ilce: string;
  islem_turu: IslemTuru;
  ilan_baslik: string;
};

export type AnalitikTalep = {
  id: string;
  ad_soyad: string;
  telefon: string;
  islem_turu: IslemTuru;
  emlak_turu: EmlakTuru | null;
  il: string | null;
  ilce: string | null;
  min_fiyat: number | null;
  max_fiyat: number | null;
  oda_sayilari: string[] | null;
  bildirim_izni: boolean;
  durum: TalepDurumu;
  notlar: string | null;
  created_at: string;
  mesaj_sayisi: number;
};

export type AnalitikSonucsuzArama = {
  id: number;
  islem_turu: IslemTuru | null;
  il: string | null;
  ilce: string | null;
  oda_sayisi: string | null;
  created_at: string;
};

export type PanelAnalitik = {
  emlaklar: AnalitikEmlak[];
  islemler: AnalitikIslem[];
  randevular: AnalitikRandevu[];
  talepler: AnalitikTalep[];
  sonucsuzAramalar: AnalitikSonucsuzArama[];
  okunmamisMesaj: number;
  guncellemeZamani: string;
};

function ayAnahtari(tarih: Date): string {
  return `${tarih.getFullYear()}-${String(tarih.getMonth() + 1).padStart(2, "0")}`;
}

function sonAylar(adet: number): AyKutugu[] {
  const kisa = new Intl.DateTimeFormat("tr-TR", { month: "short" });
  const uzun = new Intl.DateTimeFormat("tr-TR", { month: "long", year: "numeric" });
  const bugun = new Date();

  return Array.from({ length: adet }, (_, i) => {
    const t = new Date(bugun.getFullYear(), bugun.getMonth() - (adet - 1 - i), 1);
    return {
      anahtar: ayAnahtari(t),
      etiket: kisa.format(t).replace(".", ""),
      tamEtiket: uzun.format(t),
      kiralikIlan: 0,
      satilikIlan: 0,
      kiralama: 0,
      satis: 0,
      gelir: 0,
    };
  });
}

/** Emlakçı paneli geriye dönük uyumlu özet sorgusu. */
export async function panelOzeti(ayAdedi = 6): Promise<PanelOzeti> {
  const supabase = await sunucuIstemcisi();
  const aylar = sonAylar(ayAdedi);
  const enEskiAy = new Date();
  enEskiAy.setMonth(enEskiAy.getMonth() - (ayAdedi - 1));
  enEskiAy.setDate(1);
  enEskiAy.setHours(0, 0, 0, 0);

  const [
    { data: emlaklar },
    { data: islemler },
    { count: aktifPortfoy },
    { count: bekleyenRandevu },
    { count: aktifTalep },
    { count: okunmamisMesaj },
    { count: karsilanamayanArama },
  ] = await Promise.all([
    supabase
      .from("emlaklar")
      .select("id, islem_turu, created_at")
      .gte("created_at", enEskiAy.toISOString()),
    supabase
      .from("islemler")
      .select("id, tur, tutar, komisyon, tarih")
      .gte("tarih", enEskiAy.toISOString().slice(0, 10)),
    supabase
      .from("emlaklar")
      .select("id", { count: "exact", head: true })
      .eq("durum", "aktif"),
    supabase
      .from("randevular")
      .select("id", { count: "exact", head: true })
      .eq("durum", "talep"),
    supabase
      .from("talepler")
      .select("id", { count: "exact", head: true })
      .eq("durum", "aktif"),
    supabase
      .from("mesajlar")
      .select("id", { count: "exact", head: true })
      .eq("okundu", false),
    supabase
      .from("arama_loglari")
      .select("id", { count: "exact", head: true })
      .eq("sonuc_sayisi", 0),
  ]);

  const harita = new Map(aylar.map((a) => [a.anahtar, a]));

  for (const e of (emlaklar ?? []) as Pick<Emlak, "id" | "islem_turu" | "created_at">[]) {
    const kutuk = harita.get(ayAnahtari(new Date(e.created_at)));
    if (!kutuk) continue;
    if (e.islem_turu === "kiralik") kutuk.kiralikIlan++;
    else kutuk.satilikIlan++;
  }

  let toplamGelirSonAylar = 0;
  for (const i of (islemler ?? []) as Pick<
    IslemKaydi,
    "id" | "tur" | "tutar" | "komisyon" | "tarih"
  >[]) {
    const kutuk = harita.get(ayAnahtari(new Date(i.tarih)));
    toplamGelirSonAylar += Number(i.komisyon);
    if (!kutuk) continue;
    if (i.tur === "kiralama") kutuk.kiralama++;
    else kutuk.satis++;
    kutuk.gelir += Number(i.komisyon);
  }

  const buAy = aylar.at(-1)!;
  const gecenAy = aylar.at(-2);

  return {
    aktifPortfoy: aktifPortfoy ?? 0,
    buAyEklenen: buAy.kiralikIlan + buAy.satilikIlan,
    gecenAyEklenen: gecenAy ? gecenAy.kiralikIlan + gecenAy.satilikIlan : 0,
    buAyKiralanan: buAy.kiralama,
    buAySatilan: buAy.satis,
    buAyGelir: buAy.gelir,
    gecenAyGelir: gecenAy?.gelir ?? 0,
    toplamGelir: toplamGelirSonAylar,
    bekleyenRandevu: bekleyenRandevu ?? 0,
    aktifTalep: aktifTalep ?? 0,
    okunmamisMesaj: okunmamisMesaj ?? 0,
    karsilanamayanArama: karsilanamayanArama ?? 0,
    aylar,
  };
}

/**
 * Birleşik Karar Destek Sistemi analitik veri paketi.
 * Tüm kayıtlar mevcut RLS ve rol izinleri altında gerçek Supabase tablolarından çekilir;
 * cross-filtering, kohort hunileri, fırsat matrisi, fiyat/m² scatter ve ısı matrisi
 * sıfır uydurma veriyle buradan hesaplanır.
 */
export async function panelAnalitikVerisi(): Promise<PanelAnalitik> {
  const supabase = await sunucuIstemcisi();

  const [
    { data: emlakSatirlari },
    { data: goruntulenmeler },
    { data: favoriler },
    { data: randevuSatirlari },
    { data: islemSatirlari },
    { data: talepSatirlari },
    { data: mesajSatirlari },
    { data: sonucsuzSatirlar },
  ] = await Promise.all([
    supabase
      .from("emlaklar")
      .select(
        "id, ilan_no, baslik, islem_turu, emlak_turu, durum, fiyat, m2_brut, m2_net, oda_sayisi, il, ilce, mahalle, danisman_id, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(500),
    supabase.from("emlak_goruntulenme").select("emlak_id").limit(5000),
    supabase.from("favoriler").select("emlak_id").limit(5000),
    supabase
      .from("randevular")
      .select("id, emlak_id, ad_soyad, telefon, tercih_gun, durum, created_at")
      .order("created_at", { ascending: false })
      .limit(500),
    supabase
      .from("islemler")
      .select("id, emlak_id, tur, tutar, komisyon, tarih")
      .order("tarih", { ascending: false })
      .limit(500),
    supabase
      .from("talepler")
      .select(
        "id, ad_soyad, telefon, islem_turu, emlak_turu, il, ilce, min_fiyat, max_fiyat, oda_sayilari, bildirim_izni, durum, notlar, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(500),
    supabase.from("mesajlar").select("id, talep_id, okundu").limit(1000),
    supabase
      .from("arama_loglari")
      .select("id, islem_turu, il, ilce, oda_sayisi, created_at")
      .eq("sonuc_sayisi", 0)
      .order("created_at", { ascending: false })
      .limit(1000),
  ]);

  const goruntulenmeSayac = new Map<string, number>();
  for (const g of (goruntulenmeler ?? []) as { emlak_id: string }[]) {
    goruntulenmeSayac.set(g.emlak_id, (goruntulenmeSayac.get(g.emlak_id) ?? 0) + 1);
  }

  const favoriSayac = new Map<string, number>();
  for (const f of (favoriler ?? []) as { emlak_id: string }[]) {
    favoriSayac.set(f.emlak_id, (favoriSayac.get(f.emlak_id) ?? 0) + 1);
  }

  const randevuSayac = new Map<string, number>();
  for (const r of (randevuSatirlari ?? []) as { emlak_id: string }[]) {
    randevuSayac.set(r.emlak_id, (randevuSayac.get(r.emlak_id) ?? 0) + 1);
  }

  const islemSayac = new Map<string, number>();
  for (const i of (islemSatirlari ?? []) as { emlak_id: string }[]) {
    islemSayac.set(i.emlak_id, (islemSayac.get(i.emlak_id) ?? 0) + 1);
  }

  const hamEmlaklar = (emlakSatirlari ?? []) as Pick<
    Emlak,
    | "id"
    | "ilan_no"
    | "baslik"
    | "islem_turu"
    | "emlak_turu"
    | "durum"
    | "fiyat"
    | "m2_brut"
    | "m2_net"
    | "oda_sayisi"
    | "il"
    | "ilce"
    | "mahalle"
    | "danisman_id"
    | "created_at"
  >[];

  const emlakHarita = new Map<string, (typeof hamEmlaklar)[number]>();
  const emlaklar: AnalitikEmlak[] = hamEmlaklar.map((e) => {
    emlakHarita.set(e.id, e);
    return {
      ...e,
      fiyat: Number(e.fiyat),
      m2_brut: Number(e.m2_brut),
      m2_net: Number(e.m2_net),
      goruntulenme: goruntulenmeSayac.get(e.id) ?? 0,
      favori: favoriSayac.get(e.id) ?? 0,
      randevu: randevuSayac.get(e.id) ?? 0,
      islem: islemSayac.get(e.id) ?? 0,
    };
  });

  const islemler: AnalitikIslem[] = (
    (islemSatirlari ?? []) as Pick<
      IslemKaydi,
      "id" | "emlak_id" | "tur" | "tutar" | "komisyon" | "tarih"
    >[]
  ).map((i) => {
    const e = emlakHarita.get(i.emlak_id);
    return {
      id: i.id,
      emlak_id: i.emlak_id,
      tur: i.tur,
      tutar: Number(i.tutar),
      komisyon: Number(i.komisyon),
      tarih: i.tarih,
      il: e?.il ?? "Diğer",
      ilce: e?.ilce ?? "Diğer",
      ilan_baslik: e?.baslik ?? "Emlak kaydı",
    };
  });

  const randevular: AnalitikRandevu[] = (
    (randevuSatirlari ?? []) as {
      id: string;
      emlak_id: string;
      ad_soyad: string;
      telefon: string;
      tercih_gun: string;
      durum: RandevuDurumu;
      created_at: string;
    }[]
  ).map((r) => {
    const e = emlakHarita.get(r.emlak_id);
    return {
      ...r,
      il: e?.il ?? "Diğer",
      ilce: e?.ilce ?? "Diğer",
      islem_turu: e?.islem_turu ?? "kiralik",
      ilan_baslik: e?.baslik ?? "Emlak ilanı",
    };
  });

  const mesajSayac = new Map<string, number>();
  let okunmamisMesaj = 0;
  for (const m of (mesajSatirlari ?? []) as { id: string; talep_id: string; okundu: boolean }[]) {
    mesajSayac.set(m.talep_id, (mesajSayac.get(m.talep_id) ?? 0) + 1);
    if (!m.okundu) okunmamisMesaj++;
  }

  const talepler: AnalitikTalep[] = (
    (talepSatirlari ?? []) as Omit<AnalitikTalep, "mesaj_sayisi">[]
  ).map((t) => ({
    ...t,
    min_fiyat: t.min_fiyat != null ? Number(t.min_fiyat) : null,
    max_fiyat: t.max_fiyat != null ? Number(t.max_fiyat) : null,
    mesaj_sayisi: mesajSayac.get(t.id) ?? 0,
  }));

  const sonucsuzAramalar = (sonucsuzSatirlar ?? []) as AnalitikSonucsuzArama[];

  return {
    emlaklar,
    islemler,
    randevular,
    talepler,
    sonucsuzAramalar,
    okunmamisMesaj,
    guncellemeZamani: new Date().toISOString(),
  };
}

/** En çok ilgi gören ilanlar (görüntülenme + kaydedilme). */
export async function enCokIlgiGorenler(adet = 5) {
  const supabase = await sunucuIstemcisi();
  const { data } = await supabase
    .from("ilanlar_public")
    .select("id, ilan_no, baslik, fiyat, goruntulenme_sayisi, favori_sayisi")
    .order("goruntulenme_sayisi", { ascending: false })
    .limit(adet);
  return (data ?? []) as {
    id: string;
    ilan_no: number;
    baslik: string;
    fiyat: number;
    goruntulenme_sayisi: number;
    favori_sayisi: number;
  }[];
}
