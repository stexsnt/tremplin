"use strict";
/* Mise en scène de Tremplin : le plongeoir de l'accueil, les couloirs du bassin, la plongée décomposée d'un domaine.
   Ce fichier est chargé après les autres : il remplace l'accueil et la carte, et habille la page d'une capacité. */
(() => {
const doux = () => !matchMedia("(prefers-reduced-motion: reduce)").matches;
const classeCourante = () => CLASSE_NIVEAU[niveauCourant()] || "Seconde";
const niveauxDe = cl => NIVEAUX_SCOL().filter(nv => CLASSE_NIVEAU[nv] === cl);

/* ---------- 1. Le plongeoir ---------- */
/* Repère de la scène : bord de la tour en x = 0, surface de l'eau en y = 0. */
const SC = { L: 650, H: 640, x0: 160, y0: 566, ux: 86, uy: 41 };
const scX = x => SC.x0 + SC.ux * x, scY = y => SC.y0 - SC.uy * y;
const courbe = s => { let d = ""; for (let i = 0; i <= 60; i++) { const x = s.racine * i / 60; d += `${i ? "L" : "M"}${scX(x).toFixed(1)} ${scY(Plongeon.hauteur(s, x)).toFixed(1)}`; } return d; };
const placer = (s, t, k = 1.02) => { const x = s.racine * t; return `translate(${(scX(x)).toFixed(1)} ${(scY(Plongeon.hauteur(s, x)) - 52 * (1 - t)).toFixed(1)}) scale(${k})`; };
const POSES = { Seconde: 7, Première: 9, Terminale: 13 };
function svgPlongeoir() {
  const cl = classeCourante(), s = Plongeon.SAUTS[cl], ids = [...new Set(domainesDu(niveauCourant()).flatMap(d => d.capacites))], acq = ids.filter(id => niveau(id) >= 3).length;
  const NB_POSES = POSES[cl], pleines = Math.round(NB_POSES * acq / ids.length + (acq ? .35 : 0));
  const grille = [...Array(7)].map((_, i) => `<path d="M${scX(i)} ${scY(0)}V${scY(13)}"/>`).join("") + [...Array(13)].map((_, i) => `<path d="M${scX(0)} ${scY(i + 1)}H${scX(6)}"/>`).join("");
  const dalle = h => `<path class="to-ombre" d="M${SC.x0 - 150} ${scY(h) + 14}h132v9l-132 16z"/><path class="to-dessous" d="M${SC.x0 - 160} ${scY(h) + 9}H${SC.x0}v5H${SC.x0 - 160}z"/><path class="to-dalle" d="M${SC.x0 - 160} ${scY(h)}H${SC.x0}v10H${SC.x0 - 160}z"/>`;
  const garde = h => `<path class="to-garde" d="M${SC.x0 - 157} ${scY(h)}v-32h112v32M${SC.x0 - 157} ${scY(h) - 16}h112M${SC.x0 - 101} ${scY(h)}v-32"/>`;
  return `<svg class="sc" viewBox="0 0 ${SC.L} ${SC.H}" aria-hidden="true" focusable="false">
    <g class="sc-grille">${grille}</g>
    <g class="sc-axes"><path d="M${SC.x0} ${scY(0)}V${scY(13.2)}M${SC.x0} ${scY(0)}H${scX(6.15)}"/><path class="plein-axe" d="M${SC.x0} ${scY(13.5)}l-4.5 11h9zM${scX(6.27)} ${scY(0)}l-11 -4.5v9z"/>
      ${[1, 2, 3, 4, 5].map(i => `<text x="${scX(i)}" y="${scY(0) + 22}" text-anchor="middle">${i}</text>`).join("")}</g>
    <defs><linearGradient id="to-noye" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="to-n0"/><stop offset="1" class="to-n1"/></linearGradient></defs>
    <g class="sc-tour">${garde(10)}<path class="to-face" d="M${SC.x0 - 150} ${scY(10)}h118V${scY(0)}h-118z"/><path class="to-cote" d="M${SC.x0 - 32} ${scY(10)}h14V${scY(0)}h-14z"/><path fill="url(#to-noye)" d="M${SC.x0 - 150} ${scY(0)}h132V${SC.H}h-132z"/>
      ${dalle(10)}${dalle(5)}${dalle(3)}</g>
    ${Object.entries(Plongeon.SAUTS).map(([k, v]) => `<path class="sc-courbe${k === cl ? " ici" : ""}" d="${courbe(v)}"/>`).join("")}
    <g class="sc-poses">${[...Array(NB_POSES)].map((_, i) => { const t = (i + .5) / NB_POSES; return `<g class="${i < pleines ? "faite" : ""}" transform="${placer(s, t)}">${Plongeon.dessin(s.fig, t, "aplat")}</g>`; }).join("")}</g>
    <g class="sc-eclat" transform="translate(${scX(s.racine)} ${scY(0)})">${[-64, -44, -24, -8, 10, 28, 46, 62].map((a, i) => `<path style="--a:${a}deg;--l:${[38, 56, 74, 88, 82, 70, 50, 36][i]}" d="M0 0q-5 -.5 0 -1q5 .5 0 1z"/>`).join("")}<ellipse rx="46" ry="7"/></g>
    <g class="sc-plongeur" transform="${placer(s, .36)}">${Plongeon.dessin(s.fig, .36)}</g>
  </svg>`;
}
const etiquettes = () => `<div class="sc-classes" role="group" aria-label="Choisis ta classe">${[["Terminale", 10], ["Première", 5], ["Seconde", 3]].map(([cl, h]) => `<button type="button" data-classe="${cl}" aria-pressed="${cl === classeCourante()}" aria-label="${cl}" style="top:${(100 * (scY(h) + 18) / SC.H).toFixed(2)}%"><b>${h}</b><span>${cl}</span></button>`).join("")}</div>
  <p class="sc-formule" aria-hidden="true"><i>f</i>(<i>x</i>) = ${Plongeon.SAUTS[classeCourante()].tex.split("=")[1].trim().replace(/x²/, "<i>x</i>²").replace(/x /, "<i>x</i> ")}</p>`;
let plongee = 0;
function plonger(boite) {
  const g = boite.querySelector(".sc-plongeur"), ec = boite.querySelector(".sc-eclat"), s = Plongeon.SAUTS[classeCourante()]; if (!g) return;
  const moi = ++plongee, duree = s.h === 10 ? 2300 : 1700; let t0 = 0;
  const image = ms => {
    if (moi !== plongee || !g.isConnected) return;
    t0 = t0 || ms; const t = Math.min(1, (ms - t0) / duree);
    g.setAttribute("transform", placer(s, t)); g.innerHTML = Plongeon.dessin(s.fig, t); g.style.opacity = 1;
    if (t < 1) return requestAnimationFrame(image);
    g.style.opacity = 0; ec.classList.remove("jaillit"); void ec.getBoundingClientRect(); ec.classList.add("jaillit");
    setTimeout(() => { if (moi !== plongee) return; g.setAttribute("transform", placer(s, .36)); g.innerHTML = Plongeon.dessin(s.fig, .36); g.style.opacity = 1; }, 1100);
  };
  requestAnimationFrame(image);
}

/* ---------- 2. Le bassin : un couloir par domaine ---------- */
const flotteurs = ids => `<span class="flotteurs">${ids.map(id => `<i class="${STATUTS[statut(id)].classe}"></i>`).join("")}</span>`;
function couloir(d, i) {
  const p = progression(d);
  return `<li><a class="couloir" href="#/carte/${d.id}"><span class="co-num" aria-hidden="true">${i + 1}</span><span class="co-illus">${illus(d.id)}</span>
    <span class="co-texte"><strong>${d.titre}</strong><span>${d.resume}</span></span>
    <span class="co-etat">${flotteurs(d.capacites)}<span class="co-nb">${p.ac ? `${p.ac} acquise${p.ac > 1 ? "s" : ""} sur ${p.n}` : `${p.n} capacités`}</span></span></a></li>`;
}
const EXTRAS = { Seconde: ["#/flash", "Séries flash", "Dix questions courtes, corrigées aussitôt, sur toute la liste des automatismes.", "flash"], Première: ["#/bac", "Épreuve anticipée", "Automatismes chronométrés, puis deux ou trois exercices : les deux parties de l'épreuve.", "bac"], Terminale: ["#/terminale", "Exercices de bac", "Des exercices de 5 points, des demi-sujets et des sujets complets, corrigés question par question.", "bac"] };
function choixParcours(cible) {
  const cl = classeCourante(), nvs = niveauxDe(cl);
  return nvs.length < 2 ? "" : `<div class="choix-parcours" role="group" aria-label="Parcours">${nvs.map(nv => `<button type="button" data-niveau="${nv}" aria-pressed="${nv === niveauCourant()}">${ONGLET_NIVEAU[nv]}</button>`).join("")}</div>`;
}
function bassin() {
  const nv = niveauCourant(), ds = domainesDu(nv), n = ds.reduce((t, d) => t + d.capacites.length, 0), ex = EXTRAS[classeCourante()];
  const titre = CLASSE_NIVEAU[nv] === "Terminale" && nv !== "Terminale" ? "Exercices de type bac" : ex[1];
  return `<div class="ba-tete"><div><h2>${NOM_NIVEAU[nv]}</h2><p>${ds.length} domaines, ${n} capacités. Chaque flotteur est une capacité : il prend sa couleur quand tu progresses.</p></div>${choixParcours()}</div>
    ${boiteRecherche("q-accueil")}
    <ol class="couloirs">${ds.map(couloir).join("")}
    <li><a class="couloir co-extra" href="${ex[0]}"><span class="co-num" aria-hidden="true">+</span><span class="co-illus">${illus(ex[3])}</span><span class="co-texte"><strong>${titre}</strong><span>${titre === ex[1] ? ex[2] : "Des exercices de 5 points, seuls ou par deux, corrigés question par question. Cette option n'a pas d'épreuve finale : ils servent à s'entraîner aux contrôles."}</span></span><span class="co-etat"></span></a></li></ol>
    <p class="ba-fin"><a href="#/capacites">Toutes les capacités, de la seconde à la terminale</a></p>`;
}

/* Sommaire : les sept parcours, avec ce que chacun contient ; tout est compté dans les données. */
const PROFIL_BAC = { Première: "spe", "Première spécifique": "spec", "Première techno": "techno", Terminale: "tspe", "Maths expertes": "texp", "Maths complémentaires": "tcomp" };
const exosBacDe = nv => PROFIL_BAC[nv] ? PROBLEMES.filter(p => p.profils.includes(PROFIL_BAC[nv])).length : 0;
const routeBac = nv => CLASSE_NIVEAU[nv] === "Terminale" ? "#/terminale" : "#/epreuve2";
const nomBac = nv => /expertes|complémentaires/.test(nv) ? "exercices de type bac" : "exercices de bac";
function sommaire() {
  const ligne = nv => { const ds = domainesDu(nv), ids = [...new Set(ds.flatMap(d => d.capacites))], acq = ids.filter(id => niveau(id) >= 3).length, b = exosBacDe(nv);
    return `<li class="${nv === niveauCourant() ? "ici" : ""}"><strong>${nv === "Seconde" ? "Tronc commun" : NOM_NIVEAU[nv]}</strong>
      <span class="so-nb">${ds.length} domaines, ${ids.length} capacités${acq ? `, dont ${acq} acquise${acq > 1 ? "s" : ""}` : ""}</span>
      <span class="so-liens"><a href="#/carte" data-vers="${nv}">Voir les capacités</a>${b ? `<a href="${routeBac(nv)}" data-vers="${nv}">${b} ${nomBac(nv)}</a>` : `<a href="#/flash">${nbSeconde("tout")} types d'automatismes</a>`}</span></li>`; };
  return `<section class="somme" id="tout-tremplin"><h2>${CAPACITES.length} capacités, ${PROBLEMES.length} exercices de type bac</h2>
    <p>Sept parcours et ${DOMAINES.length} domaines, de la seconde à la terminale. Chaque capacité a sa fiche, son exercice guidé et ses exercices ; chaque question de bac renvoie à la capacité à retravailler, et chaque capacité aux exercices de bac qui l'utilisent.</p>
    <div class="so-grille">${["Seconde", "Première", "Terminale"].map(cl => `<div><h3>${cl}</h3><ul>${niveauxDe(cl).map(ligne).join("")}</ul></div>`).join("")}</div>
    <p class="ba-fin"><a href="#/capacites">La liste complète des ${CAPACITES.length} capacités</a></p></section>`;
}
/* Ouvrir un parcours : on le choisit, puis le lien suit son cours. */
const brancherVers = z => z.querySelectorAll("[data-vers]").forEach(a => a.addEventListener("click", () => { S.niveau = a.dataset.vers; const pr = PROFIL_BAC[S.niveau]; if (pr) S.bac = Object.assign(S.bac || {}, { [CLASSE_NIVEAU[S.niveau] === "Terminale" ? "profilT" : EXAMENS.premiere.cle]: pr }); sauver(); }));

V.accueil = z => {
  const et = prochaineEtape(), dejaVu = DOMAINES.some(evalue), ds = devoirsActifs();
  z.innerHTML = `
  <section class="plein ciel">
    <div class="ciel-in">
      <div class="ciel-texte"><h1>Prends de l'élan en maths.</h1>
        <p>${dejaVu ? et.texte : "Un test court repère ce qui coince. Tu reprends une capacité à la fois, avec des exercices dont les nombres changent à chaque essai, jusqu'au bac."}</p>${S.serie.n > 1 && S.serie.jour >= plusJours(-1) ? `<p class="serie">${S.serie.n} jours d'affilée. Continue !</p>` : ""}
        <div class="actions"><a class="btn grand" href="${et.lien}">${et.bouton}</a>${dejaVu ? `<a class="btn secondaire grand" href="#/carte">Ma carte</a>` : `<a class="btn secondaire grand" href="#voie-bac" data-voie="voie-bac">Préparer le bac</a>`}</div></div>
      <div class="scene"></div>
    </div>
    <div class="surface" aria-hidden="true"></div>
  </section>
  <section class="plein bassin" id="ton-parcours"><div class="ba-in"></div></section>
  ${ds.length ? `<section class="devoirs-accueil"><h2>${ds.length > 1 ? "Mes devoirs" : "Mon devoir"}</h2><div class="liste-devoirs">${ds.map(carteDevoir).join("")}</div></section>` : ""}
  ${sommaire()}
  <section class="essai" id="voie-rem">
    <div class="es-texte"><h2>Une erreur ? Tu sais tout de suite laquelle.</h2>
      <p>Trompe-toi exprès : Tremplin reconnaît les erreurs classiques et explique la tienne, puis te propose le même exercice avec d'autres nombres.</p>
      <dl class="es-pas"><div><dt>Évaluer</dt><dd>Une question par capacité, sans note.</dd></div><div><dt>Remédier</dt><dd>Une fiche méthode, un exemple résolu, un exercice guidé pas à pas, puis des exercices à volonté.</dd></div><div><dt>Consolider</dt><dd>Chaque capacité acquise revient à 2, 7 puis 21 jours ; les séries flash entretiennent les automatismes.</dd></div></dl></div>
    <div class="gen-demo gen-rem"></div>
  </section>
  <section class="plein bac-accueil" id="voie-bac"><div class="bac-in">
    <div class="bac-texte"><h2>Des sujets de bac qui ne se répètent jamais.</h2><p>Chaque exercice est écrit d'après les annales, et ses nombres sont tirés au hasard. Raté ? Recommence-le autrement.</p>
      <nav class="bac-liens" aria-label="Préparer le bac">${voiesBac()}<a class="examen" href="#/flash"><strong>Séries flash</strong><span>Dix automatismes de seconde, corrigés aussitôt.</span></a></nav></div>
    <div class="gen-demo gen-bac" aria-live="polite"></div></div></section>
  ${sectionTerminale()}
  ${typeof sectionGrandOral === "function" ? sectionGrandOral() : ""}`;
  const scene = z.querySelector(".scene"), ba = z.querySelector(".ba-in");
  const rendre2 = saute => {
    scene.innerHTML = svgPlongeoir() + etiquettes(); ba.innerHTML = bassin(); brancherRecherche(ba, "q-accueil");
    scene.querySelectorAll("[data-classe]").forEach(b => b.onclick = () => { if (b.dataset.classe !== classeCourante()) { S.niveau = niveauxDe(b.dataset.classe)[0]; sauver(); demoRemediation(z); } rendre2(true); scene.querySelector(`[data-classe="${b.dataset.classe}"]`).focus({ preventScroll: true }); });
    brancherNiveau(ba, () => { const nv = niveauCourant(); rendre2(false); demoRemediation(z); ba.querySelector(`[data-niveau="${nv}"]`).focus({ preventScroll: true }); });
    if (saute && doux()) plonger(scene);
  };
  rendre2(true);
  z.querySelectorAll("[data-voie]").forEach(b => b.onclick = ev => { ev.preventDefault(); document.getElementById(b.dataset.voie).scrollIntoView({ behavior: doux() ? "smooth" : "auto" }); });
  brancherVers(z); demoGenerateur(z); demoRemediation(z);
  if (typeof brancherGrandOral === "function") brancherGrandOral(z);
  brancherTerminale(z);
};

/* ---------- 3. La carte : un domaine est un plongeon, une capacité est une position ---------- */
function svgDecompose(d, prochaine) {
  const n = d.capacites.length, W = 1000, H = 430, fig = ["droit", "carpe", "salto"][domainesDu(d.niveau).indexOf(d) % 3];
  const X = t => 70 + 830 * t, Y = t => { const x = t * 5; return H - 78 - (-1 * x * x + 3.9 * x + 5.5) * 27.5; };   // même famille de paraboles, étirée
  let tr = ""; for (let i = 0; i <= 60; i++) tr += `${i ? "L" : "M"}${X(i / 60).toFixed(1)} ${Y(i / 60).toFixed(1)}`;
  const poses = d.capacites.map((id, i) => { const t = n > 1 ? .03 + .93 * i / (n - 1) : .5, c = capParId(id), hors = t < .5 ? -1 : 1;
    return `<a href="#/cap/${id}" class="po ${STATUTS[statut(id)].classe}${id === prochaine ? " ici" : ""}" data-pose="${id}" aria-label="${i + 1}. ${texteBrut(c.titre)} : ${STATUTS[statut(id)].nom}" tabindex="-1">
      <circle class="po-zone" cx="${X(t).toFixed(1)}" cy="${Y(t).toFixed(1)}" r="58"/><g transform="translate(${X(t).toFixed(1)} ${Y(t).toFixed(1)}) scale(1.32)">${Plongeon.dessin(fig, t)}</g><text class="po-n" x="${(X(t) + (t < .55 ? -14 : 40)).toFixed(1)}" y="${(Y(t) - (t < .55 ? 78 : 34) - (t < .12 ? 14 : 0)).toFixed(1)}">${i + 1}</text></a>`; }).join("");
  return `<svg class="deco" viewBox="0 0 ${W} ${H}" role="group" aria-label="${Plongeon.FIGURES[fig].nom}, en ${n} positions"><path class="sc-courbe ici" d="${tr}"/>${poses}</svg>`;
}
V.carte = (z, idDom) => {
  const dIci = idDom && DOMAINES.find(d => d.id === idDom);
  if (dIci && dIci.niveau !== niveauCourant()) { S.niveau = dIci.niveau; sauver(); }
  const nv = niveauCourant(), d = dIci || domaineParDefaut(nv), p = progression(d), ds = domainesDu(nv);
  const etape = prochaineEtape(true), m = etape.lien.match(/#\/cap\/([\w-]+)/), prochaine = m ? m[1] : null, dues = TOUTES().filter(aReviser);
  z.innerHTML = `
  <section class="plein plongee"><div class="plo-in">
    <div class="plo-tete"><p class="plo-niv">${NOM_NIVEAU[nv] || nv}</p><h1>${d.titre}</h1><p>${d.resume}</p>
      <div class="actions">${evalue(d) ? `<a class="btn secondaire" href="#/test/${d.id}">Refaire le test</a>` : `<a class="btn" href="#/test/${d.id}">Faire le point, ${pluriel(d.capacites.length, "question")}</a>`}<span class="plo-nb"><strong>${p.ac}</strong> acquise${p.ac > 1 ? "s" : ""} sur ${p.n}</span></div></div>
    ${svgDecompose(d, prochaine)}</div><div class="surface" aria-hidden="true"></div></section>
  <div class="carte-corps">
    <div class="ca-principal">
      <ol class="positions">${d.capacites.map((id, i) => { const c = capParId(id), s = S.caps[id];
        return `<li><a href="#/cap/${id}" data-pose="${id}" class="${STATUTS[statut(id)].classe}${id === prochaine ? " ici" : ""}"><span class="ps-num">${i + 1}</span><span class="ps-titre">${c.titre}</span><span class="ps-etat">${aReviser(id) ? "À réviser aujourd'hui" : id === prochaine ? "À faire maintenant" : STATUTS[statut(id)].nom}</span>${jauge(s ? s.b : undefined)}</a></li>`; }).join("")}</ol>
      <p class="ca-legende"><span>Une capacité est, tour à tour :</span> ${["nv", "tr", "ec", "ac", "co"].map(k => `<span class="puce ${STATUTS[k].classe}">${STATUTS[k].nom}</span>`).join("")}</p>
    </div>
    <aside class="ca-cote" aria-label="Changer de domaine">
      ${dues.length ? `<div class="ca-rev"><strong>${pluriel(dues.length, "révision")} aujourd'hui</strong><a class="btn" href="#/seance">Réviser</a></div>` : ""}
      <div class="ca-etape"><h2>${evalue(d) || ds.some(evalue) ? "Reprends ici" : "Par où commencer ?"}</h2><p>${etape.texte}</p><a class="btn${dues.length ? " secondaire" : ""}" href="${etape.lien}">${etape.bouton}</a></div>
      <div class="ca-classes" role="group" aria-label="Classe">${["Seconde", "Première", "Terminale"].map(cl => `<button type="button" data-niveau="${cl === classeCourante() ? nv : niveauxDe(cl)[0]}" aria-pressed="${cl === classeCourante()}">${cl}</button>`).join("")}</div>
      ${choixParcours()}
      <ul class="ca-domaines">${ds.map(x => `<li><a href="#/carte/${x.id}" ${x === d ? 'aria-current="page"' : ""}><span>${x.titre} <small>${progression(x).ac}/${x.capacites.length}</small></span>${flotteurs(x.capacites)}</a></li>`).join("")}</ul>
      ${exosBacDe(nv) ? `<p class="ca-tout"><a href="${routeBac(nv)}" data-vers="${nv}">${exosBacDe(nv)} ${nomBac(nv)} dans ce parcours</a></p>` : ""}
      ${boiteRecherche("q-carte")}
      <p class="ca-tout"><a href="#/capacites">Toutes les capacités (${CAPACITES.length})</a></p>
      <p class="ca-note">Chaque capacité acquise revient à 2, 7 puis 21 jours. Réussir ces révisions du premier coup la consolide.</p>
    </aside>
  </div>`;
  brancherNiveau(z, () => { location.hash = "#/carte"; V.carte(z); });
  brancherRecherche(z, "q-carte"); brancherVers(z);
  /* La ligne et la position se répondent. */
  z.querySelectorAll("[data-pose]").forEach(a => { const dire = v => () => z.querySelectorAll(`[data-pose="${a.dataset.pose}"]`).forEach(b => b.classList.toggle("vise", v)); a.addEventListener("pointerenter", dire(true)); a.addEventListener("pointerleave", dire(false)); a.addEventListener("focus", dire(true)); a.addEventListener("blur", dire(false)); });
};

/* ---------- 4. Page d'une capacité : la position correspondante en tête ---------- */
{
  const capAvant = V.cap;
  V.cap = (z, id, onglet) => {
    capAvant(z, id, onglet);
    const c = capParId(REMPLACEES[id] || id), tete = z.querySelector(".tete-cap"); if (!c || !tete) return;
    const d = domaineDe(c.id), i = d.capacites.indexOf(c.id), n = d.capacites.length, fig = ["droit", "carpe", "salto"][domainesDu(d.niveau).indexOf(d) % 3], t = n > 1 ? .03 + .93 * i / (n - 1) : .5;
    const bande = document.createElement("section"); bande.className = "plein bande-cap " + (tete.classList.contains("tete-active") ? "en-cours" : "");
    const inn = document.createElement("div"); inn.className = "bc-in"; const retour = z.querySelector(".retour"), nav = z.querySelector(".onglets");
    retour.textContent = `${d.titre}, ${(NOM_NIVEAU[d.niveau] || d.niveau).toLowerCase().replace("stmg", "STMG")}`; z.prepend(bande); bande.append(inn); inn.append(retour, tete, nav);
    const st = z.querySelector(".tete-cap > div > .sur-titre"); if (st) st.remove();
    inn.insertAdjacentHTML("beforeend", `<svg class="bc-pose ${STATUTS[statut(c.id)].classe}" viewBox="-58 -62 116 124" aria-hidden="true">${Plongeon.dessin(fig, t)}</svg>`);
  };
}
})();
