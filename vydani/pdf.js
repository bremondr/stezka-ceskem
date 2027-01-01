// Vytvoří PDF k testovací verzi: pravidla a karty k tisku do docs/ke-stazeni/.
// node vydani/pdf.js <verze>        pravidla-<verze>.pdf a karty-<verze>.pdf, hotová verze se nepřepisuje
// node vydani/pdf.js stara-sada     nová pravidla pro karty vytištěné 29. 12. 2026 (body 1–5, společná zadání)
// Potřebuje Chrome (cesta jde změnit proměnnou CHROME).
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const koren=path.join(__dirname,'..'),cti=f=>fs.readFileSync(path.join(koren,f),'utf8');
Object.assign(globalThis,require('../mista.js'),require('../zadani.js'));
const {kMisto,kZad,kRub,BARVY}=new Function(cti('karty.js')+';return{kMisto,kZad,kRub,BARVY}')();
const index=cti('index.html'),kcss=index.match(/<style id="kcss">([\s\S]*?)<\/style>/)[1];
const pismo=[['Barlow','barlow',[400,500,600,700]],['Barlow Semi Condensed','barlow-semi-condensed',[600,700,800]]].flatMap(([n,s,v])=>v.flatMap(w=>[['latin-ext','U+0100-02BA,U+1E00-1E9F,U+20A0-20C0'],['latin','U+0000-00FF,U+02BB-02DC,U+2000-206F,U+20AC,U+2212']].map(([z,u])=>`@font-face{font-family:"${n}";font-weight:${w};unicode-range:${u};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname,'pismo',`${s}-${z}-${w}-normal.woff2`)).toString('base64')})}`))).join('');
const html=(titul,css,telo)=>`<!DOCTYPE html><html lang="cs"><meta charset="utf-8"><title>${titul}</title><style>${pismo}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;color:#1b1d1f;font-family:Barlow,sans-serif}h1,h2,h3{font-family:"Barlow Semi Condensed",Barlow,sans-serif;line-height:1.1;margin:0}${kcss}${css}</style><body>${telo}</body></html>`;
const tisk=(vystup,h)=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),'pdf-')),f=path.join(d,'s.html');fs.writeFileSync(f,h);fs.mkdirSync(path.dirname(vystup),{recursive:true});
 execFileSync(process.env.CHROME||'google-chrome',['--headless','--no-sandbox','--disable-background-networking','--no-pdf-header-footer',`--print-to-pdf=${vystup}`,'file://'+f],{stdio:'ignore'});fs.rmSync(d,{recursive:true,force:true});console.log(path.relative(koren,vystup),Math.round(fs.statSync(vystup).size/1024)+' kB')};
const dnes=(d=>`${d.getDate()}. ${d.getMonth()+1}. ${d.getFullYear()}`)(new Date());

// ---------- karty ----------
function karty(verze){
 const po9=x=>{const o=[];for(let i=0;i<x.length;i+=9)o.push(x.slice(i,i+9));return o};
 const casti=[...OBLASTI.map((o,i)=>[`${i+1} ${o[0]}`,MISTA.filter(m=>m.obl==i).map(kMisto),BARVY[i]]),['Individuální zadání',ZADANI.map(kZad),'#33383b'],['Podmínky výpravy',VYPRAVY.map(kZad),'#c21a27'],['Ruby karet míst (nocleh)',Array(9).fill(kRub),'#22305c']];
 let s=2;const radky=casti.map(([n,k,b])=>{const p=Math.ceil(k.length/9),r=`<tr><td><i style="background:${b}"></i>${n}</td><td>${n.startsWith('Ruby')?'':k.length}</td><td>${p>1?`${s} až ${s+p-1}`:s}</td></tr>`;s+=p;return r}).join('');
 const css=`@page{size:A4;margin:0}.pg{width:210mm;height:296.5mm;padding:16mm 10.5mm;display:grid;grid-template-columns:repeat(3,63mm);grid-auto-rows:88mm;break-after:page;overflow:hidden}.pg:last-child{break-after:auto}.k>div{border-radius:0}
 .uv{height:296.5mm;padding:20mm 18mm;break-after:page;font-size:12pt;line-height:1.45}.uv h1{font-size:30pt;font-weight:800}.uv h2{font-size:17pt;margin:8mm 0 2mm}table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:1.4mm 4mm 1.4mm 0;border-bottom:.3mm solid #c9cac5}td:nth-child(n+2),th:nth-child(n+2){text-align:right}td i{display:inline-block;width:4mm;height:4mm;margin-right:3mm;vertical-align:-.5mm}`;
 return html(`Karty, testovací verze ${verze}`,css,`<div class="uv"><h1>Karty k tisku</h1><p>Stezka Českem, karetní hra, testovací verze ${verze} (${dnes})</p><h2>Co vytisknout</h2><p>Na jednu partii stačí <b>3 sousední oblasti</b>, zadání a podmínky výpravy. Tiskni na A4 v měřítku 100 %, bez přizpůsobení stránce. Karty mají 63 × 88 mm.</p><table><tr><th>Část</th><th>Karet</th><th>Strany</th></tr>${radky}</table><h2>Nocleh na rubu</h2><p>Každá karta místa se dá otočit a použít jako nocleh. Ruby nejsou nutné, stačí kartu položit lícem dolů. Když je chceš mít natištěné, vytiskni poslední stranu na zadní stranu každého listu s místy.</p></div>`+casti.flatMap(([,k])=>po9(k).map(p=>`<div class="pg">${p.join('')}</div>`)).join(''))}

// ---------- pravidla ----------
// Text pravidel se bere ze záložky Pravidla v index.html, takže je v PDF i na webu stejný.
const nahrad=(s,a,b)=>{if(s.split(a).length!=2)throw Error('v pravidlech se nenašlo (nebo je víckrát): '+a);return s.replace(a,()=>b)};
const telo=()=>{const m=index.match(/<section id="pravidla"[^>]*>([\s\S]*?)\n<h3>Zápisky z testu/);if(!m)throw Error('nenašel jsem pravidla');return m[1].replace(/^<h2>[\s\S]*?<\/h2><p[\s\S]*?<\/p>\n/,'').replace(/<h3>/g,'<h2>').replace(/<\/h3>/g,'</h2>')};
function priklad(stara){
 const ids=['hejnice','vodopady-stolpichu','mumlavsky-vodopad','upske-raseliniste','snezka'],k=ids.map(id=>MISTA.find(m=>m.id==id)),noci=new Set([2]);nastav(null);
 const d=dny(k,noci),b=k.map(m=>m.body),mista=b.reduce((a,x)=>a+x,0),del=delka(k.length),pr=presun(k[1],k[2]);if(brani(k,noci).length||pr!=1||b.includes(0)||d.length!=2)throw Error('příklad v pravidlech už nesedí, vyber jiná místa');
 const ob=m=>kMisto(stara?{...m,body:m.body+2}:m),den=(a,z,i)=>`${i}. den: ${k.slice(a,z).map(m=>m.nar).join(' + ')}${i==1?` + ${pr} za přesun`:''} = <b>${d[i-1]} z 8 sil</b>`;
 return`<div class="pr"><h2>Příklad úseku</h2><div class="ra">${k.map((m,i)=>`<div>${ob(m)}</div>`+(noci.has(i)?`<div>${kRub}</div>`:'')).join('')}</div>
 <p>${den(0,3,1)}. Z ${k[1].c} na ${k[2].c} je ${k[2].c-k[1].c} čísel, přesun tedy stojí 1 sílu.<br>${den(3,5,2)}. Přesun přes nocleh nic nestojí.</p>
 <p><b>Body:</b> místa ${stara?k.map(m=>`${m.body+2}−2`).join(', ')+`, tedy ${b.join(' + ')}`:b.join(' + ')} = ${mista}, délka 5 míst = ${del}. Celkem <b>${mista+del} bodů</b> a k tomu splněná zadání.</p></div>`}
const css=`@page{size:A4;margin:14mm 17mm 15mm;@bottom-right{content:counter(page);font:10pt Barlow}}body{font-size:11.5pt;line-height:1.4}h1{font-size:28pt;font-weight:800}.hl{background:#f7cb2d;margin:0 0 5mm;padding:5mm 6mm}.hl p{margin:1.5mm 0 0;font-weight:500}h2{font-size:16pt;font-weight:700;margin:4.5mm 0 1.5mm;break-after:avoid}ul,ol{margin:0;padding-left:6mm}li{margin:1mm 0;break-inside:avoid}p{margin:1.5mm 0}table{border-collapse:collapse;margin:2mm 0}th,td{border-bottom:.3mm solid #b9bab5;padding:1.3mm 5mm 1.3mm 0;text-align:left;vertical-align:top}tr{break-inside:avoid}.ra{display:grid;grid-template-columns:repeat(6,1fr);gap:2mm;margin:2mm 0 3mm}.pr{break-inside:avoid}.po{border:.7mm solid #c21a27;border-radius:2mm;padding:3mm 5mm;margin:0 0 3mm}.po h2{margin-top:0}.cel{width:100%}.cel td:not(:last-child){white-space:nowrap}.pa{margin-top:6mm;font-size:9.5pt;color:#474c50}`;
const pata='<p class="pa">Nezávislý prototyp, který není nijak spojený s projektem Stezka Českem ani jím schválený. Údaje na kartách nejsou ověřené. © 2027 autoři hry, všechna práva vyhrazena.</p>';
function pravidla(verze){let t=telo();
 const i=t.indexOf('<h2>Konec</h2>');if(i<0)throw Error('chybí kapitola Konec');
 return html(`Pravidla, testovací verze ${verze}`,css,`<div class="hl"><h1>Stezka Českem, karetní hra</h1><p>Pravidla k testovací verzi ${verze} (${dnes}). Skládej z karet míst úseky trasy, hlídej síly a plň zadání. Kdo má na konci nejvíc bodů, vyhrává.</p></div>${t.slice(0,i)}${priklad(false)}${t.slice(i)}<h2>Podmínky výpravy</h2><table class="cel">${VYPRAVY.map(v=>`<tr><td><b>${v.nazev}</b></td><td>${v.text}</td></tr>`).join('')}</table>${pata}`)}

// Sada z 29. 12. 2026: stará společná zadání slouží jako losovací karty pro podmínky výpravy
const STARA_SPOLECNA={'Z města do hor':'Prodloužený víkend','Pohodový víkend':'Obyčejný víkend','Na jeden zátah':'Nedělní výlet','Hezky pomalu':'Týden dovolené','Dlouhý pochod':'Dlouhý přechod','Z hor na pivo':'Vlak nepočká','Mokré boty':'Puchýře','Tvrdá škola':'Těžký batoh','Přesně na doraz':'Krátké zimní dny','Dálkoplaz':'Nalehko','Krok za krokem':'S dětmi'},VYRADIT=['Stále do kopce','Pestrá cesta','Foťák v ruce','Tři vrcholy','Důstojný konec'];
function staraSada(){let t=telo();
 const nove=Object.values(STARA_SPOLECNA);if(nove.length!=VYPRAVY.length||VYPRAVY.some(v=>!nove.includes(v.nazev)))throw Error('tabulka pro starou sadu neodpovídá podmínkám výpravy');
 t=nahrad(t,'Otočte jednu podmínku výpravy. Platí','Vyřaďte 5 společných zadání, která už nejsou potřeba: '+VYRADIT.join(', ')+'.</li><li>Zbylých 11 společných zadání zamíchejte, jedno otočte a v tabulce na konci najděte, jakou podmínku výpravy znamená. Text na kartě neplatí. Podmínka platí');
 t=nahrad(t,'K tomu body ze žlutých koleček míst v úseku, 1 až 3. Obyčejná místa kolečko nemají a body nedávají.','K tomu body za místa. <b>Od čísla ve žlutém kolečku vždy odečtěte 2</b>, nejméně však 0: 5 dá 3 body, 4 dá 2, 3 dá 1, 2 a 1 nedají nic.');
 const i=t.indexOf('<h2>Konec</h2>');
 return html('Pravidla 2 pro první vytištěnou sadu',css,`<div class="hl"><h1>Stezka Českem, karetní hra</h1><p>Pravidla 2 pro sadu karet vytištěnou 29. 12. 2026. Nic nového tisknout nemusíte.</p></div>
 <div class="po"><h2>Co je jinak než minule</h2><ul><li><b>Body za místa:</b> od čísla ve žlutém kolečku odečtěte 2, nejméně 0. Body na kartách zadání platí beze změny. Zadání Sbírka klenotů dál znamená 2 místa s vytištěnou pětkou.</li><li><b>Body za délku:</b> 5 a víc míst 3, 7 a víc 5, 9 a víc 10. Čtyři místa jdou uzavřít, ale za délku nic nedají.</li><li><b>Společná zadání se už neplní.</b> Jedno na začátku vylosuje podmínku výpravy, která platí celou hru.</li><li><b>Dobraná zadání:</b> ze dvou si nemusíte nechat žádné.</li><li><b>Nový úsek hned po uzavření:</b> uzavřít jde kdykoli během vykládání a zbylým vyložením začít další.</li><li><b>Počet oblastí</b> si vyberte. Zkuste 2 sousední místo 3.</li><li><b>Konec:</b> po uzavření posledního úseku má každý další hráč ještě jeden tah.</li></ul></div>
 ${t.slice(0,i)}${priklad(true)}${t.slice(i)}<h2 style="break-before:page;margin-top:0">Podmínky výpravy</h2><p>Nemáte společná zadání vytištěná? Podmínku si vyberte, nebo vylosujte číslo 1 až 11.</p><table class="cel"><tr><th></th><th>Otočená karta</th><th>Podmínka výpravy</th></tr>${Object.entries(STARA_SPOLECNA).map(([s,n],i)=>`<tr><td>${i+1}</td><td>${s}</td><td><b>${n}.</b> ${VYPRAVY.find(v=>v.nazev==n).text}</td></tr>`).join('')}</table>${pata}`)}

const v=process.argv[2];
if(v=='stara-sada')tisk(path.join(koren,'docs/ke-stazeni/pravidla-2-pro-prvni-sadu.pdf'),staraSada());
else if(/^\d+(\.\d+)*$/.test(v||'')){const f=n=>path.join(koren,`docs/ke-stazeni/${n}-${v}.pdf`);if(fs.existsSync(f('karty'))&&process.argv[3]!='--znovu'){console.error(`PDF k verzi ${v} už existují a mají zůstat neměnná. Přepsat: node vydani/pdf.js ${v} --znovu`);process.exit(1)}tisk(f('pravidla'),pravidla(v));tisk(f('karty'),karty(v))}
else{console.error('Použití: node vydani/pdf.js <verze> | stara-sada');process.exit(1)}
