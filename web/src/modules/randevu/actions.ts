"use server";

/** Randevu modülü Server Action'ları. FR-RND-101..105 · UC-RND-01 */

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import { yoneticiIstemcisi } from "@/lib/supabase/admin";
import { gerektirEmlakci, gerektirGiris, oturumProfili } from "@/lib/auth";
import { randevuSemasi } from "./schema";
import {
  gorulmemisEmlakciIptaliMi,
  gorulmemisMusteriIptaliMi,
  gorulenIptalleriGetir,
  musteriGorulenIptalleriGetir,
  musteriIptalCerezAdi,
  musteriIptalNotuOlustur,
  panelIptalCerezAdi,
} from "./iptalBildirim";
import {
  dbHatasi,
  metin,
  type EylemSonucu,
  zodHatalari,
} from "@/modules/ortak/sonuc";
import type { RandevuDurumu } from "@/types/database";

export async function randevuTalepEt(
  _oncekiDurum: EylemSonucu,
  form: FormData,
): Promise<EylemSonucu> {
  const sonuc = randevuSemasi.safeParse({
    emlak_id: metin(form, "emlak_id"),
    ad_soyad: metin(form, "ad_soyad"),
    telefon: metin(form, "telefon"),
    tercih_gun: metin(form, "tercih_gun"),
    alternatif_gun: metin(form, "alternatif_gun"),
    musteri_notu: metin(form, "musteri_notu"),
  });
  if (!sonuc.success) return zodHatalari(sonuc.error);

  const profil = await oturumProfili();

  // Ziyaretçi de randevu bırakabilsin diye yönetici istemcisi kullanılır;
  // giriş yapılmışsa talep profile bağlanır.
  const admin = yoneticiIstemcisi();
  const { error } = await admin.from("randevular").insert({
    ...sonuc.data,
    profil_id: profil?.id ?? null,
  });

  if (error) return dbHatasi(error);

  revalidatePath("/panel/randevular");
  revalidatePath("/hesabim/randevularim");
  return {
    basarili: true,
    mesaj:
      "Randevu talebiniz alındı. Danışmanımız saati netleştirmek için sizi arayacak.",
  };
}

export async function randevuDurumGuncelle(
  _oncekiDurum: EylemSonucu,
  form: FormData,
): Promise<EylemSonucu> {
  const profil = await gerektirEmlakci();

  const id = metin(form, "id");
  const durum = metin(form, "durum") as RandevuDurumu | null;
  if (!id || !durum) {
    return { basarili: false, mesaj: "Randevu veya durum bilgisi eksik." };
  }

  const supabase = await sunucuIstemcisi();
  const { error } = await supabase
    .from("randevular")
    .update({
      durum,
      danisman_id: profil.id,
      danisman_notu: metin(form, "danisman_notu"),
    })
    .eq("id", id);

  if (error) return dbHatasi(error);

  revalidatePath("/panel/randevular");
  revalidatePath("/panel", "layout");
  revalidatePath("/hesabim/randevularim");
  revalidatePath("/hesabim/bildirimler");
  revalidatePath("/hesabim", "layout");
  return { basarili: true, mesaj: "Randevu güncellendi." };
}

export async function musteriRandevuIptalEt(
  _oncekiDurum: EylemSonucu,
  form: FormData,
): Promise<EylemSonucu> {
  const profil = await gerektirGiris("/hesabim/randevularim");
  const id = metin(form, "id");
  const nedenSecim = metin(form, "neden_secim");
  const ozelNeden = metin(form, "ozel_neden");

  if (!id) {
    return { basarili: false, mesaj: "Randevu bilgisi bulunamadı." };
  }
  if (!nedenSecim) {
    return { basarili: false, mesaj: "Lütfen bir iptal nedeni seçin." };
  }

  const nedenMetni =
    nedenSecim === "Diğer"
      ? ozelNeden
        ? `Diğer — ${ozelNeden}`
        : "Diğer"
      : nedenSecim;

  const admin = yoneticiIstemcisi();
  const { data: mevcut, error: okumaHatasi } = await admin
    .from("randevular")
    .select("id, profil_id, durum, musteri_notu")
    .eq("id", id)
    .single();

  if (okumaHatasi || !mevcut) {
    return { basarili: false, mesaj: "Randevu kaydı bulunamadı." };
  }
  if (mevcut.profil_id !== profil.id) {
    return { basarili: false, mesaj: "Bu randevuyu iptal etme yetkiniz yok." };
  }
  if (mevcut.durum !== "talep" && mevcut.durum !== "onaylandi") {
    return {
      basarili: false,
      mesaj: "Yalnızca bekleyen veya onaylı randevular iptal edilebilir.",
    };
  }

  const guncelNot = musteriIptalNotuOlustur(nedenMetni);

  const { error } = await admin
    .from("randevular")
    .update({
      durum: "iptal",
      musteri_notu: guncelNot,
    })
    .eq("id", id)
    .eq("profil_id", profil.id);

  if (error) return dbHatasi(error);

  revalidatePath("/hesabim/randevularim");
  revalidatePath("/hesabim/bildirimler");
  revalidatePath("/panel/randevular");
  revalidatePath("/panel", "layout");
  return {
    basarili: true,
    mesaj: "Randevunuz iptal edildi ve emlak danışmanına bildirildi.",
  };
}

export async function panelIptalBildirimleriniGor(): Promise<void> {
  const profil = await gerektirEmlakci();
  const supabase = await sunucuIstemcisi();

  const { data } = await supabase
    .from("randevular")
    .select("id, durum, musteri_notu, updated_at")
    .eq("durum", "iptal");

  const mevcut = await gorulenIptalleriGetir(profil.id);
  const yeni = { ...mevcut };

  for (const r of data ?? []) {
    if (gorulmemisMusteriIptaliMi(r, yeni)) {
      yeni[r.id] = r.updated_at;
    }
  }

  const store = await cookies();
  store.set(panelIptalCerezAdi(profil.id), JSON.stringify(yeni), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  revalidatePath("/panel/randevular");
  revalidatePath("/panel", "layout");
}

export async function musteriIptalBildirimleriniGor(): Promise<void> {
  const profil = await gerektirGiris("/hesabim/randevularim");
  const supabase = await sunucuIstemcisi();

  const { data } = await supabase
    .from("randevular")
    .select("id, durum, musteri_notu, updated_at")
    .eq("profil_id", profil.id)
    .eq("durum", "iptal");

  const mevcut = await musteriGorulenIptalleriGetir(profil.id);
  const yeni = { ...mevcut };

  for (const r of data ?? []) {
    if (gorulmemisEmlakciIptaliMi(r, yeni)) {
      yeni[r.id] = r.updated_at;
    }
  }

  const store = await cookies();
  store.set(musteriIptalCerezAdi(profil.id), JSON.stringify(yeni), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  revalidatePath("/hesabim/randevularim");
  revalidatePath("/hesabim", "layout");
}
