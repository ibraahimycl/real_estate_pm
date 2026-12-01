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
navy=HexColor('#173453'); muted=HexColor('#63758a'); light=HexColor('#edf3f8'); white=HexColor('#ffffff')
def text(c,x,y,s,size=10,color=navy):c.setFillColor(color);c.setFont('Arial',size);c.drawString(x,y,s)
def base(name,title,sub):
 c=canvas.Canvas(str(HERE/(name+'.pdf')),pagesize=(W,H));c.setFillColor(HexColor('#f4f7fa'));c.rect(0,0,W,H,fill=1,stroke=0)
 c.setFillColor(navy);c.rect(0,0,150,H,fill=1,stroke=0);text(c,20,H-38,'EYP  /  PANEL',14,white)
 for i,label in enumerate(['Genel Bakış','İş Yeri','Müşteriler','Emlaklar','Emlak Arama']):text(c,20,H-85-i*30,label,10,white)
 text(c,175,H-38,title,19);text(c,175,H-56,sub,9,muted);text(c,175,20,'ARAYÜZ TASARIMI / MOCKUP — sentetik veri, gerçek ekran görüntüsü değildir',8,muted);return c
def field(c,x,y,label,value='',width=190):
 text(c,x,y,label,9,muted);c.setFillColor(white);c.setStrokeColor(HexColor('#cedae5'));c.roundRect(x,y-28,width,22,4,fill=1,stroke=1);text(c,x+7,y-21,value,9)
def button(c,x,y,label):
 c.setFillColor(HexColor('#285d87'));c.roundRect(x,y,125,25,4,fill=1,stroke=0);text(c,x+10,y+8,label,9,white)
def grid(c,fields,cols=3,start=H-105,dx=208,dy=59):
 for i,(label,val) in enumerate(fields):field(c,175+(i%cols)*dx,start-(i//cols)*dy,label,val,190)
def finish(c,name):
 c.save();subprocess.run(['pdftoppm','-png','-singlefile','-r','150',str(HERE/(name+'.pdf')),str(HERE/name)],check=True)
def render_form(name,title,fields,buttonlabel):
 c=base(name,title,'Kaynak koddan türetilmiş örnek görünüm');grid(c,fields);button(c,175,45,buttonlabel);finish(c,name)

render_form('20-isyeri-formu','İş Yeri Tanımı', [('İşletme Unvanı','Örnek Emlak'),('Yetkili Adı Soyadı','Deniz Örnek'),('Vergi Dairesi','—'),('Vergi Numarası','—'),('Açık Adres','Örnek Mahallesi No 1'),('İl','Ankara'),('İlçe','Çankaya'),('Telefon','05000000001'),('Faks','—'),('E-posta','ofis@example.com'),('Web Sitesi','—')],'İş Yerini Kaydet')
render_form('22-musteri-formu','Yeni Müşteri', [('Ad','Ada'),('Soyad','Örnek'),('TC Kimlik No','—'),('E-posta','sahip@example.com'),('Cep Telefonu','05000000002'),('Ev Telefonu','—'),('İl','—'),('İlçe','—'),('Adres','—'),('Danışman Notu','—')],'Müşteriyi Kaydet')
render_form('23-musteri-detay','Müşteri Detayı — Ada Örnek',[('Ad','Ada'),('Soyad','Örnek'),('TC Kimlik No','—'),('E-posta','sahip@example.com'),('Cep Telefonu','05000000002'),('Ev Telefonu','—'),('İl','—'),('İlçe','—'),('Adres','—'),('Danışman Notu','—')],'Değişiklikleri Kaydet')

property_fields=[('Emlak Sahibi','Ada Örnek'),('İlan Başlığı','Örnek kiralık daire'),('Açıklama','—'),('İşlem Türü','Kiralık'),('Emlak Türü','Daire'),('Durum','Aktif'),('Fiyat (TL)','25.000'),('Aidat (TL)','0'),('Depozito (TL)','—'),('Brüt Alan (m²)','120'),('Net Alan (m²)','100'),('Oda / Salon','3 / 1'),('Bulunduğu Kat','2'),('Bina Kat Sayısı','5'),('Bina Yaşı','10'),('Isıtma Türü','Doğalgaz kombi'),('Banyo Sayısı','—'),('İl','Ankara'),('İlçe','Çankaya'),('Mahalle','—'),('Adres','—'),('Ek Özellikler','Asansör, otopark, balkon…')]
def property_form(name,title):
 c=base(name,title,'Alanlar mevcut emlak formundan; örnek değerler sentetiktir.')
 for i,(label,value) in enumerate(property_fields):
  x=175+(i%4)*160;y=H-90-(i//4)*66;field(c,x,y,label,value,145)
 button(c,175,45,'Kaydet');finish(c,name)
property_form('25-emlak-formu','Yeni Emlak')
property_form('26-emlak-detay','Emlak Detayı — Örnek kiralık daire')

def listing(name,title,headers,rows,action,filters):
 c=base(name,title,'Sentetik kayıt örnekleri');field(c,175,H-96,'Arama / filtre',filters,400);button(c,610,H-122,action)
 x=175;y=H-165; widths=[155,155,105,95,95]
 for i,label in enumerate(headers):text(c,x+sum(widths[:i]),y,label,9,muted)
 for j,row in enumerate(rows):
  yy=y-30-j*42;c.setStrokeColor(HexColor('#dbe4ed'));c.line(175,yy-10,810,yy-10)
  for i,value in enumerate(row):text(c,x+sum(widths[:i]),yy,value,9)
 finish(c,name)
listing('21-musteri-listesi','Müşteri Tanımı',['Ad Soyad','İletişim','TCKN','Rol','İşlem'],[['Ada Örnek','05000000002','—','Müşteri','Düzenle'],['Ekin Örnek','05000000003','—','Müşteri','Düzenle']],'Yeni Müşteri','Ad, soyad, e-posta, telefon veya TCKN')
listing('24-emlak-listesi','Emlak Tanımı',['İlan','Sahibi','Nitelik','Fiyat','Durum'],[['Örnek kiralık daire','Ada Örnek','3+1 · 120 m²','25.000 TL','Aktif']],'Yeni İlan','Başlık, ilçe veya ilan numarası')
render_form('27-arama-filtre','Emlak Arama — Filtreler',[('İşlem Türü','Kiralık'),('Emlak Türü','Daire'),('İl','Ankara'),('İlçe','Çankaya'),('Min. Fiyat','20.000'),('Maks. Fiyat','30.000'),('Oda seçimi','3+1'),('Oda / Salon','3 / 1'),('Min. m² (brüt)','—'),('Maks. Bina Yaşı','—'),('Özellikler','Seçilmedi'),('Sıralama','En yeni ilanlar')],'Ara')
listing('28-arama-sonuclari','Emlak Arama — Sorgu Sonucu',['İlan','Konum','Nitelik','Fiyat','Çıktı'],[['Örnek kiralık daire','Çankaya','3+1 · 120 m²','25.000 TL','Yazdır']],'Ara','Kiralık · Çankaya · 3+1 · 20.000–30.000 TL')

name='29-portfoy-ornek';c=canvas.Canvas(str(HERE/(name+'.pdf')),pagesize=A4);w,h=A4
text(c,40,h-55,'ÖRNEK EMLAK',19);text(c,40,h-73,'Örnek Mahallesi No 1, Çankaya / Ankara',9,muted);text(c,40,h-88,'05000000001  |  ofis@example.com',9,muted)
c.setStrokeColor(HexColor('#315b7d'));c.line(40,h-102,w-40,h-102)
text(c,40,h-139,'Örnek kiralık daire',18);text(c,40,h-160,'Ankara / Çankaya  •  Kiralık daire',11,muted);text(c,40,h-193,'25.000 TL / ay',17)
details=[('İlan numarası','Veri setinde atanmamış'),('Oda sayısı','3+1'),('Brüt alan','120 m²'),('Net alan','100 m²'),('Bulunduğu kat','2'),('Bina kat sayısı','5'),('Bina yaşı','10'),('Isınma türü','Doğalgaz kombi'),('Aidat','0 TL'),('Depozito','Belirtilmemiş'),('Açıklama','Belirtilmemiş')]
for i,(label,val) in enumerate(details):
 y=h-230-i*29;text(c,45,y,label,10,muted);text(c,235,y,val,10);c.setStrokeColor(HexColor('#e0e7ee'));c.line(40,y-8,w-40,y-8)
text(c,40,60,'SENTETİK VERİ — örnek portföy çıktısı; gerçek ilan değildir.',9,muted)
finish(c,name)
