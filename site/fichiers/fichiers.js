/* Espace client : le client tape son code, la page retrouve ses fichiers chiffrés
   dans /c/<identifiant>/ et les déchiffre dans son navigateur.
   Le code n'est jamais envoyé au serveur : seul un identifiant tiré du code l'est.
   Les fichiers sont ajoutés avec outils/espace-client.py (voir LISEZ-MOI.md). */
(() => {
"use strict";
const $ = id => document.getElementById(id);

/* ---------- langue (même réglage que le site) ---------- */
const TXT = {
  fr: {
    retour: "← Blaiz The Designer", titre: "Récupérez vos fichiers",
    intro: "Tapez le code personnel reçu par WhatsApp pour télécharger vos flyers, logos et profils.",
    champCode: "Votre code client", ouvrir: "Ouvrir mes fichiers", ouverture: "Ouverture…",
    autreCode: "Utiliser un autre code",
    etape1: "Blaise termine votre travail et vous envoie un code par WhatsApp.",
    etape2: "Vous tapez le code ici et téléchargez vos fichiers quand vous voulez.",
    etape3: "Après la date indiquée, le code ne marche plus. Personne d'autre ne voit vos fichiers.",
    errVide: "Tapez le code reçu par WhatsApp.",
    errCourt: "Le code a 12 caractères, par exemple 7KQ2-M9XA-3FHD.",
    errFaux: "Ce code ne correspond à aucun dossier. Vérifiez-le dans le message WhatsApp.",
    errAttente: n => `Trop d'essais. Réessayez dans ${n} s.`,
    errReseau: "La connexion a échoué. Vérifiez votre internet et réessayez.",
    errNavigateur: "Votre navigateur est trop ancien pour ouvrir vos fichiers. Essayez avec Chrome ou Safari à jour.",
    fichiers: n => n > 1 ? `${n} fichiers prêts` : "1 fichier prêt",
    toutTelecharger: t => `Tout télécharger (${t})`,
    telecharger: "Télécharger", enCours: "…", fait: "✓ Téléchargé", echec: "Réessayer",
    jusquau: d => `Disponible jusqu'au ${d}`,
    expire: d => `Ce dossier n'est plus disponible depuis le ${d}. Écrivez à Blaise sur WhatsApp pour le recevoir à nouveau.`,
    mo: "Mo", ko: "Ko", locale: "fr-FR"
  },
  en: {
    retour: "← Blaiz The Designer", titre: "Get your files",
    intro: "Type the personal code you received on WhatsApp to download your flyers, logos and profiles.",
    champCode: "Your client code", ouvrir: "Open my files", ouverture: "Opening…",
    autreCode: "Use another code",
    etape1: "Blaise finishes your work and sends you a code on WhatsApp.",
    etape2: "You type the code here and download your files whenever you like.",
    etape3: "After the date shown, the code stops working. Nobody else sees your files.",
    errVide: "Type the code you received on WhatsApp.",
    errCourt: "The code has 12 characters, for example 7KQ2-M9XA-3FHD.",
    errFaux: "This code doesn't match any folder. Check it in the WhatsApp message.",
    errAttente: n => `Too many tries. Try again in ${n} s.`,
    errReseau: "The connection failed. Check your internet and try again.",
    errNavigateur: "Your browser is too old to open your files. Try an up-to-date Chrome or Safari.",
    fichiers: n => n > 1 ? `${n} files ready` : "1 file ready",
    toutTelecharger: t => `Download all (${t})`,
    telecharger: "Download", enCours: "…", fait: "✓ Downloaded", echec: "Try again",
    jusquau: d => `Available until ${d}`,
    expire: d => `This folder is no longer available since ${d}. Write to Blaise on WhatsApp to receive it again.`,
    mo: "MB", ko: "KB", locale: "en-GB"
  }
};
let LANG = "fr";
try {
  const q = new URLSearchParams(location.search).get("lang");
  if (q === "fr" || q === "en") { LANG = q; localStorage.setItem("bz-lang", q); }
  else if (localStorage.getItem("bz-lang") === "en") LANG = "en";
} catch (e) {}
const T = TXT[LANG];
document.documentElement.lang = LANG;
document.querySelectorAll("[data-t]").forEach(el => { const v = T[el.dataset.t]; if (typeof v === "string") el.textContent = v; });
document.querySelectorAll("#lang button").forEach(b => {
  b.setAttribute("aria-pressed", String(b.dataset.lang === LANG));
  b.addEventListener("click", () => {
    try { localStorage.setItem("bz-lang", b.dataset.lang); } catch (e) {}
    const u = new URL(location.href); u.searchParams.delete("lang"); u.hash = "";
    location.replace(u.toString());
  });
});

/* ---------- code : 12 caractères, alphabet sans I, L, O, U ---------- */
const ALPHA = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const clean = s => s.toUpperCase().replace(/O/g, "0").replace(/[IL]/g, "1").split("").filter(c => ALPHA.includes(c)).join("").slice(0, 12);
const pretty = s => s.replace(/(.{4})(?=.)/g, "$1-");

const input = $("code"), err = $("err"), form = $("form"), go = $("go");
input.addEventListener("input", () => {
  const c = clean(input.value);
  input.value = pretty(c);
  input.classList.remove("bad"); err.textContent = "";
});
const fail = msg => {
  err.textContent = msg; input.classList.add("bad");
  form.classList.remove("shake"); void form.offsetWidth; form.classList.add("shake");
};

/* ---------- essais limités sur cet appareil ---------- */
const TRIES = "bz-essais";
const waitLeft = () => {
  try {
    const t = JSON.parse(localStorage.getItem(TRIES) || "{}");
    if (t.until && t.until > Date.now()) return Math.ceil((t.until - Date.now()) / 1000);
  } catch (e) {}
  return 0;
};
const badTry = () => {
  try {
    const t = JSON.parse(localStorage.getItem(TRIES) || "{}");
    const n = (t.since && Date.now() - t.since < 600000 ? t.n || 0 : 0) + 1;
    const o = { n, since: n === 1 ? Date.now() : t.since };
    if (n >= 5) { o.until = Date.now() + 60000 * Math.min(2 ** (n - 5), 30); }
    localStorage.setItem(TRIES, JSON.stringify(o));
  } catch (e) {}
};
const goodTry = () => { try { localStorage.removeItem(TRIES); } catch (e) {} };

/* ---------- chiffrement (doit rester identique à outils/espace-client.py) ---------- */
const SALT = new TextEncoder().encode("blaiz-espace-client-v1");
const ITER = 600000;
async function derive(code) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveBits"]);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: SALT, iterations: ITER }, base, 512));
  const id = Array.from(bits.slice(0, 16), b => b.toString(16).padStart(2, "0")).join("");
  const key = await crypto.subtle.importKey("raw", bits.slice(32, 64), "AES-GCM", false, ["decrypt"]);
  return { id, key };
}
async function openBox(key, buf) {
  const u = new Uint8Array(buf);
  return crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12) }, key, u.slice(12));
}

/* ---------- affichage ---------- */
const size = n => n >= 1048576 ? (n / 1048576).toLocaleString(T.locale, { maximumFractionDigits: 1 }) + " " + T.mo
                                : Math.max(1, Math.round(n / 1024)) + " " + T.ko;
const dateTxt = iso => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(T.locale, { day: "numeric", month: "long", year: "numeric" }); };
const ext = n => (n.split(".").pop() || "").slice(0, 4).toUpperCase();

let current = null;
async function download(file, btn) {
  btn.disabled = true; btn.textContent = T.enCours;
  try {
    const r = await fetch(`../c/${current.id}/${encodeURIComponent(file.f)}`, { cache: "no-store" });
    if (!r.ok) throw new Error("net");
    const plain = await openBox(current.key, await r.arrayBuffer());
    const url = URL.createObjectURL(new Blob([plain], { type: file.t || "application/octet-stream" }));
    const a = document.createElement("a");
    a.href = url; a.download = file.n; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    btn.textContent = T.fait; btn.classList.add("done");
  } catch (e) {
    btn.textContent = T.echec;
  }
  btn.disabled = false;
}

function show(m) {
  form.hidden = true;
  const box = $("files"); box.hidden = false;
  $("client").textContent = m.client || "";
  const list = $("list"); list.replaceChildren();
  const today = new Date(); const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const late = m.expire && iso > m.expire;
  $("exp").className = "exp" + (late ? " late" : "");
  $("exp").textContent = m.expire ? (late ? T.expire(dateTxt(m.expire)) : T.jusquau(dateTxt(m.expire))) : "";
  if (late) { $("count").textContent = ""; $("all").hidden = true; return; }
  const files = Array.isArray(m.files) ? m.files : [];
  $("count").textContent = T.fichiers(files.length);
  files.forEach(file => {
    const row = document.createElement("div"); row.className = "f";
    const ic = document.createElement("span"); ic.className = "ic"; ic.textContent = ext(String(file.n));
    const nm = document.createElement("div"); nm.className = "nm"; nm.textContent = String(file.n);
    const sz = document.createElement("span"); sz.textContent = size(Number(file.s) || 0); nm.append(sz);
    const b = document.createElement("button"); b.type = "button"; b.className = "dl"; b.textContent = T.telecharger;
    b.addEventListener("click", () => download(file, b));
    row.append(ic, nm, b); list.append(row);
  });
  const total = files.reduce((a, f) => a + (Number(f.s) || 0), 0);
  const all = $("all"); all.hidden = files.length < 2; all.textContent = T.toutTelecharger(size(total));
  all.onclick = async () => {
    all.disabled = true;
    const btns = list.querySelectorAll(".dl");
    for (let i = 0; i < files.length; i++) { await download(files[i], btns[i]); await new Promise(r => setTimeout(r, 700)); }
    all.disabled = false;
  };
}

$("other").addEventListener("click", () => {
  current = null; $("files").hidden = true; form.hidden = false; input.value = ""; input.focus();
});

form.addEventListener("submit", async e => {
  e.preventDefault();
  const code = clean(input.value);
  if (!code) return fail(T.errVide);
  if (code.length < 12) return fail(T.errCourt);
  const w = waitLeft(); if (w) return fail(T.errAttente(w));
  if (!window.crypto || !crypto.subtle) return fail(T.errNavigateur);
  go.disabled = true; go.textContent = T.ouverture;
  try {
    const k = await derive(code);
    const r = await fetch(`../c/${k.id}/m`, { cache: "no-store" });
    if (r.status === 404) { badTry(); fail(T.errFaux); return; }
    if (!r.ok) { fail(T.errReseau); return; }
    let m;
    try { m = JSON.parse(new TextDecoder().decode(await openBox(k.key, await r.arrayBuffer()))); }
    catch (x) { badTry(); fail(T.errFaux); return; }
    goodTry(); current = k; show(m);
  } catch (x) {
    fail(T.errReseau);
  } finally {
    go.disabled = false; go.textContent = T.ouvrir;
  }
});

/* lien direct envoyé par WhatsApp : .../fichiers/#7KQ2-M9XA-3FHD */
if (location.hash.length > 1) {
  input.value = pretty(clean(decodeURIComponent(location.hash.slice(1))));
  history.replaceState(null, "", location.pathname + location.search);
  if (clean(input.value).length === 12) form.requestSubmit ? form.requestSubmit() : go.click();
}
})();
