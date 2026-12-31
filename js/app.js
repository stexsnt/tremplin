"use strict";
/* Tremplin — interface élève : accueil, test de positionnement, carte des capacités, fiche d'une capacité
   (comprendre, pas à pas, s'entraîner), séance du jour (révisions espacées), automatismes, profil. */

const CLE = "tremplin.v1";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const jourDe = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const aujourdhui = () => jourDe();
const plusJours = n => { const d = new Date(); d.setDate(d.getDate() + n); return jourDe(d); };
const dateFr = j => { const [a, m, d] = j.split("-"); return `${+d} ${["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."][m - 1]}`; };
const pluriel = (n, mot, pl) => `${n} ${n > 1 ? (pl || mot + "s") : mot}`;
const graine = () => (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;

/* ---------- État enregistré dans ce navigateur ---------- */
const etatVide = () => ({ v: 1, pseudo: "", classe: "", caps: {}, serie: { n: 0, jour: "" }, flash: { meilleur: 0, n: 0 }, test: "", total: 0, sauvegarde: 0, bac: { n: 0, dernier: null, reglages: null } });
function charger() { try { return Object.assign(etatVide(), JSON.parse(localStorage.getItem(CLE) || "{}")); } catch (e) { return etatVide(); } }
function sauver() { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) { /* stockage indisponible : la progression reste en mémoire */ } majPastille(); }
let S = charger();
/* Capacités retirées ou regroupées : la progression passe à la capacité qui les remplace. */
const REMPLACEES = { tangente: "nombre-derive" };
Object.entries(REMPLACEES).forEach(([a, b]) => { if (S.caps && S.caps[a]) { if (!S.caps[b]) S.caps[b] = S.caps[a]; delete S.caps[a]; } });
const cap = id => S.caps[id] || (S.caps[id] = { n: 0, ok: 0 });
const niveau = id => S.caps[id] ? S.caps[id].b : undefined;
const statut = id => statutDe(niveau(id));
const aReviser = id => { const s = S.caps[id]; return !!(s && s.b >= 3 && s.next && s.next <= aujourdhui()); };

/* Répétition espacée : à 3 (acquis), révision dans 2 jours ; à 4, dans 7 jours ; à 5 (consolidé), dans 21 jours. */
const DELAIS = { 3: 2, 4: 7, 5: 21 };
function noter(id, qualite, contexte) {
  const s = cap(id), avant = s.b;
  s.n++; if (qualite !== "echec") s.ok++;
  S.total++;
  const j = aujourdhui();
  if (S.serie.jour !== j) { S.serie.n = S.serie.jour === plusJours(-1) ? S.serie.n + 1 : 1; S.serie.jour = j; }
  if (contexte === "test") {
    s.b = qualite === "franc" ? 3 : qualite === "aide" ? 1 : 0;
    s.next = s.b === 3 ? plusJours(DELAIS[3]) : null;
  } else {
    const b = s.b === undefined || s.b === null ? 0 : s.b;
    if (qualite === "franc") {
      if (b < 3) { s.b = b + 1; if (s.b === 3) s.next = plusJours(DELAIS[3]); }
      else if (aReviser(id)) { s.b = Math.min(5, b + 1); s.next = plusJours(s.b === 5 && b === 5 ? 30 : DELAIS[s.b]); }
      else s.b = b;
    } else if (qualite === "aide") { s.b = b; if (b >= 3 && aReviser(id)) s.next = plusJours(1); }
    else { if (b >= 3) { s.b = 2; s.next = null; } else s.b = Math.max(0, b - 1); }
  }
  sauver();
  return { avant, apres: s.b };
}

/* ---------- Petits morceaux d'interface ---------- */
function jauge(b) {
  const st = statutDe(b);
  return `<span class="jauge ${STATUTS[st].classe}" role="img" aria-label="${STATUTS[st].nom}${b >= 0 ? `, niveau ${b} sur 5` : ""}">${[1, 2, 3, 4, 5].map(i => `<i class="${b >= i ? "plein" : ""}"></i>`).join("")}</span>`;
}
const puce = id => { const st = statut(id); return `<span class="puce ${STATUTS[st].classe}">${STATUTS[st].nom}</span>`; };
function messageNiveau(id) { return messageNiveau0(id).replace(/\.\.$/, "."); }
function messageNiveau0(id) {
  const s = S.caps[id], b = s ? s.b : undefined;
  if (b === undefined || b === null) return "Pas encore évaluée.";
  if (b < 3) return `Encore ${pluriel(3 - b, "réussite")} du premier coup, sans indice, pour la valider.`;
  if (b < 5) return s.next ? (s.next <= aujourdhui() ? "Révision à faire aujourd'hui : réussis un exercice du premier coup pour la consolider." : `Acquise ! Prochaine révision le ${dateFr(s.next)}.`) : "Acquise !";
  return `Consolidée. Prochaine vérification le ${dateFr(s.next)}.`;
}
function majPastille() {
  const p = $("#pastille"); if (!p) return;
  const n = CAPACITES.filter(c => aReviser(c.id)).length;
  p.textContent = n ? String(n) : ""; p.hidden = !n;
  const lien = $('[data-nav="seance"]'); if (lien) lien.setAttribute("aria-label", n ? `Séance : ${pluriel(n, "révision")} à faire` : "Séance");
}
const logoSaut = `<svg class="saut" viewBox="0 -8 120 78" aria-hidden="true"><path class="rampe" d="M4 64h34c18 0 28-12 34-34"/><path class="arc" d="M72 30c6-18 18-26 32-26"/><circle class="balle" cx="106" cy="6" r="5"/></svg>`;

/* Niveaux scolaires (Seconde, Première…) et niveau choisi par l'élève. */
const NIVEAUX_SCOL = () => [...new Set(DOMAINES.map(d => d.niveau))];
/* Exercices d'une capacité partagée, sans ceux qui sortent du programme du niveau choisi (maths complémentaires). */
const exosPour = c => { const h = niveauCourant() === "Maths complémentaires" && HORS_COMPLEMENTAIRES[c.id]; return h ? c.exos.filter(g => !h.includes(g.name)) : c.exos; };
const niveauCourant = () => NIVEAUX_SCOL().includes(S.niveau) ? S.niveau : NIVEAUX_SCOL()[0];
const domainesDu = niv => DOMAINES.filter(d => d.niveau === niv);
const NOM_NIVEAU = { "Seconde": "Seconde", "Première": "Première spécialité", "Première spécifique": "Maths spécifiques", "Première techno": "Première STMG, techno", "Terminale": "Terminale spécialité", "Maths expertes": "Maths expertes", "Maths complémentaires": "Maths complémentaires" };
/* Profil d'épreuve anticipée qui correspond à chaque niveau. */
const PROFIL_NIVEAU = { "Première": "spe", "Première spécifique": "spec", "Première techno": "techno" };
/* Toutes les capacités, domaine par domaine ; domaine d'une capacité. */
const TOUTES = () => [...new Set(DOMAINES.flatMap(d => d.capacites))];   // une capacité peut être partagée par plusieurs niveaux
const domaineDe = id => DOMAINES.find(d => d.niveau === niveauCourant() && d.capacites.includes(id)) || DOMAINES.find(d => d.capacites.includes(id)) || DOMAINES[0];
const evalue = d => d.capacites.some(id => niveau(id) !== undefined);

/* Ce que l'élève a de mieux à faire maintenant. */
function prochaineEtape(sansRevisions) {
  const doms = domainesDu(niveauCourant());
  if (!doms.some(evalue)) return { texte: `Fais le point sur <strong>${doms[0].titre.toLowerCase()}</strong> : une question par capacité, sans note. Tu sauras exactement quoi travailler.`, lien: "#/test/" + doms[0].id, bouton: "Faire le point" };
  const dues = TOUTES().filter(aReviser);
  if (dues.length && !sansRevisions) return { texte: `Tu as ${pluriel(dues.length, "révision")} à faire aujourd'hui : c'est ce qui ancre ce que tu as appris.`, lien: "#/seance", bouton: "Séance du jour" };
  const atrav = doms.filter(evalue).flatMap(d => d.capacites).find(id => { const b = niveau(id); return b !== undefined && b < 3; });
  if (atrav) { const c = capParId(atrav); return { texte: `Prochaine capacité à travailler : <strong>${c.titre.toLowerCase()}</strong>.`, lien: "#/cap/" + atrav, bouton: "C'est parti" }; }
  const neuf = doms.find(d => !evalue(d));
  if (neuf) return { texte: `Bravo pour ce que tu as déjà acquis ! Fais maintenant le point sur un nouveau domaine : <strong>${neuf.titre.toLowerCase()}</strong>.`, lien: "#/test/" + neuf.id, bouton: "Faire le point" };
  const reste = doms.flatMap(d => d.capacites).find(id => niveau(id) === undefined);
  if (reste) { const c = capParId(reste); return { texte: `Il te reste une capacité à découvrir : <strong>${c.titre.toLowerCase()}</strong>.`, lien: "#/cap/" + reste, bouton: "C'est parti" }; }
  return { texte: "Toutes les capacités sont acquises. Entretiens tes automatismes avec une série rapide.", lien: "#/flash", bouton: "Série flash" };
}

/* ---------- Pages ---------- */
const V = {};
/* Accueil : les deux épreuves du bac, avec leurs chiffres (exercices écrits d'après les sujets 2026). */
const CLASSE_DE = nv => (typeof CLASSE_NIVEAU !== "undefined" && CLASSE_NIVEAU[nv]) || "Seconde";
const nbPb = test => typeof PROBLEMES !== "undefined" ? PROBLEMES.filter(test).length : 0;
function voiesBac() {
  const pr = nbPb(p => examenDe(p) === EXAMENS.premiere), t = nbPb(p => examenDe(p) === EXAMENS.terminale);
  return `<a class="examen" href="#/bac"><span class="ex-classe">Première</span><strong>Épreuve anticipée de mathématiques</strong><span>Automatismes (6 points) puis deux ou trois exercices (14 points), sans calculatrice. ${pr} modèles d'exercices, en spécialité, maths spécifiques et voie technologique.</span><span class="ex-go" aria-hidden="true">→</span></a>
    <a class="examen" href="#/terminale"><span class="ex-classe">Terminale</span><strong>Épreuve écrite et options</strong><span>${t} modèles d'exercices de 5 points, calculatrice autorisée : demi-sujets, sujets complets de quatre exercices, maths expertes et maths complémentaires.</span><span class="ex-go" aria-hidden="true">→</span></a>`;
}
/* La terminale à l'accueil : les trois parcours, chacun avec sa carte de capacités et ses exercices de bac. */
const PARCOURS_T = [
  ["Terminale", "tspe", "Spécialité", "Récurrence et limites, logarithme, primitives et intégrales, géométrie dans l'espace, probabilités : les contenus communs au programme en vigueur et à celui de la rentrée 2027. Épreuve écrite de 4 heures."],
  ["Maths expertes", "texp", "Maths expertes", "L'option des futurs scientifiques : nombres complexes, arithmétique, graphes, matrices et chaînes de Markov. Évaluée en classe, sans épreuve finale."],
  ["Maths complémentaires", "tcomp", "Maths complémentaires", "Les mathématiques utiles en économie, en santé, en sciences : suites et modèles, exponentielle et logarithme, intégrales, lois de probabilité, statistique. Évaluées en classe, sans épreuve finale."]];
function sectionTerminale() {
  if (typeof domainesDu !== "function") return "";
  const cartes = PARCOURS_T.filter(([nv]) => NIVEAUX_SCOL().includes(nv)).map(([nv, prof, nom, txt]) => {
    const doms = domainesDu(nv), nc = doms.reduce((n, d) => n + d.capacites.length, 0), np = nbPb(p => p.profils.includes(prof)), moi = niveauCourant() === nv;
    return `<article class="parc-t${moi ? " parc-moi" : ""}">
      <p class="parc-sur">${moi ? "Ton parcours" : "Terminale"}</p><h3>${nom}</h3><p class="parc-txt">${txt}</p>${prof === "texp" ? `<a class="parc-diapo" href="diaporamas/complexes/" target="_blank" rel="noopener">Diaporama : des nombres impossibles aux nombres complexes →</a>` : ""}
      <p class="parc-chiffres"><span><strong>${nc}</strong> capacités</span><span><strong>${doms.length}</strong> domaines</span><span><strong>${np}</strong> ${prof === "tspe" ? "exercices de bac" : "exercices de type bac"}</span></p>
      <div class="parc-actions"><button type="button" class="btn petit" data-parcours="${nv}">${moi ? "Ma carte" : "Choisir ce parcours"}</button><button type="button" class="btn secondaire petit" data-bac-t="${prof}">${prof === "tspe" ? "Exercices de bac" : "Exercices de type bac"}</button></div>
    </article>`;
  }).join("");
  return cartes ? `<section class="terminale-accueil" id="voie-t" aria-labelledby="titre-t">
    <div class="t-tete"><p class="voie-sur">Terminale</p><h2 id="titre-t">La spécialité et les deux options</h2><p>Les capacités de la spécialité et des deux options, évaluées et retravaillées comme en seconde et en première, et des exercices de 5 points écrits d'après les sujets de bac, de 2019 à 2026.</p></div>
    <div class="parc-grille">${cartes}</div><p class="vers-envol">Tu vises une prépa scientifique ? <a href="https://stexsnt.github.io/envol/">Envol</a> prend la suite de Tremplin : les maths de première année, fiche par fiche. Avant la rentrée, commence par la <a href="https://stexsnt.github.io/envol/#/ete">passerelle de l'été</a> : un test, neuf fiches, quatre semaines.</p></section>` : "";
}
function brancherTerminale(z) {
  z.querySelectorAll("[data-parcours]").forEach(b => b.onclick = () => { S.niveau = b.dataset.parcours; sauver(); location.hash = "#/carte"; });
  z.querySelectorAll("[data-bac-t]").forEach(b => b.onclick = () => { S.bac = Object.assign(S.bac || {}, { profilT: b.dataset.bacT }); sauver(); location.hash = "#/terminale"; });
}
/* Vitrine du générateur : un exercice de bac (première ou terminale) dont on change les nombres d'un clic. */
const DEMO_GEN = {};
function demoGenerateur(z) {
  const boite = z.querySelector(".gen-bac"); if (!boite || typeof PROBLEMES === "undefined" || typeof examenDe !== "function") return;
  const sansFig = t => !/<svg|<table|<pre/.test(t || "");
  const candidats = cle => DEMO_GEN[cle] || (DEMO_GEN[cle] = PROBLEMES.filter(p => examenDe(p) === EXAMENS[cle]).filter(p => {
    try {
      const g = p.gen(Alea(1)), q = g.questions[0], textes = new Set([1, 2, 3, 4, 5, 6].map(k => { const h = p.gen(Alea(k)); return h.contexte + h.questions[0].consigne; }));
      return textes.size >= 4 && sansFig(g.contexte) && sansFig(q.consigne) && String(g.contexte).replace(/<[^>]+>/g, "").length < 360 && String(q.consigne).length < 220;
    } catch (e) { return false; }
  }));
  let cle = CLASSE_DE(niveauCourant()) === "Terminale" ? "terminale" : "premiere", choix = [], p = null, n = 0, avant = "";
  const prendre = () => {
    const tous = candidats(cle), prof = EXAMENS[cle].defaut(), miens = tous.filter(x => x.profils.includes(prof));
    choix = miens.length ? miens : tous; p = choix[Math.floor(Math.random() * choix.length)]; n = 0; avant = "";
  };
  const dessiner = () => {
    let g, k = 0;
    do { g = p.gen(Alea(graine())); } while (g.contexte + g.questions[0].consigne === avant && ++k < 10);
    avant = g.contexte + g.questions[0].consigne; n++;
    const ex = EXAMENS[cle];
    boite.innerHTML = `<div class="gen-classes" role="group" aria-label="Examen">${[["premiere", "Première"], ["terminale", "Terminale"]].map(([c, t]) => `<button type="button" class="gen-classe" data-cle="${c}" aria-pressed="${c === cle}">${t}</button>`).join("")}</div>
      <div class="gen-tete"><span><strong>${p.titre}</strong> · ${p.points} points${ex.calc ? " · calculatrice" : ""}</span><span class="gen-tirage">Tirage ${n}</span></div>
      <div class="gen-enonce">${rendre(g.contexte)}<p class="gen-q"><span>1.</span> ${rendre(g.questions[0].consigne)}</p></div>
      <div class="gen-actions"><button type="button" class="btn petit" data-gen="nombres">Changer les nombres</button><button type="button" class="btn lien petit" data-gen="autre">Un autre exercice</button><a class="gen-faire" href="#/${ex.route}/${p.id}">Le faire, corrigé pas à pas →</a></div>`;
    boite.querySelector(".gen-enonce").classList.add("gen-neuf");
    boite.querySelector('[data-gen="nombres"]').onclick = () => { dessiner(); boite.querySelector('[data-gen="nombres"]').focus(); };
    boite.querySelector('[data-gen="autre"]').onclick = () => { const autres = choix.filter(x => x !== p); if (autres.length) p = autres[Math.floor(Math.random() * autres.length)]; n = 0; avant = ""; dessiner(); boite.querySelector('[data-gen="autre"]').focus(); };
    boite.querySelectorAll("[data-cle]").forEach(b => b.onclick = () => { if (b.dataset.cle === cle) return; cle = b.dataset.cle; prendre(); dessiner(); boite.querySelector(`[data-cle="${cle}"]`).focus(); });
  };
  prendre(); if (!p) { boite.hidden = true; return; }
  dessiner();
}
/* Vitrine de la remédiation : un exercice d'une capacité de la classe de l'élève, à faire sur place. */
function demoRemediation(z) {
  const boite = z.querySelector(".gen-rem"); if (!boite) return;
  const ok = it => it && it.attendu && !["point", "droite"].includes(it.attendu.type) && !/<svg|<table/.test(it.enonce || it.consigne || "") && String(it.enonce || it.consigne || "").length < 280;
  const ids = [...new Set(domainesDu(niveauCourant()).flatMap(d => d.capacites))].filter(id => { const c = capParId(id); return c && c.exos && c.exos.length; });
  if (!ids.length) { boite.hidden = true; return; }
  let c = capParId(ids[Math.floor(Math.random() * ids.length)]), n = 0;
  const tirer = () => { for (let k = 0; k < 12; k++) { const ex = exosPour(c), it = ex[Math.floor(Math.random() * ex.length)](Alea(graine())); if (ok(it)) return it; } return null; };
  const dessiner = () => {
    let item = tirer(), k = 0;
    while (!item && ++k < 8) { c = capParId(ids[Math.floor(Math.random() * ids.length)]); item = tirer(); }
    if (!item) { boite.hidden = true; return; }
    n++;
    boite.innerHTML = `<div class="gen-tete"><span>Essaie : <strong>${c.titre}</strong></span><span class="gen-tirage">Tirage ${n}</span></div><div class="gen-question"></div>
      <div class="gen-actions"><button type="button" class="btn lien petit" data-rem="nombres">Changer les nombres</button><button type="button" class="btn lien petit" data-rem="autre">Une autre capacité</button><a class="gen-faire" href="#/cap/${c.id}">Travailler cette capacité →</a></div>`;
    Question(boite.querySelector(".gen-question"), item, { mode: "entrainement", focus: false });
    boite.querySelector('[data-rem="nombres"]').onclick = () => { dessiner(); boite.querySelector('[data-rem="nombres"]').focus(); };
    boite.querySelector('[data-rem="autre"]').onclick = () => { const autres = ids.filter(id => id !== c.id); if (autres.length) c = capParId(autres[Math.floor(Math.random() * autres.length)]); n = 0; dessiner(); boite.querySelector('[data-rem="autre"]').focus(); };
  };
  dessiner();
}
V.accueil = z => {
  const et = prochaineEtape(), dejaVu = DOMAINES.some(evalue);
  const carteDom = d => { const acq = d.capacites.filter(id => niveau(id) >= 3).length; return `<a class="domaine" href="#/carte/${d.id}">
      <span class="niveau-scol">${NOM_NIVEAU[d.niveau] || d.niveau}</span><strong>${d.titre}</strong>
      <span class="muet">${pluriel(d.capacites.length, "capacité")}${evalue(d) ? ` · ${acq} acquise${acq > 1 ? "s" : ""}` : ""}</span>
      <span class="barre-dom">${d.capacites.map(id => `<i class="${STATUTS[statut(id)].classe}"></i>`).join("")}</span></a>`; };
  z.innerHTML = `
  <section class="hero">
    <div class="hero-texte">
      <h1>Prends de l'élan <br>en maths.</h1>
      <p>De la seconde à la terminale, deux chemins qui se rejoignent : combler ses lacunes capacité par capacité, et préparer le bac, l'épreuve anticipée de première comme l'épreuve écrite de terminale et ses options, jusqu'au Grand oral. Un générateur fabrique les exercices : de nouveaux nombres à chaque essai, une correction à chaque question.</p>
      <div class="actions"><button type="button" class="btn grand" data-voie="voie-rem">Reprendre pied</button><button type="button" class="btn secondaire grand" data-voie="ton-parcours">Choisir ma classe</button><button type="button" class="btn secondaire grand" data-voie="voie-bac">Préparer le bac</button><button type="button" class="btn secondaire grand" data-voie="voie-t">La terminale</button><button type="button" class="btn secondaire grand" data-voie="voie-go">Le Grand oral</button></div>
    </div>
    <div class="hero-visuel">${logoSaut}</div>
  </section>
  ${dejaVu ? `<section class="bandeau-etape"><p>${et.texte}</p><a class="btn" href="${et.lien}">${et.bouton}</a></section>` : ""}
  <section class="deux-voies" aria-label="Deux chemins">
    <article class="voie voie-rem" id="voie-rem">
      <header><span class="voie-ico" aria-hidden="true">1</span><div><p class="voie-sur">Remédiation</p><h2>Reprendre pied, capacité par capacité</h2></div></header>
      <ol class="voie-etapes">
        <li><strong>Évaluer</strong><span>Un test court, sans note, repère ce qui est acquis et ce qui coince.</span></li>
        <li><strong>Remédier</strong><span>Fiche méthode, exemple résolu, exercice guidé pas à pas, puis des exercices générés à volonté : chaque erreur reçoit une explication ciblée.</span></li>
        <li><strong>Consolider</strong><span>Des révisions espacées dans le temps, et des séries flash d'automatismes.</span></li>
      </ol>
      <div class="gen-demo gen-rem"></div>
      <ul class="voie-classes">${["Seconde", "Première", "Terminale"].map(cl => { const nvs = NIVEAUX_SCOL().filter(nv => CLASSE_DE(nv) === cl), nc = new Set(nvs.flatMap(nv => domainesDu(nv).flatMap(d => d.capacites))).size; return nvs.length ? `<li><strong>${cl}</strong><span>${nvs.length > 1 ? nvs.map(nv => NOM_NIVEAU[nv] || nv).join(" · ") : "tronc commun"}</span><em>${nc} capacités</em></li>` : ""; }).join("")}</ul>
      <p class="voie-chiffres"><strong>${CAPACITES.length}</strong> capacités · <strong>${DOMAINES.length}</strong> domaines · de la seconde à la terminale · des exercices aux nombres toujours nouveaux</p>
      <div class="actions"><a class="btn" href="${et.lien}">${et.bouton}</a><a class="btn secondaire" href="#/carte">${dejaVu ? "Ma carte" : "Voir les capacités"}</a></div>
    </article>
    <article class="voie voie-bac" id="voie-bac">
      <header><span class="voie-ico" aria-hidden="true">2</span><div><p class="voie-sur">Préparer le bac</p><h2>Un générateur d'exercices de bac</h2></div></header>
      <p class="voie-chiffres">Chaque exercice est un modèle écrit d'après les sujets de bac : les nombres sont tirés au hasard. Un exercice raté se refait avec d'autres nombres, et chaque sujet blanc est nouveau. Essaie, en première ou en terminale :</p>
      <div class="gen-demo gen-bac" aria-live="polite"></div>
      <div class="voie-examens">${voiesBac()}</div>
      <p class="voie-lien">Le même générateur fabrique les exercices de remédiation de chaque capacité. Chaque question de bac renvoie à la capacité à retravailler, et chaque capacité aux exercices de bac qui la mobilisent : les deux chemins se rejoignent.</p>
      <div class="actions"><a class="btn" href="${CLASSE_DE(niveauCourant()) === "Terminale" ? "#/terminale" : "#/epreuve2"}">Faire un sujet blanc</a><a class="btn secondaire" href="#/flash">Séries flash</a></div>
    </article>
  </section>
  ${sectionTerminale()}
  ${typeof sectionGrandOral === "function" ? sectionGrandOral() : ""}
  <section class="domaines">
    <h2>Les domaines</h2>
    ${DOMAINES.map(carteDom).join("")}
    <a class="domaine" href="#/bac"><span class="niveau-scol">Première</span><strong>Épreuve anticipée : automatismes et exercices</strong><span class="muet">Sujets blancs des deux parties, exercices à plusieurs questions · spécialité, maths spécifiques, voie technologique</span></a>
  </section>
  ${S.serie.n > 1 && S.serie.jour >= plusJours(-1) ? `<p class="serie">🔥 ${S.serie.n} jours d'affilée. Continue !</p>` : ""}`;
  z.querySelectorAll("[data-voie]").forEach(b => b.onclick = () => { const c = document.getElementById(b.dataset.voie); c.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); (c.querySelector("a.btn") || c.querySelector("button.btn") || c.querySelector("[aria-selected=true]")).focus({ preventScroll: true }); });
  demoGenerateur(z);
  demoRemediation(z);
  if (typeof brancherGrandOral === "function") brancherGrandOral(z);
  brancherTerminale(z);
};

V.carte = (z, idDom) => {
  const doms = idDom ? DOMAINES.filter(d => d.id === idDom) : DOMAINES;
  z.innerHTML = `
  <h1>Ma carte</h1>
  <nav class="choix-dom" aria-label="Domaines"><a href="#/carte" ${!idDom ? 'aria-current="page"' : ""}>Tous les domaines</a>${DOMAINES.map(d => `<a href="#/carte/${d.id}" ${idDom === d.id ? 'aria-current="page"' : ""}>${d.titre}</a>`).join("")}</nav>
  <div class="legende">${["nv", "tr", "ec", "ac", "co"].map(st => `<span class="puce ${STATUTS[st].classe}">${STATUTS[st].nom}</span>`).join("")}</div>
  ${doms.map(d => `<section class="dom-carte">
    <h2><span class="niveau-scol">${NOM_NIVEAU[d.niveau] || d.niveau}</span> ${d.titre}</h2>
    <p class="intro">${d.resume}</p>
    <ol class="carte">${d.capacites.map((id, i) => {
      const c = capParId(id), s = S.caps[id];
      return `<li><a href="#/cap/${id}" class="carte-cap ${STATUTS[statut(id)].classe}">
        <span class="rang">${i + 1}</span>
        <span class="corps"><strong>${c.titre}</strong><span class="etat">${puce(id)}${aReviser(id) ? `<span class="puce st-rev">À réviser</span>` : ""}</span></span>
        ${jauge(s ? s.b : undefined)}</a></li>`;
    }).join("")}</ol>
    <div class="actions">${evalue(d) ? `<a class="btn secondaire" href="#/test/${d.id}">Refaire le test</a>` : `<a class="btn" href="#/test/${d.id}">Faire le point (${pluriel(d.capacites.length, "question")})</a>`}</div>
  </section>`).join("")}`;
};

/* ---------- Test de positionnement ---------- */
V.test = (z, idDom) => {
  const d = DOMAINES.find(x => x.id === idDom) || DOMAINES[0];
  z.innerHTML = `
  <div class="etroit">
    <p class="sur-titre">${NOM_NIVEAU[d.niveau] || d.niveau} · ${d.titre}</p><h1>Faire le point</h1>
    <p class="intro">${pluriel(d.capacites.length, "question")}, une par capacité. Il n'y a pas de note et pas de piège : réponds comme tu peux, sans calculatrice, avec un brouillon.</p>
    <ul class="prose">
      <li>Si tu ne sais pas, touche « Je ne sais pas » : c'est une information utile, pas un échec.</li>
      <li>Les réponses ne sont pas corrigées pendant le test : tu verras le bilan à la fin.</li>
      <li>Compte environ ${Math.max(5, Math.round(d.capacites.length * 1.5))} minutes.</li>
    </ul>
    ${aideClavier()}
    <h2>Ce que le test regarde</h2>
    <ol class="plan-serie">${d.capacites.map(id => `<li>${capParId(id).titre}</li>`).join("")}</ol>
    <div class="actions"><button class="btn grand" id="go">Commencer</button></div>
  </div>`;
  $("#go").onclick = () => deroulerTest(z, d);
};
/* Avancée d'une série : une ligne d'eau, un flotteur par question (coloré par le résultat quand il est connu). */
const avancee = (k, n, res = []) => `<div class="progression" role="progressbar" aria-label="Avancée" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${k}">${Array.from({ length: n }, (_, i) => `<i class="${i < k ? "fait " + (res[i] || "") : i === k ? "ici" : ""}"></i>`).join("")}</div>`;
function deroulerTest(z, d) {
  const r = Alea(graine()), ids = d.capacites, res = {};
  let k = 0;
  const suivante = () => {
    if (k >= ids.length) return bilanTest(z, d, res);
    const c = capParId(ids[k]), item = c.exos[0](r);
    z.innerHTML = `<div class="etroit">${avancee(k, ids.length)}
      <p class="sur-titre">Question ${k + 1} sur ${ids.length} · ${c.court}</p><div id="q"></div></div>`;
    Question($("#q"), item, { mode: "test", fin: ({ qualite }) => { res[c.id] = qualite; noter(c.id, qualite, "test"); k++; setTimeout(suivante, 250); } });
  };
  suivante();
}
function bilanTest(z, d, res) {
  S.test = aujourdhui(); sauver();
  const groupes = { franc: [], aide: [], echec: [] };
  d.capacites.forEach(id => groupes[res[id] || "echec"].push(id));
  const liste = ids => ids.map(id => `<li><a href="#/cap/${id}">${capParId(id).titre}</a></li>`).join("");
  const et = prochaineEtape();
  z.innerHTML = `<div class="etroit">
    <h1>Ton bilan</h1>
    <p class="intro">${groupes.franc.length === d.capacites.length ? "Tout est juste : impressionnant ! Les révisions des prochains jours vont confirmer tout ça." : groupes.franc.length ? `${pluriel(groupes.franc.length, "capacité")} déjà en place sur ${d.capacites.length}. Pour le reste, on va s'y mettre une capacité à la fois.` : "Tu sais maintenant par où commencer : on va s'y mettre une capacité à la fois."}</p>
    ${groupes.echec.length ? `<section class="bilan st-tr"><h2>À travailler</h2><ul>${liste(groupes.echec)}</ul></section>` : ""}
    ${groupes.aide.length ? `<section class="bilan st-ec"><h2>Presque : le calcul est juste, la présentation est à revoir</h2><ul>${liste(groupes.aide)}</ul></section>` : ""}
    ${groupes.franc.length ? `<section class="bilan st-ac"><h2>Acquis (à confirmer par une révision)</h2><ul>${liste(groupes.franc)}</ul></section>` : ""}
    <div class="actions fin"><a class="btn grand" href="${et.lien}">${et.bouton}</a><a class="btn secondaire" href="#/carte/${d.id}">Voir ma carte</a></div>
  </div>`;
}
const aideClavier = () => `<details class="aide-clavier"><summary>Comment écrire une réponse ?</summary>
  <ul><li>Fraction : tape <kbd>/</kbd> (par exemple 3/4), puis la flèche <kbd>→</kbd> pour sortir de la fraction.</li>
  <li>Puissance : tape <kbd>^</kbd> (par exemple x^2), puis <kbd>→</kbd>.</li>
  <li>Virgule : <kbd>,</kbd> ou <kbd>.</kbd> · Multiplication : <kbd>*</kbd> · Valider : <kbd>Entrée</kbd>.</li>
  <li>Sur téléphone ou tablette, un clavier mathématique s'ouvre quand tu touches la case réponse.</li></ul></details>`;

/* ---------- Une capacité ---------- */
V.cap = (z, id, onglet) => {
  const c = capParId(REMPLACEES[id] || id); if (!c) return V.carte(z); id = c.id;
  const b = niveau(id);
  onglet = onglet || (b === undefined || b < 1 ? "comprendre" : "entrainer");
  const ong = [["comprendre", "Comprendre"], ["guide", "Pas à pas"], ["entrainer", "S'entraîner"]];
  z.innerHTML = `
  <a class="retour" href="#/carte/${domaineDe(id).id}">Ma carte</a>
  <header class="tete-cap">
    <div><p class="sur-titre">${NOM_NIVEAU[domaineDe(id).niveau] || domaineDe(id).niveau} · ${domaineDe(id).titre}</p><h1>${c.titre}</h1>
    <p class="programme"><span class="etiquette-bo">Programme</span> ${rendre(c.bo)}</p></div>
    <div class="niveau-cap" id="niv">${jauge(b)}${puce(id)}<p>${messageNiveau(id)}</p></div>
  </header>
  <nav class="onglets" aria-label="Étapes">${ong.map(([o, t], i) => `<a href="#/cap/${id}/${o}" ${o === onglet ? 'aria-current="page"' : ""}><span>${i + 1}</span>${t}</a>`).join("")}</nav>
  <div id="vue-cap"></div>`;
  const zc = $("#vue-cap");
  if (onglet === "comprendre") comprendre(zc, c);
  else if (onglet === "guide") guide(zc, c);
  else entrainer(zc, c);
};
const majNiveau = id => { const n = $("#niv"); if (n) n.innerHTML = `${jauge(niveau(id))}${puce(id)}<p>${messageNiveau(id)}</p>`; };

function comprendre(z, c) {
  const f = c.fiche;
  z.innerHTML = `
  <div class="fiche">
    <section class="bloc essentiel"><h2>L'essentiel</h2><ul>${f.essentiel.map(t => `<li>${rendre(t)}</li>`).join("")}</ul></section>
    <section class="bloc methode"><h2>La méthode</h2><ol>${f.methode.map(t => `<li>${rendre(t)}</li>`).join("")}</ol></section>
    <section class="bloc piege"><h2>Le piège</h2><p>${rendre(f.piege)}</p></section>
    <section class="bloc exemple"><h2>Exemple résolu</h2><p class="enonce">${rendre(c.exemple.enonce)}</p>
      <ol class="etapes-ex"></ol><button class="btn secondaire" id="pas">Voir la première étape</button></section>
  </div>
  <div class="actions fin"><a class="btn" href="#/cap/${c.id}/guide">Essayer un exercice guidé</a></div>`;
  let k = 0;
  const ol = $(".etapes-ex", z), bt = $("#pas", z);
  bt.onclick = () => {
    ol.insertAdjacentHTML("beforeend", `<li>${rendre(c.exemple.etapes[k++])}</li>`);
    if (k >= c.exemple.etapes.length) { bt.remove(); ol.classList.add("complet"); }
    else bt.textContent = "Étape suivante";
  };
}

function guide(z, c) {
  const g = c.guide(Alea(graine()));
  z.innerHTML = `<div class="guide"><p class="enonce-guide">${rendre(g.enonce)}</p><ol class="pas-guide" id="pas"></ol><div id="fin-guide"></div></div>`;
  const ol = $("#pas", z);
  let k = 0, sansAide = true;
  const etape = () => {
    if (k >= g.etapes.length) {
      noter(c.id, "aide", "guide"); majNiveau(c.id);
      $("#fin-guide", z).innerHTML = `<div class="felicitations"><p><strong>Exercice terminé !</strong> Tu as fait tout le chemin. Maintenant, essaie seul : c'est là que la capacité se valide.</p>
        <div class="actions"><a class="btn" href="#/cap/${c.id}/entrainer">S'entraîner seul</a><button class="btn secondaire" id="autre">Un autre exercice guidé</button></div></div>`;
      $("#autre", z).onclick = () => guide(z, c);
      return;
    }
    const li = document.createElement("li"); ol.appendChild(li);
    Question(li, g.etapes[k], { mode: "etape", fin: ({ qualite }) => { if (qualite !== "franc") sansAide = false; k++; setTimeout(etape, 350); } });
  };
  etape();
}

function entrainer(z, c) {
  const r = Alea(graine());
  let dernier = -1, serie = [];
  z.innerHTML = `<div class="entrainement"><div class="bandeau-serie" id="serie" role="group" aria-label="Derniers résultats"></div><div id="exo"></div></div>`;
  const nouveau = () => {
    const ex = exosPour(c); let k; do k = Math.floor(r.reel() * ex.length); while (k === dernier && ex.length > 1);
    dernier = k;
    const item = ex[k](r), hote = $("#exo", z); hote.innerHTML = "";
    Question(hote, item, {
      mode: "entrainement",
      fin: ({ qualite }) => {
        const { avant, apres } = noter(c.id, qualite, "entrainement");
        serie = [...serie, qualite].slice(-8);
        $("#serie", z).innerHTML = serie.map(q => `<i class="r-${q}" title="${q === "franc" ? "Réussi du premier coup" : q === "aide" ? "Réussi avec de l'aide" : "Non réussi"}"></i>`).join("");
        majNiveau(c.id);
        let msg = "";
        if (apres > (avant === undefined ? -1 : avant) && apres === 3) msg = `<p class="cap-ok">🎉 Capacité <strong>acquise</strong> ! Elle reviendra en révision dans quelques jours pour bien l'ancrer.</p>`;
        else if (apres === 5 && avant === 4) msg = `<p class="cap-ok">🏆 Capacité <strong>consolidée</strong> !</p>`;
        else if (qualite === "echec") msg = `<p class="muet">Pas de souci : relis la correction, puis réessaie avec un nouvel exercice. ${c.id && avant !== undefined && avant <= 1 ? `La fiche <a href="#/cap/${c.id}/comprendre">Comprendre</a> peut aider.` : ""}</p>`;
        hote.insertAdjacentHTML("beforeend", `${msg}<div class="actions suite"><button class="btn" id="suivant">Exercice suivant</button></div>`);
        $("#suivant", z).focus(); $("#suivant", z).onclick = nouveau;
      }
    });
  };
  nouveau();
}

/* ---------- Séance du jour ---------- */
V.seance = z => {
  const ids = TOUTES(), r = Alea(graine());
  const dues = ids.filter(aReviser), encours = ids.filter(id => { const b = niveau(id); return b >= 1 && b <= 2; }), atrav = ids.filter(id => niveau(id) === 0);
  const plan = [...r.melange(dues).slice(0, 4), ...r.melange(encours).slice(0, 3), ...r.melange(atrav).slice(0, 2)].slice(0, 6);
  if (!DOMAINES.some(evalue)) {
    z.innerHTML = `<div class="etroit"><h1>Séance du jour</h1><p class="intro">La séance du jour mélange tes révisions et les capacités en cours. Commence par faire le point pour qu'elle soit adaptée à toi.</p><div class="actions"><a class="btn grand" href="#/test/calcul">Faire le point</a></div></div>`;
    return;
  }
  if (!plan.length) {
    const prochaine = ids.map(id => S.caps[id] && S.caps[id].next).filter(Boolean).sort()[0];
    z.innerHTML = `<div class="etroit"><h1>Séance du jour</h1><p class="intro">Rien à réviser aujourd'hui${prochaine ? ` : prochaine révision le ${dateFr(prochaine)}` : ""}. Tu peux entretenir tes automatismes avec une série rapide.</p><div class="actions"><a class="btn grand" href="#/flash">Série flash</a></div></div>`;
    return;
  }
  z.innerHTML = `<div class="etroit"><h1>Séance du jour</h1>
    <p class="intro">${pluriel(plan.length, "exercice")} : ${[dues.length ? `${pluriel(Math.min(4, dues.length), "révision")} de capacités acquises` : "", encours.length || atrav.length ? "des capacités en cours" : ""].filter(Boolean).join(", puis ")}. Réussir une révision du premier coup consolide la capacité.</p>
    <h2>Au programme</h2>
    <ol class="plan-serie">${plan.map(id => `<li class="${STATUTS[statut(id)].classe}">${capParId(id).titre}<span>${aReviser(id) ? "Révision" : STATUTS[statut(id)].nom}</span></li>`).join("")}</ol>
    ${aideClavier()}<div class="actions"><button class="btn grand" id="go">Commencer</button></div></div>`;
  $("#go").onclick = () => {
    let k = 0; const bilan = [];
    const suivante = () => {
      if (k >= plan.length) {
        z.innerHTML = `<div class="etroit"><h1>Séance terminée</h1><ul class="bilan-seance">${bilan.map(([id, q]) => `<li class="r-${q}"><a href="#/cap/${id}">${capParId(id).titre}</a> <span>${q === "franc" ? "réussi du premier coup" : q === "aide" ? "réussi avec de l'aide" : "à retravailler"}</span></li>`).join("")}</ul>
          <div class="actions fin"><a class="btn" href="#/carte">Voir ma carte</a><a class="btn secondaire" href="#/flash">Série flash</a></div></div>`;
        return;
      }
      const id = plan[k], c = capParId(id), ex = exosPour(c), item = ex[Math.floor(r.reel() * ex.length)](r);
      z.innerHTML = `<div class="etroit">${avancee(k, plan.length, bilan.map(b => b[1]))}
        <p class="sur-titre">Exercice ${k + 1} sur ${plan.length} · ${c.court} ${aReviser(id) ? `<span class="puce st-rev">Révision</span>` : ""}</p><div id="q"></div></div>`;
      Question($("#q"), item, {
        mode: "entrainement", fin: ({ qualite }) => {
          noter(id, qualite, "seance"); bilan.push([id, qualite]); k++;
          $("#q").insertAdjacentHTML("beforeend", `<div class="actions suite"><button class="btn" id="suivant">${k < plan.length ? "Exercice suivant" : "Voir le bilan"}</button></div>`);
          $("#suivant").focus(); $("#suivant").onclick = suivante;
        }
      });
    };
    suivante();
  };
};

/* ---------- Automatismes de seconde : séries flash ---------- */
const THEMES_FLASH = [{ id: "tout", titre: "Tout mélangé" }, ...FAMILLES.filter(f => f.gens.some(g => g.niv === 2)).map(f => ({ id: f.id, titre: f.titre }))];
const nbSeconde = id => FAMILLES.filter(f => id === "tout" || f.id === id).reduce((n, f) => n + f.gens.filter(g => g.niv === 2).length, 0);
V.flash = (z, themeDemande) => {
  S.flash.meilleurs = S.flash.meilleurs || {};
  const theme = THEMES_FLASH.some(t => t.id === themeDemande) ? themeDemande : (S.flash.theme || "tout"), record = theme === "tout" ? S.flash.meilleur : S.flash.meilleurs[theme];
  z.innerHTML = `<div class="etroit"><p class="sur-titre">Seconde · automatismes</p><h1>Série flash</h1>
    <p class="intro">10 questions courtes, sans calculatrice, corrigées aussitôt. Chaque erreur classique reçoit son explication. Choisis un thème ou mélange tout ; pour un sujet blanc au format de l'épreuve anticipée de première, va dans l'onglet <a href="#/bac">Bac</a>.</p>
    <h2 class="titre-reglage">Thème</h2>
    <div class="choix-dom choix-theme" role="radiogroup" aria-label="Thème de la série">${THEMES_FLASH.map(t => `<button type="button" role="radio" aria-checked="${t.id === theme}" data-theme="${t.id}">${t.titre}</button>`).join("")}</div>
    <p class="muet">${pluriel(nbSeconde(theme), "type de question", "types de questions")}, aux nombres tirés au hasard à chaque série.${record !== undefined && (theme !== "tout" || S.flash.n) ? ` Ton record${theme === "tout" ? "" : " sur ce thème"} : <strong>${record}/10</strong>.` : ""}</p>
    ${aideClavier()}<div class="actions"><button class="btn grand" id="go">Lancer la série</button></div>
    <h2>Ce que la série entraîne</h2>
    <p class="muet">La liste des automatismes du programme de seconde, à entretenir toute l'année : ils sont aussi évalués à l'épreuve anticipée de première.</p>
    <div class="programme-auto">${PROGRAMME_AUTOMATISMES.map(b => `<section><h3>${b.titre}</h3><ul>${b.items.map(t => `<li>${t}</li>`).join("")}</ul>
      <button type="button" class="btn lien" data-lancer="${b.familles.length === 1 ? b.familles[0] : b.familles.join(",")}">S'entraîner sur ce bloc</button></section>`).join("")}</div></div>`;
  z.querySelectorAll("[data-theme]").forEach(b => b.onclick = () => { S.flash.theme = b.dataset.theme; sauver(); V.flash(z, b.dataset.theme); });
  const lancer = familles => {
    const r = Alea(graine()), serie = composerSujet(r, "spe", 10, familles, "2"), t0 = Date.now(), res = [], cle = familles && familles.length === 1 ? familles[0] : (familles ? familles.join(",") : "tout");
    let k = 0, chrono;
    const suivante = () => {
      if (k >= serie.length) {
        clearInterval(chrono);
        const score = res.filter(x => x.q === "franc").length, duree = Math.round((Date.now() - t0) / 1000);
        S.flash.n++; if (cle === "tout") S.flash.meilleur = Math.max(S.flash.meilleur, score); else S.flash.meilleurs[cle] = Math.max(S.flash.meilleurs[cle] || 0, score); sauver();
        z.innerHTML = `<div class="etroit"><h1>${score}/10</h1><p class="intro">En ${Math.floor(duree / 60)} min ${String(duree % 60).padStart(2, "0")} s. ${score >= 8 ? "Excellent, tes automatismes sont solides." : score >= 5 ? "C'est en bonne voie : retravaille les points ci-dessous." : "Reprends les points ci-dessous un par un : c'est comme ça qu'on progresse."}</p>
          ${res.some(x => x.q !== "franc") ? `<h2>À revoir</h2><ul class="bilan-seance revoir">${res.filter(x => x.q !== "franc").map(x => `<li class="r-echec"><div class="revoir-q">${rendre(x.item.enonce.replace(/<svg[\s\S]*?<\/svg>|<table[\s\S]*?<\/table>/g, " (voir la figure)"))}</div>
            <div class="revoir-r"><span>Réponse :</span> ${texReponse(x.item.attendu)}${x.id ? ` · <a href="#/cap/${x.id}">Reprendre « ${capParId(x.id).court || capParId(x.id).titre} »</a>` : ""}</div></li>`).join("")}</ul>` : ""}
          <div class="actions fin"><button class="btn" id="encore">Une autre série</button><button class="btn secondaire" id="themes">Changer de thème</button></div></div>`;
        $("#encore").onclick = () => lancer(familles);
        $("#themes").onclick = () => V.flash(z);
        return;
      }
      const item = serie[k].item;
      z.innerHTML = `<div class="etroit">${avancee(k, serie.length, res.map(x => x.q))}
        <p class="sur-titre">Question ${k + 1} sur 10 · ${FAMILLES.find(f => f.id === serie[k].famille).titre} <span class="chrono" id="chrono-flash"></span></p><div id="q"></div></div>`;
      // Le chronomètre ne met à jour que son propre affichage et s'arrête dès qu'on quitte la série
      // (sinon il continuait d'écrire dans le chronomètre de l'épreuve d'automatismes).
      const c = $("#chrono-flash", z);
      const tic = () => { if (!c.isConnected) return clearInterval(chrono); const s = Math.round((Date.now() - t0) / 1000); c.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
      tic(); clearInterval(chrono); clearInterval(copieEnCours); chrono = copieEnCours = setInterval(tic, 1000);
      Question($("#q"), item, {
        mode: "flash", fin: ({ qualite }) => {
          res.push({ id: serie[k].cap, fam: serie[k].famille, item, q: qualite }); k++;
          $("#q").insertAdjacentHTML("beforeend", `<div class="actions suite"><button class="btn" id="suivant">${k < serie.length ? "Question suivante" : "Résultat"}</button></div>`);
          $("#suivant").focus(); $("#suivant").onclick = suivante;
        }
      });
    };
    suivante();
  };
  $("#go").onclick = () => lancer(theme === "tout" ? null : [theme]);
  z.querySelectorAll("[data-lancer]").forEach(b => b.onclick = () => lancer(b.dataset.lancer.split(",")));
};

/* ---------- Épreuve anticipée : automatismes (questions à réponses courtes) ---------- */
const reglagesDefaut = p => ({ profil: p, n: PROFILS[p].questions, minutes: PROFILS[p].minutes, familles: [], niveau: "tous" });
const famillesDuNiveau = niv => FAMILLES.filter(f => f.gens.some(g => niv === "tous" || String(g.niv) === niv)).map(f => f.id);
let copieEnCours = null;                    // minuterie de l'épreuve en cours
V.bac = z => {
  const R = Object.assign(reglagesDefaut(PROFIL_NIVEAU[niveauCourant()] || "spe"), S.bac && S.bac.reglages);
  const tout = !R.familles.length;
  z.innerHTML = `<div class="etroit">
    <p class="sur-titre">Première · Spécialité, maths spécifiques ou voie technologique</p>
    <h1>Épreuve anticipée&nbsp;: automatismes</h1>
    <p class="intro">Un sujet de questions à réponses courtes, tiré au hasard, au format de la première partie de l'épreuve (note de service du 11 septembre 2026) : <strong>sans calculatrice</strong>, sans correction pendant l'épreuve, notée sur 6 points. Par défaut, le sujet reprend le format de juin 2026 : 8 questions en voie générale, 12 en voie technologique.</p>
    <form id="reglages" class="reglages">
      <fieldset><legend>Ton enseignement de mathématiques</legend>
        <div class="profils">${Object.entries(PROFILS).map(([k, p]) => `<label class="profil-choix"><input type="radio" name="profil" value="${k}" ${R.profil === k ? "checked" : ""}><span><strong>${p.court}</strong><small>${p.detail}</small><small>Par défaut : ${p.questions} questions, ${p.minutes} min</small></span></label>`).join("")}</div>
      </fieldset>
      <fieldset><legend>Niveau des automatismes</legend>
        <div class="niveaux">${Object.entries(NIVEAUX).map(([k, t]) => `<label class="case"><input type="radio" name="niveau" value="${k}" ${R.niveau === k ? "checked" : ""}> <span>${t}</span></label>`).join("")}</div>
        <p class="muet">L'épreuve porte sur les automatismes de première <em>et</em> sur ceux de seconde, que les programmes de première demandent d'entretenir.</p>
      </fieldset>
      <fieldset><legend>Nombre de questions</legend>
        <div class="compteur"><button type="button" class="btn secondaire mini" data-n="-1" aria-label="Une question de moins">−</button><input id="nq" type="number" min="5" max="30" value="${R.n}" inputmode="numeric" aria-label="Nombre de questions"><button type="button" class="btn secondaire mini" data-n="1" aria-label="Une question de plus">+</button><span class="muet">de 5 à 30</span></div>
      </fieldset>
      <fieldset><legend>Types d'automatismes</legend>
        <label class="case"><input type="checkbox" id="tout" ${tout ? "checked" : ""}> <span><strong>Tout mélangé</strong>, comme le jour de l'épreuve</span></label>
        <div class="familles">${FAMILLES.map(f => `<label class="case fam"><input type="checkbox" name="fam" value="${f.id}" ${tout || R.familles.includes(f.id) ? "checked" : ""}> <span><strong>${f.titre}</strong><small>${f.resume}</small></span></label>`).join("")}</div>
      </fieldset>
      <fieldset><legend>Temps</legend>
        <select id="duree" aria-label="Durée de l'épreuve">${[0, 5, 10, 15, 20, 25, 30, 40, 50, 60].map(m => `<option value="${m}" ${R.minutes === m ? "selected" : ""}>${m ? m + " minutes" : "Sans limite de temps"}</option>`).join("")}</select>
        <p class="muet" id="rythme"></p>
      </fieldset>
      <div class="actions"><button class="btn grand" type="submit">Commencer l'épreuve</button><button class="btn lien" type="button" id="officiel">Revenir au format par défaut</button></div>
      <details class="papier-reglage"><summary>Version papier, pour la classe</summary>
        <p class="muet">Avec les réglages ci-dessus, Tremplin tire un ou plusieurs sujets différents (A, B, C…) et leurs corrigés, prêts à imprimer.</p>
        <div class="actions"><label for="variantes" class="en-ligne">Sujets différents</label><select id="variantes">${[1, 2, 3, 4].map(n => `<option value="${n}" ${n === 2 ? "selected" : ""}>${n}</option>`).join("")}</select>
        <label class="case"><input type="checkbox" id="avec-corrige" checked> <span>avec le corrigé</span></label>
        <button class="btn secondaire" type="button" id="papier">Préparer la version papier</button></div>
      </details>
    </form>
    ${S.bac && S.bac.dernier ? `<p class="muet">Dernière épreuve : ${S.bac.dernier.s}/${S.bac.dernier.n} (${PROFILS[S.bac.dernier.p].court}, le ${dateFr(S.bac.dernier.d)}).</p>` : ""}
  </div>`;
  const f = $("#reglages", z), nq = $("#nq", z);
  const lire = () => ({ profil: f.profil.value, niveau: f.niveau.value, n: Math.max(5, Math.min(30, +nq.value || 5)), minutes: +$("#duree", z).value, familles: $("#tout", z).checked ? [] : $$('[name="fam"]:checked', z).map(c => c.value) });
  const majFamilles = () => { const ok = famillesDuNiveau(f.niveau.value); $$('[name="fam"]', z).forEach(c => { c.disabled = !ok.includes(c.value); c.closest("label").classList.toggle("eteint", c.disabled); }); };
  const rythme = () => { const r = lire(); $("#rythme", z).textContent = r.minutes ? `Soit environ ${txtDec(Q(Math.round(60 * r.minutes / r.n), 60))} min par question.` : "Le chronomètre affichera le temps passé."; };
  f.addEventListener("change", ev => {
    if (ev.target.name === "profil") { const d = reglagesDefaut(ev.target.value); nq.value = d.n; $("#duree", z).value = d.minutes; }
    if (ev.target.name === "niveau") majFamilles();
    if (ev.target.id === "tout") $$('[name="fam"]', z).forEach(c => { c.checked = ev.target.checked; });
    if (ev.target.name === "fam") { const cs = $$('[name="fam"]', z); if (!cs.some(c => c.checked)) ev.target.checked = true; $("#tout", z).checked = cs.every(c => c.checked); }
    rythme();
  });
  nq.addEventListener("input", rythme);
  $$("[data-n]", z).forEach(b => b.onclick = () => { nq.value = Math.max(5, Math.min(30, (+nq.value || 5) + +b.dataset.n)); rythme(); });
  $("#officiel", z).onclick = () => { const d = reglagesDefaut(f.profil.value); nq.value = d.n; $("#duree", z).value = d.minutes; $("#tout", z).checked = true; $$('[name="fam"]', z).forEach(c => { c.checked = true; }); f.niveau.value = "tous"; majFamilles(); rythme(); };
  $("#papier", z).onclick = () => { const r = lire(); S.bac = Object.assign(S.bac || {}, { reglages: r }); sauver(); papier(z, r, +$("#variantes", z).value, $("#avec-corrige", z).checked); };
  f.onsubmit = ev => { ev.preventDefault(); const r = lire(); if (r.familles.length && !r.familles.some(id => famillesDuNiveau(r.niveau).includes(id))) r.familles = []; S.bac = Object.assign(S.bac || {}, { reglages: r }); sauver(); epreuve(z, r); };
  majFamilles(); rythme();
};
function epreuve(z, R) {
  const r = Alea(graine()), sujet = composerSujet(r, R.profil, R.n, R.familles, R.niveau || "tous"), t0 = Date.now(), fin = R.minutes ? t0 + R.minutes * 60000 : 0;
  const nomsFam = [...new Set(sujet.map(q => q.famille))].map(id => FAMILLES.find(f => f.id === id).titre.toLowerCase());
  z.innerHTML = `<div class="etroit copie">
    <div class="barre-copie"><span><strong>${PROFILS[R.profil].court}</strong> · ${R.n} questions${R.niveau && R.niveau !== "tous" ? ` · ${R.niveau === "2" ? "seconde" : "première"}` : ""}</span><span class="chrono-copie" id="chrono" role="timer" aria-live="off"></span><button class="btn" id="rendre">Rendre ma copie</button></div>
    <h1>Automatismes</h1>
    <p class="consigne">Calculatrice interdite. Aucune justification n'est demandée : écris seulement le résultat. Tu peux répondre dans l'ordre que tu veux et revenir sur une question.${R.familles.length ? ` Thèmes : ${nomsFam.join(", ")}.` : ""}</p>
    <ol class="liste-copie" id="liste"></ol>
    <div class="actions fin"><button class="btn grand" id="rendre2">Rendre ma copie</button></div>
  </div>`;
  const qs = sujet.map((q, i) => { const li = document.createElement("li"); li.innerHTML = `<p class="num-q">Question ${i + 1}</p>`; $("#liste", z).appendChild(li); return Question(li, q.item, { mode: "copie" }); });
  const c = $("#chrono", z), minuterie = { id: null };
  const tic = () => {
    if (!c.isConnected) return clearInterval(minuterie.id);
    const ms = fin ? fin - Date.now() : Date.now() - t0, s = Math.max(0, Math.round(ms / 1000));
    c.textContent = `${fin ? "Reste " : ""}${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    c.classList.toggle("urgent", !!fin && s <= 60);
    if (fin && s <= 0) rendre(true);
  };
  let rendue = false;
  const rendre = (temps) => {
    if (rendue) return; rendue = true; clearInterval(copieEnCours);
    try { if (window.mathVirtualKeyboard) mathVirtualKeyboard.hide(); } catch (e) { /* rien */ }
    const etats = qs.map(q => q.corriger()), justes = etats.filter(e => e === "juste").length, duree = Math.round((Date.now() - t0) / 1000);
    const exacte = Q(6 * justes, R.n), note = qEstDecimal(exacte) && (100 % exacte.d === 0) ? exacte : Q(Math.round(4 * qVal(exacte)), 4);
    S.bac = Object.assign(S.bac || {}, { n: ((S.bac && S.bac.n) || 0) + 1, dernier: { p: R.profil, s: justes, n: R.n, d: aujourdhui() } }); sauver();
    const aRevoir = fichesPour(sujet.filter((q, i) => etats[i] !== "juste" && q.cap).map(q => q.cap), R.profil);
    const bilan = document.createElement("section"); bilan.className = "bilan-copie";
    bilan.innerHTML = `<h2>${temps ? "Temps écoulé ! " : ""}${justes}/${R.n} réponses justes</h2>
      <p class="note-bac"><strong>${txtDec(note)}</strong> / 6 points${qEq(note, exacte) ? "" : " (arrondi au quart de point)"}</p>
      <p class="muet">Durée : ${Math.floor(duree / 60)} min ${String(duree % 60).padStart(2, "0")} s. Le détail et la correction de chaque question sont ci-dessous.</p>
      ${aRevoir.length ? `<p>À retravailler sur Tremplin : ${aRevoir.map(id => `<a href="#/cap/${id}">${capParId(id).court}</a>`).join(" · ")}</p>` : ""}
      <div class="actions"><button class="btn" id="encore">Un nouveau sujet, mêmes réglages</button><a class="btn secondaire" href="#/bac">Changer les réglages</a></div>`;
    $(".barre-copie", z).replaceWith(bilan);
    $$("#rendre2", z).forEach(b => b.closest(".actions").remove());
    $("#encore", z).onclick = () => epreuve(z, R);
    window.scrollTo(0, 0);
  };
  $("#rendre", z).onclick = () => rendre(false); $("#rendre2", z).onclick = () => rendre(false);
  clearInterval(copieEnCours); copieEnCours = minuterie.id = setInterval(tic, 1000); tic();
}

/* Version papier : n sujets différents, puis leurs corrigés. Les zones de réponse sont des lignes à remplir. */
function papier(z, R, n, avecCorrige) {
  const r = Alea(graine()), L = "ABCDEFGH", sujets = Array.from({ length: n }, () => composerSujet(r, R.profil, R.n, R.familles, R.niveau || "tous"));
  const entete = (k, corr) => `<header class="tete-feuille"><p class="titre-feuille">Épreuve anticipée de mathématiques · Automatismes${corr ? " · Corrigé" : ""}</p>
    <p><strong>Sujet ${L[k]}</strong> · ${PROFILS[R.profil].court} · ${R.n} questions${R.minutes ? ` · ${R.minutes} min` : ""} · calculatrice interdite</p>
    ${corr ? "" : `<p class="identite">Nom : <span></span> Prénom : <span></span> Classe : <span class="court"></span></p>`}</header>`;
  const rep = att => att.type === "intervalle" ? "S = ............................" : att.type === "solutions" ? "S = { ........................ }" : `${att.prefixe ? formule(att.prefixe) : "Réponse :"} ........................${att.suffixe ? formule(att.suffixe) : ""}`;
  z.innerHTML = `<div class="barre-papier"><button class="btn" id="imprimer">Imprimer</button><button class="btn secondaire" id="retirer">Nouveaux tirages</button><a class="btn lien" href="#/bac">Retour aux réglages</a>
      <p class="muet">${pluriel(n, "sujet")} de ${R.n} questions${avecCorrige ? ", suivis des corrigés" : ""}. En général, un sujet de 8 questions tient sur une page (deux pages à partir de 12 questions).</p></div>
    ${sujets.map((sj, k) => `<section class="feuille">${entete(k, false)}
      <p class="consigne-papier">Aucune justification n'est demandée. Écrire seulement le résultat sur la ligne prévue.</p>
      <ol class="questions-papier">${sj.map(q => `<li><div class="enonce">${rendre(q.item.enonce)}</div><p class="ligne-rep">${rep(q.item.attendu)}</p></li>`).join("")}</ol></section>`).join("")}
    ${avecCorrige ? sujets.map((sj, k) => `<section class="feuille corrige">${entete(k, true)}
      <ol class="questions-papier">${sj.map(q => `<li><p class="rep-attendue"><strong>Réponse :</strong> ${texReponse(q.item.attendu)}</p><div class="detail">${rendre(q.item.correction || "")}</div></li>`).join("")}</ol></section>`).join("") : ""}`;
  $("#imprimer", z).onclick = () => window.print();
  $("#retirer", z).onclick = () => papier(z, R, n, avecCorrige);
  window.scrollTo(0, 0);
}

/* ---------- Profil ---------- */
V.profil = z => {
  const ids = TOUTES(), acquis = ids.filter(id => niveau(id) >= 3).length;
  z.innerHTML = `<div class="etroit">
    <h1>Mon profil</h1>
    <p class="intro">${pluriel(S.total, "exercice")} fait${S.total > 1 ? "s" : ""} · ${pluriel(acquis, "capacité")} acquise${acquis > 1 ? "s" : ""} · meilleur score d'automatismes : ${S.flash.meilleur}/10</p>
    <label for="pseudo">Prénom et initiale du nom</label>
    <input id="pseudo" type="text" maxlength="30" autocomplete="off" value="${esc(S.pseudo)}" placeholder="Léa M.">
    <label for="classe">Classe</label>
    <input id="classe" type="text" maxlength="12" autocomplete="off" value="${esc(S.classe)}" placeholder="2DE4">
    <h2>Envoyer ma progression à mon professeur</h2>
    <p class="prose">Le code résume ton niveau dans chaque capacité. Envoie-le par l'ENT ou par message : ton professeur le colle dans son tableau de classe.</p>
    <div class="actions"><button class="btn" id="code">Code pour mon professeur</button></div>
    <div id="zone-code" hidden><textarea id="txt-code" readonly rows="3" class="code-prof"></textarea>
      <div class="actions"><button class="btn secondaire" id="copier">Copier</button>${navigator.share ? `<button class="btn secondaire" id="partager">Envoyer…</button>` : ""}</div><p id="etat-code" class="muet" aria-live="polite"></p></div>
    <h2>Sauvegarde</h2>
    <p class="prose">Ta progression reste dans ce navigateur. Pour la retrouver sur un autre appareil (ou si le navigateur est nettoyé), enregistre un fichier puis restaure-le.</p>
    <div class="actions"><button class="btn secondaire" id="exp">Enregistrer ma progression</button><label class="btn secondaire" for="imp">Restaurer un fichier</label><input type="file" id="imp" accept=".json,application/json" class="sr"></div>
    <p id="etat-sauv" class="muet" aria-live="polite"></p>
    <details class="danger-zone"><summary>Tout recommencer</summary><p>Efface toute ta progression de ce navigateur.</p><button class="btn lien danger" id="raz">Effacer ma progression</button></details>
  </div>`;
  $("#pseudo").oninput = e => { S.pseudo = e.target.value.trim(); sauver(); };
  $("#classe").oninput = e => { S.classe = normClasse(e.target.value); sauver(); };
  $("#classe").onblur = e => { e.target.value = S.classe; };
  $("#code").onclick = () => {
    if (!S.pseudo) { $("#pseudo").focus(); $("#etat-code").textContent = ""; $("#zone-code").hidden = false; $("#etat-code").textContent = "Indique d'abord ton prénom et l'initiale de ton nom."; $("#txt-code").value = ""; return; }
    const code = `${S.pseudo} : ${coderBilan(S, aujourdhui())}`;
    $("#zone-code").hidden = false; $("#txt-code").value = code; $("#txt-code").select(); $("#etat-code").textContent = "";
  };
  $("#copier") && ($("#copier").onclick = () => { const t = $("#txt-code").value; if (!t) return; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => $("#etat-code").textContent = "Code copié : colle-le dans un message à ton professeur.").catch(() => { $("#txt-code").select(); document.execCommand("copy"); $("#etat-code").textContent = "Code copié."; }); });
  if ($("#partager")) $("#partager").onclick = () => { const t = $("#txt-code").value; if (t) navigator.share({ title: "Tremplin, ma progression", text: t }).catch(() => {}); };
  $("#exp").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ site: "tremplin", date: new Date().toISOString(), etat: S })], { type: "application/json" }));
    a.download = `tremplin-${(S.pseudo || "progression").replace(/[^A-Za-zÀ-ÿ0-9-]+/g, "-")}-${aujourdhui()}.json`; a.click();
    S.sauvegarde = S.total; sauver(); $("#etat-sauv").textContent = "Fichier enregistré dans tes téléchargements.";
  };
  $("#imp").onchange = ev => {
    const f = ev.target.files[0]; if (!f) return;
    const l = new FileReader();
    l.onload = () => { try { const o = JSON.parse(l.result); if (o.site !== "tremplin" || !o.etat || !o.etat.caps) throw 0; S = Object.assign(etatVide(), o.etat); sauver(); V.profil(z); $("#etat-sauv").textContent = "Progression restaurée."; } catch (e) { $("#etat-sauv").textContent = "Ce fichier n'est pas une sauvegarde de Tremplin."; } };
    l.readAsText(f); ev.target.value = "";
  };
  $("#raz").onclick = ev => {
    const b = ev.target; if (!b.dataset.sur) { b.dataset.sur = "1"; b.textContent = "Confirmer : tout effacer"; return; }
    const { pseudo, classe, devoirs } = S; S = etatVide(); S.pseudo = pseudo; S.classe = classe; if (devoirs) S.devoirs = devoirs; sauver(); V.profil(z);
  };
};

/* ---------- Routeur ---------- */
function aller() {
  clearInterval(copieEnCours);
  const z = $("#app"), [page, a, b] = location.hash.replace(/^#\/?/, "").split("/");
  try { if (window.mathVirtualKeyboard) mathVirtualKeyboard.hide(); } catch (e) { /* rien */ }
  $$(".menu a").forEach(l => l.toggleAttribute("aria-current", l.dataset.nav === page || ((page === "cap" || page === "capacites" || page === "devoir") && l.dataset.nav === "carte") || ((page === "epreuve2" || page === "terminale") && l.dataset.nav === "bac")));
  if (page === "carte") V.carte(z, a);
  else if (page === "test") V.test(z, a);
  else if (page === "cap") V.cap(z, a, b);
  else if (page === "seance") V.seance(z);
  else if (page === "flash") V.flash(z);
  else if (page === "profil") V.profil(z);
  else if (page === "bac") V.bac(z);
  else if (page === "capacites") V.capacites(z);
  else if (page && page !== "accueil" && typeof V[page] === "function") V[page](z, a, b);   // pages ajoutées par d'autres fichiers (devoir, bilan)
  else V.accueil(z);
  const titre = $("h1", z); document.title = (titre && page ? titre.textContent.replace(/\s+/g, " ").trim() + " · " : "") + "Tremplin";
  window.scrollTo(0, 0);
  if (page) z.focus({ preventScroll: true });
}
document.addEventListener("DOMContentLoaded", () => {
  const p = new URLSearchParams(location.search).get("classe");
  if (p && normClasse(p)) { S.classe = normClasse(p); sauver(); }
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
  window.addEventListener("hashchange", aller);
  // Un lien vers la page déjà affichée (par exemple « Bac 1re » pendant une épreuve) la recharge.
  document.addEventListener("click", ev => { const a = ev.target.closest('a[href^="#/"]'); if (a && a.getAttribute("href") === location.hash) { ev.preventDefault(); aller(); } });
  majPastille();
  aller();
});
