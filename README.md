# Stezka Českem, karetní hra

Prototyp karetní hry o cestě po severu Česka, z Ašska až do Beskyd. Z karet míst skládáš úseky trasy, hlídáš čas, plánuješ noclehy a plníš zadání.

**[Zahrát si testovací verzi](https://bremondr.github.io/stezka-ceskem/)**, běží v prohlížeči i na mobilu, sám nebo proti automatům.

## Jak se hraje

- V každém tahu si vezmeš 2 karty a až 2 vyložíš do svého úseku.
- První dvě místa jsou start a cíl, další vkládáš mezi ně podle pořadí na trase.
- Den má 10 hodin. Každé místo nějakou dobu zabere a každých 20 km chůze je hodina. Libovolnou kartu můžeš otočit a použít jako nocleh.
- Za uzavřený úsek dostaneš body za místa, délku a splněná zadání. Nesplněná zadání na konci body berou.
- Podmínka výpravy, třeba Prodloužený víkend nebo Těžký batoh, mění pravidla pro celou partii.

Celá pravidla jsou v testovací verzi v záložce Pravidla. Tam je i PDF s pravidly a s kartami k tisku.

## Stav a zpětná vazba

Hra se teprve testuje, pravidla i body se budou měnit. Na konci partie jde zkopírovat výsledek i s poznámkou. Pošli ho autorům nebo ho vlož do [Issues](https://github.com/bremondr/stezka-ceskem/issues).

- **Nezávislý projekt.** Hra není nijak spojená s projektem Stezka Českem ani jím schválená.
- **Neověřená data.** Výběr a pořadí míst, kilometry, výšky, popisky i doby na místě jsou z velké části odhad. K plánování skutečné cesty je nepoužívej.

## Vývoj

Zdrojový kód je čisté HTML, CSS a JavaScript bez závislostí.

| Soubor | Co v něm je |
|---|---|
| `mista.js` | karty míst v pořadí na trase, z délek etap se počítá kilometr na kartě |
| `zadani.js` | výpočet času a bodů, zadání a podmínky výpravy |
| `hra.js` | pravidla partie a automatický soupeř |
| `karty.js` | vzhled karet |
| `hra-ui.js` | ovládání partie |
| `index.html`, `app.js` | vývojová stránka s úpravami karet, skládáním úseků a tiskem |
| `vydani/` | šablona a skripty testovací verze a PDF |
| `docs/` | poslední vydaná testovací verze, ručně se neupravuje |
| `testy/` | kontroly a simulace |

### Vydání testovací verze

Změny ve zdrojových souborech se hráčům samy neukážou. Nová testovací verze vznikne až tímto postupem a **každá má záznam v [Releases](https://github.com/bremondr/stezka-ceskem/releases)**. Nejdřív popiš změny v `vydani/zmeny/<číslo>.md`, pak:

```sh
node testy/rozbor.js && node testy/simulace.js   # kontrola pravidel a partie automatů
node vydani/vydat.js 2                           # číslo nové verze, vytvoří i PDF (potřebuje Chrome)
python3 testy/vydani.py                          # dohraje partii ve vydané verzi
git add docs vydani/zmeny && git commit -m "Testovací verze 2" && git push
```

PDF s pravidly a kartami zůstávají v `docs/ke-stazeni/` ke každé verzi a už se nemění.

Nakonec otevři odkaz, který vypsal `vydat.js`, a klepni na **Publish release**. Tím vznikne i značka `test-2`.

GitHub Pages zveřejňují složku `docs/` z větve `main`.

## Licence

© 2027 autoři hry. **Všechna práva vyhrazena**, projekt není open source. Testovací verzi si můžeš zdarma zahrát, cokoli dalšího jen s písemným souhlasem. Podrobnosti jsou v souboru [LICENSE](LICENSE).
