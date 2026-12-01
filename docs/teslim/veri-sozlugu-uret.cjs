// SQL tanımlarından kolon envanterini mekanik olarak üretir; kaynak SQL değişmez.
const fs=require('node:fs'),path=require('node:path');
const base=path.resolve(__dirname,'../..');
const sql=fs.readFileSync(path.join(base,'db/01_schema.sql'),'utf8');
const tables=[...sql.matchAll(/create table\s+(\w+)\s*\(([\s\S]*?)\n\);/g)];
let out='\n#### Kolon sözlüğü — SQL tanımları\n\nAşağıdaki liste `db/01_schema.sql` içindeki kolon tanımlarından oluşturulmuştur. Tablo düzeyindeki birleşik kısıtlar her tablonun sonunda belirtilir; geçerli ortam durumu ayrıca doğrulanmalıdır.\n';
for(const [,name,body] of tables){
 out+=`\n**${name}**\n\n| Kolon | Tip | NULL | Varsayılan | Anahtar ve kısıt |\n|---|---|---|---|---|\n`;
 const lines=body.split('\n');let tableConstraints=[];
 for(let i=0;i<lines.length;i++){
  let line=lines[i].trim();if(!line||line.startsWith('--'))continue;
  if(/^(constraint|primary key)\b/i.test(line)){tableConstraints.push(line.replace(/,$/,''));continue;}
  const m=line.match(/^(\w+)\s+(uuid|text\[\]|text|citext|varchar\(\d+\)|char\(\d+\)|numeric\(\d+,\d+\)|bigserial|int|boolean|date|timestamptz|jsonb|\w+_turu|\w+_durumu|kayit_kaynagi|talep_kaynagi|mesaj_yonu)(?=\s|,|$)(.*)$/i);if(!m)continue;
  let rest=m[3].trim();if(rest.endsWith('check (')){while(i+1<lines.length){const next=lines[++i].trim();rest+=' '+next;if(next.endsWith('),'))break;}}
  rest=rest.replace(/,$/,'');let def=(rest.match(/\bdefault\s+('[^']*'|\w+\(\)|\w+)/i)||[])[1]||'—';
  const nullable=/\bnot null\b|\bprimary key\b|generated always as identity/i.test(rest)||['bigserial'].includes(m[2])?'Hayır':'Evet';
  out+=`| ${m[1]} | ${m[2]} | ${nullable} | ${def} | ${rest.replaceAll('|','\\|')||'—'} |\n`;
 }
 if(tableConstraints.length) out+=`\nTablo kısıtları: ${tableConstraints.map(x=>'`'+x+'`').join('; ')}.\n`;
}
const file=path.join(__dirname,'EMLAK_YONETIM_SISTEMI_PROJE_DOKUMANI.md');let doc=fs.readFileSync(file,'utf8');const marker='### 10.2. Servis ve Entegrasyon Bilgileri', start=doc.indexOf('#### Kolon sözlüğü — SQL tanımları'), end=doc.lastIndexOf(marker);if(start<0||end<start)throw Error('Sözlük konumu bulunamadı');doc=doc.slice(0,start)+out.trimStart()+'\n'+doc.slice(end);fs.writeFileSync(file,doc);console.log(`${tables.length} tablo için kolon sözlüğü güncellendi.`);
