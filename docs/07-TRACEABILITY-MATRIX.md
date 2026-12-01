# İzlenebilirlik matrisi — başlangıç

| Kaynak ID | FR / BR / UC | Ekran ve kod | Test | Durum / kanıt |
|---|---|---|---|---|
| AK-01 | TBD | `/panel/isyeri`, `/panel/musteriler`, `/panel/emlaklar`, `/panel/arama`; ilgili `web/src/modules/` | TBD | Kodda parçalar mevcut; uçtan uca doğrulanmadı |
| AK-02 | TBD | Uygulanmaz | Doküman incelemesi TBD | Tamamlanma TBD |
| AK-03 | TBD | Dört modülün şema, action ve ekranları | TBD | Ayrıntılı eşleştirme eksik |
| AK-04 | TBD | `db/01_schema.sql`, `db/02_rls.sql` | TBD | Şema kodda mevcut; uygulanan DB TBD |

Bu tablo örnek kapsamdır; mevcut kod yorumlarındaki FR/BR/UC kimlikleri doğrulanmadan buraya atanmamıştır.

| Kaynak | İlişkili kod | Şablon / kanıt durumu |
|---|---|---|
| GİB vaka: iş yeri | `web/src/modules/isyeri/actions.ts:19`, `schema.ts:7` | Bölüm 8; çalıştırılmadı |
| GİB vaka: müşteri | `web/src/modules/musteri/actions.ts:55`, `schema.ts:9` | Bölüm 8; çalıştırılmadı |
| GİB vaka: müşteriye bağlı kiralık emlak | `db/01_schema.sql:124`, `web/src/modules/emlak/actions.ts:59` | Bölüm 8 ve 10; çalıştırılmadı |
| GİB vaka: filtre ve çıktı | `web/src/modules/arama/queries.ts:22`, `web/src/app/panel/arama/page.tsx:117` | Bölüm 8 ve 9; çalıştırılmadı |
| GİB vaka: user story, test türü/araçları, JPEG/PDF çizimler | Şablon 8, 9 ve 11 | Gerçek teslim kanıtı TBD |
