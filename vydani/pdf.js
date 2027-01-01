// Vytvoří PDF k testovací verzi: pravidla a karty k tisku do docs/ke-stazeni/.
// node vydani/pdf.js <verze>        pravidla-<verze>.pdf a karty-<verze>.pdf, hotová verze se nepřepisuje
// node vydani/pdf.js ukazka <soubor.pdf>   23 karet z oblasti 4 na vyzkoušení tisku a vzhledu, střídavě líc a rub
// Potřebuje Chrome (cesta jde změnit proměnnou CHROME).
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const koren=path.join(__dirname,'..'),cti=f=>fs.readFileSync(path.join(koren,f),'utf8');
Object.assign(globalThis,require('../mista.js'),require('../zadani.js'));
const {kMisto,kZad,kRub,kTahak,BARVY}=new Function(cti('karty.js')+';return{kMisto,kZad,kRub,kTahak,BARVY}')();
const index=cti('index.html'),kcss=index.match(/<style id="kcss">([\s\S]*?)<\/style>/)[1];
const pismo=[['Barlow','barlow',[400,500,600,700]],['Barlow Semi Condensed','barlow-semi-condensed',[600,700,800]]].flatMap(([n,s,v])=>v.flatMap(w=>[['latin-ext','U+0100-02BA,U+1E00-1E9F,U+20A0-20C0'],['latin','U+0000-00FF,U+02BB-02DC,U+2000-206F,U+20AC,U+2212']].map(([z,u])=>`@font-face{font-family:"${n}";font-weight:${w};unicode-range:${u};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname,'pismo',`${s}-${z}-${w}-normal.woff2`)).toString('base64')})}`))).join('');
const html=(titul,css,telo)=>`<!DOCTYPE html><html lang="cs"><meta charset="utf-8"><title>${titul}</title><style>${pismo}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;color:#1b1d1f;font-family:Barlow,sans-serif}h1,h2,h3{font-family:"Barlow Semi Condensed",Barlow,sans-serif;line-height:1.1;margin:0}${kcss}${css}</style><body>${telo}</body></html>`;
const tisk=(vystup,h)=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),'pdf-')),f=path.join(d,'s.html');fs.writeFileSync(f,h);fs.mkdirSync(path.dirname(vystup),{recursive:true});
 execFileSync(process.env.CHROME||'google-chrome',['--headless','--no-sandbox','--disable-background-networking','--no-pdf-header-footer',`--print-to-pdf=${vystup}`,'file://'+f],{stdio:'ignore'});fs.rmSync(d,{recursive:true,force:true});console.log(path.relative(koren,vystup),Math.round(fs.statSync(vystup).size/1024)+' kB')};
const dnes=(d=>`${d.getDate()}. ${d.getMonth()+1}. ${d.getFullYear()}`)(new Date());

// ---------- karty ----------
const cssKaret=`@page{size:A4;margin:0}.pg{width:210mm;height:296.5mm;padding:16mm 10.5mm;display:grid;grid-template-columns:repeat(3,63mm);grid-auto-rows:88mm;break-after:page;overflow:hidden}.pg:last-child{break-after:auto}.k>div{border-radius:0}`;
function karty(verze){
 const po9=x=>{const o=[];for(let i=0;i<x.length;i+=9)o.push(x.slice(i,i+9));return o};
 const casti=[...OBLASTI.map((o,i)=>[`${i+1} ${o[0]}`,MISTA.filter(m=>m.obl==i).map(kMisto),BARVY[i]]),['Individuální zadání',ZADANI.map(kZad),'#33383b'],['Podmínky výpravy a 4 taháky pro hráče',[...VYPRAVY.map(kZad),...Array(4).fill(kTahak)],'#c21a27'],['Ruby karet míst (zásoby)',Array(9).fill(kRub),'#24503c']];
 let s=2;const radky=casti.map(([n,k,b])=>{const p=Math.ceil(k.length/9),r=`<tr><td><i style="background:${b}"></i>${n}</td><td>${n.startsWith('Ruby')?'':k.length}</td><td>${p>1?`${s} až ${s+p-1}`:s}</td></tr>`;s+=p;return r}).join('');
 const css=cssKaret+`.uv{height:296.5mm;padding:20mm 18mm;break-after:page;font-size:12pt;line-height:1.45}.uv h1{font-size:30pt;font-weight:800}.uv h2{font-size:17pt;margin:8mm 0 2mm}table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:1.4mm 4mm 1.4mm 0;border-bottom:.3mm solid #c9cac5}td:nth-child(n+2),th:nth-child(n+2){text-align:right}td i{display:inline-block;width:4mm;height:4mm;margin-right:3mm;vertical-align:-.5mm}`;
 return html(`Karty, testovací verze ${verze}`,css,`<div class="uv"><h1>Karty k tisku</h1><p>Stezka Českem, karetní hra, testovací verze ${verze} (${dnes})</p><h2>Co vytisknout</h2><p>Na jednu partii stačí <b>2 sousední oblasti</b>, zadání a podmínky výpravy. Tiskni na A4 v měřítku 100 %, bez přizpůsobení stránce. Karty mají 63 × 88 mm.</p><table><tr><th>Část</th><th>Karet</th><th>Strany</th></tr>${radky}</table><h2>Zásoby na rubu</h2><p>Každá karta místa se dá otočit a použít jako zásoby. Ruby nejsou nutné, stačí kartu položit lícem dolů. Když je chceš mít natištěné, vytiskni poslední stranu na zadní stranu každého listu s místy.</p></div>`+casti.flatMap(([,k])=>po9(k).map(p=>`<div class="pg">${p.join('')}</div>`)).join(''))}

function ukazka(){
 const ids=['jested','hejnice','oresnik','vodopady-stolpichu','cihadla','smedava','jizera','protrzena-prehrada','jizerka','harrachov','mumlavsky-vodopad','vosecka-bouda','tvaroznik','pramen-labe','vysoke-kolo','lucni-bouda','obri-dul','snezka'],m=ids.map(i=>{const x=MISTA.find(m=>m.id==i);if(!x)throw Error('neznámé místo '+i);return x});
 const z=[...['Od pramene k vodopádu','Bouda k boudě','Krkonošská klasika'].map(n=>ZADANI.find(z=>z.nazev==n)),VYPRAVY.find(v=>v.nazev=='Týden dovolené')],rub=Array(9).fill(kRub),pg=k=>`<div class="pg">${k.join('')}</div>`;
 return html('Ukázka karet na vyzkoušení',cssKaret,pg(m.slice(0,9).map(kMisto))+pg(rub)+pg(m.slice(9).map(kMisto))+pg(rub)+pg([...z.map(kZad),kTahak]))}

// ---------- pravidla ----------
// Text pravidel se bere ze záložky Pravidla v index.html, takže je v PDF i na webu stejný.
const telo=()=>{const m=index.match(/<section id="pravidla"[^>]*>([\s\S]*?)\n<h3>Zápisky z testu/);if(!m)throw Error('nenašel jsem pravidla');return m[1].replace(/^<h2>[\s\S]*?<\/h2><p[\s\S]*?<\/p>\n/,'').replace(/<h3>/g,'<h2>').replace(/<\/h3>/g,'</h2>')};
function priklad(){
 const ids=['hejnice','vodopady-stolpichu','pramen-labe','upske-raseliniste','snezka'],k=ids.map(id=>MISTA.find(m=>m.id==id)),noci=new Set([2]);nastav(null);
 const c=casy(k,noci),b=k.map(m=>m.body),mista=b.reduce((a,x)=>a+x,0),del=delka(k.length),h=[1,2,3,4].map(i=>presun(k[i-1],k[i]));
 if(brani(k,noci).length||h.join()!='0,4,2,0'||b.includes(0)||!brani(k,new Set()).length)throw Error('příklad v pravidlech už nesedí, vyber jiná místa');
 const cast=(i,t)=>`<tr><td><b>${t}</b></td><td>${dnu(c[i].chuze)}</td><td>${dnu(c[i].mista)}</td><td><b>${cislo(c[i].chuze+c[i].mista)} ${zeDnu(PRAV.zas)}</b></td></tr>`;
 return`<div class="pr"><h2>Příklad úseku</h2><div class="ra">${k.map((m,i)=>`<div>${kMisto(m)}</div>`+(noci.has(i)?`<div>${kRub}</div>`:'')).join('')}</div>
 <table><tr><th></th><th>Chůze</th><th>Zdržení</th><th>Zásoby</th></tr>${cast(0,'Do doplnění')}${cast(1,'Po doplnění')}</table>
 <p>K ${k[2].nazev==='Pramen Labe'?'Prameni Labe':k[2].nazev} je to ${k[2].km-k[1].km} km, tedy ${dnu(h[1])}. Po doplnění je první mezera ${k[3].km-k[2].km} km, tedy ${dnu(h[2])}. Zbylé mezery jsou pod 13 km a nepočítají se.</p>
 <p><b>Body:</b> místa ${b.join(' + ')} = ${mista}, délka 5 míst = ${del}. Celkem <b>${mista+del} bodů</b> a k tomu splněná zadání.</p></div>`}
const css=`@page{size:A4;margin:13mm 17mm 13mm;@bottom-right{content:counter(page);font:10pt Barlow}}body{font-size:11pt;line-height:1.35}h1{font-size:28pt;font-weight:800}.hl{background:#f7cb2d;margin:0 0 5mm;padding:5mm 6mm}.hl p{margin:1.5mm 0 0;font-weight:500}h2{font-size:15pt;font-weight:700;margin:4mm 0 1.2mm;break-after:avoid}ul,ol{margin:0;padding-left:6mm}li{margin:1mm 0;break-inside:avoid}p{margin:1.5mm 0}table{border-collapse:collapse;margin:1.5mm 0}table:not(.cel){break-inside:avoid}.cel td{padding-right:3.5mm}th,td{border-bottom:.3mm solid #b9bab5;padding:1.1mm 5mm 1.1mm 0;text-align:left;vertical-align:top}tr{break-inside:avoid}.ra{display:grid;grid-template-columns:repeat(6,1fr);gap:2mm;margin:1mm 0 2mm;width:158mm}.pr{break-inside:avoid}.po{border:.7mm solid #c21a27;border-radius:2mm;padding:3mm 5mm;margin:0 0 3mm}.po h2{margin-top:0}.cel{width:100%}.cel td:not(:last-child){white-space:nowrap}.pa{margin-top:6mm;font-size:9.5pt;color:#474c50}`;
const pata='<p class="pa">Nezávislý prototyp, který není nijak spojený s projektem Stezka Českem ani jím schválený. Údaje na kartách nejsou ověřené. © 2027 autoři hry, všechna práva vyhrazena.</p>';
function pravidla(verze){let t=telo();
 const i=t.indexOf('<h2>Konec</h2>');if(i<0)throw Error('chybí kapitola Konec');
 return html(`Pravidla, testovací verze ${verze}`,css,`<div class="hl"><h1>Stezka Českem, karetní hra</h1><p>Pravidla k testovací verzi ${verze} (${dnes}). Skládej z karet míst úseky trasy, hlídej zásoby a plň zadání. Kdo má na konci nejvíc bodů, vyhrává.</p></div>${t.slice(0,i)}${priklad()}${t.slice(i)}<h2>Podmínky výpravy</h2><table class="cel">${VYPRAVY.map(v=>`<tr><td><b>${v.nazev}</b></td><td>do ${v.p.cil} úseků</td><td>${v.popis}</td></tr>`).join('')}</table>${pata}`)}

const v=process.argv[2];
if(v=='ukazka')tisk(path.resolve(process.argv[3]||'ukazka-karet.pdf'),ukazka());else if(/^\d+(\.\d+)*$/.test(v||'')){const f=n=>path.join(koren,`docs/ke-stazeni/${n}-${v}.pdf`);if(fs.existsSync(f('karty'))&&process.argv[3]!='--znovu'){console.error(`PDF k verzi ${v} už existují a mají zůstat neměnná. Přepsat: node vydani/pdf.js ${v} --znovu`);process.exit(1)}tisk(f('pravidla'),pravidla(v));tisk(f('karty'),karty(v))}
else{console.error('Použití: node vydani/pdf.js <verze>');process.exit(1)}
