// Pravidla třídění pro Rosice u Brna a okolí (svoz KTS EKOLOGIE s.r.o.).
// Zdroj: Rosice – Souhrn odpadového hospodářství 2025 (rosice.cz): žluté nádoby
// se dotřiďují na lince SAKO Brno na plasty, kovy a nápojové kartony → vše do žluté.
// Ověřeno 12/2026. Při změně pravidel stačí upravit tento soubor.

const NADOBY = {
  zluta:   { nazev: "Žlutá – plasty, kovy, nápojové kartony", kratce: "Žlutá", barva: "#F5C400", text: "#3a2f00",
             patri: "PET lahve (sešlápnuté), kelímky, fólie, sáčky, obaly od drogerie, polystyren (menší kusy), plechovky, konzervy, úplně prázdné spreje, alobal, víčka, tuby, nápojové kartony od mléka a džusu.",
             nepatri: "Obaly se zbytky jídla nebo chemikálií, linoleum, novodurové trubky, pneumatiky, elektro." },
  modra:   { nazev: "Modrá – papír", kratce: "Modrá", barva: "#1E63C6", text: "#ffffff",
             patri: "Noviny, časopisy, sešity, kancelářský papír, krabice a kartony (rozložené), papírové sáčky.",
             nepatri: "Mastný či mokrý papír, účtenky (termopapír), použité papírové kapesníky, pleny, nápojové kartony." },
  zelena:  { nazev: "Zelená – sklo (čiré i barevné)", kratce: "Zelená", barva: "#2E9B47", text: "#ffffff",
             patri: "Lahve od nápojů, sklenice od kompotů a zavařenin (bez víček), tabulové sklo.",
             nepatri: "Keramika, porcelán, zrcadla, drátěné sklo, varné sklo, žárovky a zářivky." },
  hneda:   { nazev: "Hnědá – bioodpad", kratce: "Hnědá", barva: "#7A4A21", text: "#ffffff",
             patri: "Tráva, listí, větvičky, zbytky ovoce a zeleniny, slupky, čajové sáčky, kávová sedlina.",
             nepatri: "Maso, kosti, oleje, uhynulá zvířata, exkrementy, plasty – ani „kompostovatelné“ sáčky." },
  bila:    { nazev: "Bílý kontejner – textil", kratce: "Textil", barva: "#F2F2F2", text: "#222222",
             patri: "Čisté a suché oblečení, ložní prádlo, boty v páru – zabalené v igelitové tašce.",
             nepatri: "Mokrý, znečištěný nebo roztrhaný textil." },
  cervena: { nazev: "Červený kontejner / zpětný odběr – elektro a baterie", kratce: "Elektro", barva: "#D62828", text: "#ffffff",
             patri: "Drobné elektro (telefony, nabíječky, kalkulačky), baterie a akumulátory. Větší spotřebiče do sběrného dvora nebo zpět do obchodu.",
             nepatri: "Velké spotřebiče (nevejdou se) – ty do sběrného dvora." },
  olej:    { nazev: "Nádoba s fialovým víkem – jedlé oleje a tuky", kratce: "Olej", barva: "#7B3FA0", text: "#ffffff",
             patri: "Použitý jedlý olej a tuk v uzavřené PET lahvi.",
             nepatri: "Motorové a technické oleje (ty do sběrného dvora)." },
  cerna:   { nazev: "Černá – směsný komunální odpad", kratce: "Černá", barva: "#2B2B2B", text: "#ffffff",
             patri: "Co nejde vytřídit: znečištěné obaly, hygienické potřeby, keramika, kompozity se sklem.",
             nepatri: "Nebezpečný odpad, elektro, baterie, bioodpad, stavební suť." },
  dvur:    { nazev: "Sběrný dvůr", kratce: "Sběrný dvůr", barva: "#8A8F98", text: "#ffffff",
             patri: "Nebezpečný odpad (barvy, ředidla, chemie, nevyprázdněné spreje), objemný odpad, dřevo, velké elektro, pneumatiky, kovový šrot.",
             nepatri: "" },
};

// skupina: plasty | papir | kovy | drevo | textil | sklo | kompozity | znacky
// nadoba: id z NADOBY, nebo null = značka materiál neurčuje
const SYMBOLY = [
  // Plasty
  { id: "1",  cislo: "1",  zkratka: "PET",   nazev: "Polyethylentereftalát", priklad: "lahve od nápojů, vaničky od ovoce", skupina: "plasty", nadoba: "zluta", tip: "Lahev sešlápni a zašroubuj víčko." },
  { id: "2",  cislo: "2",  zkratka: "HDPE",  alt: "PE-HD", nazev: "Polyethylen vysoké hustoty", priklad: "lahve od drogerie, kanystry", skupina: "plasty", nadoba: "zluta" },
  { id: "3",  cislo: "3",  zkratka: "PVC",   alt: "V", nazev: "Polyvinylchlorid", priklad: "blistry, některé fólie", skupina: "plasty", nadoba: "zluta", tip: "Obaly z PVC do žluté. Novodurové trubky a linoleum ale do sběrného dvora." },
  { id: "4",  cislo: "4",  zkratka: "LDPE",  alt: "PE-LD", nazev: "Polyethylen nízké hustoty", priklad: "sáčky, tašky, fólie", skupina: "plasty", nadoba: "zluta" },
  { id: "5",  cislo: "5",  zkratka: "PP",    nazev: "Polypropylen", priklad: "kelímky od jogurtů, víčka, krabičky", skupina: "plasty", nadoba: "zluta", tip: "Kelímek stačí vyškrábnout, mýt ho není nutné." },
  { id: "6",  cislo: "6",  zkratka: "PS",    nazev: "Polystyren", priklad: "kelímky, tácky, pěnový polystyren", skupina: "plasty", nadoba: "zluta", tip: "Velké kusy pěnového polystyrenu raději do sběrného dvora." },
  { id: "7",  cislo: "7",  zkratka: "O",     alt: "OTHER", nazev: "Ostatní plasty", priklad: "vícevrstvé obaly, sáčky od kávy a chipsů", skupina: "plasty", nadoba: "zluta" },
  // Papír
  { id: "20", cislo: "20", zkratka: "PAP", nazev: "Vlnitá lepenka", priklad: "krabice", skupina: "papir", nadoba: "modra", tip: "Krabice rozlož, ať zabírá míň místa." },
  { id: "21", cislo: "21", zkratka: "PAP", nazev: "Hladká lepenka", priklad: "krabičky od cereálií, léků", skupina: "papir", nadoba: "modra" },
  { id: "22", cislo: "22", zkratka: "PAP", nazev: "Papír", priklad: "papírové sáčky, obaly, letáky", skupina: "papir", nadoba: "modra" },
  // Kovy
  { id: "40", cislo: "40", zkratka: "FE",  nazev: "Ocel (bílý plech)", priklad: "konzervy, víčka od sklenic", skupina: "kovy", nadoba: "zluta", tip: "V Rosicích patří kovy do žluté nádoby spolu s plasty." },
  { id: "41", cislo: "41", zkratka: "ALU", nazev: "Hliník", priklad: "plechovky, alobal, víčka od jogurtů", skupina: "kovy", nadoba: "zluta", tip: "V Rosicích patří kovy do žluté nádoby spolu s plasty." },
  // Dřevo
  { id: "50", cislo: "50", zkratka: "FOR", nazev: "Dřevo", priklad: "bedýnky, palety", skupina: "drevo", nadoba: "dvur", tip: "Drobné neošetřené dřevo (špejle) lze dát do bioodpadu, větší kusy do sběrného dvora." },
  { id: "51", cislo: "51", zkratka: "FOR", nazev: "Korek", priklad: "zátky", skupina: "drevo", nadoba: "cerna", tip: "Přírodní korkové zátky lze dát i do hnědé nádoby na bioodpad." },
  // Textil
  { id: "60", cislo: "60", zkratka: "TEX", nazev: "Bavlna", priklad: "plátěné tašky a sáčky", skupina: "textil", nadoba: "bila", tip: "Jen čisté a suché. Znečištěný textil do černé." },
  { id: "61", cislo: "61", zkratka: "TEX", nazev: "Juta", priklad: "jutové pytle", skupina: "textil", nadoba: "bila", tip: "Jen čisté a suché. Znečištěný textil do černé." },
  // Sklo
  { id: "70", cislo: "70", zkratka: "GL", nazev: "Bezbarvé sklo", priklad: "sklenice, čiré lahve", skupina: "sklo", nadoba: "zelena", tip: "Víčko sundej (kovové do žluté)." },
  { id: "71", cislo: "71", zkratka: "GL", nazev: "Zelené sklo", priklad: "lahve od vína a piva", skupina: "sklo", nadoba: "zelena" },
  { id: "72", cislo: "72", zkratka: "GL", nazev: "Hnědé sklo", priklad: "lahve od piva, lékovky", skupina: "sklo", nadoba: "zelena" },
  // Kompozity
  { id: "80", cislo: "80", zkratka: "C/PAP", nazev: "Papír + různé kovy", priklad: "", skupina: "kompozity", nadoba: "zluta", tip: "Kompozit – třídicí linka SAKO ho vytřídí ze žluté nádoby." },
  { id: "81", cislo: "81", zkratka: "C/PAP", nazev: "Papír + plast", priklad: "papírové kelímky, obaly s fólií", skupina: "kompozity", nadoba: "zluta", tip: "Kompozit – třídicí linka SAKO ho vytřídí ze žluté nádoby." },
  { id: "82", cislo: "82", zkratka: "C/PAP", nazev: "Papír + hliník", priklad: "", skupina: "kompozity", nadoba: "zluta", tip: "Kompozit – třídicí linka SAKO ho vytřídí ze žluté nádoby." },
  { id: "83", cislo: "83", zkratka: "C/PAP", nazev: "Papír + bílý plech", priklad: "", skupina: "kompozity", nadoba: "zluta", tip: "Kompozit – třídicí linka SAKO ho vytřídí ze žluté nádoby." },
  { id: "84", cislo: "84", zkratka: "C/PAP", nazev: "Nápojový karton (papír + plast + hliník)", priklad: "krabice od mléka, džusu, vína", skupina: "kompozity", nadoba: "zluta", tip: "Vyprázdni a sešlápni. V Rosicích jdou kartony do žluté." },
  { id: "85", cislo: "85", zkratka: "C/PAP", nazev: "Papír + plast + hliník + bílý plech", priklad: "", skupina: "kompozity", nadoba: "zluta", tip: "Kompozit – třídicí linka SAKO ho vytřídí ze žluté nádoby." },
  { id: "cplast", cislo: "", zkratka: "C/PE", nazev: "Kompozit plast/kov (C/PE, C/PP, C/LDPE, C/ALU…)", priklad: "sáčky od kávy, chipsů, kapsičky", skupina: "kompozity", nadoba: "zluta", tip: "Vícevrstvý obal (plast s hliníkem nebo jiným plastem). V Rosicích do žluté, vyprázdněný." },
  { id: "90", cislo: "90", zkratka: "C/…", nazev: "Plast + hliník", priklad: "sáčky od kávy, kapsičky", skupina: "kompozity", nadoba: "zluta" },
  { id: "91", cislo: "91", zkratka: "C/…", nazev: "Plast + bílý plech", priklad: "", skupina: "kompozity", nadoba: "zluta" },
  { id: "92", cislo: "92", zkratka: "C/…", nazev: "Plast + různé kovy", priklad: "", skupina: "kompozity", nadoba: "zluta" },
  { id: "95", cislo: "95", zkratka: "C/GL", nazev: "Sklo + plast", priklad: "", skupina: "kompozity", nadoba: "cerna", tip: "Sklo spojené s jiným materiálem do kontejneru na sklo nepatří." },
  { id: "96", cislo: "96", zkratka: "C/GL", nazev: "Sklo + hliník", priklad: "", skupina: "kompozity", nadoba: "cerna", tip: "Sklo spojené s jiným materiálem do kontejneru na sklo nepatří." },
  { id: "97", cislo: "97", zkratka: "C/GL", nazev: "Sklo + bílý plech", priklad: "", skupina: "kompozity", nadoba: "cerna", tip: "Sklo spojené s jiným materiálem do kontejneru na sklo nepatří." },
  { id: "98", cislo: "98", zkratka: "C/GL", nazev: "Sklo + různé kovy", priklad: "", skupina: "kompozity", nadoba: "cerna", tip: "Sklo spojené s jiným materiálem do kontejneru na sklo nepatří." },
  // Ostatní značky
  { id: "popelnice", znacka: "popelnice", nazev: "Přeškrtnutá popelnice", priklad: "elektro, baterie, žárovky", skupina: "znacky", nadoba: "cervena", priorita: true, tip: "Nepatří do žádné běžné popelnice. Drobné kusy do červeného kontejneru, velké do sběrného dvora nebo zpět do obchodu." },
  // Výstražné symboly (GHS) se týkají OBSAHU. Prázdný obal se třídí podle materiálu, se zbytky do sběrného dvora.
  { id: "sprej", znacka: "sprej", nazev: "Sprej (aerosol, tlaková nádoba)", priklad: "deodorant, šlehačka, barva ve spreji", skupina: "vystrazne", vystrazne: true, prazdny: "zluta", nadoba: "dvur", tip: "Prázdný = při zmáčknutí už nic nesyčí ani nevytéká. Sprej nepropichuj, nemačkej a nevhazuj do ohně. Plastové víčko patří taky do žluté." },
  { id: "ghs-horlave", znacka: "ghs-horlave", nazev: "Hořlavé (plamen)", priklad: "spreje, ředidla, líh", skupina: "vystrazne", vystrazne: true, nadoba: "dvur" },
  { id: "ghs-plyn", znacka: "ghs-plyn", nazev: "Plyn pod tlakem (tlaková láhev)", priklad: "spreje, bombičky", skupina: "vystrazne", vystrazne: true, prazdny: "zluta", nadoba: "dvur" },
  { id: "ghs-zirave", znacka: "ghs-zirave", nazev: "Žíravé", priklad: "čistič odpadů, odvápňovač", skupina: "vystrazne", vystrazne: true, nadoba: "dvur" },
  { id: "ghs-toxicke", znacka: "ghs-toxicke", nazev: "Toxické (lebka)", priklad: "jedy na hlodavce", skupina: "vystrazne", vystrazne: true, nadoba: "dvur" },
  { id: "ghs-drazdive", znacka: "ghs-drazdive", nazev: "Dráždivé (vykřičník)", priklad: "prací a mycí prostředky", skupina: "vystrazne", vystrazne: true, nadoba: "dvur" },
  { id: "ghs-zdravi", znacka: "ghs-zdravi", nazev: "Nebezpečné pro zdraví", priklad: "některé laky a lepidla", skupina: "vystrazne", vystrazne: true, nadoba: "dvur" },
  { id: "ghs-prostredi", znacka: "ghs-prostredi", nazev: "Nebezpečné pro životní prostředí", priklad: "postřiky, barvy, insekticidy", skupina: "vystrazne", vystrazne: true, nadoba: "dvur" },
  { id: "smycka", znacka: "smycka", nazev: "Recyklační smyčka bez čísla", priklad: "", skupina: "znacky", nadoba: null, tip: "Říká jen, že obal je recyklovatelný. Hledej číslo nebo zkratku materiálu." },
  { id: "zelenybod", znacka: "zelenybod", nazev: "Zelený bod", priklad: "", skupina: "znacky", nadoba: null, tip: "Výrobce zaplatil za recyklaci obalu. O materiálu nic neříká." },
  { id: "panacek", znacka: "panacek", nazev: "Panáček s košem", priklad: "", skupina: "znacky", nadoba: null, tip: "Tidyman: jen výzva „nevyhazuj obal na zem, ale do koše“. Do jaké popelnice, neříká – řiď se značkou materiálu vedle." },
  { id: "kompost", znacka: "kompost", nazev: "Kompostovatelné (OK compost, klíček)", priklad: "kompostovatelné sáčky a nádobí", skupina: "znacky", nadoba: "cerna", priorita: true, tip: "Do hnědé nádoby ani do plastů nepatří – kompostárny je nezpracují. Do směsného odpadu." },
  { id: "potraviny", znacka: "potraviny", nazev: "Sklenička a vidlička", priklad: "", skupina: "znacky", nadoba: null, tip: "Znamená jen „vhodné pro styk s potravinami“. Materiál neurčuje." },
];

const SKUPINY = [
  { id: "plasty",    nazev: "Plasty" },
  { id: "papir",     nazev: "Papír" },
  { id: "kovy",      nazev: "Kovy" },
  { id: "sklo",      nazev: "Sklo" },
  { id: "kompozity", nazev: "Kompozity (C/…)" },
  { id: "drevo",     nazev: "Dřevo" },
  { id: "textil",    nazev: "Textil" },
  { id: "vystrazne", nazev: "Výstražné symboly a spreje" },
  { id: "znacky",    nazev: "Další značky" },
];

if (typeof module !== "undefined") module.exports = { NADOBY, SYMBOLY, SKUPINY };
