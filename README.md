# ChemSymmetry

Webová aplikácia o symetrii molekúl pre vysokoškolskú chémiu, v slovenčine a češtine.

**Otvoriť aplikáciu: https://chemsymmetry.github.io/**

- 1829 molekúl a iónov s 3D modelom, prvkami symetrie a bodovou grupou
- 2156 solí a iných tuhých látok s názvom, iónmi a pri známych štruktúrach so symetriou kryštálu
- Lewisove vzorce, rezonančné štruktúry a tvar podľa VSEPR
- slovenské a české názvoslovie
- tabuľky charakterov
- periodická tabuľka 118 prvkov, plochá aj v 3D, so 14 periodickými trendmi
- pomôcky: vyčíslovanie rovníc s postupom, molárna hmotnosť, precvičovanie názvov, atómové a molekulové orbitály, kryštálové pole, pH a redoxné potenciály

Geometrie molekúl sú vypočítané alebo idealizované, nie namerané. Použité zdroje sú v aplikácii v okne „Zdroje a overenie“.

## Štruktúra

- `index.html`, `molekuly/`, `soli/`, `bodove-grupy/`, `lewisove-vzorce/`, `nazvoslovie/`, `periodicka-tabulka/`, `pomocky/`, `o-aplikacii/` a `cs/` sú statické stránky. Vytvára ich `node tools/build.js`, ručne ich neupravujte.
- `tools/content.js` obsahuje texty stránok v slovenčine a češtine.
- `aplikacia/` je samotná aplikácia. Má šesť častí s vlastnou adresou: `latka/` (karta látky, všetko o jednej látke naraz), `symetria/` (iba látky, ktoré majú aspoň jeden prvok symetrie), `lewisove-vzorce/`, `nazvoslovie/`, `periodicka-tabulka/` a `pomocky/`. Prvé tri majú spoločný kód `app.js`, molekuly sú v `aplikacia/molecules.json`, soli a tuhé látky v `aplikacia/soli.json`. Periodická tabuľka má kód `prvky.js`, texty `prvky-i18n.js` a údaje `prvky.json`; navigáciu medzi časťami robí `nav.js`. Pomôcky majú spoločný základ `pomocky.js`, výpočty so vzorcami `chem.js` a každá svoj súbor `pom-*.js`.
- `assets/` obsahuje štýl, písmo, logo, obrázky a `hero.js` (živé 3D modely na úvodnej stránke).
- `googlee86a9cf2ea9e2e96.html` je overovací súbor pre Google Search Console, nemazať.

Web má na rovnakej adrese vlastné rozloženie pre telefón (nastojato aj naležato), tablet (nastojato aj naležato), počítač a veľký monitor. Pravidlá sú na konci súborov `assets/site.css` a `aplikacia/style.css`.

Pri zmene adresy webu stačí upraviť `BASE` v `tools/build.js` a stránky vytvoriť znova.

Používa three.js (MIT, `three-LICENSE.txt`) a písmo Geist (OFL, `geist-LICENSE.txt`). Obrázky molekúl sú vykreslené v programe Blender z údajov aplikácie.
