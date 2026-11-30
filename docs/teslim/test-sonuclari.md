# Otomatik doğrulama sonuçları

Tarih: 28.11.2026. Komut: `node docs/teslim/validasyon-test.cjs`. Ortam: yerel Node.js ve mevcut proje bağımlılıkları; veritabanı ve tarayıcı kullanılmadı.

| Kapsam | Çalıştırılan | PASS | FAIL |
|---|---:|---:|---:|
| İş yeri | 4 | 4 | 0 |
| Müşteri | 4 | 4 | 0 |
| Emlak ve oda yardımcıları | 8 | 8 | 0 |
| Talep | 1 | 1 | 0 |
| Arama filtresi | 2 | 2 | 0 |
| Toplam | 19 | 19 | 0 |

Başarı oranı: çalıştırılan kontrollerin 19/19'u. Ters fiyat aralığı gözlem testi mevcut davranışı doğrular: arama okuyucusu minimumun maksimumdan büyük olduğu değerleri döndürür. Bu sonuç BR-ARM-102 gereksiniminin karşılandığı anlamına gelmez. Entegrasyon, yetki, veri kalıcılığı ve kullanıcı kabul testleri NOT RUN; bu sayılara dahil edilmemiştir.
