// Bağımsız, yalnızca okuma amaçlı şema testleri. Canlı veritabanı kullanılmaz.
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../../web');
const ts = require(path.join(root, 'node_modules/typescript'));
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (request.startsWith('@/')) request = path.join(root, 'src', request.slice(2));
  return originalResolve.call(this, request, parent, ...rest);
};
require.extensions['.ts'] = (mod, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  mod._compile(ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.CommonJS, esModuleInterop: true}}).outputText, filename);
};
const { isyeriSemasi } = require(path.join(root, 'src/modules/isyeri/schema.ts'));
const { musteriSemasi } = require(path.join(root, 'src/modules/musteri/schema.ts'));
const { emlakSemasi } = require(path.join(root, 'src/modules/emlak/schema.ts'));
const { talepSemasi } = require(path.join(root, 'src/modules/talep/schema.ts'));
const { filtreyiOku } = require(path.join(root, 'src/modules/arama/schema.ts'));
const { odaSayisiGecerli, odaBirlestir } = require(path.join(root, 'src/lib/oda.ts'));
const office = {unvan:'Örnek Emlak',yetkili_ad:'Deniz Örnek',vergi_dairesi:null,vergi_no:null,adres:'Örnek Mahallesi No 1',il:'Ankara',ilce:'Çankaya',telefon:'05000000001',faks:null,eposta:'ofis@example.com',web_sitesi:null};
const customer = {ad:'Deniz',soyad:'Örnek',tckn:null,eposta:'deniz@example.com',cep_telefon:'05000000002',ev_telefon:null,il:'Ankara',ilce:'Çankaya',adres:null,notlar:null};
const property = {sahip_profil_id:'00000000-0000-4000-8000-000000000001',baslik:'Örnek kiralık daire',aciklama:null,islem_turu:'kiralik',emlak_turu:'daire',durum:'aktif',fiyat:25000,aidat:0,depozito:null,m2_brut:120,m2_net:100,oda_sayisi:'3+1',bulundugu_kat:2,bina_kat_sayisi:5,bina_yasi:10,isinma_turu:'dogalgaz_kombi',banyo_sayisi:null,esyali:false,asansor:true,otopark:false,balkon:true,site_icinde:false,krediye_uygun:false,il:'Ankara',ilce:'Çankaya',mahalle:null,adres:null};
const demand = {ad_soyad:'Deniz Örnek',telefon:'05000000002',eposta:null,islem_turu:'kiralik',emlak_turu:null,il:null,ilce:null,min_fiyat:10000,max_fiyat:30000,min_m2:null,oda_sayilari:null,max_bina_yasi:null,asansor_sart:false,otopark_sart:false,esyali_sart:false,notlar:null,bildirim_izni:false};
const tests = [
 ['İş yeri geçerli',()=>assert(isyeriSemasi.safeParse(office).success)],
 ['İş yeri unvan kısa',()=>assert(!isyeriSemasi.safeParse({...office,unvan:'A'}).success)],
 ['İş yeri telefon hatalı',()=>assert(!isyeriSemasi.safeParse({...office,telefon:'abc'}).success)],
 ['İş yeri e-posta hatalı',()=>assert(!isyeriSemasi.safeParse({...office,eposta:'hatalı'}).success)],
 ['Müşteri geçerli',()=>assert(musteriSemasi.safeParse(customer).success)],
 ['Müşteri TCKN kısa',()=>assert(!musteriSemasi.safeParse({...customer,tckn:'123'}).success)],
 ['Müşteri TCKN sıfırla başlar',()=>assert(!musteriSemasi.safeParse({...customer,tckn:'01234567890'}).success)],
 ['Müşteri e-posta hatalı',()=>assert(!musteriSemasi.safeParse({...customer,eposta:'x'}).success)],
 ['Emlak geçerli',()=>assert(emlakSemasi.safeParse(property).success)],
 ['Emlak sıfır fiyat',()=>assert(!emlakSemasi.safeParse({...property,fiyat:0}).success)],
 ['Emlak negatif fiyat',()=>assert(!emlakSemasi.safeParse({...property,fiyat:-1}).success)],
 ['Net alan brütten büyük',()=>assert(!emlakSemasi.safeParse({...property,m2_net:121}).success)],
 ['Kat bina katını aşar',()=>assert(!emlakSemasi.safeParse({...property,bulundugu_kat:6}).success)],
 ['Geçersiz oda',()=>assert(!emlakSemasi.safeParse({...property,oda_sayisi:'abc'}).success)],
 ['Oda özel biçim',()=>assert(odaSayisiGecerli('Stüdyo'))],
 ['Oda birleştirme sınırı',()=>assert.equal(odaBirlestir(100,1),null)],
 ['Talep fiyat aralığı reddi',()=>assert(!talepSemasi.safeParse({...demand,min_fiyat:30000,max_fiyat:10000}).success)],
 ['Filtre okuma',()=>assert.equal(filtreyiOku({islem:'kiralik',min_fiyat:'20000'}).min_fiyat,20000)],
 ['Arama ters fiyat aralığı gözlemi',()=>{const f=filtreyiOku({min_fiyat:'30000',max_fiyat:'10000'});assert(f.min_fiyat>f.max_fiyat)}],
];
let failed=0; for (const [name,fn] of tests) {try {fn();process.stdout.write(`PASS ${name}\n`)} catch(e) {failed++;process.stdout.write(`FAIL ${name}: ${e.message}\n`)}}
process.stdout.write(`TOPLAM ${tests.length} PASS ${tests.length-failed} FAIL ${failed}\n`); process.exitCode=failed?1:0;
