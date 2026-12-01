"use server";

/**
 * Kimlik doğrulama & hesap güvenliği Server Action'ları.
 * OWASP parola kurtarma, hesap sayma (enumeration) koruması, hız sınırlama ve
 * KVKK 2026/347 ayrıştırılmış onay kaydı içerir.
 */

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import {
  girisSemasi,
  kayitSemasi,
  sifreSifirlamaIstegiSemasi,
  yeniParolaSemasi,
} from "./schema";
import { hizSiniriKontrol } from "@/lib/dogrulama";
import { type EylemSonucu, zodHatalari } from "@/modules/ortak/sonuc";

function guvenliYol(devam: string | null): string | null {
  // Açık yönlendirme (open redirect) koruması
  if (!devam) return null;
  if (!devam.startsWith("/") || devam.startsWith("//") || devam.includes("\\")) return null;
  return devam;
}

function guvenliSiteTabani(): string {
  // Host header injection'a karşı sabit tanımlı uygulama tabanı
  const ortam = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (ortam && /^https?:\/\//.test(ortam)) return ortam.replace(/\/$/, "");
  return "http://localhost:3000";
}

export async function girisYap(
  _oncekiDurum: EylemSonucu,
  form: FormData,
): Promise<EylemSonucu> {
  const sonuc = girisSemasi.safeParse({
    eposta: form.get("eposta"),
    parola: form.get("parola"),
  });
  if (!sonuc.success) return zodHatalari(sonuc.error);

  const sinir = hizSiniriKontrol(`giris:${sonuc.data.eposta}`, 10, 15 * 60 * 1000);
  if (!sinir.izinli) {
    return {
      basarili: false,
      mesaj: `Çok fazla başarısız deneme yapıldı. Lütfen ${Math.ceil(sinir.kalanSaniye / 60)} dakika sonra tekrar deneyin.`,
    };
  }

  const supabase = await sunucuIstemcisi();
  const { error } = await supabase.auth.signInWithPassword({
    email: sonuc.data.eposta,
    password: sonuc.data.parola,
  });

  if (error) {
    return {
      basarili: false,
      mesaj: "E-posta veya parola hatalı. Bilgilerinizi kontrol edip tekrar deneyin.",
    };
  }

  const { data: user } = await supabase.auth.getUser();
  const { data: profil } = await supabase
    .from("profiller")
    .select("rol")
    .eq("auth_user_id", user.user!.id)
    .maybeSingle();

  revalidatePath("/", "layout");

  const devam = guvenliYol(form.get("devam") as string | null);
  const varsayilan =
    profil?.rol === "emlakci" || profil?.rol === "yonetici" ? "/panel" : "/hesabim";
  redirect(devam ?? varsayilan);
}

export async function kayitOl(
  _oncekiDurum: EylemSonucu,
  form: FormData,
): Promise<EylemSonucu> {
  const sonuc = kayitSemasi.safeParse({
    ad: form.get("ad"),
    soyad: form.get("soyad"),
    eposta: form.get("eposta"),
    cep_telefon: form.get("cep_telefon"),
    parola: form.get("parola"),
    parolaTekrar: form.get("parolaTekrar"),
    kvkk_aydinlatma_okundu: form.get("kvkk_aydinlatma_okundu") === "on",
    uyelik_sozlesmesi_kabul: form.get("uyelik_sozlesmesi_kabul") === "on",
    ticari_ileti_izni: form.get("ticari_ileti_izni") === "on",
  });
  if (!sonuc.success) return zodHatalari(sonuc.error);

  const zaman = new Date().toISOString();
  const izinGecmisi = [
    {
      tur: "aydinlatma_teyidi",
      belge: "kvkk-aydinlatma",
      surum: "v1.0-2026",
      durum: "okundu",
      zaman,
    },
    {
      tur: "sozlesme_kabulu",
      belge: "uyelik-sozlesmesi",
      surum: "v1.0-2026",
      durum: "kabul_edildi",
      zaman,
    },
    ...(sonuc.data.ticari_ileti_izni
      ? [
          {
            tur: "ticari_ileti_izni",
            belge: "ticari-ileti",
            surum: "v1.0-2026",
            durum: "onaylandi",
            zaman,
          },
        ]
      : []),
  ];

  const supabase = await sunucuIstemcisi();
  const { error } = await supabase.auth.signUp({
    email: sonuc.data.eposta,
    password: sonuc.data.parola,
    options: {
      emailRedirectTo: `${guvenliSiteTabani()}/hesabim`,
      data: {
        ad: sonuc.data.ad,
        soyad: sonuc.data.soyad,
        cep_telefon: sonuc.data.cep_telefon,
        ticari_ileti_izni: sonuc.data.ticari_ileti_izni,
        izin_gecmisi: izinGecmisi,
      },
    },
  });

  if (error) {
    const mukerrer =
      error.message.toLowerCase().includes("already") ||
      error.code === "user_already_exists";
    return {
      basarili: false,
      mesaj: mukerrer
        ? "Hesap oluşturulamadı. Bu e-posta zaten kayıtlıysa giriş yapabilir veya şifrenizi sıfırlayabilirsiniz."
        : "Kayıt işlemi şu an tamamlanamadı. Lütfen bilgilerinizi kontrol edin.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/hesabim");
}

/**
 * OWASP uyumlu şifre sıfırlama isteği:
 * - Hız sınırlamalı (15 dakikada en fazla 4 deneme)
 * - Hesap sayma (account enumeration) korumalı: hesap olsun/olmasın aynı genel yanıt döner
 * - Açık yönlendirmeye kapalı sabit redirectTo
 */
export async function sifreSifirlamaIstegi(
  _oncekiDurum: EylemSonucu,
  form: FormData,
): Promise<EylemSonucu> {
  const sonuc = sifreSifirlamaIstegiSemasi.safeParse({
    eposta: form.get("eposta"),
  });
  if (!sonuc.success) return zodHatalari(sonuc.error);

  const sinir = hizSiniriKontrol(`sifirla:${sonuc.data.eposta}`, 4, 15 * 60 * 1000);
  if (!sinir.izinli) {
    return {
      basarili: false,
      mesaj: `Çok sık sıfırlama isteği gönderildi. Lütfen ${Math.ceil(sinir.kalanSaniye / 60)} dakika sonra tekrar deneyin.`,
    };
  }

  const supabase = await sunucuIstemcisi();
  // Hata olsa bile kullanıcı varlığını ifşa etmiyoruz (OWASP Account Enumeration Prevention)
  await supabase.auth.resetPasswordForEmail(sonuc.data.eposta, {
    redirectTo: `${guvenliSiteTabani()}/sifre-sifirla`,
  });

  return {
    basarili: true,
    mesaj:
      "Eğer bu e-posta adresine kayıtlı bir hesap varsa, tek kullanımlık ve süre sınırlı şifre sıfırlama bağlantısı gönderildi. Gelen kutunuzu ve spam klasörünüzü kontrol edin.",
  };
}

/** Aktif oturum veya sıfırlama bağlantısı üzerinden yeni parola belirleme. */
export async function yeniParolaKaydet(
  _oncekiDurum: EylemSonucu,
  form: FormData,
): Promise<EylemSonucu> {
  const sonuc = yeniParolaSemasi.safeParse({
    parola: form.get("parola"),
    parolaTekrar: form.get("parolaTekrar"),
  });
  if (!sonuc.success) return zodHatalari(sonuc.error);

  const supabase = await sunucuIstemcisi();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return {
      basarili: false,
      mesaj:
        "Şifre güncelleme oturumu geçersiz veya süresi dolmuş. Lütfen yeni bir sıfırlama bağlantısı isteyin.",
    };
  }

  const { error } = await supabase.auth.updateUser({
    password: sonuc.data.parola,
  });

  if (error) {
    return {
      basarili: false,
      mesaj: "Parola güncellenemedi. Lütfen farklı ve güçlü bir parola deneyin.",
    };
  }

  // Güvenlik: parola değişikliğinden sonra diğer cihazlardaki oturumları sonlandır
  await supabase.auth.signOut({ scope: "others" });
  revalidatePath("/hesabim/guvenlik");

  return {
    basarili: true,
    mesaj:
      "Parolanız başarıyla güncellendi ve güvenlik gereği diğer cihazlardaki oturumlar kapatıldı.",
  };
}

/** Diğer tüm cihazlardaki oturumları kapatır. */
export async function digerOturumlariKapat(
  _oncekiDurum: EylemSonucu,
): Promise<EylemSonucu> {
  void _oncekiDurum;
  const supabase = await sunucuIstemcisi();
  const { error } = await supabase.auth.signOut({ scope: "others" });
  if (error) {
    return {
      basarili: false,
      mesaj: "Diğer oturumlar sonlandırılamadı. Lütfen tekrar deneyin.",
    };
  }
  return {
    basarili: true,
    mesaj: "Bu tarayıcı dışındaki tüm aktif oturumlar başarıyla sonlandırıldı.",
  };
}

export async function cikisYap() {
  const supabase = await sunucuIstemcisi();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
