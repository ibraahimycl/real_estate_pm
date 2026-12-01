from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.colors import HexColor
import subprocess

HERE=Path(__file__).parent
pdfmetrics.registerFont(TTFont('Arial','/System/Library/Fonts/Supplemental/Arial.ttf'))
W,H=landscape(A4)
def canvas_for(name,title,sub):
 c=canvas.Canvas(str(HERE/(name+'.pdf')),pagesize=(W,H));c.setFillColor(HexColor('#173453'));c.setFont('Arial',17);c.drawString(32,H-36,title);c.setFont('Arial',9);c.drawString(32,H-54,sub);return c
def card(c,x,y,w,h,lines,fill='#edf4fa'):
 c.setFillColor(HexColor(fill));c.setStrokeColor(HexColor('#315b7d'));c.roundRect(x,y,w,h,5,fill=1,stroke=1);c.setFillColor(HexColor('#173453'));c.setFont('Arial',10)
 for i,line in enumerate(lines):c.drawCentredString(x+w/2,y+h-19-i*15,line)
def line(c,x1,y1,x2,y2):
 import math
 c.setStrokeColor(HexColor('#315b7d'));c.line(x1,y1,x2,y2);a=math.atan2(y2-y1,x2-x1);p=c.beginPath();p.moveTo(x2,y2);p.lineTo(x2-7*math.cos(a-.4),y2-7*math.sin(a-.4));p.lineTo(x2-7*math.cos(a+.4),y2-7*math.sin(a+.4));p.close();c.setFillColor(HexColor('#315b7d'));c.drawPath(p,stroke=0,fill=1)
def finish(c,name):
 c.save();subprocess.run(['pdftoppm','-png','-singlefile','-r','150',str(HERE/(name+'.pdf')),str(HERE/name)],check=True)
def flow(name,title,steps,exceptions):
 c=canvas_for(name,title,'Üst sıra: temel akış • alt bölüm: alternatif ve istisnalar. Statik tasarım; test sonucu değildir.')
 for i,lines in enumerate(steps):
  x=35+(i%4)*198;y=380-(i//4)*125;card(c,x,y,165,58,[str(i+1)+'. '+lines[0]]+lines[1:])
  if i%4 and i:line(c,x-33,y+29,x,y+29)
  if i==4:line(c,35+3*198+82,380,35+82,313)
 card(c,35,65,760,100,['Alternatif ve istisnalar']+exceptions, '#fff6e9');finish(c,name)

flow('07-isyeri-akisi','İş yeri kayıt ve güncelleme', [['Yetkili giriş'],['İş Yeri ekranı','ilk kayıt okunur'],['Formu doldur','veya değiştir'],['Kaydet'],['Alanları doğrula'],['Ekle / güncelle','ofis tablosu'],['Başarı mesajı']], ['Geçersiz alan → hata göster; veritabanına yazma.','DB hatası → kullanıcıya işlem hatası; göndermeden çıkılırsa kayıt değişmez.'])
flow('08-musteri-akisi','Müşteri kayıt ve yönetim', [['Yetkili giriş'],['Müşterileri listele','veya kayıt seç'],['Yeni / düzenle','alanları gir'],['Doğrula','ve kaydet'],['Profiller tablosu','ekle / güncelle'],['Detayı görüntüle'],['İsteğe bağlı','silme talebi'],['İlişki yoksa sil']], ['Silme isteğe bağlıdır; detay görüntülemeden sonra işlem bitirilebilir.','Eksik / mükerrer alan → hata; ilanı olan sahip → silme engellenir.'])
flow('09-emlak-akisi','Emlak kayıt iş akışı', [['Yetkili giriş'],['Kayıtlı sahip seç'],['Kiralık ilan','alanlarını gir'],['Alanları doğrula'],['Ofis var mı?'],['Emlağı kaydet','ofis + sahip FK'],['Eşleştirme çağrısı'],['İlan detayına git']], ['Hatalı fiyat, alan veya sahip → alan hatası; eksik ofis → kayıt engellenir.','DB hatası bildirilir; eşleştirme ve yönlendirme entegrasyon testi bekler.'])
flow('10-arama-akisi','Emlak arama ve filtreleme', [['Filtre ekranı'],['Kriterleri gir'],['Ara'],['Kamu ilan görünümü','sorgulanır'],['Sonuçları sırala','ve sayfala'],['Sonuç var mı?'],['İlan detayını aç'],['Çıktı bağlantısı']], ['Sonuç yok → kriterleri genişlet veya sıfırla.','Mevcut kodda sorgu hatası boş sonuçla karışabilir; ters fiyat aralığı denetlenmez.'])
flow('11-cikti-akisi','Emlak çıktısı oluşturma', [['Arama sonucu'],['İlanı seç','Yazdır bağlantısı'],['İlanı sorgula'],['Ofis ve sahip','bilgilerini oku'],['Çıktıyı göster'],['Tarayıcı yazdır','veya PDF kaydet']], ['İlan bulunamaz → bulunamadı sayfası.','Kullanıcı yazdırma iletişiminden vazgeçebilir; dosya kaydı tarayıcıya bağlıdır.'])

n='12-wbs';c=canvas_for(n,'WBS hiyerarşisi','İş paketleri; süreler proje dokümanındaki tahmini kişi-saatlerdir.')
card(c,285,430,270,48,['Emlak Yönetim Platformu'])
groups=[('Başlatma ve analiz','WP-01 kapsam · WP-02 gereksinim','WP-03 sistem / veri tasarımı'),('Çekirdek modüller','WP-04 iş yeri · WP-05 müşteri','WP-06 emlak · WP-07 arama'),('Bütünleştirme ve teslim','WP-08 ek işlev envanteri','WP-09 entegrasyon · WP-10 test','WP-11 dokümantasyon')]
for i,g in enumerate(groups):
 x=28+i*270;card(c,x,225,245,110,list(g));line(c,420,430,x+122,335)
finish(c,n)

n='13-artimli-yasam';c=canvas_for(n,'Artımlı geliştirme yaşam döngüsü','Mantıksal iş sırası; gerçekleşmiş sprint ve tarih olarak yorumlanmaz.')
arts=[['1. Altyapı','Kimlik + iş yeri','WP-03 / 04'],['2. Müşteri','Müşteri yönetimi','WP-05'],['3. Portföy','Sahipli emlak','WP-06'],['4. Arama','Filtre + çıktı','WP-07 / 08'],['5. Stabilizasyon','Entegrasyon + test','WP-09–11']]
for i,ls in enumerate(arts):
 x=20+i*164;card(c,x,260,145,90,ls)
 if i:line(c,x-19,305,x,305)
finish(c,n)

n='14-gantt';c=canvas_for(n,'Yedi günlük tahmini Gantt','Günler göreli zaman birimidir; paralel çalışmalar gerçekleşme kaydı değildir.')
tasks=[('WP-01 Kapsam',1,1),('WP-02 Gereksinimler',1,2),('WP-03 Tasarım',1,2),('WP-04 / 05 Ofis ve müşteri',2,3),('WP-06 Portföy',3,4),('WP-07 Arama ve çıktı',4,5),('WP-08 Ek modül envanteri',2,3),('WP-09 Entegrasyon',5,5),('WP-10 Test',5,6),('WP-11 Dokümantasyon',2,7)]
c.setFont('Arial',10)
for d in range(1,8):c.drawCentredString(335+(d-1)*66,495,f'Gün {d}')
for i,(name,start,end) in enumerate(tasks):
 y=465-i*35;c.setFillColor(HexColor('#173453'));c.drawString(35,y,name)
 for d in range(1,8):c.setStrokeColor(HexColor('#d5dfe8'));c.rect(305+(d-1)*66,y-7,60,22,stroke=1,fill=0)
 c.setFillColor(HexColor('#4b7ca1'));c.roundRect(308+(start-1)*66,y-3,(end-start+1)*66-12,14,4,fill=1,stroke=0)
c.setFillColor(HexColor('#173453'));c.setFont('Arial',9);c.drawString(35,82,'Kilometre taşları: G2 tasarım temeli • G5 entegre MVP adayı • G6 test kanıtı • G7 teslim')
finish(c,n)

n='15-bagimliliklar';c=canvas_for(n,'İş paketleri bağımlılıkları','Oklar öncül iş paketinden bağımlı pakete yönelir; WP-11 son kontrolü WP-10 sonrası.')
coords={'01':(30,300),'02':(180,410),'03':(180,220),'04':(330,370),'05':(330,275),'06':(460,275),'07':(590,275),'08':(330,145),'09':(590,100),'10':(700,100),'11':(700,410)}
for k,(x,y) in coords.items():card(c,x,y,100,42,['WP-'+k])
for a,b in [('01','02'),('01','03'),('03','04'),('03','05'),('03','08'),('05','06'),('06','07'),('04','09'),('05','09'),('06','09'),('07','09'),('09','10'),('10','11'),('02','11')]:
 x,y=coords[a];u,v=coords[b];line(c,x+100,y+21,u,v+21)
finish(c,n)
