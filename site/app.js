/* Blaiz The Designer — logique du site.
   Les textes, affiches, vidéos et prix sont dans contenu.js : ne modifiez ce fichier
   que pour changer le fonctionnement. */
{
/* ---------- langue : français par défaut, anglais si choisi (ou ?lang=en dans l'adresse) ---------- */
const LANGS = ["fr", "en"];
let LANG = "fr";
try {
  const q = new URLSearchParams(location.search).get("lang");
  const saved = localStorage.getItem("bz-lang");
  if (LANGS.includes(q)) { LANG = q; localStorage.setItem("bz-lang", q); }
  else if (LANGS.includes(saved)) LANG = saved;
  else if (/^en/i.test(navigator.language || "") && !/^fr/i.test(navigator.language || "")) LANG = "en";
} catch (e) {}
if (LANG === "en" && !window.SITE_EN) LANG = "fr";
document.documentElement.lang = LANG;
const S = (LANG === "en" ? window.SITE_EN : window.SITE) || {};
const T = S.textes || {};
const fill = (s, o) => String(s ?? "").replace(/\{(\w+)\}/g, (m, k) => (k in o ? o[k] : m));
const $ = id => document.getElementById(id);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- sécurité : tout texte du contenu passe par esc() avant d'entrer dans la page ---------- */
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const file = (dir, name) => /^[\w.\-]+$/.test(String(name)) ? `${dir}/${name}` : "";   // refuse les chemins bizarres
const digits = v => String(v ?? "").replace(/\D/g, "");
const waLink = msg => `https://wa.me/${digits(S.contact?.whatsapp)}?text=${encodeURIComponent(msg)}`;

/* ---------- écran verrouillé sur téléphone (pas de zoom) ---------- */
["gesturestart", "gesturechange"].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), {passive: false}));
document.addEventListener("touchmove", e => { if (e.touches.length > 1) e.preventDefault(); }, {passive: false});

/* ---------- textes simples ---------- */
document.querySelectorAll("[data-t]").forEach(el => { const v = T[el.dataset.t]; if (typeof v === "string") el.textContent = v; });
document.querySelectorAll("[data-tp]").forEach(el => { const v = T[el.dataset.tp]; if (typeof v === "string") el.placeholder = v; });
document.querySelectorAll("[data-ta]").forEach(el => { const v = T[el.dataset.ta]; if (typeof v === "string") el.setAttribute("aria-label", v); });

/* ---------- bouton FR / EN ---------- */
document.querySelectorAll("#lang button").forEach(b => {
  b.setAttribute("aria-pressed", b.dataset.lang === LANG);
  b.addEventListener("click", () => {
    if (b.dataset.lang === LANG) return;
    try { localStorage.setItem("bz-lang", b.dataset.lang); sessionStorage.setItem("bz-intro", "1"); } catch (e) {}
    const u = new URL(location.href);
    if (u.searchParams.has("lang")) { u.searchParams.delete("lang"); location.replace(u.href); }
    else location.reload();
  });
});
const starred = s => esc(s).replace(/\*([^*]+)\*/g, "<em>$1</em>");
$("h1").innerHTML = String(T.titre || "").split(/\s+/).filter(Boolean)
  .map((w, i) => `<span class="w"><span style="--d:${(0.08 * i + 0.1).toFixed(2)}s">${starred(w)}</span></span>`).join(" ")
  .replace(/<em>([^<]*)<\/span><\/span> <span class="w"><span style="[^"]*">([^<]*)<\/em>/g, "<em>$1 $2</em>");
$("h2contact").innerHTML = starred(T.titreContact);
$("sticker").innerHTML = esc(T.pastille).replace(/ (pro|dès) /g, "<br>$1 ");
$("apropos-txt").innerHTML = (T.apropos || []).map(p => `<p>${esc(p)}</p>`).join("");
$("terms").innerHTML = (T.conditions || []).map(p => `<span>${esc(p)}</span>`).join("");
$("tel").textContent = S.contact?.telephoneAffiche || "";
$("ville").textContent = S.contact?.ville || "";
const ig = String(S.contact?.instagram || "").replace(/[^\w.]/g, "");
$("insta").href = `https://www.instagram.com/${ig}/`; $("insta").textContent = "@" + ig;
$("wacta").href = waLink(S.contact?.messageWhatsapp || "");
$("wacta").setAttribute("aria-label", T.boutonWhatsapp || "WhatsApp");
$("hint").textContent = T.aideDossier || "";
$("photo").alt = (T.nom || "") + ", " + (T.metier || "");
$("facts").innerHTML = (S.chiffres || []).map(c => `<div><b data-n="${+c.nombre || 0}" data-s="${esc(c.suffixe)}">${esc(c.nombre)}${esc(c.suffixe)}</b><span>${esc(c.texte)}</span></div>`).join("");
const dv = S.devisTelephone || {lignes: [], total: ""};
$("scr").innerHTML = `<span class="notch"></span><b style="--k:0">${esc(T.devisTitre || "DEVIS")}</b><small style="--k:1">Blaiz The Designer</small>`
  + dv.lignes.map((l, i) => `<span class="ln" style="--k:${i + 2}"><i>${esc(l[0])}</i><i>${esc(l[1])}</i></span>`).join("")
  + `<span class="tot" style="--k:${dv.lignes.length + 2}"><i>${esc(T.devisTotal || "Total")}</i><i>${esc(dv.total)}</i></span><span class="ok" style="--k:${dv.lignes.length + 3}">${esc(T.devisEnvoyer || "Envoyer ✓")}</span>`;

/* ---------- données ---------- */
const works = (S.affiches || []).filter(w => file("img", w.image));
const reels = (S.videos || []).filter(r => file("vid", r.video));
$("fan").insertAdjacentHTML("afterbegin", works.slice(1, 4).map(w => `<img src="${file("img", w.image)}" alt="">`).join(""));
$("clients").innerHTML = [...(S.clients || []), ...(S.clients || [])].map(c => `<span>${esc(c)}</span>`).join("");

/* ---------- apparitions réversibles (en descendant ET en remontant) ---------- */
const io = new IntersectionObserver(es => es.forEach(en => {
  const el = en.target;
  if (en.isIntersecting) { el.classList.add("in"); el.classList.remove("top"); }
  else { el.classList.remove("in"); el.classList.toggle("top", en.boundingClientRect.top < 0); }
}), {threshold: .12});
function reveal(els, extra) {
  els.forEach((el, i) => {
    if (!el.style.getPropertyValue("--d")) el.style.setProperty("--d", (i % 4) * 90 + "ms");
    if (still) { el.classList.add("in"); return; }
    el.classList.add("rv"); if (extra) el.classList.add(extra);
    io.observe(el);
  });
}
const watch = el => { if (still) el.classList.add("in"); else io.observe(el); };

/* ---------- intro + haut de page ---------- */
const intro = $("intro"), wacta = $("wacta");
let seen = false; try { seen = sessionStorage.getItem("bz-intro") === "1"; } catch (e) {}
const startHero = () => {
  document.body.classList.add("go");
  $("hlogo").classList.add("in");
  watch(wacta);
  setTimeout(() => wacta.classList.add("again"), 4500);   // en remontant, le téléphone revient plus vite
};
let ended = false;
const endIntro = () => { if (ended) return; ended = true; intro.classList.add("done"); setTimeout(() => intro.remove(), 1000); startHero(); try { sessionStorage.setItem("bz-intro", "1"); } catch (e) {} };
if (still || seen) { intro.remove(); startHero(); }
else {
  requestAnimationFrame(() => intro.classList.add("play"));                // le curseur arrive et clique
  setTimeout(() => $("iem").classList.add("in"), 1750);                     // le rond devient le logo
  setTimeout(() => $("itx").classList.add("in"), 2900);                     // le nom s'écrit
  const timer = setTimeout(endIntro, 4600);                                // puis le site s'ouvre
  $("skip").addEventListener("click", () => { clearTimeout(timer); endIntro(); });
}
$("hlogo").addEventListener("mouseenter", e => { const l = e.currentTarget; l.classList.remove("in"); setTimeout(() => l.classList.add("in"), 450); });

/* ---------- dossiers en verre ---------- */
const grid = $("grid"), folders = $("folders"), hint = $("hint"), closeF = $("closeF");
const ALL = T.nomDossierTout || "Toutes les affiches";
const cats = [ALL, ...new Set(works.map(w => w.dossier))];
const inCat = c => works.filter(w => c === ALL || w.dossier === c);
folders.innerHTML = cats.map((c, i) => {
  const l = inCat(c), pk = [l[1] || l[0], l[0], l[2] || l[0]];
  return `<button class="folder" type="button" data-i="${i}" aria-pressed="false" aria-label="${esc(T.ouvrirDossier || "Ouvrir le dossier")} ${esc(c)}"><span class="back"></span><span class="peek">${pk.map(w => `<img src="${file("img", w.image)}" alt="" loading="lazy">`).join("")}</span><span class="front"><b>${esc(c)}</b><small>${l.length}</small></span></button>`;
}).join("");
watch(folders);   // les dossiers restent immobiles, les affiches à l'intérieur bougent
let open = null;
function fromFolder(card, f) {
  const a = f.getBoundingClientRect(), b = card.getBoundingClientRect();
  return `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px,${a.top + a.height * .4 - (b.top + b.height / 2)}px) scale(.18) rotate(${(Math.random() * 30 - 15).toFixed(1)}deg)`;
}
function show(i) {
  const c = cats[i], f = folders.querySelector(`[data-i="${i}"]`), list = inCat(c);
  folders.querySelectorAll(".folder").forEach(x => { x.classList.toggle("on", x === f); x.setAttribute("aria-pressed", x === f); });
  open = i;
  hint.textContent = `${c} · ${list.length} ${T.affichesCompte || "affiches"}`;
  closeF.hidden = false;
  grid.innerHTML = list.map(w => `<button class="card" type="button" data-w="${works.indexOf(w)}" aria-label="${esc(fill(T.voirEnGrand || "Voir {titre} en grand", {titre: w.titre}))}"><img src="${file("img", w.image)}" alt="${esc(w.titre)}" loading="lazy"><span class="cap"><b>${esc(w.titre)}</b><span>${esc(w.detail)}</span></span></button>`).join("");
  const cards = [...grid.querySelectorAll(".card")];
  if (still) return;
  cards.forEach(cd => { cd.style.transform = fromFolder(cd, f); cd.style.opacity = "0"; });
  requestAnimationFrame(() => requestAnimationFrame(() => cards.forEach((cd, k) => {
    cd.classList.add("fly"); cd.style.transitionDelay = Math.min(k, 14) * 55 + "ms";
    cd.style.transform = ""; cd.style.opacity = "";
    setTimeout(() => { cd.classList.remove("fly"); cd.style.transitionDelay = ""; reveal([cd], "tilt"); cd.classList.add("in"); }, 1200 + Math.min(k, 14) * 55);
  })));
}
function shut() {
  const f = folders.querySelector(".folder.on"), cards = [...grid.querySelectorAll(".card")];
  folders.querySelectorAll(".folder").forEach(x => { x.classList.remove("on"); x.setAttribute("aria-pressed", "false"); });
  open = null; closeF.hidden = true; hint.textContent = T.aideDossier || "";
  if (still || !f) { grid.innerHTML = ""; return; }
  cards.forEach((cd, k) => { io.unobserve(cd); cd.classList.remove("rv", "tilt", "in", "top"); cd.classList.add("fly"); cd.style.transitionDelay = Math.min(k, 14) * 30 + "ms"; cd.style.transform = fromFolder(cd, f); cd.style.opacity = "0"; });
  setTimeout(() => { if (open === null) grid.innerHTML = ""; }, 1100 + Math.min(cards.length, 14) * 30);
}
folders.addEventListener("click", e => {
  const f = e.target.closest(".folder"); if (!f) return;
  const i = +f.dataset.i;
  if (open === i) return shut();
  show(i);
});
closeF.addEventListener("click", () => { const r = folders.getBoundingClientRect(); shut(); if (r.top < 0) folders.scrollIntoView({block: "center"}); });

/* ---------- vidéos ---------- */
const rl = $("reels");
rl.innerHTML = reels.map((r, i) => `<button class="reel" type="button" data-r="${i}" style="--r:${i % 2 ? 4 : -4}deg" aria-label="${esc(fill(T.voirVideo || "Voir la vidéo {titre}", {titre: r.titre}))}"><video src="${file("vid", r.video)}" poster="${file("vid", r.image)}" muted loop playsinline preload="none"></video><span class="play"><svg viewBox="0 0 10 12"><path d="M0 0l10 6-10 6z"/></svg></span><span class="cap"><b>${esc(r.titre)}</b><span>${esc(r.detail)}</span></span></button>`).join("");
reveal(rl.querySelectorAll(".reel"), "tilt");
const vio = new IntersectionObserver(es => es.forEach(en => {
  const v = en.target;
  if (en.isIntersecting && !still) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause();
}), {threshold: .4});
rl.querySelectorAll("video").forEach(v => vio.observe(v));

/* ---------- grand format ---------- */
const lb = $("lb"), lbm = $("lbm"), lbt = $("lbt");
function openImg(w) { lbm.innerHTML = `<img src="${file("img", w.image)}" alt="${esc(w.titre)}">`; lbt.textContent = `${w.titre} · ${w.detail}`; lb.showModal(); }
function openVid(r) { lbm.innerHTML = `<video src="${file("vid", r.video)}" poster="${file("vid", r.image)}" controls autoplay playsinline></video>`; lbt.textContent = `${r.titre} · ${r.detail}`; lb.showModal(); }
document.addEventListener("click", e => {
  const c = e.target.closest(".card"); if (c) return openImg(works[c.dataset.w]);
  const r = e.target.closest(".reel"); if (r) return openVid(reels[r.dataset.r]);
});
$("lbx").addEventListener("click", () => lb.close());
lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
lb.addEventListener("close", () => { lbm.innerHTML = ""; });

/* ---------- services (icônes animées) ---------- */
const ico = {
  pen: '<g class="i-pen"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></g>',
  book: '<path d="M4 4h8v16H4z"/><path class="pg" d="M12 4h8v16h-8z"/>',
  print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path class="paper" d="M6 14h12v7H6z"/>',
  social: '<rect x="5" y="2" width="14" height="20" rx="3"/><path class="ln" d="M9 7h6"/><path class="ln" d="M9 11h6"/><path class="ln" d="M9 15h3"/>',
  web: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20"/><path class="dot" d="M6 6.5h.01"/><path class="dot" d="M9 6.5h.01"/><path d="M7 14h6M7 17h10"/>',
  motion: '<rect x="2" y="5" width="15" height="14" rx="3"/><path class="tri" d="M8 9.5v5l4-2.5z"/><path class="bar" d="M20 8v8"/><path class="bar" d="M23 10v4"/>',
  code: '<path class="l" d="M8 7l-5 5 5 5"/><path class="r" d="M16 7l5 5-5 5"/><path class="s" d="M14 4l-4 16"/>',
  arrow: '<g class="i-arrow"><path d="M4 12h15M13 6l6 6-6 6"/></g>'
};
$("svc").innerHTML = (S.services || []).map(s => { const k = ico[s.icone] ? s.icone : "pen";
  return `<div class="i-${k}"><svg viewBox="0 0 24 24">${ico[k]}</svg><h3>${esc(s.titre)}</h3><p>${esc(s.texte)}</p><b>${esc(s.prix)}</b></div>`; }).join("")
  + `<a class="cta-t" href="#contact"><svg viewBox="0 0 24 24">${ico.arrow}</svg><h3>${esc(T.caseAutreBesoin)}</h3><p>${esc(T.texteAutreBesoin)}</p></a>`;
reveal(document.querySelectorAll(".svc > *"));

/* ---------- tarifs ---------- */
const prices = S.tarifs || {}, keys = Object.keys(prices), tabs = $("tabs"), price = $("price");
tabs.innerHTML = keys.map((k, i) => `<button type="button" role="tab" aria-selected="${i === 0}" aria-pressed="${i === 0}" data-k="${i}">${esc(k)}</button>`).join("");
function showP(i) {
  price.innerHTML = (prices[keys[i]] || []).map((r, j) => `<div class="row" style="--d:${j * 60}ms"><b>${esc(r[0])}</b><strong>${esc(r[2])}</strong><span>${esc(r[1])}</span></div>`).join("");
  tabs.querySelectorAll("button").forEach(b => { const on = +b.dataset.k === i; b.setAttribute("aria-selected", on); b.setAttribute("aria-pressed", on); });
}
if (keys.length) showP(0);
tabs.addEventListener("click", e => { const b = e.target.closest("button"); if (b) showP(+b.dataset.k); });

/* ---------- grille tarifaire : s'ouvre et se referme comme un rideau ---------- */
const gBtn = $("grilleBtn"), grille = $("grille"), gTxt = $("grilleTxt");
gBtn.addEventListener("click", () => {
  const on = gBtn.getAttribute("aria-expanded") !== "true";
  gBtn.setAttribute("aria-expanded", on);
  grille.classList.toggle("on", on);
  grille.inert = !on;
  gTxt.textContent = on ? (T.boutonGrilleFermer || T.boutonGrille || "") : (T.boutonGrille || "");
  if (on) { const k = tabs.querySelector('[aria-pressed="true"]'); showP(k ? +k.dataset.k : 0); }
});

/* ---------- méthode ---------- */
$("steps").innerHTML = (S.methode || []).map(m => `<li><b>${esc(m[0])}</b><span>${esc(m[1])}</span></li>`).join("");
reveal(document.querySelectorAll(".steps li"));

/* ---------- apparitions générales ---------- */
document.querySelectorAll("section:not(.hero) .head, .filters, .price, .terms, .contact .wrap > div:first-child, form, .about .txt").forEach(el => reveal([el]));
[$("stamp"), $("who"), $("flogo")].forEach(watch);
reveal([document.querySelector(".about .photo")], "tilt");

/* ---------- compteurs ---------- */
if (!still) document.querySelectorAll("[data-n]").forEach(b => {
  const n = +b.dataset.n, suf = b.dataset.s, fmt = v => Math.round(v).toLocaleString(LANG === "en" ? "en-US" : "fr-FR").replace(/\u202f|\u00a0/g, " ") + suf;
  b.textContent = fmt(0);
  const run = () => { const t0 = performance.now() + 900; const tick = t => { const p = Math.min(1, Math.max(0, (t - t0) / 1400)); b.textContent = fmt(n * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
  const wait = setInterval(() => { if (document.body.classList.contains("go")) { clearInterval(wait); run(); } }, 100);
});

/* ---------- formulaire de devis (vérifié pendant la saisie) ---------- */
$("service").innerHTML = (S.choixFormulaire || []).map(o => `<option>${esc(o)}</option>`).join("");
const clean = v => v.replace(/[\u0000-\u001f\u007f]/g, " ").trim();
function check(id) {
  const v = clean($(id).value);
  let m = "";
  if (id === "nom" && v.length < 2) m = T.erreurNom || "Écrivez votre nom (2 lettres minimum).";
  if (id === "budget" && v && !/^\d{1,6}$/.test(v)) m = T.erreurBudget || "Écrivez seulement un nombre, sans signe.";
  $("err-" + id).textContent = m;
  return !m;
}
["nom", "budget"].forEach(id => $(id).addEventListener("input", () => check(id)));
let text = "";
$("f").addEventListener("submit", e => {
  e.preventDefault();
  if (![check("nom"), check("budget")].every(Boolean)) return;
  const v = id => clean($(id).value);
  const sep = LANG === "en" ? ": " : " : ";
  text = fill(T.messageDevis || "Bonjour Blaiz, je suis {nom}. Je souhaite un devis pour : {service}.", {nom: v("nom"), service: v("service")})
    + (v("msg") ? `\n${T.ligneProjet || "Projet"}${sep}${v("msg")}` : "") + (v("delai") ? `\n${T.lignePour || "Pour"}${sep}${v("delai")}` : "")
    + (v("budget") ? `\n${T.ligneBudget || "Budget"}${sep}${LANG === "en" ? "$" + v("budget") : v("budget") + " $"}` : "");
  $("outt").textContent = text;
  $("wa").href = waLink(text);
  $("out").classList.add("on");
});
$("cp").addEventListener("click", async e => {
  try { await navigator.clipboard.writeText(text); e.target.textContent = T.messageCopie || "Message copié"; }
  catch { const r = document.createRange(); r.selectNodeContents($("outt")); getSelection().removeAllRanges(); getSelection().addRange(r); }
});
}
