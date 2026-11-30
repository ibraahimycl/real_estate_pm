from pathlib import Path
import re
from docx import Document
from docx.shared import Pt, Cm
from docx.enum.text import WD_BREAK

base = Path(__file__).resolve().parent
source = base / 'EMLAK_YONETIM_SISTEMI_PROJE_DOKUMANI.md'
target = source.with_suffix('.docx')
lines = source.read_text(encoding='utf-8').splitlines()
doc = Document()
normal = doc.styles['Normal']
normal.font.name = 'Arial'
normal.font.size = Pt(9)
section = doc.sections[0]
section.top_margin = section.bottom_margin = Cm(2)
section.left_margin = section.right_margin = Cm(1.8)
doc.add_heading('Emlak Yönetim Platformu', 0)
doc.add_paragraph('Gereksinim ve Analiz Dokümanı')
doc.add_paragraph('YBS405 Proje Yönetimi — Çalışma sürümü')
doc.add_page_break()
i = 0
while i < len(lines):
    line = lines[i]
    if line.startswith('```'):
        i += 1
        while i < len(lines) and not lines[i].startswith('```'):
            p = doc.add_paragraph(lines[i]); p.style = 'No Spacing'
            for run in p.runs: run.font.name = 'Courier New'; run.font.size = Pt(7)
            i += 1
    elif line.startswith('|') and i + 1 < len(lines) and re.match(r'^\|[- :|]+\|$', lines[i+1]):
        rows = []
        while i < len(lines) and lines[i].startswith('|'):
            if not re.match(r'^\|[- :|]+\|$', lines[i]): rows.append([x.strip() for x in lines[i].strip('|').split('|')])
            i += 1
        width = max(map(len, rows))
        table = doc.add_table(rows=0, cols=width); table.style = 'Table Grid'
        for cells in rows:
            row = table.add_row().cells
            for j, cell in enumerate(cells): row[j].text = cell.replace('`','')
        i -= 1
    elif line.startswith('#'):
        n = len(line) - len(line.lstrip('#'))
        doc.add_heading(line[n:].strip(), level=min(n, 4))
    elif line.strip():
        doc.add_paragraph(line.replace('**','').replace('`',''))
    i += 1
doc.save(target)
print(target)
