from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import subprocess

ROOT = Path(__file__).parent
pdfmetrics.registerFont(TTFont('Arial', '/System/Library/Fonts/Supplemental/Arial.ttf'))
W,H=landscape(A4)
def init(name,title,subtitle):
    c=canvas.Canvas(str(ROOT/(name+'.pdf')),pagesize=(W,H));c.setFont('Arial',16);c.setFillColor(HexColor('#173453'));c.drawString(30,H-35,title);c.setFont('Arial',9);c.drawString(30,H-52,subtitle);return c
def box(c,x,y,lines,width=170):
    height=22+len(lines)*15;c.setFillColor(HexColor('#edf4fa'));c.setStrokeColor(HexColor('#315b7d'));c.roundRect(x,y,width,height,5,fill=1,stroke=1);c.setFillColor(HexColor('#173453'));c.setFont('Arial',10)
    for i,line in enumerate(lines): c.drawCentredString(x+width/2,y+height-18-i*15,line)
    return (x,y,width,height)
def arrow(c,x1,y1,x2,y2,label=''):
    import math
    c.setStrokeColor(HexColor('#315b7d'));c.line(x1,y1,x2,y2);a=math.atan2(y2-y1,x2-x1);p=c.beginPath();p.moveTo(x2,y2);p.lineTo(x2-7*math.cos(a-.4),y2-7*math.sin(a-.4));p.lineTo(x2-7*math.cos(a+.4),y2-7*math.sin(a+.4));p.close();c.setFillColor(HexColor('#315b7d'));c.drawPath(p,fill=1,stroke=0)
    if label:c.setFont('Arial',8);c.drawCentredString((x1+x2)/2,(y1+y2)/2+5,label)
def finish(c,name):
    c.save();subprocess.run(['pdftoppm','-png','-singlefile','-r','150',str(ROOT/(name+'.pdf')),str(ROOT/name)],check=True)

n='01-sistem-baglam';c=init(n,'Sistem bağlam diyagramı','Aktörler ve harici hizmetler; oklar bilgi alışverişini gösterir.')
box(c,330,260,['Emlak Yönetim Platformu','Portföy, müşteri, arama'],190)
for x,y,t in [(35,390,['Emlakçı / yönetici','Kayıt ve arama']),(35,120,['Müşteri / ziyaretçi','İlan, talep, randevu']),(610,390,['Supabase','Veri, kimlik, depolama']),(610,120,['OpenAI','İsteğe bağlı AI yanıtı'])]:box(c,x,y,t,185)
arrow(c,220,420,330,300);arrow(c,220,150,330,280);arrow(c,520,300,610,420);arrow(c,520,280,610,150);finish(c,n)

n='02-sistem-mimarisi';c=init(n,'Sistem mimarisi','Kaynak: web/package.json, web/src/app, web/src/modules ve db/.')
for x,y,lines in [(35,350,['Tarayıcı','Genel site • panel • hesap']),(300,350,['Next.js 16 / React 19','App Router • arayüz']),(560,350,['Server Actions / API','Modüller ve doğrulama']),(300,150,['Supabase','PostgreSQL • Auth • Storage']),(560,150,['OpenAI','AI görüşmesi; yedek mevcut'])]:box(c,x,y,lines,210)
arrow(c,245,380,300,380);arrow(c,510,380,560,380);arrow(c,665,350,665,210);arrow(c,560,370,510,200);finish(c,n)

n='03-use-case';c=init(n,'Genel kullanım senaryoları','Aktörler ve doğrudan kullanıcı amaçları; kullanım senaryosu özeti.')
box(c,25,365,['Emlakçı / yönetici'],175);box(c,25,150,['Müşteri / ziyaretçi'],175)
for x,y,t in [(280,400,'İş yeri yönet'),(500,400,'Müşteri yönet'),(280,320,'Emlak yönet'),(500,320,'Ara ve çıktı al'),(280,165,'İlanları incele'),(500,165,'Talep / randevu oluştur')]:box(c,x,y,[t],190)
for x,y in [(280,420),(500,420),(280,340),(500,340)]:arrow(c,200,385,x,y)
for x,y in [(280,185),(500,185)]:arrow(c,200,170,x,y)
finish(c,n)

n='04-modul-hiyerarsisi';c=init(n,'Modül hiyerarşisi','Dört çekirdek modül ve ayrı operasyonel işlevler.')
box(c,300,420,['Emlak Yönetim Platformu'],230)
for x,t in [(25,'İş yeri'),(225,'Müşteri'),(425,'Emlak'),(625,'Arama ve çıktı')]:box(c,x,270,[t],170);arrow(c,415,420,x+85,312)
box(c,200,110,['Ek işlevler: talep • eşleştirme • AI','randevu • sözleşme • favori • KPI'],440);arrow(c,415,270,420,162);finish(c,n)

n='05-cekirdek-erd';c=init(n,'Çekirdek ERD','FK → hedef PK; 1 ve 0..N kardinaliteleri. Arama ilan görünümünü okur.')
box(c,40,345,['OFIS','PK id','unvan, adres, telefon'],190);box(c,40,155,['PROFILLER','PK id; UNIQUE eposta, tckn','auth_user_id → auth.users (opsiyonel)'],240)
box(c,400,260,['EMLAKLAR','PK id; UNIQUE ilan_no','FK ofis_id → ofis.id (zorunlu)','FK sahip_profil_id → profiller.id (zorunlu)','FK danisman_id → profiller.id (opsiyonel)'],310)
arrow(c,230,375,400,325,'1 → 0..N');arrow(c,280,185,400,280,'1 → 0..N');box(c,590,100,['ilanlar_public görünümü','aktif / rezerve ilan'],200);arrow(c,555,260,650,152);finish(c,n)

n='06-tam-sistem-erd';c=init(n,'Tam sistem ERD — ilişki sözlüğü','FK → hedef PK; genelde hedef başına 0..N kaynak, UNIQUE FK için 0..1. ? = isteğe bağlı.')
relations=[('profiller.auth_user_id','auth.users.id','? UNIQUE'),('emlaklar.ofis_id','ofis.id','zorunlu'),('emlaklar.sahip_profil_id','profiller.id','zorunlu'),('emlaklar.danisman_id','profiller.id','?'),('emlak_fotograflari.emlak_id','emlaklar.id','zorunlu'),('emlak_goruntulenme.emlak_id','emlaklar.id','zorunlu'),('emlak_goruntulenme.profil_id','profiller.id','?'),('favoriler.profil_id','profiller.id','PK/FK'),('favoriler.emlak_id','emlaklar.id','PK/FK'),('talepler.profil_id','profiller.id','?'),('arama_loglari.profil_id','profiller.id','?'),('gorusmeler.profil_id','profiller.id','?'),('gorusmeler.talep_id','talepler.id','?'),('gorusme_mesajlari.gorusme_id','gorusmeler.id','zorunlu'),('mesajlar.talep_id','talepler.id','zorunlu'),('mesajlar.emlak_id / profil_id','emlaklar.id / profiller.id','? / ?'),('randevular.emlak_id','emlaklar.id','zorunlu'),('randevular.profil_id / danisman_id','profiller.id / profiller.id','? / ?'),('sozlesmeler.emlak_id','emlaklar.id','zorunlu'),('sozlesmeler.ev_sahibi_profil_id / kiraci_profil_id','profiller.id / profiller.id','zorunlu'),('islemler.emlak_id','emlaklar.id','zorunlu'),('islemler.sozlesme_id / danisman_id','sozlesmeler.id / profiller.id','? / ?')]
c.setFont('Arial',9);c.drawString(35,510,'Kaynak tablo ve FK');c.drawString(445,510,'Hedef PK');c.drawString(700,510,'Kısıt')
for i,(s,t,k) in enumerate(relations):
 y=490-i*19;c.setFillColor(HexColor('#eef4fa') if i%2==0 else HexColor('#ffffff'));c.rect(30,y-4,780,18,fill=1,stroke=0);c.setFillColor(HexColor('#173453'));c.drawString(35,y,s);c.drawString(445,y,t);c.drawString(700,y,k)
c.setFont('Arial',8);c.drawString(35,48,'Diğer PK: tüm tablolarda id; favoriler bileşik PK (profil_id, emlak_id). mesajlar: UNIQUE (talep_id, emlak_id).')
finish(c,n)
