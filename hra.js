// Pravidla partie bez zobrazení. K = {m(id) karta, z(id) zadání, mista(oblasti) id karet, ukoly(oblasti) id zadání, vypravy() id podmínek výpravy}
const LIMIT=6, NABIDKA=5;
// kolik karet míst je potřeba, aby se hra nezasekla na prázdném balíčku
const MIN_KARET=hracu=>hracu*10+5;
function Hra(K,R=Math.random){
 const mich=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const X={};
 // podmínka výpravy: id, 'nahodne', nebo '' pro hru bez podmínky
 X.prav=G=>nastav(G.vyp&&K.z(G.vyp));
 X.nova=({obl,boti,vyp})=>{if(vyp=='nahodne')vyp=mich(K.vypravy())[0]||'';const G={v:2,obl,vyp,cil:nastav(vyp&&K.z(vyp)).cil,kolo:1,na:0,faze:'zadani',lizl:0,vylozil:0,bal:mich(K.mista(obl)),odh:[],nab:[],zbal:mich(K.ukoly(obl)),volba:[],minV:2,posledni:null,log:[]};
  G.hr=Array.from({length:boti+1},(_,i)=>({jmeno:i?'Soupeř '+'AB'[i-1]:'Ty',bot:i>0,ruka:G.bal.splice(0,LIMIT),us:[],zad:[],hotove:[],ceka:0,st:{tahu:0,bez:0,noci:0,vzdal:0,odhoz:0}}));
  G.nab=G.bal.splice(0,NABIDKA);
  G.hr.forEach((h,i)=>{const t=G.zbal.splice(0,3);if(i)h.zad=t.sort((a,b)=>K.z(a).body-K.z(b).body).slice(0,2),G.zbal.unshift(...t.slice(2));else G.volba=t});return G};
 X.usek=us=>{const k=[],noci=new Set();us.forEach(x=>x.noc?noci.add(k.length-1):k.push(K.m(x.id)));return{k,noci}};
 const dopln=G=>{while(G.nab.length<NABIDKA){const c=lizniB(G);if(!c)break;G.nab.push(c)}};
 const lizniB=G=>{if(!G.bal.length&&G.odh.length){G.bal=mich(G.odh);G.odh=[];G.log.push('Balíček došel, zamíchaly se odhozené karty.')}return G.bal.shift()};
 // kam jde karta vložit; počítá s pravidly nastavenými přes X.prav
 X.pozice=(us,id,noc)=>{const n=us.filter(x=>!x.noc).length,o=[];if(noc){if(us.length-n>=PRAV.maxD-1)return o;if(n>1)for(let i=1;i<us.length;i++)if(!us[i-1].noc&&!us[i].noc)o.push(i);return o}
  if(n>=PRAV.maxM||K.m(id).nar>PRAV.maxNar)return o;const c=K.m(id).c;if(!n)return[0];if(n==1)return[c<K.m(us[0].id).c?0:1];
  for(let i=1;i<us.length;i++){let a=i-1,b=i;while(us[a].noc)a--;while(us[b].noc)b++;if(K.m(us[a].id).c<c&&c<K.m(us[b].id).c)o.push(i)}return o};
 X.vloz=(us,i,id,noc)=>[...us.slice(0,i),{id,noc:!!noc},...us.slice(i)];
 X.skore=(G,pi,us=G.hr[pi].us)=>{X.prav(G);const h=G.hr[pi],{k,noci}=X.usek(us),d=k.length?dny(k,noci):[0],br=brani(k,noci),mista=k.reduce((s,m)=>s+m.body,0),del=delka(k.length);
  const spl=h.zad.filter(id=>splneno(K.z(id).p,k,noci)),zb=spl.reduce((s,id)=>s+K.z(id).body,0);
  return{k,noci,d,cas:k.length?casy(k,noci):[],br,jde:!br.length,mista,del,spl,zb,cel:mista+del+zb}};
 X.vezmi=(G,i)=>{const h=G.hr[G.na];const id=i<0?lizniB(G):G.nab.splice(i,1)[0];if(id){h.ruka.push(id);dopln(G)}G.lizl++;if(G.lizl>1||!id)G.faze='vyloz';return id};
 X.vezmiZad=G=>{G.volba=G.zbal.splice(0,2);G.minV=0;G.faze='zadani'};
 X.nechej=(G,ids)=>{const h=G.hr[G.na];h.zad.push(...ids);G.zbal.push(...G.volba.filter(x=>!ids.includes(x)));G.volba=[];G.faze=G.minV==2?'lizni':'vyloz';G.minV=0};
 X.zahraj=(G,id,i,noc)=>{X.prav(G);const h=G.hr[G.na];if(G.vylozil>1||!X.pozice(h.us,id,noc).includes(i))return false;h.us=X.vloz(h.us,i,id,noc);h.ruka=h.ruka.filter(x=>x!=id);G.vylozil++;if(noc)h.st.noci++;return true};
 X.uzavri=G=>{const h=G.hr[G.na],s=X.skore(G,G.na);if(!s.jde)return null;h.hotove.push({cel:s.cel,mista:s.mista,del:s.del,zb:s.zb,spl:s.spl.map(id=>K.z(id).nazev),k:s.k.map(m=>m.nazev),noci:s.noci.size});
  h.zad=h.zad.filter(x=>!s.spl.includes(x));
  G.odh.push(...h.us.map(x=>x.id));h.us=[];// kdo první uzavře poslední úsek, spustí konec: ostatní mají ještě jeden tah
  if(h.hotove.length>=G.cil&&G.posledni==null)G.posledni=G.na;return s};
 X.vzdej=G=>{const h=G.hr[G.na];G.odh.push(...h.us.map(x=>x.id));h.us=[];h.st.vzdal++};
 X.odhod=(G,id)=>{const h=G.hr[G.na];h.ruka=h.ruka.filter(x=>x!=id);G.odh.push(id);h.st.odhoz++};
 // vrací false, když je v ruce moc karet
 X.konecTahu=G=>{const h=G.hr[G.na];if(h.ruka.length>LIMIT){G.faze='odhod';return false}h.st.tahu++;if(!G.vylozil){h.st.bez++;h.ceka++}else h.ceka=0;G.lizl=G.vylozil=0;G.faze='lizni';G.na=(G.na+1)%G.hr.length;
  if(G.na===G.posledni){G.faze='konec';return true}
  if(!G.na)G.kolo++;
  return true};
 X.vysledek=h=>{const s=f=>h.hotove.reduce((a,x)=>a+x[f],0),minus=h.zad.reduce((a,id)=>a+K.z(id).body,0);return{mista:s('mista'),del:s('del'),zb:s('zb'),minus,cel:s('cel')-minus}};
 // jednoduchý soupeř: zkouší všechna vyložení jedné až dvou karet a hodnotí výsledný stav
 const hodnot=(G,pi,us,ruka)=>{if(!us.length)return 0;const s=X.skore(G,pi,us);let v=2+s.k.length*2+s.mista+s.del+(s.k.length>=4?s.zb:0)-s.d.reduce((a,x)=>a+Math.max(0,x-PRAV.zas)*3,0)-Math.max(0,s.d.reduce((a,x)=>a+x,0)-PRAV.celkem)*3-s.noci.size*.8-Math.max(0,PRAV.minN-s.noci.size)*4;const cile=Math.min(6,PRAV.maxM);
  for(const id of G.hr[pi].zad)if(!s.spl.includes(id)){const r=rozbor(K.z(id).p,s.k,s.noci);v+=K.z(id).body*.45*r.reduce((a,x)=>a+(x.ok?1:x.n?Math.min(1,x.m/x.n):0),0)/r.length}
  const vejde=ruka.filter(id=>X.pozice(us,id,false).length).length;v+=s.k.length<cile?Math.min(vejde,cile-s.k.length)*1.3:0;if(s.k.length>1)v-=Math.max(0,s.k.at(-1).km-s.k[0].km-160)*.026;return v};
 const tahy=(us,ruka)=>{const o=[];for(const id of ruka)for(const noc of[false,true])for(const i of X.pozice(us,id,noc))o.push([id,i,noc]);return o};
 X.bot=G=>{X.prav(G);const pi=G.na,h=G.hr[pi],co=[];const H=(us,r)=>hodnot(G,pi,us,r);
  if(!h.zad.length&&G.zbal.length>1&&G.posledni==null){X.vezmiZad(G);const t=[...G.volba].sort((a,b)=>K.z(a).body-K.z(b).body);X.nechej(G,[t[0]]);co.push('dobral si zadání')}
  else while(G.faze=='lizni'){let nej=-1,nv=2;G.nab.forEach((id,i)=>{const b=H(h.us,h.ruka);const v=h.us.length?Math.max(...X.pozice(h.us,id,false).map(p=>H(X.vloz(h.us,p,id),h.ruka)),b-9)-b:K.m(id).body+.5;if(v>nv){nv=v;nej=i}});const id=X.vezmi(G,nej);co.push(nej<0?'lízl z balíčku':`vzal ${K.m(id).nazev}`)}
  const vykladej=()=>{while(G.vylozil<2){const z=H(h.us,h.ruka);let b=null,bv=z+.3;for(const t of tahy(h.us,h.ruka)){const us=X.vloz(h.us,t[1],t[0],t[2]),r=h.ruka.filter(x=>x!=t[0]);let v=H(us,r);if(G.vylozil<1&&r.length)for(const u of tahy(us,r))v=Math.max(v,H(X.vloz(us,u[1],u[0],u[2]),r.filter(x=>x!=u[0]))-.4);if(v>bv){bv=v;b=t}}
   if(!b)break;X.zahraj(G,...b);co.push(b[2]?'doplnil zásoby':`vyložil ${K.m(b[0]).nazev}`)}};vykladej();
  const s=X.skore(G,pi);if(s.jde){const jeste=s.k.length<Math.min(6,PRAV.maxM)&&G.posledni==null&&h.ruka.some(id=>X.pozice(h.us,id,false).some(p=>{const q=X.skore(G,pi,X.vloz(h.us,p,id));return q.jde&&q.cel>s.cel+3}));if(!jeste){X.uzavri(G);co.push(`uzavřel úsek za ${s.cel} bodů`);if(G.posledni==null)vykladej()}}
  else if(!G.vylozil&&h.ceka>1&&h.us.length){X.vzdej(G);co.push('vzdal rozestavěný úsek')}
  while(h.ruka.length>LIMIT){const x=[...h.ruka].sort((a,b)=>(X.pozice(h.us,a,false).length?5:0)+K.m(a).body-(X.pozice(h.us,b,false).length?5:0)-K.m(b).body)[0];X.odhod(G,x)}
  const kolo=G.kolo;G.log.push(`${kolo}. kolo, ${h.jmeno}: ${co.join(', ')}.`);X.konecTahu(G)};
 return X}
if(typeof module!=='undefined')module.exports={Hra,LIMIT,MIN_KARET};
