const {MISTA}=require('../mista.js');const Z=require('../zadani.js');
let S=7;const R=()=>(S=S*16807%2147483647)/2147483647;const deal=(a,n)=>{a=[...a];for(let i=0;i<n;i++){const j=i+Math.floor(R()*(a.length-i));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)};
function variants(k){// noci: greedy a pár variant do 2 noclehů
 const L=k.length-1,o=[];const ok=s=>Z.dny(k,s).every(x=>x<=Z.SIL);
 for(let a=-1;a<L;a++)for(let b=a;b<L;b++){if(a<0&&b>=0)continue;const s=new Set([a,b].filter(x=>x>=0));if(ok(s))o.push(s)}return o}
const H=+process.argv[2]||12,T=120;
const segs=h=>{h.sort((a,b)=>a.c-b.c);const o=[];for(let m=0;m<1<<h.length;m++){let c=0,x=m;while(x){c+=x&1;x>>=1}if(c<4||c>6)continue;const k=h.filter((_,i)=>m>>i&1);const v=variants(k).filter(n=>c+n.size<=h.length);if(v.length)o.push([k,v])}return o};
const out={};const rand=(a,b)=>a+Math.floor(R()*(b-a+1));
const cache=[];for(let st=0;st<7;st++)cache[st]=Array.from({length:T},()=>segs(deal(MISTA.filter(m=>m.obl>=st&&m.obl<st+3),H)));
for(const z of [...Z.ZADANI,...Z.SPOLECNA]){const lo=z.obl.length?Math.max(0,Math.max(...z.obl)-2):0,hi=z.obl.length?Math.min(6,Math.min(...z.obl)):6;let ok=0,n=0;for(let st=lo;st<=hi;st++)for(const g of cache[st]){n++;if(g.some(([k,v])=>v.some(s=>Z.splneno(z.p,k,s))))ok++}out[z.id]=ok/n;console.log(z.id,(ok/n).toFixed(2),z.nazev,'|',z.text)}

