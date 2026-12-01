# Mevzuat, Güvenlik ve Finansal Hesaplama Referans Dokümanı

> **Önemli Akademik Not:** Bu uygulama Gazi Üniversitesi YBS405 dönem projesi kapsamında geliştirilmiştir. Hukuki metinler taslak niteliğindedir; devlet (EİDS, NVI, TKGM), banka (Güvenli Ödeme) ve SMS entegrasyonları gerçek kurumsal API erişimi bulunmadığından kontrollü demo veya kullanıcı girdili analiz modunda çalışır. Ticari kullanımdan önce hukuk müşaviri ve mali müşavir incelemesi zorunludur.

---

## 1. Gelir Vergisi — Gayrimenkul Değer Artış Kazancı (GVK Mükerrer 80 & 81)

- **Kaynaklar:**
  - Gelir İdaresi Başkanlığı (GİB): https://www.gib.gov.tr/
  - GİB Hazır Beyan Değer Artış Kazancı Hesaplayıcısı: https://intvrg.gib.gov.tr/hazirbeyan/artisHesapla.html
  - 324 Seri No.lu (2024), 329 Seri No.lu (2025) ve 332 Seri No.lu (2026) Gelir Vergisi Genel Tebliğleri
- **Uygulanan Yasal Kurallar (`web/src/lib/vergi/degerArtis.ts` & `vergiTarifeleri.ts`):**
  1. **İvazsız İktisap Muafiyeti:** Miras veya bağış yoluyla edinilen taşınmazların satışı 5 yıl dolmasa da değer artış kazancı vergisine tabi değildir.
  2. **5 Yıllık Elde Tutma Kuralı:** İktisap tarihinden itibaren tam 5 takvim yılı geçtikten sonra yapılan satışlarda vergi doğmaz.
  3. **Yİ-ÜFE Endeksleme (GVK Mükerrer 81):** Alış ayından bir önceki ay ile satış ayından bir önceki ay arasındaki TÜİK Yİ-ÜFE artış oranı **%10 ve üzeri** ise maliyet bedeli endekslenir; %10 altındaysa endeksleme uygulanmaz. Yayımlanmamış/gelecek aylar için endeks uydurulmaz, açık manuel giriş istenir.
  4. **Yıllık İstisna Tutarları:** 2024: **87.000 TL** · 2025: **120.000 TL** · 2026: **150.000 TL**.
  5. **2026 Ücret Dışı Gelir Vergisi Tarifesi:** 190.000 TL (%15) · 400.000 TL (%20) · 1.000.000 TL (%27) · 5.300.000 TL (%35) · 5.300.000 TL üzeri (%40).

---

## 2. KVKK (6698 Sayılı Kanun) & KVK Kurulu 2026/347 İlke Kararı

- **Kaynaklar:**
  - Kişisel Verileri Koruma Kurumu: https://www.kvkk.gov.tr/
  - KVK Kurulu 18.02.2026 tarihli 2026/347 sayılı İlke Kararı (RG: 24.03.2026 / 33203)
- **Uygulama Mimarisi:**
  - **Aydınlatma ≠ Açık Rıza:** Kayıt ekranında (`/kayit`) Aydınlatma Metni bilgilendirme teyidi (*"okudum ve bilgi edindim"*), Üyelik Sözleşmesi kabulü ve **isteğe bağlı** (ön-seçili olmayan) Ticari Elektronik İleti İzni birbirinden ayrı 3 kontrol olarak uygulanmıştır.
  - **Veri Minimizasyonu:** TCKN sıradan ziyaretçilerden istenmez; yalnızca sözleşme gerektiren profil/sözleşme akışlarında toplanır ve arayüzlerde maskelenir (`kimlikMaskele`).
  - **Gizlilik Merkezi (`/hesabim/gizlilik`):** Versiyonlu onay geçmişi (`v1.0-2026`), tek tıkla pazarlama iznini geri çekme ve KVKK m.11 erişim/düzeltme/silme başvurusu (imzalı sözleşmeler için yasal saklama uyarısıyla).

---

## 3. Taşınmaz Ticareti Hakkında Yönetmelik, EİDS ve Güvenli Ödeme Sistemi

- **Kaynak:** T.C. Ticaret Bakanlığı — https://ticaret.gov.tr/
- **Hizmet Bedeli Tavanları (Yön. m.20):**
  - Alım-satım aracılığı: **KDV hariç satış bedelinin en fazla %4'ü** (+ %20 KDV).
  - Kiralama aracılığı: **KDV hariç en fazla 1 aylık kira bedeli**.
- **Tapu Harcı (Harçlar Kanunu):** Alıcı %2 (binde 20) + Satıcı %2 (binde 20).
- **EİDS (Elektronik İlan Doğrulama Sistemi):** `/panel/uyumluluk` ve `/ilan/[id]` üzerinde **açıkça "Demo"** etiketiyle yetkilendirme durumu, 90 günlük geçerlilik takibi ve yenileme uyarıları modellenmiştir.
- **Güvenli Ödeme Sistemi (1 Aralık 2026):** `/panel/uyumluluk` altında gerçek banka/para transferi olmadan 5 aşamalı emanet/tapu tescil durum makinesi demosu yer alır.
- **Kira Artışı (TBK m.344):** `/panel/sozlesmeler` altında 12 aylık TÜFE ortalama tavanı hesaplayıcısı ve hazır bildirim metni bulunur.

---

## 4. Güvenlik & Veri Doğrulama (OWASP)

- **Kaynak:** OWASP Cheat Sheet Series — https://cheatsheetseries.owasp.org/
- **Uygulanan Kontroller:**
  - **Kimlik Doğrulama & Kurtarma:** `/sifremi-unuttum` (hesap sayma / account enumeration korumalı genel yanıt + hız sınırlama + sabit `redirectTo` ile open redirect koruması), `/sifre-sifirla`, `/hesabim/guvenlik` (parola değişikliğinde diğer oturumları kapatma, TOTP 2FA kurulumu).
  - **Merkezi Doğrulama (`web/src/lib/kimlik.ts` & `dogrulama.ts`):** TCKN (negatif-mod düzeltmeli), VKN, TR IBAN MOD-97, Türkiye telefon E.164 normalizasyonu, yaygın parola engelli parola gücü, Unicode Türkçe kişi adı, ikili dosya imzası (magic bytes) kontrolü.
  - **RLS & Yetki İzolasyonu:** `db/02_rls.sql` + `db/migrations/002_kvkk_ve_uyumluluk.sql`.

---

## 5. Özellik Durum Matrisi

| Özellik | Durum | Not |
|---|---|---|
| Değer Artış Kazancı Motoru (GVK 80–81) | **Çalışır (Unit Testli)** | 2024–2026 GİB dilimleri; eksik/gelecek Yİ-ÜFE manuel girişli |
| Tapu Harcı, Komisyon, Amortisman, Kredi, TÜFE | **Çalışır** | Merkezi versiyonlu oranlar |
| KVKK 2026/347 Kayıt, Hukuki Sayfalar & Gizlilik Merkezi | **Çalışır (Taslak Metinler)** | Ticari kullanım öncesi avukat incelemesi gerekir |
| Şifre Sıfırlama, Oturum Kapatma & TOTP 2FA | **Çalışır (Supabase Auth)** | E-posta/MFA Supabase proje ayarlarına bağlıdır |
| Dosya Magic-Byte, TCKN/VKN/IBAN/Telefon Doğrulama | **Çalışır (Unit Testli)** | Biçimsel kontrol kimlik sahipliği yerine geçmez |
| EİDS & Güvenli Ödeme İş Akışı | **Kontrollü Demo** | Resmî bakanlık/banka API entegrasyonu yoktur |
| SMS OTP Telefon Doğrulama | **Geliştirme Modu** | Harici SMS sağlayıcı anahtarı bağlı değildir |
