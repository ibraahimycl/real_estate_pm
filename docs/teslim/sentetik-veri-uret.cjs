// Deterministik test fikstürü; canlı veritabanına bağlanmaz.
const fs = require('node:fs');
const path = require('node:path');
const id = n => `00000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const ilceler = ['Çankaya','Keçiören','Yenimahalle','Gölbaşı','Etimesgut'];
const ofis = [{id:id(1),unvan:'Örnek Emlak',yetkili_ad:'Deniz Örnek',adres:'Örnek Mahallesi No 1',il:'Ankara',ilce:'Çankaya',telefon:'05000000001',eposta:'ofis@example.com'}];
const profiller = Array.from({length:42},(_,i)=>({id:id(100+i),ad:`Test${i+1}`,soyad:'Örnek',tckn:null,eposta:`profil${i+1}@example.com`,cep_telefon:`05${String(i+1).padStart(9,'0')}`,rol:i<2?'emlakci':'musteri',kayit_kaynagi:'emlakci'}));
const emlaklar = Array.from({length:50},(_,i)=>({id:id(1000+i),ofis_id:id(1),sahip_profil_id:profiller[2+i%15].id,danisman_id:profiller[i%2].id,baslik:`Sentetik portföy kaydı ${i+1}`,islem_turu:i%3===0?'satilik':'kiralik',emlak_turu:'daire',durum:i%10===9?'pasif':'aktif',fiyat:i%3===0?2500000+i*10000:15000+i*500,aidat:0,m2_brut:90+i,m2_net:75+i,oda_sayisi:['1+1','2+1','3+1'][i%3],bulundugu_kat:2,bina_kat_sayisi:5,bina_yasi:i%30,isinma_turu:'dogalgaz_kombi',esyali:i%2===0,asansor:i%3===0,otopark:i%4===0,balkon:true,site_icinde:false,krediye_uygun:false,il:'Ankara',ilce:ilceler[i%5]}));
const talepler = Array.from({length:20},(_,i)=>({id:id(2000+i),profil_id:profiller[17+i].id,ad_soyad:`Test${18+i} Örnek`,telefon:profiller[17+i].cep_telefon,islem_turu:'kiralik',il:'Ankara',ilce:ilceler[i%5],min_fiyat:10000,max_fiyat:50000,bildirim_izni:false,durum:'aktif',kaynak:'emlakci'}));
const randevular = Array.from({length:10},(_,i)=>({id:id(3000+i),emlak_id:emlaklar[i].id,profil_id:profiller[17+i].id,ad_soyad:`Test${18+i} Örnek`,telefon:profiller[17+i].cep_telefon,tercih_gun:'2030-06-01',durum:'talep'}));
const sozlesmeler = Array.from({length:5},(_,i)=>({id:id(4000+i),emlak_id:emlaklar[i].id,ev_sahibi_profil_id:emlaklar[i].sahip_profil_id,kiraci_profil_id:profiller[17+i].id,baslangic_tarihi:'2030-06-01',bitis_tarihi:'2031-06-01',kira_bedeli:25000,depozito:0,durum:'taslak'}));
const data={aciklama:'Sentetik fikstür; uygulanan veritabanına aktarılmamıştır.',ofis,profiller,emlaklar,talepler,randevular,sozlesmeler};
const ids=new Set(profiller.map(p=>p.id)); if(!emlaklar.every(e=>ids.has(e.sahip_profil_id))||!sozlesmeler.every(s=>ids.has(s.kiraci_profil_id)&&s.kiraci_profil_id!==s.ev_sahibi_profil_id)) throw Error('İlişki hatası');
fs.writeFileSync(path.join(__dirname,'sentetik-iliskisel-veri.json'),JSON.stringify(data,null,2)+'\n');
console.log('1 ofis, 42 profil, 50 emlak, 20 talep, 10 randevu, 5 sözleşme oluşturuldu.');
