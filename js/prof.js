"use strict";
/* Tremplin — espace professeur : plusieurs classes, tableau élèves × capacités, groupes de besoin.
   Tout est calculé et conservé dans ce navigateur ; rien n'est envoyé. Même organisation que Mue et Synapse. */
const CLE = "tremplin.prof.v1", SANS = "";
const $ = (s, r = document) => r.querySelector(s);
const h = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const CAPS = [...new Set(DOMAINES.flatMap(d => d.capacites))].map(capParId);   // sans doublon : des capacités sont partagées entre niveaux
let filtreDom = "";                                  // domaine ("geometrie") ou devoir ("devoir:<id>") affiché ; "" : tout
const devoirFiltre = () => filtreDom.startsWith("devoir:") ? B.devoirs.find(d => "devoir:" + d.id === filtreDom) : null;
const vues = () => { const dv = devoirFiltre(); if (dv) return dv.caps.map(capParId); const d = DOMAINES.find(x => x.id === filtreDom); return CAPS.filter(c => !d || d.capacites.includes(c.id)); };
const selDom = () => `<label for="dom" class="en-ligne">Afficher</label><select id="dom"><option value="">Toutes les capacités</option>${B.devoirs.length ? `<optgroup label="Devoirs">${B.devoirs.map(d => `<option value="devoir:${d.id}" ${filtreDom === "devoir:" + d.id ? "selected" : ""}>${h(d.t)} (pour le ${jour(d.d)})</option>`).join("")}</optgroup>` : ""}<optgroup label="Domaines">${DOMAINES.map(d => `<option value="${d.id}" ${filtreDom === d.id ? "selected" : ""}>${h(d.niveau + " · " + d.titre)}</option>`).join("")}</optgroup></select>`;
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;
const jour = d => String(d).slice(8, 10) + "/" + String(d).slice(5, 7);
const nomClasse = cl => cl === SANS ? "Sans classe" : cl;
const simple = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");

let B = { classes: {}, devoirs: [] };   // classes[nom] = { attendus: [noms], eleves: { clé: { c: code, a: code précédent } } } ; devoirs : [{ id, code, t, d, cl, caps }]
let onglet = "*", tri = { col: "nom", sens: 1 }, edition = false;

/* ---------- Conservation ---------- */
function sauver() { try { localStorage.setItem(CLE, JSON.stringify({ v: 1, classes: B.classes, devoirs: B.devoirs })); } catch (e) { /* stockage indisponible */ } }
function charger() { try { const o = JSON.parse(localStorage.getItem(CLE) || "null"); if (o && o.classes) B.classes = o.classes; if (o && Array.isArray(o.devoirs)) B.devoirs = o.devoirs; } catch (e) { /* rien */ } }
const classe = cl => B.classes[cl] || (B.classes[cl] = { attendus: [], eleves: {} });
const nomsClasses = () => Object.keys(B.classes).sort((a, b) => (a === SANS) - (b === SANS) || a.localeCompare(b, "fr", { numeric: true }));
function menage() { const s = B.classes[SANS]; if (s && !Object.keys(s.eleves).length && !s.attendus.length) delete B.classes[SANS]; if (onglet !== "*" && !B.classes[onglet]) onglet = "*"; }

/* ---------- Réception des codes ---------- */
const sommeNiv = o => CAPS.reduce((a, c) => a + (niveauCode(o, c) || 0), 0);
function integrer(cl, code, bilan) {
  const o = decoderBilan(code); if (!o) return "invalide";
  const cle = (String(o.p || "").trim() || "(sans prénom)").toLowerCase(), K = classe(cl), sans = B.classes[SANS];
  if (cl !== SANS && sans && sans.eleves[cle]) { if (!K.eleves[cle]) K.eleves[cle] = sans.eleves[cle]; delete sans.eleves[cle]; }
  const e = K.eleves[cle]; if (bilan) bilan[cl] = (bilan[cl] || 0) + 1;
  if (!e) { K.eleves[cle] = { c: code }; return "nouveau"; }
  if (e.c === code) return "connu";
  const a = decoderBilan(e.c);
  if (!a || o.d > a.d) { K.eleves[cle] = { c: code, a: a ? e.c : undefined }; return "maj"; }
  if (o.d === a.d) { e.c = code; return "maj"; }
  return "connu";
}
function ajouter(texte, defaut) {
  const codes = texte.match(RE_BILAN) || [], r = { lus: codes.length, invalide: 0, nouveau: 0, maj: 0, connu: 0, par: {} };
  codes.forEach(code => { const o = decoderBilan(code); r[o ? integrer(normClasse(o.c) || defaut, code, r.par) : "invalide"]++; });
  menage(); sauver(); return r;
}
function eleves(cl) {
  if (cl === "*") return nomsClasses().flatMap(eleves);
  return Object.entries(B.classes[cl].eleves).map(([cle, e]) => {
    const o = decoderBilan(e.c); if (!o) return null;
    o.nom = String(o.p || "").trim() || "(sans prénom)"; o.cle = cle; o.cl = cl; o.prec = e.a ? decoderBilan(e.a) : null;
    o.exos = CAPS.reduce((a, c) => a + faitsCode(o, c), 0);
    o.delta = o.prec ? CAPS.filter(c => (niveauCode(o, c) ?? -1) > (niveauCode(o.prec, c) ?? -1)).length : null;
    return o;
  }).filter(Boolean);
}
function manquants(cl) {
  const K = B.classes[cl], noms = Object.values(K.eleves).map(e => { const o = decoderBilan(e.c); return simple(o ? o.p : ""); });
  return K.attendus.filter(a => { const s = simple(a); return s && !noms.some(n => n === s || (n.length > 2 && s.startsWith(n)) || (s.length > 2 && n.startsWith(s))); });
}
const acquis = (liste, c) => liste.filter(o => niveauCode(o, c) >= 3).length;
const acqDevoir = (o, dv) => dv ? dv.caps.filter(id => niveauCode(o, capParId(id)) >= 3).length : 0;
const recuDevoir = (o, dv) => String(o.v || "").split(",").includes(dv.id);
function caseDevoir(o, dv) {
  const k = acqDevoir(o, dv), N = dv.caps.length, recu = recuDevoir(o, dv);
  return `<td class="${k === N ? "plein" : k ? "partiel" : "faible"}">${k}/${N}<span class="sous">${recu ? (o.d > dv.d && k < N ? "code après la date" : "reçu") : "pas reçu"}</span></td>`;
}
const pc = (n, N) => N ? Math.round(100 * n / N) : 0;
const casePc = p => `<td class="${p >= 80 ? "plein" : p >= 40 ? "partiel" : "faible"}">${p} %</td>`;
const caseNiveau = (o, c) => { const b = niveauCode(o, c), st = statutDe(b), k = faitsCode(o, c); return `<td class="niv ${STATUTS[st].classe}" title="${STATUTS[st].nom}${k ? `, ${k}${k >= 35 ? "+" : ""} exercice${k > 1 ? "s" : ""}` : ""}"><span>${STATUTS[st].court}</span></td>`; };

/* ---------- Affichage ---------- */
function ongletsClasses() {
  const noms = nomsClasses(), z = $("#classes");
  if (!noms.length) { z.innerHTML = ""; return; }
  const b = (id, txt, n) => `<button role="tab" data-onglet="${h(id)}" aria-selected="${onglet === id}">${h(txt)} <span class="nb">${n}</span></button>`;
  z.innerHTML = `<span role="tablist" aria-label="Classes">` + (noms.length > 1 ? b("*", "Toutes les classes", eleves("*").length) : "") + noms.map(cl => b(cl, nomClasse(cl), Object.keys(B.classes[cl].eleves).length)).join("") + `</span><button data-onglet="+">+ Classe</button>`;
  const s = $("#defaut"), v = s.value;
  s.innerHTML = `<option value="">Sans classe</option>` + noms.filter(cl => cl !== SANS).map(cl => `<option value="${h(cl)}">${h(cl)}</option>`).join("");
  s.value = noms.includes(v) ? v : "";
}
function dessiner() {
  menage(); const noms = nomsClasses(), z = $("#resultats");
  if (onglet === "*" && noms.length === 1) onglet = noms[0];
  ongletsClasses();
  if (!noms.length) { z.innerHTML = ""; return; }
  if (onglet === "*") vueToutes(z); else vueClasse(z, onglet);
}
const enteteCap = c => `<span class="num-cap">${c.num + 1}</span><span class="sous">${h(c.court)}</span>`;
function vueToutes(z) {
  const noms = nomsClasses(), tous = eleves("*");
  z.innerHTML = `
  <h2>Toutes les classes : ${pluriel(tous.length, "élève")}</h2>
  <div class="actions">${selDom()}<button class="btn secondaire" id="csv">Exporter pour le tableur (CSV)</button></div>
  <div class="defile" tabindex="0" role="region" aria-label="Comparaison des classes">
  <table class="classe">
    <thead><tr><th scope="col">Classe</th><th scope="col">Élèves</th><th scope="col">Sans code</th><th scope="col">Dernier code</th>${vues().map(c => `<th scope="col" title="${h(c.titre)}">${enteteCap(c)}</th>`).join("")}</tr></thead>
    <tbody>${noms.map(cl => { const l = eleves(cl), att = B.classes[cl].attendus.length;
      return `<tr><th scope="row"><button class="btn lien" data-onglet="${h(cl)}">${h(nomClasse(cl))}</button></th><td>${l.length}</td><td>${att ? manquants(cl).length : "—"}</td><td>${l.length ? jour(l.map(o => o.d).sort().pop()) : "—"}</td>${vues().map(c => l.length ? casePc(pc(acquis(l, c), l.length)) : `<td>—</td>`).join("")}</tr>`; }).join("")}</tbody>
  </table></div>
  <p class="muet">Chaque case donne la part des élèves de la classe qui ont acquis ou consolidé la capacité. Cliquez sur une classe pour voir le détail et les groupes de besoin.</p>`;
}
function vueClasse(z, cl) {
  const K = B.classes[cl], liste = eleves(cl), N = liste.length, manq = manquants(cl), autres = nomsClasses().filter(c => c !== cl);
  const val = (o, col) => col === "nom" ? o.nom.toLowerCase() : col === "date" ? o.d : col === "delta" ? (o.delta === null ? -1 : o.delta) : col === "exos" ? o.exos : col === "flash" ? (o.f || 0) : col === "bac" ? (o.e ? +o.e.split("/")[0] / +o.e.split("/")[1] : -1) : col === "acq" ? CAPS.filter(c => niveauCode(o, c) >= 3).length : col === "devoir" ? acqDevoir(o, devoirFiltre()) : (niveauCode(o, CAPS[+col]) ?? -1);
  const lignes = [...liste].sort((a, b) => { const x = val(a, tri.col), y = val(b, tri.col); return (x < y ? -1 : x > y ? 1 : 0) * tri.sens || a.nom.localeCompare(b.nom); });
  const entete = (col, txt, titre = "") => `<th scope="col" ${titre ? `title="${h(titre)}"` : ""} ${tri.col === String(col) ? `aria-sort="${tri.sens > 0 ? "ascending" : "descending"}"` : ""}><button data-tri="${col}">${txt}${tri.col === String(col) ? (tri.sens > 0 ? " ▲" : " ▼") : ""}</button></th>`;
  const outils = o => edition ? `<span class="ligne-outils">${autres.length ? `<select class="mini" data-deplacer="${h(o.cle)}" aria-label="Déplacer ${h(o.nom)}"><option value="">Déplacer vers…</option>${autres.map(c => `<option value="${h(c)}">${h(nomClasse(c))}</option>`).join("")}</select>` : ""}<button class="mini" data-retirer="${h(o.cle)}">Retirer</button></span>` : "";
  z.innerHTML = `
  <h2>${h(nomClasse(cl))} : ${pluriel(N, "élève")}</h2>
  <div class="gestion">
    ${cl !== SANS ? `<button class="btn secondaire" id="lien">Lien à donner aux élèves</button>` : ""}
    <button class="btn secondaire" id="editer" aria-pressed="${edition}">${edition ? "Terminer les modifications" : "Modifier la classe"}</button>
    ${edition && cl !== SANS ? `<label for="nouveau-nom" class="en-ligne">Nom</label><input id="nouveau-nom" class="court" type="text" maxlength="12" value="${h(cl)}"><button class="btn secondaire" id="renommer">Renommer</button>` : ""}
    ${edition ? `<button class="btn lien danger" id="supprimer">Supprimer la classe</button>` : ""}
  </div>
  <p id="lien-txt" class="muet" hidden></p>
  ${cl === SANS ? `<p class="muet">Ces codes ne portent pas de classe : l'élève n'a pas rempli le champ « Classe » de son profil. « Modifier la classe » permet de les déplacer.</p>` : ""}
  ${manq.length ? `<p class="manquants"><strong>Pas encore de code (${manq.length}) :</strong> ${manq.map(h).join(", ")}</p>` : ""}
  <details ${edition && !K.attendus.length ? "open" : ""}><summary>Élèves attendus${K.attendus.length ? ` (${K.attendus.length})` : ""}</summary>
    <label for="attendus">Un élève par ligne, comme il l'écrit dans son profil (prénom et initiale). Sert à repérer ceux qui n'ont pas envoyé de code.</label>
    <textarea id="attendus" class="code-prof" rows="6" spellcheck="false">${h(K.attendus.join("\n"))}</textarea>
    <div class="actions"><button class="btn secondaire" id="ok-attendus">Enregistrer la liste</button></div></details>
  ${N ? `<div class="actions">${selDom()}<button class="btn secondaire" id="csv">Exporter pour le tableur (CSV)</button></div>
  <div class="defile" tabindex="0" role="region" aria-label="Tableau de la classe">
  <table class="classe">
    <thead><tr>${entete("nom", "Élève")}${entete("date", "Code du")}${entete("delta", "Progrès", "Capacités dont le niveau a monté depuis le code précédent")}${entete("acq", "Acquises")}${entete("exos", "Exercices")}${entete("flash", "Autom.", "Meilleur score aux automatismes, sur 10")}${entete("bac", "Bac 1re", "Dernière épreuve blanche d'automatismes")}${devoirFiltre() ? entete("devoir", "Devoir", "Capacités du devoir acquises, et devoir reçu ou non par l'élève") : ""}${vues().map(c => entete(CAPS.indexOf(c), enteteCap(c), c.titre)).join("")}</tr></thead>
    <tbody>${lignes.map(o => `<tr><th scope="row">${h(o.nom)}${outils(o)}</th><td>${jour(o.d)}<span class="sous">série ${+o.s || 0} j</span></td><td class="delta">${o.delta === null ? "—" : "+" + o.delta}<span class="sous">${o.prec ? "depuis le " + jour(o.prec.d) : "premier code"}</span></td><td>${CAPS.filter(c => niveauCode(o, c) >= 3).length}/${CAPS.length}</td><td>${o.exos}</td><td>${o.f ? o.f + "/10" : "—"}</td><td>${o.e ? o.e.split("/").slice(0, 2).join("/") + `<span class="sous">${h((PROFILS[o.e.split("/")[2]] || { court: "" }).court)}</span>` : "—"}</td>${devoirFiltre() ? caseDevoir(o, devoirFiltre()) : ""}${vues().map(c => caseNiveau(o, c)).join("")}</tr>`).join("")}</tbody>
    <tfoot><tr><th scope="row">Acquis dans la classe</th><td></td><td></td><td></td><td></td><td></td><td></td>${devoirFiltre() ? `<td>${liste.filter(o => acqDevoir(o, devoirFiltre()) === devoirFiltre().caps.length).length}/${N} fini</td>` : ""}${vues().map(c => casePc(pc(acquis(liste, c), N))).join("")}</tr></tfoot>
  </table></div>
  <p class="muet">Survolez une case pour voir le nombre d'exercices faits. Cliquez sur un en-tête pour trier : trier par une capacité regroupe les élèves qui en ont besoin.</p>
  ${groupes(liste)}` : `<p class="muet">Aucun code reçu pour cette classe pour le moment.</p>`}`;
}
/* Groupes de besoin : pour chaque capacité, qui doit la travailler. Les capacités les plus problématiques d'abord. */
function groupes(liste) {
  const parCap = vues().map(c => ({
    c,
    tr: liste.filter(o => niveauCode(o, c) === 0), ec: liste.filter(o => { const b = niveauCode(o, c); return b >= 1 && b <= 2; }),
    nv: liste.filter(o => niveauCode(o, c) === undefined)
  })).filter(g => g.tr.length + g.ec.length).sort((a, b) => (b.tr.length * 2 + b.ec.length) - (a.tr.length * 2 + a.ec.length));
  if (!parCap.length) return `<h2>Groupes de besoin</h2><p class="muet">Aucune capacité à retravailler pour le moment.</p>`;
  const noms = l => l.map(o => h(o.nom)).join(", ");
  return `<h2>Groupes de besoin</h2>
    <p class="muet">Pour chaque capacité, les élèves à faire travailler en priorité. Sur le site, la page de la capacité propose une fiche méthode, un exercice guidé et des exercices corrigés ; quand des exercices de bac la travaillent, une feuille à imprimer (avec corrigé) les rassemble.</p>
    <div class="groupes">${parCap.map(g => `<article class="groupe">
      <h3><span class="num-cap">${g.c.num + 1}</span> ${h(g.c.titre)}</h3>
      <button type="button" class="btn lien petit" data-lien-cap="${g.c.id}">Lien et QR code de cette capacité</button>
      <div class="lien-cap" hidden></div>
      ${lienFeuilleBac(g.c, liste)}
      ${g.tr.length ? `<p><span class="puce st-tr">À travailler · ${g.tr.length}</span> ${noms(g.tr)}</p>` : ""}
      ${g.ec.length ? `<p><span class="puce st-ec">En cours · ${g.ec.length}</span> ${noms(g.ec)}</p>` : ""}
      ${g.nv.length ? `<p class="muet">Non évalués : ${noms(g.nv)}</p>` : ""}
    </article>`).join("")}</div>`;
}
/* Exercices de bac qui travaillent chaque capacité (mêmes règles que exercicesBac sur le site), pour la feuille à imprimer. */
let BAC_CAP = null;
function bacDeCap(id) {
  if (!BAC_CAP) {
    BAC_CAP = new Map();
    if (typeof PROBLEMES !== "undefined") PROBLEMES.forEach(p => {
      let qs = []; try { qs = p.gen(Alea(1)).questions.map(q => q.cap); } catch (e) { /* exercice ignoré */ }
      const term = p.profils.some(x => ["tspe", "texp", "tcomp"].includes(x));
      new Set([...p.caps, ...qs]).forEach(c => { const e = BAC_CAP.get(c) || { p: 0, t: 0 }; e[term ? "t" : "p"]++; BAC_CAP.set(c, e); });
    });
  }
  return BAC_CAP.get(id) || { p: 0, t: 0 };
}
/* Classe visée : d'après le nom des classes du groupe (T… = terminale, 1… = première), sinon d'après le numéro de la capacité. */
function lienFeuilleBac(c, liste) {
  const b = bacDeCap(c.id), n = b.p + b.t; if (!n) return "";
  const cls = [...new Set((liste || []).map(o => String(o.cl || "")[0]))];
  const veut = cls.length === 1 && cls[0] === "T" ? "terminale" : cls.length === 1 && cls[0] === "1" ? "premiere" : c.num + 1 >= 62 ? "terminale" : "premiere";
  const cl = veut === "terminale" ? (b.t ? "terminale" : "premiere") : (b.p ? "premiere" : "terminale");
  return `<a class="btn lien petit feuille-bac" href="index.html#/bacpapier/${c.id}/${cl}" target="_blank" rel="noopener">Feuille d'exercices de bac à imprimer (${n})</a>`;
}
/* Lien direct vers la page d'une capacité (à envoyer par l'ENT à un groupe de besoin), avec son QR code. */
const urlCap = id => new URL("index.html#/cap/" + id, location.href).href;
function qrSvg(texte) {
  if (typeof qrcode !== "function") return "";
  const q = qrcode(0, "M"); q.addData(texte); q.make();
  const n = q.getModuleCount(), m = 4, t = n + 2 * m; let d = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + m} ${y + m}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}" shape-rendering="crispEdges" role="img" aria-label="QR code du lien de la capacité"><rect width="${t}" height="${t}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
function partagerCap(bouton) {
  const id = bouton.dataset.lienCap, c = capParId(id), z = bouton.nextElementSibling, url = urlCap(id);
  if (!z.hidden) { z.hidden = true; return; }
  z.hidden = false;
  z.innerHTML = `<span class="qr">${qrSvg(url)}</span><span><strong>Lien copié.</strong> Il ouvre directement « ${h(c.titre)} » : fiche, exercice guidé, exercices.<br><code>${h(url)}</code></span>`;
  if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
}
function csv() {
  const q = s => `"${String(s).replace(/"/g, '""')}"`;
  const lignes = [["Classe", "Élève", "Date du code", "Capacités acquises", "Exercices faits", "Automatismes (meilleur /10)", "Épreuve blanche (dernière)", ...CAPS.map(c => `${c.num + 1}. ${c.titre}`)].map(q).join(";"),
    ...eleves(onglet).sort((a, b) => a.cl.localeCompare(b.cl) || a.nom.localeCompare(b.nom)).map(o => [q(nomClasse(o.cl)), q(o.nom), o.d, CAPS.filter(c => niveauCode(o, c) >= 3).length, o.exos, o.f || 0, q(o.e ? o.e.split("/").slice(0, 2).join("/") : ""), ...CAPS.map(c => q(STATUTS[statutDe(niveauCode(o, c))].nom))].join(";"))];
  telecharger(`tremplin-${onglet === "*" ? "toutes-classes" : (onglet || "sans-classe").toLowerCase()}.csv`, "﻿" + lignes.join("\r\n"), "text/csv");
}
function telecharger(nom, contenu, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([contenu], { type })); a.download = nom; a.click(); }
const dire = t => { $("#etat").textContent = t; };

/* ---------- Actions ---------- */
function recevoir() {
  const texte = $("#codes").value; if (!texte.trim()) return;
  const r = ajouter(texte, $("#defaut").value);
  if (!r.lus) return dire("Aucun code reconnu dans ce texte. Un code Tremplin commence par TRE1.");
  const detail = Object.entries(r.par).map(([cl, n]) => `${nomClasse(cl)} : ${n}`).join(", ");
  dire(`${pluriel(r.lus, "code")} lu${r.lus > 1 ? "s" : ""} (${detail}). ${r.nouveau} ${r.nouveau > 1 ? "nouveaux élèves" : "nouvel élève"}, ${pluriel(r.maj, "mise")} à jour${r.connu ? `, ${r.connu} déjà connu${r.connu > 1 ? "s" : ""} ou plus ancien${r.connu > 1 ? "s" : ""}` : ""}${r.invalide ? `, ${pluriel(r.invalide, "invalide")} (incomplet ou modifié)` : ""}.`);
  $("#codes").value = "";
  const cls = Object.keys(r.par); if (cls.length === 1) onglet = cls[0]; else if (cls.length > 1) onglet = "*";
  dessiner();
}
function exemple() {
  const r = Alea(2026);
  const fabrique = (p, k, cl, force, date) => {
    const caps = {};
    CAPS.forEach((c, i) => {
      if (r.oui(.12)) return;
      const v = force - i * .07 + (r.reel() - .5) * .7;
      const b = v > .85 ? 5 : v > .7 ? 4 : v > .5 ? 3 : v > .38 ? 2 : v > .25 ? 1 : 0;
      caps[c.id] = { b, n: 2 + Math.floor(r.reel() * 14) };
    });
    return `${p} : ` + coderBilan({ pseudo: p, classe: cl, caps, serie: { n: k % 5 }, flash: { meilleur: Math.min(10, Math.round(force * 11 + r.ent(-2, 2))) }, bac: { dernier: { s: Math.max(0, Math.min(8, Math.round(force * 9 + r.ent(-2, 1)))), n: 8, p: "spe" } }, test: "2026-11-20" }, date);
  };
  const A = ["Adèle M.", "Bilal K.", "Chloé D.", "Driss A.", "Emma L.", "Farid B.", "Gabin R.", "Hana S.", "Inès T.", "Jules P.", "Kenza O.", "Léo V."], Bn = ["Maya C.", "Nolan F.", "Oriane G.", "Paul H.", "Qays J.", "Rose N.", "Sacha U.", "Thaïs W.", "Ugo Y.", "Zoé E."];
  const texte = [...A.map((p, k) => fabrique(p, k, "DEMO-A", .3 + (k * 7 % 11) / 18, "2026-11-24")), ...A.slice(0, 8).map((p, k) => fabrique(p, k, "DEMO-A", .45 + (k * 7 % 11) / 15, "2026-12-01")),
    ...Bn.map((p, k) => fabrique(p, k + 3, "DEMO-B", .2 + (k * 5 % 9) / 16, "2026-11-30"))].join("\n");
  ajouter(texte, SANS);
  classe("DEMO-A").attendus = [...A, "Mathis Z.", "Nour I."]; classe("DEMO-B").attendus = Bn;
  sauver(); onglet = "*"; dire("Deux classes fictives ajoutées : DEMO-A et DEMO-B. « Modifier la classe » permet de les supprimer."); dessiner();
}
function restaurer(fichier) {
  const l = new FileReader();
  l.onload = () => {
    try {
      const o = JSON.parse(l.result); if (!o || o.site !== "tremplin" || !o.classes) throw 0;
      Object.entries(o.classes).forEach(([cl, K]) => {
        const c = classe(cl); c.attendus = [...new Set([...c.attendus, ...(K.attendus || [])])];
        Object.values(K.eleves || {}).forEach(e => [e.a, e.c].forEach(code => { if (code) integrer(cl, code); }));
      });
      (o.devoirs || []).forEach(d => { if (d && d.id && !B.devoirs.some(x => x.id === d.id)) B.devoirs.push(d); });
      menage(); sauver(); onglet = "*"; dire(`Sauvegarde fusionnée : ${pluriel(Object.keys(o.classes).length, "classe")}. Pour chaque élève, le code le plus récent est gardé.`); dessiner();
    } catch (e) { dire("Ce fichier n'est pas une sauvegarde de l'espace professeur de Tremplin."); }
  };
  l.readAsText(fichier);
}
function confirmer(b, texte, action) {
  if (b.dataset.sur) return action();
  b.dataset.sur = "1"; const avant = b.textContent; b.textContent = texte;
  setTimeout(() => { if (b.isConnected) { delete b.dataset.sur; b.textContent = avant; } }, 4000);
}

document.addEventListener("DOMContentLoaded", () => {
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
  charger();
  $("#ajouter").onclick = recevoir;
  $("#codes").addEventListener("paste", () => setTimeout(recevoir, 0));
  $("#exemple").onclick = exemple;
  $("#exp").onclick = () => telecharger(`tremplin-espace-professeur-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ site: "tremplin", v: 1, date: new Date().toISOString(), classes: B.classes, devoirs: B.devoirs }), "application/json");
  $("#imp").onchange = ev => { if (ev.target.files[0]) restaurer(ev.target.files[0]); ev.target.value = ""; };
  $("#vider").onclick = ev => confirmer(ev.target, "Confirmer : effacer toutes les classes", () => { B.classes = {}; B.devoirs = []; filtreDom = ""; onglet = "*"; sauver(); dire("Toutes les classes ont été effacées de ce navigateur."); dessiner(); });
  document.addEventListener("click", ev => {
    const t = ev.target, o = t.closest("[data-onglet]"), b = t.closest("[data-tri]");
    if (o) {
      if (o.dataset.onglet === "+") { const z = $("#nouvelle"); z.hidden = !z.hidden; if (!z.hidden) $("#nom-classe").focus(); return; }
      onglet = o.dataset.onglet; edition = false; tri = { col: "nom", sens: 1 }; dessiner(); const s = $(`#classes [aria-selected="true"]`); if (s) s.focus();
    } else if (b) { const c = b.dataset.tri; tri = { col: c, sens: tri.col === c ? -tri.sens : c === "nom" ? 1 : -1 }; dessiner(); $(`[data-tri="${c}"]`).focus(); }
    else if (t.id === "csv") csv();
    else if (t.id === "creer") { const n = normClasse($("#nom-classe").value); if (!n) return $("#nom-classe").focus(); classe(n); sauver(); onglet = n; edition = true; $("#nom-classe").value = ""; $("#nouvelle").hidden = true; dire(`Classe ${n} créée.`); dessiner(); }
    else if (t.id === "editer") { edition = !edition; dessiner(); $("#editer").focus(); }
    else if (t.id === "lien") {
      const url = new URL("index.html?classe=" + encodeURIComponent(onglet), location.href).href, p = $("#lien-txt");
      p.hidden = false; p.innerHTML = `Lien copié. Un élève qui ouvre ce lien voit sa classe (${h(onglet)}) préremplie dans son profil :<br><code>${h(url)}</code>`;
      if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
    }
    else if (t.id === "ok-attendus") { B.classes[onglet].attendus = [...new Set($("#attendus").value.split("\n").map(s => s.trim()).filter(Boolean))]; sauver(); dire(`Liste enregistrée : ${pluriel(B.classes[onglet].attendus.length, "élève")} attendu${B.classes[onglet].attendus.length > 1 ? "s" : ""}.`); dessiner(); }
    else if (t.id === "renommer") {
      const n = normClasse($("#nouveau-nom").value); if (!n || n === onglet) return;
      if (B.classes[n]) return dire(`La classe ${n} existe déjà : déplacez plutôt les élèves un par un.`);
      B.classes[n] = B.classes[onglet]; delete B.classes[onglet]; onglet = n; sauver(); dire(`Classe renommée en ${n}. Les élèves doivent écrire ce nom dans leur profil.`); dessiner();
    }
    else if (t.id === "supprimer") confirmer(t, "Confirmer la suppression", () => { const n = nomClasse(onglet); delete B.classes[onglet]; onglet = "*"; edition = false; sauver(); dire(`Classe ${n} supprimée.`); dessiner(); });
    else if (t.dataset.lienCap) partagerCap(t);
    else if (t.dataset.retirer) { delete B.classes[onglet].eleves[t.dataset.retirer]; sauver(); dessiner(); }
  });
  document.addEventListener("change", ev => {
    const t = ev.target;
    if (t.id === "dom") { filtreDom = t.value; dessiner(); $("#dom").focus(); return; }
    if (t.dataset.deplacer && t.selectedIndex > 0) {
      const cle = t.dataset.deplacer, e = B.classes[onglet].eleves[cle], cible = classe(t.value);
      delete B.classes[onglet].eleves[cle]; [e.a, e.c].forEach(code => { if (code) integrer(t.value, code); });
      if (!cible.eleves[cle]) cible.eleves[cle] = e;
      sauver(); dire(`Élève déplacé vers ${nomClasse(t.value)}.`); dessiner();
    }
  });
  $("#nom-classe").addEventListener("keydown", ev => { if (ev.key === "Enter") $("#creer").click(); });
  dessiner();
});
