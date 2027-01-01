// Pravidla výpočtu a zadání. p = podmínka, kterou umí ověřit splneno().
const SIL=8, KROK=10;
// noc: 'cely' = nocleh ruší celý přesun, 'cast' = odpustí jen 1 sílu a zbytek jde do dalšího dne
const PRAV={noc:'cely'};
const TYPY={v:'Vrchol',s:'Skály',w:'Voda',p:'Památka',o:'Obec',c:'Chata'};
const presun=(a,b)=>Math.floor((b.c-a.c)/KROK);
// karty seřazené podle čísla, noci = Set indexů, za kterými je nocleh (nocleh ruší cenu přesunu)
function dny(k,noci){const d=[0];k.forEach((m,i)=>{if(i){if(noci.has(i-1))d.push(PRAV.noc=='cast'?Math.max(0,presun(k[i-1],m)-1):0);else d[d.length-1]+=presun(k[i-1],m)}d[d.length-1]+=m.nar});return d}
const delka=n=>n<4?0:n==4?3:n==5?6:n==6?10:15;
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
 if(p.max&&k.some(m=>m.nar>p.max))return false;
 if(p.do5&&k.at(-1).body!=5)return false;
 if(p.petky&&k.filter(m=>m.body==5).length<p.petky)return false;
 if(p.noci!=null&&noci.size!=p.noci)return false;
 if(p.minN&&noci.size<p.minN)return false;
 if(p.plny&&!dny(k,noci).includes(SIL))return false;
 if(p.rostouci&&k.some((m,i)=>i&&m.nar<k[i-1].nar))return false;
 if(p.blizko&&k.some((m,i)=>i&&m.c-k[i-1].c>p.blizko))return false;
 if(p.rozpeti&&k.at(-1).c-k[0].c<p.rozpeti)return false;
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
[[6],'Jesenická výzva','2 místa z oblasti 7 s náročností 4 a víc',{reg:6,tez:2}],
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
[[],'Sbírka klenotů','2 místa za 5 bodů',{petky:2}],
[[],'Milovník skal','3 skály odkudkoli',{t:{s:3}}],
[[],'Od pramene k prameni','3 vody odkudkoli',{t:{w:3}}],
[[],'Kronikář','3 památky odkudkoli',{t:{p:3}}],
[[],'Sběrač vrcholů','4 vrcholy odkudkoli',{t:{v:4}}]
].map(([obl,nazev,text,p],i)=>({id:'i'+(i+1),druh:'i',obl,nazev,text,p}));
const SPOLECNA=[
['Na jeden zátah','Úsek bez noclehu',{noci:0}],
['Hezky pomalu','Úsek se 2 noclehy',{minN:2}],
['Přesně na doraz','Aspoň jeden den využije přesně 8 sil',{plny:1}],
['Krok za krokem','Mezi sousedními místy je nejvýš 5 čísel',{blizko:5}],
['Dálkoplaz','Mezi startem a cílem je aspoň 50 čísel',{rozpeti:50}],
['Stále do kopce','Aspoň 5 míst a náročnost po cestě nikdy neklesne',{n:5,rostouci:1}],
['Pohodový víkend','Všechna místa mají náročnost nejvýš 2',{max:2}],
['Tvrdá škola','3 místa s náročností 4 a víc',{tez:3}],
['Z města do hor','Start v obci, cíl na vrcholu',{odT:'o',doT:'v'}],
['Z hor na pivo','Start na vrcholu, cíl v obci',{odT:'v',doT:'o'}],
['Dlouhý pochod','Úsek aspoň ze 6 míst',{n:6}],
['Pestrá cesta','5 různých typů míst',{ruz:5}],
['Foťák v ruce','Místa v úseku dají dohromady aspoň 24 bodů',{body:24}],
['Tři vrcholy','3 vrcholy v jednom úseku',{t:{v:3}}],
['Mokré boty','2 vody v jednom úseku',{t:{w:2}}],
['Důstojný konec','Cílem úseku je místo za 5 bodů',{do5:1}]
].map(([nazev,text,p],i)=>({id:'s'+(i+1),druh:'s',obl:[],nazev,text,p,body:5}));
{const z=splneno;splneno=function(p,k,n){if(p.obou){const o=ob=>k.some(m=>m.obl==ob&&m.typ==p.obou);if(!(o(p.a)&&o(p.a+1)))return false}return z(p,k,n)}}
// body podle toho, jak často šlo zadání splnit z 12 náhodných karet 3 oblastí (4 snadné, 7 střední, 11 těžké)
const BODY_ZADANI=[7,7,11,11,7,7,11,7,11,7,11,7,11,7,7,7,11,7,11,11,7,7,7,11,7,7,4,4,4,4,7,4,4,4,4,7,7,7,7,7,7,7,7,4,4,7,7,11,7,11];
ZADANI.forEach((z,i)=>{z.body=BODY_ZADANI[i];if(z.p.obou)z.p.a=z.obl[0]});
if(typeof module!=='undefined')module.exports={SIL,TYPY,presun,dny,delka,splneno,ZADANI,SPOLECNA};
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
 if(p.do5)ano('Cíl je místo za 5 bodů',b&&k.length>1&&b.body==5,[b]);
 if(p.ruz){const s={};k.forEach(m=>s[m.typ]??=m);o.push(['Různé typy míst',Object.keys(s).length,p.ruz,Object.values(s)])}
 if(p.obl){const s={};k.forEach(m=>s[m.obl]??=m);o.push(['Různé oblasti',Object.keys(s).length,p.obl,Object.values(s)])}
 if(p.body)o.push(['Body z míst',v.reduce((s,m)=>s+m.body,0),p.body,[]]);
 if(p.tez){const x=v.filter(m=>m.nar>=4);o.push(['Náročnost 4 a víc'+z,x.length,p.tez,x])}
 if(p.max){const x=k.filter(m=>m.nar>p.max);o.push([`Místa s náročností nad ${p.max} (nesmí být žádné)`,x.length,0,x,x.length==0&&k.length>0])}
 if(p.petky){const x=k.filter(m=>m.body==5);o.push(['Místa za 5 bodů',x.length,p.petky,x])}
 if(p.noci!=null)o.push([p.noci?'Noclehy':'Noclehy (nesmí být žádný)',noci.size,p.noci,[],noci.size==p.noci&&k.length>0]);
 if(p.minN)o.push(['Noclehy',noci.size,p.minN,[]]);
 if(p.plny)o.push([`Dny využité přesně na ${SIL} sil`,k.length?dny(k,noci).filter(x=>x==SIL).length:0,1,[]]);
 if(p.rostouci){const x=k.filter((m,i)=>i&&m.nar<k[i-1].nar);o.push(['Místa, kde náročnost klesla (nesmí být žádné)',x.length,0,x,!x.length&&k.length>1])}
 if(p.blizko){const x=k.filter((m,i)=>i&&m.c-k[i-1].c>p.blizko);o.push([`Mezery nad ${p.blizko} čísel (nesmí být žádná)`,x.length,0,x,!x.length&&k.length>1])}
 if(p.rozpeti)o.push(['Čísel mezi startem a cílem',k.length>1?b.c-a.c:0,p.rozpeti,[]]);
 return o.map(([t,m,n,kt,ok])=>({t,m,n,kt,ok:ok??m>=n,ano:n==1&&/^(Start|Cíl)/.test(t)}))}
// Nejlepší úsek z ruky (4 až 6 míst, nejvýš 2 noclehy); p = zadání, které musí splnit, nebo null
function nejlepsi(ruka,p,hodnota){ruka=[...ruka].sort((a,b)=>a.c-b.c);let best=null;const n=ruka.length;
 for(let m=0;m<1<<n;m++){let c=0;for(let x=m;x;x&=x-1)c++;if(c<4||c>6)continue;const k=ruka.filter((_,i)=>m>>i&1),L=k.length-1,vol=n-c;
  for(let a=-1;a<L;a++)for(let b=a;b<L;b++){if(a<0&&b>=0)break;const s=new Set([a,b].filter(x=>x>=0));if(s.size>vol||!dny(k,s).every(x=>x<=SIL)||p&&!splneno(p,k,s))continue;const h=hodnota(k,s);if(!best||h>best.h)best={h,k,noci:s}}}
 return best}
if(typeof module!=='undefined')Object.assign(module.exports,{rozbor,nejlepsi,PRAV,SIL});
