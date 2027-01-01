// Místa severní větve v pořadí ze západu na východ. Z pořadí a délek oblastí se počítá kilometr na kartě.
// název | typ (v vrchol, s skály, w voda, p památka, o obec, c chata) | stupeň zdržení 1–5 (0, ½, 1, 1½, 2 dny) | body 0–3 | výška vrcholu | + = odbočka z hlavní trasy (odhad) | popisek
const OBLASTI=[
["Ašsko a západní Krušnohoří","Krásná – Klínovec",110],
["Krušné hory","Krušné hory",162],
["Švýcarsko a Lužické hory","České Švýcarsko – Lužické hory",107],
["Jizerky a Krkonoše","Jizerské hory – Krkonoše",107],
["Adršpach a Broumovsko","Adršpach – Broumovsko",98],
["Orlické hory","Orlické hory",92],
["Jeseníky","Jeseníky",142],
["Podbeskydí","Podbeskydí",58],
["Beskydy","Beskydy",105]];
const MISTA_TXT=[`
Nejzápadnější bod ČR|p|1|2|||Tady to celé začíná
Krásná|o|1|0|||První vesnice na cestě
Háj u Aše|v|2|0|758|+|Kamenná rozhledna nad Aší
Trojmezí u Hranic|p|2|1||+|Čechy, Bavorsko, Sasko
Hrad Vildštejn|p|2|1||+|Románský hrad ve Skalné
Luby|o|1|0|||Město houslařů
Vysoký kámen|s|3|2|773||Skalní hradba nad lesy
Kraslice|o|2|0|||Hudební nástroje a krajka
Olověný vrch|v|3|1|802||Rozhledna nad Bublavou
Bublava|o|2|0|||Začátek krušnohorského hřebene
Špičák u Kraslic|v|4|1|991|+|Strmý kopec nad Stříbrnou
Přebuz|o|2|0|||Bývalé hornické město
Důl Rolava|p|2|2|||Ruiny cínového dolu
Velké jeřábí jezero|w|3|2||+|Rašeliniště na náhorní plošině
Horní Blatná|o|1|0|||Renesanční hornické město
Vlčí jámy|s|3|2|||Propadlé doly, led i v létě
Blatenský vrch|v|3|1|1043||Rozhledna nad Blatnou
Blatenský vodní příkop|w|1|1|||Umělý kanál pro doly
Plešivec|v|4|1|1028|+|Vrchol s rozhlednou a hotelem
Božídarský Špičák|v|3|2|1115||Čedičový kužel nad pláněmi
Božídarské rašeliniště|w|1|1|||Povalový chodník mezi klečí
Boží Dar|o|1|1|||Nejvýše položené město
Jáchymov|o|3|1||+|Stříbro, tolar a radon
Klínovec|v|4|3|1244||Nejvyšší hora Krušných hor`,`
Meluzína|v|3|1|1097||Skalnatý vrchol se jménem větru
Mědník|v|2|2|910||Kaple a staré štoly
Vodní nádrž Přísečnice|w|2|1|||Pod hladinou zmizelé město
Jelení hora|v|3|1|994||Kužel nad přehradou
Hora Svatého Šebestiána|o|1|0|||Zastávka na staré cestě
Novodomské rašeliniště|w|2|2|||Rozlehlá náhorní rašeliniště
Bezručovo údolí|w|3|1||+|Údolí Chomutovky
Hora Svaté Kateřiny|o|2|0||+|Město s rozhlednou
Medvědí skála|s|3|1|924||Skála s výhledem
Zámek Jezeří|p|4|2||+|Zámek nad hnědouhelnou pánví
Český Jiřetín|o|1|0|||Údolí Flájského potoka
Flájský plavební kanál|w|2|1|||Kudy se plavilo dříví
Vodní nádrž Fláje|w|2|2|||Zděná pilířová hráz
Puklá skála|s|3|1||+|Vyhlídka nad lesy
Loučná|v|4|2|956||Nejvyšší bod východní části hor
Klášter Osek|p|3|2||+|Cisterciácké opatství
Vrch tří pánů|v|3|1|874||Hranice tří panství
Bouřňák|v|3|1|869||Vrchol s chatou a výhledem
Cínovec|o|1|0|||Cín na hřebeni
Komáří vížka|v|2|2|808||Kaplička a stará lanovka
Nakléřovský průsmyk|p|2|1|||Cesta vojsk z roku 1813
Tiské stěny|s|2|3|||Skalní město
Děčínský Sněžník|v|3|3|723||Stolová hora s rozhlednou
Dolní Žleb|o|2|0|||Přívoz přes Labe`,`
Děčínský zámek|p|2|1||+|Zámek na skále nad Labem
Hřensko|o|1|0|||Nejníže položená obec
Soutěsky Kamenice|w|2|3|||Kaňon s plavbou na lodičkách
Pravčická brána|s|3|3|||Největší pískovcový most Evropy
Malá Pravčická brána|s|3|1|||Menší sestra slavné brány
Šaunštejn|p|3|2|||Skalní hrad se žebříky
Dolský mlýn|p|2|2||+|Ruina mlýna na Kamenici
Jetřichovice|o|1|0|||Brána k vyhlídkám
Mariina vyhlídka|s|2|2|||Altán na skále
Vilemínina stěna|s|3|1|||Druhá z jetřichovických vyhlídek
Rudolfův kámen|s|3|2|||Skalní vyhlídka se žebříky
Pavlínino údolí|w|1|1|||Klidné údolí Chřibské Kamenice
Studenec|v|4|2|736||Litinová rozhledna
Zlatý vrch|s|2|2|||Čedičové varhany
Panská skála|s|2|3||+|Slavné kamenné varhany
Jedlová|v|4|2|774||Kamenná rozhledna a chata
Tolštejn|p|3|2|||Zřícenina s výhledem
Jiřetín pod Jedlovou|o|1|0|||Hornické městečko
Luž|v|4|2|793||Nejvyšší hora Lužických hor
Hvozd|v|3|1|750||Dvojvrchol na hranici
Popova skála|s|3|2|565||Kamenná vyhlídka se zábradlím
Bílé kameny|s|1|2|||Bělostné skály u Jítravy
Hrad Grabštejn|p|2|2|||Hrad s malovanou kaplí
Hrádek nad Nisou|o|1|0|||Město u trojzemí`,`
Ještěd|v|4|3|1012|+|Hora s vysílačem a hotelem
Hejnice|p|1|2||+|Poutní bazilika pod horami
Ořešník|s|4|2|800||Skála s křížem nad Hejnicemi
Vodopády Štolpichu|w|3|2|||Divoký potok v severních svazích
Frýdlantské cimbuří|s|4|2|||Hradba nad roklí Štolpichu
Paličník|s|4|2|944||Skalní vyhlídka s křížem
Čihadla|w|2|1|||Rašeliniště s jezírky
Smědava|c|1|0|||Křižovatka jizerských cest
Jizera|v|3|2|1122||Vrchol se skalními bloky
Smrk v Jizerkách|v|4|2|1124||Nejvyšší hora české části Jizerek
Protržená přehrada|p|2|2||+|Zbytky hráze z roku 1916
Jizerka|o|1|2|||Osada na horské louce
Bukovec u Jizerky|v|3|1|1005||Čedičový kužel nad osadou
Harrachov|o|1|0|||Sklárna a můstky
Mumlavský vodopád|w|1|3|||Kaskáda s čertovými oky
Vosecká bouda|c|3|1|||Bouda na západním hřebeni
Tvarožník|s|3|1|1320||Skály jako bochníky
Pramen Labe|w|3|3|||Symbolická studánka
Pančavský vodopád|w|3|2||+|Nejvyšší vodopád v Česku
Labská bouda|c|2|0|||Velká bouda nad Labským dolem
Vysoké kolo|v|4|2|1509||Nejvyšší vrchol západních Krkonoš
Mužské kameny|s|3|1|||Skály na Cestě přátelství
Špindlerova bouda|c|2|0|||Bouda v hraničním sedle
Kozí hřbety|v|5|2|1422|+|Ostrý hřeben nad Dlouhým dolem
Luční bouda|c|2|2|||Bouda na horské pláni
Úpské rašeliniště|w|2|2|||Kus severské tundry
Obří důl|s|4|2||+|Ledovcové údolí
Sněžka|v|5|3|1603||Nejvyšší hora Česka`,`
Bouda Jelenka|c|2|0|||Zastávka pod Svorovou horou
Pomezní Boudy|o|1|0|||Osada v hraničním sedle
Rýchorská bouda|c|3|1|||Bouda u Dvorského lesa
Žacléř|o|2|0|||Zámek a hornická tradice
Tvrz Stachelberg|p|2|2||+|Nedostavěná dělostřelecká tvrz
Trutnov|o|1|0||+|Město draka
Adršpašské skály|s|2|3|||Nejznámější skalní město
Jezírko Pískovna|w|1|2|||Zelená voda mezi skalami
Teplické skály|s|3|3|||Sousední skalní město
Hrad Střmen|p|4|2|||Skalní hrad se schodišti
Hrad Skály|p|3|1||+|Ruina nad rybníčkem
Ruprechtický Špičák|v|4|2|880||Rozhledna v Javořích horách
Broumovský klášter|p|1|3||+|Benediktinské opatství
Ostaš|s|3|2|700|+|Stolová hora s bludištěm
Hvězda|p|3|3|||Barokní kaple na hraně stěn
Kovářova rokle|s|3|2|||Skalní rokle v Broumovských stěnách
Koruna|s|3|2|769||Vyhlídka z hrany stěn
Božanovský Špičák|v|4|2|773||Nejvyšší bod Broumovských stěn
Machov|o|1|0|||Ves pod Borem
Náchodský zámek|p|2|2||+|Zámek nad městem`,`
Pevnost Dobrošov|p|3|2|||Nedokončená tvrz nad Náchodem
Údolí Peklo|w|2|2||+|Metuje a Jurkovičova chata
Nové Město nad Metují|p|2|2||+|Renesanční náměstí a zámek
Vrchmezí|v|3|1|1084||Vrchol na hranici s Polskem
Masarykova chata|c|1|2|||Roubená chata na Šerlichu
Šerlich|v|2|1|1027||Vrchol nad sedlem
Deštné v Orlických horách|o|2|0||+|Horské středisko
Velká Deštná|v|3|3|1116||Nejvyšší hora s rozhlednou
Kunštátská kaple|p|2|1|||Kaple na hřebenovce
Říčky v Orlických horách|o|2|0||+|Obec v údolí
Anenský vrch|v|2|1|991||Rozhledna u hřebenovky
Neratov|p|3|3||+|Kostel s prosklenou střechou
Tvrz Hanička|p|2|2|||Podzemní pevnost
Zemská brána|w|2|2|||Průlom Divoké Orlice
Mladkov|o|1|0|||Mezi Orlickem a Bukovohořím
Tvrz Bouda|p|3|2|||Dělostřelecká tvrz v lesích
Suchý vrch|v|3|2|995||Rozhledna u vodárny
Kramářova chata|c|2|0|||Pod rozhlednou na Suchém vrchu`,`
Králíky|o|1|0|||Město pod třemi pohořími
Hora Matky Boží|p|2|2||+|Poutní klášter nad Králíky
Tvrz Hůrka|p|2|1|||Pevnost na okraji města
Dolní Morava|o|2|0|||Obec pod Sněžníkem
Tvarožné díry|s|3|1|||Jeskyně v údolí Moravy
Pramen Moravy|w|4|2|||Studánka pod vrcholem
Králický Sněžník|v|5|3|1424||Rozvodí tří moří
Socha slůněte|p|4|2|||Kamenný slon pod vrcholem
Chata Paprsek|c|2|0|||Chata v Rychlebských horách
Ramzová|o|1|0|||Sedlo mezi horami
Obří skály|s|3|2|1082||Rulová hradba nad sedlem
Šerák|v|4|1|1351||Hora s horní stanicí lanovky
Chata Jiřího na Šeráku|c|2|1|||Horská chata s výhledem
Keprník|v|4|2|1423||Vrchol s vytlačenými skalkami
Vozka|s|4|2|1377|+|Skála jako vůz s koňmi
Lázně Jeseník|p|2|2||+|Priessnitzovy prameny
Švýcárna|c|2|1|||Chata na hřebeni pod Pradědem
Praděd|v|5|3|1491||Nejvyšší hora Moravy
Barborka|c|1|0|||Chata pod Pradědem
Petrovy kameny|s|3|2|1446||Skalka opředená čarodějnicemi
Vodopády Bílé Opavy|w|4|3||+|Stupně, lávky a žebříky
Karlova Studánka|o|2|1||+|Dřevěné lázně
Jelení studánka|c|3|2|||Kamenná útulna na hřebeni
Ztracené kameny|s|3|1|||Kamenné moře na hřebeni
Skřítek|w|1|1|||Rašeliniště v sedle
Hrad Sovinec|p|3|3||+|Hrad v Nízkém Jeseníku
Velký Roudný|v|2|1|780|+|Vyhaslá sopka
Slezská Harta|w|2|1|||Mladá velká přehrada
Budišov nad Budišovkou|o|1|0|||Město břidlice`,`
Vodní nádrž Kružberk|w|2|1||+|Přehrada pod skálou horolezců
Vítkov|o|1|0|||Město nad Moravicí
Pramen Odry|w|3|2||+|Dřevěný altán v lesích
Flascharův důl|p|2|1||+|Břidlicový důl u Oder
Odry|o|1|0|||Město na stejnojmenné řece
Fulnek|p|2|1|||Město Komenského
Lužní lesy Poodří|w|1|2||+|Meandry a rybníky
Zámek v Bartošovicích|p|1|1||+|Zámek na kraji Poodří
Starý Jičín|p|3|2||+|Zřícenina nad Moravskou bránou
Nový Jičín|o|1|1|||Klobouky a podloubí
Svinec|v|2|0|547||Kopec nad Novým Jičínem
Štramberská Trúba|p|2|3|||Hradní věž nad roubenkami
Jeskyně Šipka|s|1|2|||Nález neandertálce
Bílá hora|v|2|1|557||Rozhledna nad Štramberkem
Kopřivnice|o|1|0|||Město Tatry
Hrad Hukvaldy|p|2|2||+|Hrad a Janáčkova liška`,`
Velký Javorník|v|3|2|918||Rozhledna nad Frenštátem
Frenštát pod Radhoštěm|o|1|0||+|Brána do Beskyd
Valašské muzeum v Rožnově|p|2|2||+|Skanzen pod Radhoštěm
Radhošť|v|4|3|1129||Kaple a socha na vrcholu
Socha Radegasta|p|2|2|||Pohanský bůh na hřebeni
Pustevny|c|1|3|||Jurkovičovy stavby na sedle
Čertův mlýn|s|4|1|1206||Skály pod vrcholem
Smrk v Beskydech|v|5|2|1276||Prudké stoupání
Ostravice|o|1|0|||Údolí mezi dvěma velikány
Přehrada Šance|w|2|1||+|Nádrž na Ostravici
Vodopády Satiny|w|3|2||+|Potok na úbočí Lysé hory
Lysá hora|v|5|3|1323||Nejvyšší hora Beskyd
Ivančena|p|3|2|||Skautská mohyla
Morávka|w|2|0|||Přehrada v horském údolí
Kostelík na Prašivé|p|3|2||+|Dřevěný kostel svatého Antonína
Javorový|v|4|2|1031|+|Vyhlídka nad Třincem
Velký Polom|v|3|1|1067||Prales na hranici
Kamenná chata|c|2|0|||Chata pod Velkým Polomem
Kozubová|v|3|2|981|+|Kaple s rozhlednou
Mosty u Jablunkova|o|1|0|||Sedlo do Slezska
Jablunkovské šance|p|2|1|||Staré pohraniční opevnění
Girová|v|3|1|840||Poslední vrchol cesty
Čertovy mlýny|s|2|1|||Skalky pod Girovou
Hrčava|o|2|1|||Goralská ves
Trojmezí u Hrčavy|p|1|2|||Česko, Slovensko, Polsko
Bukovec|o|1|0|||Poslední vesnice
Nejvýchodnější bod ČR|p|2|3|||Tady stezka končí`];
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const MISTA=[];
MISTA_TXT.forEach((b,o)=>b.trim().split('\n').forEach(l=>{const[nazev,typ,nar,body,vyska,odb,popis]=l.split('|');MISTA.push({c:MISTA.length+1,id:slug(nazev),nazev,typ,nar:+nar,body:+body,vyska,odb:!!odb,popis,obl:o})}));
// Kilometr na trase od nejzápadnějšího bodu. Zatím odhad: délky oblastí odpovídají oficiálním etapám,
// místa jsou v každé oblasti rozložená rovnoměrně. Přesný kilometr se zapíše do KM_PRESNE jako 'id':kilometr.
const KM_PRESNE={};
{let od=0;OBLASTI.forEach(([,,delka],o)=>{const a=MISTA.filter(m=>m.obl==o);a.forEach((m,i)=>{const podil=o==0&&i==0?0:o==OBLASTI.length-1&&i==a.length-1?1:(i+.5)/a.length;m.km=KM_PRESNE[m.id]??Math.round(od+delka*podil)});od+=delka})}
const KM_CELKEM=OBLASTI.reduce((s,o)=>s+o[2],0);
if(typeof module!=='undefined')module.exports={KM_CELKEM,OBLASTI,MISTA,slug};
