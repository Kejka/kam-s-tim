# Kam s tím? – mobilní aplikace na třídění odpadu

Webová aplikace do mobilu (PWA), kterou si přidáš na plochu. Funguje na Androidu i iPhonu bez obchodu s aplikacemi.
**Všechno běží jen v telefonu:** žádný server, žádné placené API, po prvním otevření i bez internetu.

- **Fotka:** vyfotíš zblízka značku na obalu, telefon přečte text (OCR Tesseract, přibalený v aplikaci) a najde kódy
  jako `05 PP`, `PET`, `PE-HD`, `20 PAP`, `41 ALU`, `C/PAP 84`. Ukáže barevnou popelnici. Výsledek vždy předvybere
  symboly v seznamu, takže ho jedním klepnutím opravíš.
- **Když rozpoznání selže** (nebo našlo jen samotné číslo): napíše to a symbol vybereš ručně.
- **Ruční výběr:** klepneš na jeden nebo víc symbolů a aplikace ukáže popelnici. U obalu z více materiálů ukáže víc popelnic.
- **Co kam patří:** přehled všech nádob v Rosicích.

## Jak dobře fotit

- Zblízka, aby značka zabrala aspoň třetinu snímku, a ostře.
- Vylisované značky v plastu: nasviť je z boku (baterkou), ať vrhají stín.
- Stačí, aby byla čitelná zkratka (PP, PET, PAP, ALU, C/PAP). Číslo samotné bez zkratky aplikace bere jako nejisté.

## Pravidla (Rosice u Brna a okolí, svoz KTS EKOLOGIE)

| Nádoba | Co |
|---|---|
| Žlutá | plasty (1–7), **kovy** (40 FE, 41 ALU), **nápojové kartony** (C/PAP 84) a další kompozity papír/plast/kov |
| Modrá | papír (20–22 PAP) |
| Zelená | sklo čiré i barevné (70–72 GL) |
| Hnědá | bioodpad |
| Bílý kontejner | textil (60–61 TEX) |
| Červený kontejner | drobné elektro a baterie (přeškrtnutá popelnice) |
| Fialové víko | jedlé oleje a tuky |
| Černá | směsný odpad (sklo s jiným materiálem 95–98, korek, kompostovatelné plasty) |
| Sběrný dvůr | nebezpečný odpad (výstražné symboly), dřevo, velké elektro |

Zdroj: [Rosice – souhrn odpadového hospodářství 2025](https://www.rosice.cz/images/upload/SouhrnOdpadu_Web_ROSA_2025.pdf):
obsah žlutých nádob dotřiďuje linka SAKO Brno na plasty, kovy a nápojové kartony.
Pravidla jsou v jednom souboru `data.js`, při změně stačí upravit tam.

## Jak to dostat do telefonu

Aplikace je jen sada souborů (asi 16 MB). Někde je potřeba je jednou vystavit přes HTTPS,
telefon si je pak uloží a dál funguje offline.

**Nejjednodušší – GitHub Pages (zdarma):**
1. Na github.com vytvoř repozitář (např. `kam-s-tim`) a nahraj do něj tyto soubory.
2. Settings → Pages → Deploy from branch → `main` / root.
3. Za minutu běží na `https://<uživatel>.github.io/kam-s-tim/`. Otevři v telefonu a dej „Přidat na plochu“
   (iPhone: Safari → Sdílet → Přidat na plochu; Android: Chrome → ⋮ → Instalovat aplikaci).
4. Při prvním spuštění si aplikace stáhne a uloží rozpoznávání. Pak funguje i bez signálu.

**Alternativa – NAS:** Synology Web Station s HTTPS (DDNS + Let's Encrypt). Bez HTTPS se aplikace nedá
nainstalovat jako offline aplikace, jen otevřít v prohlížeči.

**Hned teď na vyzkoušení:** náhled na claude.ai jde otevřít i v telefonu (fotka i ruční výběr fungují),
jen ho nejde nainstalovat na plochu.

## Soubory

- `index.html`, `app.js` – aplikace
- `data.js` – pravidla a symboly
- `rozpoznani.js` – úprava fotky (kontrast, odstranění šipek trojúhelníku) a hledání kódů v přečteném textu
- `vendor/` – Tesseract.js 7.0.0 (Apache 2.0) a anglická jazyková data (uložená jako base64 text).
  V `worker.min.js` je opravená jedna chyba knihovny, viz `vendor/PATCH.txt`.
- `sw.js`, `manifest.webmanifest`, ikony – instalace na plochu a offline režim
