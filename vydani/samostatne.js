// Náhrada za app.js v testovací verzi: karty bez úprav, výsledek se místo ukládání kopíruje
{
const mi=new Map(MISTA.map(m=>[m.id,m])),za=new Map([...ZADANI,...VYPRAVY].map(z=>[z.id,z])),$=i=>document.getElementById(i);
const text=(r)=>[`Stezka Českem, karetní hra: testovací verze ${VERZE}`,`Oblasti ${r.oblasti.join(', ')}, podmínka: ${r.podminka||'žádná'}, nocleh: ${r.nocleh=='cely'?'ruší celý přesun':'odpustí 1 sílu'}, odehraných kol: ${r.kol}`,
 ...r.hraci.map(h=>`${h.jmeno}: ${h.cel} b. (místa ${h.mista}, délka ${h.del}, zadání ${h.zb}, nesplněná ${-h.minus}). Splněno ${h.useky.reduce((a,u)=>a+u.spl.length,0)} zadání, nesplněno ${h.nesplneno}. Úseky: ${h.useky.map(u=>u.k.length+' míst').join(', ')||'žádný'}. Tahů ${h.tahu}, bez vyložení ${h.bez}, zahozené úseky ${h.vzdal}.`),
 `Poznámka: ${r.poznamka||'-'}`].join('\n');
self.STEZKA={najdi:id=>mi.get(id),zad:id=>za.get(id),jeZad:id=>za.get(id),ok:()=>true,db:()=>false,klic:'stezka-test-'+VERZE,
 async poslat(r,stav){const t=text(r),v=$('vystup');v.value=t;v.hidden=false;try{await navigator.clipboard.writeText(t);stav.textContent='Zkopírováno, pošli to autorům.'}catch{v.select();stav.textContent='Zkopíruj text níže a pošli ho autorům.'}},
 spust(){const jdi=()=>{const p=location.hash=='#pravidla';document.body.classList.toggle('hraje',!p);$('hrat').hidden=p;$('pravidla').hidden=!p;document.querySelectorAll('nav a').forEach(a=>a.setAttribute('aria-current',(a.hash=='#pravidla')==p));if(!p)HRAT.ukaz();scrollTo(0,0)};addEventListener('hashchange',jdi);jdi()}};
}
