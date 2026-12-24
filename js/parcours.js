"use strict";
/* Compléments du site élève, chargés après presentation.js :
   - en tête de chaque capacité : objectif, durée indicative, prérequis à revoir d'abord ;
   - devoirs donnés par le professeur (lien ?devoir=…) : page #/devoir, rappel sur l'accueil ;
   - bilan imprimable de l'élève : page #/bilan. */

/* ---------- 1. Repères d'une capacité ---------- */
const DUREE_CAP = {};
function dureeCap(c) {                    // minutes, d'après la longueur de l'exercice guidé et le niveau
  if (DUREE_CAP[c.id]) return DUREE_CAP[c.id];
  let etapes = 2; try { etapes = c.guide(Alea(1)).etapes.length; } catch (e) { /* valeur par défaut */ }
  const niv = domaineDe(c.id).niveau, bonus = /Terminale|expertes|complémentaires/.test(niv) ? 5 : niv === "Seconde" ? 0 : 3;
  return (DUREE_CAP[c.id] = Math.max(15, Math.round((12 + 3 * etapes + bonus) / 5) * 5));
}
const devoirsActifs = () => (S.devoirs || []).filter(d => d.d >= plusJours(-7) || d.caps.some(id => !(niveau(id) >= 3)));
const devoirDe = id => devoirsActifs().find(d => d.caps.includes(id));

/* Diaporamas liés à une capacité (dossier diaporamas/, ouverts dans un nouvel onglet). */
const DIAPO_CX = { url: "diaporamas/complexes/", titre: "Des nombres impossibles aux nombres complexes", sous: "l'histoire, de Cardan à Hamilton" };
const DIAPOS_CAP = { "complexes-algebrique": DIAPO_CX, "complexes-module": DIAPO_CX, "complexes-equations": DIAPO_CX };
function reperesCap(c) {
  const pre = (c.prerequis || []).filter(id => capParId(id));
  const faibles = pre.filter(id => { const b = niveau(id); return b !== undefined && b < 3; });
  const dv = devoirDe(c.id), bac = typeof exercicesBac === "function" ? exercicesBac(c.id) : [];
  const lien = id => `<a href="#/cap/${id}">${capParId(id).court}</a> <span class="puce mini ${STATUTS[statut(id)].classe}">${STATUTS[statut(id)].nom}</span>`;
  return `<dl class="cap-reperes">
      <div><dt>Objectif</dt><dd>${OBJECTIFS[c.id] ? OBJECTIFS[c.id].charAt(0).toUpperCase() + OBJECTIFS[c.id].slice(1) + "." : c.titre}</dd></div>
      <div><dt>Durée indicative</dt><dd>${dureeCap(c)} min environ, fiche et exercice guidé compris</dd></div>
      ${pre.length ? `<div><dt>Prérequis</dt><dd>${pre.map(lien).join(" · ")}</dd></div>` : ""}
      ${bac.length ? `<div class="rep-bac"><dt>${nomExosBac(c.id)}</dt><dd>${bac.slice(0, 4).map(lienBac).join(" · ")}${bac.length > 4 ? `<details class="bac-plus"><summary>et ${bac.length - 4} autre${bac.length > 5 ? "s" : ""}</summary>${bac.slice(4).map(lienBac).join(" · ")}</details>` : ""}<a class="bac-papier" href="#/bacpapier/${c.id}">🖨 Version papier, avec corrigé</a></dd></div>` : ""}
      ${DIAPOS_CAP[c.id] ? `<div class="rep-diapo"><dt>Diaporama</dt><dd><a href="${DIAPOS_CAP[c.id].url}" target="_blank" rel="noopener">${DIAPOS_CAP[c.id].titre}</a> : ${DIAPOS_CAP[c.id].sous}</dd></div>` : ""}
      ${dv ? `<div class="rep-devoir"><dt>Devoir</dt><dd><a href="#/devoir/${dv.id}">${esc(dv.t)}</a>, pour le ${dateFr(dv.d)}</dd></div>` : ""}
    </dl>
    ${faibles.length && !(niveau(c.id) >= 3) ? `<p class="conseil-pre"><strong>Conseil :</strong> revois d'abord ${faibles.map(id => `<a href="#/cap/${id}">${capParId(id).titre.toLowerCase()}</a>`).join(" et ")} : cette capacité s'appuie dessus.</p>` : ""}`;
}
{
  const capAvant = V.cap;
  V.cap = (z, id, onglet) => {
    capAvant(z, id, onglet);
    const c = capParId(id), prog = c && z.querySelector(".tete-cap .programme");
    if (!prog) return;
    const tete = z.querySelector(".tete-cap"), actif = z.querySelector('.onglets [aria-current="page"]'), dv = devoirDe(c.id);
    if (!actif || /\/comprendre$/.test(actif.getAttribute("href"))) { prog.insertAdjacentHTML("afterend", reperesCap(c)); return; }
    /* Pendant un exercice, la question passe avant les repères : programme, objectif et prérequis sont repliés. */
    tete.classList.add("tete-active");
    const plus = document.createElement("details"); plus.className = "cap-plus";
    plus.innerHTML = `<summary>Programme, prérequis${typeof exercicesBac === "function" && exercicesBac(c.id).length ? ", exercices de bac" : ""}</summary>`;
    prog.before(plus); plus.append(prog); prog.insertAdjacentHTML("afterend", reperesCap(c));
    const conseil = plus.querySelector(".conseil-pre"); if (conseil) plus.after(conseil);
    if (dv) plus.insertAdjacentHTML("afterend", `<p class="cap-devoir">Devoir : <a href="#/devoir/${dv.id}">${esc(dv.t)}</a>, pour le ${dateFr(dv.d)}</p>`);
  };
}

/* ---------- 2. Devoirs ---------- */
function recevoirDevoir(code) {
  const d = decoderDevoir(code); if (!d) return null;
  S.devoirs = S.devoirs || [];
  if (!S.devoirs.some(x => x.id === d.id)) S.devoirs.push(Object.assign(d, { recu: aujourdhui() }));
  if (d.cl && !S.classe) S.classe = d.cl;
  sauver(); return d;
}
(() => {                                   // lien du professeur : on range le devoir, puis on ouvre sa page
  const p = new URLSearchParams(location.search), code = p.get("devoir");
  if (!code) return;
  const d = recevoirDevoir(code);
  p.delete("devoir");
  const reste = p.toString();
  history.replaceState(null, "", location.pathname + (reste ? "?" + reste : "") + (d ? "#/devoir/" + d.id : "#/devoir/inconnu"));
})();

const acquisDevoir = d => d.caps.filter(id => niveau(id) >= 3).length;
function echeance(d) {
  const j = Math.round((new Date(d.d + "T12:00") - new Date(aujourdhui() + "T12:00")) / 864e5);
  return j > 1 ? `dans ${j} jours` : j === 1 ? "demain" : j === 0 ? "aujourd'hui" : j === -1 ? "depuis hier" : `depuis ${-j} jours`;
}
function carteDevoir(d) {
  const k = acquisDevoir(d), N = d.caps.length, fini = k === N, retard = !fini && d.d < aujourdhui();
  return `<a class="carte-devoir ${fini ? "fini" : retard ? "retard" : ""}" href="#/devoir/${d.id}">
    <span class="cd-tete"><span class="cd-etiq">Devoir</span><span class="cd-date">${fini ? "Terminé" : `Pour le ${dateFr(d.d)}, ${retard ? "en retard " : ""}${echeance(d)}`}</span></span>
    <strong>${esc(d.t)}</strong>
    <span class="cd-prog"><span class="barre-dom">${d.caps.map(id => `<i class="${STATUTS[statut(id)].classe}"></i>`).join("")}</span><span>${k}/${N} acquise${k > 1 ? "s" : ""}</span></span></a>`;
}
V.devoir = (z, id) => {
  const ds = S.devoirs || [], d = ds.find(x => x.id === id);
  if (!d) {
    z.innerHTML = `<div class="etroit"><h1>Mes devoirs</h1>
      ${id === "inconnu" ? `<p class="avertissement">Ce lien de devoir est incomplet ou a été modifié. Demande à ton professeur de te le renvoyer.</p>` : ""}
      ${ds.length ? `<div class="liste-devoirs">${ds.map(carteDevoir).join("")}</div>` : `<p class="intro">Tu n'as pas de devoir pour le moment. Quand ton professeur t'en donne un, ouvre son lien ou scanne son QR code : il s'affiche ici.</p>`}
      <div class="actions"><a class="btn secondaire" href="#/carte">Ma carte</a></div></div>`;
    return;
  }
  const k = acquisDevoir(d), N = d.caps.length, suite = d.caps.find(id => !(niveau(id) >= 3));
  z.innerHTML = `<div class="etroit page-devoir">
    <p class="sur-titre">Devoir de ton professeur${d.cl ? ` · ${esc(d.cl)}` : ""}</p>
    <h1>${esc(d.t)}</h1>
    <p class="intro">À faire pour le <strong>${dateFr(d.d)}</strong> (${k === N ? "terminé" : echeance(d)}). Une capacité compte quand elle est <strong>acquise</strong> : trois réussites du premier coup, sans indice, ou le test réussi.</p>
    <div class="prog-devoir"><span class="barre-dom">${d.caps.map(id => `<i class="${STATUTS[statut(id)].classe}"></i>`).join("")}</span><strong>${k}/${N}</strong></div>
    <ol class="caps-devoir">${d.caps.map(id => { const c = capParId(id); return `<li><a href="#/cap/${id}"><span class="cdv-titre">${c.titre}</span><span class="cdv-dom">${NOM_NIVEAU[domaineDe(id).niveau] || domaineDe(id).niveau} · ${domaineDe(id).titre}</span></a>${puce(id)}</li>`; }).join("")}</ol>
    <div class="actions">${suite ? `<a class="btn grand" href="#/cap/${suite}">${k ? "Continuer" : "Commencer"} : ${capParId(suite).court}</a>` : `<a class="btn grand" href="#/profil">Envoyer mon code au professeur</a>`}</div>
    ${suite ? `<p class="muet">Quand tu as fini, envoie ton code à ton professeur depuis ton <a href="#/profil">profil</a> : il verra ton avancée sur ce devoir.</p>` : `<p class="cap-ok">Bravo, tout est acquis ! Envoie ton code depuis ton profil pour que ton professeur le voie.</p>`}
    <details class="danger-zone"><summary>Retirer ce devoir de ma liste</summary><p>Ta progression sur les capacités est gardée.</p><button class="btn lien danger" id="retirer-devoir">Retirer le devoir</button></details>
  </div>`;
  $("#retirer-devoir", z).onclick = ev => {
    const b = ev.target; if (!b.dataset.sur) { b.dataset.sur = "1"; b.textContent = "Confirmer : retirer"; return; }
    S.devoirs = ds.filter(x => x.id !== d.id); sauver(); location.hash = "#/devoir";
  };
};
{
  const accueilAvant = V.accueil;
  V.accueil = z => {
    accueilAvant(z);
    const ds = devoirsActifs(); if (!ds.length) return;
    const ici = z.querySelector(".bandeau-etape") || z.querySelector(".hero");
    ici.insertAdjacentHTML("afterend", `<section class="devoirs-accueil"><h2>${ds.length > 1 ? "Mes devoirs" : "Mon devoir"}</h2><div class="liste-devoirs">${ds.map(carteDevoir).join("")}</div></section>`);
  };
  const etapeAvant = prochaineEtape;
  prochaineEtape = sansRevisions => {          // un devoir en cours passe avant le reste
    const d = devoirsActifs().filter(x => x.caps.some(id => !(niveau(id) >= 3))).sort((a, b) => a.d.localeCompare(b.d))[0];
    if (d) return { texte: `Ton devoir <strong>${esc(d.t)}</strong> est pour le ${dateFr(d.d)} : ${pluriel(acquisDevoir(d), "capacité")} acquise${acquisDevoir(d) > 1 ? "s" : ""} sur ${d.caps.length}.`, lien: "#/devoir/" + d.id, bouton: "Mon devoir" };
    return etapeAvant(sansRevisions);
  };
}

/* ---------- 3. Bilan imprimable ---------- */
V.bilan = z => {
  const ids = TOUTES(), vus = ids.filter(id => niveau(id) !== undefined);
  const nb = st => vus.filter(id => statut(id) === st).length;
  const niveaux = NIVEAUX_SCOL().filter(nv => nv === niveauCourant() || domainesDu(nv).some(evalue));
  const ligne = id => { const c = capParId(id), s = S.caps[id] || {}, st = statut(id);
    return `<tr><th scope="row">${c.titre}</th><td><span class="puce ${STATUTS[st].classe}">${STATUTS[st].nom}</span></td><td>${s.n || 0}</td><td>${s.b >= 3 && s.next ? dateFr(s.next) : "—"}</td></tr>`; };
  const forts = vus.filter(id => niveau(id) >= 3), faibles = vus.filter(id => niveau(id) < 3).sort((a, b) => niveau(a) - niveau(b));
  z.innerHTML = `<div class="bilan-eleve">
    <div class="actions pas-imprime"><button class="btn" id="imprimer-bilan">Imprimer ou enregistrer en PDF</button><a class="btn secondaire" href="#/profil">Retour au profil</a></div>
    <header class="tete-bilan">
      <div><p class="sur-titre">Tremplin · bilan du ${dateFr(aujourdhui())} ${aujourdhui().slice(0, 4)}</p><h1>Bilan de ${esc(S.pseudo || "l'élève")}</h1>
      <p>${S.classe ? `Classe ${esc(S.classe)} · ` : ""}parcours ${niveaux.map(nv => NOM_NIVEAU[nv] || nv).join(", ")}</p></div>
      ${!S.pseudo ? `<p class="avertissement pas-imprime">Indique ton prénom dans ton <a href="#/profil">profil</a> : il apparaîtra sur le bilan.</p>` : ""}
    </header>
    <section class="chiffres-bilan">
      <p><strong>${S.total}</strong>exercices faits</p>
      <p><strong>${nb("ac") + nb("co")}</strong>capacités acquises</p>
      <p><strong>${nb("co")}</strong>consolidées</p>
      <p><strong>${nb("ec") + nb("tr")}</strong>à retravailler</p>
      <p><strong>${S.flash.meilleur}/10</strong>meilleure série flash</p>
      ${S.bac && S.bac.dernier ? `<p><strong>${S.bac.dernier.s}/${S.bac.dernier.n}</strong>dernière épreuve d'automatismes</p>` : ""}
    </section>
    <div class="deux-col">
      <section><h2>Points forts</h2>${forts.length ? `<ul>${forts.map(id => `<li>${capParId(id).titre}</li>`).join("")}</ul>` : `<p class="muet">Pas encore de capacité acquise.</p>`}</section>
      <section><h2>À retravailler en priorité</h2>${faibles.length ? `<ul>${faibles.slice(0, 10).map(id => `<li>${capParId(id).titre} <span class="puce mini ${STATUTS[statut(id)].classe}">${STATUTS[statut(id)].nom}</span></li>`).join("")}</ul>` : `<p class="muet">Rien pour le moment.</p>`}</section>
    </div>
    ${(S.devoirs || []).length ? `<section><h2>Devoirs</h2><ul>${S.devoirs.map(d => `<li><strong>${esc(d.t)}</strong>, pour le ${dateFr(d.d)} : ${acquisDevoir(d)}/${d.caps.length} acquises</li>`).join("")}</ul></section>` : ""}
    ${niveaux.map(nv => `<section class="bilan-niveau"><h2>${NOM_NIVEAU[nv] || nv}</h2>${domainesDu(nv).map(d => `
      <table class="table-bilan"><caption>${d.titre}</caption><thead><tr><th scope="col">Capacité</th><th scope="col">Niveau</th><th scope="col">Exercices</th><th scope="col">Révision</th></tr></thead>
      <tbody>${d.capacites.map(ligne).join("")}</tbody></table>`).join("")}</section>`).join("")}
    <p class="muet">Acquise : trois réussites du premier coup de suite, ou test réussi. Consolidée : réussites confirmées lors des révisions espacées (après 2, 7 puis 21 jours).</p>
  </div>`;
  $("#imprimer-bilan", z).onclick = () => window.print();
};
{
  const profilAvant = V.profil;
  V.profil = z => {
    profilAvant(z);
    const h = [...z.querySelectorAll("h2")].find(x => x.textContent.startsWith("Sauvegarde"));
    if (h) h.insertAdjacentHTML("beforebegin", `<h2>Mon bilan</h2><p class="prose">Une page récapitulative de ta progression, à imprimer ou à enregistrer en PDF : pour un conseil de classe, un rendez-vous avec tes parents ou ton professeur principal.</p>
      <div class="actions"><a class="btn secondaire" href="#/bilan">Voir et imprimer mon bilan</a>${(S.devoirs || []).length ? `<a class="btn secondaire" href="#/devoir">Mes devoirs</a>` : ""}</div>`);
  };
}

/* ---------- Menu « Bac » : la page d'examen qui correspond au parcours choisi ---------- */
const majLienBac = () => {
  const a = document.querySelector('[data-nav="bac"]'); if (!a) return;
  a.setAttribute("href", /Terminale|expertes|complémentaires/.test(niveauCourant()) ? "#/terminale" : "#/bac");
};
window.addEventListener("hashchange", majLienBac);
document.addEventListener("DOMContentLoaded", majLienBac);
document.addEventListener("click", () => setTimeout(majLienBac, 0));
