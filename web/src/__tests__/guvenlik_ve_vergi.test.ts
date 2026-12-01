import test from "node:test";
import assert from "node:assert/strict";
import { tcknGecerli, vknGecerli } from "../lib/kimlik.ts";
import {
  dosyaImzasiDogrula,
  hizSiniriKontrol,
  kisiAdiGecerli,
  parolaDegerlendir,
  telefonNormalize,
  trIbanGecerli,
} from "../lib/dogrulama.ts";
import {
  artanOranliVergiHesapla,
  besYilTamamlanmaTarihiHesapla,
  degerArtisKazanciHesapla,
} from "../lib/vergi/degerArtis.ts";
import { VERGI_TARIFELERI } from "../lib/vergi/vergiTarifeleri.ts";

// ---------------------------------------------------------------------------
// 1. VERİ DOĞRULAMA TESTLERİ (TCKN, VKN, IBAN, TELEFON, PAROLA, MAGIC BYTES)
// ---------------------------------------------------------------------------
test("TCKN doğrulaması: sentetik geçerli numaralar (negatif mod kenar durumu dahil)", () => {
  // Sentetik test verileri (gerçek kişi değildir)
  assert.equal(tcknGecerli("10000000146"), true);
  assert.equal(tcknGecerli("12345678950"), true);
  // Negatif mod kenar durumu: tek=1+0+0+0+0=1, cift=9+9+9+9=36 => 7-36=-29 => (-29%10+10)%10 = 1, toplam=38 => 8
  assert.equal(tcknGecerli("19090909018"), true);
  // Hatalı durumlar
  assert.equal(tcknGecerli("01234567890"), false); // 0 ile başlayamaz
  assert.equal(tcknGecerli("12345678901"), false); // Hatalı kontrol hanesi
  assert.equal(tcknGecerli("1234567890"), false);  // Eksik hane
  assert.equal(tcknGecerli("1000000014a"), false); // Harf içeremez
});

test("VKN doğrulaması (10 hane sağlama algoritması)", () => {
  assert.equal(vknGecerli("1234567890"), true);
  assert.equal(vknGecerli("1234567891"), false);
  assert.equal(vknGecerli("12345"), false);
});

test("Türkiye telefon normalizasyonu (+90, 0, boşluklar -> E.164 & DB biçimi)", () => {
  const a = telefonNormalize("+90 (532) 123-45 67");
  assert.equal(a.gecerli, true);
  assert.equal(a.dbBicim, "05321234567");
  assert.equal(a.e164, "+905321234567");
  assert.equal(a.tur, "cep");

  const b = telefonNormalize("0312 444 55 66");
  assert.equal(b.gecerli, true);
  assert.equal(b.tur, "sabit");

  assert.equal(telefonNormalize("12345").gecerli, false);
  assert.equal(telefonNormalize("09991234567").gecerli, false);
});

test("TR IBAN MOD-97 doğrulaması", () => {
  // Sentetik geçerli MOD-97 TR IBAN
  assert.equal(trIbanGecerli("TR33 0006 1005 1978 6457 8413 26"), true);
  assert.equal(trIbanGecerli("TR330006100519786457841327"), false);
  assert.equal(trIbanGecerli("DE89370400440532013000"), false);
});

test("Unicode Türkçe kişi adı ve parola güçlülük kontrolleri", () => {
  assert.equal(kisiAdiGecerli("Fatih Enes"), true);
  assert.equal(kisiAdiGecerli("Çağla-İrem Şahin"), true);
  assert.equal(kisiAdiGecerli("O'Connor"), true);
  assert.equal(kisiAdiGecerli("Ali123"), false);
  assert.equal(kisiAdiGecerli("A"), false);

  assert.equal(parolaDegerlendir("12345678").gecerli, false);
  assert.equal(parolaDegerlendir("kisa1").gecerli, false);
  assert.equal(parolaDegerlendir("Emlak2026!Guvenli").gecerli, true);
});

test("Dosya magic-byte imza doğrulaması (MIME sahteciliği engeli)", () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
  const sahteHtml = new TextEncoder().encode("<html><script>alert(1)</script></html>");

  assert.equal(dosyaImzasiDogrula(jpeg), "image/jpeg");
  assert.equal(dosyaImzasiDogrula(png), "image/png");
  assert.equal(dosyaImzasiDogrula(sahteHtml), null);
});

test("Hız sınırlayıcı (rate limiter) ardışık istekleri sınırlar", () => {
  const key = `test-limit-${Date.now()}`;
  assert.equal(hizSiniriKontrol(key, 2, 60_000).izinli, true);
  assert.equal(hizSiniriKontrol(key, 2, 60_000).izinli, true);
  const ucuncu = hizSiniriKontrol(key, 2, 60_000);
  assert.equal(ucuncu.izinli, false);
  assert.ok(ucuncu.kalanSaniye > 0);
});

// ---------------------------------------------------------------------------
// 2. DEĞER ARTIŞ KAZANCI VERGİSİ MOTORU TESTLERİ (GVK Mükerrer 80 & 81)
// ---------------------------------------------------------------------------
test("İvazsız iktisap (miras & bağış) 5 yıl dolmasa da vergiden muaftır", () => {
  const miras = degerArtisKazanciHesapla({
    iktisapTarihi: "2024-01-10",
    satisTarihi: "2025-10-15",
    iktisapSekli: "miras",
    iktisapBedeli: 1_000_000,
    satisBedeli: 6_000_000,
  });
  assert.equal(miras.durum, "ivazsiz_muaf");
  assert.equal(miras.tahminiGelirVergisi, 0);

  const bagis = degerArtisKazanciHesapla({
    iktisapTarihi: "2024-06-01",
    satisTarihi: "2025-11-01",
    iktisapSekli: "bagis",
    iktisapBedeli: 0,
    satisBedeli: 4_500_000,
  });
  assert.equal(bagis.durum, "ivazsiz_muaf");
  assert.equal(bagis.tahminiGelirVergisi, 0);
});

test("Tam 5 yıl sınır davranışı: 1 gün önce vergiye tabi, tam 5. yıl gününde muaf", () => {
  assert.equal(besYilTamamlanmaTarihiHesapla("2020-06-15"), "2025-06-15");

  const birGunOnce = degerArtisKazanciHesapla({
    iktisapTarihi: "2020-06-15",
    satisTarihi: "2025-06-14",
    iktisapSekli: "satin_alma",
    iktisapBedeli: 400_000,
    satisBedeli: 6_000_000,
  });
  assert.equal(birGunOnce.besYilDolduMu, false);
  assert.equal(birGunOnce.kalanGun, 1);
  assert.equal(birGunOnce.durum, "vergi_cikar");

  const tamBesYil = degerArtisKazanciHesapla({
    iktisapTarihi: "2020-06-15",
    satisTarihi: "2025-06-15",
    iktisapSekli: "satin_alma",
    iktisapBedeli: 400_000,
    satisBedeli: 6_000_000,
  });
  assert.equal(tamBesYil.besYilDolduMu, true);
  assert.equal(tamBesYil.durum, "bes_yil_muaf");
  assert.equal(tamBesYil.tahminiGelirVergisi, 0);
});

test("Yİ-ÜFE %10 eşik kuralı: artış <%10 ise endeksleme uygulanmaz, >=%10 ise uygulanır", () => {
  // 2025-08 -> 2025-11 (önceki aylar: 2025-07=4409.46 -> 2025-10=4708.19 => ~%6.77 < %10)
  const dusukEnflasyon = degerArtisKazanciHesapla({
    iktisapTarihi: "2025-08-10",
    satisTarihi: "2025-11-10",
    iktisapSekli: "satin_alma",
    iktisapBedeli: 3_000_000,
    satisBedeli: 3_500_000,
  });
  assert.equal(dusukEnflasyon.endekslemeUygulandi, false);
  assert.equal(dusukEnflasyon.endekslenmisMaliyet, 3_000_000);

  // 2023-03 -> 2025-11 (önceki aylar: 2023-02=2138.04 -> 2025-10=4708.19 => ~%120 >= %10)
  const yuksekEnflasyon = degerArtisKazanciHesapla({
    iktisapTarihi: "2023-03-15",
    satisTarihi: "2025-11-15",
    iktisapSekli: "satin_alma",
    iktisapBedeli: 2_000_000,
    satisBedeli: 6_000_000,
  });
  assert.equal(yuksekEnflasyon.endekslemeUygulandi, true);
  assert.ok(yuksekEnflasyon.endekslenmisMaliyet > 4_400_000);
});

test("2025 (120.000 TL) ve 2026 (150.000 TL) istisna ve artan oranlı tarife doğruluğu", () => {
  // 2026 yılı ücret dışı tarife doğrulaması (332 Seri No.lu Tebliğ):
  // 190.000 * 0.15 = 28.500
  // 400.000 -> 28.500 + 210.000 * 0.20 = 70.500
  // 1.000.000 -> 70.500 + 600.000 * 0.27 = 232.500
  // 5.300.000 -> 232.500 + 4.300.000 * 0.35 = 1.737.500
  const d2026 = VERGI_TARIFELERI[2026].ucretDisiDilimler;
  assert.equal(artanOranliVergiHesapla(190_000, d2026).toplamVergi, 28_500);
  assert.equal(artanOranliVergiHesapla(400_000, d2026).toplamVergi, 70_500);
  assert.equal(artanOranliVergiHesapla(1_000_000, d2026).toplamVergi, 232_500);
  assert.equal(artanOranliVergiHesapla(5_300_000, d2026).toplamVergi, 1_737_500);

  // 2026 istisna altı senaryo (manuel endekslerle 140.000 TL kazanç < 150.000 TL istisna)
  const istisnaAlti = degerArtisKazanciHesapla({
    iktisapTarihi: "2024-05-01",
    satisTarihi: "2026-06-01",
    iktisapSekli: "satin_alma",
    iktisapBedeli: 2_000_000,
    satisBedeli: 2_140_000,
    manuelAlisEndeksi: 4000,
    manuelSatisEndeksi: 4200, // %5 artış (<%10, endeksleme yok -> safi 140.000)
  });
  assert.equal(istisnaAlti.durum, "istisna_alti");
  assert.equal(istisnaAlti.vergiMatrahi, 0);
  assert.equal(istisnaAlti.tahminiGelirVergisi, 0);
});

test("Eksik/gelecek Yİ-ÜFE verisi uydurulmaz ve zarar durumunda vergi sıfırdır", () => {
  const eksik = degerArtisKazanciHesapla({
    iktisapTarihi: "2024-03-01",
    satisTarihi: "2026-11-01",
    iktisapSekli: "satin_alma",
    iktisapBedeli: 2_000_000,
    satisBedeli: 5_000_000,
  });
  assert.equal(eksik.durum, "eksik_veri");

  const zarar = degerArtisKazanciHesapla({
    iktisapTarihi: "2023-03-15",
    satisTarihi: "2025-11-15",
    iktisapSekli: "satin_alma",
    iktisapBedeli: 3_000_000,
    satisBedeli: 4_000_000, // endekslenmiş maliyet > 6.6M -> reel zarar
  });
  assert.equal(zarar.durum, "zarar_veya_sifir");
  assert.equal(zarar.tahminiGelirVergisi, 0);
});
