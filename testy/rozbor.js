const {MISTA}=require('../mista.js'),Z=require('../zadani.js');let bad=new Set(),n=0,y=0;
for(let i=0;i<20000;i++){const st=Math.floor(Math.random()*7),a=MISTA.filter(m=>m.obl>=st&&m.obl<st+3).sort(()=>Math.random()-.5).slice(0,4+Math.floor(Math.random()*4)).sort((a,b)=>a.c-b.c),s=new Set();a.forEach((_,j)=>j<a.length-1&&Math.random()<.3&&s.add(j));
for(const z of[...Z.ZADANI,...Z.SPOLECNA]){n++;const x=Z.splneno(z.p,a,s);y+=x;if(x!=Z.rozbor(z.p,a,s).every(r=>r.ok))bad.add(z.id)}}
for(const z of[...Z.ZADANI,...Z.SPOLECNA])if(!Z.rozbor(z.p,[]).length)bad.add('prázdné '+z.id);
console.log(n,y,'neshody',[...bad]);
