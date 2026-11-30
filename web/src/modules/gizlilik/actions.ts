"use server";

import { revalidatePath } from "next/cache";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import { gerektirGiris } from "@/lib/auth";
import type { EylemSonucu } from "@/modules/ortak/sonuc";

export type IzinKaydi = {
  tur: "aydinlatma_teyidi" | "sozlesme_kabulu" | "ticari_ileti_izni";
  belge: string;
  surum: string;
  durum: "okundu" | "kabul_edildi" | "onaylandi" | "geri_cekildi";
  zaman: string;
};

export type KvkkBasvuruKaydi = {
  id: string;
  tur: "erisim" | "duzeltme" | "silme_anonimlestirme";
  aciklama: string;
  durum: "alindi" | "inceleniyor";
  zaman: string;
};

/**
 * İsteğe bağlı ticari elektronik ileti iznini verir veya geri çeker.
 * Her işlem versiyonlu ve zaman damgalı olarak kullanıcı izin geçmişine işlenir.
 */
export async function ticariIletiTercihiDegistir(
  _onceki: EylemSonucu,
  form: FormData,
): Promise<EylemSonucu> {
  await gerektirGiris();
  const yeniDurum = form.get("izni") === "1";

  const supabase = await sunucuIstemcisi();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { basarili: false, mesaj: "Oturum bulunamadı." };

  const mevcutMeta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const gecmis = Array.isArray(mevcutMeta.izin_gecmisi)
    ? (mevcutMeta.izin_gecmisi as IzinKaydi[])
    : [];

  const yeniKayit: IzinKaydi = {
    tur: "ticari_ileti_izni",
    belge: "ticari-ileti",
    surum: "v1.0-2026",
    durum: yeniDurum ? "onaylandi" : "geri_cekildi",
    zaman: new Date().toISOString(),
  };

  const { error } = await supabase.auth.updateUser({
    data: {
      ...mevcutMeta,
      ticari_ileti_izni: yeniDurum,
      izin_gecmisi: [yeniKayit, ...gecmis].slice(0, 30),
    },
  });

  if (error) {
    return { basarili: false, mesaj: "İletişim tercihi güncellenemedi." };
  }

  revalidatePath("/hesabim/gizlilik");
  return {
    basarili: true,
    mesaj: yeniDurum
      ? "Ticari elektronik ileti izniniz (v1.0-2026) kaydedildi."
      : "Ticari elektronik ileti izniniz geri çekildi. İşlemsel ve güvenlik bildirimleri etkilenmez.",
  };
}

/** KVKK m.11 veri sahibi başvurusu (Erişim, Düzeltme, Silme/Anonimleştirme). */
export async function kvkkBasvurusuGonder(
  _onceki: EylemSonucu,
  form: FormData,
): Promise<EylemSonucu> {
  await gerektirGiris();
  const tur = form.get("tur");
  const aciklama = String(form.get("aciklama") ?? "").trim();

  if (
    tur !== "erisim" &&
    tur !== "duzeltme" &&
    tur !== "silme_anonimlestirme"
  ) {
    return { basarili: false, mesaj: "Geçersiz başvuru türü." };
  }
  if (aciklama.length < 10 || aciklama.length > 600) {
    return {
      basarili: false,
      mesaj: "Başvuru açıklaması 10 ile 600 karakter arasında olmalıdır.",
    };
  }

  const supabase = await sunucuIstemcisi();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { basarili: false, mesaj: "Oturum bulunamadı." };

  const mevcutMeta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const basvurular = Array.isArray(mevcutMeta.kvkk_basvurulari)
    ? (mevcutMeta.kvkk_basvurulari as KvkkBasvuruKaydi[])
    : [];

  const yeni: KvkkBasvuruKaydi = {
    id: `KVKK-${Date.now().toString().slice(-6)}`,
    tur,
    aciklama,
    durum: "alindi",
    zaman: new Date().toISOString(),
  };

  const { error } = await supabase.auth.updateUser({
    data: {
      ...mevcutMeta,
      kvkk_basvurulari: [yeni, ...basvurular].slice(0, 20),
    },
  });

  if (error) {
    return { basarili: false, mesaj: "KVKK başvurusu kaydedilemedi." };
  }

  revalidatePath("/hesabim/gizlilik");
  return {
    basarili: true,
    mesaj: `KVKK m.11 başvurunuz (${yeni.id}) alındı. Yasal saklama yükümlülüğü bulunan sözleşme kayıtları dışındaki talepler 30 gün içinde sonuçlandırılır.`,
  };
}
