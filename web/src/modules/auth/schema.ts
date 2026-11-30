import { z } from "zod";
import {
  kisiAdiGecerli,
  parolaDegerlendir,
  telefonNormalize,
} from "@/lib/dogrulama";

/**
 * Giriş, kayıt ve şifre sıfırlama doğrulama şemaları (OWASP + KVKK 2026/347 uyumlu).
 * Aynı şemalar hem istemci hem sunucu (Server Action) tarafında doğrulanır.
 */

export const telefonSemasi = z
  .string()
  .transform((v) => v.trim())
  .refine((v) => telefonNormalize(v).gecerli, {
    message: "Geçerli bir Türkiye telefon numarası giriniz (örn. 0532 123 45 67 veya +90 532...).",
  })
  .transform((v) => telefonNormalize(v).dbBicim);

export const gucluParolaSemasi = z
  .string()
  .min(8, "Parola en az 8 karakter olmalıdır.")
  .max(128, "Parola en fazla 128 karakter olabilir.")
  .refine((p) => parolaDegerlendir(p).gecerli, {
    message:
      "Parola en az 8 karakter olmalı, harf + rakam içermeli ve yaygın/kolay tahmin edilen parolalardan olmamalıdır.",
  });

export const girisSemasi = z.object({
  eposta: z
    .string()
    .trim()
    .toLowerCase()
    .email("Geçerli bir e-posta adresi giriniz."),
  parola: z.string().min(1, "Parola alanı zorunludur."),
});

export const kayitSemasi = z
  .object({
    ad: z
      .string()
      .trim()
      .refine(kisiAdiGecerli, "Ad en az 2 karakter olmalı ve yalnızca harf içermelidir."),
    soyad: z
      .string()
      .trim()
      .refine(kisiAdiGecerli, "Soyad en az 2 karakter olmalı ve yalnızca harf içermelidir."),
    eposta: z
      .string()
      .trim()
      .toLowerCase()
      .email("Geçerli bir e-posta adresi giriniz."),
    cep_telefon: telefonSemasi,
    parola: gucluParolaSemasi,
    parolaTekrar: z.string(),
    // KVKK 2026/347: Aydınlatma bilgilendirme teyidi, sözleşme kabulü ve isteğe bağlı pazarlama ayrıdır
    kvkk_aydinlatma_okundu: z.literal(true, {
      message: "Devam etmek için KVKK Aydınlatma Metni'ni okuduğunuzu teyit ediniz.",
    }),
    uyelik_sozlesmesi_kabul: z.literal(true, {
      message: "Üyelik Sözleşmesi ve Kullanım Koşulları kabul edilmelidir.",
    }),
    ticari_ileti_izni: z.boolean().optional().default(false),
  })
  .refine((v) => v.parola === v.parolaTekrar, {
    path: ["parolaTekrar"],
    message: "Parolalar eşleşmiyor.",
  });

export const sifreSifirlamaIstegiSemasi = z.object({
  eposta: z
    .string()
    .trim()
    .toLowerCase()
    .email("Geçerli bir e-posta adresi giriniz."),
});

export const yeniParolaSemasi = z
  .object({
    parola: gucluParolaSemasi,
    parolaTekrar: z.string(),
  })
  .refine((v) => v.parola === v.parolaTekrar, {
    path: ["parolaTekrar"],
    message: "Parolalar eşleşmiyor.",
  });

export type GirisGirdisi = z.infer<typeof girisSemasi>;
export type KayitGirdisi = z.infer<typeof kayitSemasi>;
