// Pravidla výpočtu a zadání. p = podmínka, kterou umí ověřit splneno().
// Čas se počítá v půldnech (celá čísla), zobrazuje se přes dnu(). Otočená karta („noc“ v kódu) znamená doplnění zásob.
const ZASOBY=8, PULDEN=12.5; // na kolik půldnů vydrží zásoby, kolik km se ujde za půl dne
// Platná pravidla, může je změnit podmínka výpravy: zas = výdrž zásob, kmP = km za půlden, sleva = o kolik půldnů místa zdrží méně, celkem = nejdelší úsek v půldnech,
// minM/maxM míst v úseku, maxD částí (doplnění + 1), minN doplnění, maxNar nejvyšší stupeň zdržení 1–5, cil = po kolika úsecích hra končí
const ZAKLAD={zas:ZASOBY,kmP:PULDEN,sleva:0,celkem:99,minM:4,maxM:99,maxD:99,minN:0,maxNar:5,cil:4};
const PRAV={...ZAKLAD};
const nastav=pod=>Object.assign(PRAV,ZAKLAD,pod?pod.p:{});
const cislo=h=>h%2?(h>1?(h-1)/2:'')+'½':String(h/2);
const dnu=h=>cislo(h)+(h%2?' dne':h==2?' den':h>2&&h<10?' dny':' dní');
const zeDnu=h=>(h>5&&h<9?'ze ':'z ')+cislo(h)+(h%2?' dne':' dnů'); // „ze 4 dnů“
const zdrzeni=m=>Math.max(0,m.nar-1-PRAV.sleva);
const TYPY={v:'Vrchol',s:'Skály',w:'Voda',p:'Památka',o:'Obec',c:'Chata'};
// chůze mezi dvěma místy v půldnech
const presun=(a,b)=>Math.floor((b.km-a.km)/PRAV.kmP);
// Rozpis částí mezi doplněními [{chuze, mista}] v půldnech. k = karty seřazené podle kilometru, noci = Set indexů, za kterými je doplnění; cesta po něm už jde z nových zásob
function casy(k,noci){const d=[{chuze:0,mista:0}];k.forEach((m,i)=>{if(i){if(noci.has(i-1))d.push({chuze:0,mista:0});d.at(-1).chuze+=presun(k[i-1],m)}d.at(-1).mista+=zdrzeni(m)});return d}
const dny=(k,noci)=>casy(k,noci).map(d=>d.chuze+d.mista);
const DELKY=[[5,3],[7,5],[9,10]]; // od kolika míst, kolik bodů
const delka=n=>DELKY.reduce((b,[m,v])=>n>=m?v:b,0);
const mist=n=>n+(n==1?' místo':n>1&&n<5?' místa':' míst');
// Co ještě brání uzavření úseku (prázdné pole = jde uzavřít)
function brani(k,noci){const o=[],d=noci.size+1,P=PRAV;if(k.length<P.minM)o.push(`chybí ${mist(P.minM-k.length)}`);if(k.length>P.maxM)o.push(`nejvýš ${mist(P.maxM)}`);
 const c=k.length?dny(k,noci):[0],s=c.reduce((a,x)=>a+x,0);if(c.some(x=>x>P.zas))o.push(`zásoby nevydrží, stačí na ${dnu(P.zas)}`);if(s>P.celkem)o.push(`celý úsek smí trvat nejvýš ${dnu(P.celkem)}`);
 if(d>P.maxD)o.push(P.maxD==1?'zásoby nejde doplnit':`zásoby jde doplnit nejvýš ${P.maxD-1}×`);if(noci.size<P.minN)o.push('chybí doplnění zásob');if(k.some(m=>m.nar>P.maxNar))o.push(`jen místa, která zdrží nejvýš ${dnu(P.maxNar-1)}`);return o}
var splneno=function(p,k,noci=new Set()){
 if(k.length<4)return false;
 const v=p.reg==null?k:k.filter(m=>m.obl==p.reg);
 if(p.n&&v.length<p.n)return false;
 for(const t in p.t||{})if(v.filter(m=>m.typ==t).length<p.t[t])return false;
 if(p.od!=null&&k[0].obl!=p.od)return false;
 if(p.do!=null&&k.at(-1).obl!=p.do)return false;
 if(p.odT&&k[0].typ!=p.odT)return false;
 if(p.doT&&k.at(-1).typ!=p.doT)return false;
 if(p.ruz&&new Set(k.map(m=>m.typ)).size<p.ruz)return false;
 if(p.obl&&new Set(k.map(m=>m.obl)).size<p.obl)return false;
 if(p.body&&v.reduce((s,m)=>s+m.body,0)<p.body)return false;
 if(p.tez&&v.filter(m=>m.nar>=4).length<p.tez)return false;
 if(p.nej&&k.filter(m=>m.body>=3).length<p.nej)return false;
 return true}
// oblast(i) | název | text | podmínka
const ZADANI=[
[[0],'Města pod horami','2 obce z oblasti 1',{reg:0,t:{o:2}}],
[[0],'Vzhůru na hřeben','2 vrcholy z oblasti 1, úsek končí vrcholem',{reg:0,t:{v:2},doT:'v'}],
[[0],'Zapomenuté doly','Památka, skály a obec z oblasti 1',{reg:0,t:{p:1,s:1,o:1}}],
[[1],'Voda nad pánví','2 vody z oblasti 2',{reg:1,t:{w:2}}],
[[1],'Krušnohorská magistrála','4 místa z oblasti 2',{reg:1,n:4}],
[[1],'Dva krušné vrcholy','2 vrcholy z oblasti 2',{reg:1,t:{v:2}}],
[[2],'Skalní romantika','3 skály z oblasti 3',{reg:2,t:{s:3}}],
[[2],'Hrady a vyhlídky','Památka a 2 skály z oblasti 3',{reg:2,t:{p:1,s:2}}],
[[2],'Lužické kužely','2 vrcholy z oblasti 3',{reg:2,t:{v:2}}],
[[3],'Od pramene k vodopádu','2 vody z oblasti 4',{reg:3,t:{w:2}}],
[[3],'Bouda k boudě','2 chaty z oblasti 4',{reg:3,t:{c:2}}],
[[3],'Krkonošská klasika','Vrchol, voda a chata z oblasti 4',{reg:3,t:{v:1,w:1,c:1}}],
[[4],'Skalní města','2 skály z oblasti 5',{reg:4,t:{s:2}}],
[[4],'Kaple, hrady, kláštery','2 památky z oblasti 5',{reg:4,t:{p:2}}],
[[4],'Po hraně stěn','4 místa z oblasti 5, aspoň 1 skály',{reg:4,n:4,t:{s:1}}],
[[5],'Betonová hranice','2 památky z oblasti 6',{reg:5,t:{p:2}}],
[[5],'Jiráskova cesta','Vrchol a chata z oblasti 6',{reg:5,t:{v:1,c:1}}],
[[5],'Celé Orlické hory','4 místa z oblasti 6',{reg:5,n:4}],
[[6],'Hřebenem Jeseníků','2 vrcholy z oblasti 7',{reg:6,t:{v:2}}],
[[6],'Kámen a legenda','Skály, památka a chata z oblasti 7',{reg:6,t:{s:1,p:1,c:1}}],
[[6],'Jesenická výzva','2 místa z oblasti 7, která zdrží aspoň 1½ dne',{reg:6,tez:2}],
[[7],'Krajem hradů','2 památky z oblasti 8',{reg:7,t:{p:2}}],
[[7],'Odpočinková dvojdenní','4 místa z oblasti 8',{reg:7,n:4}],
[[7],'Podél Odry','Voda, obec a památka z oblasti 8',{reg:7,t:{w:1,o:1,p:1}}],
[[8],'Beskydské vrcholy','2 vrcholy z oblasti 9',{reg:8,t:{v:2}}],
[[8],'Bohové a kostelíky','2 památky z oblasti 9',{reg:8,t:{p:2}}],
[[8],'Na konec světa','4 místa z oblasti 9',{reg:8,n:4}],
...[['Po hřebeni na východ','v'],['Ze hřebene do pískovců','s'],['Od pískovců do Jizerek','s'],['Z Krkonoš do skal','s'],['Z Broumovska na hřeben','v'],['Z Orlických hor do Jeseníků','v'],['Z Jeseníků do nížiny','p'],['Přes Moravskou bránu','v']].map(([n,t],i)=>[[i,i+1],n,`Start v oblasti ${i+1}, cíl v oblasti ${i+2} je ${{v:'vrchol',s:'skála',p:'památka'}[t]}`,{od:i,do:i+1,doT:t}]),
...[['Dva krušné štíty','v'],['Skály na obou březích','s'],['Hřebenové vyhlídky','v'],['Dvoje skály','s'],['Pevnostní pás','p'],['Dva hřebeny','v'],['Hrady východu','p'],['Mezi hrady a kostely','p']].map(([n,t],i)=>[[i,i+1],n,`${{v:'Vrchol',s:'Skály',p:'Památka'}[t]} z oblasti ${i+1} a ${{v:'vrchol',s:'skály',p:'památka'}[t]} z oblasti ${i+2}`,{obou:t}]),
[[],'Všeho trochu','4 různé typy míst v jednom úseku',{ruz:4}],
[[],'Velký oblouk','Úsek přes 3 oblasti',{obl:3}],
[[],'Sbírka klenotů','2 místa za 3 body',{nej:2}],
[[],'Milovník skal','3 skály odkudkoli',{t:{s:3}}],
[[],'Od pramene k prameni','3 vody odkudkoli',{t:{w:3}}],
[[],'Kronikář','3 památky odkudkoli',{t:{p:3}}],
[[],'Sběrač vrcholů','4 vrcholy odkudkoli',{t:{v:4}}]
].map(([obl,nazev,text,p],i)=>({id:'i'+(i+1),druh:'i',obl,nazev,text,p}));
// Podmínky výpravy: na začátku se otočí jedna a platí pro všechny celou hru
const VYPRAVY=[
['Prodloužený víkend','Vyrazili jste na 4 dny a víc jich není. Zásoby v úseku nejde doplnit.',{maxD:1,cil:2}],
['Týden dovolené','Za týden musíte být zpátky v práci. Celý úsek smí trvat nejvýš 7 dní.',{celkem:14,cil:3}],
['Zavřené obchody','Je svátek a skoro všude mají zavřeno. Zásoby v úseku doplníte nejvýš jednou.',{maxD:2,cil:3}],
['Dlouhý přechod','Kvůli pár kilometrům nejedete. Úsek má aspoň 6 míst.',{minM:6,cil:2}],
['Vlak nepočká','Jízdenky už máte. Úsek má nejvýš 5 míst.',{maxM:5,cil:4}],
['Puchýře','Nové boty byly chyba. Za den ujdete jen 20 km, tedy za půl dne 10.',{kmP:10,cil:3}],
['Těžký batoh','Zabalili jste víc jídla. Zásoby vydrží 5 dní, ale za den ujdete jen 20 km.',{zas:10,kmP:10,cil:3}],
['Nalehko','Malý batoh, rychlý krok. Zásoby vydrží jen 3 dny, ale každé místo vás zdrží o půl dne méně.',{zas:6,sleva:1,cil:3}],
['Zimní přechod','V zimě se jí za dva. Zásoby vydrží jen 3½ dne.',{zas:7,cil:3}],
['S dětmi','Jako místo jdou vyložit jen karty, které zdrží nejvýš 1 den.',{maxNar:3,cil:3}]
].map(([nazev,text,p],i)=>({id:'v'+(i+1),druh:'s',obl:[],nazev,popis:text,text:`${text} Hraje se do ${p.cil} úseků.`,p}));
{const z=splneno;splneno=function(p,k,n){if(p.obou){const o=ob=>k.some(m=>m.obl==ob&&m.typ==p.obou);if(!(o(p.a)&&o(p.a+1)))return false}return z(p,k,n)}}
// body podle toho, jak často šlo zadání splnit z 12 náhodných karet 3 oblastí (4 snadné, 7 střední, 11 těžké)
const BODY_ZADANI=[7,7,11,11,7,7,11,7,11,7,11,7,11,7,7,7,11,7,11,11,7,7,7,11,7,7,4,4,4,4,7,4,4,4,4,7,7,7,7,7,7,7,7,4,4,7,7,11,7,11];
ZADANI.forEach((z,i)=>{z.body=BODY_ZADANI[i];if(z.p.obou)z.p.a=z.obl[0]});
// Zadání použitelná pro vybrané oblasti: patří k nim a z jejich karet jdou splnit (třeba tři různé oblasti ne, když se hraje na dvou)
function zadaniPro(obl,karty){const typ={};karty.forEach(m=>typ[m.typ]=(typ[m.typ]||0)+1);
 return ZADANI.filter(({obl:o,p})=>o.every(x=>obl.includes(x))&&(o.length||((p.obl||0)<=obl.length&&(p.ruz||0)<=Object.keys(typ).length&&karty.filter(m=>m.body>=3).length>=(p.nej||0)&&Object.entries(p.t||{}).every(([t,n])=>(typ[t]||0)>=n))))}
if(typeof module!=='undefined')module.exports={zadaniPro,ZASOBY,PULDEN,DELKY,casy,dnu,zeDnu,cislo,zdrzeni,TYPY,presun,dny,delka,splneno,ZADANI,VYPRAVY,nastav,brani,mist};
// Rozbor zadání na dílčí podmínky: [popis, kolik je, kolik má být, karty, které přispívají]. Musí dávat stejný výsledek jako splneno().
const MN={v:'Vrcholy',s:'Skály',w:'Vody',p:'Památky',o:'Obce',c:'Chaty'};
function rozbor(p,k,noci=new Set()){
 const o=[],v=p.reg==null?k:k.filter(m=>m.obl==p.reg),z=p.reg==null?'':` z oblasti ${p.reg+1}`,a=k[0],b=k.at(-1),ano=(t,ok,kt=[])=>o.push([t,ok?1:0,1,ok?kt:[]]);
 if(p.n)o.push(['Místa'+z,v.length,p.n,v]);
 for(const t in p.t||{}){const x=v.filter(m=>m.typ==t);o.push([MN[t]+z,x.length,p.t[t],x])}
 if(p.obou)for(const r of[p.a,p.a+1]){const x=k.filter(m=>m.obl==r&&m.typ==p.obou);o.push([`${MN[p.obou]} z oblasti ${r+1}`,x.length,1,x])}
 if(p.od!=null)ano(`Start v oblasti ${p.od+1}`,a&&a.obl==p.od,[a]);
 if(p.odT)ano(`Start: ${TYPY[p.odT].toLowerCase()}`,a&&a.typ==p.odT,[a]);
 if(p.do!=null)ano(`Cíl v oblasti ${p.do+1}`,b&&k.length>1&&b.obl==p.do,[b]);
 if(p.doT)ano(`Cíl: ${TYPY[p.doT].toLowerCase()}`,b&&k.length>1&&b.typ==p.doT,[b]);
 if(p.ruz){const s={};k.forEach(m=>s[m.typ]??=m);o.push(['Různé typy míst',Object.keys(s).length,p.ruz,Object.values(s)])}
 if(p.obl){const s={};k.forEach(m=>s[m.obl]??=m);o.push(['Různé oblasti',Object.keys(s).length,p.obl,Object.values(s)])}
 if(p.body)o.push(['Body z míst',v.reduce((s,m)=>s+m.body,0),p.body,[]]);
 if(p.tez){const x=v.filter(m=>m.nar>=4);o.push(['Zdrží aspoň 1½ dne'+z,x.length,p.tez,x])}
 if(p.nej){const x=k.filter(m=>m.body>=3);o.push(['Místa za 3 body',x.length,p.nej,x])}
 return o.map(([t,m,n,kt,ok])=>({t,m,n,kt,ok:ok??m>=n,ano:n==1&&/^(Start|Cíl)/.test(t)}))}
// Nejlepší úsek z ruky (do 9 míst a 3 doplnění, podle platných pravidel); p = zadání, které musí splnit, nebo null
function nejlepsi(ruka,p,hodnota){ruka=[...ruka].sort((a,b)=>a.c-b.c);let best=null;const n=ruka.length;
 for(let m=0;m<1<<n;m++){let c=0;for(let x=m;x;x&=x-1)c++;if(c<PRAV.minM||c>Math.min(9,PRAV.maxM))continue;const k=ruka.filter((_,i)=>m>>i&1);if(k.some(x=>x.nar>PRAV.maxNar))continue;const L=k.length-1,max=Math.min(3,n-c,PRAV.maxD-1);
  // doplnění jen tam, kde je potřeba: jdi po částech a zkoušej, po kterém místě doplnit
  const jdi=(od,s)=>{if(!brani(k,s).length&&(!p||splneno(p,k,s))){const h=hodnota(k,s);if(!best||h>best.h)best={h,k,noci:new Set(s)}}if(s.size<max)for(let i=od;i<L;i++){s.add(i);if(dny(k,s).slice(0,s.size).every(x=>x<=PRAV.zas))jdi(i+1,s);s.delete(i)}};jdi(0,new Set())}
 return best}
if(typeof module!=='undefined')Object.assign(module.exports,{rozbor,nejlepsi,PRAV});
