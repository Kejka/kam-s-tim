"use strict";
// Rozpoznání značek z fotky přímo v telefonu: Tesseract OCR (WebAssembly, offline, zdarma)
// přečte text a parseKody() v něm najde kódy materiálů (05 PP, PET 1, 20 PAP, C/PAP 84…).

/* ---------- Hledání kódů v textu ---------- */

// zkratka -> { vychozi: id, cisla: povolená čísla/ID }
const ZKRATKY = {
  "PET": { vychozi: "1", cisla: ["1"] }, "PETE": { vychozi: "1", cisla: ["1"] },
  "HDPE": { vychozi: "2", cisla: ["2"] }, "PEHD": { vychozi: "2", cisla: ["2"] }, "PE-HD": { vychozi: "2", cisla: ["2"] },
  "PVC": { vychozi: "3", cisla: ["3"] },
  "LDPE": { vychozi: "4", cisla: ["4"] }, "PELD": { vychozi: "4", cisla: ["4"] }, "PE-LD": { vychozi: "4", cisla: ["4"] },
  "PP": { vychozi: "5", cisla: ["5"] },
  "PS": { vychozi: "6", cisla: ["6"] },
  "OTHER": { vychozi: "7", cisla: ["7"] },
  "PAP": { vychozi: "22", cisla: ["20", "21", "22"] },
  "FE": { vychozi: "40", cisla: ["40"] },
  "ALU": { vychozi: "41", cisla: ["41"] }, "AL": { vychozi: "41", cisla: ["41"] },
  "FOR": { vychozi: "50", cisla: ["50", "51"] },
  "TEX": { vychozi: "60", cisla: ["60", "61"] },
  "GL": { vychozi: "70", cisla: ["70", "71", "72"] },
  "C/PAP": { vychozi: "84", cisla: ["80", "81", "82", "83", "84", "85"] },
  "CPAP": { vychozi: "84", cisla: ["80", "81", "82", "83", "84", "85"] },
};
// Zkratky, které samy o sobě (bez čísla) bereme jako jisté. Krátké a víceznačné (PS, FE, AL, GL, FOR)
// jen s číslem, jinak by je OCR "našlo" v běžném textu na obalu.
const SAMOSTATNE = new Set(["PET", "PETE", "HDPE", "PEHD", "PE-HD", "PVC", "LDPE", "PELD", "PE-LD", "PP", "PAP", "ALU", "C/PAP", "CPAP", "OTHER"]);
const PLATNA_CISLA = new Set(["1", "2", "3", "4", "5", "6", "7", "20", "21", "22", "40", "41", "50", "51", "60", "61",
  "70", "71", "72", "80", "81", "82", "83", "84", "85", "90", "91", "92", "95", "96", "97", "98"]);

function normalizujToken(t) {
  let s = t.toUpperCase().replace(/[<>«»()[\]{}|,;:.'"“”‘’!_*]/g, "");
  s = s.replace(/^\/+|\/+$/g, ""); // "/20" z ramene trojúhelníku
  s = s.replace(/^C\s*\/\s*/, "C/").replace(/^PE\s*[-–]\s*/, "PE-");
  return s;
}

// OCR plete O/0, I/l/1, S/5, B/8 – v číselném kontextu opravíme
function jakoCislo(t) {
  if (!/^[0-9OIlSB]{1,2}$/i.test(t) || !/[0-9]/.test(t)) return null;
  const s = t.toUpperCase().replace(/O/g, "0").replace(/[IL]/g, "1").replace(/S/g, "5").replace(/B/g, "8");
  if (!/^\d{1,2}$/.test(s)) return null;
  const n = String(parseInt(s, 10));
  return { n, nula: s.length === 2 && s[0] === "0" };
}

function parseKody(text) {
  const nalezy = new Map(); // id -> { id, jiste, ukazka }
  const pridej = (id, jiste, ukazka) => {
    const old = nalezy.get(id);
    if (!old || (jiste && !old.jiste)) nalezy.set(id, { id, jiste, ukazka });
  };
  // spojí rozdělené zápisy "C / PAP", "PE - HD"
  const radky = text.replace(/C\s*\/\s*PAP/gi, "C/PAP").replace(/PE\s*[-–]\s*(HD|LD)/gi, "PE-$1");
  // číslo bývá uvnitř trojúhelníku a zkratka pod ním (jiný řádek) – bereme celý text jako jeden proud
  for (const radek of [radky]) {
    const tok = radek.split(/\s+/).map(normalizujToken).filter(Boolean);
    // rozlep "05PP", "PP5", "C/PAP84", "PAP20"
    const t2 = [];
    for (const t of tok) {
      const m = t.match(/^(\d{1,2})([A-Z/-]{2,6})$/) || t.match(/^([A-Z/-]{2,6})(\d{1,2})$/);
      if (m) t2.push(m[1], m[2]); else t2.push(t);
    }
    // kompozity typu C/PE, C/PP, C/ALU… (OCR často čte lomítko jako I, 1 nebo |)
    for (const t of t2) {
      const m = t.match(/^C[\/I1L|]?(PE|PP|LDPE|HDPE|PE-LD|PE-HD|PET|PS|ALU|AL)$/);
      if (m) pridej("cplast", true, "C/" + m[1]);
    }
    const pouziteCisla = new Set();
    for (let i = 0; i < t2.length; i++) {
      const z = ZKRATKY[t2[i]];
      if (!z) continue;
      // číslo hned před nebo za zkratkou
      let nasel = false;
      for (const j of [i - 1, i + 1, i - 2, i + 2, i - 3, i + 3]) {
        if (j < 0 || j >= t2.length) continue;
        const c = jakoCislo(t2[j]);
        if (c && z.cisla.includes(c.n)) { pridej(c.n, true, `${t2[Math.min(i, j)]} ${t2[Math.max(i, j)]}`); pouziteCisla.add(j); nasel = true; break; }
      }
      if (!nasel && SAMOSTATNE.has(t2[i])) pridej(z.vychozi, true, t2[i]);
    }
    // samotná čísla: "05" (s nulou) bereme jako plast, ostatní platná dvojčíslí jen jako nejistý tip
    for (let i = 0; i < t2.length; i++) {
      if (pouziteCisla.has(i) || !/^[0-9O]{2}$/.test(t2[i])) continue;
      // část delšího čísla (telefon, PSČ, hmotnost) – sousedí s dalším číslem
      if (/^\d+$/.test(t2[i - 1] || "") || /^\d+$/.test(t2[i + 1] || "")) continue;
      const c = jakoCislo(t2[i]);
      if (!c || !PLATNA_CISLA.has(c.n)) continue;
      pridej(c.n, false, t2[i]);
    }
  }
  return [...nalezy.values()];
}

/* ---------- Úprava fotky ---------- */

function nactiObrazek(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

// Varianty předzpracování:
//  "sedy"     šedotón s roztaženým kontrastem
//  "prah"     černobílý (Otsu) – tmavé písmo na světlém
//  "bezcar"   černobílý a navíc odstraněné šipky trojúhelníku (dlouhé tenké tvary), aby se číslo
//             uvnitř neslepilo s rameny – bez toho Tesseract čte "/o\" místo "05"
//  "bezcar-inv" totéž pro světlé písmo na tmavém (vylisované do plastu)
// Kolem obrázku se přidá okraj: Tesseract jinak velké písmo přes celý snímek nebere jako text.
function upravObrazek(img, varianta, max = 1400) {
  const k = max / Math.max(img.naturalWidth, img.naturalHeight);
  const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const d = ctx.getImageData(0, 0, w, h), p = d.data;
  const n = w * h;
  const g = new Uint8ClampedArray(n);
  for (let i = 0, j = 0; i < p.length; i += 4, j++) g[j] = (p[i] * 0.299 + p[i + 1] * 0.587 + p[i + 2] * 0.114) | 0;
  if (varianta !== "sedy") rozmaz(g, w, h); // potlačí zrnitost, jinak z ní po prahování vzniknou "písmena"
  const hist = new Uint32Array(256);
  for (let j = 0; j < n; j++) hist[g[j]]++;
  let out;
  if (varianta === "sedy") {
    let lo = 0, hi = 255, acc = 0;
    for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc > n * 0.01) { lo = v; break; } }
    acc = 0;
    for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc > n * 0.01) { hi = v; break; } }
    const rozsah = Math.max(1, hi - lo);
    out = g.map((v) => (v - lo) * 255 / rozsah);
  } else {
    const prah = otsu(hist, n);
    const inv = varianta === "bezcar-inv";
    // ink = 1 pro "písmo"
    const ink = new Uint8Array(n);
    for (let j = 0; j < n; j++) ink[j] = inv ? (g[j] > prah ? 1 : 0) : (g[j] <= prah ? 1 : 0);
    if (varianta.startsWith("bezcar")) odstranCary(ink, w, h);
    out = new Uint8ClampedArray(n);
    for (let j = 0; j < n; j++) out[j] = ink[j] ? 0 : 255;
  }
  for (let i = 0, j = 0; i < p.length; i += 4, j++) p[i] = p[i + 1] = p[i + 2] = out[j];
  ctx.putImageData(d, 0, 0);
  // okraj v barvě pozadí
  const P = Math.round(Math.max(w, h) * 0.3);
  const c2 = document.createElement("canvas");
  c2.width = w + 2 * P; c2.height = h + 2 * P;
  const x2 = c2.getContext("2d");
  x2.fillStyle = varianta === "sedy" ? `rgb(${p[0]},${p[0]},${p[0]})` : "#fff";
  x2.fillRect(0, 0, c2.width, c2.height);
  x2.drawImage(c, P, P);
  return c2;
}

function otsu(hist, n) {
  let sum = 0; for (let v = 0; v < 256; v++) sum += v * hist[v];
  let sumB = 0, wB = 0, best = 0, prah = 128;
  for (let v = 0; v < 256; v++) {
    wB += hist[v]; if (!wB) continue;
    const wF = n - wB; if (!wF) break;
    sumB += v * hist[v];
    const mB = sumB / wB, mF = (sum - sumB) / wF;
    const between = wB * wF * (mB - mF) ** 2;
    if (between > best) { best = between; prah = v; }
  }
  return prah;
}

// Smaže souvislé tvary, které nevypadají jako znak: dlouhé tenké (šipky, okraje) a obří plochy.
function odstranCary(ink, w, h) {
  const lbl = new Int32Array(w * h);
  const zasobnik = new Int32Array(w * h);
  const maxRozmer = Math.max(w, h);
  let id = 0;
  for (let s = 0; s < ink.length; s++) {
    if (!ink[s] || lbl[s]) continue;
    id++;
    let top = 0, pocet = 0, x0 = w, y0 = h, x1 = 0, y1 = 0;
    zasobnik[top++] = s; lbl[s] = id;
    const body = [];
    while (top) {
      const q = zasobnik[--top]; body.push(q); pocet++;
      const x = q % w, y = (q / w) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x > 0 && ink[q - 1] && !lbl[q - 1]) { lbl[q - 1] = id; zasobnik[top++] = q - 1; }
      if (x < w - 1 && ink[q + 1] && !lbl[q + 1]) { lbl[q + 1] = id; zasobnik[top++] = q + 1; }
      if (y > 0 && ink[q - w] && !lbl[q - w]) { lbl[q - w] = id; zasobnik[top++] = q - w; }
      if (y < h - 1 && ink[q + w] && !lbl[q + w]) { lbl[q + w] = id; zasobnik[top++] = q + w; }
    }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, plocha = bw * bh;
    const vyplneni = pocet / plocha;
    const pomer = Math.max(bw, bh) / Math.max(1, Math.min(bw, bh));
    const pryc =
      Math.max(bw, bh) > maxRozmer * 0.35 ||          // přes velkou část snímku
      pocet < 12 ||                                     // smítko
      pomer > 4.5 ||                                    // rovná čára
      (vyplneni < 0.2 && Math.max(bw, bh) > 25);        // šikmá čára / šipka
    if (pryc) for (const q of body) ink[q] = 0;
  }
}

// 3×3 průměr, dvakrát (≈ gaussovské rozmazání)
function rozmaz(g, w, h) {
  const t = new Uint8ClampedArray(g.length);
  for (let r = 0; r < 2; r++) {
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      t[i] = (g[i - w - 1] + g[i - w] + g[i - w + 1] + g[i - 1] + g[i] + g[i + 1] + g[i + w - 1] + g[i + w] + g[i + w + 1]) / 9;
    }
    g.set(t);
  }
}

/* ---------- OCR ---------- */

let workerSlib = null;
function ocrWorker(onProgress) {
  if (!workerSlib) {
    const base = new URL("vendor/", document.baseURI).href;
    // Jazyková data (angličtina, best_int, gzip) jsou uložená jako base64 text, aby šla
    // servírovat odkudkoli (i z hostingu, který binární .gz nepovolí) a předávají se přímo.
    workerSlib = fetch(base + "eng.traineddata.gz.b64.txt")
      .then((r) => { if (!r.ok) throw new Error("traineddata " + r.status); return r.text(); })
      .then((b64) => {
        const bin = atob(b64.trim());
        const data = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) data[i] = bin.charCodeAt(i);
        return Tesseract.createWorker([{ code: "eng", data }], 1, {
          workerPath: base + "worker.min.js",
          corePath: base,
          cacheMethod: "none",
          logger: (m) => onProgress && onProgress(m),
        });
      }).then(async (w) => {
      // řídký text – kódy bývají rozházené po obalu. (Omezení povolených znaků nepoužíváme,
      // v této verzi Tesseractu s LSTM rozbíjí čtení.)
      await w.setParameters({ tessedit_pageseg_mode: "11" });
      return w;
    }).catch((e) => { workerSlib = null; throw e; });
  }
  return workerSlib;
}

// Ze všech přečtených slov nechá jen ta, kterými si OCR je dost jisté (šum z textury obalu zahodí)
function jistaSlova(data, min = 55) {
  const radky = [];
  for (const b of data.blocks || []) for (const par of b.paragraphs || []) for (const ln of par.lines || []) {
    const slova = (ln.words || []).filter((wd) => wd.confidence >= min).map((wd) => wd.text);
    if (slova.length) radky.push(slova.join(" "));
  }
  return radky.join("\n");
}

// Vrátí { kody: [{id, jiste, ukazka}], text }
async function rozpoznejFotku(file, onStav) {
  const img = await nactiObrazek(file);
  onStav && onStav("Připravuji rozpoznávání…");
  const w = await ocrWorker((m) => {
    if (m.status === "recognizing text") onStav && onStav(`Čtu text… ${Math.round(m.progress * 100)} %`);
  });
  let texty = [];
  let kody = [];
  for (const varianta of ["sedy", "bezcar", "bezcar-inv", "prah"]) {
    const { data } = await w.recognize(upravObrazek(img, varianta), {}, { text: true, blocks: true });
    texty.push(jistaSlova(data));
    kody = parseKody(texty.join("\n"));
    if (kody.some((k) => k.jiste)) break; // máme jistý nález, další průchody netřeba
  }
  URL.revokeObjectURL(img.src);
  if (kody.some((k) => k.jiste)) kody = kody.filter((k) => k.jiste);
  return { kody, text: texty.join("\n").trim() };
}

if (typeof module !== "undefined") module.exports = { parseKody };
