"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { gerektirEmlakci, oturumProfili } from "@/lib/auth";
import { epostaGonder, smtpAyarlari } from "@/lib/posta";
import { yoneticiIstemcisi } from "@/lib/supabase/admin";
import { isyeriGetir } from "@/modules/isyeri/queries";
import {
  dbHatasi,
  metin,
  type EylemSonucu,
  zodHatalari,
} from "@/modules/ortak/sonuc";

const iletisimSemasi = z.object({
  ad_soyad: z
    .string()
    .trim()
    .min(2, "Ad Soyad en az 2 karakter olmalıdır.")
    .max(100, "Ad Soyad en fazla 100 karakter olabilir."),
  eposta: z.string().trim().toLowerCase().email("Geçerli bir e-posta adresi giriniz."),
  konu: z.string().trim().max(140, "Konu en fazla 140 karakter olabilir.").optional(),
  emlak_id: z.string().uuid().optional().nullable(),
  icerik: z
    .string()
    .trim()
    .min(5, "Mesajınız en az 5 karakter olmalıdır.")
    .max(3000, "Mesajınız en fazla 3000 karakter olabilir."),
});

const MAKS_EK_BOYUT = 5 * 1024 * 1024; // 5 MB

export async function iletisimMesajiGonder(
  _oncekiDurum: EylemSonucu,
  form: FormData,
): Promise<EylemSonucu> {
  const profil = await oturumProfili();
  const hamEmlakId = metin(form, "emlak_id");

  const dogrula = iletisimSemasi.safeParse({
    ad_soyad: metin(form, "ad_soyad") ?? "",
    eposta: metin(form, "eposta") ?? "",
    konu: metin(form, "konu") ?? undefined,
    emlak_id: hamEmlakId || null,
    icerik: metin(form, "icerik") ?? "",
  });

  if (!dogrula.success) return zodHatalari(dogrula.error);

  const { ad_soyad, eposta, konu, emlak_id, icerik } = dogrula.data;
  const admin = yoneticiIstemcisi();

  const { error } = await admin.from("posta_mesajlari").insert({
    profil_id: profil?.id ?? null,
    emlak_id: emlak_id ?? null,
    ad_soyad,
    eposta,
    konu: konu || null,
    icerik,
    okundu: false,
    yanitlandi: false,
  });

  if (error) return dbHatasi(error);

  // Eş zamanlı olarak emlakçıya SMTP üzerinden e-posta ilet (Reply-To gönderenin e-postası)
  const [ofis, { to }] = await Promise.all([isyeriGetir(), Promise.resolve(smtpAyarlari())]);
  const aliciEposta = to || ofis?.eposta;

  if (aliciEposta) {
    const mailKonu = konu
      ? `[Web İletişim] ${konu}`
      : `[Web İletişim] ${ad_soyad} yeni bir mesaj gönderdi`;

    const mailGovde = [
      `Gönderen: ${ad_soyad} <${eposta}>`,
      emlak_id ? `İlgili İlan ID: ${emlak_id}` : null,
      konu ? `Konu: ${konu}` : null,
      "",
      "Mesaj:",
      icerik,
      "",
      "---",
      "Bu mesaja doğrudan e-posta üzerinden yanıt verebilir veya Yönetim Paneli > Posta Kutusu ekranından cevaplayabilirsiniz.",
    ]
      .filter((s) => s !== null)
      .join("\n");

    const mailSonuc = await epostaGonder({
      alici: aliciEposta,
      replyTo: eposta,
      konu: mailKonu,
      metinIcerik: mailGovde,
    });
    if (!mailSonuc.gonderildi) {
      console.error("[SMTP] İletişim bildirimi gönderilemedi:", mailSonuc.hata);
    }
  }

  revalidatePath("/panel/posta-kutusu");
  revalidatePath("/panel", "layout");

  return {
    basarili: true,
    mesaj: "Mesajınız iletildi. En kısa sürede e-posta adresinize dönüş yapılacaktır.",
  };
}

export async function postaOkunduDegistir(form: FormData): Promise<void> {
  await gerektirEmlakci();
  const id = metin(form, "id");
  const okundu = metin(form, "okundu") === "true";
  if (!id) return;

  const admin = yoneticiIstemcisi();
  await admin
    .from("posta_mesajlari")
    .update({ okundu, updated_at: new Date().toISOString() })
    .eq("id", id);

  revalidatePath("/panel/posta-kutusu");
  revalidatePath("/panel", "layout");
}

export async function postaMesajiSil(form: FormData): Promise<void> {
  await gerektirEmlakci();
  const id = metin(form, "id");
  if (!id) return;

  const admin = yoneticiIstemcisi();
  await admin.from("posta_mesajlari").delete().eq("id", id);

  revalidatePath("/panel/posta-kutusu");
  revalidatePath("/panel", "layout");
}

export async function postaYanitGonder(
  _oncekiDurum: EylemSonucu,
  form: FormData,
): Promise<EylemSonucu> {
  const profil = await gerektirEmlakci();
  const mesajId = metin(form, "mesaj_id");
  const konu = metin(form, "konu")?.trim() || "Re: İletişim Mesajınız";
  const icerik = metin(form, "icerik")?.trim();
  const ekDosya = form.get("ek_dosya");

  if (!mesajId || !icerik) {
    return { basarili: false, mesaj: "Yanıt metni boş bırakılamaz." };
  }

  let ekler:
    | { filename: string; content: Buffer; contentType?: string }[]
    | undefined;
  let ekDosyaAdi: string | null = null;

  if (ekDosya instanceof File && ekDosya.size > 0) {
    if (ekDosya.size > MAKS_EK_BOYUT) {
      return {
        basarili: false,
        mesaj: "Ek dosya boyutu en fazla 5 MB olabilir.",
      };
    }
    const buffer = Buffer.from(await ekDosya.arrayBuffer());
    ekDosyaAdi = ekDosya.name;
    ekler = [
      {
        filename: ekDosya.name,
        content: buffer,
        contentType: ekDosya.type || undefined,
      },
    ];
  }

  const admin = yoneticiIstemcisi();
  const { data: mesaj, error: bulmaHatasi } = await admin
    .from("posta_mesajlari")
    .select("id, eposta, ad_soyad")
    .eq("id", mesajId)
    .single();

  if (bulmaHatasi || !mesaj) {
    return { basarili: false, mesaj: "Yanıtlanacak mesaj bulunamadı." };
  }

  const gonderim = await epostaGonder({
    alici: mesaj.eposta,
    konu,
    metinIcerik: icerik,
    ekler,
  });

  if (!gonderim.gonderildi) {
    return {
      basarili: false,
      mesaj: `E-posta gönderilemedi: ${gonderim.hata ?? "SMTP hatası"}`,
    };
  }

  const { error: kayitHatasi } = await admin.from("posta_yanitlari").insert({
    mesaj_id: mesajId,
    danisman_id: profil.id,
    konu,
    icerik,
    ek_dosya_adi: ekDosyaAdi,
  });

  if (kayitHatasi) return dbHatasi(kayitHatasi);

  await admin
    .from("posta_mesajlari")
    .update({
      okundu: true,
      yanitlandi: true,
      updated_at: new Date().toISOString(),
    })
    .eq("id", mesajId);

  revalidatePath("/panel/posta-kutusu");
  revalidatePath("/panel", "layout");

  return {
    basarili: true,
    mesaj: "Yanıtınız e-posta ile gönderildi ve geçmişe kaydedildi.",
  };
}
