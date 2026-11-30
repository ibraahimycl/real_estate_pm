/**
 * MERKEZİ VERİ DOĞRULAMA & NORMALİZASYON KÜTÜPHANESİ (OWASP Uyumlu)
 *
 * Hem istemci (anlık geri bildirim) hem sunucu (Server Action / API) tarafında
 * ortak kullanılır. TCKN/VKN sağlama algoritması lib/kimlik.ts içindedir.
 */

const YAYGIN_PAROLALAR = new Set([
  "12345678",
  "123456789",
  "1234567890",
  "password",
  "password1",
  "qwerty123",
  "asdfghjkl",
  "11111111",
  "00000000",
  "turkiye123",
  "istanbul1",
  "ankara123",
  "emlak1234",
]);

/**
 * Türkiye telefon numarasını kullanıcı dostu girişlerden (+90, 0, boşluk, tire)
 * arındırıp hem E.164 (+905XXXXXXXXX) hem DB biçimine (05XXXXXXXXX) dönüştürür.
 * NOT: Biçimsel geçerlilik numaranın o kişiye ait olduğunu kanıtlamaz.
 */
export function telefonNormalize(ham: string): {
  gecerli: boolean;
  dbBicim: string;
  e164: string;
  tur: "cep" | "sabit" | "gecersiz";
} {
  let rakamlar = ham.replace(/\D/g, "");
  if (rakamlar.startsWith("0090")) rakamlar = rakamlar.slice(4);
  else if (rakamlar.startsWith("90") && rakamlar.length === 12) rakamlar = rakamlar.slice(2);
  if (rakamlar.startsWith("0") && rakamlar.length === 11) rakamlar = rakamlar.slice(1);

  if (!/^[2-5][0-9]{9}$/.test(rakamlar)) {
    return { gecerli: false, dbBicim: "", e164: "", tur: "gecersiz" };
  }

  const tur = rakamlar.startsWith("5") ? "cep" : "sabit";
  return {
    gecerli: true,
    dbBicim: `0${rakamlar}`,
    e164: `+90${rakamlar}`,
    tur,
  };
}

/**
 * Türkiye IBAN doğrulaması (TR + 24 rakam = 26 karakter + ISO 13616 MOD-97).
 */
export function trIbanGecerli(ham: string): boolean {
  const temiz = ham.replace(/\s+/g, "").toUpperCase();
  if (!/^TR[0-9]{24}$/.test(temiz)) return false;

  // İlk 4 karakteri sona al, harfleri sayıya çevir (T=29, R=27)
  const yeniden = temiz.slice(4) + "2927" + temiz.slice(2, 4);
  let kalan = 0;
  for (let i = 0; i < yeniden.length; i++) {
    kalan = (kalan * 10 + Number(yeniden[i])) % 97;
  }
  return kalan === 1;
}

/**
 * Türkçe ve uluslararası Unicode kişi adı doğrulaması.
 * Boşluk, tire ve kesme işaretine izin verir; rakam ve kontrol karakterlerini reddeder.
 */
export function kisiAdiGecerli(ad: string): boolean {
  const temiz = ad.trim();
  if (temiz.length < 2 || temiz.length > 60) return false;
  return /^[\p{L}\s'.-]+$/u.test(temiz);
}

/**
 * Parola güçlülük ve yaygın parola değerlendirmesi (OWASP ASVS rehberli).
 */
export function parolaDegerlendir(parola: string): {
  gecerli: boolean;
  skor: 0 | 1 | 2 | 3 | 4;
  etiket: "Çok Zayıf" | "Zayıf" | "Orta" | "Güçlü" | "Çok Güçlü";
  uyarilar: string[];
} {
  const uyarilar: string[] = [];
  if (parola.length < 8) uyarilar.push("En az 8 karakter olmalıdır.");
  if (parola.length > 128) uyarilar.push("En fazla 128 karakter olabilir.");
  if (YAYGIN_PAROLALAR.has(parola.toLowerCase())) {
    uyarilar.push("Yaygın kullanılan ve kolay tahmin edilen bir parola seçilemez.");
  }

  const buyuk = /[A-ZÇĞİÖŞÜ]/.test(parola);
  const kucuk = /[a-zçğıöşü]/.test(parola);
  const rakam = /[0-9]/.test(parola);
  const ozel = /[^A-Za-z0-9ÇĞİÖŞÜçğıöşü\s]/.test(parola);

  if (!rakam) uyarilar.push("En az bir rakam içermesi önerilir.");
  if (!buyuk || !kucuk) uyarilar.push("Büyük ve küçük harf birlikte kullanılmalıdır.");

  let skorNum = 0;
  if (parola.length >= 8) skorNum++;
  if (parola.length >= 12) skorNum++;
  if (buyuk && kucuk) skorNum++;
  if (rakam && ozel) skorNum++;
  else if (rakam || ozel) skorNum = Math.min(3, skorNum + 1);

  if (YAYGIN_PAROLALAR.has(parola.toLowerCase()) || parola.length < 8) {
    skorNum = Math.min(1, skorNum);
  }

  const skor = Math.max(0, Math.min(4, skorNum)) as 0 | 1 | 2 | 3 | 4;
  const etiketler = ["Çok Zayıf", "Zayıf", "Orta", "Güçlü", "Çok Güçlü"] as const;

  const gecerli =
    parola.length >= 8 &&
    parola.length <= 128 &&
    !YAYGIN_PAROLALAR.has(parola.toLowerCase()) &&
    rakam &&
    (buyuk || kucuk);

  return { gecerli, skor, etiket: etiketler[skor], uyarilar };
}

/**
 * Yüklenen dosyanın ilk baytlarından (magic bytes) gerçek türünü doğrular.
 * İstemcinin gönderdiği MIME başlığına tek başına güvenilmez.
 */
export function dosyaImzasiDogrula(
  baytlar: Uint8Array,
): "image/jpeg" | "image/png" | "image/webp" | "application/pdf" | null {
  if (baytlar.length < 12) return null;

  // JPEG: FF D8 FF
  if (baytlar[0] === 0xff && baytlar[1] === 0xd8 && baytlar[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    baytlar[0] === 0x89 &&
    baytlar[1] === 0x50 &&
    baytlar[2] === 0x4e &&
    baytlar[3] === 0x47
  ) {
    return "image/png";
  }
  // WebP: RIFF....WEBP
  if (
    baytlar[0] === 0x52 &&
    baytlar[1] === 0x49 &&
    baytlar[2] === 0x46 &&
    baytlar[3] === 0x46 &&
    baytlar[8] === 0x57 &&
    baytlar[9] === 0x45 &&
    baytlar[10] === 0x42 &&
    baytlar[11] === 0x50
  ) {
    return "image/webp";
  }
  // PDF: %PDF-
  if (
    baytlar[0] === 0x25 &&
    baytlar[1] === 0x50 &&
    baytlar[2] === 0x44 &&
    baytlar[3] === 0x46
  ) {
    return "application/pdf";
  }

  return null;
}

/** Bellek içi basit hız sınırlayıcı (şifre sıfırlama & hassas uçlar için). */
const HIZ_KUTULARI = new Map<string, { sayac: number; sifirlama: number }>();

export function hizSiniriKontrol(
  anahtar: string,
  maksIstek = 5,
  pencereMs = 15 * 60 * 1000,
): { izinli: boolean; kalanSaniye: number } {
  const simdi = Date.now();
  const mevcut = HIZ_KUTULARI.get(anahtar);

  if (!mevcut || simdi >= mevcut.sifirlama) {
    HIZ_KUTULARI.set(anahtar, { sayac: 1, sifirlama: simdi + pencereMs });
    return { izinli: true, kalanSaniye: 0 };
  }

  if (mevcut.sayac >= maksIstek) {
    return {
      izinli: false,
      kalanSaniye: Math.max(1, Math.ceil((mevcut.sifirlama - simdi) / 1000)),
    };
  }

  mevcut.sayac++;
  return { izinli: true, kalanSaniye: 0 };
}
