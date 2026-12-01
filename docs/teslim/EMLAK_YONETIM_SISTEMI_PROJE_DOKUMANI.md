# GAZİ ÜNİVERSİTESİ — YÖNETİM BİLİŞİM SİSTEMLERİ

## YBS405 PROJE YÖNETİMİ DERSİ DÖNEM PROJESİ

# Emlak Yönetim Platformu

## Gereksinim ve Analiz Dokümanı

| Doküman bilgisi | Değer |
|---|---|
| Doküman adı | Emlak Yönetim Platformu — Gereksinim ve Analiz Dokümanı |
| Sürüm / durum | 0.1 / doğrulama bekliyor |
| Hazırlayan ekip ve görevleri | [DOLDURULACAK: Ekip üyesi bilgileri] |
| Proje tarihleri | [DOĞRULANACAK: Proje başlangıç ve bitiş tarihleri] |

Bu dokümanda **kodda mevcut** ifadesi statik kaynak incelemesini gösterir. Hiçbir test sonucu bu incelemede çalıştırılarak doğrulanmamıştır. İş ihtiyaçları ile kodda mevcut davranış farklı olduğunda fark açıkça belirtilir.

## İçindekiler

1. Sürüm ve Değişiklik Yönetimi
2. Sözlük ve Kısaltmalar
3. Proje Rolleri ve Yetki Matrisi
4. Amaç, Kapsam, Mevcut Durum ve Hedefler
5. Varsayımlar ve Kısıtlar
6. Hiyerarşik İş Kırılımı
7. Sistem Geneli Fonksiyonel Olmayan Gereksinimler
8. Modül Bazlı Detaylı Analiz
9. Uçtan Uca İş Akış Şemaları
10. Veri Tabanı Yapısı, Servis ve Entegrasyon Bilgileri
11. Test Kullanıcıları, Test Verileri ve Test Yaklaşımı
12. Gelecek Geliştirmeler ve Öneriler

## 1. Sürüm ve Değişiklik Yönetimi

| Sürüm | Tarih | Yapan kişi | Etkilenen ID'ler | Değişiklik açıklaması |
|---|---|---|---|---|
| 0.1 | [DOĞRULANACAK] | [DOLDURULACAK: Ekip üyesi bilgileri] | Tümü | Kaynak koduna dayalı doküman oluşturuldu; test sonuçları bekleniyor. |
| 0.2 | 28.11.2026 | Dokümantasyon çalışması | 2, 3, 4, 6, 11 | Otomatik doğrulama ve sentetik senaryo eklendi; kapsam geliştirmesi sürüyor. |

Git geçmişinde `a01968b` (27.11.2026) uygulama kaydı, `6299713` ortam örneği, `9777e50` dağıtım tetiklemesi ve `be3d6c2` hesap tanımı olarak açıklanmıştır. Commit açıklamaları tek başına dağıtım veya test başarısının kanıtı değildir.

## 2. Sözlük ve Kısaltmalar

| Terim | Açıklama |
|---|---|
| BR | İş kuralı; veri veya işlem üzerinde geçerli koşul. |
| FR | Sistemin yapması beklenen işlevsel davranış. |
| MVP | Temel müşteri–emlak–arama senaryosunu kapsayan asgari ürün. |
| NFR | Sistem davranışının güvenlik, kullanılabilirlik veya bütünlük gibi niteliği. |
| RLS | Veritabanı satırlarına erişimi politika ile sınırlayan mekanizma. |
| TC / UC | Test senaryosu / kullanım senaryosu. |
| US / Epic / Story / Task | Kullanıcı ihtiyacı ve işin büyükten küçüğe kırılımı. |
| WBS / RACI | İş kırılımı / sorumlu, hesap veren, danışılan ve bilgilendirilen matrisi. |
| CRUD / CRM | Oluşturma, okuma, güncelleme, silme / müşteri ilişkileri yönetimi. |
| ERD / PK / FK / UUID | İlişki diyagramı / birincil anahtar / yabancı anahtar / benzersiz kimlik. |
| API / SSR / UAT | Uygulama arayüzü / sunucuda oluşturma / kullanıcı kabul testi. |
| RBAC / KPI / KVKK | Rol temelli erişim / performans göstergesi / kişisel verilerin korunması mevzuatı. |
| PostgreSQL / Supabase | İlişkisel veritabanı / uygulamanın veri, kimlik ve depolama hizmetleri. |
| Portföy / mülk sahibi / kiracı | Yönetilen emlaklar / emlağın sahibi / kiralama talebindeki müşteri. |
| Talep / eşleştirme | Müşteri kriterleri / ilan ile kriterlerin karşılaştırılması. |
| Aidat / depozito / brüt alan / net alan | Ortak gider / güvence / toplam alan / kullanım alanı. |

## 3. Proje Rolleri ve Yetki Matrisi

### 3.1. Proje Ekibi Görev Dağılımı

| Ekip üyesi | Proje rolü | Sorumlu olduğu modül / çıktı |
|---|---|---|
| [DOLDURULACAK: Ekip üyesi bilgileri] | [DOLDURULACAK] | [DOLDURULACAK] |
| [DOLDURULACAK: Ekip üyesi bilgileri] | [DOLDURULACAK] | [DOLDURULACAK] |
| [DOLDURULACAK: Ekip üyesi bilgileri] | [DOLDURULACAK] | [DOLDURULACAK] |
| [DOLDURULACAK: Ekip üyesi bilgileri] | [DOLDURULACAK] | [DOLDURULACAK] |

Paydaşlar: ders yürütücüsü ve değerlendiriciler teslimi inceler; emlak danışmanı kayıt ve arama yapar; mülk sahibi ve alıcı/kiracı verileri ve işlemleri etkiler; geliştirme ekibi sistemi ve belgeleri üretir.

Önerilen roller: proje yönetimi ve iş analizi (P), backend ve veri tabanı (B), frontend ve kullanıcı deneyimi (F), test ve dokümantasyon (T). Aşağıdaki dağılım gerçekleşmiş atama değildir; isimler ve nihai sorumluluklar ekipçe belirlenir.

| İş paketi | P | B | F | T |
|---|---|---|---|---|
| Kapsam ve gereksinimler | A/R | C | C | C |
| Veri modeli ve servisler | A | R | C | C |
| Formlar ve arama | A | C | R | C |
| Test ve kanıt | A | C | C | R |
| Nihai belge | A | C | C | R |

R: yapan; A: hesap veren; C: danışılan; I: bilgilendirilen. Dört rolün her işe katılımı ekip kararına bağlıdır.

### 3.2. Sistem İçi Kullanıcı Rolleri ve Yetki Matrisi

| İşlem | Yönetici / emlakçı | Müşteri | Ziyaretçi |
|---|---|---|---|
| Ofis | Okuma ve yetkili yazma | RLS düzeyinde okuma; grant ile birlikte değerlendirilir | Grant kontrolüne bağlı |
| Profil | Yetkili kayıtları okur ve yönetir | Kendi profilini okur/günceller | Doğrudan profil okuma izni yok |
| Emlak | Yönetim | Sahibi olduğu ilanı okur | Kamu ilan görünümünü okur |
| Arama | Panel ve çıktı | Kamu ilan araması | Kamu ilan araması |

Kaynak: `db/02_rls.sql:70`, `db/04_grants.sql:16`, `web/src/lib/auth.ts:27`. Tablo tasarlanan politikalardır; uygulanan ortamda yetki testi beklenir.

## 4. Amaç, Kapsam, Mevcut Durum ve Hedefler

### 4.1. Dokümanın Amacı

Bu belge emlak işletmesinin müşteri ve portföy kayıtları ile filtreli arama ve ilan çıktısı için gereksinimleri, veri yapısını ve doğrulama ölçütlerini tanımlar.

### 4.2. Mevcut Durum ve Projenin Gerekçesi

Müşteri, mülk ve talep bilgilerinin ayrı ortamlarda izlenmesi arama ve ilişkilendirmeyi zorlaştırabilir. Proje, bu bilgileri ilişkisel bir sistemde kaydetmeyi ve danışmanın uygun kiralık veya satılık portföyü sorgulamasını amaçlar. Bu problem ifadesi saha ölçümü değildir.

| Olası mevcut durum (AS-IS) | Hedef süreç (TO-BE) |
|---|---|
| Müşteri ve portföy bilgileri farklı kayıtlarda tutulur. | Profil ve emlak ilişkisi yabancı anahtarla tutulur. |
| Aynı müşteri tekrar girilebilir. | E-posta ve girilmiş TCKN için benzersizlik kısıtı kullanılır. |
| Uygun ilanlar elle karşılaştırılır. | İşlem, fiyat, konum, oda ve nitelikler ile sorgulanır. |
| İlan çıktısı elle hazırlanır. | Seçili ilanın yazdırılabilir görünümü sunulur. |
| Karşılanmayan aramalar unutulabilir. | Sıfır sonuçlu arama kayıtları gruplandırılır; tekil müşteri sayısı değildir. |
| Randevu saatleri görüşmeyle netleştirilir. | Gün bazlı talep ve iletişim bilgisi kaydedilir. |

Bu karşılaştırma proje problem analizidir; araştırmayla ölçülmüş mevcut süreç olarak sunulmaz.

### 4.3. Proje Kapsamı

| Kapsam içi çekirdek | Çekirdek dışı / ayrı özellikler |
|---|---|
| İş yeri, müşteri, emlak kayıtları; kriterle arama ve seçili ilanın yazıcı çıktısı | AI görüşmesi, talep eşleştirme, randevu, sözleşme, favori ve KPI ekranları kodda ayrı modüllerdir; çekirdek kabulün ön koşulu sayılmaz. Canlı kamu servisleri ve ödeme kapsam dışıdır. |

### 4.4. Sistem Hedefleri

Ofis kaydından başlayarak mülk sahibi, bu kişiye bağlı kiralık emlak ve ikinci müşteri kaydedilir; kriterlerle emlak bulunur ve seçili kaydın çıktısı alınır. Kabul, bu zincirin güvenli test ortamında gerçek veri kalıcılığıyla gösterilmesine bağlıdır. Nicel süre hedefleri ölçüm yapılıncaya kadar TBD'dir.

#### Mantıksal çerçeve

| Düzey | Müdahale mantığı | Gösterge | Doğrulama kaynağı | Varsayım |
|---|---|---|---|---|
| Genel hedef | Portföy bilgisini düzenli erişilebilir kılmak | Çekirdek senaryonun tamamlanması | Kabul kaydı | Kullanıcı ve ortam erişilebilir |
| Proje amacı | İlişkili kayıt ve sorgu sağlamak | Altı adımın başarılı sonucu | TC-01–TC-06 | Test veritabanı hazır |
| Çıktılar | Dört modül ve analiz | Dört modülün kanıtı | Ekran, kayıt ve çıktı | Yetkili hesap bulunur |
| Faaliyetler | Analiz, doğrulama, raporlama | Tamamlanan test ve belge sayısı | İzlenebilirlik tablosu | Ekip süresi yeterli |

## 5. Varsayımlar ve Kısıtlar (Genel)

| ID | Tür | Açıklama |
|---|---|---|
| VK-01 | Varsayım | Yetkili kullanıcı ve erişilebilir test ortamı sağlanır; doğrulama beklenir. |
| VK-02 | Varsayım | İnternet bağlantısı ve desteklenen tarayıcı mevcuttur. |
| VK-03 | Kısıt | Yaklaşık bir haftalık teslim süresi; kesin tarih TBD. |
| VK-04 | Kısıt | Gerçek müşteri verisi yerine sentetik test verisi kullanılır. |
| VK-05 | Tasarım kararı | İş yeri sorgusu ilk kaydı kullanır; çoklu ofis işletimi doğrulanmış değildir (`web/src/modules/isyeri/queries.ts:10`). |

## 6. Hiyerarşik İş Kırılımı (Epic – Story – Task)

| Epic | Story | Task | Sorumlu |
|---|---|---|---|
| EPIC-ISY İş yeri | US-ISY-01 Ofis bilgisi yönetimi | TSK-ISY-01 alanları ve kaydı doğrula | TBD |
| EPIC-MUS Müşteri | US-MUS-01 Müşteri kaydı | TSK-MUS-01 iki müşteri ve silme kuralını doğrula | TBD |
| EPIC-EML Emlak | US-EML-01 Sahibe bağlı mülk | TSK-EML-01 ilişki ve değerleri doğrula | TBD |
| EPIC-ARM Arama | US-ARM-01 Filtre ve çıktı | TSK-ARM-01 sonuç ve çıktıyı doğrula | TBD |

#### İş paketleri ve bağımlılıklar

![Şekil 6.1 — İş kırılımı](gorseller/12-wbs.png)

**Şekil 6.1.** İş paketlerinin hiyerarşik gruplandırılması. [PDF](gorseller/12-wbs.pdf).

![Şekil 6.2 — Artımlı yaşam döngüsü](gorseller/13-artimli-yasam.png)

**Şekil 6.2.** Beş artımın mantıksal sırası. [PDF](gorseller/13-artimli-yasam.pdf).

![Şekil 6.3 — İş paketi bağımlılıkları](gorseller/15-bagimliliklar.png)

**Şekil 6.3.** İş paketleri arasındaki öncüllük ilişkileri. [PDF](gorseller/15-bagimliliklar.pdf).

Süreler dört rolün paralel çalışmasına göre planlanan kişi-saat tahminleridir; gerçekleşme değildir.

| Paket | Epic / görev | Öncelik | Bağımlılık | Saat | Sorumlu rol | Teslimat / kabul |
|---|---|---|---|---:|---|---|
| WP-01 | Kapsam ve paydaşları belirle | P0 | — | 4 | İş analizi | Kapsam ve aktörler onaylanmış |
| WP-02 | Hikâye, FR, BR ve UC çıkar | P0 | WP-01 | 12 | İş analizi | Dört modül için izlenebilir kayıtlar |
| WP-03 | İlişki, yetki ve sistem tasarımı | P0 | WP-01 | 10 | Backend/DB | PK/FK ve rol matrisi incelenmiş |
| WP-04 | EPIC-ISY / ofis giriş ve doğrulama | P0 | WP-03 | 5 | Frontend/backend | Ofis kaydı senaryosu doğrulanmış |
| WP-05 | EPIC-MUS / müşteri CRUD | P0 | WP-03 | 8 | Frontend/backend | İki müşteri ve silme kısıtı doğrulanmış |
| WP-06 | EPIC-EML / bağlı portföy | P0 | WP-05 | 10 | Frontend/backend | Sahipli kiralık ilan doğrulanmış |
| WP-07 | EPIC-ARM / filtre ve çıktı | P0 | WP-06 | 8 | Frontend/backend | Uygun kayıt ve çıktı doğrulanmış |
| WP-08 | Ek operasyonlar envanteri | P1 | WP-03 | 4 | İş analizi | Özellikler çekirdekten ayrılmış |
| WP-09 | Uçtan uca entegrasyon | P0 | WP-04–07 | 6 | Backend | Golden path tekrarlanabilir |
| WP-10 | Negatif, yetki ve regresyon testleri | P0 | WP-09 | 10 | Test | Sonuç ve kanıt kaydedilmiş |
| WP-11 | Rapor ve teslim kontrolü | P0 | WP-02, WP-10 | 12 | Dokümantasyon | Şablon ve kanıtlar kontrol edilmiş |

Toplam tahmin 89 kişi-saat; bu sayı geçmişte harcanan zamanı göstermez. İş paketleri arasındaki sıralama mantıksal bağımlılıktır ve gerçek sprint geçmişi değildir.

| Artım | Hedef | Bağlı iş paketleri | Kabul |
|---|---|---|---|
| 1 | Altyapı, kimlik ve iş yeri | WP-03, WP-04 | Yetkili ofis kaydını okuyup düzenler. |
| 2 | Müşteri yönetimi | WP-05 | Müşteri kaydı ve kısıtlar doğrulanır. |
| 3 | Portföy | WP-06 | Emlak kayıtlı sahibe bağlanır. |
| 4 | Arama ve çıktı | WP-07, WP-08 | Kriterler ilgili ilanı bulur; çıktı açılır. |
| 5 | Entegrasyon ve kalite | WP-09–11 | Uçtan uca senaryo ve test kanıtı incelenir. |

### Takvim ve kaynak tahmini

![Şekil 6.4 — Yedi günlük tahmini Gantt](gorseller/14-gantt.png)

**Şekil 6.4.** İş paketlerinin göreli günlerde tahmini dağılımı. [PDF](gorseller/14-gantt.pdf).

Bu sıralama yedi günlük **tahmindir**, gerçekleşme kaydı değildir. Tarih, kişi ve emek TBD.

| Gün | Faaliyet | Bağımlılık |
|---|---|---|
| 1 | Kapsam ve kaynak teyidi | — |
| 2 | Modül ve veri analizi | 1 |
| 3 | Güvenli ortamda çekirdek senaryo testi | 2 |
| 4 | Eksiklerin giderilmesi ve tekrar test | 3 |
| 5 | Analiz, test ve çizimlerin birleştirilmesi | 2–4 |
| 6 | Belge ve kanıt kontrolü | 5 |
| 7 | Teslim ve ekip provası | 6 |

```mermaid
gantt
  title Tahmini yedi günlük çalışma
  dateFormat X
  axisFormat %s
  section Çalışma
  Kapsam ve kaynak :a, 1, 1
  Modül analizi :b, 2, 1
  Test ve düzeltme :c, 3, 2
  Belge birleştirme :d, 5, 1
  Kontrol ve prova :e, 6, 2
```

Kaynak ve bütçe: dört ekip üyesinin süreleri, birim maliyetleri ve varsa hizmet giderleri [DOLDURULACAK]; gerçekleşen harcama bilinmemektedir. Toplam tahmin = Σ(planlanan kişi-saat × saatlik maliyet) + planlanan hizmet giderleri. Ücretsiz hizmet varsayımı teyit edilmeden sıfır maliyet olarak kaydedilmez.

Tahmini maliyet senaryosu: iş gücü için yalnızca hesaplama örneği olarak 250 TL/kişi-saat kullanılmıştır; piyasa fiyatı veya gerçekleşmiş ödeme değildir. Paket saatleri bir kez sayılmıştır.

| Kaynak kalemi | Miktar | Birim | Varsayımsal birim maliyet | Toplam (TL) |
|---|---:|---|---:|---:|
| WP-01–03 yönetim, analiz ve tasarım | 26 | kişi-saat | 250 | 6.500 |
| WP-04–08 modüller ve eklerin analizi | 35 | kişi-saat | 250 | 8.750 |
| WP-09 entegrasyon | 6 | kişi-saat | 250 | 1.500 |
| WP-10 test | 10 | kişi-saat | 250 | 2.500 |
| WP-11 dokümantasyon | 12 | kişi-saat | 250 | 3.000 |
| İş gücü ekonomik maliyeti | 89 | kişi-saat | — | 22.250 |
| Hosting, DB, AI ve araç nakit gideri | TBD | — | TBD | TBD |

Öngörülmeyen iş gücü payı %10 senaryosu 2.225 TL, toplam ekonomik tahmin 24.475 TL'dir; nakit harcama ve hizmet kotası bilinmediği için toplam nakit bütçe hesaplanamaz.

| İş paketi | Gün 1 | Gün 2 | Gün 3 | Gün 4 | Gün 5 | Gün 6 | Gün 7 | Bağımlılık |
|---|---|---|---|---|---|---|---|---|
| WP-01 kapsam | ■ | | | | | | | — |
| WP-02 analiz | ■ | ■ | | | | | | WP-01 başlangıcı |
| WP-03 tasarım | ■ | ■ | | | | | | WP-01 başlangıcı |
| WP-04/05 ofis ve müşteri | | ■ | ■ | | | | | WP-03 |
| WP-06 portföy | | | ■ | ■ | | | | WP-05 |
| WP-07 arama ve çıktı | | | | ■ | ■ | | | WP-06 |
| WP-08 ek modül envanteri | | ■ | ■ | | | | | WP-03 |
| WP-09 entegrasyon | | | | | ■ | | | WP-04–07 |
| WP-10 test | | | | | ■ | ■ | | WP-09 |
| WP-11 belge ve teslim | | ■ | ■ | ■ | ■ | ■ | ■ | WP-02, son kontrol WP-10 |

Kilometre taşları: G2 tasarım temeli; G5 entegre MVP adayı; G6 test kanıtı; G7 teslim. Takvim öneridir ve işlerin fiilen tamamlandığını göstermez.

| Risk | Olasılık / etki (1–5) | Skor | Önleyici aksiyon | Gerçekleşirse | Sorumlu rol |
|---|---|---:|---|---|---|
| R-01 Test veritabanına erişim yok | 3 / 5 | 15 | İzole ortam ve hesapları önceden teyit et | Kabul testini BLOCKED kaydet | Backend |
| R-02 Arama hatası boş sonuç sanılır | 3 / 4 | 12 | Hata ve boş sonuç senaryolarını ayrı test et | Bulguyu açıkça kaydet, düzeltme planla | Test |
| R-03 Teslim belgesi şablonla uyuşmaz | 2 / 5 | 10 | Kaynak başlıklarıyla kontrol | Eksik alanları tamamla | Dokümantasyon |
| R-04 Gerçek kişisel veri kullanımı | 2 / 5 | 10 | Sentetik fikstür kullan | Veriyi ortamdan yetkili süreçle çıkar | Proje yönetimi |

## 7. Sistem Geneli Fonksiyonel Olmayan Gereksinimler

| Kod | Kategori | Gereksinim ve kabul ölçütü | Durum |
|---|---|---|---|
| NFR-GEN-01 | Yetki | Yetkisiz kullanıcı panel işlemlerine erişememelidir; rol testleriyle doğrulanır. | Kodda kontrol var; test bekliyor. |
| NFR-GEN-02 | Bütünlük | Emlak geçerli ofis ve sahip FK'leriyle kaydedilmelidir. | SQL kısıtı mevcut; test bekliyor. |
| NFR-GEN-03 | Kullanılabilirlik | Geçersiz form alanına hata mesajı gösterilmelidir. | Alan hata mekanizması mevcut; ekran testi bekliyor. |
| NFR-GEN-04 | Performans | Yanıt süresi hedefi ve ölçüm ortamı [DOĞRULANACAK]. | Ölçülmedi. |

## 8. Modül Bazlı Detaylı Analiz

![Şekil 8.1 — Sistem bağlamı](gorseller/01-sistem-baglam.png)

**Şekil 8.1.** Sistemin aktörleri ve harici hizmetleri. [PDF](gorseller/01-sistem-baglam.pdf).

![Şekil 8.2 — Sistem mimarisi](gorseller/02-sistem-mimarisi.png)

**Şekil 8.2.** Tarayıcı, uygulama katmanı ve servisler. [PDF](gorseller/02-sistem-mimarisi.pdf).

![Şekil 8.3 — Genel kullanım senaryoları](gorseller/03-use-case.png)

**Şekil 8.3.** Aktörlerin başlıca kullanım amaçları. [PDF](gorseller/03-use-case.pdf).

![Şekil 8.4 — Modül hiyerarşisi](gorseller/04-modul-hiyerarsisi.png)

**Şekil 8.4.** Çekirdek modüller ve ek işlevler. [PDF](gorseller/04-modul-hiyerarsisi.pdf).

### 8.1. İş Yeri Tanımı Modülü

![İş yeri kayıt formu tasarımı](gorseller/20-isyeri-formu.png)

**Şekil 8.5.** İş yeri formu — kaynak koddan türetilmiş mockup; gerçek ekran görüntüsü değildir.

#### 8.1.1. Varsayım, kısıt ve erişim

Yetkili kullanıcı `/panel/isyeri` ekranına ulaşır. İlk ofis kaydı okunur; birden çok ofis yönetimi bu akışla kanıtlanmamıştır.

#### 8.1.2–8.1.5. Hikâye, gereksinim ve iş kuralları

| ID | Tanım / ilişki | Gerçekleştirim |
|---|---|---|
| US-ISY-01 | Danışman olarak işletme bilgilerini kaydetmek ve güncellemek istiyorum. | — |
| FR-ISY-101 | İş yeri formu bilgileri almalı ve kaydetmelidir. | `web/src/modules/isyeri/actions.ts:19`; kodda mevcut. |
| FR-ISY-102 | Var olan ofis bilgileri güncellenebilmelidir. | Aynı action; kodda mevcut. |
| NFR-ISY-101 | Yazma işlemi yetkili rolle sınırlandırılmalıdır. | `db/02_rls.sql:72`; test bekliyor. |
| BR-ISY-101 | Zorunlu alanlar geçerli olmalıdır → FR-ISY-101/102. | Şema mevcut. |
| BR-ISY-102 | Telefon 10–11 rakam; e-posta geçerli biçimde olmalıdır → FR-ISY-101/102. | `web/src/modules/isyeri/schema.ts:7`. |

#### 8.1.6. Kullanım senaryosu UC-ISY-01

Aktör: yetkili kullanıcı. Tetikleyici: Kaydet. Ön koşul: panel erişimi. Başarılı akış: form açılır, alanlar doldurulur, doğrulama geçer ve kayıt eklenir/güncellenir. Alternatif: kullanıcı kayıt göndermeden ayrılır. İstisna: eksik veya biçimi hatalı alan reddedilir; veritabanı hatası gösterilir. Son koşul: başarılı işlemde kayıt saklanır. Kanıt: TC-01, TC-07.

#### 8.1.7. Ekran alanları

| Alan | Bileşen/tip | Kısıt | Zorunlu | Açıklama/hata |
|---|---|---|---|---|
| Unvan / yetkili | Metin | 2–150 / 2–100 | Evet | En az 2 karakter. |
| Adres / il / ilçe | Metin | Adres ≥10; il ve ilçe ≥2 | Evet | Eksik alan uyarılır. |
| Telefon / e-posta | Metin | 10–11 rakam / e-posta biçimi | Evet | Geçerli değer istenir. |
| Vergi dairesi / no, faks, web | Metin | No 10–11 rakam; web URL | Hayır | Hatalı biçim reddedilir. |

#### 8.1.8. Kullanıcı arayüzü

[EKLENECEK: Gerçek ekran görüntüsü] Form: unvan ve yetkili → adres ve iletişim → Kaydet. Kaynak: `web/src/app/panel/isyeri/IsyeriFormu.tsx`.

#### 8.1.9. Ayrıntılı hikâyeler ve gereksinimler

Amaç: ofisin kimlik ve iletişim bilgilerini oluşturmak, görüntülemek ve güncellemek. Birincil aktör emlakçı veya yöneticidir; ikincil bileşen Supabase'dir. Ön koşul yetkili oturumdur. Menüden İş Yeri açılır; formdaki mevcut ilk kayıt görüntülenir. Ofis seçimi veya çoklu ofis yönetimi sunulmaz (`web/src/modules/isyeri/queries.ts:10`).

| Story | Aktör ve ihtiyaç | İş değeri / öncelik | İlgili FR ve kabul |
|---|---|---|---|
| US-ISY-01 | Danışman olarak işletme bilgilerini kaydetmek istiyorum. | Portföyü ofise bağlamak / P0 | FR-ISY-101; geçerli bilgiler saklanır. |
| US-ISY-02 | Danışman olarak kayıtlı işletme bilgilerini görüntülemek istiyorum. | İşletme bilgisini kontrol etmek / P0 | FR-ISY-103; ilk kayıt formda gösterilir. |
| US-ISY-03 | Danışman olarak ofis bilgilerini güncellemek istiyorum. | İletişim bilgisini güncel tutmak / P0 | FR-ISY-102; kaydedilen değişiklik yeniden görüntülenir. |

| FR | Bağımsız davranış | İlgili BR / UC / test |
|---|---|---|
| FR-ISY-101 | Ofis kaydı yokken geçerli formu kaydet. | BR-ISY-101/102; UC-ISY-01; TC-01/07 |
| FR-ISY-102 | Mevcut ofis bilgilerini değiştir ve kaydet. | BR-ISY-101/102; UC-ISY-03; TC-01 |
| FR-ISY-103 | İlk ofis kaydını formda görüntüle. | UC-ISY-02; TC-01 |

| NFR | Ölçülebilir kabul | Doğrulama |
|---|---|---|
| NFR-ISY-101 | Yetkisiz hesap ofis yazma işlemini gerçekleştiremez. | Ayrı rol ile olumsuz yetki testi; sonuç bekliyor. |
| NFR-ISY-102 | Hatalı formda ilgili alanın hata bilgisi kullanıcıya iletilir. | TC-07; sonuç bekliyor. |

| BR | Kural / ihlal davranışı | FR |
|---|---|---|
| BR-ISY-101 | Unvan, yetkili, adres, il, ilçe, telefon ve e-posta zorunlu; doğrulama başarısızsa yazma yapılmaz. | FR-ISY-101/102 |
| BR-ISY-102 | Telefon ve faks 10–11 rakam, vergi no 10–11 rakam; e-posta ve URL biçimi denetlenir. | FR-ISY-101/102 |

#### 8.1.10. İşlem bazlı kullanım senaryoları

**UC-ISY-01 — Ofis oluşturma.** Aktör: yetkili; tetikleyici: İş Yerini Kaydet; ön koşul: ilk kayıt yok. Temel akış: 1. Kullanıcı formu açar. 2. Sistem boş alanları gösterir. 3. Kullanıcı ofis ve iletişim bilgilerini girer. 4. Kullanıcı kaydeder. 5. Sistem şemayı doğrular. 6. Sistem ofisi ekler ve başarı mesajı gösterir. Son koşul: ofis kaydı oluşur. Alternatif 3a: kullanıcı göndermeden ayrılır, kayıt yazılmaz. İstisna 5a: alan geçersizse hata dönülür; 6a: DB hatası kullanıcıya iletilir. Kabul: sentetik `Örnek Emlak` geçerli bilgilerle kaydedilip okunur. FR-ISY-101; BR-ISY-101/102; NFR-ISY-101/102; TC-01/07.

**UC-ISY-02 — Görüntüleme.** Ön koşul: yetkili oturum; tetikleyici: İş Yeri menüsü. 1. Kullanıcı sayfayı açar. 2. Sistem `created_at` sırasındaki ilk ofisi sorgular. 3. Sistem varsa bilgileri forma yerleştirir. Alternatif 2a: kayıt yoksa boş form gösterilir. İstisna: sorgu hatasının ayrı kullanıcı mesajı doğrulanmalıdır. Son koşul: veri değiştirilmez. Kabul: kaydedilen ofisin alanları gösterilir. FR-ISY-103; TC-01.

**UC-ISY-03 — Güncelleme.** Ön koşul: mevcut ofis; tetikleyici: Değişiklikleri Kaydet. 1. Sistem mevcut değerleri doldurur. 2. Kullanıcı bir alanı değiştirir. 3. Sistem alanları doğrular. 4. Sistem ID ile günceller ve başarı mesajı gösterir. Alternatif 2a: kullanıcı ayrılır. İstisna 3a: geçersiz alan hata verir; 4a: DB hatası döner. Son koşul: başarılıysa kayıt güncellenir. Kabul: yeni değer tekrar açıldığında görünür. FR-ISY-102; BR-ISY-101/102; TC-13, TC-17 ve TC-18.

#### 8.1.11. Alan bazında doğrulama

Varsayılan değer düzenlemede mevcut değer, yeni formda aksi belirtilmedikçe boştur. Hata metni belirtilmeyen maksimum sınırda Zod'un varsayılan mesajıdır; tüm alanlar `ofis` tablosuna karşılık gelir.

| Alan / teknik ad | Bileşen ve tip | Zorunlu | Kural / geçerli örnek | Hata veya sınır |
|---|---|---|---|---|
| Unvan `unvan` | Metin | Evet | 2–150; Örnek Emlak | “İşletme unvanı en az 2 karakter olmalıdır.” |
| Yetkili `yetkili_ad` | Metin | Evet | 2–100; Deniz Örnek | “Yetkili adı en az 2 karakter olmalıdır.” |
| Vergi dairesi `vergi_dairesi` | Metin | Hayır | En çok 100 | Sınır aşımı reddedilir. |
| Vergi no `vergi_no` | Metin | Hayır | 10–11 rakam; DB UNIQUE | “Vergi numarası 10 veya 11 haneli olmalıdır.” |
| Açık adres `adres` | Çok satırlı metin | Evet | En az 10 karakter | “Adres en az 10 karakter olmalıdır.” |
| İl `il` | Metin | Evet | En az 2; Ankara | “İl alanı zorunludur.” |
| İlçe `ilce` | Metin | Evet | En az 2; Çankaya | “İlçe alanı zorunludur.” |
| Telefon `telefon` | Metin | Evet | 10–11 rakam; 05000000001 | “Telefon 10 veya 11 haneli, yalnızca rakam olmalıdır.” |
| Faks `faks` | Metin | Hayır | 10–11 rakam | “Faks 10 veya 11 haneli, yalnızca rakam olmalıdır.” |
| E-posta `eposta` | E-posta | Evet | ofis@example.com | “Geçerli bir e-posta adresi giriniz.” |
| Web sitesi `web_sitesi` | URL | Hayır | Geçerli URL | “Geçerli bir adres giriniz (https:// ile).” |

Kaynaklar: `web/src/app/panel/isyeri/IsyeriFormu.tsx`, `web/src/modules/isyeri/schema.ts`, `actions.ts`, `queries.ts`, `db/01_schema.sql:39`. UI'daki gizli `id` düzenleme anahtarıdır; kullanıcı alanı değildir.

### 8.2. Müşteri Tanımı Modülü

![Müşteri listesi tasarımı](gorseller/21-musteri-listesi.png)

**Şekil 8.6.** Müşteri listesi — sentetik verili mockup.

![Müşteri kayıt formu tasarımı](gorseller/22-musteri-formu.png)

**Şekil 8.7.** Müşteri kayıt formu — mockup.

![Müşteri detay tasarımı](gorseller/23-musteri-detay.png)

**Şekil 8.8.** Müşteri detay ve düzenleme alanları — mockup.

#### 8.2.1. Varsayım, kısıt ve erişim

Danışman `/panel/musteriler/yeni` üzerinden ev sahibi ve kiracıyı ayrı kaydeder. Kodda bunlar ayrı müşteri tipi alanlarıyla değil profil ve ilişkileriyle temsil edilir.

#### 8.2.2–8.2.5. Hikâye, gereksinim ve iş kuralları

| ID | Tanım / ilişki | Durum |
|---|---|---|
| US-MUS-01 | Danışman olarak müşteriyi kaydetmek ve yönetmek istiyorum. | — |
| FR-MUS-101 | Müşteri oluşturulmalı ve listelenmelidir. | `web/src/modules/musteri/actions.ts:55`, `queries.ts:16`. |
| FR-MUS-102 | Kayıt güncellenebilmeli veya ilişkiler izin veriyorsa silinebilmelidir. | `actions.ts:77`, `:108`. |
| NFR-MUS-101 | Müşteri verileri yetkisiz erişime kapalı olmalıdır. | RLS tanımlı; test bekliyor. |
| BR-MUS-101 | Ad, soyad, cep ve geçerli e-posta gerekir → FR-MUS-101/102. | `schema.ts:9`. |
| BR-MUS-102 | TCKN verilirse 11 rakam, ilk rakam sıfır değil ve benzersiz olmalı → FR-MUS-101/102. | Boş olabilir; kimlik doğrulaması değildir. |
| BR-MUS-104 | İlanı olan sahip silinemez → FR-MUS-102. | `actions.ts:104`; FK RESTRICT. |

#### 8.2.6. Kullanım senaryosu UC-MUS-01

Aktör: danışman; tetikleyici: yeni müşteri. Ön koşul: yetkili oturum. Başarılı: ad, soyad, telefon ve e-posta girilir, kayıt doğrulanır ve detay açılır. Alternatif: kullanıcı kaydetmeden ayrılır. İstisna: zorunlu alan eksik veya TCKN/e-posta mükerrer ise kayıt reddedilir. Son koşul: başarılı kaydın profil kimliği oluşur. TC-02, TC-08 ve TC-28 ilişkilidir.

#### 8.2.7. Ekran alanları

| Alan | Tip | Kısıt | Zorunlu | Açıklama/hata |
|---|---|---|---|---|
| Ad / soyad | Metin | 2–50 karakter | Evet | Kısa değer reddedilir. |
| TCKN | Metin | 11 rakam, sıfırla başlamaz; benzersiz | Hayır | Hatalı veya mükerrer değer reddedilir. |
| E-posta / cep | Metin | E-posta biçimi ve benzersizliği / 10–11 rakam | Evet | İlgili alanda hata. |
| Ev telefonu, il, ilçe, adres, not | Metin | Telefon 10–11 rakam; adres ≤300, not ≤1000 | Hayır | `web/src/modules/musteri/schema.ts`. |

#### 8.2.8. Kullanıcı arayüzü

[EKLENECEK: Gerçek ekran görüntüsü] Liste → Yeni müşteri → form → detay. Kaynak: `web/src/app/panel/musteriler/MusteriFormu.tsx`.

#### 8.2.9. Ayrıntılı hikâyeler ve gereksinimler

Amaç, alıcı/kiracı ve satıcı/kiraya veren kişilerin ortak profil kaydını yönetmektir. Aktör yetkili danışman veya yöneticidir. Yetkili girişten sonra Müşteriler menüsü ile listeye, Yeni Müşteri ile forma, listedeki kayıtla detay/düzenleme ekranına ulaşılır. Kayıt için müşteri hesabı açılması gerekmez; müşteri türü ayrı bir form alanı değildir.

| Story | Aktör ve ihtiyaç / iş değeri | Öncelik | FR / kabul |
|---|---|---|---|
| US-MUS-01 | Danışman olarak müşteri oluşturmak istiyorum; böylece ilişki kurabilirim. | P0 | FR-MUS-101; geçerli profil saklanır. |
| US-MUS-02 | Danışman olarak müşterileri listeleyip bulmak istiyorum; böylece kayda ulaşabilirim. | P0 | FR-MUS-103; arama/liste görüntülenir. |
| US-MUS-03 | Danışman olarak müşteri detayını görmek ve güncellemek istiyorum; böylece bilgiler güncel kalır. | P0 | FR-MUS-104/105; seçili profil gösterilir ve değişiklik kaydedilir. |
| US-MUS-04 | Danışman olarak ilişkisiz müşteriyi silmek istiyorum; böylece gereksiz kayıtları yönetebilirim. | P1 | FR-MUS-106; kısıtlar korunur. |

| FR | Bağımsız işlem | İlgili BR / UC / test |
|---|---|---|
| FR-MUS-101 | Yeni müşteri profili kaydet. | BR-MUS-101/102/103; UC-MUS-01; TC-02/08 |
| FR-MUS-102 | Profili güncelle veya ilişkiler izin verdiğinde sil. | Önceki belgede kullanılan üst gereksinim; FR-MUS-105/106 ayrıntıları. |
| FR-MUS-103 | Müşterileri listele ve arama terimiyle filtrele. | UC-MUS-02; TC-20 (NOT RUN) |
| FR-MUS-104 | Seçili müşteri detayını görüntüle. | UC-MUS-03; TC-21 (NOT RUN) |
| FR-MUS-105 | Seçili müşteriyi düzenle ve kaydet. | BR-MUS-101/102/103; UC-MUS-04; TC-22 (NOT RUN) |
| FR-MUS-106 | İlişkiler izin veriyorsa müşteriyi sil. | BR-MUS-104; UC-MUS-05; TC-09 |

| NFR | Kabul ölçütü | Doğrulama |
|---|---|---|
| NFR-MUS-101 | Yetkisiz profil başka müşterilerin kayıtlarını okuyamaz. | Rol/RLS testi; sonuç bekliyor. |
| NFR-MUS-102 | TCKN veya e-posta benzersizliği ihlali kayıt işlemini durdurur. | TC-08 ve TC-28; sonuç bekliyor. |

| BR | Kural / ihlal | FR |
|---|---|---|
| BR-MUS-101 | Ad, soyad, e-posta ve cep telefonu gereklidir. | FR-MUS-101/105 |
| BR-MUS-102 | TCKN boş olabilir; girilirse 11 rakam, ilk rakam sıfır değil ve benzersizdir. E-posta da benzersizdir. | FR-MUS-101/105 |
| BR-MUS-103 | Cep telefonu 10–11 rakam olmalıdır. | FR-MUS-101/105 |
| BR-MUS-104 | Sahip olduğu emlak bulunan müşteri silinemez; başka FK kısıtları da silmeyi engelleyebilir. | FR-MUS-106 |

#### 8.2.10. İşlem bazlı kullanım senaryoları

**UC-MUS-01 — Oluşturma.** Aktör danışman; ön koşul yetkili giriş; tetikleyici Yeni Müşteri. 1. Kullanıcı formu açar. 2. Sistem boş formu gösterir. 3. Kullanıcı ad, soyad, e-posta ve cep telefonu girer. 4. Kullanıcı kaydeder. 5. Sistem şemayı doğrular. 6. Sistem profili `musteri` rolüyle ekler. 7. Sistem detay sayfasına yönlendirir. Alternatif 3a: Vazgeç ile listeye dönülür. İstisna 5a: eksik/hatalı alan hata verir; 6a: mükerrer TCKN/e-posta veya DB hatası gösterilir. Son koşul: başarılıysa profil vardır. Kabul: sentetik `sahip@example.com` kaydı oluşur. FR-MUS-101; BR-MUS-101/102/103; NFR-MUS-101/102; TC-02/08.

**UC-MUS-02 — Listeleme ve arama.** Ön koşul yetkili oturum. 1. Kullanıcı Müşteriler'i açar. 2. Sistem listeyi sorgular ve gösterir. 3. Kullanıcı arama terimi girer. 4. Sistem ilgili sonuçları sunar. Alternatif 3a: terim boşsa liste görüntülenir. İstisna: sorgu başarısızlığının kullanıcıya gösterimi test edilmelidir. Son koşul veri değişmez. Kabul: kayıtlı müşteri listede bulunur. FR-MUS-103; TC-20 (NOT RUN).

**UC-MUS-03 — Detay.** 1. Kullanıcı listeden kayıt seçer. 2. Sistem ID ile profili sorgular. 3. Sistem detay bilgilerini gösterir. İstisna 2a: kayıt bulunamazsa sayfa bulunamadı davranışı uygulanır. Son koşul veri değişmez. Kabul: seçilen kaydın doğru bilgileri görünür. FR-MUS-104; TC-21 (NOT RUN).

**UC-MUS-04 — Düzenleme.** Ön koşul mevcut profil. 1. Kullanıcı detayda değerleri değiştirir. 2. Kullanıcı kaydeder. 3. Sistem kimlik ve alanları doğrular. 4. Sistem profili günceller ve başarı mesajı gösterir. Alternatif 1a: Vazgeç. İstisna 3a: geçersiz değer; 4a: mükerrer veya DB hatası. Son koşul başarılı güncellemedir. Kabul: değiştirilmiş telefon yeniden açıldığında görünür. FR-MUS-105; BR-MUS-101–103; TC-22 (NOT RUN).

**UC-MUS-05 — Silme.** Ön koşul mevcut profil. 1. Kullanıcı silmeyi başlatır ve onaylar. 2. Sistem sahip olduğu ilan sayısını kontrol eder. 3. İlişki yoksa silmeyi dener. 4. Sistem listeye yönlendirir. Alternatif 1a: kullanıcı silme onayından vazgeçer. İstisna 2a: ilan varsa açıklama gösterilir; 3a: başka FK veya DB hatası reddedilir. Son koşul başarılıysa profil kaldırılır. Kabul: ilanlı sahip silinmez. FR-MUS-106; BR-MUS-104; TC-09.

#### 8.2.11. Alan bazında doğrulama

Yeni form varsayılanları boştur; düzenlemede mevcut değer gösterilir. Bütün alanlar `profiller` tablosundadır. Formun TCKN yardım metni sözleşme için zorunluluk ifade eder; müşteri Zod şeması bu alanı boş kabul eder.

| Alan / teknik ad | Bileşen ve tip | Zorunlu | Kural / örnek | Hata veya sınır |
|---|---|---|---|---|
| Ad `ad` | Metin | Evet | 2–50; Ada | “Ad en az 2 karakter olmalıdır.” |
| Soyad `soyad` | Metin | Evet | 2–50; Örnek | “Soyad en az 2 karakter olmalıdır.” |
| TCKN `tckn` | Sayısal girişli metin | Hayır | Boş veya 11 rakam, ilk rakam 0 değil, UNIQUE | “TCKN 11 haneli olmalı ve 0 ile başlayamaz.” |
| E-posta `eposta` | E-posta | Evet | sahip@example.com; UNIQUE | “Geçerli bir e-posta adresi giriniz.” |
| Cep `cep_telefon` | Sayısal girişli metin | Evet | 10–11 rakam; 05000000002 | “Cep telefonu 10 veya 11 haneli olmalıdır.” |
| Ev telefonu `ev_telefon` | Sayısal girişli metin | Hayır | Boş veya 10–11 rakam | “Ev telefonu 10 veya 11 haneli olmalıdır.” |
| İl `il` | Metin | Hayır | En çok 50; Ankara | Uzunluk aşımı reddedilir. |
| İlçe `ilce` | Metin | Hayır | En çok 50; Çankaya | Uzunluk aşımı reddedilir. |
| Adres `adres` | Çok satırlı metin | Hayır | En çok 300 | Uzunluk aşımı reddedilir. |
| Danışman notu `notlar` | Çok satırlı metin | Hayır | En çok 1000 | Uzunluk aşımı reddedilir. |

Kaynaklar: `web/src/app/panel/musteriler/MusteriFormu.tsx`, `web/src/modules/musteri/schema.ts`, `actions.ts`, `queries.ts`, `db/01_schema.sql:67`. Gizli `id` yalnızca güncelleme anahtarıdır.

### 8.3. Emlak Tanımı ve Girişi Modülü

![Emlak listesi tasarımı](gorseller/24-emlak-listesi.png)

**Şekil 8.9.** Portföy listesi — sentetik verili mockup.

![Emlak kayıt formu tasarımı](gorseller/25-emlak-formu.png)

**Şekil 8.10.** Emlak kayıt formu — mockup.

![Emlak detay tasarımı](gorseller/26-emlak-detay.png)

**Şekil 8.11.** Emlak detay ve düzenleme alanları — mockup.

#### 8.3.1. Varsayım, kısıt ve erişim

Yetkili danışman `/panel/emlaklar/yeni` ekranını açar; önceden kayıtlı sahip seçer. Emlak ve ofis/sahip ilişkileri zorunludur.

#### 8.3.2–8.3.5. Hikâye, gereksinim ve iş kuralları

| ID | Tanım / ilişki | Durum |
|---|---|---|
| US-EML-01 | Danışman olarak mülk sahibine bağlı kiralık emlak eklemek istiyorum. | — |
| FR-EML-101 | Emlak oluşturulmalı ve sahibine bağlanmalıdır. | `web/src/modules/emlak/actions.ts:59`. |
| FR-EML-102 | Emlak bilgileri güncellenebilmeli, izin verilen kayıtlar silinebilmelidir. | `actions.ts:100`, `:141`. |
| NFR-EML-101 | Sahip ve ofis FK bütünlüğü korunmalıdır. | `db/01_schema.sql:127`. |
| BR-EML-101 | Zorunlu alan ve geçerli sahip seçilir → FR-EML-101/102. | `schema.ts:15`. |
| BR-EML-102 | Fiyat ve alanlar sıfırdan büyüktür → FR-EML-101/102. | Kod ve SQL'de mevcut. |
| BR-EML-103 | Net alan brüt alanı geçemez → FR-EML-101/102. | `schema.ts:67`. |
| BR-EML-104 | Bulunduğu kat bina kat sayısını geçemez → FR-EML-101/102. | `schema.ts:71`. |
| BR-EML-105 | Oda sayısı kabul edilen biçimde olmalıdır → FR-EML-101/102. | `schema.ts:35`. |

#### 8.3.6. Kullanım senaryosu UC-EML-01

Aktör: danışman; tetikleyici: yeni emlak. Ön koşul: sahip ve ofis kaydı. Başarılı: sahip seçilir, kiralık türü ve mülk bilgileri girilir, doğrulanıp kaydedilir. Alternatif: kayıt gönderilmeden çıkılır. İstisna: sahip eksik, fiyat sıfır veya net alan brütten büyükse kayıt reddedilir. Son koşul: emlak sahibine ve ofise bağlıdır. TC-03, TC-10, TC-36 ve TC-38 ilişkilidir.

#### 8.3.7. Ekran alanları

| Alan | Tip | Kısıt | Zorunlu | Açıklama/hata |
|---|---|---|---|---|
| Sahip / başlık | Seçim / metin | UUID / 10–150 karakter | Evet | Sahip seçimi ve başlık gerekir. |
| İşlem, tür, durum | Seçim | Tanımlı enum değerleri | Evet | Kiralık/satılık dahil. |
| Fiyat, aidat, depozito | Sayı | Fiyat >0; diğerleri ≥0 | Fiyat/aidat evet | Depozito boş olabilir. |
| Brüt/net m², oda | Sayı / metin | Pozitif; net ≤ brüt; oda biçimi | Evet | Alan veya oda hatası. |
| Kat, bina katı/yaşı, ısınma | Sayı / seçim | Kat −3…100; bina katı 1…100; yaş 0…200 | Evet | Bulunduğu kat bina katını aşamaz. |
| İl / ilçe; mahalle / adres | Metin | İl ve ilçe ≥2; adres ≤300 | İlk ikisi evet | Konum bilgisi. |
| Nitelikler | Onay kutusu | Eşyalı, asansör, otopark, balkon, site, kredi | Boolean | `web/src/modules/emlak/schema.ts`. |

#### 8.3.8. Kullanıcı arayüzü

[EKLENECEK: Gerçek ekran görüntüsü] Sahip seçimi → mülk nitelikleri → fiyat/konum → kaydet. Kaynak: `web/src/app/panel/emlaklar/EmlakFormu.tsx`.

#### 8.3.9. Ayrıntılı hikâyeler ve gereksinimler

Amaç, kayıtlı müşteriye ve ofise bağlı portföy kaydı yönetmektir. Aktör emlakçı/yöneticidir. Panel → Emlaklar → Yeni Emlak ile forma; liste → detay ile düzenleme, silme ve fotoğraf yönetimine ulaşılır. Yeni kayıt için en az bir ofis ve seçilebilir müşteri gerekir.

| Story | Aktör, ihtiyaç ve iş değeri | Öncelik | İlgili FR / kabul |
|---|---|---|---|
| US-EML-01 | Danışman olarak sahibe bağlı emlak kaydetmek istiyorum; böylece portföy oluşturabilirim. | P0 | FR-EML-101; emlak ofis ve sahibe bağlanır. |
| US-EML-02 | Danışman olarak portföyü listeleyip detay görmek istiyorum; böylece kayıtları inceleyebilirim. | P0 | FR-EML-103/104. |
| US-EML-03 | Danışman olarak ilanı güncellemek veya izin varsa silmek istiyorum; böylece portföyü yönetebilirim. | P0 | FR-EML-105/106. |
| US-EML-04 | Danışman olarak fotoğraf yönetmek istiyorum; böylece ilana görsel ekleyebilirim. | P1 | FR-EML-107/108/109. |

| FR | Bağımsız işlem | BR / UC / test |
|---|---|---|
| FR-EML-101 | Geçerli emlak kaydı oluştur. | BR-EML-101–105; UC-EML-01; TC-03/10 |
| FR-EML-102 | Kayıtlı emlakları güncelle veya izin verilenleri sil. | Önceki üst gereksinim; FR-EML-105/106 ile ayrıntılandırılır. |
| FR-EML-103 | Portföy kayıtlarını listele. | UC-EML-02; TC-31 (NOT RUN) |
| FR-EML-104 | Seçili emlağın detayını görüntüle. | UC-EML-03; TC-32 (NOT RUN) |
| FR-EML-105 | Emlak alanlarını güncelle. | BR-EML-101–105; UC-EML-04; TC-33, TC-45 (NOT RUN) |
| FR-EML-106 | İlişki izin veriyorsa emlağı sil. | BR-EML-106; UC-EML-05; TC-34 (NOT RUN) |
| FR-EML-107 | İlan fotoğrafı yükle. | BR-EML-107; UC-EML-06; TC-40, TC-41 (NOT RUN) |
| FR-EML-108 | Fotoğraf kaydını sil. | UC-EML-07; TC-42 (NOT RUN) |
| FR-EML-109 | Fotoğrafı kapak olarak işaretle. | UC-EML-08; TC-43 (NOT RUN) |

| NFR | Kabul ölçütü | Doğrulama |
|---|---|---|
| NFR-EML-101 | Ofis ve sahip FK bütünlüğü korunur. | İlişkisiz kayıt denemesi; sonuç bekliyor. |
| NFR-EML-102 | Yalnız yetkili rol ilan yazma işlemi yapar. | Yetki testi; sonuç bekliyor. |
| NFR-EML-103 | Fotoğraf yükleme üst sınırı 5 MiB'dir. | Sınır testi; sonuç bekliyor. |

| BR | Kural / ihlal davranışı | FR |
|---|---|---|
| BR-EML-101 | Sahip ve zorunlu alanlar geçerli olmalıdır; ofis yoksa kayıt reddedilir. | FR-EML-101/105 |
| BR-EML-102 | Fiyat, brüt ve net m² > 0; aidat ve depozito negatif olamaz. | FR-EML-101/105 |
| BR-EML-103 | Net m² brüt m²'yi aşamaz. | FR-EML-101/105 |
| BR-EML-104 | Bulunulan kat bina kat sayısını aşamaz. | FR-EML-101/105 |
| BR-EML-105 | Oda bilgisi kabul edilen biçime dönüştürülmelidir. | FR-EML-101/105 |
| BR-EML-106 | Sözleşmeye bağlı ilan silinmez; diğer FK kısıtları da geçerlidir. | FR-EML-106 |
| BR-EML-107 | Boş dosya ve 5 MiB'den büyük dosya reddedilir. | FR-EML-107 |

#### 8.3.10. İşlem bazlı kullanım senaryoları

**UC-EML-01 — Oluşturma.** Aktör yetkili; ön koşul ofis ve sahip profili; tetikleyici Yeni Emlak. 1. Sistem formu ve müşteri seçeneklerini açar. 2. Kullanıcı sahip ve kiralık türünü seçer. 3. Kullanıcı fiyat, alan, oda, kat ve konumu girer. 4. Kullanıcı kaydeder. 5. Sistem şemayı ve ofisin varlığını kontrol eder. 6. Sistem ofis ve danışman ID'lerini ekleyerek kaydı oluşturur. 7. Sistem eşleştirme fonksiyonunu çağırır ve detay sayfasına yönlendirir. Alternatif 3a: Vazgeç ile ayrılma. İstisna 5a: hatalı alan veya eksik ofis; 6a: DB hatası; eşleştirme sonrasındaki yönlendirme ayrıca entegrasyon testi gerektirir. Son koşul başarılıysa bağlı emlak kaydı oluşur. Kabul: sentetik 25.000 TL, 3+1 kiralık ilan ilgili sahibe bağlanır. FR-EML-101; BR-EML-101–105; NFR-EML-101/102; TC-03/10.

**UC-EML-02 — Listeleme.** Ön koşul yetkili oturum. 1. Kullanıcı Emlaklar menüsünü açar. 2. Sistem portföy sorgusunu çalıştırır. 3. Sonuçları listeler. Alternatif: filtre veya sayfa değiştirilir. İstisna: sorgu hatası davranışı test edilmelidir. Son koşul veri değişmez. Kabul: kayıtlı ilan listede bulunur. FR-EML-103; TC-31 (NOT RUN).

**UC-EML-03 — Detay.** 1. Kullanıcı ilan seçer. 2. Sistem ID ile kaydı ve ilgili bilgileri getirir. 3. Detayı gösterir. İstisna: bulunmayan ID için bulunamadı sayfası. Son koşul veri değişmez. Kabul: seçili ilanın bilgileri görüntülenir. FR-EML-104; TC-32 (NOT RUN).

**UC-EML-04 — Güncelleme.** Ön koşul ilan mevcut. 1. Kullanıcı detay formunu düzenler. 2. Kaydet'i seçer. 3. Sistem şemayı doğrular ve günceller. 4. Pasiften aktif duruma geçişte eşleştirmeyi çağırır. 5. Başarı mesajı gösterir. Alternatif 1a: ayrılma. İstisna 3a: validasyon/DB hatası. Son koşul başarılıysa değerler güncellenir. Kabul: yeni fiyat yeniden açıldığında görünür. FR-EML-105; BR-EML-101–105; TC-33, TC-45 (NOT RUN).

**UC-EML-05 — Silme.** Ön koşul ilan mevcut. 1. Kullanıcı silmeyi başlatır. 2. Sistem ilişkili sözleşme sayısını kontrol eder. 3. İzin varsa silme işlemini dener. 4. Listeye yönlendirir. Alternatif 1a: kullanıcı vazgeçer. İstisna 2a: sözleşme varsa silme engellenir; 3a: diğer FK/DB hatası gösterilir. Kabul: bağlı sözleşmesi olan ilan silinmez. FR-EML-106; BR-EML-106; TC-34 (NOT RUN).

**UC-EML-06 — Fotoğraf yükleme.** Ön koşul ilan ve yetkili oturum; tetikleyici dosya yükleme. 1. Kullanıcı dosya seçer. 2. Sistem boş ve 5 MiB sınırını kontrol eder. 3. Storage'a yükler. 4. URL'yi fotoğraf tablosuna ekler; ilk görseli kapak seçer. Alternatif: seçimden vazgeçme. İstisna 2a: boş/büyük dosya; 3a veya 4a: servis hatası. Storage yüklemesi ile tablo yazımı tek işlem değildir. Kabul: geçerli görsel ilanla ilişkilidir. FR-EML-107; BR-EML-107; NFR-EML-103; TC-31 (NOT RUN).

**UC-EML-07 — Fotoğraf silme.** 1. Kullanıcı fotoğraf silme eylemini seçer. 2. Sistem yetki ve ID'leri kontrol eder. 3. Fotoğraf tablosu kaydını siler ve ekranı yeniler. Alternatif: vazgeçme. İstisna: eksik ID işlem yapılmadan döner; DB hatasının kullanıcıya gösterimi doğrulanmalıdır. Kod bu işlemde Storage nesnesini silmez. Kabul: tablo kaydı listeden kalkar. FR-EML-108; TC-42 (NOT RUN).

**UC-EML-08 — Kapak seçimi.** 1. Kullanıcı fotoğrafta kapak yap eylemini seçer. 2. Sistem ilan fotoğraflarının kapak işaretlerini kaldırır. 3. Seçileni kapak yapar ve ekranı yeniler. Alternatif: işlem seçilmez. İstisna: eksik ID sessiz döner; DB hataları ayrıca ele alınmaz. Kabul: seçilen fotoğraf kapak olarak görünür. FR-EML-109; TC-43 (NOT RUN).

#### 8.3.11. Alan bazında doğrulama

Tablodaki yeni kayıt varsayılanları formdan alınmıştır; düzenlemede mevcut değerler gösterilir. `oda_n` ve `salon_n` birleşerek `emlaklar.oda_sayisi` oluşturur. Bütün diğer veri alanları `emlaklar` tablosuna karşılık gelir.

| Alan / teknik ad | UI / tip | Zorunlu / varsayılan | Kural / örnek veya hata |
|---|---|---|---|
| Sahip `sahip_profil_id` | Seçim / UUID | Evet / boş veya ön seçili | “Emlak sahibi müşteri seçilmelidir.” |
| Başlık `baslik` | Metin | Evet / boş | 10–150; “Başlık en az 10 karakter olmalıdır.” |
| Açıklama `aciklama` | Çok satırlı metin | Hayır / boş | En çok 2000. |
| İşlem `islem_turu` | Seçim | Evet / kiralik | kiralik veya satilik. |
| Tür `emlak_turu` | Seçim | Evet / daire | Şemadaki dokuz enum değeri. |
| Durum `durum` | Seçim | Evet / aktif | aktif, rezerve, kiralandi, satildi, pasif. |
| Fiyat `fiyat` | Sayı | Evet / boş | >0; 25000; “Fiyat 0'dan büyük olmalıdır.” |
| Aidat `aidat` | Sayı | Hayır / 0 | ≥0; boş gönderim 0'a dönüşür. |
| Depozito `depozito` | Sayı | Hayır / boş | ≥0 veya null. |
| Brüt m² `m2_brut` | Tam sayı | Evet / boş | >0; SQL en çok 100000. |
| Net m² `m2_net` | Tam sayı | Evet / boş | >0 ve ≤ brüt; örnek 100. |
| Oda `oda_n` | Tam sayı | Evet / boş | UI 1–99; 3 örneği. |
| Salon `salon_n` | Tam sayı | Evet / boş | UI 0–99; 1 örneği; birleşim 3+1. |
| Bulunduğu kat `bulundugu_kat` | Tam sayı | Evet / 0 | −3…100 ve bina katını aşmaz. |
| Bina kat sayısı `bina_kat_sayisi` | Tam sayı | Evet / 1 | 1–100. |
| Bina yaşı `bina_yasi` | Tam sayı | Evet / 0 | 0–200. |
| Isıtma `isinma_turu` | Seçim | Evet / dogalgaz_kombi | Şemadaki ısıtma enum'u. |
| Banyo `banyo_sayisi` | Tam sayı | Hayır / boş | 0–10. |
| Asansör `asansor` | Onay kutusu | Hayır / false | Boolean. |
| Otopark `otopark` | Onay kutusu | Hayır / false | Boolean. |
| Balkon `balkon` | Onay kutusu | Hayır / false | Boolean. |
| Eşyalı `esyali` | Onay kutusu | Hayır / false | Boolean. |
| Site içinde `site_icinde` | Onay kutusu | Hayır / false | Boolean. |
| Krediye uygun `krediye_uygun` | Onay kutusu | Hayır / false | Boolean. |
| İl `il` | Metin | Evet / Ankara | En az 2 karakter. |
| İlçe `ilce` | Metin | Evet / boş | En az 2; Çankaya. |
| Mahalle `mahalle` | Metin | Hayır / boş | En çok 100 karakter. |
| Adres `adres` | Çok satırlı metin | Hayır / boş | En çok 300 karakter. |
| Fotoğraf `dosya` | Dosya | Yükleme için evet / boş | Boş değil, ≤5 MiB; Storage ve `emlak_fotograflari`. |

Kaynaklar: `web/src/app/panel/emlaklar/EmlakFormu.tsx`, `web/src/app/panel/emlaklar/[id]/FotografYonetimi.tsx`, `web/src/modules/emlak/schema.ts`, `actions.ts`, `queries.ts`, `db/01_schema.sql:124`.

### 8.4. Emlak Arama, Filtreleme ve Çıktı Modülü

![Arama filtreleri tasarımı](gorseller/27-arama-filtre.png)

**Şekil 8.12.** Arama filtreleri — mockup.

![Arama sonuçları tasarımı](gorseller/28-arama-sonuclari.png)

**Şekil 8.13.** Sentetik ilanla arama sonucu — mockup.

![Örnek portföy çıktısı](gorseller/29-portfoy-ornek.png)

**Şekil 8.14.** Sentetik portföy çıktısı — [A4 PDF](gorseller/29-portfoy-ornek.pdf). İlan numarası sentetik veri setinde atanmadığından boş bırakılmıştır.

#### 8.4.1. Varsayım, kısıt ve erişim

Danışman `/panel/arama` ekranında müşteri kriterlerini girer. Arama müşteri kaydını otomatik bağlamaz; kriterler ayrı girilir. Kamu görünümündeki aktif veya rezerve ilanlar sorgulanır.

#### 8.4.2–8.4.5. Hikâye, gereksinim ve iş kuralları

| ID | Tanım / ilişki | Durum |
|---|---|---|
| US-ARM-01 | Danışman olarak kriterlere uygun mülkü bulup çıktısını almak istiyorum. | — |
| FR-ARM-101 | İşlem, konum, fiyat, alan, oda ve niteliklere göre filtreleme yapılmalıdır. | `web/src/modules/arama/queries.ts:22`; test bekliyor. |
| FR-ARM-102 | Sonuçtaki seçili ilan yazdırılabilmelidir. | `web/src/app/panel/emlaklar/[id]/cikti/page.tsx`. |
| FR-ARM-103 | Sonuç yoksa kullanıcıya açıklama gösterilmelidir. | `web/src/app/panel/arama/page.tsx:65`. |
| NFR-ARM-101 | Kamu sorgusu sahip kimliği ve açık adresi içermemelidir. | `db/01_schema.sql:407`; güvenlik testi bekliyor. |
| BR-ARM-101 | Her girilen alt ve üst fiyat birlikte sorgulanır → FR-ARM-101. | `queries.ts:37`. |
| BR-ARM-102 | Minimum fiyat maksimumu aşmamalıdır → FR-ARM-101. | Gereksinim; arama okuyucusunda çapraz kontrol görünmüyor. Talep şemasındaki kontrol arama için kanıt değildir. |

#### 8.4.6. Kullanım senaryosu UC-ARM-01

Aktör: danışman; tetikleyici: Ara. Ön koşul: ikinci müşteri kaydedilmiş ve portföyde kiralık emlak bulunmuş olmalıdır. Başarılı: kiralık, oda ve bütçe seçilir; eşleşen ilan listelenir; Yazdır seçilir. Alternatif: kriterler değiştirilir. İstisna: sonuç yoksa açıklama gösterilir; veri erişim hatasının ayrı gösterimi mevcut sorguda garanti edilmez. Son koşul: seçili ilan çıktısı sunulur. TC-04–TC-06 ve TC-11 ilişkilidir.

#### 8.4.7. Ekran alanları

| Alan | Tip | Kısıt | Zorunlu | Açıklama |
|---|---|---|---|---|
| İşlem / tür / il / ilçe | Seçim veya metin | Tanımlı işlem ve tür | Hayır | Sonuç kümesini daraltır. |
| Min./maks. fiyat, min. m² | Sayı | Negatif olmayan değerler okunur | Hayır | Fiyat aralığı çapraz kontrolü doğrulanmadı. |
| Oda / bina yaşı | Seçim / sayı | Oda biçimi ve üst yaş | Hayır | Çoklu oda seçimi desteklenir. |
| Asansör, otopark, eşyalı, site, kredi | Onay | Boolean | Hayır | Seçili özellikler filtrelenir. |
| Sıralama / sayfa | Seçim / sayı | Fiyat, alan veya yeni; sayfa başına 9 | Hayır | `web/src/modules/arama/schema.ts`, `queries.ts:8`. |

#### 8.4.8. Kullanıcı arayüzü

[EKLENECEK: Gerçek ekran görüntüsü] Filtre paneli → sonuç tablosu → seçili satırda Yazdır. Çıktı, tarayıcı yazdırma/PDF kaydetme işlevini kullanır; sunucuda bağımsız PDF üretimi iddia edilmez.

#### 8.4.9. Ayrıntılı hikâyeler ve gereksinimler

Amaç, müşteri ihtiyaçlarını kriter olarak girerek görünür portföyü sorgulamak ve seçili kaydın çıktısını oluşturmaktır. Aktör yetkili danışman/yöneticidir; genel ilan araması ziyaretçilere de sunulur ancak bu kullanım senaryosu panel ekranını kapsar. Panel → Emlak Arama ile filtreye ulaşılır. İkinci müşteri kaydı senaryonun iş ön koşuludur; ekran müşteri seçimi veya arama–müşteri FK bağlantısı uygulamaz.

| Story | Aktör, ihtiyaç ve iş değeri | Öncelik | FR / kabul |
|---|---|---|---|
| US-ARM-01 | Danışman olarak kriterlere göre ilan aramak istiyorum; böylece uygun portföyü bulabilirim. | P0 | FR-ARM-101; eşleşen ilanlar gösterilir. |
| US-ARM-02 | Danışman olarak sonucu incelemek ve sıralamak istiyorum; böylece alternatifleri karşılaştırabilirim. | P0 | FR-ARM-104/105. |
| US-ARM-03 | Danışman olarak seçili ilanı yazdırmak istiyorum; böylece müşteriye portföy fişi verebilirim. | P0 | FR-ARM-102. |
| US-ARM-04 | Danışman olarak sonuç bulunmadığını görmek istiyorum; böylece kriterleri değiştirebilirim. | P0 | FR-ARM-103/106. |

| FR | Bağımsız işlem | BR / UC / test |
|---|---|---|
| FR-ARM-101 | Kriterleri okuyup eşleşen ilanları sorgula. | BR-ARM-101; UC-ARM-01; TC-04 |
| FR-ARM-102 | Seçili ilana ait yazdırılabilir görünümü aç. | UC-ARM-03; TC-05 |
| FR-ARM-103 | Boş sonuç için açıklama göster. | UC-ARM-01; TC-06 |
| FR-ARM-104 | Sonuçları seçili sıraya göre göster. | UC-ARM-02; TC-47 (NOT RUN) |
| FR-ARM-105 | Sayfalama ile sonraki veya önceki sonuç sayfasını aç. | UC-ARM-02; TC-48 (NOT RUN) |
| FR-ARM-106 | Filtreleri sıfırla. | UC-ARM-04; TC-49 (NOT RUN) |

| NFR | Kabul ölçütü | Doğrulama |
|---|---|---|
| NFR-ARM-101 | Kamu görünümü sahip kimliği ve açık adres alanını döndürmez. | Görünüm ve yetki testi; sonuç bekliyor. |
| NFR-ARM-102 | Sonuç sayfası en çok dokuz ilan içerir. | `web/src/modules/arama/queries.ts:8`; TC-48 NOT RUN. |
| NFR-ARM-103 | Veri erişim hatası kullanıcıya boş sonuçtan ayrı bildirilmelidir. | Gereksinim; mevcut sorgu hata bilgisini ayrıştırmıyor, test bekliyor. |

| BR | Kural / ihlal | FR |
|---|---|---|
| BR-ARM-101 | Girilen kriterler birlikte sorguya uygulanır; kamu görünümü aktif ve rezerve ilanları içerir. | FR-ARM-101 |
| BR-ARM-102 | Minimum fiyat maksimumu aşmamalıdır. | FR-ARM-101; **önerilen kural**, mevcut arama okuyucusu bu karşılaştırmayı yapmaz. |
| BR-ARM-103 | Çıktı tek seçili ilanın bilgilerinden oluşturulur. | FR-ARM-102 |

#### 8.4.10. İşlem bazlı kullanım senaryoları

**UC-ARM-01 — Filtreli arama.** Aktör yetkili danışman; tetikleyici Ara; ön koşul panel erişimi ve senaryo için müşteri ile ilan kayıtları. 1. Sistem filtre panelini gösterir. 2. Kullanıcı işlem, konum, fiyat ve oda kriterlerini girer. 3. Kullanıcı Ara'yı seçer. 4. Sistem parametreleri okuyup `ilanlar_public` görünümünü sorgular. 5. Sistem sonuç sayısını ve ilanları gösterir. 6. Filtre doluysa arama kaydını yazmayı dener. Alternatif 2a: kullanıcı yalnızca bazı filtreleri seçer; 5a: sonuç yoksa açıklama ve filtre genişletme önerisi gösterilir. İstisna 4a: mevcut kod sorgu hatasını boş sonuçtan ayırmaz; 6a: log hatası yutulabilir, buna rağmen arayüz kaydedildi ifadesini gösterebilir. Son koşul veri değişimi yalnızca loglama denemesidir. Kabul: 20.000–30.000 TL, 3+1 kiralık kriteri sentetik 25.000 TL ilanı döndürür; çalışma zamanı testi bekliyor. FR-ARM-101/103; BR-ARM-101/102; NFR-ARM-101/103; TC-04/06/11.

**UC-ARM-02 — Sıralama ve sayfalama.** Ön koşul arama ekranı. 1. Kullanıcı sıralama seçer ve Ara'yı gönderir. 2. Sistem fiyat, brüt alan veya oluşturulma tarihine göre sıralar. 3. Kullanıcı sayfa bağlantısını seçer. 4. Sistem ilgili sayfayı getirir. Alternatif: varsayılan yeni sıralaması kullanılır. İstisna: geçersiz sıralama `yeni`ye düşer; sorgu hatası ayrımı doğrulanmalıdır. Son koşul filtreli liste görüntülenir. Kabul: her sayfada en çok dokuz kayıt bulunur. FR-ARM-104/105; NFR-ARM-102; TC-47, TC-48 (NOT RUN).

**UC-ARM-03 — Seçili ilan çıktısı.** Ön koşul sonuçta seçilebilir ilan; tetikleyici Yazdır. 1. Kullanıcı satırdaki Yazdır bağlantısını açar. 2. Sistem ilan, ofis ve sahip bilgilerini sorgular. 3. Sistem yazdırılabilir görünümü sunar. 4. Kullanıcı Yazdır / PDF olarak kaydet düğmesini seçer. 5. Tarayıcı yazdırma iletişimini açar. Alternatif 4a: kullanıcı ilan detayına döner; tarayıcıda PDF kaydetme seçeneği kullanılabilir. İstisna 2a: ilan bulunamazsa bulunamadı sayfası; yazıcı/PDF işleminin sonucu tarayıcıya bağlıdır. Son koşul görünüm açılmıştır; fiziksel baskı veya dosya kaydı sistemce doğrulanmaz. Kabul: seçilen ilanın bilgileri ve ofis anteti görünür. FR-ARM-102; BR-ARM-103; TC-05.

**UC-ARM-04 — Filtre sıfırlama.** Ön koşul filtre ekranı. 1. Kullanıcı Sıfırla bağlantısını seçer. 2. Sistem parametresiz panel arama yolunu açar. 3. Sistem varsayılan listeyi ve kriter girme bilgisini gösterir. Alternatif: kullanıcı kriterleri elle değiştirir. İstisna: veri erişimi başarısızlığı UC-ARM-01'deki sınıra tabidir. Son koşul URL filtreleri kaldırılır. Kabul: filtre alanları varsayılan değerlerine döner. FR-ARM-106; TC-49 (NOT RUN).

#### 8.4.11. Alan bazında doğrulama

Alanların tümü isteğe bağlıdır; veri tabanına doğrudan form alanı olarak kaydedilmez, URL parametresi olarak okunur ve `ilanlar_public` sorgusunda kullanılır. Loglamada `arama_loglari.filtreler` ve bazı ayrı kriter sütunları doldurulur. Geçersiz sayılar sessizce yok sayılabilir; minimum/maksimum çapraz doğrulaması uygulanmış varsayılmamalıdır.

| Alan / parametre | UI / tip | Varsayılan | Kural / örnek | Veri karşılığı |
|---|---|---|---|---|
| İşlem `islem` | Seçim | Tümü | kiralik/satilik; örnek kiralik | `islem_turu` |
| Tür `tur` | Seçim | Tümü | UI'daki emlak türleri | `emlak_turu` |
| İl `il` | Seçim | Tümü | Mevcut konumlar; Ankara | `il` |
| İlçe `ilce` | Seçim | Tümü | Mevcut konumlar; Çankaya | `ilce` |
| Min fiyat `min_fiyat` | Sayı | Boş | Negatif olmayan sonlu değer; 20000 | `fiyat >=` |
| Maks fiyat `max_fiyat` | Sayı | Boş | Negatif olmayan sonlu değer; 30000 | `fiyat <=` |
| Oda seçenekleri `oda` | Çoklu onay | Seçilmemiş | UI'daki hazır seçenekler; 3+1 | `oda_sayisi IN` |
| Oda `oda_n` | Tam sayı girişi | Boş | UI 1–99; yardımcı fonksiyonla birleştirilir | `oda_sayisi` |
| Salon `salon_n` | Tam sayı girişi | Boş | UI 0–99; boşsa okuyucuda 0 | `oda_sayisi` |
| Min brüt alan `min_m2` | Sayı | Boş | Negatif olmayan sonlu değer | `m2_brut >=` |
| Maks bina yaşı `max_bina_yasi` | Sayı | Boş | Negatif olmayan sonlu değer | `bina_yasi <=` |
| Asansör `asansor` | Onay | Kapalı | Seçilince `1` | `asansor = true` |
| Otopark `otopark` | Onay | Kapalı | Seçilince `1` | `otopark = true` |
| Eşyalı `esyali` | Onay | Kapalı | Seçilince `1` | `esyali = true` |
| Site `site_icinde` | Onay | Kapalı | Seçilince `1` | `site_icinde = true` |
| Kredi `krediye_uygun` | Onay | Kapalı | Seçilince `1` | `krediye_uygun = true` |
| Sıralama `sirala` | Seçim | yeni | fiyat artan/azalan, m² azalan veya yeni | Sorgu sıralaması |
| Sayfa `sayfa` | Sayfalama bağlantısı | 1 | Negatif olmayan sayısal parametre okunur; sıfır 1'e döner | Sorgu aralığı |

Kaynaklar: `web/src/components/ilan/FiltrePaneli.tsx`, `web/src/modules/arama/schema.ts`, `queries.ts`, `web/src/app/panel/arama/page.tsx`, `web/src/app/panel/emlaklar/[id]/cikti/page.tsx`, `db/01_schema.sql:407`.

## 9. Uçtan Uca İş Akış Şemaları

![Şekil 9.2 — İş yeri akışı](gorseller/07-isyeri-akisi.png)

**Şekil 9.2.** İş yeri kayıt ve güncelleme akışı. [PDF](gorseller/07-isyeri-akisi.pdf).

![Şekil 9.3 — Müşteri yönetimi akışı](gorseller/08-musteri-akisi.png)

**Şekil 9.3.** Müşteri kayıt, görüntüleme ve silme akışı. [PDF](gorseller/08-musteri-akisi.pdf).

![Şekil 9.4 — Emlak kaydı akışı](gorseller/09-emlak-akisi.png)

**Şekil 9.4.** Sahibe bağlı emlak kaydı. [PDF](gorseller/09-emlak-akisi.pdf).

![Şekil 9.5 — Emlak arama akışı](gorseller/10-arama-akisi.png)

**Şekil 9.5.** Filtreleme ve sonuçların incelenmesi. [PDF](gorseller/10-arama-akisi.pdf).

![Şekil 9.6 — Çıktı akışı](gorseller/11-cikti-akisi.png)

**Şekil 9.6.** Seçili ilan için yazdırılabilir görünüm. [PDF](gorseller/11-cikti-akisi.pdf).

![Şekil 9.1 — Sentetik verilerle uçtan uca iş akışı](gorseller/04-golden-path.png)

**Şekil 9.1.** Yetkili girişten seçili ilan çıktısına kadar temel akış ve sonuç bulunamaması alternatifi. [Tek sayfalık PDF](gorseller/04-golden-path.pdf).

```mermaid
flowchart TD
 A[Yetkili giriş] --> B[İş yeri tanımla]
 B --> C[Ev sahibi müşteri kaydet]
 C --> D[Bu sahibe bağlı kiralık emlak kaydet]
 D --> E[Kiracı müşteriyi kaydet]
 E --> F[Kriterleri gir ve ara]
 F --> G{Uygun ilan var mı?}
 G -- Evet --> H[İlanı seç ve yazdır]
 G -- Hayır --> I[Kriterleri değiştir veya işlemi bitir]
 I --> F
```

[EKLENECEK: Gerçek ekran görüntüsü ve iş akışının JPEG/PDF dışa aktarımı]

## 10. Veri Tabanı Yapısı, Servis ve Entegrasyon Bilgileri

### 10.1. Veri Tabanı Tabloları ve İlişkileri

![Şekil 10.1 — Çekirdek ERD](gorseller/05-cekirdek-erd.png)

**Şekil 10.1.** Ofis, profil ve emlak ilişkileri. [PDF](gorseller/05-cekirdek-erd.pdf).

![Şekil 10.2 — Tam sistem ilişki sözlüğü](gorseller/06-tam-sistem-erd.png)

**Şekil 10.2.** Tam şemadaki yabancı anahtarların hedefleri ve zorunlulukları; ilişkiler yoğunluğu nedeniyle tablo biçiminde sunulmuştur. [PDF](gorseller/06-tam-sistem-erd.pdf).

```mermaid
erDiagram
 OFIS ||--o{ EMLAKLAR : ofis_id
 PROFILLER ||--o{ EMLAKLAR : sahip_profil_id
 EMLAKLAR ||--o{ EMLAK_FOTOGRAFLARI : emlak_id
 PROFILLER o|--o{ TALEPLER : profil_id
 TALEPLER ||--o{ MESAJLAR : talep_id
 EMLAKLAR ||--o{ RANDEVULAR : emlak_id
 EMLAKLAR ||--o{ SOZLESMELER : emlak_id
```

| Tablo | Alanlar / tip | Anahtar / kısıt | Açıklama |
|---|---|---|---|
| ofis | id UUID; unvan, yetkili, adres, telefon, eposta | PK; zorunlu alanlar | İşletme bilgileri. |
| profiller | id UUID; auth_user_id UUID; ad, soyad, tckn, eposta, cep_telefon, rol | PK; auth, TCKN ve e-posta UNIQUE | Müşteri ve sistem kullanıcıları. |
| emlaklar | id UUID; ofis_id, sahip_profil_id UUID; fiyat numeric; m² integer; oda text | PK; ofis ve sahip FK RESTRICT; pozitif fiyat/alan | Portföy. |
| emlak_fotograflari | id, emlak_id, url, sira, kapak | PK; emlak FK CASCADE | İlan görselleri. |
| favoriler / emlak_goruntulenme | profil_id, emlak_id / görüntülenme kaydı | Favoride bileşik PK; emlak FK | Etkileşim. |
| talepler / arama_loglari | profil, kriter ve fiyatlar / filtreler JSONB, sonuç sayısı | Talepte fiyat aralığı CHECK | Talep ve arama analizi. |
| gorusmeler / gorusme_mesajlari / mesajlar | profil, talep, içerik ve mesaj ilişkileri | Görüşme mesajı CASCADE; talep+emlak UNIQUE | Görüşme ve uygulama içi mesajlar. |
| randevular / sozlesmeler / islemler | emlak, profil, tarih ve tutarlar | FK ve tarih/tutar CHECK | Ek süreçler. |

Tam alan ve kısıtların yetkili kaynağı `db/01_schema.sql`; kamu görünümü `ilanlar_public`, sıfır sonuçlu arama gruplaması `karsilanamayan_talepler`dir. Çizim seçili ilişkileri gösterir; tüm yabancı anahtarları kapsamaz.


#### Kolon sözlüğü — SQL tanımları

Aşağıdaki liste `db/01_schema.sql` içindeki kolon tanımlarından oluşturulmuştur. Tablo düzeyindeki birleşik kısıtlar her tablonun sonunda belirtilir; geçerli ortam durumu ayrıca doğrulanmalıdır.

**ofis**

| Kolon | Tip | NULL | Varsayılan | Anahtar ve kısıt |
|---|---|---|---|---|
| id | uuid | Hayır | gen_random_uuid() | primary key default gen_random_uuid() |
| unvan | text | Hayır | — | not null check (char_length(unvan) between 2 and 150) |
| yetkili_ad | text | Hayır | — | not null check (char_length(yetkili_ad) between 2 and 100) |
| vergi_dairesi | text | Evet | — | — |
| vergi_no | varchar(11) | Evet | — | unique check (vergi_no ~ '^[0-9]{10,11}$') |
| adres | text | Hayır | — | not null |
| il | text | Hayır | — | not null |
| ilce | text | Hayır | — | not null |
| telefon | varchar(20) | Hayır | — | not null check (telefon ~ '^[0-9]{10,11}$') |
| faks | varchar(20) | Evet | — | check (faks ~ '^[0-9]{10,11}$') |
| eposta | citext | Hayır | — | not null check (eposta ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') |
| web_sitesi | text | Evet | — | — |
| logo_url | text | Evet | — | — |
| created_at | timestamptz | Hayır | now() | not null default now() |
| updated_at | timestamptz | Hayır | now() | not null default now() |

**profiller**

| Kolon | Tip | NULL | Varsayılan | Anahtar ve kısıt |
|---|---|---|---|---|
| id | uuid | Hayır | gen_random_uuid() | primary key default gen_random_uuid() |
| auth_user_id | uuid | Evet | — | unique references auth.users(id) on delete set null |
| ad | text | Hayır | — | not null check (char_length(ad) between 2 and 50) |
| soyad | text | Hayır | — | not null check (char_length(soyad) between 2 and 50) |
| tckn | char(11) | Evet | — | unique check (tckn ~ '^[1-9][0-9]{10}$') |
| eposta | citext | Hayır | — | not null unique check (eposta ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') |
| ev_telefon | varchar(11) | Evet | — | check (ev_telefon ~ '^[0-9]{10,11}$') |
| cep_telefon | varchar(11) | Hayır | — | not null check (cep_telefon ~ '^[0-9]{10,11}$') |
| rol | rol_turu | Hayır | 'musteri' | not null default 'musteri' |
| il | text | Evet | — | — |
| ilce | text | Evet | — | — |
| adres | text | Evet | — | — |
| kayit_kaynagi | kayit_kaynagi | Hayır | 'self' | not null default 'self' |
| notlar | text | Evet | — | — |
| created_at | timestamptz | Hayır | now() | not null default now() |
| updated_at | timestamptz | Hayır | now() | not null default now() |

**emlaklar**

| Kolon | Tip | NULL | Varsayılan | Anahtar ve kısıt |
|---|---|---|---|---|
| id | uuid | Hayır | gen_random_uuid() | primary key default gen_random_uuid() |
| ilan_no | int | Hayır | — | generated always as identity unique |
| ofis_id | uuid | Hayır | — | not null references ofis(id) on delete restrict |
| sahip_profil_id | uuid | Hayır | — | not null references profiller(id) on delete restrict |
| danisman_id | uuid | Evet | — | references profiller(id) on delete set null |
| baslik | text | Hayır | — | not null check (char_length(baslik) between 10 and 150) |
| aciklama | text | Evet | — | check (char_length(aciklama) <= 2000) |
| islem_turu | islem_turu | Hayır | — | not null |
| emlak_turu | emlak_turu | Hayır | — | not null |
| durum | emlak_durumu | Hayır | 'aktif' | not null default 'aktif' |
| fiyat | numeric(12,2) | Hayır | — | not null check (fiyat > 0) |
| aidat | numeric(10,2) | Hayır | 0 | not null default 0 check (aidat >= 0) |
| depozito | numeric(12,2) | Evet | — | check (depozito >= 0) |
| m2_brut | int | Hayır | — | not null check (m2_brut > 0 and m2_brut <= 100000) |
| m2_net | int | Hayır | — | not null check (m2_net  > 0) |
| oda_sayisi | text | Hayır | — | not null check ( oda_sayisi ~ '^([1-9][0-9]?)\+([0-9]\|[1-9][0-9])$' or oda_sayisi in ('Stüdyo','Diğer')) |
| bulundugu_kat | int | Hayır | — | not null check (bulundugu_kat between -3 and 100) |
| bina_kat_sayisi | int | Hayır | — | not null check (bina_kat_sayisi between 1 and 100) |
| bina_yasi | int | Hayır | — | not null check (bina_yasi between 0 and 200) |
| isinma_turu | isinma_turu | Hayır | — | not null |
| banyo_sayisi | int | Evet | — | check (banyo_sayisi between 0 and 10) |
| esyali | boolean | Hayır | false | not null default false |
| asansor | boolean | Hayır | false | not null default false |
| otopark | boolean | Hayır | false | not null default false |
| balkon | boolean | Hayır | false | not null default false |
| site_icinde | boolean | Hayır | false | not null default false |
| krediye_uygun | boolean | Hayır | false | not null default false |
| il | text | Hayır | — | not null |
| ilce | text | Hayır | — | not null |
| mahalle | text | Evet | — | — |
| adres | text | Evet | — | — |
| yayin_tarihi | date | Hayır | current_date | not null default current_date |
| created_at | timestamptz | Hayır | now() | not null default now() |
| updated_at | timestamptz | Hayır | now() | not null default now() |

Tablo kısıtları: `constraint chk_net_brutten_kucuk   check (m2_net <= m2_brut)`; `constraint chk_kat_binayi_asmasin  check (bulundugu_kat <= bina_kat_sayisi)`.

**emlak_fotograflari**

| Kolon | Tip | NULL | Varsayılan | Anahtar ve kısıt |
|---|---|---|---|---|
| id | uuid | Hayır | gen_random_uuid() | primary key default gen_random_uuid() |
| emlak_id | uuid | Hayır | — | not null references emlaklar(id) on delete cascade |
| url | text | Hayır | — | not null |
| sira | int | Hayır | 0 | not null default 0 |
| kapak | boolean | Hayır | false | not null default false |
| created_at | timestamptz | Hayır | now() | not null default now() |

**emlak_goruntulenme**

| Kolon | Tip | NULL | Varsayılan | Anahtar ve kısıt |
|---|---|---|---|---|
| id | bigserial | Hayır | — | primary key |
| emlak_id | uuid | Hayır | — | not null references emlaklar(id) on delete cascade |
| profil_id | uuid | Evet | — | references profiller(id) on delete set null |
| ziyaretci_hash | text | Evet | — | — |
| created_at | timestamptz | Hayır | now() | not null default now() |

**favoriler**

| Kolon | Tip | NULL | Varsayılan | Anahtar ve kısıt |
|---|---|---|---|---|
| profil_id | uuid | Hayır | — | not null references profiller(id) on delete cascade |
| emlak_id | uuid | Hayır | — | not null references emlaklar(id) on delete cascade |
| created_at | timestamptz | Hayır | now() | not null default now() |

Tablo kısıtları: `primary key (profil_id, emlak_id)`.

**talepler**

| Kolon | Tip | NULL | Varsayılan | Anahtar ve kısıt |
|---|---|---|---|---|
| id | uuid | Hayır | gen_random_uuid() | primary key default gen_random_uuid() |
| profil_id | uuid | Evet | — | references profiller(id) on delete set null |
| ad_soyad | text | Hayır | — | not null |
| telefon | varchar(11) | Hayır | — | not null check (telefon ~ '^[0-9]{10,11}$') |
| eposta | citext | Evet | — | — |
| islem_turu | islem_turu | Hayır | — | not null |
| emlak_turu | emlak_turu | Evet | — | — |
| il | text | Evet | — | — |
| ilce | text | Evet | — | — |
| min_fiyat | numeric(12,2) | Evet | — | check (min_fiyat >= 0) |
| max_fiyat | numeric(12,2) | Evet | — | check (max_fiyat > 0) |
| min_m2 | int | Evet | — | check (min_m2 > 0) |
| oda_sayilari | text[] | Evet | — | — |
| min_kat | int | Evet | — | — |
| max_kat | int | Evet | — | — |
| max_bina_yasi | int | Evet | — | check (max_bina_yasi >= 0) |
| asansor_sart | boolean | Hayır | false | not null default false |
| otopark_sart | boolean | Hayır | false | not null default false |
| esyali_sart | boolean | Hayır | false | not null default false |
| notlar | text | Evet | — | — |
| bildirim_izni | boolean | Hayır | false | not null default false |
| durum | talep_durumu | Hayır | 'aktif' | not null default 'aktif' |
| kaynak | talep_kaynagi | Hayır | 'web' | not null default 'web' |
| created_at | timestamptz | Hayır | now() | not null default now() |
| updated_at | timestamptz | Hayır | now() | not null default now() |

Tablo kısıtları: `constraint chk_fiyat_araligi check (min_fiyat is null or max_fiyat is null or max_fiyat >= min_fiyat)`; `constraint chk_kat_araligi   check (min_kat  is null or max_kat   is null or max_kat   >= min_kat)`.

**arama_loglari**

| Kolon | Tip | NULL | Varsayılan | Anahtar ve kısıt |
|---|---|---|---|---|
| id | bigserial | Hayır | — | primary key |
| profil_id | uuid | Evet | — | references profiller(id) on delete set null |
| filtreler | jsonb | Hayır | — | not null |
| islem_turu | islem_turu | Evet | — | — |
| il | text | Evet | — | — |
| ilce | text | Evet | — | — |
| oda_sayisi | text | Evet | — | — |
| sonuc_sayisi | int | Hayır | — | not null check (sonuc_sayisi >= 0) |
| created_at | timestamptz | Hayır | now() | not null default now() |

**gorusmeler**

| Kolon | Tip | NULL | Varsayılan | Anahtar ve kısıt |
|---|---|---|---|---|
| id | uuid | Hayır | gen_random_uuid() | primary key default gen_random_uuid() |
| profil_id | uuid | Evet | — | references profiller(id) on delete set null |
| talep_id | uuid | Evet | — | references talepler(id) on delete set null |
| arayan_adi | text | Evet | — | — |
| arayan_telefon | varchar(11) | Evet | — | — |
| ozet | text | Evet | — | — |
| created_at | timestamptz | Hayır | now() | not null default now() |

**gorusme_mesajlari**

| Kolon | Tip | NULL | Varsayılan | Anahtar ve kısıt |
|---|---|---|---|---|
| id | bigserial | Hayır | — | primary key |
| gorusme_id | uuid | Hayır | — | not null references gorusmeler(id) on delete cascade |
| rol | text | Hayır | — | not null check (rol in ('system','user','assistant')) |
| icerik | text | Hayır | — | not null |
| created_at | timestamptz | Hayır | now() | not null default now() |

**mesajlar**

| Kolon | Tip | NULL | Varsayılan | Anahtar ve kısıt |
|---|---|---|---|---|
| id | uuid | Hayır | gen_random_uuid() | primary key default gen_random_uuid() |
| talep_id | uuid | Hayır | — | not null references talepler(id) on delete cascade |
| emlak_id | uuid | Evet | — | references emlaklar(id) on delete set null |
| profil_id | uuid | Evet | — | references profiller(id) on delete set null |
| yon | mesaj_yonu | Hayır | 'giden' | not null default 'giden' |
| icerik | text | Hayır | — | not null |
| ai_uretti | boolean | Hayır | true | not null default true |
| model | text | Evet | — | — |
| eslesme_skoru | int | Evet | — | check (eslesme_skoru between 0 and 100) |
| okundu | boolean | Hayır | false | not null default false |
| gonderim_zamani | timestamptz | Hayır | now() | not null default now() |

Tablo kısıtları: `constraint uq_talep_emlak_mesaj unique (talep_id, emlak_id)`.

**randevular**

| Kolon | Tip | NULL | Varsayılan | Anahtar ve kısıt |
|---|---|---|---|---|
| id | uuid | Hayır | gen_random_uuid() | primary key default gen_random_uuid() |
| emlak_id | uuid | Hayır | — | not null references emlaklar(id) on delete cascade |
| profil_id | uuid | Evet | — | references profiller(id) on delete set null |
| ad_soyad | text | Hayır | — | not null |
| telefon | varchar(11) | Hayır | — | not null check (telefon ~ '^[0-9]{10,11}$') |
| tercih_gun | date | Hayır | — | not null |
| alternatif_gun | date | Evet | — | — |
| musteri_notu | text | Evet | — | — |
| durum | randevu_durumu | Hayır | 'talep' | not null default 'talep' |
| danisman_id | uuid | Evet | — | references profiller(id) on delete set null |
| danisman_notu | text | Evet | — | — |
| created_at | timestamptz | Hayır | now() | not null default now() |
| updated_at | timestamptz | Hayır | now() | not null default now() |

Tablo kısıtları: `constraint chk_alternatif_sonra check (alternatif_gun is null or alternatif_gun >= tercih_gun)`.

**sozlesmeler**

| Kolon | Tip | NULL | Varsayılan | Anahtar ve kısıt |
|---|---|---|---|---|
| id | uuid | Hayır | gen_random_uuid() | primary key default gen_random_uuid() |
| emlak_id | uuid | Hayır | — | not null references emlaklar(id) on delete restrict |
| ev_sahibi_profil_id | uuid | Hayır | — | not null references profiller(id) on delete restrict |
| kiraci_profil_id | uuid | Hayır | — | not null references profiller(id) on delete restrict |
| baslangic_tarihi | date | Hayır | — | not null |
| bitis_tarihi | date | Hayır | — | not null |
| kira_bedeli | numeric(12,2) | Hayır | — | not null check (kira_bedeli > 0) |
| depozito | numeric(12,2) | Hayır | 0 | not null default 0 check (depozito >= 0) |
| ozel_sartlar | text | Evet | — | — |
| emlakci_onay_at | timestamptz | Evet | — | — |
| musteri_onay_at | timestamptz | Evet | — | — |
| durum | sozlesme_durumu | Hayır | 'taslak' | not null default 'taslak' |
| pdf_url | text | Evet | — | — |
| created_at | timestamptz | Hayır | now() | not null default now() |
| updated_at | timestamptz | Hayır | now() | not null default now() |

Tablo kısıtları: `constraint chk_sozlesme_tarih check (bitis_tarihi > baslangic_tarihi)`; `constraint chk_taraflar_farkli check (ev_sahibi_profil_id <> kiraci_profil_id)`.

**islemler**

| Kolon | Tip | NULL | Varsayılan | Anahtar ve kısıt |
|---|---|---|---|---|
| id | uuid | Hayır | gen_random_uuid() | primary key default gen_random_uuid() |
| emlak_id | uuid | Hayır | — | not null references emlaklar(id) on delete restrict |
| sozlesme_id | uuid | Evet | — | references sozlesmeler(id) on delete set null |
| tur | islem_kaydi_turu | Hayır | — | not null |
| tutar | numeric(12,2) | Hayır | — | not null check (tutar > 0) |
| komisyon | numeric(12,2) | Hayır | 0 | not null default 0 check (komisyon >= 0) |
| tarih | date | Hayır | current_date | not null default current_date |
| danisman_id | uuid | Evet | — | references profiller(id) on delete set null |
| created_at | timestamptz | Hayır | now() | not null default now() |

### 10.2. Servis ve Entegrasyon Bilgileri

| Kod | Modül / ekran | İşlem | Girdi / çıktı |
|---|---|---|---|
| SRV-01 | İş yeri | Supabase insert/update | Ofis alanları / başarı veya hata. |
| SRV-02 | Müşteri | Supabase insert/update/delete | Profil alanları / kayıt veya hata. |
| SRV-03 | Emlak | Supabase insert/update/delete | Mülk ve sahip / kayıt veya hata. |
| SRV-04 | Arama | `ilanlar_public` sorgusu | Filtreler / ilanlar ve sayı. |
| SRV-05 | İlan çıktısı | Tarayıcı yazdırma | Seçili ilan / yazdırılabilir görünüm. |

Next.js 16, React 19 ve TypeScript uygulaması Supabase PostgreSQL/Auth/Storage kullanır; OpenAI istemcisi ek danışman modülünde bulunur (`web/package.json`, `web/src/lib/ai/`). Mevcut kod, NVİ veya Tapu canlı entegrasyonu kanıtlamaz.

## 11. Test Kullanıcıları, Test Verileri ve Test Yaklaşımı

### 11.1. Test kullanıcıları ve veri

Yetkili için ilişkisel veri setindeki `profil1@example.com` (emlakçı), kısıtlı erişim için `profil18@example.com` (müşteri) kullanılır; bunlar Auth hesabı oluşturulduğu anlamına gelmez. O, S, K, E ve Q, `docs/teslim/sentetik-veri.json` içindeki sırasıyla ofis, Ada Örnek, Ekin Örnek, 25.000 TL 3+1 Çankaya kiralık ilan ve 20.000–30.000 TL aramadır. Q0 veri setinde bulunmayan ilçe filtresidir. Sınır, mükerrer TCKN ve fotoğraf değişiklikleri geçici test fikstürüdür. Sayfalama için `docs/teslim/sentetik-iliskisel-veri.json` içindeki 50 ilan kullanılır; iki fikstür ayrı veri setleridir, birlikte yüklenmez.

### 11.2. Test kataloğu

Ortak ön koşul: izole ortam, şema ve ilgili sentetik veriler hazır; yetki testleri dışındaki senaryolarda yetkili oturum açıktır. Ek ön koşullar veri sütunundadır. Bütün satırlar masa başı **simülasyon örneğidir**; uygulama çalıştırılmamıştır. Uyum varsayımı, beklenen sonucun gerçekleştiği varsayımsal örnektir; fark örneği kaynak kodundaki bilinen farkı gösterir. Bunlar gerçek PASS/FAIL değildir; her senaryonun gerçek durumu NOT RUN'dır.

FR/BR/NFR/UC sütunlarında modül öneki ortaktır: örneğin ISY ve 101, FR-ISY-101, BR-ISY-101 veya NFR-ISY-101; UC 01 ise UC-ISY-01 anlamına gelir. — ilgili türde belirli bir kural atanmadığını gösterir.

| TC | Modül | Tür | Test amacı | FR | BR | NFR | UC | Veri / ek ön koşul | Adımlar | Beklenen | Simülasyon örneği / gerçek durum |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TC-01 | İş yeri | Kabul | Kayıt görünür davranışını değerlendirmek | 101 | 101 | 101 | 01 | O | Kaydet ve tekrar aç | Kayıt görünür | Uyum varsayımı / NOT RUN |
| TC-02 | Müşteri | Entegrasyon | İki profil oluşur davranışını değerlendirmek | 101 | 101 | 101 | 01 | S,K | İki profili kaydet | İki profil oluşur | Uyum varsayımı / NOT RUN |
| TC-03 | Emlak | Entegrasyon | İlişkiler saklanır davranışını değerlendirmek | 101 | 101 | 101 | 01 | E,S,O | E'yi S ve O ile kaydet | İlişkiler saklanır | Uyum varsayımı / NOT RUN |
| TC-04 | Arama | Kabul | E bulunur davranışını değerlendirmek | 101 | 101 | 101 | 01 | E,Q | Q ile ara | E bulunur | Uyum varsayımı / NOT RUN |
| TC-05 | Arama | Kabul | E ve antet görünür davranışını değerlendirmek | 102 | 103 | 101 | 03 | E | Yazdır'ı aç | E ve antet görünür | Uyum varsayımı / NOT RUN |
| TC-06 | Arama | Negatif | Boş sonuç mesajı davranışını değerlendirmek | 103 | 101 | 101 | 01 | Q0 | Q0 ile ara | Boş sonuç mesajı | Uyum varsayımı / NOT RUN |
| TC-07 | İş yeri | Negatif | Telefon hatası davranışını değerlendirmek | 101 | 102 | 102 | 01 | O; telefon=abc | Gönder | Telefon hatası | Uyum varsayımı / NOT RUN |
| TC-08 | Müşteri | Mükerrer | Reddedilir davranışını değerlendirmek | 101 | 102 | 102 | 01 | TCKN tekrarı | İkinci profili kaydet | Reddedilir | Uyum varsayımı / NOT RUN |
| TC-09 | Müşteri | Bütünlük | İlişki nedeniyle reddedilir davranışını değerlendirmek | 106 | 104 | 101 | 05 | S,E | S'yi sil | İlişki nedeniyle reddedilir | Uyum varsayımı / NOT RUN |
| TC-10 | Emlak | Sınır | Reddedilir davranışını değerlendirmek | 101 | 102 | 101 | 01 | E; fiyat=0 | Kaydet | Reddedilir | Uyum varsayımı / NOT RUN |
| TC-11 | Arama | Negatif | Aralık hatası gösterilmeli davranışını değerlendirmek | 101 | 102 | 103 | 01 | min=30000 max=10000 | Ara | Aralık hatası gösterilmeli | Fark: ters aralık kabul ediliyor / NOT RUN |
| TC-12 | İş yeri | Pozitif | Ofis görünür davranışını değerlendirmek | 103 | — | 101 | 02 | O | Ekranı aç | Ofis görünür | Uyum varsayımı / NOT RUN |
| TC-13 | İş yeri | Pozitif | Yeni unvan görünür davranışını değerlendirmek | 102 | 101 | 101 | 03 | O; değişik unvan | Kaydet ve aç | Yeni unvan görünür | Uyum varsayımı / NOT RUN |
| TC-14 | İş yeri | Zorunlu | Reddedilir davranışını değerlendirmek | 101 | 101 | 102 | 01 | O; boş unvan | Gönder | Reddedilir | Uyum varsayımı / NOT RUN |
| TC-15 | İş yeri | Sınır | Kabul edilir davranışını değerlendirmek | 101 | 101 | 102 | 01 | O; unvan AB | Gönder | Kabul edilir | Uyum varsayımı / NOT RUN |
| TC-16 | İş yeri | Sınır | Reddedilir davranışını değerlendirmek | 101 | 101 | 102 | 01 | O; 151 karakter | Gönder | Reddedilir | Uyum varsayımı / NOT RUN |
| TC-17 | İş yeri | Eşdeğer sınıf | Hata gösterilir davranışını değerlendirmek | 102 | 102 | 102 | 03 | O; hatalı e-posta | Kaydet | Hata gösterilir | Uyum varsayımı / NOT RUN |
| TC-18 | İş yeri | Yetki | İşlem reddedilir davranışını değerlendirmek | 102 | 101 | 101 | 03 | Müşteri oturumu | Yazmayı dene | İşlem reddedilir | Uyum varsayımı / NOT RUN |
| TC-19 | İş yeri | Zorunlu | Hata gösterilir davranışını değerlendirmek | 101 | 101 | 102 | 01 | O; kısa adres | Gönder | Hata gösterilir | Uyum varsayımı / NOT RUN |
| TC-20 | Müşteri | Pozitif | S listelenir davranışını değerlendirmek | 103 | — | 101 | 02 | S | Ada ara | S listelenir | Uyum varsayımı / NOT RUN |
| TC-21 | Müşteri | Pozitif | S görünür davranışını değerlendirmek | 104 | — | 101 | 03 | S | Detayı aç | S görünür | Uyum varsayımı / NOT RUN |
| TC-22 | Müşteri | Pozitif | Değişiklik görünür davranışını değerlendirmek | 105 | 103 | 101 | 04 | K; yeni telefon | Kaydet ve aç | Değişiklik görünür | Uyum varsayımı / NOT RUN |
| TC-23 | Müşteri | Pozitif | K kaldırılır davranışını değerlendirmek | 106 | 104 | 101 | 05 | K; bağımlı kayıt yok | Silmeyi onayla | K kaldırılır | Uyum varsayımı / NOT RUN |
| TC-24 | Müşteri | Zorunlu | Hata gösterilir davranışını değerlendirmek | 101 | 101 | 101 | 01 | S; ad boş | Gönder | Hata gösterilir | Uyum varsayımı / NOT RUN |
| TC-25 | Müşteri | Sınır | Kabul edilir davranışını değerlendirmek | 101 | 101 | 101 | 01 | S; soyad AB | Gönder | Kabul edilir | Uyum varsayımı / NOT RUN |
| TC-26 | Müşteri | Sınır | Reddedilir davranışını değerlendirmek | 101 | 101 | 101 | 01 | S; 51 karakter ad | Gönder | Reddedilir | Uyum varsayımı / NOT RUN |
| TC-27 | Müşteri | Eşdeğer sınıf | Hata gösterilir davranışını değerlendirmek | 101 | 102 | 102 | 01 | TCKN 123 | Gönder | Hata gösterilir | Uyum varsayımı / NOT RUN |
| TC-28 | Müşteri | Mükerrer | Reddedilir davranışını değerlendirmek | 101 | 102 | 102 | 01 | S e-postası | İkinci kaydı gönder | Reddedilir | Uyum varsayımı / NOT RUN |
| TC-29 | Müşteri | Yetki | Veri dönmez davranışını değerlendirmek | 104 | — | 101 | 03 | Müşteri oturumu | Başka profili oku | Veri dönmez | Uyum varsayımı / NOT RUN |
| TC-30 | Müşteri | Eşdeğer sınıf | Diğer alanlar geçerliyse kabul davranışını değerlendirmek | 101 | 102 | 102 | 01 | S; TCKN boş | Gönder | Diğer alanlar geçerliyse kabul | Uyum varsayımı / NOT RUN |
| TC-31 | Emlak | Pozitif | E listelenir davranışını değerlendirmek | 103 | — | 102 | 02 | E | Portföyü aç | E listelenir | Uyum varsayımı / NOT RUN |
| TC-32 | Emlak | Pozitif | E gösterilir davranışını değerlendirmek | 104 | — | 102 | 03 | E | Detayı aç | E gösterilir | Uyum varsayımı / NOT RUN |
| TC-33 | Emlak | Pozitif | Fiyat güncellenir davranışını değerlendirmek | 105 | 102 | 102 | 04 | E; fiyat 26000 | Kaydet ve aç | Fiyat güncellenir | Uyum varsayımı / NOT RUN |
| TC-34 | Emlak | Bütünlük | Engellenir davranışını değerlendirmek | 106 | 106 | 101 | 05 | Sözleşmeli ilan | Sil | Engellenir | Uyum varsayımı / NOT RUN |
| TC-35 | Emlak | Negatif | Reddedilir davranışını değerlendirmek | 101 | 102 | 101 | 01 | E; fiyat -1 | Kaydet | Reddedilir | Uyum varsayımı / NOT RUN |
| TC-36 | Emlak | Sınır | Reddedilir davranışını değerlendirmek | 101 | 103 | 101 | 01 | Net 121 brüt 120 | Kaydet | Reddedilir | Uyum varsayımı / NOT RUN |
| TC-37 | Emlak | Sınır | Reddedilir davranışını değerlendirmek | 101 | 104 | 101 | 01 | Kat 6 bina 5 | Kaydet | Reddedilir | Uyum varsayımı / NOT RUN |
| TC-38 | Emlak | Zorunlu | Hata gösterilir davranışını değerlendirmek | 101 | 101 | 101 | 01 | Sahip boş | Kaydet | Hata gösterilir | Uyum varsayımı / NOT RUN |
| TC-39 | Emlak | Eşdeğer sınıf | Reddedilir davranışını değerlendirmek | 101 | 105 | 101 | 01 | Oda 0 | Kaydet | Reddedilir | Uyum varsayımı / NOT RUN |
| TC-40 | Emlak | Pozitif | Kayıt oluşur davranışını değerlendirmek | 107 | 107 | 103 | 06 | E; 1 MiB görsel | Yükle | Kayıt oluşur | Uyum varsayımı / NOT RUN |
| TC-41 | Emlak | Sınır | Boyut hatası davranışını değerlendirmek | 107 | 107 | 103 | 06 | 5 MiB + 1 bayt | Yükle | Boyut hatası | Uyum varsayımı / NOT RUN |
| TC-42 | Emlak | Pozitif | Fotoğraf kaydı kalkar davranışını değerlendirmek | 108 | — | 102 | 07 | E; fotoğraf | Sil | Fotoğraf kaydı kalkar | Uyum varsayımı / NOT RUN |
| TC-43 | Emlak | Pozitif | Seçili kapak olur davranışını değerlendirmek | 109 | — | 102 | 08 | E; iki fotoğraf | Kapak seç | Seçili kapak olur | Uyum varsayımı / NOT RUN |
| TC-44 | Emlak | Bütünlük | Ofis uyarısı davranışını değerlendirmek | 101 | 101 | 101 | 01 | Ofis yok | Kaydet | Ofis uyarısı | Uyum varsayımı / NOT RUN |
| TC-45 | Emlak | Yetki | Reddedilir davranışını değerlendirmek | 105 | 101 | 102 | 04 | Müşteri oturumu | Güncellemeyi dene | Reddedilir | Uyum varsayımı / NOT RUN |
| TC-46 | Emlak | Sınır | Kabul edilir davranışını değerlendirmek | 101 | 103 | 101 | 01 | Net=brüt=120 | Kaydet | Kabul edilir | Uyum varsayımı / NOT RUN |
| TC-47 | Arama | Pozitif | Artan sıra davranışını değerlendirmek | 104 | 101 | 102 | 02 | Birden çok ilan | Artan fiyat seç | Artan sıra | Uyum varsayımı / NOT RUN |
| TC-48 | Arama | Sınır | En çok 9 ilan/sayfa davranışını değerlendirmek | 105 | — | 102 | 02 | 10+ ilan | İki sayfayı aç | En çok 9 ilan/sayfa | Uyum varsayımı / NOT RUN |
| TC-49 | Arama | Pozitif | Filtreler kaldırılır davranışını değerlendirmek | 106 | — | 102 | 04 | Q | Sıfırla | Filtreler kaldırılır | Uyum varsayımı / NOT RUN |
| TC-50 | Arama | Entegrasyon | Hata boş sonuçtan ayrılır davranışını değerlendirmek | 101 | 101 | 103 | 01 | Servis hatası | Aramayı dene | Hata boş sonuçtan ayrılır | Fark: hata boş sonuçla karışabilir / NOT RUN |

### 11.3. Test türleri ve değerlendirme

| Tür | Yöntem | Kapsam |
|---|---|---|
| Fonksiyonel ve kabul | Manuel tarayıcı | Kayıt, liste, arama ve çıktı |
| Bütünlük | İzole test DB'sinde SQL | FK, benzersizlik ve CHECK |
| Yetki | Ayrı rol oturumları | Panel, RLS ve grant sınırları |
| Entegrasyon | Tarayıcı ve izole Supabase | Kalıcılık ve modüller arası akış |

Önceki gerçek çalıştırma: 28.11.2026 tarihinde `docs/teslim/validasyon-test.cjs` ile 19 kontrol: 19 PASS, 0 FAIL; iş yeri 4, müşteri 4, emlak/oda 8, talep 1, arama 2. Bunlar aşağıdaki 50 masa başı senaryosundan ayrı şema ve saf fonksiyon kontrolleridir; tarayıcı veya DB testi değildir. Ters fiyat aralığı gözlemindeki PASS, mevcut okuyucunun ters aralığı kabul ettiğini gösterir; BR-ARM-102'nin karşılandığını göstermez. Bu görevde yeni test çalıştırılmadı.

| Ölçüt | Sonuç |
|---|---|
| Toplam katalog | 50; gerçek durum 50 NOT RUN. |
| Modül dağılımı | İş yeri 10; Müşteri 14; Emlak 18; Arama 8. |
| Tür dağılımı | Kabul 3; Entegrasyon 3; Negatif 4; Mükerrer 2; Bütünlük 3; Sınır 10; Pozitif 14; Zorunlu 4; Eşdeğer sınıf 4; Yetki 3. |
| Simülasyon | 48 uyum varsayımı, 2 bilinen fark örneği; gerçek başarı oranı değildir. |
| Gerçek otomatik kontroller | Ayrı kümede 19/19 PASS; katalog senaryoları çalıştırılmadı. |
| Gereksinim kapsamı | 22/22 bağımsız FR için en az bir TC (%100 tasarım kapsamı); iki üst FR ayrıca eşlendi. Çalışma zamanı kapsamı değildir. |

TC-11'de ters fiyat aralığı mevcut okuyucuda reddedilmez; düzeltme sonrası hata gösterilip sorgunun engellenmesi beklenir. TC-50'de sorgu hatası boş sonuçla karışabilir; düzeltme sonrası ayrı hata gösterilmesi beklenir. Bu örnekler düzeltme veya yeniden test yapıldığını göstermez.

Kullanıcı kabulü için yetkili kullanıcının O → S → E → K → Q → E çıktısı zincirini gerçek kalıcılık ve doğru ilişkiyle tamamlaması, geçersiz kayıtların reddedilmesi ve yetkisiz erişimin engellenmesi gerekir. Gerçek kabul sonucu henüz yoktur.

### 11.4. Gereksinim izlenebilirlik matrisi

Kod referansları depo köküne göredir. “Kod var” statik incelemedir ve test başarısı değildir. FR-MUS-102 ve FR-EML-102 önceki üst gereksinimlerdir; bağımsız gereksinim sayısına dahil edilmemiştir. Virgül veya eğik çizgiyle verilen son ekler aynı öneki taşır: örneğin NFR-MUS-101,102 iki ayrı NFR kodunu, TC-09,22,23 üç ayrı test kodunu gösterir.

| İş paketi / Epic | Story | FR | BR | NFR | UC | Panel ekranı | Servis | Veri | TC | Kod referansı | Gerçekleştirim |
|---|---|---|---|---|---|---|---|---|---|---|---|
| WP-04 / EPIC-ISY | US-ISY-01 | FR-ISY-101 | BR-ISY-101,102 | NFR-ISY-101,102 | UC-ISY-01 | /panel/isyeri | isyeriKaydet | ofis | TC-01,07 | web/src/modules/isyeri/actions.ts | Kod var |
| WP-04 / EPIC-ISY | US-ISY-03 | FR-ISY-102 | BR-ISY-101,102 | NFR-ISY-101,102 | UC-ISY-03 | /panel/isyeri | isyeriKaydet | ofis | TC-13,17,18 | web/src/modules/isyeri/actions.ts | Kod var |
| WP-04 / EPIC-ISY | US-ISY-02 | FR-ISY-103 | — | NFR-ISY-101 | UC-ISY-02 | /panel/isyeri | isyeriGetir | ofis | TC-12 | web/src/modules/isyeri/queries.ts | Kod var |
| WP-05 / EPIC-MUS | US-MUS-01 | FR-MUS-101 | BR-MUS-101,102,103 | NFR-MUS-101,102 | UC-MUS-01 | /panel/musteriler/yeni | musteriEkle | profiller | TC-02,08,24–30 | web/src/modules/musteri/actions.ts | Kod var |
| WP-05 / EPIC-MUS | US-MUS-03/04 | FR-MUS-102 | BR-MUS-101–104 | NFR-MUS-101,102 | UC-MUS-04/05 | /panel/musteriler/[id] | guncelle/sil | profiller | TC-09,22,23 | web/src/modules/musteri/actions.ts | Üst gereksinim; kod var |
| WP-05 / EPIC-MUS | US-MUS-02 | FR-MUS-103 | — | NFR-MUS-101 | UC-MUS-02 | /panel/musteriler | musterileriListele | profiller | TC-20 | web/src/modules/musteri/queries.ts | Kod var |
| WP-05 / EPIC-MUS | US-MUS-03 | FR-MUS-104 | — | NFR-MUS-101 | UC-MUS-03 | /panel/musteriler/[id] | musteriGetir | profiller | TC-21,29 | web/src/modules/musteri/queries.ts | Kod var |
| WP-05 / EPIC-MUS | US-MUS-03 | FR-MUS-105 | BR-MUS-101–103 | NFR-MUS-101,102 | UC-MUS-04 | /panel/musteriler/[id] | musteriGuncelle | profiller | TC-22 | web/src/modules/musteri/actions.ts | Kod var |
| WP-05 / EPIC-MUS | US-MUS-04 | FR-MUS-106 | BR-MUS-104 | NFR-MUS-101 | UC-MUS-05 | /panel/musteriler/[id] | musteriSil | profiller, emlaklar | TC-09,23 | web/src/modules/musteri/actions.ts | Kod var |
| WP-06 / EPIC-EML | US-EML-01 | FR-EML-101 | BR-EML-101–105 | NFR-EML-101,102 | UC-EML-01 | /panel/emlaklar/yeni | emlakEkle | emlaklar, ofis, profiller | TC-03,10,35–39,44,46 | web/src/modules/emlak/actions.ts | Kod var |
| WP-06 / EPIC-EML | US-EML-03 | FR-EML-102 | BR-EML-101–106 | NFR-EML-101,102 | UC-EML-04/05 | /panel/emlaklar/[id] | guncelle/sil | emlaklar | TC-33,34 | web/src/modules/emlak/actions.ts | Üst gereksinim; kod var |
| WP-06 / EPIC-EML | US-EML-02 | FR-EML-103 | — | NFR-EML-102 | UC-EML-02 | /panel/emlaklar | portfoyListele | emlaklar | TC-31 | web/src/modules/emlak/queries.ts | Kod var |
| WP-06 / EPIC-EML | US-EML-02 | FR-EML-104 | — | NFR-EML-102 | UC-EML-03 | /panel/emlaklar/[id] | emlakGetir | emlaklar | TC-32 | web/src/modules/emlak/queries.ts | Kod var |
| WP-06 / EPIC-EML | US-EML-03 | FR-EML-105 | BR-EML-101–105 | NFR-EML-101,102 | UC-EML-04 | /panel/emlaklar/[id] | emlakGuncelle | emlaklar | TC-33,45 | web/src/modules/emlak/actions.ts | Kod var |
| WP-06 / EPIC-EML | US-EML-03 | FR-EML-106 | BR-EML-106 | NFR-EML-101,102 | UC-EML-05 | /panel/emlaklar/[id] | emlakSil | emlaklar, sozlesmeler | TC-34 | web/src/modules/emlak/actions.ts | Kod var |
| WP-06 / EPIC-EML | US-EML-04 | FR-EML-107 | BR-EML-107 | NFR-EML-102,103 | UC-EML-06 | /panel/emlaklar/[id] | fotografYukle | emlak_fotograflari | TC-40,41 | web/src/modules/emlak/actions.ts | Kod var |
| WP-06 / EPIC-EML | US-EML-04 | FR-EML-108 | — | NFR-EML-102 | UC-EML-07 | /panel/emlaklar/[id] | fotografSil | emlak_fotograflari | TC-42 | web/src/modules/emlak/actions.ts | Kod var |
| WP-06 / EPIC-EML | US-EML-04 | FR-EML-109 | — | NFR-EML-102 | UC-EML-08 | /panel/emlaklar/[id] | kapakYap | emlak_fotograflari | TC-43 | web/src/modules/emlak/actions.ts | Kod var |
| WP-07 / EPIC-ARM | US-ARM-01 | FR-ARM-101 | BR-ARM-101,102 | NFR-ARM-101,103 | UC-ARM-01 | /panel/arama | ilanlariAra | ilanlar_public | TC-04,11,50 | web/src/modules/arama/queries.ts | Kısmi: BR-ARM-102 eksik |
| WP-07 / EPIC-ARM | US-ARM-03 | FR-ARM-102 | BR-ARM-103 | NFR-ARM-101 | UC-ARM-03 | /panel/emlaklar/[id]/cikti | emlakGetir | emlaklar, ofis, profiller | TC-05 | web/src/modules/emlak/queries.ts | Kod var |
| WP-07 / EPIC-ARM | US-ARM-04 | FR-ARM-103 | BR-ARM-101 | NFR-ARM-103 | UC-ARM-01 | /panel/arama | ilanlariAra | ilanlar_public | TC-06 | web/src/modules/arama/queries.ts | Kod var |
| WP-07 / EPIC-ARM | US-ARM-02 | FR-ARM-104 | BR-ARM-101 | NFR-ARM-102 | UC-ARM-02 | /panel/arama | ilanlariAra | ilanlar_public | TC-47 | web/src/modules/arama/queries.ts | Kod var |
| WP-07 / EPIC-ARM | US-ARM-02 | FR-ARM-105 | — | NFR-ARM-102 | UC-ARM-02 | /panel/arama | ilanlariAra | ilanlar_public | TC-48 | web/src/modules/arama/queries.ts | Kod var |
| WP-07 / EPIC-ARM | US-ARM-04 | FR-ARM-106 | — | NFR-ARM-102 | UC-ARM-04 | /panel/arama | filtreyiOku | ilanlar_public | TC-49 | web/src/modules/arama/schema.ts | Kod var |

## 12. Gelecek Geliştirmeler ve Öneriler

| ID | Özellik | Beklenen değer / durum |
|---|---|---|
| GEL-01 | Arama fiyat aralığı doğrulaması | Çelişkili kriterlere açık hata; mevcut arama kodunda doğrulama görünmüyor. |
| GEL-02 | Arama servis hatasını ayırma | Hatanın sonuç yok olarak sunulmasını önleme; `web/src/modules/arama/queries.ts:65`. |
| GEL-03 | Harita veya değerleme | Gelecek önerisi; mevcut entegrasyon olarak sunulmaz. |

Talep kaydı ve eşleştirme, AI görüşmesi, randevu, sözleşme ve KPI için kod mevcuttur; kapsamları ve çalışmaları ayrıca doğrulanmalıdır. Sonuçsuz arama analizindeki sayı benzersiz müşteri sayısı değildir.

## Kaynaklar ve Ekler

1. `doc_sent_by_tuce.docx` — GİB emlakçı platformu vaka metni.
2. `erdal-docs/Gereksinim Dokümanı Şablon-2.docx` — projeye uyarlanmış bölüm ve tablo şablonu.
3. `erdal-docs/Emlak Yönetim Platformu - Grup Çalışması ve Teslim Kurgusu.pdf` — grup teslim kurgusu, s. 1–3.
4. `prompts/PROJECT_CONTEXT.md` — ekip bağlamı ve ikincil NotebookLM analizleri.
5. `db/01_schema.sql`, `db/02_rls.sql`, `db/04_grants.sql`, `web/src/` — uygulama kaynakları.
6. `docs/04-GAP-ANALYSIS.md` — statik incelemede belirlenen farklar.

GİB vaka metni çizim ve tasarımların JPEG/PDF olarak ayrıca gönderilmesini ister. Bu dosyalar ve gerçek ekran görüntüleri henüz oluşturulmamıştır. Projeye uyarlanmış şablonun resmî kökeni ve gerçek değerlendirme ölçütleri [DOĞRULANACAK].
