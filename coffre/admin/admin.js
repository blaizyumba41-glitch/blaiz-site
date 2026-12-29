/* Page admin de l'espace client : Blaise crée un dossier, envoie les fichiers, copie le message WhatsApp. */
(() => {
"use strict";
const $ = id => document.getElementById(id);
const SITE = "https://blaiz.optimark.site/fichiers/";
const api = (chemin, opt = {}) => fetch("/api/admin/" + chemin, { credentials: "same-origin", ...opt });
const postJson = (chemin, obj) => api(chemin, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(obj) });
const secouer = el => { el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); };
const mo = n => (n / 1048576).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " Mo";
const dateFr = iso => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); };
const attente = s => `Trop d'essais. Réessaie dans ${Math.ceil(s / 60)} min.`;

async function etat() {
  const r = await api("etat"); const e = await r.json();
  $("fInstall").hidden = e.installe; $("fLogin").hidden = !e.installe || e.connecte;
  $("tableau").hidden = !e.connecte; $("sortir").hidden = !e.connecte;
  if (e.connecte) liste();
}

$("fInstall").addEventListener("submit", async ev => {
  ev.preventDefault();
  const err = $("eInstall"); err.textContent = "";
  if ($("iMdp").value.length < 10) { err.textContent = "Le mot de passe doit avoir 10 caractères au moins."; return secouer($("fInstall")); }
  if ($("iMdp").value !== $("iMdp2").value) { err.textContent = "Les deux mots de passe ne sont pas les mêmes."; return secouer($("fInstall")); }
  const r = await postJson("installation", { code: $("iCode").value, motdepasse: $("iMdp").value });
  const d = await r.json().catch(() => ({}));
  if (r.ok) { $("iMdp").value = $("iMdp2").value = ""; return etat(); }
  err.textContent = r.status === 429 ? attente(d.secondes) : r.status === 410 ? "Le code d'installation n'est plus valable. Demande à Othniel de relancer le coffre." : "Code d'installation incorrect.";
  secouer($("fInstall"));
});

$("fLogin").addEventListener("submit", async ev => {
  ev.preventDefault();
  const r = await postJson("connexion", { motdepasse: $("lMdp").value });
  const d = await r.json().catch(() => ({}));
  $("lMdp").value = "";
  if (r.ok) return etat();
  $("eLogin").textContent = r.status === 429 ? attente(d.secondes) : "Mot de passe incorrect.";
  secouer($("fLogin"));
});

$("sortir").addEventListener("click", async () => { await postJson("deconnexion", {}); etat(); });

/* ----- choix des fichiers, avec aperçu immédiat ----- */
$("nFichiers").addEventListener("change", () => {
  const box = $("choix"); box.replaceChildren();
  [...$("nFichiers").files].forEach((f, k) => {
    const row = document.createElement("div"); row.className = "f";
    const nom = document.createElement("span"); nom.textContent = `${f.name} · ${mo(f.size)}`;
    const bar = document.createElement("div"); bar.className = "bar"; bar.id = "b" + k; bar.append(document.createElement("i"));
    row.append(nom, bar); box.append(row);
  });
  $("eNouveau").textContent = "";
});
$("nClient").addEventListener("input", () => { $("eClient").textContent = ""; });

function envoyer(id, f, k) {
  return new Promise(res => {
    const x = new XMLHttpRequest();
    x.open("PUT", `/api/admin/dossiers/${id}/fichiers?nom=${encodeURIComponent(f.name)}`);
    x.upload.onprogress = e => { if (e.lengthComputable) $("b" + k).firstChild.style.width = Math.round(e.loaded / e.total * 100) + "%"; };
    x.onload = () => { $("b" + k).classList.add(x.status === 200 ? "ok" : "ko"); $("b" + k).firstChild.style.width = "100%"; res(x.status); };
    x.onerror = () => { $("b" + k).classList.add("ko"); res(0); };
    x.send(f);
  });
}

let dernier = null;
$("fNouveau").addEventListener("submit", async ev => {
  ev.preventDefault();
  const client = $("nClient").value.trim(), fichiers = [...$("nFichiers").files];
  if (!client) { $("eClient").textContent = "Écris le nom du client."; return secouer($("fNouveau")); }
  if (!fichiers.length) { $("eNouveau").textContent = "Choisis au moins un fichier."; return secouer($("fNouveau")); }
  const gros = fichiers.find(f => f.size > 150 * 1048576);
  if (gros) { $("eNouveau").textContent = `${gros.name} dépasse 150 Mo.`; return secouer($("fNouveau")); }
  const b = $("bNouveau"); b.disabled = true; b.textContent = "Envoi en cours…";
  try {
    const r = await postJson("dossiers", { client, jours: Number($("nJours").value) });
    if (!r.ok) throw new Error("Le dossier n'a pas pu être créé.");
    const d = await r.json();
    const refus = [];
    for (let k = 0; k < fichiers.length; k++) {
      const s = await envoyer(d.id, fichiers[k], k);
      if (s === 415) refus.push(`${fichiers[k].name} (type de fichier refusé)`);
      else if (s !== 200) refus.push(`${fichiers[k].name} (envoi échoué)`);
    }
    if (refus.length === fichiers.length) throw new Error("Aucun fichier n'a été accepté : " + refus.join(", "));
    const t = await api(`dossiers/${d.id}/terminer`, { method: "POST" });
    if (!t.ok) throw new Error("Le dossier n'a pas pu être finalisé.");
    const jours = Number($("nJours").value), fin = new Date(); fin.setDate(fin.getDate() + jours);
    dernier = { client, code: d.code, fin: fin.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) };
    $("fTitre").textContent = `Dossier de ${client} prêt`;
    $("fCode").textContent = d.code;
    $("fLien").textContent = SITE + "#" + d.code + (refus.length ? ` · Non envoyés : ${refus.join(", ")}` : "");
    $("fNouveau").hidden = true; $("fini").hidden = false;
    $("fNouveau").reset(); $("choix").replaceChildren();
    liste();
  } catch (e) {
    $("eNouveau").textContent = e.message || "Erreur."; secouer($("fNouveau"));
  } finally { b.disabled = false; b.textContent = "Créer le dossier"; }
});

$("bCopier").addEventListener("click", async () => {
  if (!dernier) return;
  const msg = `Bonjour ${dernier.client}, vos fichiers sont prêts. Ouvrez ce lien pour les télécharger : ${SITE}#${dernier.code}\nVotre code : ${dernier.code}\nDisponible jusqu'au ${dernier.fin}.`;
  try { await navigator.clipboard.writeText(msg); $("bCopier").textContent = "✓ Message copié"; }
  catch (e) { $("bCopier").textContent = "Copie impossible : sélectionne le code ci-dessus"; }
});
$("bAutre").addEventListener("click", () => { dernier = null; $("fini").hidden = true; $("fNouveau").hidden = false; $("bCopier").textContent = "Copier le message WhatsApp"; });

async function liste() {
  const r = await api("dossiers"); if (!r.ok) return etat();
  const { dossiers } = await r.json(); const box = $("liste"); box.replaceChildren();
  if (!dossiers.length) { const p = document.createElement("p"); p.className = "mut"; p.textContent = "Aucun dossier pour l'instant."; return box.append(p); }
  dossiers.forEach(d => {
    const row = document.createElement("div"); row.className = "d";
    const t = document.createElement("div"); t.textContent = d.client;
    const s = document.createElement("span");
    s.textContent = d.etat === "pret" ? `${d.nb} fichier${d.nb > 1 ? "s" : ""} · ${mo(d.taille)} · jusqu'au ${dateFr(d.expire)}` : "Envoi pas terminé";
    t.append(s);
    const x = document.createElement("button"); x.type = "button"; x.className = "suppr"; x.textContent = "Retirer";
    x.addEventListener("click", async () => {
      if (x.dataset.sur !== "1") { x.dataset.sur = "1"; x.textContent = "Confirmer"; return; }
      await api("dossiers/" + d.id, { method: "DELETE" }); liste();
    });
    row.append(t, x); box.append(row);
  });
}

etat();
})();
