# Tasarım kararları

## Görsel kimlik — mimari mürekkep ve kâğıt

İlan vitrini emlakları karşılaştırmayı, ofis ekranları ise kayıtları hızlı taramayı destekler. Yeşil mahalle ofisi yaklaşımı önceki kimliğe çok yakındı. Yüksek kontrastlı kırmızı katalog yaklaşımı ise yoğun çalışma ekranlarında dikkati işaretlere çekecekti. Mimari lacivert ve sıcak kâğıt yönü, vitrinde daha belirgin bir kimlik sağlıyor ve panelde ölçülü kullanılabiliyor.

- OKLCH ile zemin, yüzey, odak, seçim, kontrol sınırı, pasif durum, geri bildirim ve grafik serileri için ayrı roller tanımlandı. Bakır ikincil vurgularda kullanılıyor. Grafik serilerinin mevcut değerleri tema belirteçlerine taşındı.
- DM Serif Text ilan başlıklarıyla sınırlı. Geist, formlar ve veri yoğun ekranlarda kullanılıyor. Çizgisel emlak işareti marka ve fotoğraf eksikliği için yerel olarak çizildi. İlan görselleri kayıt içeriği olarak korunuyor.
- Ölçülen örnek kontrastlar: ana metin 13,68:1, birincil düğme metni 9,54:1, soluk metin en koyu standart açık yüzeyde 5,02:1, giriş sınırı 3,93:1 ve açık yüzeyde odak rengi 6,66:1. Bu ölçümler seçili renk çiftlerini kapsar.

Kaynaklar: [USWDS renk rolleri](https://designsystem.digital.gov/design-tokens/color/overview/), [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [Redfin emlak araması](https://www.redfin.com/) ve [Zillow](https://www.zillow.com/).

## Frontend facelift — `6dd5336` üzerine

| Sorun | Karar ve gerekçe |
|---|---|
| Mobilde uzun menüler içeriği aşağı itiyordu, hesapta birden fazla bağlantı aktif görünebiliyordu. | Panel ve hesap menüleri küçük ekranda açılır. En yakın yol tek aktif bağlantı olarak işaretlenir. İçeriğe atlama bağlantısı klavyeyle gezinmeyi kısaltır. |
| İlan sayfasındaki tanıtım ve filtre formu sonuçlara erişimi geciktiriyordu. | Sonuçları öne aldık. Yerel açılır filtre paneli URL tabanlı aramayı koruyor. Hatalı bütçe düzeltilebiliyor. Sayfalama ve toplu çıktı aynı kriterleri taşıyor. |
| İlanın en önemli bilgileri ve randevu formu küçük ekranda geç görünüyordu. | Başlık, konum ve fiyat fotoğraflardan önce geliyor. Randevu bağlantısı odağı doğrudan forma taşıyor. |
| İşlem sayfalarında küçük hedefler ve tutarsız geri bildirim vardı. | Ortak düğmeler, başlıklar, tablo başlıkları ve renkler güncellendi. Alan ipuçları ve hatalar ilişkili girişle bağlandı. Yüklenme, hata ve bulunamadı ekranları eklendi. |
| Ofis işleri istatistiklerin arasında kayboluyor, müşteri talebine geçiş kopuyordu. | Günlük işler ve sık eylemler üstte. Danışman talebi müşteri profilinden başlıyor ve kaydedilen kriterler portföy aramasına taşınıyor. |

Tasarım referansları: [Nielsen Norman Group kullanılabilirlik sezgiselleri](https://www.nngroup.com/articles/ten-usability-heuristics/), [GOV.UK hata özeti](https://design-system.service.gov.uk/components/error-summary/), [Zillow ilan arama akışı](https://zillow.zendesk.com/hc/en-us/articles/227953268-How-do-I-search-for-properties).

Kod yolları `web/src` altındadır. Etkiler kullanıcı araştırmasıyla ölçülmemiş tasarım beklentileridir.

## UXD-001 — Müşteriden talebe

**Ekran veya iş akışı:** Ofis kaydı → müşteri → ilan veya talep.

**Önceki durum:** Ofis kaydı başarı mesajıyla bitiyordu. Müşteri profilinde sonraki işlem olarak yalnızca ilan ekleme vurgulanıyordu. Danışman adına talep yazan sunucu işleminin arayüzü yoktu.

**Tespit edilen problem:** Danışman, kiracının tercihlerini müşteriyle ilişkilendirecek başlangıç noktasını bulamıyordu.

**Etkilenen kullanıcı:** Yeni çalışan, danışman ve kiracı.

**Problem şiddeti:** P1

**Yeni tasarım kararı:** Ofis kaydından müşteri formuna geçiş açıldı. Profilde ilan, kayıtlı talep ve anlık kiralık arama seçenekleri var. Talep formu üç iletişim alanını profilden dolduruyor. Bildirim iznini danışman ayrıca işaretliyor.

**Gerekçe:** Müşteri hem mülk sahibi hem kiracı olabilir. İşlemi seçmek müşteri türünü tahmin etme ihtiyacını kaldırır.

**UX prensibi:** Bağlamı koruma ve hata önleme.

**Değerlendirilen alternatifler:** Kalıcı müşteri türü ve ayrı danışman formu.

**Alternatiflerin elenme gerekçesi:** Tek tür seçimi hatalı yönlendirebilir. İkinci form iş kurallarını çoğaltır.

**Trade-off:** Profilde üç eylem görünür. Aktarılan iletişim bilgileri talep kaydında düzenlenebilir.

**Beklenen etki:** Aynı ad, telefon ve e-postayı yeniden yazma ihtiyacının azalması.

**Kod referansı:** `panel/musteriler/[id]/talep/page.tsx`, `TalepFormu.tsx`, `modules/talep/actions.ts`, `IsyeriFormu.tsx`

**Doğrulama durumu:** Derleme, tip kontrolü, oturumsuz rota testi. Veritabanına kayıt canlı sınanmadı.

## UXD-002 — Talep kriterlerini aramaya taşıma

**Ekran veya iş akışı:** Talep → eşleşmeler → portföy arama.

**Önceki durum:** Talep detayında skor ve gerekçeler vardı. Serbest aramayı aynı kriterlerle açacak bağlantı yoktu.

**Tespit edilen problem:** Başka bütçe aralığını denemek için önce kriterleri hatırlamak gerekiyordu.

**Etkilenen kullanıcı:** Deneyimli danışman.

**Problem şiddeti:** P1

**Yeni tasarım kararı:** Kayıt sonrasında doğrudan talep detayı açılır. Desteklenen kriterler URL üzerinden aramaya aktarılır. Kat sınırı varsa ilan detayında kontrol edilmesi istenir.

**Gerekçe:** Danışman talebin aslını değiştirmeden alternatif arayabilir.

**UX prensibi:** Hatırlama yerine tanıma.

**Değerlendirilen alternatifler:** Talep güncellendikçe aramayı da kalıcı olarak değiştirme.

**Alternatiflerin elenme gerekçesi:** Alternatif aramak kayıtlı müşteri tercihini değiştirmemeli.

**Trade-off:** Kat aralığı portföy sorgusunda desteklenmiyor.

**Beklenen etki:** Kriterleri yeniden yazmadan fiyatı veya ilçeyi değiştirebilmek.

**Kod referansı:** `panel/talepler/[id]/page.tsx`, `modules/talep/actions.ts`

**Doğrulama durumu:** Alan ve sorgu anahtarları karşılaştırıldı, derleme geçti.

## UXD-003 — Arama sonucuna güven

**Ekran veya iş akışı:** Halka açık ve ofis içi arama.

**Önceki durum:** Çoklu oda parametreleri ikinci sayfada düşüyordu. Sorgu hatası sıfır sonuç olarak işlenebiliyordu.

**Tespit edilen problem:** Yanlış ilanlar görülebiliyor ve hata karşılanamayan talep gibi sayılabiliyordu.

**Etkilenen kullanıcı:** Danışman, ofis sahibi ve ilan arayan müşteri.

**Problem şiddeti:** P1

**Yeni tasarım kararı:** Sayfalama tekrarlanan parametreleri taşır. Ters bütçe ve sorgu hatası için ayrı mesaj gösterilir ve bu durumlarda arama loglanmaz. Fiyat ile alan girişindeki yapay adım sınırları kaldırıldı.

**Gerekçe:** Filtre, sonuç ve rapor aynı aramayı tarif etmeli.

**UX prensibi:** Sistem durumunun görünürlüğü.

**Değerlendirilen alternatifler:** Ters fiyatları sessizce yer değiştirmek.

**Alternatiflerin elenme gerekçesi:** Kullanıcının hangi sınırı yanlış yazdığı bilinemez.

**Trade-off:** Aralık kontrolü arama gönderildiğinde çalışır.

**Beklenen etki:** Yanlış sıfır sonuçların ve tekrarlanan filtre girişinin azalması.

**Kod referansı:** `modules/arama/queries.ts`, `schema.ts`, `FiltrePaneli.tsx`, `Sayfalama.tsx`

**Doğrulama durumu:** Yerel HTTP ve tarayıcıda hata durumu. Çok sayfalı gerçek portföy için statik inceleme.

## UXD-004 — Günlük takibi öne alma

**Ekran veya iş akışı:** Panel menüsü ve başlangıç ekranı.

**Önceki durum:** Mobilde bütün menü içerikten önce, masaüstü özetinde aylık ölçüler bekleyen işlerden önce geliyordu.

**Tespit edilen problem:** Yeni çalışan menüyü geçmek, yönetici işlem bekleyen kayıtlara ulaşmak için aşağı inmek zorundaydı.

**Etkilenen kullanıcı:** Ofis sahibi ve danışman.

**Problem şiddeti:** P2

**Yeni tasarım kararı:** Küçük ekranda menü açılır. Menü ofis ve portföy, arama ve talepler, günlük takip olarak gruplanır. Bekleyen işlerin mevcut bağlantıları ilk sıradadır.

**Gerekçe:** İş sıklığı ve sıradaki eylem ilk ekranı belirler.

**UX prensibi:** Aşamalı gösterim ve görev odaklı gezinme.

**Değerlendirilen alternatifler:** Her kullanıcı için yeni görev listesi üretmek.

**Alternatiflerin elenme gerekçesi:** Görev atama ve tamamlanma modeli yok.

**Trade-off:** Mobil menüye erişmek bir dokunuş gerektirir.

**Beklenen etki:** Daha az kaydırma ve bekleyen işe daha hızlı erişim.

**Kod referansı:** `panel/layout.tsx`, `PanelMenu.tsx`, `panel/page.tsx`

**Doğrulama durumu:** Kod incelemesi ve derleme. Oturumlu telefon testi bekliyor.

## UXD-005 — Müşteriye verilen portföy çıktısı

**Ekran veya iş akışı:** İlan → çıktı → yazdır/PDF.

**Önceki durum:** Ofis içi bölümdeki sahip telefonu ve açık adres basılı kopyaya giriyordu.

**Tespit edilen problem:** Danışman paylaşmadan önce özel alanları ayıklamak zorundaydı.

**Etkilenen kullanıcı:** Danışman, ev sahibi ve potansiyel kiracı.

**Problem şiddeti:** P1

**Yeni tasarım kararı:** A4 kâğıt, tutarlı kenar boşluğu ve baskıda gizlenen ofis içi bölüm. Ekranda bölümün baskıya girmeyeceği belirtilir.

**Gerekçe:** Belgeyi müşteriye vermek için fiyat, konum, özellikler ve ofis iletişimi yeterlidir.

**UX prensibi:** Hata önleme.

**Değerlendirilen alternatifler:** Her baskıda alan seçme penceresi.

**Alternatiflerin elenme gerekçesi:** Sık yapılan işlem için ek karar gerektirir.

**Trade-off:** Ofis içi bölümü içeren basılı kopya bu akıştan alınamaz.

**Beklenen etki:** Sahip iletişim bilgilerinin istemeden paylaşılma riskinde azalma.

**Kod referansı:** `panel/emlaklar/[id]/cikti/page.tsx`, `globals.css`

**Doğrulama durumu:** Baskı sınıfları ve CSS incelendi. Gerçek tarayıcı baskı önizlemesi bekliyor.
