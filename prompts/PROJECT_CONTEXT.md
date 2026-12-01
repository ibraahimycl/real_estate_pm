# Emlak Yönetim Platformu — Codex proje bağlamı

## 0. Görev ve çalışma kuralları
Gazi Üniversitesi Yönetim Bilişim Sistemleri, Proje Yönetimi dersi, dört kişilik ekip. Kullanıcı arkadaşının geliştirdiği projeyi lokale çekti ve Codex çalışma alanını açtı. Kodun gerçek durumu henüz bu sohbetten doğrulanmadı. Teslim süresi yaklaşık bir hafta; kesin tarih teyit edilecek. Öncelik çalışan MVP ve akademik dokümantasyon, sonra düşük maliyetli katma değer. Türkçe dokümantasyon, teknik terimler gerektiğinde İngilizce. Gereksiz övgü, kapsam şişirme ve hayali sonuç yok.

İlk görev: repoyu salt okunur incele; README, bağımlılıklar, giriş noktaları, modeller, migration/schema, controller/service/route, UI, validasyon, auth, raporlama, testler ve çalıştırma talimatlarını belirle. Git durumunu kontrol et; mevcut ekip değişikliklerini ezme. Gizli anahtarları veya gerçek kişisel verileri rapora alma. Dosya ve satır referanslarıyla mevcut özellik envanteri ve gereksinim fark analizi çıkar. Durumlar: kodda mevcut, çalıştırılarak doğrulandı, kısmi, eksik, doğrulanamadı, öneri. Kodda görünmesi çalıştığı anlamına gelmez. Testleri yalnızca güvenli yerel/test veritabanında çalıştır; sonuç uydurma. İlk incelemede uygulamayı değiştirme. Ardından dokümantasyon için plan sun ve onay al. Mevcut stack'i kullan; .NET/EF/PostgreSQL önceki öneriydi, zorunlu değil. Resmi yönerge/şablon bulunursa öncelik ondadır; aşağıdaki NotebookLM çıktıları ikincil sentezdir, orijinal kaynak değildir. Kaynakla kod çelişirse farkı raporla; eksik gereksinimi sessizce silme. Tasarlanan ile gerçekleşen özellikleri ayrı tut.

## 1. Projenin özeti
Emlak ofisinin iç operasyonları için CRM ve portföy yönetim sistemi; halka açık ilan pazaryeri değil. Danışman/ofis yöneticisi müşteri ve mülk kayıtlarını yönetir; ev sahibi ve kiracı/alıcı veri varlıklarıdır, doğrudan login olmaları şart değildir. Zorunlu akış: iş yeri tanımı → müşteri 1 (ev sahibi) → ona bağlı kiralık mülk → müşteri 2 (kiracı) → filtreli arama → uygun mülk çıktısı. Gerçek ilişkisel veri kaydı, güncelleme, silme ve sorgulama; sahte ekran değil. Satılık desteği, çoklu ofis, rol sistemi gibi detaylar kaynak/kod ile teyit edilecek.

## 2. Revize öncelikler (sohbetteki değerlendirme, resmi puan cetveli değil)
- S+: dört modüllü canlı MVP, CRUD ve filtreli çıktı; resmi şablon; genel/modül varsayımları ve kısıtları; FR/NFR/BR/UC ID ve izlenebilirlik; 4x4 mantıksal çerçeve, Gantt ve bütçe tutarlılığı; test dokümanı; dört üyenin çapraz soru hâkimiyeti.
- S: alternatif/istisnai UC, ERD PK/FK, ekran alanları/validasyon/hata mesajları, uçtan uca workflow, mockup ve gerçek ekran kanıtları, kabul kriterleri ve test sonuçları.
- A: risk, paydaş, RACI, yetki matrisi, veri sözlüğü, kaliteli sentetik veri, profesyonel çıktı, düşük maliyetli karar destek.
- B: ADR, gelecekteki servis sözleşmeleri/mock tasarımları (gerçekmiş gibi gösterme), gelişmiş analitik.
- C: harita, rota, gelişmiş randevu, dekoratif grafik/animasyon.
- D: mikroservis, gerçek kamu API entegrasyonu, native mobil, ödeme, genel AI chatbot, model eğitimi, blockchain, 3D tur. MVP riske girerse ek özellikleri bırak.

## 3. Yaratıcı ürün fikirleri (opsiyonel; mevcut kodda var sayma)
S+ tersine eşleştirme: yeni mülk girilince aktif müşteri taleplerini tara; neden eşleştiğini göster. Başarısız aramayı talep olarak kaydet; her bir esnek filtreyi ayrı gevşeterek kaç alternatif çıktığını göster. Ağırlıklı tercih motoru: kesin kriterleri önce ele, esnek kriterleri 0–100 puanla, normalize ağırlıklı ortalama ile sırala; tüm ağırlıklar sıfırsa davranışı tanımla. S: karşılanamayan talep analizi (ilçe/oda/bütçe bazında benzersiz talepler ve mevcut arz), fiyat değişikliğinde daha önce elenen müşterileri yeniden bul, fiyat simülatörü (diğer kriterleri sağlayan aktif taleplerin bütçe eşiklerine göre potansiyel eşleşme farkı; satış garantisi değil). A: günlük aksiyon kuyruğu, müşteri-mülk etkileşim geçmişi ve reddetme nedenleri (aynı evi tekrar önermeme, değişiklik varsa yeniden değerlendirme), mükerrer mülk tespiti (adres, sahip, kat, m²; şüpheli eşleşmede insan onayı), kişiselleştirilmiş karşılaştırmalı PDF. B: WhatsApp metninden form alanı çıkarma (regex/LLM, kaydetmeden onay), bayat portföy tespiti (son doğrulama tarihi), taşınma maliyeti (kira+aidat+depozito+hizmet+taşınma; ilk ay ve aylık ayrı), aynı binadan bağlamsal form doldurma. Diğer fikirler: ev sahibi fiyat beklenti analizi, gösterim rotası, mahremiyet modu/TCKN maskeleme, portföy edinme hedefleri, randevu çakışması, veri kalite puanı, kayıp fırsat analizi, müşteri birleştirme, mülk yaşam döngüsü, audit log. Bir haftada yalnızca ortak veri modelini kullanan talep kaydı + tersine eşleştirme + fiyat değişikliği + fiyat simülasyonu düşünülebilir; önce MVP. Önerilen ürün anlatısı: kayıt tutmakla kalmayıp karşılanamayan talepleri hatırlayan ve yeni fırsatları gerekçesiyle gösteren karar destek sistemi.

## 4. Teknik tasarımda kontrol edilecek noktalar
Müşteri birden fazla role sahip olabilir; tek/çok ofis kararı açık olmalı; CustomerRequests ve PropertyMatches opsiyonel; TCKN formatı ile kontrol basamağı doğrulaması ayrı, gerçek kimlik doğrulaması değildir; FK ve silme politikası, soft delete gerekiyorsa; geçmiş tarihli kayıtlar için mantıklı kurallar; kişisel veri maskeleme ve sentetik demo verileri. Bunlar öneri, mevcut uygulama veya zorunlu gereksinim olarak yazılmamalı.

## 5. Dokümantasyon roadmap
1. Proje tanımı/kapsam, paydaş, varsayım/kısıt. 2. FR/NFR/BR/UC, kabul kriterleri. 3. Mantıksal çerçeve, WBS/Epic–Story–Task, Gantt, bütçe, risk/kaynak. 4. ERD, veri sözlüğü, mimari, ekran alanları ve workflow (kodla doğrula). 5. Test planı, senaryolar, RTM. 6. Gerçekleştirim, ekran görüntüleri, kurulum. 7. Test sonuçları, tutarlılık, demo ve ekip provası. Önceki 7 günlük plan: gün 1 kapsam/model; 2 CRUD+analiz; 3 filtre/çıktı+UC; 4 MVP+planlar; 5 yalnızca uygun ek özellik/test; 6 entegrasyon ve düzeltme; 7 teslim/prova. Gerçek geçmiş tarihler ve emek uydurulmasın. Dördüncü gün MVP çalışmıyorsa ekstraları iptal et. Ekip önerisi: backend/DB, frontend/çıktı, iş analizi, proje yönetimi/test; gerçek dağılım teyit edilecek.

## 6. Ana rapor şablonu (öneri; resmi şablon üstün)
Kapak: EYP, Proje Yönetimi Analiz ve Tasarım Dokümanı, Gazi Üniversitesi YBS, ekip, sürüm, tarih. 0 Doküman yönetimi: revizyon, içindekiler, sözlük. 1 Proje tanımı: yönetici özeti, mevcut durum, problem, amaç, hedef, fayda, başarı/kabul. 2 Kapsam: iç/dış, teslimatlar, varsayımlar, kısıtlar, bağımlılıklar, MVP. 3 Organizasyon: paydaş, ekip, rol, RACI, iletişim. 4 Proje yönetimi: metodoloji, 4x4 mantıksal çerçeve, WBS, Epic–Story–Task, iş paketleri, Gantt, kilometre taşları, kaynak, bütçe, risk, kalite, değişiklik. 5 Genel sistem analizi: tanım, aktörler, bağlam diyagramı, modüller, uçtan uca akış, genel FR/NFR/BR. 6 Dört modül için ayrı ayrı: tanım/amaç, aktör, erişim adımları, varsayım/kısıt, user story, FR, NFR, BR, UC, workflow, ekran alanları/validasyon, mockup, kabul kriterleri. 7 Sistem tasarımı: mimari, stack, ERD, veri sözlüğü, ilişkiler, bütünlük, güvenlik/yetki, kişisel veri, hata yönetimi, ADR. 8 Gerçekleştirim: dosya yapısı, modüller, DB, gerçek ekran görüntüleri, örnek çıktı, kurulum. 9 Test: strateji, kapsam, ortam, veri, fonksiyonel/negatif/sınır/entegrasyon/UAT, hata takip, sonuç. 10 İzlenebilirlik: FR–BR–UC–TC–ekran–kod, karşılama durumu. 11 Katma değer: öneri, karar destek, algoritma, gerçekleşen ekler, gelecek. 12 Değerlendirme: hedef, planlanan/gerçekleşen, problemler, dersler, sonuç. 13 Kaynakça. 14 Ekler: kullanım kılavuzu, diyagram, test kanıtı, çıktı, çizelge, repo.

## 7. Tablo standartları
ID örneği FR-MUS-101, BR-MUS-101, NFR-MUS-101, UC-MUS-101, TC-MUS-101. Modül kodları ISY, MUS, EML, ARM öneridir; resmi şablon varsa onu kullan. FR: ID | tanım | öncelik | BR | UC. NFR: ID | kategori | gereksinim | ölçülebilir kriter (ölçülmemiş performansı gerçekleşmiş gibi yazma). BR: ID | kural | ihlal davranışı | FR. UC: ID, ad, aktör, tetikleyici, ön/son koşul, temel akış, alternatif, istisna, FR/BR, kabul. Ekran: alan | bileşen/veri tipi | format/uzunluk | zorunlu | varsayılan | validasyon | hata mesajı | BR. TC: ID, FR/BR, amaç, ön koşul, veri, adımlar, beklenen, gerçekleşen, durum, kanıt. RTM: FR | BR | UC | ekran | TC | dosya/satır | durum. ADR: ID, problem, alternatifler, karar, gerekçe, dezavantaj. Mantıksal çerçeve 4x4: genel hedef, proje amacı, çıktılar, faaliyetler × müdahale mantığı, ölçülebilir göstergeler, doğrulama kaynakları, varsayımlar. Gantt, bütçe ve faaliyetler birbiriyle uyumlu.

## 8. Kod incelemesi sonrası beklenen çıktı
Önce `docs/` altında önerilen dosya planı, kaynak-gereksinim matrisi, mevcut durum ve eksikler, doğrulanması gereken sorular. Ardından kullanıcı onayıyla rapor bölümleri. Test önerileri: mükerrer TCKN, negatif fiyat, sahipsiz mülk, min>max, boş sonuç, bağlı müşteri silme, CRUD kalıcılığı, filtre+çıktı, varsa yeni mülk eşleşmesi. Test veri seti senaryoya göre sentetik; 100 müşteri/150 mülk/50 talep önceki opsiyonel öneri, zorunlu değil. Test kanıtı gerçek olmalı. GİB işe alım iddiası doğrulanmadı; akademik rapora veya proje hedeflerine dahil etme.

## 9. Kaynak ekleri
Aşağıda iki NotebookLM çıktısı değiştirilmeden eklenmiştir. Bunlar sohbetin temel girdileridir; içerdiği doğrudan alıntı ve resmi kriter iddiaları orijinal yönerge/ders kaydıyla doğrulanmalıdır. Önceliklendirmede yukarıdaki revizyonu kullan; resmi kaynak varsa onu esas al.

---
# EK A — NotebookLM ödev ve puanlama analizi

Bu analiz; ders yürütücüsü akademisyenin ders kayıtlarındaki vurguları, Gelir İdaresi Başkanlığı (GİB) uzman iş analistlerinin sınıfta sunduğu profesyonel standartlar ve yayımlanan resmi proje yönergesi ile şablon doküman sentezlenerek hazırlanmıştır.

---

### Standart Bir Ödev ile Maksimum Puan Alacak Ödev Arasındaki Temel Fark

* **Standart Bir Ödev:** Şablondaki başlıkları yapay zekâya genel ifadelerle doldurtur; sadece pozitif "Happy Path" senaryolarını yazar; veri tabanını birkaç statik alanla sınırlı tutar; butonların ve form alanlarının hata/istisna durumlarını ve doğrulamalarını atlar; ekranları süsler ancak iş kuralları ile gereksinimler arasında izlenebilirlik (Traceability) kuramaz.
* **Maksimum Puan Potansiyeline Sahip Ödev:** Uçtan uca çalışan gerçek bir MVP sunar; iş analizi disiplinini tam uygulayarak her gereksinimi ve iş kuralını benzersiz kodlarla (Unique ID) birbirine bağlar; negatif/istisnai senaryoları (servis kesintisi, mükerrer veri, sınır değer ihlalleri vb.) eksiksiz belgeler; dış servis entegrasyonlarını (Nüfus ve Vatandaşlık İşleri TCKN doğrulaması, Tapu Kadastro, Harita/Endeksa değerleme) mimariye yedirir; ve akademisyenin doğrudan baktığı **Mantıksal Çerçeve Matrisi (Logical Framework Matrix)** ile **Gantt/Kaynak Planlamasını** kusursuz kurgular.

---

### 1. Ödevin Gereklilikleri

Yönergeye göre teslim edilmesi gereken ana çıktılar, biçimsel koşullar ve kısıtlar şunlardır:

#### A. Teslim Paketleri ve Biçimsel Kısıtlar
Yönergede ekibin teslim edeceği çıktılar 3 ana paket ve 1 ek/ayrı bölüm olarak tanımlanmıştır:
1. **Gereksinim / Analiz ve Tasarım Dokümanı (Word / PDF - Tek Ana Rapor):** Proje genel bölümlerini, 4 temel modülün detaylı analizini, iş kurallarını, kullanım senaryolarını, ekran alanlarını, arayüz görsellerini ve servis/test verilerini kapsayan resmi doküman.
2. **Çalışan Prototip ve Canlı Veritabanı (Uygulama + SQL / Excel):** *"Tuşa basıldığında çalışan, veriyi gerçekten kaydedip güncelleyip silebilen (boş/sahte olmayan) uygulama/form ekranları ve ilişkisel tablolar."*
3. **Çizim ve Tasarım Görselleri (JPEG / PDF):** Uçtan uca iş akış şemaları ve ekran tasarımlarının (Mockup/Wireframe — Balsamiq, Draw.io veya Visio) dışa aktarılmış/ekran görüntüsü alınmış halleri.
4. **Test ve Açıklama Dokümanı (Ayrı Dosya veya Rapor İçi Bölüm):** Hangi test türlerinin hangi test araçlarıyla uygulanacağının açıklandığı bölüm.

#### B. Zorunlu Çekirdek Kapsam (Zorunlu MVP Senaryosu)
Yönergeye göre devasa veya süslü sistemlerden önce şu 4 adımlı akış uçtan uca çalıştırılmak zorundadır:
1. **İş Yeri Tanımı:** Emlak işletmesinin bilgilerinin (ad, yetki/yetkili, adres, iletişim vb.) tanımlanması.
2. **Müşteri 1 Kaydı:** Satıcı veya kiraya veren müşterinin kaydı (TCKN, ad-soyad, iletişim bilgileri vb.).
3. **Emlak Tanımı / Girişi:** Kaydedilen müşteriye ait kiralık ev/emlak kaydının ve özelliklerinin (emlak türü, m², oda sayısı, kat, kira/fiyat vb.) girilmesi.
4. **Müşteri 2 Kaydı ve Filtreli Arama:** İkinci (alıcı/kiracı) müşterinin kaydedilmesi, kriterlerle filtreli kiralık ev sorgusu yapılması ve uygun kaydın çıktısının alınabilmesi.

#### C. Kritik Yönerge İfadeleri
* *"Sizden beklenen mükemmel bir değil çalışan temel bir sistem olarak görünüyor."*
* *"Yapay zekâ, harita/çevre analizi veya endeks entegrasyonu gibi fikirler yalnızca temel MVP sorunsuz çalıştıktan sonra eklenmelidir."*
* *"Varsayımlar ve kısıtlar bölümü değerlendirmede doğrudan puan kriteridir."*
* *"Jüri rastgele seçim ve çapraz soru yapacağı için 4 kişi de tüm dokümana ve senaryolara hâkim olacak şekilde prova yapın."*

---

### 2. Puanlama Analizi: Resmî Kriterler vs. Saha ve Hoca Çıkarımları

#### Resmî / Yönergedeki Açık Kriterler
* **Canlı Çalışabilirlik:** Formların veritabanına gerçekten veri yazabilmesi, güncelleme ve silme yapabilmesi.
* **Zorunlu 4 Modülün Eksiksizliği:** İş Yeri, Müşteri, Emlak Tanımı, Emlak Arama & Çıktı modüllerinin standart şablona göre analizi.
* **Şablon Bütünlüğü:** Sürüm geçmişi, sözlük, roller, kısıtlar, Epic-Story-Task hiyerarşisi, FR, NFR, BR, UC, ekran alanları, arayüzler, akışlar, veri tabanı ve test bölümlerinin bulunması.

#### Akademisyen ve Jüri Perspektifinden Çıkarımlar (Puanın Kazanılacağı ve Kaybedileceği Yerler)
* **Akademisyen Gözü (Proje Yönetimi ve Mantıksal Tasarım):** Ders yürütücüsü akademisyen jüri deneyimlerini aktarırken *"300 sayfa projeye kimse bakamaz... Sadece mantıksal çerçeve matrisine bakarak çoğunu kabul ya da reddedebiliyorum. Gantt diyagramı, bütçe ve matris; şu üçünü karşılaştırdığımda iki dakikada dokunuşum olur"* demektedir. Raporun başında yer alacak 4x4 Mantıksal Çerçeve Matrisi (Genel Hedef, Proje Amacı, Çıktılar, Faaliyetler ile Göstergeler, Doğrulama Kaynakları ve Varsayımlar) projenin omurgasıdır.
* **İş Analizi Jürisi Gözü (GİB Ekibi):**
  * **İzlenebilirlik (Traceability):** BR kodlarının karşıladığı FR kodlarıyla açıkça eşleştirilmesi (BR-XXX-101 \\(\rightarrow\\) FR-XXX-103). ID'siz metin blokları doğrudan puan kırar.
  * **İstisnai ve Alternatif Senaryolar:** *"Başarılı senaryoyu (Happy Path) herkes yazar; sizleri öne çıkaracak kısım ne kadar alternatif ve istisnai senaryo öngörebildiğinizdir."*
  * **Varsayım ve Kısıtlar:** *"Varsayım ve kısıtınız var mı projenizin? Bunu yazacaksınız. Bu yoksa 0."*
  * **Bireysel Hâkimiyet (Çapraz Sorgu):** Sunum sırasında 4 kişiden rastgele birine soru sorulacak; *"Bunu arkadaş yaptı ben bilmiyorum"* diyen üye tüm grubun notunu düşürecektir.

---

### 3. Önem Derecesi (Tier List)

| Seviye | Kapsam / Unsurlar | Gerekçe ve Kaynak Dayanağı |
| :--- | :--- | :--- |
| **S+** (Vazgeçilmez / Kritik) | 1. 4 adımlı MVP'nin canlı çalışması (Kayıt, güncelleme, silme).<br>2. Proje Varsayımları ve Kısıtları (Genel & Modül bazlı).<br>3. Benzersiz Kodlama ve İzlenebilirlik (FR, NFR, BR, UC ID'leri).<br>4. Ekip üyelerinin sunumda çapraz sorulara tam hâkimiyeti. | Eksikliği doğrudan sıfır veya kalma riskidir. MVP çalışmazsa diğer eklemeler geçersiz sayılır. |
| **S** (Yüksek Not İçin Must-Have) | 1. Use Case'lerde detaylı Alternatif ve İstisnai Senaryolar.<br>2. Veri Tabanı ERD Şeması (PK, FK ilişkileri).<br>3. Ekran Alanları Tablosu (Veri tipleri, uzunluk sınırları, dinamik hata mesajları).<br>4. Uçtan Uca İş Akış Diyagramı (Açıkta uç bırakmayan).<br>5. 4x4 Mantıksal Çerçeve Matrisi (Logical Framework Matrix). | Jüriyi ve akademisyeni standart öğrenci seviyesinin çok üzerinde olduğunuza ikna eden profesyonel unsurlardır. |
| **A** (Yüksek Katma Değer) | 1. Dış Servis Entegrasyon Kurguları (NVİ TCKN doğrulama, Tapu/Kadastro, Endeksa, SMS/E-posta servisleri).<br>2. Test Dokümantasyonu (Örnek test verileri, pozitif/negatif test senaryoları).<br>3. Profesyonel Mockup Çizimleri (Balsamiq/Figma).<br>4. Rol ve Yetki Matrisi (CRUD bazlı). | Projeyi stajyer/aday iş analisti seviyesinden kıdemli analist seviyesine yükseltir. |
| **B** (Stratejik Ayrıştırıcılar) | 1. Gantt Şeması ve Kritik Yol (CPM/PERT) analizi.<br>2. Risk Yönetim Matrisi ve Azaltma Stratejileri.<br>3. Raporlama ve Filtreli PDF Çıktı Motoru.<br>4. Gelecek Geliştirmeler Yol Haritası (Yapay zekâ değerleme, harita ısı haritası). | Diğer grupların çoğunun akıl edemeyeceği, finale oynayan profesyonel dokunuşlardır. |
| **C** (Düşük Öncelikli Detaylar) | Renkli/süslü buton tasarımları, grafik temaları, CSS animasyonları. | İçerik ve iş kuralları zayıfken görselliğe ayrılan zaman puan getirmez. |
| **D** (Gereksiz Efor / Kapsam Genişlemesi) | Canlı ödeme sistemleri, online sanal POS, native iOS/Android mobil kodlama, harici yapay zekâ model eğitimi. | Yönergede açıkça kapsam dışı (Out-of-Scope) bırakılmıştır; MVP'yi riske atar. |

---

### 4. Gizli Fırsatlar (Düşük Efor - Yüksek Akademik Etki)

1. **4x4 Mantıksal Çerçeve Matrisi (Logical Framework):** Akademisyenin ders boyunca en çok durduğu ve *"Teknofest'te 300 sayfa projede sadece bu matrise, Gantt'a ve bütçeye bakarım"* dediği araçtır. Raporun 4. veya 5. bölümüne yerleştirilecek bu matris doğrudan en yüksek akademik etkiyi sağlar.
2. **Kurgusal Dış Servis Entegrasyonları (Mock Services):** Gerçek API yazmaya gerek olmadan dokümanda `SRV-01: NVİ TCKN Kimlik Doğrulama Servisi` ve `SRV-02: Tapu Kadastro Parsel Sorgu Servisi` gibi servis girdi-çıktılarını (Request/Response) tanımlamak. GİB analistleri sınıfta bunu yapan gruplarla yapmayanlar arasında "dağlar kadar fark olacağını" belirtmiştir.
3. **Mükerrer ve İlişkisel Kısıt BR Kuralları:** Basit bir emlak girişinde "Aynı TCKN ile kayıtlı müşterinin aynı ada/parsel/adres için mükerrer portföy kaydı girmesinin engellenmesi" gibi kurallar analitik düşünce göstergesidir.
4. **Ekran Alanları Tablosunda Dinamik Hata Mesajı Kolonu:** Form alanları tablosuna sadece "Zorunlu: Evet" yazmak yerine "Alan boş geçilirse görüntülenecek hata mesajı: 'Lütfen 11 haneli TCKN giriniz'" şeklinde tam kullanıcı mesajını yazmak.
5. **Gelecek Geliştirmeler (Future Scope) Bölümü:** Yetişmeyen veya kapsam dışı bırakılan fikirleri (Yapay zekâ değerleme, emlak endeksi entegrasyonu) "Gelecek Geliştirmeler" başlığında ID'li olarak sunmak.

---

### 5. Metodolojik Kalite ve Proje Yönetimi Araçlarının Uyarlanması

* **Mantıksal Çerçeve Matrisi (Logical Framework Matrix):** 4 satır (Genel Hedef, Proje Amacı, Çıktılar, Faaliyetler) ve 4 sütun (Müdahale Mantığı, Objektif Doğrulanabilir Göstergeler, Doğrulama Kaynakları, Varsayımlar) formatında hazırlanmalıdır.
* **Hiyerarşik İş Kırılımı (Epic – Story – Task):** 4 modül birer Epic (EPIC-01: İş Yeri Tanımı, EPIC-02: Müşteri Tanımı, EPIC-03: Emlak Portföy Tanımı, EPIC-04: Filtreli Arama & Raporlama) olarak tanımlanmalı; altlarına Story ve teknik/analiz Task'ları atanmalıdır.
* **Rol ve Sorumluluk Matrisi (RACI & Görev Paylaşımı):** Hem 4 öğrencinin dokümandaki sorumlulukları (Proje Yöneticisi, Kıdemli Analist, DB Tasarımcısı, UI/Test Sorumlusu) hem de yazılımdaki aktörlerin (Admin/Ofis Yöneticisi, Emlak Danışmanı, Kiracı/Alıcı Müşteri, Ev Sahibi) yetkileri net bir matriste sunulmalıdır.
* **Zaman ve Kritik Yol (Gantt & CPM):** MVP'nin teslimine kadarki 6 adımlı uygulama planı Gantt şeması ve faaliyet öncülleriyle modellenmelidir.
* **İş Kuralları ve İzlenebilirlik Matrisi:** Her BR kuralı, doğrudan etkilediği FR kodlarıyla çapraz eşleştirilmelidir.

---

### 6. İdeal Ödev ve Doküman Yapısı

Yönerge ve şablon dokümana göre oluşturulacak nihai rapor yapısı:

* **Kapak ve Doküman Künyesi:** Proje adı, Doküman Kodu (`EYP-ANALIZ-V1.0`), Sürüm, Ekip üyeleri ve rolleri.
* **1. Sürüm ve Değişiklik Yönetimi:** Versiyon, Değişiklik Tarihi, Yapan Kişi, Etkilenen ID'ler (FR/BR), Değişiklik Özeti.
* **2. Sözlük ve Kısaltmalar:** MVP, FR, NFR, BR, UC, TCKN, ERD, WBS, API tanımları.
* **3. Proje Rolleri ve Yetki Matrisi:**
  * 3.1. Proje Ekibi Görev Dağılımı (4 üye).
  * 3.2. Sistem İçi Kullanıcı Rolleri ve CRUD Yetki Matrisi.
* **4. Amaç, Kapsam, Mevcut Durum ve Hedefler:**
  * 4.1. Dokümanın Amacı & 4.2. Mevcut Durum ve Gerekçe.
  * 4.3. Kapsam İçi (In-Scope MVP) ve Kapsam Dışı (Out-of-Scope) Tablosu.
  * 4.4. Proje Mantıksal Çerçeve Matrisi (4x4 Logical Framework).
* **5. Genel Varsayımlar ve Kısıtlar (VK-01...):** Süre, teknoloji, mevzuat kısıtları.
* **6. Hiyerarşik İş Kırılımı (Epic – Story – Task Tablosu):** Modül, kullanıcı hikayesi ve alt işler.
* **7. Sistem Geneli Fonksiyonel Olmayan Gereksinimler (NFR-GEN-01...):** Performans (<1 sn), Güvenlik (HTTPS, hash), Veri Bütünlüğü.
* **8. Modül Bazlı Detaylı Analiz (4 Temel Modül İçin Ayrı Ayrı Tekrarlanacak):**
  * *Modül 1: İş Yeri Tanımı Modülü*
  * *Modül 2: Müşteri Tanımı Modülü*
  * *Modül 3: Emlak Tanımı ve Giriş Modülü*
  * *Modül 4: Emlak Arama, Filtreleme ve Çıktı Modülü*
  * *(Her modülün alt başlıkları: 8.X.1 Modül Kısıt ve Varsayımları & Erişim Adımları, 8.X.2 User Story, 8.X.3 FR Fonksiyonel Gereksinimler, 8.X.4 Modüle Özel NFR, 8.X.5 BR İş Kuralları ve İzlenebilirlik, 8.X.6 Kullanım Senaryoları [Başarılı, Alternatif, İstisnai], 8.X.7 Ekran Alanları Tablosu [Bileşen tipi, format, kısıt, zorunluluk, hata mesajı], 8.X.8 Mockup / Wireframe Görselleri)*.
* **9. Uçtan Uca İş Akış Şeması (Workflow):** Draw.io/Visio ile çizilmiş, karar düğümleri içeren genel sistem akışı.
* **10. Veri Tabanı Yapısı, Servis ve Entegrasyonlar:**
  * 10.1. ERD Şeması ve Tablo Detayları (`TBL_ISYERI`, `TBL_MUSTERI`, `TBL_EMLAK`, `TBL_KULLANICI`).
  * 10.2. Servis Kataloğu (Girdi/Çıktı parametreleri).
* **11. Test Yönetimi ve Test Verileri:**
  * 11.1. Test Kullanıcıları ve Rolleri.
  * 11.2. Pozitif ve Negatif Test Senaryoları / Test Veri Seti.
  * 11.3. Test Türleri ve Araçları (Manuel Test, Postman, SQL Bütünlük Testi).
* **12. Gelecek Geliştirmeler (GEL-01...):** Faz-2 önerileri (AI değerleme, Harita CBS katmanı).

---

### 7. Hatalar ve Riskler (Puan Kaybettiren Tuzaklar)

1. **Çalışmayan / Sahte Veritabanı:** Formun görünürde olması ancak butona basıldığında veriyi veritabanına kaydetmemesi (Doğrudan değerlendirme dışı kalma sebebi).
2. **Sadece Başarılı Senaryoya (Happy Path) Odaklanmak:** Kullanıcı yanlış TCKN girdiğinde, zorunlu alanı boş bıraktığında veya veritabanı çöktüğünde sistemin ne yapacağını yazmamak.
3. **İlişkisiz ve ID'siz Gereksinim Yazımı:** FR ve BR kodları kullanmadan paragraf şeklinde düz yazı yazmak.
4. **Varsayımlar ve Kısıtlar Bölümünü Boş Bırakmak / Yüzeysel Geçmek:** Sınıfta jürinin doğrudan "Yoksa 0" dediği alandır.
5. **Grupta Rol Dağılımının Kopuk Olması:** Sunumda jüri bir üyeyi seçip *"Bu modüldeki istisnai senaryoda veritabanı ne dönüyor?"* diye sorduğunda cevap verilememesi.
6. **Kapsam Genişlemesine (Scope Creep) Kapılmak:** MVP'deki temel kiralık ev arama/çıktı akışı oturmadan yapay zekâ veya karmaşık grafiklerle uğraşarak çekirdeği yetiştirememek.

---

### 8. Önceliklendirilmiş Çalışma Stratejisi ve Teslim Kontrol Listesi

#### 4 Aşamalı Çalışma Planı

```
[Faz 1: Çekirdek Kilidi & DB]  --->  [Faz 2: Analiz & Kodlu İskelet]  --->  [Faz 3: Prototip & Çıktı]  --->  [Faz 4: Konsolidasyon & Prova]
• 4 kişilik görev dağılımı          • FR, NFR, BR kodlaması             • Çalışan formlar (CRUD)            • Tek raporda birleştirme
• 4 tablonun SQL kurgusu           • Alternatif/İstisnai Use Case'ler   • SQL canlı veri kaydı             • Mantıksal Çerçeve Matrisi
• Kapsam sınırı (MVP kuralı)        • Ekran alanları ve Mockup'lar       • Arama filtresi & Çıktı motoru    • Çapraz soru-cevap provası
```

* **1. Aşama (1-2. Gün): Veritabanı ve Kapsamın Kilitlenmesi:** 4 tablonun (İş Yeri, Müşteri, Emlak, Kullanıcı) PK/FK yapısını kurun. Veritabanını ayağa kaldırın.
* **2. Aşama (3-4. Gün): Analiz Omurgasının Yazılması:** Şablon üzerinden 4 modül için FR, BR, UC (Happy + Negatif senaryolar) ve Ekran Alanları tablolarını tamamlayın. Balsamiq ile ekranları çizin.
* **3. Aşama (5. Gün): Çalışan Prototip:** Web veya masaüstü basit bir arayüzle (Python/Streamlit, C# Form, PHP/Nodejs veya Access/Excel VBA) verileri formdan girip kaydeden, güncelleyen ve listeleyen MVP'yi bağlayın. Arama ekranından filtreli çıktıyı (PDF/Yazıcı formatı) alın.
* **4. Aşama (6. Gün): Rapor Birleştirme, Mantıksal Matris ve Prova:** Raporu tek bir formatta toplayın; Mantıksal Çerçeve Matrisini ve Gantt'ı ekleyin. Ekip olarak çapraz senaryo provası yapın.

---

#### Teslim Öncesi Kritik Kontrol Listesi

- [ ] **Canlı Doğrulama:** 1. İş yeri, 2. Müşteri (Ev sahibi), 3. Kiralık ev kaydı ve 4. Müşteri (Kiracı) kaydı girilip arama ekranında filtrelenerek sonuç çıktısı başarıyla alınıyor mu?
- [ ] **İzlenebilirlik Kontrolü:** Rapordaki tüm BR iş kuralları en az bir FR fonksiyonel gereksinimiyle ID bazında eşleştirilmiş mi?
- [ ] **Use Case Kapsamı:** Her modülde Başarılı Senaryoya ek olarak en az bir Alternatif ve iki İstisnai Senaryo (boş alan, hatalı format, servis hatası) yazılmış mı?
- [ ] **Varsayımlar ve Kısıtlar:** Hem genel bölümde (Bölüm 5) hem de modül içlerinde (Bölüm 8.X.1) açıkça listelenmiş mi?
- [ ] **Servis ve Test Bölümleri:** Servis girdi/çıktı tablosu ile test kullanıcıları ve test senaryoları tablosu doldurulmuş mu?
- [ ] **Ekip Provası:** Gruptaki her bir üye, diğer üyelerin hazırladığı bölümlere ve iş kurallarına jürinin önünde takılmadan cevap verebilecek düzeyde hâkim mi?

---

🎯 İsterseniz bir sonraki adımda, şablona tam uyumlu ve tüm benzersiz ID eşleştirmelerini (FR/BR/NFR/UC) içeren **"4 Modüllük Gereksinim ve Analiz Dokümanı Taslağını"** doğrudan doldurmaya başlayabiliriz.
---
# EK B — NotebookLM ürün ve fonksiyon kılavuzu

### Geliştirici Ekibine Hoş Geldin: Emlak Yönetim Platformu (EYP) Kapsam ve Fonksiyon Kılavuzu

Bu kılavuz; ekibe yeni katılan bir geliştiricinin mimariyi, iş akışlarını, veri yapısını ve kısıtları hiçbir soru işareti kalmayacak şekilde kavraması için hazırlanmıştır. Doğrudan ürünün kendisine, iş mantığına ve fonksiyonel gereksinimlerine odaklanmaktadır.

---

### 1. Tam Olarak Nasıl Bir Yazılım Geliştiriyoruz?

**Emlak Yönetim Platformu (EYP)**; bir veya birden fazla emlak işletmesinin (ofisinin) portföyünü, mülk sahiplerini (satıcı/kiraya veren), talep sahibi alıcı/kiracı müşterilerini ve bu iki taraf arasındaki eşleştirme süreçlerini dijitalleştiren **veri odaklı bir operasyonel yönetim yazılımıdır**.

Yazılım; "göstermelik" veya sahte ekranlardan ibaret bir tasarım değil; arka planda ilişkisel bir veritabanı (RDBMS) bulunan, ön yüzden girilen verileri doğrulayarak kaydeden, güncelleyen, listeleyen ve filtreli sorgulama sonucunda rapor/çıktı üretebilen **canlı ve çalışan bir operasyonel araçtır**.

---

### 2. Projenin Amacı ve Çözdüğü Gerçek Hayat Problemi

* **Mevcut Durum ve Problem:** Emlak ofisleri müşteri taleplerini, mülk detaylarını ve ev sahibi iletişim bilgilerini çoğunlukla ajandalarda, dağınık Excel tablolarında ya da mesajlaşma geçmişlerinde tutmaktadır. Bu durum; mükerrer kayıt girişine, aranan kriterdeki bir evin dakikalarca bulunamamasına, veri kayıplarına ve müşteri aradığında anında doğru bilgi verilememesine yol açmaktadır.
* **Projenin Amacı:** Emlak danışmanının bir müşteriden gelen kiralık/satılık portföyü tüm teknik detaylarıyla sisteme girmesini; kapıdan giren ikinci bir müşterinin kriterlerine (oda sayısı, bütçe, m² vb.) göre bu portföyü anında filtreleyip listelemesini ve resmi bir portföy çıktısı alarak süreci hızlandırmasını sağlamaktır.

---

### 3. Hedef Kullanıcılar ve Sistemdeki Aktörler

Kaynaklar doğrultusunda sistemde iki ana aktör grubu bulunur:

#### Birincil Sistem Aktörleri (İç Kullanıcılar - Operatörler)
1. **Ofis Yöneticisi / Admin:** İş yerinin resmi bilgilerini tanımlayan, sisteme emlak danışmanlarını ekleyen ve tüm portföy üzerinde tam yetkiye (CRUD) sahip üst kullanıcı.
2. **Emlak Danışmanı (Saha Çalışanı):** Sisteme müşteri (ev sahibi veya kiracı/alıcı) kaydeden, emlak girişi yapan, filtreli arama yapıp çıktı alan operasyonel kullanıcı.

#### İkincil Varlıklar / Dış Aktörler (Sistemde Verisi Tutulan Müşteriler)
3. **Satıcı / Kiraya Veren Müşteri (Ev Sahibi):** Mülkünü emlakçıya emanet eden, iletişim ve kimlik bilgileri emlak kaydıyla ilişkilendirilen müşteri.
4. **Alıcı / Kiracı Müşteri:** Belli kriterlerde mülk arayan, sistemde kayıt altına alınıp arama kriterleriyle eşleştirilen müşteri.

---

### 4. Sistemin Temel Modülleri ve İşlevleri

Sistem hiyerarşik olarak 4 ana çekirdek modülden (Epic) meydana gelir:

```
[EYP Platformu]
   ├── 1. İş Yeri Tanımı Modülü (İşletme Kimlik & Parametreler)
   ├── 2. Müşteri Tanımı Modülü (Ev Sahibi / Alıcı-Kiracı Profilleme)
   ├── 3. Emlak Tanımı ve Giriş Modülü (Mülk Özellikleri & Müşteri Bağlantısı)
   └── 4. Emlak Arama, Filtreleme ve Çıktı Modülü (Sorgulama & Portföy Fişi)
```

1. **İş Yeri Tanımı Modülü:** Yazılımı kullanacak emlak işletmesinin ticari unvanı, yetki belge numarası, vergi dairesi/no, adres ve kurumsal iletişim bilgilerinin tanımlandığı ve sistem genel parametrelerinin belirlendiği modüldür.
2. **Müşteri Tanımı Modülü:** Müşterilerin TCKN, ad-soyad, telefon, e-posta, adres ve müşteri tipi (Ev Sahibi/Kiracı) bazında kaydedildiği, güncellendiği ve listelendiği modüldür.
3. **Emlak Tanımı / Giriş Modülü:** Kayıtlı bir müşteriye bağlanarak mülkün türü (Konut/İş Yeri), kullanım durumu (Kiralık/Satılık), m², oda sayısı, bulunduğu kat, bina yaşı, ısıtma tipi ve kira/satış bedeli gibi niteliklerinin sisteme işlendiği modüldür.
4. **Emlak Arama, Filtreleme ve Çıktı Modülü:** Kayıtlı portföy havuzu içerisinde çoklu kriterlere (kiralık/satılık, il/ilçe, fiyat aralığı, oda sayısı) göre anlık sorgulama yapan, sonuçları listeleyen ve eşleşen ilanın detaylı çıktısını (PDF / Yazdırılabilir Format) üreten modüldür.

---

### 5. Modüller Arası Etkileşim ve Veri Akışı

Modüller birbirinden bağımsız adalar değildir; tam bir veri akış zinciri oluştururlar:

```
+-------------------+       +---------------------+
|  1. İŞ YERİ       |       |  2. MÜŞTERİ         |
|  (Ofis Tanımı)    |       |  (Ev Sahibi Kaydı)  |
+---------+---------+       +----------+----------+
          |                            |
          |       Bağlantı (FK)        |
          +------------+---------------+
                       |
                       v
            +---------------------+
            |  3. EMLAK GİRİŞİ    | <--- Mülk, kayıtlı müşteriye bağlanır.
            |  (Portföy Havuzu)   |
            +----------+----------+
                       |
                       | Arama / Eşleştirme
                       v
            +---------------------+       +---------------------+
            |  4. EMLAK ARAMA     | <---> | 2. MÜŞTERİ          |
            |  (Filtre & Çıktı)   |       | (Kiracı / Alıcı)    |
            +---------------------+       +---------------------+
```

* **İş Yeri \\(\rightarrow\\) Kullanıcı ve Müşteri:** Tüm işlemler o emlak ofisinin kimliği altında gerçekleşir.
* **Müşteri \\(\rightarrow\\) Emlak:** Bir emlak kaydı tek başına havada kalamaz; sistemde önceden kayıtlı bir müşteriye (Ev Sahibi / Müşteri 1) yabancı anahtar (FK) ile bağlanmak zorundadır.
* **Emlak \\(\rightarrow\\) Arama & İkinci Müşteri:** Arama modülü doğrudan Emlak tablosunu sorgular; bulunan portföy, arayan Müşteri 2 (Kiracı/Alıcı) ile eşleştirilir ve işlem tamamlanır.

---

### 6. Kullanıcı Sistemi Baştan Sona Nasıl Kullanacak? (Adım Adım Gerçek Hayat MVP Senaryosu)

Sistemin çalışmasını doğrulamak için yönergede belirlenen 4 adımlı çekirdek senaryo uygulanır:

* **Adım 1: İş Yeri Kurulumu:** Danışman veya yönetici sisteme girer. `İş Yeri Tanımı` ekranından ofisin adını ("Gazi Gayrimenkul"), yetki belgesini ve adresini girip kaydeder.
* **Adım 2: Ev Sahibinin Kaydedilmesi (Müşteri 1):** Ofise evini kiraya vermek isteyen "Ahmet Yılmaz" gelir. Danışman `Müşteri Tanımı` ekranını açar; TCKN, ad-soyad, telefon ve müşteri tipini ("Kiraya Veren / Ev Sahibi") girerek kaydeder. Sistem bir `Musteri_ID` üretir.
* **Adım 3: Kiralık Evin Portföye Girilmesi:** Ahmet Bey'in Çankaya'daki 3+1, 120 m², 3. kat, kombili ve 25.000 TL kira bedelli dairesi `Emlak Tanımı` ekranından girilir. Portföy sahibi olarak listeden "Ahmet Yılmaz" seçilir ve kaydedilir.
* **Adım 4: Kiracı Kaydı ve Filtreli Arama (Müşteri 2):** Ofise kiralık daire arayan "Ayşe Demir" gelir. Danışman önce Ayşe Hanım'ı "Kiracı / Aday" olarak sisteme kaydeder. Ardından `Emlak Arama & Çıktı` ekranına geçer; filtre alanlarından **İşlem: Kiralık**, **Oda Sayısı: 3+1**, **Maksimum Fiyat: 30.000 TL** kriterlerini seçip **"Ara"** butonuna basar. Sistem Ahmet Bey'in dairesini sonuç tablosunda listeler. Danışman **"Çıktı Al / Portföy Fişi"** butonuna basarak mülk detaylarını ve ofis antetini içeren çıktıyı üretir.

---

### 7. Veri Modeli ve Varlıklar Arası İlişkiler (Entities & Attributes)

Sistem ilişkisel bir veritabanı üzerinde 4 temel tabloyla çalışır:

```
+------------------+         +--------------------+
|   TBL_ISYERI     |         |    TBL_MUSTERI     |
+------------------+         +--------------------+
| PK Isyeri_ID     |         | PK Musteri_ID      |
|    Unvan         |         |    TCKN (Unique)   |
|    Yetki_Belge_No|         |    Ad_Soyad        |
|    Telefon       |         |    GSM             |
|    Eposta        |         |    Eposta          |
|    Adres         |         |    Musteri_Tipi    |
+--------+---------+         |    Durum           |
         |                   +---------+----------+
         | 1:N                         | 1:N
         |                             |
         +--------------+--------------+
                        |
                        v
              +-------------------+
              |    TBL_EMLAK      |
              +-------------------+
              | PK Emlak_ID       |
              | FK Musteri_ID     | (Mülk Sahibi)
              | FK Isyeri_ID      |
              |    Ilan_Basligi   |
              |    Islem_Turu     | (Kiralık / Satılık)
              |    Emlak_Tipi     | (Daire, Dükkan vb.)
              |    Oda_Sayisi     |
              |    Net_Metrekare  |
              |    Bulundugu_Kat  |
              |    Fiyat          |
              |    Durum          | (Aktif / Kiralandı / Pasif)
              |    Adres_Il_Ilce  |
              +-------------------+
```

#### Ek Destekleyici Tablo (Sistem Kullanıcıları):
* `TBL_KULLANICI`: Sisteme login olan personellerin bilgilerini tutar (`Kullanici_ID`, `Kullanici_Adi`, `Sifre_Hash`, `Rol`, `Isyeri_ID`).

---

### 8. Temel İş Kuralları, Doğrulamalar ve İstisnai Durumlar

GİB standartlarına göre her kural benzersiz bir `BR` kodu taşır ve ilgili ekran davranışıyla eşleşir:

#### İş Kuralları (Business Rules)
* **BR-MUS-01 (TCKN Doğrulaması):** Müşteri TCKN alanı tam 11 sayısal karakter olmalıdır; eksik, fazla veya alfabetik giriş engellenmelidir.
* **BR-MUS-02 (Mükerrer Müşteri Engeli):** Veritabanında aynı TCKN ile kayıtlı aktif bir müşteri varsa sistem ikinci kaydı reddetmeli ve uyarı vermelidir.
* **BR-EML-01 (Pozitif Değer Doğrulaması):** Emlak m² ve Fiyat/Kira alanları 0'dan büyük pozitif sayısal değer olmak zorundadır (Negatif veya 0 girilemez).
* **BR-EML-02 (Geçmiş Tarih Engeli):** Portföy giriş veya sözleşme bitiş tarihi günün tarihinden geriye dönük seçilemez.
* **BR-EML-03 (Zorunlu Mülk Sahibi İlişkisi):** Müşteri seçimi yapılmadan emlak portföyü veritabanına kaydedilemez.
* **BR-ARM-01 (Filtre Uyumluluğu):** Minimum fiyat filtresi, maksimum fiyat filtresinden büyük olamaz.

#### İstisnai ve Alternatif Senaryolar (Exception Handling)
Sistem yalnızca başarı akışını değil, şu hataları da yakalamak zorundadır:
1. **Eksik Zorunlu Alan:** Kullanıcı zorunlu bir alanı (örn. Telefon veya Fiyat) boş geçtiğinde sistem işlemi durdurur, ilgili alanı kırmızı çerçeveye alır ve altına dinamik hata mesajı yazar.
2. **Kriterlere Uygun Kayıt Bulunamaması:** Arama modülünde girilen filtrelere uyan mülk yoksa boş beyaz ekran yerine *"Aradığınız kriterlere uygun portföy bulunamadı. Lütfen filtre aralığınızı genişletiniz"* uyarısı gösterilir.
3. **Veritabanı / Servis Kesintisi:** Kayıt anında veritabanı bağlantısı koparsa kullanıcıya teknik hata kodu yerine *"Sistem kaynaklı geçici bir hata oluştu, kaydınız tamamlanamadı. Lütfen tekrar deneyiniz"* mesajı iletilir.
4. **İşlemden Vazgeçme (Alternatif Akış):** Kullanıcı form doldururken "İptal" veya pencere kapatma (X) butonuna basarsa girilen veriler belleğe/veritabanına yazılmadan önceki liste ekranına dönülür.

---

### 9. Hangi Ekranlar Bulunacak ve Neler Yapılabilecek?

Yazılımda yer alacak temel ekranlar ve bileşenleri şunlardır:

| Ekran Adı | Ekrandaki Bileşenler ve Alanlar | Yapılabilecek İşlemler |
| :--- | :--- | :--- |
| **1. İş Yeri Tanım Ekranı** | Unvan, Yetki Belge No, Vergi No, GSM, Adres, "Kaydet/Güncelle" Butonu | İşletme kurumsal bilgilerini girme, düzenleme ve kaydetme. |
| **2. Müşteri Yönetim Ekranı** | TCKN, Ad, Soyad, Telefon, E-posta, Müşteri Tipi (Ev Sahibi/Kiracı Dropdown), Müşteri Listeleme Tablosu | Yeni müşteri ekleme, mevcut müşteriyi güncelleme, arama ve durumunu aktif/pasif yapma. |
| **3. Emlak Tanım / Giriş Ekranı** | Müşteri Seçim Dropdown'ı, İlan Başlığı, İşlem Türü (Kiralık/Satılık), Fiyat (₺), Net m², Oda Sayısı, Kat, "Portföye Ekle" Butonu | Müşteriye bağlı mülk girişi yapma, mülk özelliklerini tanımlama ve kaydetme. |
| **4. Emlak Arama ve Çıktı Ekranı** | Filtre Çubuğu (İşlem Türü, Fiyat Min-Max, Oda Sayısı), Sonuç Listeleme Grid'i, "Filtrele" Butonu, "Rapor Al / Yazdır (PDF)" Butonu | Portföyde filtreli sorgulama yapma, sonuçları listeleme, seçilen ilanın özet portföy fişini dışa aktarma. |

---

### 10. Sistemin Kapsam Analizi

Dokümantasyon ve geliştirme kargaşasını önlemek adına kapsam sınırları kesin olarak çizilmiştir:

```
+------------------------------------------+------------------------------------------+
|          KAPSAM İÇİ (In-Scope / MVP)     |       KAPSAM DIŞI (Out-of-Scope)         |
+------------------------------------------+------------------------------------------+
| • İş Yeri, Müşteri ve Emlak CRUD         | • Canlı Kredi Kartı / Sanal POS Ödemesi  |
| • Kiralık/Satılık filtreli arama motoru  | • Canlı NVİ / Tapu Kadastro Web Servisi  |
| • İlişkisel veritabanı kayıt bütünlüğü   | • iOS / Android native mobil mağaza app  |
| • Basit yazdırma / PDF portföy çıktısı   | • Canlı SMS / Otomatik e-posta gönderimi |
| • Giriş validasyonları ve hata yönetimi  | • Çok şubeli holding konsolidasyonları   |
+------------------------------------------+------------------------------------------+
```

---

### 11. Zorunlu MVP ile Opsiyonel Geliştirmeler Arasındaki Fark

* **Zorunlu Çekirdek MVP:** "İş Yeri Tanımı \\(\rightarrow\\) Müşteri 1 \\(\rightarrow\\) Kiralık Ev Girişi \\(\rightarrow\\) Müşteri 2 ve Filtreli Arama/Çıktı" adımlarının hatasız ve veritabanına canlı yazarak çalışmasıdır. Bu akış çalışmıyorsa sistem başarısız kabul edilir.
* **Opsiyonel / İleri Seviye Eklentiler (Faz-2 Vizyonu):** Temel MVP ayağa kalktıktan sonra sisteme katma değer sağlamak üzere dokümanda ve arayüzde kurgulanabilecek özelliklerdir:
  * *Yapay Zekâ ve Değerleme Entegrasyonu:* Girilen adrese göre bölgedeki ortalama metrekare kira bedelini tahmin eden algoritma kurgusu.
  * *Harita ve Çevre Analizi:* Mülkün konumuna göre en yakın metro, okul veya hastane mesafelerini getiren görsel harita katmanı.
  * *Otomatik Eşleştirme Motoru:* Yeni bir kiralık portföy girildiğinde, sistemde arayışı olan kiracı adaylarına otomatik öneri üretilmesi.

---

### 12. Nihai Ürün Tamamlandığında Ortaya Çıkacak Uygulama

Tüm süreç tamamlandığında elimizde şu niteliklere sahip bir ürün olacaktır:
* Bir emlak danışmanının sabah ofise geldiğinde tarayıcısından açtığı,
* Kendi ofis parametreleri altında müşteri portföyünü yönettiği,
* Yeni gelen bir ev sahibini ve kiralık dairesini 1 dakika içinde sisteme kaydedebildiği,
* Telefonla veya kapıdan gelen kiracı adayının isteklerini filtre ekranına girip saniyeler içinde uygun daireyi bulduğu,
* Tek bir butona basarak müşteriye verebileceği profesyonel portföy çıktısını alabildiği,
* Geçersiz veya hatalı veri girişine izin vermeyen, **uçtan uca çalışan kompakt ve profesyonel bir Emlak Yönetim Platformu**.

---

### 13. Kaynak Ayrımı: Doğrudan Kaynak Verileri, Çıkarımlar ve Belirsiz Noktalar

* **Kaynaklarda Doğrudan Belirtilen Kesin Noktalar:**
  * 4 adımlı çekirdek MVP senaryosu ve 4 zorunlu modül.
  * Her modülde FR, NFR, BR, UC, Ekran Alanları ve Arayüz bulunması zorunluluğu.
  * Veritabanının canlı çalışması ve butonlara basıldığında gerçek verinin kaydedilip silinebilmesi.
  * Kodlama standartları (FR-XXX-101, BR-XXX-101) ve izlenebilirlik kuralı.
* **Geliştirici Perspektifinden Yapılan Mantıksal Çıkarımlar:**
  * Emlak tablosunun `Musteri_ID` ile ilişkilenmesi (GİB uzmanının pet-müşteri örneğinde vurguladığı veri bütünlüğü kuralından türetilmiştir).
  * Arama filtresinde minimum değerin maksimum değerden büyük olamayacağı kuralı.
* **Belirsiz / Ekip İçi Kararla Netleşecek Noktalar:**
  * *Teknoloji Yığını (Tech Stack):* Kaynaklar teknoloji seçimini serbest bırakmıştır (Web tabanlı Python/Streamlit, masaüstü C# Form, PHP veya Access kullanılabilir).
  * *Kimlik Doğrulama Kapsamı:* Detaylı bir Login/Yetkilendirme sistemi mi kurulacağı yoksa kullanıcı rollerinin form üzerinden simüle mi edileceği varsayımlar bölümünde netleştirilmelidir.

---

🎯 Bir sonraki adımda, bu fonksiyonel mimarinin veritabanı şemasını (**SQL CREATE TABLE betikleri ve örnek veri seti**) mı oluşturalım, yoksa şablona birebir oturacak **BR ve FR kodlu gereksinim listesini** mi detaylandıralım?