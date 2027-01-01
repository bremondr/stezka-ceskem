// Sestaví samostatnou hratelnou verzi do docs/index.html, kterou zveřejňují GitHub Pages.
// Použití: node vydani/vydat.js <verze>, například node vydani/vydat.js 1
const fs=require('fs'),path=require('path'),koren=path.join(__dirname,'..'),cti=f=>fs.readFileSync(path.join(koren,f),'utf8');
const verze=process.argv[2];if(!/^\d+(\.\d+)*$/.test(verze||'')){console.error('Zadej verzi: node vydani/vydat.js 2');process.exit(1)}
const zmeny=`vydani/zmeny/${verze}.md`;if(!fs.existsSync(path.join(koren,zmeny))){console.error(`Nejdřív popiš změny v ${zmeny}, budou v záznamu na GitHubu.`);process.exit(1)}
const h=cti('index.html');
const jeden=(re,co)=>{const m=[...h.matchAll(re)];if(m.length!=1)throw Error(`${co}: v index.html nalezeno ${m.length}×, čekám 1×`);return m[0][0]};
const styl=(z,co)=>jeden(new RegExp(`<style[^>]*>(?:(?!</style>)[\\s\\S])*?${z}(?:(?!</style>)[\\s\\S])*</style>`,'g'),co);
const styly=[styl(':root\\{color-scheme:light dark','základní styl'),styl('container-type:inline-size','styl karet'),styl('\\n\\.uz\\{','styl zadání'),styl('#h-ba\\{','styl hry'),styl('#pravidla ol,','styl pravidel')].join('\n');
const hrat=jeden(/<section id="hrat"[\s\S]*?<\/section>/g,'hra').replace('Uložit partii k iteraci','Zkopírovat výsledek').replace('<span id="h-us2" class="mut" role="status"></span>','$&<textarea id="vystup" rows="6" readonly hidden aria-label="Výsledek k odeslání"></textarea>');
if(!hrat.includes('id="vystup"')||!hrat.includes('Zkopírovat výsledek'))throw Error('hra: tlačítko výsledku se nenašlo');
const pravidla=jeden(/<section id="pravidla"[\s\S]*?<\/section>/g,'pravidla').replace(/\n<h3>Zápisky z testu[\s\S]*<\/section>/,'</section>').replace(' Zápisky z testu jsou dole.','').replace('</p>',`</p><p><a href="ke-stazeni/pravidla-${verze}.pdf">Pravidla v PDF</a> · <a href="ke-stazeni/karty-${verze}.pdf">Karty k tisku v PDF</a></p>`).replace(/(<h2>Pravidla), verze \d+/,'$1');
const skripty=['mista.js','zadani.js','karty.js','hra.js','vydani/samostatne.js','hra-ui.js'].map(cti).join('\n')+'\nSTEZKA.spust();';
if(/<\/script/i.test(skripty))throw Error('skript obsahuje </script');
new Function(skripty); // zastaví vydání při chybě v zápisu skriptů
const d=new Date(),vloz={STYLY:styly,HRAT:hrat,PRAVIDLA:pravidla,SKRIPTY:skripty,VERZE:verze,VERZE_JS:JSON.stringify(verze),DATUM:`${d.getDate()}. ${d.getMonth()+1}. ${d.getFullYear()}`};
const out=cti('vydani/sablona.html').replace(/\{\{(\w+)\}\}/g,(_,k)=>{if(!(k in vloz))throw Error('neznámá značka '+k);return vloz[k]});
fs.mkdirSync(path.join(koren,'docs'),{recursive:true});fs.writeFileSync(path.join(koren,'docs/index.html'),out);fs.writeFileSync(path.join(koren,'docs/.nojekyll'),'');
console.log(`docs/index.html, verze ${verze}, ${Math.round(out.length/1024)} kB`);
// pravidla a karty v PDF, hotové PDF se nepřepisuje
if(fs.existsSync(path.join(koren,`docs/ke-stazeni/karty-${verze}.pdf`)))console.log(`PDF k verzi ${verze} už existují, nechávám je.`);else require('child_process').execFileSync(process.execPath,[path.join(__dirname,'pdf.js'),verze],{stdio:'inherit'});
const soubory=`\n\n## Ke stažení\n- [Pravidla v PDF](https://bremondr.github.io/stezka-ceskem/ke-stazeni/pravidla-${verze}.pdf)\n- [Karty k tisku v PDF](https://bremondr.github.io/stezka-ceskem/ke-stazeni/karty-${verze}.pdf)\n`;
console.log('\nPo nahrání na GitHub založ záznam v Releases (předvyplněný formulář):\nhttps://github.com/bremondr/stezka-ceskem/releases/new?'+new URLSearchParams({tag:'test-'+verze,target:'main',title:'Testovací verze '+verze,prerelease:'1',body:cti(zmeny).trimEnd()+soubory}));
