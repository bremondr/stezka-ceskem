// Hrát: zobrazení partie nad pravidly z hra.js. STEZKA dodává app.js (artefakt), nebo samostatne.js (testovací verze)
{
const $=i=>document.getElementById(i),S=self.STEZKA,{najdi,zad,ok}=S,KL=S.klic||'stezka-hra-zasoby';
const karetZ=o=>MISTA.filter(m=>o.includes(m.obl)&&ok(m)).map(m=>najdi(m.id));
const X=Hra({m:najdi,z:zad,mista:o=>karetZ(o).map(m=>m.id),ukoly:o=>zadaniPro(o,karetZ(o)).filter(ok).map(z=>z.id),vypravy:()=>VYPRAVY.filter(ok).map(z=>z.id)});
let G=null,sel=null,zpet=[],vyb=[],nova=false,vzdat=false,zprava='',odLogu=0,bezi=false,ulozeno='';
const uloz=()=>{try{localStorage.setItem(KL,JSON.stringify(G))}catch{}};
const platna=g=>{try{if(g&&!g.obl)g.obl=[g.start,g.start+1,g.start+2];return g?.v==2&&[...g.bal,...g.odh,...g.nab,...g.hr.flatMap(h=>[...h.ruka,...h.us.map(x=>x.id)])].every(id=>MISTA.some(m=>m.id==id))&&[...g.zbal,...g.volba,...(g.vyp?[g.vyp]:[]),...g.hr.flatMap(h=>h.zad)].every(id=>S.jeZad(id))}catch{return false}};
const cs=(n,a,b,c)=>`${n} ${n==1?a:n>1&&n<5?b:c}`;
const karta=(id,cl='',at='')=>`<button class="kb ${cl}" data-id="${id}" ${at}>${kMisto(najdi(id))}</button>`;
function ukol(id,s){const z=zad(id),ro=rozbor(z.p,s.k,s.noci),hot=s.k.length&&ro.every(x=>x.ok);return`<li class="${hot&&s.jde?'ok':''}"><div>${kZad(z)}</div><div><ul>${ro.map(x=>`<li class="${x.ok?'pl':''}"><div class="pr"><span>${x.ok?'✓ ':''}${x.t}</span><b>${x.ano?(x.ok?'ano':'ne'):x.n?`${x.m} z ${x.n}`:x.m}</b></div>${x.n?`<div class="ba"><i style="width:${Math.min(100,x.m/x.n*100)}%"></i></div>`:''}</li>`).join('')}</ul>${hot?`<b>${s.jde?`Při uzavření +${z.body}`:'Podmínky sedí, úsek ještě nejde uzavřít'}</b>`:''}</div></li>`}
function usekHtml(us,vyklada){const c=vyklada&&sel,pm=c?X.pozice(us,sel,false):[],pn=c?X.pozice(us,sel,true):[];let o='';
 const slot=(i,noc)=>{const s=X.skore(G,0,X.vloz(us,i,sel,noc));return`<button class="b slot ${noc?'nn':''}" data-i="${i}" data-n="${noc?1:''}">${noc?'Doplnit zásoby':'Vyložit sem'}<small class="${s.d.every(x=>x<=PRAV.zas)?'':'zle'}">dny: ${s.d.map(cislo).join(' + ')}</small></button>`};
 for(let i=0;i<=us.length;i++){if(pm.includes(i)||pn.includes(i))o+=`<div class="sl">${pm.includes(i)?slot(i,false):''}${pn.includes(i)?slot(i,true):''}</div>`;if(i<us.length&&i&&!us[i].noc){let a=i-1;while(us[a].noc)a--;const x=najdi(us[a].id),y=najdi(us[i].id);o+=`<div class="cs">${y.km-x.km} km<b>${dnu(presun(x,y))}</b></div>`}if(i<us.length)o+=`<div class="uk">${us[i].noc?kRub:kMisto(najdi(us[i].id))}</div>`}return o}
function kresli(){const hr=$('hrat');if(hr.hidden)return;
 const hraje=G&&!nova;$('h-nas').hidden=!!hraje;$('h-hra').hidden=!hraje;$('h-zpet').hidden=!G;if(!hraje)return;X.prav(G);
 const ja=G.hr[0],mujTah=G.na==0&&G.faze!='konec',s=X.skore(G,0),f=G.faze,konec=f=='konec';
 const kr=(n,t,a)=>`<li ${a?'aria-current="step"':''}>${t}${n}</li>`;
 $('h-kr').innerHTML=konec?'':kr(` ${G.lizl} ze 2`,'Lízni',mujTah&&f=='lizni')+kr(` ${Math.min(2,G.vylozil)} ze 2`,'Vylož',mujTah&&f=='vyloz')+kr(` ${LIMIT}`,'Ruka max',mujTah&&f=='odhod');
 $('h-vy').textContent=konec?'Konec hry':!mujTah?`Hraje ${G.hr[G.na].jmeno}`:f=='zadani'?(G.minV==2?'Vyber aspoň 2 zadání, která si necháš':'Nech si, která chceš, klidně žádné'):f=='lizni'?(G.lizl?'Vezmi ještě jednu kartu':'Vezmi kartu z nabídky, nebo lízni z balíčku'):f=='odhod'?`Moc karet. Klepni na ${cs(ja.ruka.length-LIMIT,'kartu, kterou odhodíš','karty, které odhodíš','karet, které odhodíš')}`:G.vylozil>1?(s.jde?'Vyloženo. Uzavři úsek, nebo ukonči tah':'Vyloženo, ukonči tah'):sel?'Vyber místo v úseku':'Vyber kartu z ruky, nebo ukonči tah';
 const b=[];if(mujTah){if(f=='zadani')b.push(`<button class="b hl" data-a="nechat" ${vyb.length<Math.min(G.minV,G.volba.length)?'disabled':''}>${vyb.length||G.minV?`Nechat vybraná (${vyb.length})`:'Nenechat si žádné'}</button>`);
  if(f=='lizni'){b.push(`<button class="b hl" data-a="balik">Líznout z balíčku</button>`);if(!G.lizl)b.push(`<button class="b" data-a="dzad" ${G.zbal.length?'':'disabled'}>Místo karet 2 zadání</button>`)}
  if(f=='vyloz'){if(s.jde)b.push(`<button class="b zl" data-a="uzavrit">Uzavřít za ${s.cel} b.</button>`);b.push(`<button class="b hl" data-a="konec">Ukončit tah</button>`);if(zpet.length)b.push('<button class="b" data-a="zpet">Vrátit vyložení</button>');if(ja.us.length&&!G.vylozil)b.push(`<button class="b" data-a="vzdat">${vzdat?'Opravdu zahodit celý úsek?':'Vzdát úsek'}</button>`)}}
 if(konec)b.push('<button class="b hl" data-a="znovu">Nová hra</button>');$('h-tl').innerHTML=b.join('');
 $('h-zp').textContent=zprava;$('h-zp').hidden=!zprava;
 $('h-hr').innerHTML=G.hr.map((h,i)=>{const v=h.hotove.reduce((a,x)=>a+x.cel,0);return`<div class="${i==G.na&&!konec?'na':''}"><b>${h.jmeno}</b><span class="bo">${v} b.</span><span>úseky ${h.hotove.length} z ${G.cil}, ruka ${h.ruka.length}, zadání ${h.zad.length}</span></div>`}).join('');
 $('h-ko').textContent=konec?`Odehráno kol: ${G.kolo}`:`${G.kolo}. kolo${G.posledni!=null?', poslední tahy':''}. Balíček ${G.bal.length}, odhozeno ${G.odh.length}, balíček zadání ${G.zbal.length}.`;
 const lg=G.log.slice(odLogu);$('h-lg').innerHTML=lg.map(x=>`<li>${esc(x)}</li>`).join('');$('h-lg').hidden=!lg.length||konec;
 $('h-vo').hidden=!(mujTah&&f=='zadani');$('h-vo').innerHTML=G.volba.map(id=>`<button class="kb ${vyb.includes(id)?'in':''}" data-z="${id}" aria-pressed="${vyb.includes(id)}">${kZad(zad(id))}</button>`).join('');
 $('h-de').hidden=konec;const muz=mujTah&&f=='lizni';
 $('h-na').innerHTML=G.nab.map((id,i)=>karta(id,muz?'jde':'',`data-n="${i}" ${muz?'':'disabled'}`)).join('')+`<button class="kb ${muz?'jde':''}" data-n="-1" ${muz?'':'disabled'} aria-label="Líznout z balíčku">${kRub}</button>`;
 $('h-us').innerHTML=usekHtml(ja.us,mujTah&&f=='vyloz'&&G.vylozil<2)||'<p class="mut" style="margin:auto">Úsek je prázdný. První dvě vyložená místa budou start a cíl.</p>';
 $('h-si').innerHTML=(s.k.length?`<span class="dny">${casDnu(s.cas)}</span>`:'')+(s.k.length?`${cs(s.k.length,'místo','místa','míst')}, zatím ${s.mista} za místa a ${s.del} za délku. ${s.jde?'Jde uzavřít.':`Zatím nejde uzavřít: ${s.br.join(', ')}.`}`:'');
 const ne=sel&&mujTah&&f=='vyloz'&&!X.pozice(ja.us,sel,false).length&&!X.pozice(ja.us,sel,true).length;$('h-ne').textContent=ne?`${najdi(sel).nazev} teď nejde vyložit jako místo ani jako zásoby.`:'';
 $('h-rt').textContent=`Tvoje ruka: ${cs(ja.ruka.length,'karta','karty','karet')}, na konci tahu nejvýš ${LIMIT}`;$('h-rt').className=ja.ruka.length>LIMIT?'zle':'';
 const rj=mujTah&&(f=='odhod'||f=='vyloz'&&G.vylozil<2);
 $('h-ru').innerHTML=[...ja.ruka].sort((a,b)=>najdi(a).c-najdi(b).c).map(id=>karta(id,(sel==id?'in':'')+(f=='odhod'&&mujTah?' pryc':''),rj?'':'disabled')).join('');
 $('h-pd').innerHTML=G.vyp?`<b>${esc(zad(G.vyp).nazev)}.</b> ${esc(zad(G.vyp).text)}`:`Bez podmínky, hraje se do ${G.cil} úseků.`;$('h-uk').innerHTML=ja.zad.map(id=>ukol(id,s)).join('')||'<li style="display:block">Nemáš žádné zadání.</li>';
 $('h-so').innerHTML=G.hr.slice(1).map((h,i)=>`<h3>${h.jmeno}, rozestavěný úsek</h3><div class="ru us">${usekHtml(h.us,false)||'<p class="mut" style="margin:auto">Nic nevyložil.</p>'}</div>`).join('');
 $('h-vh').hidden=!ja.hotove.length&&!konec;$('h-ho').innerHTML=ja.hotove.map(h=>`<li><b>${h.cel} bodů</b>: místa ${h.mista}, délka ${h.del}, zadání ${h.zb}${h.spl.length?` (${h.spl.map(esc).join(', ')})`:''}<br><span class="mut">${h.k.map(esc).join(' → ')}</span></li>`).join('');
 $('h-vy2').hidden=!konec;if(konec){const r=G.hr.map(h=>({h,v:X.vysledek(h)})).sort((a,b)=>b.v.cel-a.v.cel),t=ja.st;
  $('h-ta').innerHTML='<tr><th></th><th>Místa</th><th>Délka</th><th>Zadání</th><th>Nesplněná</th><th>Celkem</th></tr>'+r.map(({h,v})=>`<tr><th>${h.jmeno}</th><td>${v.mista}</td><td>${v.del}</td><td>${v.zb}</td><td>${v.minus?'−'+v.minus:0}</td><td><b>${String(v.cel).replace('-','−')}</b></td></tr>`).join('');
  $('h-ti').textContent=(r.length>1?(r[0].h==ja?'Vyhráváš.':`Vyhrál ${r[0].h.jmeno}.`)+' ':'')+`Tvoje hra: ${cs(t.tahu,'tah','tahy','tahů')}, z toho ${t.bez} bez vyložení, ${`zásoby doplněny ${t.noci}×`}, odhozeno ${t.odhoz}, vzdané úseky ${t.vzdal}.`;
  if(!S.poslat){$('h-ul').disabled=!S.db()||ulozeno==G.id;$('h-us2').textContent=ulozeno==G.id?'Uloženo.':S.db()?'':'Ukládání tady není dostupné.'}}
 }
const po=()=>{uloz();kresli()},spi=ms=>new Promise(r=>setTimeout(r,ms));
async function boti(){if(bezi)return;bezi=true;const g=G;while(G==g&&G.na>0&&G.faze!='konec'){po();await spi(700);if(G!=g)break;X.bot(G)}bezi=false;if(G!=g)return boti();if(G?.na>0&&G.faze!='konec')return boti();po()}
const konecTahu=()=>{sel=null;zpet=[];vzdat=false;zprava='';if(!X.konecTahu(G))return po();odLogu=G.log.length;po();if(G.na>0)boti()};
const start=()=>{G=X.nova({obl:vybrane(),boti:+$('h-bo').value,vyp:$('h-ci').value});G.id=String(Date.now());nova=false;sel=null;zpet=[];vyb=[];zprava='';odLogu=0;$('h-po').value='';po()};
$('h-ob').innerHTML=OBLASTI.map((o,i)=>`<button type="button" class="b" data-o="${i}" style="--o:${BARVY[i]}" aria-pressed="${i>2&&i<5}">${i+1} ${o[0]}</button>`).join('')+'<button type="button" class="b" data-vse="1">Všechny / žádná</button>';
const vybrane=()=>[...$('h-ob').querySelectorAll('[data-o][aria-pressed=true]')].map(b=>+b.dataset.o);
function vyber(){const o=vybrane(),n=karetZ(o).length,h=+$('h-bo').value+1,min=MIN_KARET(h),malo=n<min,mezera=o.some((x,i)=>i&&x-o[i-1]>1);$('h-st').disabled=malo;$('h-oi').className=malo?'zle':'mut';
 $('h-oi').textContent=(o.length?`${cs(o.length,'oblast','oblasti','oblastí')}, ${cs(n,'karta','karty','karet')}. `:'')+(malo?`Pro ${cs(h,'hráče','hráče','hráčů')} je potřeba aspoň ${min} karet, přidej oblast.`:mezera?'Oblasti na sebe nenavazují, chůze mezi nimi zabere hodně času.':o.length>2?'Víc oblastí: karty jsou dál od sebe, hra bude delší a těžší.':'')}
$('h-ci').innerHTML='<option value="nahodne">Náhodná</option>'+VYPRAVY.map(z=>`<option value="${z.id}">${z.nazev}</option>`).join('')+'<option value="">Bez podmínky, do 4 úseků</option>';
$('h-st').onclick=start;
$('h-ob').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.vse){const v=vybrane().length<9;$('h-ob').querySelectorAll('[data-o]').forEach(x=>x.setAttribute('aria-pressed',v))}else b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!='true');vyber()};$('h-bo').onchange=vyber;vyber();$('h-zpet').onclick=()=>{nova=false;kresli()};$('h-nn').onclick=()=>{nova=true;kresli()};
$('h-vo').onclick=e=>{const z=e.target.closest('.kb')?.dataset.z;if(z){vyb=vyb.includes(z)?vyb.filter(x=>x!=z):[...vyb,z];kresli()}};
const vezmi=i=>{if(G.na||G.faze!='lizni')return;const id=X.vezmi(G,i);zprava=id?`Do ruky: ${najdi(id).nazev}, ${najdi(id).km}. km.`:'Karty došly.';po()};
$('h-na').onclick=e=>{const b=e.target.closest('.kb');if(b&&!b.disabled)vezmi(+b.dataset.n)};
$('h-ru').onclick=e=>{const b=e.target.closest('.kb');if(!b||b.disabled)return;const id=b.dataset.id;if(G.faze=='odhod'){X.odhod(G,id);if(G.hr[0].ruka.length<=LIMIT)return konecTahu();return po()}sel=sel==id?null:id;vzdat=false;kresli();if(sel)$('h-us').querySelector('.slot')?.scrollIntoView({block:'nearest',inline:'center'})};
$('h-us').onclick=e=>{const b=e.target.closest('.slot');if(!b||!sel)return;zpet.push(JSON.stringify(G));if(!X.zahraj(G,sel,+b.dataset.i,!!b.dataset.n))zpet.pop();sel=null;zprava='';po()};
$('h-tl').onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a!='vzdat')vzdat=false;
 if(a=='nechat'){X.nechej(G,vyb);vyb=[];po()}else if(a=='balik')vezmi(-1);else if(a=='dzad'){X.vezmiZad(G);zprava='';po()}else if(a=='zpet'){G=JSON.parse(zpet.pop());sel=null;po()}
 else if(a=='uzavrit'){const s=X.uzavri(G);zpet=[];sel=null;zprava=`Úsek za ${s.cel} bodů: místa ${s.mista}, délka ${s.del}, zadání ${s.zb}.`+(G.vylozil<2&&G.posledni==null?` Zbývá ti ${cs(2-G.vylozil,'vyložení','vyložení','vyložení')}, můžeš začít nový úsek.`:'')+(G.posledni===0?G.hr.length>1?' Soupeři mají ještě jeden tah.':' Tím hra končí.':'');po()}
 else if(a=='vzdat'){if(!vzdat){vzdat=true;return kresli()}vzdat=false;X.vzdej(G);zprava='Úsek je pryč, můžeš začít nový.';po()}else if(a=='konec')konecTahu();else if(a=='znovu'){nova=true;kresli()}};
const zaznam=g=>({kdy:new Date().toISOString(),oblasti:g.obl.map(o=>o+1),souperi:g.hr.length-1,verze:2,podminka:g.vyp?zad(g.vyp).nazev:'',cil:g.cil,kol:g.kolo,poznamka:$('h-po').value,hraci:g.hr.map(h=>({jmeno:h.jmeno,...X.vysledek(h),...h.st,nesplneno:h.zad.length,useky:h.hotove}))});
$('h-ul').onclick=async()=>{if(S.poslat)return S.poslat(zaznam(G),$('h-us2'));const db=S.db();if(!db)return;$('h-ul').disabled=true;const g=G;try{await db.doc('partie/'+g.id).set(JSON.parse(JSON.stringify(zaznam(g))));ulozeno=g.id;kresli()}catch{$('h-us2').textContent='Uložení se nepovedlo, zkus to znovu.';$('h-ul').disabled=false}};
let puv=null;try{puv=JSON.parse(localStorage.getItem(KL))}catch{}
self.HRAT={ukaz(){if(!G&&platna(puv))G=puv;puv=null;kresli();if(G&&G.na>0&&G.faze!='konec')boti()},stav:()=>G,nacti(g){if(platna(g))G=g}};
}
