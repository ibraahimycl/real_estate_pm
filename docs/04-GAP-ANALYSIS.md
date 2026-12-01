# Fark analizi — ön bulgular

| ID | Bulgu | Kanıt ve sınır | Öncelik |
|---|---|---|---|
| GAP-01 | Uçtan uca MVP çalışması kanıtlanmadı | README iddiası var; güvenli veritabanında gerçek kayıt, düzenleme, silme, filtre ve çıktı test edilmedi | P0 |
| GAP-02 | Arama minimum/maksimum tutarlılığı | `web/src/modules/arama/schema.ts:48` parametreleri ayrı okur; diğer katmanlarda kontrol olup olmadığı TBD | P0 |
| GAP-03 | Şablon yetkisi ve resmî kriterler | Kaynak kökeni, sayfalar ve özgün yönerge ile eşleşme TBD | P0 |
| GAP-04 | Akademik izlenebilirlik | Kod yorumlarındaki ID'lerin FR–BR–UC–test eşleşmesi ve kapsamı TBD | P0 |
| GAP-05 | Temiz kurulum | Zod doğrudan bağımlılık değil; kilit dosyasında mevcut. Derleme etkisi TBD | P1 |
| GAP-06 | TCKN kuralı | `musteri/schema.ts:9` biçim kontrolü; alanın zorunluluğu ve kontrol basamağı gereği kaynakla teyit edilmeli | P1 |
| GAP-07 | Kapsam uyuşmazlığı | Bağlam iç operasyon odaklı; kodda halka açık ilan ve hesap ekranları var. Akademik kapsam kararı TBD | P1 |

Eksik kanıt, özelliğin çalışmadığı anlamına gelmez. Doğrulanmamış öneriler zorunlu iş kuralı sayılmaz.

GAP-03 güncelleme: GİB vaka metni `doc_sent_by_tuce.docx` içinde tespit edildi; bağımsız özgünlük ve hocanın resmî puanlama cetveli hâlâ TBD. Projeye uyarlanmış şablonun 12 bölümü 02 dosyasında çıkarıldı.

GAP-08: `arama/queries.ts:65` sorgu hatasını incelemeden boş dizi/sıfır sayıya düşürür; `panel/arama/page.tsx:65` bunu uygun kayıt yok diye sunabilir. GAP-09: arama kaydı yazımı `try/catch` ile engellenmeden devam ederken aynı sayfa kayıt yapıldığını iddia eder; gerçek başarısızlık davranışı test edilmedi. GAP-10: `karsilanamayan_talepler` arama sayısını gruplar; tekil müşteri/talep sayısı olarak tanımlanmamalıdır. GAP-11: şablondaki örnek rol yetkileri gerçek RLS ile aynı varsayılmamalıdır.
