{
const $=i=>document.getElementById(i),VER={ano:'Nechat',mozna:'Možná',ven:'Vyhodit'};
let ed={},db=null,pripr=false,tab='mista',obl='0',seznam=[],akt=null,H={start:3,ruka:[],usek:[],noci:[],zad:[],bal:[],hotove:[]},msg='';
const num=(v,a,b,d)=>{v=+v;return Number.isFinite(v)&&v>=a&&v<=b?v:d};
const M=m=>{const e=ed[m.id]||{};return{...m,nazev:e.nazev||m.nazev,popis:e.popis??m.popis,typ:TYPY[e.typ]?e.typ:m.typ,nar:num(e.nar,1,5,m.nar),body:num(e.body,0,9,m.body),ver:e.ver,pozn:e.pozn}};
const ZZ=z=>{const e=ed[z.id]||{};return{...z,nazev:e.nazev||z.nazev,text:e.text||z.text,body:num(e.body,0,20,z.body),ver:e.ver,pozn:e.pozn}};
const kb=(id,html,ver,pozn,cl='')=>`<button class="kb ${cl} ${ver=='ven'?'ven':''}" data-id="${id}">${ver||pozn?`<span class="vs">${[VER[ver],pozn&&'pozn.'].filter(Boolean).join(', ')}</span>`:''}${html}</button>`;
const TABY={mista:'Místa',zadani:'Zadání',hrat:'Hrát',zkouska:'Zkusit úsek',pravidla:'Pravidla',tisk:'Tisk'};
$('nav').innerHTML=Object.entries(TABY).map(([k,v])=>`<button data-t="${k}">${v}</button>`).join('');
$('f-obl').innerHTML='<option value="">Všechny oblasti</option>'+OBLASTI.map((o,i)=>`<option value="${i}">${i+1} ${o[0]}</option>`).join('');
$('f-typ').innerHTML='<option value="">Všechny typy</option>'+Object.entries(TYPY).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
$('z-obl').innerHTML=OBLASTI.slice(0,7).map((_,i)=>`<option value="${i}">Oblasti ${i+1} až ${i+3}: ${OBLASTI[i][0]} …</option>`).join('');
$('tobl').innerHTML=OBLASTI.map((o,i)=>`<button class="b" data-o="${i}" aria-pressed="${i>2&&i<6}">${i+1} ${o[0]}</button>`).join('');
$('rub').innerHTML=kRub;
function hory(){const s=$('hr'),w=s.clientWidth,h=s.clientHeight;if(!w)return;const V=MISTA.filter(m=>m.vyska),X=c=>(c-1)/(MISTA.length-1)*w,Y=v=>h-14-(v-350)/1253*(h-44);
 const pts=[[1,520]];V.forEach((m,i)=>{const p=pts.at(-1);if(m.c-p[0]>2)pts.push([(p[0]+m.c)/2,Math.min(p[1],+m.vyska)*.72+20]);pts.push([m.c,+m.vyska])});pts.push([MISTA.length,480]);
 const at=c=>{for(let i=1;i<pts.length;i++)if(pts[i][0]>=c){const[a,b]=[pts[i-1],pts[i]];return a[1]+(b[1]-a[1])*(c-a[0])/(b[0]-a[0]||1)}return 480};
 let o='';OBLASTI.forEach((_,i)=>{const a=MISTA.filter(m=>m.obl==i),p=a[0].c-(i?.5:0),q=a.at(-1).c+(i<8?.5:0),vn=pts.filter(t=>t[0]>p&&t[0]<q),on=obl===''||+obl==i;o+=`<path data-o="${i}" fill="${on?BARVY[i]:mix(BARVY[i],"#000000",.45)}" d="M${X(p)} ${h}V${Y(at(p))}${vn.map(t=>`L${X(t[0])} ${Y(t[1])}`).join('')}L${X(q)} ${Y(at(q))}V${h}z"/><text x="${(X(p)+X(q))/2}" y="${h-10}" fill="#fff" font-size="15" font-weight="700" text-anchor="middle" pointer-events="none">${i+1}</text>`});
 for(const[id,n]of[['klinovec','Klínovec'],['snezka','Sněžka'],['praded','Praděd'],['lysa-hora','Lysá hora'],...(w>600?[['velka-destna','Velká Deštná']]:[])]){const m=MISTA.find(m=>m.id==id);o+=`<text x="${Math.min(w-34,X(m.c))}" y="${Y(+m.vyska)-7}" font-size="14" font-weight="600" fill="#1b1d1f" text-anchor="middle">${n}</text>`}s.innerHTML=o}
const rh=new ResizeObserver(hory);rh.observe($('hr'));
function mista(){const q=$('f-q').value.toLowerCase(),t=$('f-typ').value,v=$('f-ver').value;
 const a=MISTA.map(M).filter(m=>(obl===''||m.obl==obl)&&(!t||m.typ==t)&&(!q||m.nazev.toLowerCase().includes(q))&&(!v||(v=='pozn'?m.pozn:v=='nic'?!m.ver:m.ver==v)));
 $('mh').textContent=(obl===''?'Celá severní větev':OBLASTI[obl][0])+`, ${a.length} ${a.length==1?'místo':a.length>1&&a.length<5?'místa':'míst'}`;$('mg').innerHTML=a.map(m=>kb(m.id,kMisto(m),m.ver,m.pozn)).join('')||'<p>Nic neodpovídá filtru.</p>'}
function zadani(){$('zi').innerHTML=ZADANI.map(ZZ).map(z=>kb(z.id,kZad(z),z.ver,z.pozn)).join('');$('zs').innerHTML=SPOLECNA.map(ZZ).map(z=>kb(z.id,kZad(z),z.ver,z.pozn)).join('')}
const jeZad=id=>[...ZADANI,...SPOLECNA].find(z=>z.id==id);
const mich=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const najdi=id=>M(MISTA.find(m=>m.id==id));
function rozdej(){const s=H.start,ok=x=>(ed[x.id]||{}).ver!='ven';const bal=mich(MISTA.filter(m=>m.obl>=s&&m.obl<s+3&&ok(m)).map(m=>m.id));
 const zi=mich(ZADANI.filter(z=>ok(z)&&z.obl.every(o=>o>=s&&o<s+3))).slice(0,3).map(z=>z.id),sp=mich(SPOLECNA.filter(ok))[0];H={start:s,ruka:bal.splice(0,8),usek:[],noci:[],zad:[...zi,...(sp?[sp.id]:[])],bal,hotove:[]};msg='';stul()}
const zad=id=>ZZ(jeZad(id)),chip=m=>`${m.c} ${esc(m.nazev)}`;
function stav_(){const k=H.usek.map(najdi).sort((a,b)=>a.c-b.c),noci=new Set();k.forEach((m,i)=>{if(i<k.length-1&&H.noci.includes(m.id+'>'+k[i+1].id))noci.add(i)});return{k,noci}}
function vypocet(k,noci,z=H.zad.map(zad)){const d=k.length?dny(k,noci):[0],silne=d.every(x=>x<=SIL),jde=k.length>=4&&silne,mista=k.reduce((s,m)=>s+m.body,0),del=delka(k.length),spl=z.filter(x=>k.length>=4&&splneno(x.p,k,noci)),zb=spl.reduce((s,x)=>s+x.body,0);return{d,silne,jde,mista,del,spl,zb,cel:mista+del+zb}}
function stul(){PRAV.noc='cely';$('z-obl').value=H.start;const{k,noci}=stav_(),volne=H.ruka.length-k.length-noci.size,v=vypocet(k,noci);
 $('us').innerHTML=k.map((m,i)=>kb(m.id,kMisto(m))+(i<k.length-1?`<button class="b mez" data-m="${m.id}>${k[i+1].id}" aria-pressed="${noci.has(i)}" ${!noci.has(i)&&volne<1?'disabled':''}>${noci.has(i)?'Nocleh':`Přesun ${presun(m,k[i+1])}<br>+ nocleh`}</button>`:'')).join('')||'<p class="mut" style="margin:auto">Vyber z ruky start a cíl, pak vkládej místa mezi ně.</p>';
 $('z-stav').innerHTML=!k.length?'Úsek je prázdný.':v.d.map((x,i)=>`<span class="${x>SIL?'zle':''}">${i+1}. den: ${x} z ${SIL} sil</span>`).join(', ')+'. '+(k.length<4?`Do uzavření chybí ${4-k.length} ${4-k.length==1?'místo':'místa'}.`:v.silne?'Úsek jde uzavřít.':'Přidej nocleh, nebo uber místo.');
 $('z-uzavri').disabled=!v.jde;$('z-uzavri').textContent=v.jde?`Uzavřít za ${v.cel} b.`:'Uzavřít úsek';
 const dal=k.length<4?`od 4 míst, teď ${k.length}`:k.length<7?`${k.length} míst, další přidá ${delka(k.length+1)-v.del}`:`${k.length} míst, víc už nepřidá`;
 $('uc').innerHTML=`<tr class="sk"><td>Místa</td><td>${v.mista}</td></tr>`+k.map(m=>`<tr><td>${chip(m)}</td><td>${m.body}</td></tr>`).join('')+`<tr class="sk"><td>Délka <span class="mut" style="font-weight:400">(${dal})</span></td><td>${v.del}</td></tr><tr class="sk"><td>Splněná zadání</td><td>${v.zb}</td></tr>`+(v.spl.map(z=>`<tr><td>${esc(z.nazev)}${z.druh=='s'?' <span class="mut">(společné, jako první)</span>':''}</td><td>${z.body}</td></tr>`).join('')||'<tr><td class="mut">Zatím žádné</td><td></td></tr>')+`<tr class="so ${v.jde?'':'ne'}"><td>Celkem</td><td>${v.cel}</td></tr>`+(v.jde||!k.length?'':'<tr><td colspan="2" class="mut" style="border:0;text-align:left;font-weight:400;white-space:normal;padding:0">Započítá se, až půjde úsek uzavřít.</td></tr>');
 $('z-msg').textContent=msg;
 $('uz').innerHTML=H.zad.map(zad).map(z=>{const ro=rozbor(z.p,k,noci),ok=v.spl.some(x=>x.id==z.id),hot=ro.every(x=>x.ok);return`<li class="${ok?'ok':''}"><div>${kZad(z)}</div><div><b>${ok?(v.jde?`Splněno, +${z.body} bodů`:'Splněno, ale úsek ještě nejde uzavřít'):hot&&k.length?'Podmínky sedí, chybí délka úseku':`Splněno ${ro.filter(x=>x.ok).length} z ${ro.length} podmínek`}</b><ul>${ro.map(x=>`<li class="${x.ok?'pl':''}"><div class="pr"><span>${x.ok?'✓ ':''}${x.t}</span><b>${x.ano?(x.ok?'ano':'ne'):x.n?`${x.m} z ${x.n}`:x.m}</b></div>${x.n?`<div class="ba"><i style="width:${Math.min(100,x.m/x.n*100)}%"></i></div>`:''}${x.kt.length?`<small class="mut">${x.kt.map(chip).join(', ')}</small>`:''}</li>`).join('')}</ul>${ok?'':`<button class="b" data-z="${z.id}">Ukázat, jak splnit</button>`}</div></li>`}).join('')||'<li style="display:block">Všechna zadání jsou splněná.</li>';
 $('rh').textContent=`Ruka, volné karty: ${volne}`;$('ruka').innerHTML=H.ruka.map(najdi).sort((a,b)=>a.c-b.c).map(m=>kb(m.id,kMisto(m),0,0,H.usek.includes(m.id)?'in':'')).join('');$('z-lizni').disabled=!H.bal.length||H.ruka.length>=14;
 const ne=H.zad.map(zad).filter(z=>z.druh=='i').reduce((s,z)=>s+z.body,0),su=H.hotove.reduce((s,h)=>s+h.cel,0);$('hb').hidden=!H.hotove.length;
 $('ho').innerHTML=H.hotove.map(h=>`<li><b>${h.cel} bodů</b>: místa ${h.mista}, délka ${h.del}, zadání ${h.zb}${h.spl.length?` (${h.spl.map(esc).join(', ')})`:''}<br><span class="mut">${h.k.map(esc).join(' → ')}</span></li>`).join('');
 $('hs').textContent=`Dohromady ${su} bodů. Kdyby hra skončila teď, nesplněná individuální zadání odečtou ${ne}, výsledek ${su-ne}.`}
function poloz(p){PRAV.noc='cely';const b=nejlepsi(H.ruka.map(najdi),p,(k,n)=>vypocet(k,n).cel);if(b){H.usek=b.k.map(m=>m.id);H.noci=[...b.noci].map(i=>b.k[i].id+'>'+b.k[i+1].id)}return b}
function ukaz(){document.body.classList.toggle('hraje',tab=='hrat');for(const t in TABY)$(t).hidden=t!=tab;document.querySelectorAll('#nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.t==tab));({mista,zadani,hrat:()=>self.HRAT.ukaz(),zkouska:()=>H.ruka.length?stul():rozdej()}[tab]||(()=>{}))()}
const jdi=t=>{tab=TABY[t]?t:'mista';ukaz()};
$('nav').onclick=e=>{const t=e.target.dataset.t;if(t){try{history.replaceState(null,'','#'+t)}catch{}jdi(t)}};addEventListener('hashchange',()=>jdi(location.hash.slice(1)));
const vyber=o=>{obl=o;$('f-obl').value=o;hory();if(tab!='mista')jdi('mista');else mista()};
$('hr').onclick=e=>{const o=e.target.dataset?.o;if(o!=null)vyber(o===obl?'':o)};$('f-obl').onchange=e=>vyber(e.target.value);$('f-typ').onchange=$('f-ver').onchange=$('f-q').oninput=mista;
$('z-obl').onchange=e=>{H.start=+e.target.value;rozdej()};$('z-nove').onclick=rozdej;$('z-lizni').onclick=()=>{H.ruka.push(...H.bal.splice(0,2));msg='';stul()};
$('z-nej').onclick=()=>{msg=poloz(null)?'Tohle je nejvíc bodů, které jde z téhle ruky složit.':'Z téhle ruky nejde složit žádný úsek, lízni si.';stul()};
$('uz').onclick=e=>{const id=e.target.dataset.z;if(!id)return;const z=zad(id);msg=poloz(z.p)?`Do úseku jsem položil nejlepší způsob, jak z ruky splnit „${z.nazev}“.`:`„${z.nazev}“ z téhle ruky splnit nejde. Lízni si a zkus to znovu.`;stul();$('z-msg').scrollIntoView({block:'center'})};
$('z-uzavri').onclick=()=>{const{k,noci}=stav_(),v=vypocet(k,noci);if(!v.jde)return;H.hotove.push({cel:v.cel,mista:v.mista,del:v.del,zb:v.zb,spl:v.spl.map(z=>z.nazev),k:k.map(m=>m.nazev)});
 const pryc=new Set(k.map(m=>m.id));H.ruka.map(najdi).filter(m=>!pryc.has(m.id)).sort((a,b)=>a.body-b.body).slice(0,noci.size).forEach(m=>pryc.add(m.id));H.ruka=H.ruka.filter(x=>!pryc.has(x));H.ruka.push(...H.bal.splice(0,Math.max(0,8-H.ruka.length)));
 const sp=v.spl.find(z=>z.druh=='s');H.zad=H.zad.filter(x=>!v.spl.some(z=>z.id==x));if(sp){const n=mich(SPOLECNA.filter(z=>z.id!=sp.id&&(ed[z.id]||{}).ver!='ven'))[0];if(n)H.zad.push(n.id)}
 H.usek=[];H.noci=[];msg='Úsek je uzavřený a ruka doplněná na 8 karet.'+(noci.size?' Na noclehy padly volné karty s nejmíň body.':'')+(sp?' Otočilo se nové společné zadání.':'');stul()};
$('ruka').onclick=$('us').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.m){const m=b.dataset.m;H.noci=H.noci.includes(m)?H.noci.filter(x=>x!=m):[...H.noci,m]}else{const id=b.dataset.id;if(H.usek.includes(id))H.usek=H.usek.filter(x=>x!=id);else{H.usek.push(id);if(H.usek.length+H.noci.length>H.ruka.length)H.noci=[]}
 const k=H.usek.map(najdi).sort((a,b)=>a.c-b.c),par=k.slice(1).map((m,i)=>k[i].id+'>'+m.id);H.noci=H.noci.filter(x=>par.includes(x))}msg='';stul()};
// úprava karty
function nahled(){const z=jeZad(akt);$('d-k').innerHTML=z?kZad(ZZ(z)):kMisto(najdi(akt))}
function otevri(id){akt=id;const z=jeZad(id),o=z?ZZ(z):najdi(id),dis=pripr?'':'disabled',sel=(k,op)=>`<select id="d-${k}" data-k="${k}" ${dis}>${op.map(([v,t])=>`<option value="${v}" ${String(o[k])==String(v)?'selected':''}>${t}</option>`).join('')}</select>`,r=(a,b)=>Array.from({length:b-a+1},(_,i)=>[a+i,a+i]);
 $('d-f').innerHTML=`<div class="ce r">${Object.entries(VER).map(([k,v])=>`<button class="b" data-v="${k}" ${dis} aria-pressed="${o.ver==k}">${v}</button>`).join('')}</div><label class="ce">Název<input id="d-nazev" data-k="nazev" maxlength="60" ${dis} value="${esc(o.nazev)}"></label>`+(z?`<label class="ce">Text zadání<textarea id="d-text" data-k="text" maxlength="200" rows="2" ${dis}>${esc(o.text)}</textarea></label><label>Body ${sel('body',r(1,15))}</label>`:`<label>Typ ${sel('typ',Object.entries(TYPY))}</label><label>Náročnost ${sel('nar',r(1,5))}</label><label>Body ${sel('body',r(1,5))}</label><div class="mut" style="font-size:14px;align-self:end">${o.vyska?o.vyska+' m. ':''}${o.odb?'Odbočka z trasy (odhad).':'Na trase nebo těsně u ní (odhad).'}</div><label class="ce">Popisek<input id="d-popis" data-k="popis" maxlength="80" ${dis} value="${esc(o.popis)}"></label>`)+`<label class="ce">Poznámka k iteraci<textarea id="d-pozn" data-k="pozn" maxlength="1000" rows="3" ${dis} placeholder="Co změnit, co ověřit">${esc(o.pozn)}</textarea></label>`;
 nahled();stav();if(!$('d').open)$('d').showModal()}
const cek={},stav=t=>$('d-s').textContent=t||(pripr?'Úpravy se ukládají samy':db===false?'Tady nejde ukládat, otevři stránku přihlášený':'Připojuji ukládání…');
function uloz(id,p){ed[id]={...ed[id],...p};stav('Ukládám…');clearTimeout(cek[id]);cek[id]=setTimeout(async()=>{const x=JSON.parse(JSON.stringify(ed[id]));try{await db.doc('karty/'+id).set(x);delete cek[id];stav('Uloženo')}catch{stav('Uložení se nepovedlo, zkus to znovu')}},500)}
$('d-f').oninput=e=>{const k=e.target.dataset.k;if(!k||!pripr)return;let v=e.target.value;if(k=='nar'||k=='body')v=+v;uloz(akt,{[k]:v});nahled()};
$('d-f').onclick=e=>{const v=e.target.dataset.v;if(!v||!pripr)return;const n=(ed[akt]||{}).ver==v?'':v;uloz(akt,{ver:n});document.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==n))};
for(const g of['mg','zi','zs'])$(g).onclick=e=>{const b=e.target.closest('.kb');if(b){seznam=[...$(g).querySelectorAll('.kb')].map(x=>x.dataset.id);otevri(b.dataset.id)}};
const krok=d=>otevri(seznam[(seznam.indexOf(akt)+d+seznam.length)%seznam.length]);$('d-p').onclick=()=>krok(-1);$('d-n').onclick=()=>krok(1);$('d-x').onclick=()=>$('d').close();$('d').addEventListener('close',()=>ukaz());
// tisk
$('tobl').onclick=e=>{const b=e.target.closest('button');if(b)b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!='true')};
function tiskHtml(){const O=[...document.querySelectorAll('#tobl [aria-pressed=true]')].map(b=>+b.dataset.o),ok=x=>x.ver!='ven',a=MISTA.map(M).filter(m=>O.includes(m.obl)&&ok(m)).map(kMisto);
 const str=(x,rub)=>{let o='';for(let i=0;i<x.length;i+=9){const p=x.slice(i,i+9);o+=`<div class="pg">${p.join('')}</div>`;if(rub)o+=`<div class="pg">${kRub.repeat(9)}</div>`}return o};
 const z=$('t-zad').checked?[...ZADANI.filter(z=>z.obl.every(o=>O.includes(o))),...SPOLECNA].map(ZZ).filter(ok).map(kZad):[];
 return a.length?`<!DOCTYPE html><html lang="cs"><meta charset="utf-8"><title>Karty k tisku</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Barlow+Semi+Condensed:wght@600;700;800&display=swap"><style>@page{size:A4;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0}.pg{width:210mm;height:296mm;padding:16mm 10.5mm;display:grid;grid-template-columns:repeat(3,63mm);grid-auto-rows:88mm;break-after:page;overflow:hidden}${$('kcss').textContent}.k>div{border-radius:0}</style><body>${str(a,$('t-rub').checked)}${str(z)}</body></html>`:''}
const csv=()=>'\ufeff'+[['cislo','nazev','oblast','typ','narocnost','body','vyska','odbocka','popis','hodnoceni','poznamka'],...MISTA.map(M).map(m=>[m.c,m.nazev,OBLASTI[m.obl][0],TYPY[m.typ],m.nar,m.body,m.vyska,m.odb?'ano':'',m.popis,VER[m.ver]||'',m.pozn||'']),[],['zadani','nazev','oblasti','text','body','hodnoceni','poznamka'],...[...ZADANI,...SPOLECNA].map(ZZ).map(z=>[z.id,z.nazev,z.obl.map(o=>o+1).join(' a '),z.text,z.body,VER[z.ver]||'',z.pozn||''])].map(r=>r.map(v=>{v=String(v??'');if(/^[=+@-]/.test(v))v="'"+v;return'"'+v.replace(/"/g,'""')+'"'}).join(';')).join('\r\n');
self.tiskHtml=tiskHtml;
self.STEZKA={najdi,zad,jeZad,ok:x=>(ed[x.id]||{}).ver!='ven',db:()=>pripr&&db,spust};
const boot=d=>{if(d?.hra)self.HRAT.nacti(d.hra);if(d?.H){H={...H,...d.H};obl=d.obl??obl}$('f-obl').value=obl;jdi(location.hash.slice(1)||d?.tab||'mista')};
const hot=self.claude?.hot;hot?.snapshot?.(()=>({H,obl,tab,hra:self.HRAT?.stav()}));function spust(){hot?.ready?hot.ready(boot):boot(hot?.data);pripoj()}
const use=n=>self.claude?.use?self.claude.use(n).catch(()=>null):Promise.resolve(null);
const pripoj=()=>{use('db').then(x=>{db=x||false;if(!x){stav();return}x.collection('karty').onSnapshot(s=>{const n={};s.docs.forEach(d=>n[d.id]=d.data());for(const id in cek)if(ed[id])n[id]=ed[id];ed=n;if(!s.metadata?.fromCache&&!pripr){pripr=true;if($('d').open)otevri(akt)}if(!$('d').open)ukaz()},()=>{db=false;pripr=false;stav()})});
use('downloads').then(x=>{if(!x){$('t-st').textContent='Stahování tady není dostupné, otevři stránku v prohlížeči.';return}$('t-html').disabled=$('t-csv').disabled=false;
 const s=async(filename,data)=>{if(!data){$('t-st').textContent='Vyber aspoň jednu oblast.';return}try{await x.save({filename,data});$('t-st').textContent='Soubor je připravený.'}catch(e){$('t-st').textContent=e?.code=='declined'?'Stažení zrušeno.':'Stažení se nepovedlo.'}};$('t-html').onclick=()=>s('stezka-karty-k-tisku.html',tiskHtml());$('t-csv').onclick=()=>s('stezka-karty.csv',csv())});
};
}
