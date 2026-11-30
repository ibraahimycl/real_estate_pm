# Akademik gereklilikler — başlangıç kaydı

Kaynak yetkisi henüz doğrulanmadığından aşağıdakiler resmî zorunluluk olarak onaylanmamıştır. Kaynak sayfası TBD. ID'ler çalışma amaçlıdır; şablonun gereksinim ID'lerinin yerine geçmez.

| ID | Kaynak/bölüm | Gereklilik | Statü | Modül / doküman | Karşılanma ve eksik kanıt | Öncelik |
|---|---|---|---|---|---|---|
| AK-01 | PROJECT_CONTEXT §1; şablon 9 | İş yeri → sahip → kiralık emlak → ikinci müşteri → arama ve çıktı | Kaynak yetkisi TBD | Dört modül / iş akışı | Kod izleri mevcut; canlı kanıt yok | P0 |
| AK-02 | Uyarlanmış şablon 1–7 | Sürüm, sözlük, roller, kapsam, varsayım/kısıt, iş kırılımı ve genel NFR | Şablon talimatı; resmîliği TBD | Genel analiz | Tamamlanmış rapor TBD | P0 |
| AK-03 | Uyarlanmış şablon 8 | Her modülde erişim, varsayım, hikâye, FR, NFR, BR, UC, alanlar ve arayüz | Şablon talimatı; resmîliği TBD | Dört modül / modül analizi | Envanter ve eşleştirme eksik | P0 |
| AK-04 | Uyarlanmış şablon 9–11 | İş akışı, veri modeli, servis ve test bilgileri | Şablon talimatı; resmîliği TBD | Tasarım/test | Gerçek test kanıtı TBD | P0 |
| AK-05 | PROJECT_CONTEXT §2, §5 | Mantıksal çerçeve, Gantt ve bütçeyi tutarlı hazırlama | Ekip önceliği; özgün kaynak teyidi TBD | Proje yönetimi | Veriler ve plan TBD | P0 |
| AK-06 | PROJECT_CONTEXT §3 | Fiyat simülasyonu ve diğer yaratıcı fikirler | Opsiyonel öneri | Ekler | Uygulama ve kapsam kararı TBD | P2 |

Şablon 8'in UC tablosunda kod, ad, aktör, tetikleyici, ön/son koşul, başarılı, alternatif ve istisnai akış; ekran tablosunda alan, bileşen, format, zorunluluk ve hata açıklaması görülür. Bu liste tam şablon çıkarımı değildir.

## Kaynağın doğrudan istediği içerik

`doc_sent_by_tuce.docx`, Açıklamalar ve Geliştirilecek Örnek Proje Kapsamı: araç seçimi serbest; veritabanı tabloları araç veya Excel ile oluşturulur; her çizim/tasarımın JPEG/PDF görüntüsü, analiz/tasarım ve varsa yaklaşım açıklaması gönderilir; test türleri ve araçları açıklanır. İş yeri, müşteri, emlak, arama ve Agile user story yer alır. Senaryo, ilk müşteri → ona ait kiralık ev → ikinci müşteri → özelliklerle aramadır; uygun emlağın yazıcı çıktısı kapsam maddesinde yer alır. Metin ayrı bir puan cetveli sunmaz.

## Projeye uyarlanmış DOCX şablonunun tam bölüm yapısı

Künye ve otomatik içindekiler; 1 sürüm/değişiklik; 2 sözlük; 3.1 ekip görevleri, 3.2 sistem rol/yetkileri; 4.1 amaç, 4.2 mevcut durum/gerekçe, 4.3 kapsam içi/dışı, 4.4 hedefler; 5 genel varsayım/kısıt; 6 Epic–Story–Task; 7 genel NFR; 8 her modül için 8.X.1 varsayım/kısıt ve erişim, 8.X.2 user story, 8.X.3 FR, 8.X.4 NFR, 8.X.5 BR–FR, 8.X.6 UC, 8.X.7 alanlar, 8.X.8 mockup; 9 uçtan uca akış; 10.1 tablo/ERD, 10.2 servis/entegrasyon; 11.1 test kullanıcıları, 11.2 test senaryosu/verisi, 11.3 test türü/araçları; 12 gelecek geliştirmeler.

Tablo alanları: sürüm/tarih/yapan/etkilenen ID/değişiklik; terim/açıklama; üye/rol/çıktı; modül/rol yetkileri; varsayım-kısıt ID/tür/açıklama; Epic/Story/Task/sorumlu; NFR kod/kategori/açıklama; modülde story ID/metin, FR ve NFR no/açıklama, BR no/ilgili FR/açıklama; UC kod/ad/aktör/tetikleyici/ön ve son koşul/başarılı/alternatif/istisnai akış; alan/bileşen/format/zorunluluk/açıklama-hata; DB tablo/alan/tip/anahtar-kısıt/açıklama; servis kod/ekran/tür/girdi-çıktı; test kullanıcı kod/kimlik/rol/açıklama, test ID/UC-BR/tür/veri/beklenen, test türü/araç/kapsam; öneri ID/özellik/değer. Şablondaki ölçüm değerleri, rol yetkileri ve revizyonlar örnektir; kanıt değildir.

## Sentez ve kaynak karşılaştırması

NotebookLM'in dört modül, senaryo, çizim formatı ve test araçları anlatımı vaka metniyle uyumludur. 4×4 matris, Gantt, bütçe, puan kırma ve sıfır notu iddiaları bu vaka metninde bulunmaz; ekip/NotebookLM önceliği veya başka kaynakla teyidi gereken iddiadır. TCKN zorunluluğu, geçmiş tarih yasağı, bir saniye hedefi ve NVİ entegrasyonu GİB vaka metninde açık zorunluluk değildir. 12 bölüm ve ID'li tablolar uyarlanmış şablonun talepleridir; hocanın özgün şablonu olduğu kanıtlanmamıştır.
