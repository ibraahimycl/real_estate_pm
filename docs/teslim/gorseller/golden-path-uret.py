from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor, white
from reportlab.lib.pagesizes import A4, landscape

out = Path(__file__).parent / '04-golden-path.pdf'
pdfmetrics.registerFont(TTFont('Arial', '/System/Library/Fonts/Supplemental/Arial.ttf'))
c = canvas.Canvas(str(out), pagesize=landscape(A4))
w, h = landscape(A4)
c.setFillColor(HexColor('#172b4d')); c.setFont('Arial', 16)
c.drawString(35, h-35, 'Emlak Yönetim Platformu — Uçtan Uca Senaryo')
c.setFont('Arial', 9); c.drawString(35,h-52,'Sentetik örnek: Çankaya · kiralık 3+1 · 25.000 TL · bütçe 20.000–30.000 TL')
boxes = [
 (35,445,'1. Yetkili giriş'),(195,445,'2. İş yeri tanımı'),(355,445,'3. Mülk sahibi kaydı'),(515,445,'4. Kiralık emlak kaydı'),
 (515,325,'5. Kiracı kaydı'),(355,325,'6. Kriterleri belirle'),(195,325,'7. Portföyü filtrele'),(35,325,'8. Uygun kayıt var mı?'),
 (35,205,'9. Emlak detayını aç'),(195,205,'10. Portföy çıktısı')]
def box(x,y,label):
 c.setFillColor(HexColor('#edf3fa')); c.setStrokeColor(HexColor('#31577c')); c.roundRect(x,y,140,42,6,fill=1,stroke=1)
 c.setFillColor(HexColor('#172b4d')); c.setFont('Arial',9); c.drawCentredString(x+70,y+17,label)
def arrow(x1,y1,x2,y2,label=''):
 c.setStrokeColor(HexColor('#31577c')); c.line(x1,y1,x2,y2)
 import math
 a=math.atan2(y2-y1,x2-x1); size=6
 p=c.beginPath();p.moveTo(x2,y2);p.lineTo(x2-size*math.cos(a-.45),y2-size*math.sin(a-.45));p.lineTo(x2-size*math.cos(a+.45),y2-size*math.sin(a+.45));p.close();c.setFillColor(HexColor('#31577c'));c.drawPath(p,fill=1,stroke=0)
 if label: c.setFillColor(HexColor('#172b4d'));c.setFont('Arial',8);c.drawString((x1+x2)/2+3,(y1+y2)/2+4,label)
for b in boxes: box(*b)
for x in [175,335,495]: arrow(x,466,x+20,466)
arrow(585,445,585,367)
for x in [515,355,195]: arrow(x,346,x-20,346)
arrow(105,325,105,247,'Evet')
arrow(175,226,195,226)
c.setFillColor(HexColor('#fff4e5'));c.setStrokeColor(HexColor('#b56c1b'));c.roundRect(355,205,300,42,6,fill=1,stroke=1)
c.setFillColor(HexColor('#172b4d'));c.setFont('Arial',9);c.drawCentredString(505,222,'Geçersiz giriş: hatayı düzelt ve tekrar dene')
c.setStrokeColor(HexColor('#31577c'));c.line(655,466,710,466);c.line(710,466,710,226);arrow(710,226,655,226,'Geçersiz')
c.setFillColor(HexColor('#fff4e5'));c.roundRect(35,95,300,42,6,fill=1,stroke=1);c.setFillColor(HexColor('#172b4d'));c.drawCentredString(185,112,'Hayır: kriterleri değiştir veya işlemi bitir')
c.setStrokeColor(HexColor('#31577c')); c.line(35,346,20,346); c.line(20,346,20,116); arrow(20,116,35,116,'Hayır')
c.setFont('Arial',8);c.drawString(35,55,'Şekil 9.1 — Kod ve senaryoya dayalı tasarım; çalışma zamanı doğrulaması değildir.')
c.save();print(out)
