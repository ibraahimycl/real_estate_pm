# Yazılım envanteri — kısmi

Tüm bulgular statik incelemeye dayanır; çalıştırılmış doğrulama yoktur. `web/package.json`: Next.js 16.4.6, React 19.3.0, TypeScript, Tailwind, Supabase istemcileri ve OpenAI. Kod Zod kullanır; doğrudan bağımlılık listesinde yoktur, kilit dosyasında transitive paket mevcuttur. Temiz kurulum davranışı TBD.

## Çekirdek

| İşlev | Kanıt | Durum |
|---|---|---|
| İş yeri ekleme/güncelleme | `web/src/modules/isyeri/actions.ts:19`, `schema.ts:7` | Kodda mevcut |
| Müşteri ekleme/güncelleme/silme | `web/src/modules/musteri/actions.ts:55` | Kodda mevcut |
| Emlak ekleme/güncelleme/silme | `web/src/modules/emlak/actions.ts:59` | Kodda mevcut |
| Filtreli arama | `web/src/modules/arama/schema.ts:9`, `queries.ts:22` | Kodda mevcut |
| Yazdırılabilir ilan | `web/src/app/panel/emlaklar/[id]/cikti/page.tsx` | Ekran dosyası mevcut |

## Ek özellik adayları

Halka açık ilanlar, kimlik doğrulama, müşteri hesabı, favoriler, talepler, görüşmeler, AI danışman, mesajlar, randevular, sözleşmeler, analiz ve KPI için modül veya ekran dosyaları vardır. Fonksiyon kapsamı ve çalışma durumu TBD.

## Veri modeli

`db/01_schema.sql`: ofis (39), profiller (67), emlaklar (124), emlak_fotograflari (183), emlak_goruntulenme (194), favoriler (203), talepler (215), arama_loglari (254), gorusmeler (270), gorusme_mesajlari (281), mesajlar (291), randevular (311), sozlesmeler (347), islemler (389); ayrıca iki görünüm (407, 423). Tam kolon sözlüğü ve trigger envanteri TBD. Emlak ofise ve sahip profile zorunlu FK ile bağlıdır; silme RESTRICT. Fotoğraflar emlak silinince CASCADE. Pozitif fiyat ve alan ile net ≤ brüt ve kat sınırı şemada bulunur.

Rol enum'u yönetici, emlakçı, müşteri (`db/01_schema.sql:13`). `db/02_rls.sql` ve `db/04_grants.sql` politika kaynaklarıdır; uygulanan ortam ve tüm rol/işlem matrisi TBD. RLS isimleri tek başına güvenlik doğrulaması değildir.

## Doğrulama ve davranış

İş yeri unvanı 2–150, yetkili 2–100, adres en az 10, telefon 10–11 rakam ve e-posta formatı istenir; vergi no ve faks boş olabilir (`web/src/modules/isyeri/schema.ts:7`). Müşteride ad/soyad 2–50, cep ve e-posta zorunlu; TCKN boş olabilir, verilirse sıfırla başlamayan 11 rakamdır (`web/src/modules/musteri/schema.ts:9`; DB benzersizliği `db/01_schema.sql:72`). Kontrol basamağı doğrulaması görünmez.

Emlakta sahip UUID, başlık 10–150, pozitif fiyat ve net/brüt alan, oda biçimi, kat sınırları ve adres il/ilçe kontrol edilir (`web/src/modules/emlak/schema.ts:15`). Talepte minimum/maksimum fiyat ilişkisi kontrol edilir (`web/src/modules/talep/schema.ts:39`); arama filtre okuyucusu aynı çapraz kontrolü yapmaz (`web/src/modules/arama/schema.ts:48`). Arama 9 kayıt/sayfa kullanır; işlem, tür, konum, fiyat, brüt m², oda ve nitelik filtrelerini kamu görünümüne uygular (`web/src/modules/arama/queries.ts:8`). Panel sonucu seçili ilana yazdır bağlantısı verir (`web/src/app/panel/arama/page.tsx:117`). Arama sonucunda DB hatası ayrı ele alınmadığından boş sonuçla karışabilir (`queries.ts:65`); log hatası yutulur ve ekranda loglandığı söylenir (`queries.ts:84`, `page.tsx:65`).

`web/src/modules/ortak/sonuc.ts:31` 23505, 23503, 23514 ve 42501 için mesaj eşler; diğer hatalarda ham `hata.message` döner. Bu nedenle tüm servis hatalarının genel kullanıcı mesajına çevrildiği iddia edilemez.

## Ekranlar ve erişim

Genel: `/`, `/ilan/[id]`, `/ai-danisman`; kimlik: `/giris`, `/kayit`; müşteri: `/hesabim` ve profil, ilanlar, favoriler, talepler/yeni, mesajlar, randevular, sözleşmeler, görüşmeler/detay. Panel: özet, iş yeri, müşteriler/liste-yeni-detay, emlaklar/liste-yeni-detay-çıktı, arama, talepler/detay, talep analizi, görüşmeler/detay, mesajlar, randevular, sözleşmeler/liste-yeni-detay-çıktı. API: `/api/ai/gorusme`. Dosyalar `web/src/app/` altındadır; her ekranın davranışı ayrı test edilmedi.

`web/src/lib/auth.ts:27` yönetici ve emlakçıyı yetkili sayar; panel için giriş/rol yönlendirmesi tanımlar. `db/02_rls.sql:70` ofis okumayı açık, yazmayı yetkiliye tanımlar; profil kendi veya yetkili tarafından okunur/güncellenir, ekleme/silme yetkilidir. Emlakta yetkili tüm işlemler, sahip kendi satırını okur. Favori kullanıcıya; talep ve randevu kendi/yetkili okumaya; mesaj alıcı/yetkiliye; sözleşme taraflar/yetkiliye sınırlandırılır. `db/04_grants.sql:16` anonim için kamu görünümü ve belirli ekleme izinleri, authenticated için tablo izinleri, service_role için geniş izinler belirtir. Fiilî haklar ortam, grant, RLS ve sunucu anahtarı birlikte değerlendirilerek test edilmelidir.

## Diğer veri ilişkileri

`talepler.profil_id` SET NULL; `mesajlar.talep_id` CASCADE ve `(talep_id, emlak_id)` UNIQUE; `randevular.emlak_id` CASCADE; `sozlesmeler` emlak ve iki profile RESTRICT, bitiş başlangıçtan sonra ve taraflar farklı; `islemler` emlağa RESTRICT bağlıdır (`db/01_schema.sql:215`, `:291`, `:311`, `:347`, `:389`). `karsilanamayan_talepler` tekil müşteri talebini değil sıfır sonuçlu arama satırlarını gruplar (`db/01_schema.sql:423`). Bu sayı benzersiz kişi sayısı olarak sunulmamalıdır.
