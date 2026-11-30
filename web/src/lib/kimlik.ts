/**
 * KİMLİK NUMARASI DOĞRULAMA
 *
 * TCKN ve vergi kimlik numarası (VKN) yalnızca belirli uzunlukta rakam
 * dizileri değildir; her ikisinin de son hane(ler)i, önceki hanelerden
 * hesaplanan bir sağlama (checksum) değeridir. Yalnızca uzunluk kontrolü
 * yapmak "12345678901" gibi uydurma numaraların sisteme girmesine izin verir.
 *
 * Aynı kurallar veri tabanında da CHECK kısıtı olarak tanımlıdır
 * (bkz. db/migrations/001_kimlik_dogrulama.sql).
 */

/**
 * T.C. Kimlik Numarası doğrulaması.
 *
 * Kurallar:
 *   1. 11 hane, tamamı rakam, ilk hane 0 olamaz
 *   2. (1., 3., 5., 7., 9. hane toplamı × 7 − 2., 4., 6., 8. hane toplamı)
 *      mod 10 = 10. hane
 *   3. İlk 10 hanenin toplamının mod 10'u = 11. hane
 */
export function tcknGecerli(deger: string): boolean {
  if (!/^[1-9][0-9]{10}$/.test(deger)) return false;

  const h = [...deger].map(Number);
  const tekler = h[0] + h[2] + h[4] + h[6] + h[8];
  const ciftler = h[1] + h[3] + h[5] + h[7];

  // JS'de negatif sayının % 10 sonucu negatif dönebildiği için +10 ile normalize edilir
  const onuncuHane = (((tekler * 7 - ciftler) % 10) + 10) % 10;
  if (onuncuHane !== h[9]) return false;

  const ilkOn = h.slice(0, 10).reduce((t, n) => t + n, 0);
  return ilkOn % 10 === h[10];
}

/**
 * Vergi Kimlik Numarası doğrulaması (10 hane).
 *
 * Her hane için soldan sağa: geçici = (hane + (9 − sıra)) mod 10.
 * Geçici 0 değilse (geçici × 2^(9 − sıra)) mod 9 alınır; sonuç 0 çıkarsa
 * 9 kabul edilir. Toplamın 10'a tümleyeni son haneyi verir.
 */
export function vknGecerli(deger: string): boolean {
  if (!/^[0-9]{10}$/.test(deger)) return false;

  const h = [...deger].map(Number);
  let toplam = 0;

  for (let i = 0; i < 9; i++) {
    const gecici = (h[i] + (9 - i)) % 10;
    if (gecici === 0) continue;
    const basamak = (gecici * 2 ** (9 - i)) % 9;
    toplam += basamak === 0 ? 9 : basamak;
  }

  return (10 - (toplam % 10)) % 10 === h[9];
}

/** Girilen değerin TCKN mi VKN mi olduğunu uzunluğa göre doğrular. */
export function kimlikNoGecerli(deger: string): boolean {
  if (deger.length === 10) return vknGecerli(deger);
  if (deger.length === 11) return tcknGecerli(deger);
  return false;
}
