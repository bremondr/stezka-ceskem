# Stezka Českem, karetní hra

Prototyp karetní hry na motivy severní větve Stezky Českem. Hráči skládají z karet míst úseky trasy a plní zadání.

Hratelný prototyp běží jako [artefakt Karty Stezka Českem](https://claude.ai/artifact/S9TwHAgNtRJzZZ3sAxKTo9) (soukromý). Bez ukládání úprav funguje i lokálně, stačí otevřít `index.html`.

## Soubory

- `mista.js`: karty míst, pořadí řádků určuje číslo karty
- `zadani.js`: výpočet sil a bodů, zadání a jejich podmínky
- `hra.js`: pravidla partie a automatický soupeř, bez zobrazení
- `karty.js`: vzhled karet
- `app.js`, `hra-ui.js`, `index.html`: stránka
- `testy/`: kontroly a simulace, například `node testy/simulace.js` (partie automatů pro každou podmínku výpravy) nebo `python3 testy/prohlizec.py`

Pravidla jsou v záložce Pravidla (`index.html`), i se zápisky z testů.
