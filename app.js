"use strict";

const $ = (s) => document.querySelector(s);
const vybrane = new Set();
let fotoStav = null; // { url, nacita, stav, chyba, text, nalezeno, nejiste, ukazky }

/* ---------- SVG ikony ---------- */

function trojuhelnik(cislo, zkratka) {
  const A = [32, 4], B = [58, 48], C = [6, 48];
  const strany = [[A, B], [B, C], [C, A]];
  let g = "";
  for (const [P, Q] of strany) {
    const at = (t) => [P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])];
    const s = at(0.13), e = at(0.74), tip = at(0.9);
    const dx = Q[0] - P[0], dy = Q[1] - P[1], L = Math.hypot(dx, dy);
    const nx = -dy / L * 5.5, ny = dx / L * 5.5;
    g += `<line x1="${s[0]}" y1="${s[1]}" x2="${e[0]}" y2="${e[1]}" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`;
    g += `<polygon points="${tip[0]},${tip[1]} ${e[0] + nx},${e[1] + ny} ${e[0] - nx},${e[1] - ny}" fill="currentColor"/>`;
  }
  const fs = cislo.length > 1 ? 13 : 17;
  const txt = cislo ? `<text x="32" y="38" text-anchor="middle" font-size="${fs}" font-weight="700" fill="currentColor" font-family="system-ui,sans-serif">${cislo}</text>` : "";
  const zk = zkratka ? `<text x="32" y="62" text-anchor="middle" font-size="${zkratka.length > 4 ? 10 : 12}" font-weight="700" fill="currentColor" font-family="system-ui,sans-serif">${zkratka}</text>` : "";
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${g}${txt}${zk}</svg>`;
}

const ZNACKY = {
  popelnice: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"><path d="M20 18h24l-3 34H23z"/><path d="M16 18h32M27 12h10v6"/><circle cx="24" cy="55" r="3"/></g><path d="M10 8L54 58M54 8L10 58" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>`,
  "ghs-horlave": `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3L61 32 32 61 3 32z" fill="#fff" stroke="#D62828" stroke-width="4.5" stroke-linejoin="round"/><path d="M32 16c-6 8-11 13-11 20a11 11 0 0022 0c0-5-3-8-5-11-1 5-3 6-5 6 2-6 1-10-1-15z" fill="#111"/><rect x="20" y="46" width="24" height="3" fill="#111"/></svg>`,
  "ghs-plyn": `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3L61 32 32 61 3 32z" fill="#fff" stroke="#D62828" stroke-width="4.5" stroke-linejoin="round"/><rect x="24" y="24" width="16" height="22" rx="8" fill="#111" transform="rotate(-30 32 35)"/><rect x="29" y="16" width="6" height="8" fill="#111" transform="rotate(-30 32 35)"/></svg>`,
  "ghs-zirave": `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3L61 32 32 61 3 32z" fill="#fff" stroke="#D62828" stroke-width="4.5" stroke-linejoin="round"/><path d="M18 20l6 6M28 18l4 7" stroke="#111" stroke-width="3" stroke-linecap="round"/><path d="M16 40h14v4H16zM34 40h14v4H34z" fill="#111"/><path d="M38 34l4-5 4 5" fill="#111"/></svg>`,
  "ghs-toxicke": `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3L61 32 32 61 3 32z" fill="#fff" stroke="#D62828" stroke-width="4.5" stroke-linejoin="round"/><circle cx="32" cy="27" r="9" fill="#111"/><rect x="27" y="32" width="10" height="6" fill="#111"/><circle cx="28.5" cy="27" r="2.3" fill="#fff"/><circle cx="35.5" cy="27" r="2.3" fill="#fff"/><path d="M20 42l24 6M44 42l-24 6" stroke="#111" stroke-width="3.5" stroke-linecap="round"/></svg>`,
  "ghs-drazdive": `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3L61 32 32 61 3 32z" fill="#fff" stroke="#D62828" stroke-width="4.5" stroke-linejoin="round"/><rect x="29" y="15" width="6" height="22" rx="3" fill="#111"/><circle cx="32" cy="45" r="3.6" fill="#111"/></svg>`,
  "ghs-zdravi": `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3L61 32 32 61 3 32z" fill="#fff" stroke="#D62828" stroke-width="4.5" stroke-linejoin="round"/><circle cx="32" cy="19" r="4" fill="#111"/><path d="M26 25h12v22h-12z" fill="#111"/><path d="M32 30l3 4-3 4-3-4z" fill="#fff"/></svg>`,
  "ghs-prostredi": `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3L61 32 32 61 3 32z" fill="#fff" stroke="#D62828" stroke-width="4.5" stroke-linejoin="round"/><path d="M22 44V30M16 34l6-8 6 8z" stroke="#111" stroke-width="2.5" fill="#111"/><path d="M30 42c4-4 10-4 14 0-4 4-10 4-14 0zM44 42l4-3v6z" fill="#111"/></svg>`,
  sprej: `<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"><path d="M22 22h20v34a3 3 0 01-3 3H25a3 3 0 01-3-3z"/><path d="M26 22v-6h12v6M30 16v-5h6"/><path d="M42 10l8-3M42 13h9M42 16l8 3" stroke-linecap="round"/></svg>`,
  smycka: trojuhelnik("", ""),
  zelenybod: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="none" stroke="currentColor" stroke-width="3"/><path d="M32 8a24 24 0 000 48" fill="none" stroke="#2E9B47" stroke-width="8"/><path d="M32 56a24 24 0 000-48" fill="none" stroke="#155a28" stroke-width="8"/></svg>`,
  panacek: `<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="10" r="5" fill="currentColor"/><path d="M20 16v20l-6 18M20 36l6 18M20 22l14 6"/><path d="M38 30h18l-3 26H41z"/></svg>`,
  kompost: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 58V30" stroke="#2E9B47" stroke-width="4" stroke-linecap="round"/><path d="M32 34C30 18 18 12 8 14c0 12 10 20 24 20z" fill="#2E9B47"/><path d="M32 30c2-12 12-18 24-16-1 10-10 16-24 16z" fill="#4cbf6c"/></svg>`,
  potraviny: `<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 8h18c0 14-3 22-9 22s-9-8-9-22zM23 30v24M15 56h16"/><path d="M42 8v14a5 5 0 0010 0V8M47 8v48"/></svg>`,
};

function ikonaSymbolu(s) {
  return s.znacka ? ZNACKY[s.znacka] : trojuhelnik(s.cislo, s.zkratka);
}

function ikonaNadoby(id) {
  const n = NADOBY[id];
  if (id === "dvur") {
    return `<svg viewBox="0 0 64 76" aria-hidden="true"><path d="M6 30L32 8l26 22v42H6z" fill="${n.barva}"/><rect x="20" y="44" width="24" height="28" fill="#fff" opacity=".85"/><path d="M20 52h24M20 60h24" stroke="${n.barva}" stroke-width="2"/></svg>`;
  }
  const obrys = id === "bila" ? `stroke="#9aa39c" stroke-width="2"` : "";
  return `<svg viewBox="0 0 64 76" aria-hidden="true">
    <rect x="8" y="10" width="48" height="10" rx="3" fill="${n.barva}" ${obrys} style="filter:brightness(.85)"/>
    <path d="M11 20h42l-4 46H15z" fill="${n.barva}" ${obrys}/>
    <path d="M22 28v30M32 28v30M42 28v30" stroke="${n.text}" stroke-opacity=".25" stroke-width="3" stroke-linecap="round"/>
    <circle cx="18" cy="69" r="5" fill="#333"/><circle cx="46" cy="69" r="5" fill="#333"/>
  </svg>`;
}

/* ---------- Seznam symbolů ---------- */

const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const norm = (t) => (t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

function vykresliSeznam() {
  const q = norm($("#filtr").value.trim());
  let html = "";
  for (const sk of SKUPINY) {
    const polozky = SYMBOLY.filter((s) => s.skupina === sk.id).filter((s) =>
      !q || norm([s.cislo, s.zkratka, s.alt, s.nazev, s.priklad].join(" ")).includes(q));
    if (!polozky.length) continue;
    html += `<h2>${sk.nazev}</h2><div class="grid">`;
    for (const s of polozky) {
      const lbl = s.znacka ? s.nazev : (s.priklad || s.nazev);
      html += `<button class="sym" data-id="${s.id}" aria-pressed="${vybrane.has(s.id)}" title="${s.nazev}">
        ${ikonaSymbolu(s)}<div class="lbl">${lbl}</div></button>`;
    }
    html += `</div>`;
  }
  $("#seznam").innerHTML = html || `<p class="hint">Nic nenalezeno.</p>`;
}

$("#seznam").addEventListener("click", (e) => {
  const b = e.target.closest(".sym");
  if (!b) return;
  const id = b.dataset.id;
  vybrane.has(id) ? vybrane.delete(id) : vybrane.add(id);
  b.setAttribute("aria-pressed", vybrane.has(id));
  vykresliVysledek();
});
$("#filtr").addEventListener("input", vykresliSeznam);

/* ---------- Vyhodnocení ---------- */

function vyhodnot(ids) {
  const sel = ids.map((id) => SYMBOLY.find((s) => s.id === id)).filter(Boolean);
  const prioritni = sel.filter((s) => s.priorita);
  const vystrazne = sel.filter((s) => s.vystrazne);
  const materialy = sel.filter((s) => s.nadoba && !s.priorita && !s.vystrazne);
  const info = sel.filter((s) => !s.nadoba);
  const skupiny = new Map(); // nadoba -> [symboly]
  for (const s of [...prioritni, ...materialy]) {
    if (!skupiny.has(s.nadoba)) skupiny.set(s.nadoba, []);
    skupiny.get(s.nadoba).push(s);
  }
  return { sel, prioritni, vystrazne, materialy, info, skupiny };
}

function nazevSymbolu(s) {
  return s.znacka ? s.nazev : `${s.cislo} ${s.zkratka}`.trim();
}

function vykresliVysledek() {
  const el = $("#vysledek");
  const ids = [...vybrane];
  if (!ids.length && !fotoStav) { el.classList.remove("open"); return; }
  const r = vyhodnot(ids);
  let h = "";

  if (fotoStav) {
    h += `<div class="photo"><img src="${fotoStav.url}" alt=""><div style="flex:1">`;
    if (fotoStav.nacita) h += `<div style="display:flex;gap:8px;align-items:center"><div class="spinner"></div><span id="ocrStav">${esc(fotoStav.stav)}</span></div>`;
    else if (fotoStav.chyba) h += `<div class="warn">${fotoStav.chyba}</div>`;
    else if (!fotoStav.nalezeno) h += `<div class="warn">Symbol se z fotky nepodařilo přečíst. Vyber ho ručně ze seznamu, nebo zkus fotku zblízka, ostře a se světlem ze strany.</div>`;
    else if (fotoStav.nejiste) h += `<div class="warn">Přečetl jsem jen číslo (${esc(fotoStav.ukazky.join(", "))}). Zkontroluj, že odpovídá značce, případně oprav výběr.</div>`;
    else h += `<div class="s"><b>Přečteno z fotky:</b> ${esc(fotoStav.ukazky.join(", "))}. Zkontroluj, případně oprav výběr v seznamu.</div>`;
    if (fotoStav.text) h += `<details class="hint"><summary>Přečtený text</summary><pre style="white-space:pre-wrap;margin:4px 0">${esc(fotoStav.text)}</pre></details>`;
    h += `</div></div>`;
  }

  h += `<div class="res-head"><div class="chips">${r.sel.map((s) => `<span class="chip">${nazevSymbolu(s)}</span>`).join("")}</div>
        <button class="x" id="vymazat">Vymazat ✕</button></div>`;

  if (r.vystrazne.length) {
    h += vysledekVystrazny(r);
  } else if (r.skupiny.size === 0) {
    if (r.info.length) {
      h += `<div class="tip">Vybrané značky neurčují materiál. Hledej na obalu číslo nebo zkratku (např. 05 PP, PET, C/PAP 84).</div>`;
    }
  } else {
    if (r.skupiny.size > 1 && !r.prioritni.length) {
      h += `<div class="tip">Obal je z více materiálů. Pokud jdou části oddělit (víčko, fólie, papírový návlek), dej každou do své nádoby:</div>`;
    }
    for (const [nad, syms] of r.skupiny) {
      h += radekNadoby(nad, syms.map(nazevSymbolu).join(", "));
    }
    if (r.skupiny.size > 1 && !r.prioritni.length) {
      h += `<div class="hint">Nejdou-li části oddělit, řiď se materiálem, kterého je nejvíc.</div>`;
    }
  }

  const tipy = [...new Set(r.sel.map((s) => s.tip).filter(Boolean))];
  for (const t of tipy) h += `<div class="tip">${t}</div>`;

  el.innerHTML = h;
  el.classList.add("open");
  $("#vymazat").onclick = () => { if (fotoStav) URL.revokeObjectURL(fotoStav.url); vybrane.clear(); fotoStav = null; vykresliSeznam(); vykresliVysledek(); };
}

// Výstražný symbol se týká obsahu: prázdný obal podle materiálu, se zbytky do sběrného dvora.
function vysledekVystrazny(r) {
  let h = `<div class="tip">Výstražný symbol říká, co je nebezpečné na <b>obsahu</b>, ne na obalu. Rozhoduje, jestli je obal úplně prázdný:</div>`;
  const ostatni = [...r.skupiny.keys()].filter((n) => r.prioritni.some((s) => s.nadoba === n));
  for (const n of ostatni) h += radekNadoby(n, r.skupiny.get(n).map(nazevSymbolu).join(", "));
  let prazdne = [...new Set(r.materialy.map((s) => s.nadoba))];
  if (!prazdne.length) prazdne = [...new Set(r.vystrazne.map((s) => s.prazdny).filter(Boolean))];
  h += `<div class="cast">Úplně prázdný obal</div>`;
  if (prazdne.length) {
    for (const n of prazdne) h += radekNadoby(n, "Vyprázdněný obal – třídí se podle materiálu" + (n === "zluta" ? " (kovy i plasty jsou v Rosicích ve žluté)" : ""));
  } else {
    h += `<div class="hint">Podle materiálu obalu – vyber i jeho značku (např. 41 ALU, 2 HDPE). Plechovka nebo plast → žlutá.</div>`;
  }
  h += `<div class="cast">Se zbytky obsahu</div>`;
  h += radekNadoby("dvur", "Nevyprázdněný obal s nebezpečným obsahem – nebezpečný odpad");
  return h;
}

function radekNadoby(id, popis) {
  const n = NADOBY[id];
  return `<div class="bin-row">${ikonaNadoby(id)}<div><div class="t">${n.nazev}</div><div class="s">${popis}</div></div></div>`;
}

/* ---------- Co kam patří ---------- */

function vykresliNadoby() {
  $("#nadoby").innerHTML = Object.entries(NADOBY).map(([id, n]) => `
    <details class="bin"><summary>${ikonaNadoby(id)}${n.nazev}</summary>
      <div class="body"><b>Patří:</b>${n.patri}${n.nepatri ? `<b>Nepatří:</b>${n.nepatri}` : ""}</div></details>`).join("");
}

/* ---------- Fotka (rozpoznání přímo v telefonu, zdarma a offline) ---------- */

let tesseractSlib = null;
function nactiTesseract() {
  if (window.Tesseract) return Promise.resolve();
  if (!tesseractSlib) {
    tesseractSlib = new Promise((ok, err) => {
      const s = document.createElement("script");
      s.src = "vendor/tesseract.min.js";
      s.onload = ok;
      s.onerror = () => { tesseractSlib = null; err(new Error("tesseract")); };
      document.head.appendChild(s);
    });
  }
  return tesseractSlib;
}

$("#btnFoto").onclick = () => $("#fotoInput").click();
$("#fotoInput").onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (!f) return;
  if (fotoStav) URL.revokeObjectURL(fotoStav.url);
  vybrane.clear();
  vykresliSeznam();
  const url = URL.createObjectURL(f);
  fotoStav = { url, nacita: true, stav: "Připravuji rozpoznávání…" };
  vykresliVysledek();
  try {
    await nactiTesseract();
    const r = await rozpoznejFotku(f, (stav) => {
      if (fotoStav && fotoStav.nacita) { fotoStav.stav = stav; const el = $("#ocrStav"); if (el) el.textContent = stav; }
    });
    for (const k of r.kody) vybrane.add(k.id);
    fotoStav = {
      url, text: r.text,
      nalezeno: r.kody.length > 0,
      nejiste: r.kody.length > 0 && !r.kody.some((k) => k.jiste),
      ukazky: r.kody.map((k) => k.ukazka),
    };
  } catch (err) {
    console.warn(err);
    fotoStav = { url, chyba: "Rozpoznávání se nepodařilo spustit. Vyber symbol ručně ze seznamu." };
  }
  vykresliSeznam();
  vykresliVysledek();
};

/* ---------- Start ---------- */

vykresliSeznam();
vykresliNadoby();
if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
