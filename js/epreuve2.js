"use strict";
/* Exercices à plusieurs questions enchaînées (problemes.js), pour deux examens :
   - première : deuxième partie de l'épreuve anticipée (#/epreuve2), sans calculatrice, deux ou trois exercices (14 points) ;
   - terminale : épreuve écrite de spécialité et options (#/terminale), calculatrice autorisée, exercices de 5 points.
   Page d'accueil de l'examen : choix de l'enseignement, sujet blanc, version papier, liste des exercices.
   #/<route>/<id> : un exercice en entraînement, question par question, avec indices et corrections. */

const EXAMENS = {
  premiere: {
    route: "epreuve2", cle: "profil2", dernier: "dernier2", nb: 2, total: 14, calc: false,
    profils: PROFILS, defaut: () => (S.bac && S.bac.profil2) || PROFIL_NIVEAU[niveauCourant()] || (S.bac && S.bac.reglages && S.bac.reglages.profil) || "spe",
    surTitre: "Première · épreuve anticipée de mathématiques", titre: "Deuxième partie : exercices", nomSujet: "Sujet blanc de deuxième partie", feuille: "Épreuve anticipée de mathématiques · Deuxième partie",
    intro: "La deuxième partie est notée sur <strong>14 points</strong> : deux ou trois exercices indépendants, à plusieurs questions qui s'enchaînent, <strong>sans calculatrice</strong> (une aide au calcul est donnée quand il le faut). Sur ta copie, chaque réponse doit être justifiée ; la qualité de la rédaction (langue, raisonnement, vocabulaire) compte pour 2 points sur les 20 de l'épreuve. Ici, Tremplin vérifie tes résultats, question par question.",
    sujet: "Deux ou trois exercices tirés au hasard (7 + 7, 5 + 5 + 4, 6 + 4 + 4… comme dans les sujets de 2026), 14 points en tout. Tu réponds à tout, puis tu rends ta copie : correction et note sur 14.",
    consigne: "Calculatrice interdite. Les exercices sont indépendants ; dans un exercice, tu peux utiliser le résultat d'une question précédente, même si tu ne l'as pas trouvé. Sur une vraie copie, chaque réponse serait justifiée."
  },
  terminale: {
    route: "terminale", cle: "profilT", dernier: "dernierT", nb: 2, total: 10, calc: true,
    profils: { tspe: { court: "Spécialité", detail: "Épreuve écrite de terminale" }, tcomp: { court: "Maths complémentaires", detail: "Option de terminale", option: true }, texp: { court: "Maths expertes", detail: "Option de terminale", option: true } },
    defaut: () => (S.bac && S.bac.profilT) || { "Maths expertes": "texp", "Maths complémentaires": "tcomp" }[niveauCourant()] || "tspe",
    surTitre: "Terminale · vers l'épreuve écrite", titre: "Exercices de terminale", nomSujet: "Sujets blancs", feuille: "Mathématiques · Terminale · Exercices",
    intro: "L'épreuve écrite de spécialité dure <strong>4 heures</strong> : quatre exercices indépendants, de 4 à 8 points chacun, dont les questions s'enchaînent. Le sujet précise si la <strong>calculatrice est autorisée</strong> ; ici, elle l'est. Sur ta copie, chaque réponse doit être justifiée ; la qualité de la rédaction (langue, raisonnement, vocabulaire) compte pour 2 points sur 20 à l'écrit de spécialité. Ici, Tremplin vérifie tes résultats, question par question.",
    introOption: "Cette option est évaluée <strong>en classe</strong> : elle n'a pas d'épreuve finale au bac. Ces exercices de 5 points, dont les questions s'enchaînent, servent à t'entraîner aux contrôles et à la rédaction. La <strong>calculatrice est autorisée</strong>. Sur ta copie, chaque réponse doit être justifiée. Ici, Tremplin vérifie tes résultats, question par question.",
    sujetOption: "Deux exercices tirés au hasard, 5 points chacun, à faire en 2 heures environ. Tu réponds à tout, puis tu rends ta copie : correction et note sur 10.",
    sujet: "Demi-sujet : deux exercices tirés au hasard, 5 points chacun, à faire en 2 heures environ. Tu réponds à tout, puis tu rends ta copie : correction et note sur 10.",
    complet: { nb: 4, profils: ["tspe"], bouton: "Sujet complet : 4 exercices, 4 heures", texte: "Le sujet complet compte quatre exercices de 5 points, un par grand thème (probabilités, géométrie dans l'espace, étude de fonction, suites ou équations différentielles), noté sur 20. À l'épreuve, le nombre de points varie d'un exercice à l'autre." },
    consigne: "Calculatrice autorisée. Les exercices sont indépendants ; dans un exercice, tu peux utiliser le résultat d'une question précédente, même si tu ne l'as pas trouvé. Sur une vraie copie, chaque réponse serait justifiée. Donne les valeurs arrondies quand l'énoncé le demande."
  }
};
const examenDe = p => p.profils.some(k => k in EXAMENS.terminale.profils) ? EXAMENS.terminale : EXAMENS.premiere;
/* Maths expertes et complémentaires n'ont pas d'épreuve finale : on y parle d'exercices « de type bac ». */
const nomExosBac = id => /expertes|complémentaires/.test(domaineDe(id).niveau) ? "Exercices de type bac" : "Exercices de bac";
/* Exercices longs (bac) qui travaillent une capacité : ceux du profil de l'élève d'abord. */
let CAPS_PB = null;                       // capacités travaillées par chaque exercice (liste + questions d'un tirage)
function exercicesBac(id) {
  if (!CAPS_PB) CAPS_PB = new Map(PROBLEMES.map(p => { let qs = []; try { qs = p.gen(Alea(1)).questions.map(q => q.cap); } catch (e) {} return [p, new Set([...p.caps, ...qs])]; }));
  const l = PROBLEMES.filter(p => CAPS_PB.get(p).has(id));
  const mien = p => { const ex = examenDe(p), pr = ex.defaut(); return p.profils.includes(pr) ? 0 : 1; };
  return l.map(p => ({ p, k: mien(p) })).sort((a, b) => a.k - b.k).map(x => x.p);
}
const lienBac = p => `<a href="#/${examenDe(p).route}/${p.id}">${p.titre}</a> <span class="muet">(${examenDe(p) === EXAMENS.terminale ? "terminale" : "1<sup>re</sup>"}, ${p.points} pts)</span>`;
const navBac = actif => `<nav class="onglets-bac" aria-label="Épreuves"><a href="#/bac" ${actif === 1 ? 'aria-current="page"' : ""}><span>1</span>Automatismes <small>1<sup>re</sup> · 6 points</small></a><a href="#/epreuve2" ${actif === 2 ? 'aria-current="page"' : ""}><span>2</span>Exercices <small>1<sup>re</sup> · 14 points</small></a><a href="#/terminale" ${actif === 3 ? 'aria-current="page"' : ""}><span>T</span>Terminale <small>exercices</small></a><a href="#/grandoral" ${actif === 4 ? 'aria-current="page"' : ""}><span>O</span>Grand oral <small>terminale</small></a></nav>`;
const navEx = ex => navBac(ex === EXAMENS.terminale ? 3 : 2);
const boiteContexte = g => `<div class="contexte-pb">${rendre(g.contexte)}</div>${g.aide ? `<p class="aide-calcul"><strong>Aide au calcul</strong> ${rendre(g.aide)}</p>` : ""}`;
/* Capacités à retravailler proposées à un élève : seulement celles de son parcours et des années précédentes
   (un exercice commun à la spécialité et aux maths complémentaires peut mobiliser une capacité de spécialité). */
const NIVEAUX_PROFIL = {
  spe: ["Seconde", "Première"], spec: ["Seconde", "Première spécifique"], techno: ["Seconde", "Première techno"],
  tspe: ["Seconde", "Première", "Terminale"], texp: ["Seconde", "Première", "Terminale", "Maths expertes"], tcomp: ["Seconde", "Première", "Maths complémentaires"]
};
const EQUIVALENTES = {
  "suites-arith": "suites-modeles", "suites-geo": "suites-modeles", "suites-modeles": "suites-geo", "probas-totales": "proba-cond", "bernoulli-repetition": "probas-totales",
  "variables-aleatoires": "va-techno", "va-techno": "variables-aleatoires", "derivees": "derivee-polynome", "variations-derivee": "derivee-polynome", "derivee-polynome": "derivees", "somme-va": "loi-binomiale"
};
const dansParcours = (id, prof) => !!capParId(id) && DOMAINES.some(d => NIVEAUX_PROFIL[prof].includes(d.niveau) && d.capacites.includes(id));
/* Fiches du parcours pour une liste de capacités : la capacité elle-même, sinon la fiche équivalente, sinon rien. */
const fichesPour = (ids, prof) => [...new Set(ids.map(id => dansParcours(id, prof) ? id : EQUIVALENTES[id]).filter(id => id && dansParcours(id, prof)))];
const profilPour = p => { const d = examenDe(p).defaut(); return p.profils.includes(d) ? d : p.profils[0]; };
const pointsQ = (p, g) => Q(p.points, g.questions.length);
const arrondiQuart = v => Math.round(v * 4) / 4;
const noteTxt = v => txtDec(Q(Math.round(arrondiQuart(v) * 4), 4));

{
  const bacAvant = V.bac;
  V.bac = z => {
    bacAvant(z);
    const ref = z.querySelector(".etroit > .sur-titre") || z.querySelector("h1"); if (ref) ref.insertAdjacentHTML("beforebegin", navBac(1));
  };
}

/* Thèmes du filtre, d'après les capacités travaillées ; un exercice peut avoir plusieurs thèmes. */
const THEMES_PB = [
  ["Suites", ["suites-geo", "suites-arith", "suites-modeles", "suites-calcul", "suites-sens", "recurrence", "limites-suites"]],
  ["Second degré", ["discriminant", "forme-canonique", "factorisation-trinome", "signe-trinome", "degre2-factorise"]],
  ["Dérivation", ["nombre-derive", "derivees", "variations-derivee", "derivee-polynome", "derivee-composee"]],
  ["Exponentielle", ["exponentielle", "fonction-exp-ax"]], ["Logarithme", ["logarithme"]],
  ["Limites, convexité", ["limites-fonctions", "convexite", "continuite-tvi"]],
  ["Trigonométrie", ["trigonometrie", "trigo-fonctions"]],
  ["Intégrales", ["primitives", "integrales"]], ["Équations différentielles", ["equations-diff"]],
  ["Géométrie", ["vecteurs", "milieu-distance", "produit-scalaire", "vecteur-normal", "cercles"]],
  ["Espace", ["vecteurs-espace", "plans-espace"]],
  ["Probabilités", ["probas-totales", "variables-aleatoires", "va-techno", "bernoulli-repetition", "proba-cond", "croises", "loi-binomiale", "somme-va", "denombrement", "lois-discretes", "lois-densite"]],
  ["Évolutions, statistiques", ["evolutions", "indices", "proportions", "indicateurs", "ajustement-affine", "ajustement-exponentiel"]],
  ["Nombres complexes", ["complexes-algebrique", "complexes-module", "complexes-equations"]],
  ["Arithmétique", ["congruences", "pgcd-bezout", "premiers"]],
  ["Matrices, graphes", ["matrices", "graphes", "markov"]]];
let filtrePb = "";                        // gardé pendant la visite, d'une page à l'autre
/* Trace d'un exercice de bac terminé : nombre de fois, meilleure note, date. */
function noterPb(p, pts) {
  S.pbs = S.pbs || {}; const a = S.pbs[p.id] || { n: 0, m: 0 };
  S.pbs[p.id] = { n: a.n + 1, m: Math.max(a.m, Math.round(pts * 100) / 100), d: aujourdhui() }; sauver();
}
function pageExamen(z, ex, id) {
  if (id) return exercicePb(z, PROBLEMES.find(p => p.id === id && examenDe(p) === ex) || PROBLEMES.find(p => examenDe(p) === ex));
  const prof = ex.defaut() in ex.profils ? ex.defaut() : Object.keys(ex.profils)[0], liste = PROBLEMES.filter(p => p.profils.includes(prof)), dernier = S.bac && S.bac[ex.dernier], opt = !!ex.profils[prof].option;   // option : évaluée en classe, sans épreuve finale
  z.innerHTML = `<div class="etroit">
    ${navEx(ex)}
    <p class="sur-titre">${opt ? `Terminale · option ${ex.profils[prof].court.toLowerCase()}` : ex.surTitre}</p>
    <h1>${opt ? "Exercices de type bac" : ex.titre}</h1>
    <p class="intro">${opt ? ex.introOption : ex.intro}</p>
    <fieldset class="reglages"><legend>Ton enseignement de mathématiques</legend>
      <div class="profils">${Object.entries(ex.profils).map(([k, p]) => `<label class="profil-choix"><input type="radio" name="profil-ex" value="${k}" ${prof === k ? "checked" : ""}><span><strong>${p.court}</strong><small>${p.detail}</small><small>${PROBLEMES.filter(x => x.profils.includes(k)).length} exercices</small></span></label>`).join("")}</div>
    </fieldset>
    <section class="bloc-sujet2">
      <h2>${opt ? "Deux exercices à la suite" : ex.nomSujet}</h2>
      <p>${opt ? ex.sujetOption : ex.sujet}</p>
      <div class="actions"><button class="btn grand" id="sujet2">${opt ? "Commencer" : "Commencer un sujet blanc"}</button>${ex.complet && ex.complet.profils.includes(prof) ? `<button class="btn secondaire grand" id="sujet4">${ex.complet.bouton}</button>` : ""}</div>
      ${ex.complet && ex.complet.profils.includes(prof) ? `<p class="muet">${ex.complet.texte}</p>` : ""}
      <details class="papier-reglage"><summary>Version papier, pour la classe</summary>
        <p class="muet">Tremplin tire un ou plusieurs sujets différents (A, B, C…) de deux ou trois exercices, avec de la place pour rédiger, et leurs corrigés.</p>
        <div class="actions">${ex.complet && ex.complet.profils.includes(prof) ? `<label for="format2" class="en-ligne">Format</label><select id="format2"><option value="${ex.nb}">${ex.nb} exercices</option><option value="${ex.complet.nb}">${ex.complet.nb} exercices (sujet complet)</option></select>` : ""}<label for="variantes2" class="en-ligne">Sujets différents</label><select id="variantes2">${[1, 2, 3, 4].map(n => `<option value="${n}" ${n === 2 ? "selected" : ""}>${n}</option>`).join("")}</select>
        <label class="case"><input type="checkbox" id="avec-corrige2" checked> <span>avec le corrigé</span></label>
        <button class="btn secondaire" type="button" id="papier2">Préparer la version papier</button></div>
      </details>
      ${dernier ? `<p class="muet">${opt ? "Dernier entraînement" : "Dernier sujet blanc"} : ${noteTxt(dernier.s)}/${dernier.t || ex.total}, le ${dateFr(dernier.d)}.</p>` : ""}
    </section>
    <h2>S'entraîner exercice par exercice</h2>
    <p class="muet">Les nombres changent à chaque fois. Indices et correction à chaque question.</p>
    <div class="filtres-pb" role="group" aria-label="Filtrer les exercices par thème"></div>
    <p class="muet" id="etat-pb" role="status"></p>
    <div class="liste-pb"></div>
  </div>`;
  /* Filtre par thème et repère des exercices déjà faits. */
  const faits = S.pbs || {}, themes = THEMES_PB.map(([nom, caps]) => [nom, liste.filter(p => p.caps.some(c => caps.includes(c)))]).filter(([, l]) => l.length);
  const nouveaux = liste.filter(p => !faits[p.id]), choix = [["", "Tous", liste], ...(nouveaux.length && nouveaux.length < liste.length ? [["nouveaux", "Pas encore faits", nouveaux]] : []), ...themes.map(([n, l]) => [n, n, l])];
  if (!choix.some(c => c[0] === filtrePb)) filtrePb = "";
  const zf = $(".filtres-pb", z);
  zf.innerHTML = choix.map(([k, t, l]) => `<button type="button" class="filtre" data-t="${k}">${t}<span class="nb">${l.length}</span></button>`).join("");
  const listerPb = () => {
    const l = choix.find(c => c[0] === filtrePb)[2], n = l.filter(p => faits[p.id]).length;
    zf.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.t === filtrePb)));
    $("#etat-pb", z).textContent = `${pluriel(l.length, "exercice")}${n ? `, dont ${n} déjà fait${n > 1 ? "s" : ""}` : ""}.`;
    $(".liste-pb", z).innerHTML = l.map(p => { const f = faits[p.id]; return `<a class="carte-pb${f ? " fait" : ""}" href="#/${ex.route}/${p.id}"><span class="cpb-theme">${p.theme}</span><strong>${p.titre}</strong><span class="muet">${p.points} points · ${fichesPour(p.caps, prof).slice(0, 3).map(id => capParId(id).court).join(", ")}</span>${f ? `<span class="cpb-fait">✓ Fait${f.n > 1 ? ` ${f.n} fois` : ""} · ${f.n > 1 ? "meilleure note " : ""}${noteTxt(f.m)}/${p.points}</span>` : ""}</a>`; }).join("");
  };
  zf.querySelectorAll("button").forEach(b => b.onclick = () => { filtrePb = b.dataset.t; listerPb(); });
  listerPb();
  z.querySelectorAll('[name="profil-ex"]').forEach(i => i.onchange = () => { S.bac = Object.assign(S.bac || {}, { [ex.cle]: i.value }); sauver(); pageExamen(z, ex); });
  $("#sujet2", z).onclick = () => sujet2(z, ex, prof);
  if ($("#sujet4", z)) $("#sujet4", z).onclick = () => sujet2(z, ex, prof, ex.complet.nb);
  $("#papier2", z).onclick = () => papier2(z, ex, prof, +$("#variantes2", z).value, $("#avec-corrige2", z).checked, $("#format2", z) ? +$("#format2", z).value : ex.nb);
}
V.epreuve2 = (z, id) => pageExamen(z, EXAMENS.premiere, id);
V.terminale = (z, id) => pageExamen(z, EXAMENS.terminale, id);

/* Un exercice en entraînement : les questions arrivent l'une après l'autre. */
function exercicePb(z, p) {
  const g = p.gen(Alea(graine())), pq = pointsQ(p, g), res = [], ex = examenDe(p), prof = profilPour(p);
  z.innerHTML = `<div class="etroit exercice-pb">
    ${navEx(ex)}
    <a class="retour" href="#/${ex.route}">Tous les exercices</a>
    <p class="sur-titre">${p.theme} · ${p.points} points</p>
    <h1>${p.titre}</h1>
    ${boiteContexte(g)}
    <ol class="questions-pb" id="qpb"></ol>
    <div id="fin-pb"></div>
  </div>`;
  const ol = $("#qpb", z);
  const suivante = k => {
    if (k >= g.questions.length) return finPb();
    const li = document.createElement("li"); li.innerHTML = `<p class="num-q">Question ${k + 1}</p>`; ol.appendChild(li);
    Question(li, g.questions[k], { mode: "entrainement", focus: k > 0, fin: ({ qualite }) => { res.push(qualite); setTimeout(() => suivante(k + 1), 400); } });
  };
  const finPb = () => {
    const pts = res.reduce((t, q) => t + (q === "franc" ? 1 : q === "aide" ? .5 : 0), 0) * qVal(pq);
    noterPb(p, pts);
    const revoir = fichesPour(g.questions.filter((q, i) => res[i] !== "franc" && q.cap).map(q => q.cap), prof), parfait = res.every(q => q === "franc");
    $("#fin-pb", z).innerHTML = `<section class="felicitations bilan-pb"><h2>Exercice terminé : ${noteTxt(pts)} / ${p.points}</h2>
      <p class="muet">Point plein pour une réponse juste du premier coup, la moitié avec un indice ou un second essai.</p>
      ${revoir.length ? `<p>À retravailler sur Tremplin : ${revoir.map(id => `<a href="#/cap/${id}">${capParId(id).court}</a>`).join(" · ")}</p>` : parfait ? `<p class="cap-ok">Tout juste du premier coup : bravo !</p>` : ""}
      <div class="actions"><button class="btn" id="encore-pb">Le même exercice, d'autres nombres</button><a class="btn secondaire" href="#/${ex.route}">Un autre exercice</a></div></section>`;
    $("#encore-pb", z).onclick = () => exercicePb(z, p);
    $("#fin-pb", z).scrollIntoView({ behavior: "smooth", block: "start" });
  };
  suivante(0);
  window.scrollTo(0, 0);
}

/* Sujet blanc : deux exercices en mode copie, corrigés quand l'élève rend sa copie. */
function sujet2(z, ex, prof, nb = ex.nb) {
  const r = Alea(graine()), exos = sujetProblemes(r, prof, nb).map(p => ({ p, g: p.gen(r) })), t0 = Date.now(), TOT = exos.reduce((t, x) => t + x.p.points, 0);
  z.innerHTML = `<div class="etroit copie">
    <div class="barre-copie"><span><strong>${ex.profils[prof].court}</strong> · ${TOT} points</span><span class="chrono-copie" id="chrono2" role="timer" aria-live="off"></span><button class="btn" id="rendre-pb">Rendre ma copie</button></div>
    <h1>Exercices</h1>
    <p class="consigne">${ex.consigne}</p>
    ${exos.map(({ p, g }, e) => `<section class="exo-copie"><h2>Exercice ${e + 1} <small>(${p.points} points)</small> · ${p.titre}</h2>${boiteContexte(g)}<ol class="liste-copie" data-exo="${e}"></ol></section>`).join("")}
    <div class="actions fin"><button class="btn grand" id="rendre-pb2">Rendre ma copie</button></div>
  </div>`;
  const qs = exos.map(({ g }, e) => g.questions.map((q, i) => { const li = document.createElement("li"); li.innerHTML = `<p class="num-q">Question ${i + 1}</p>`; z.querySelector(`[data-exo="${e}"]`).appendChild(li); return Question(li, Object.assign({}, q, { enonce: q.consigne }), { mode: "copie" }); }));
  const c2 = $("#chrono2", z); let minuterie = null;
  const tic = () => { const c = c2; if (!c.isConnected) return clearInterval(minuterie); const s = Math.round((Date.now() - t0) / 1000); c.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  clearInterval(copieEnCours); copieEnCours = minuterie = setInterval(tic, 1000); tic();
  let rendue = false;
  const rendre2 = () => {
    if (rendue) return; rendue = true; clearInterval(copieEnCours);
    try { if (window.mathVirtualKeyboard) mathVirtualKeyboard.hide(); } catch (e) { /* rien */ }
    const parExo = exos.map(({ p, g }, e) => { const et = qs[e].map(q => q.corriger()); return { p, g, et, pts: et.filter(x => x === "juste").length * qVal(pointsQ(p, g)) }; });
    const total = arrondiQuart(parExo.reduce((t, x) => t + x.pts, 0));
    S.bac = Object.assign(S.bac || {}, { [ex.dernier]: { s: total, t: TOT, d: aujourdhui(), p: prof } }); sauver();
    parExo.forEach(x => { if (x.et.some(e => e !== "vide")) noterPb(x.p, x.pts); });
    const revoir = fichesPour(parExo.flatMap(x => x.g.questions.filter((q, i) => x.et[i] !== "juste" && q.cap).map(q => q.cap)), prof);
    const bilan = document.createElement("section"); bilan.className = "bilan-copie";
    bilan.innerHTML = `<h2>${noteTxt(total)} / ${TOT} points</h2>
      <p>${parExo.map((x, e) => `Exercice ${e + 1} : ${noteTxt(x.pts)}/${x.p.points}`).join(" · ")}</p>
      <p class="muet">Chaque question juste rapporte sa part des points de l'exercice. La correction est sous chaque question.</p>
      ${revoir.length ? `<p>À retravailler sur Tremplin : ${revoir.map(id => `<a href="#/cap/${id}">${capParId(id).court}</a>`).join(" · ")}</p>` : ""}
      <div class="actions"><button class="btn" id="encore2">Un nouveau sujet</button><a class="btn secondaire" href="#/${ex.route}">Retour</a></div>`;
    $(".barre-copie", z).replaceWith(bilan);
    $("#rendre-pb2", z).closest(".actions").remove();
    $("#encore2", z).onclick = () => sujet2(z, ex, prof, nb);
    window.scrollTo(0, 0);
  };
  $("#rendre-pb", z).onclick = rendre2; $("#rendre-pb2", z).onclick = rendre2;
  window.scrollTo(0, 0);
}

/* Version papier : n sujets différents de deux exercices, lignes pour rédiger, puis les corrigés. */
function papier2(z, ex, prof, n, avecCorrige, nb = ex.nb) {
  const r = Alea(graine()), L = "ABCD", sujets = Array.from({ length: n }, () => sujetProblemes(r, prof, nb).map(p => ({ p, g: p.gen(r) }))), TOT = sujets[0].reduce((t, x) => t + x.p.points, 0);
  const entete = (k, corr) => `<header class="tete-feuille"><p class="titre-feuille">${ex.feuille}${corr ? " · Corrigé" : ""}</p>
    <p><strong>Sujet ${L[k]}</strong> · ${ex.profils[prof].court} · ${TOT} points · calculatrice ${ex.calc ? "autorisée" : "interdite"}</p>
    ${corr ? "" : `<p class="identite">Nom : <span></span> Prénom : <span></span> Classe : <span class="court"></span></p>`}</header>`;
  const exo = ({ p, g }, e, corr) => `<section class="exo-papier"><h2>Exercice ${e + 1} <small>(${p.points} points)</small></h2>${corr ? "" : `<div class="contexte-papier">${rendre(g.contexte)}</div>${g.aide ? `<p class="aide-calcul"><strong>Aide au calcul</strong> ${rendre(g.aide)}</p>` : ""}`}
    <ol class="questions-papier">${g.questions.map(q => corr ? `<li><p class="rep-attendue"><strong>Réponse :</strong> ${texReponse(q.attendu)}</p><div class="detail">${rendre(q.correction || "")}</div></li>`
      : `<li><div class="enonce">${rendre(q.consigne)}</div>${q.attendu.type === "qcm" ? `<p class="choix-papier">${q.attendu.choix.map(c => `<span>☐ ${rendre(c)}</span>`).join("")}</p>` : ""}<div class="lignes-redac" aria-hidden="true"><span></span><span></span>${q.attendu.type === "qcm" ? "" : "<span></span>"}</div></li>`).join("")}</ol></section>`;
  z.innerHTML = `<div class="barre-papier"><button class="btn" id="imprimer">Imprimer</button><button class="btn secondaire" id="retirer">Nouveaux tirages</button><a class="btn lien" href="#/${ex.route}">Retour</a>
      <p class="muet">${pluriel(n, "sujet")} de ${nb} exercices${avecCorrige ? ", suivis des corrigés" : ""}. Chaque sujet tient en général sur ${nb > 2 ? "quatre" : "deux"} pages.</p></div>
    ${sujets.map((sj, k) => `<section class="feuille">${entete(k, false)}<p class="consigne-papier">Les ${sj.length} exercices sont indépendants. Toute réponse doit être justifiée.</p>${sj.map((x, e) => exo(x, e, false)).join("")}</section>`).join("")}
    ${avecCorrige ? sujets.map((sj, k) => `<section class="feuille corrige">${entete(k, true)}${sj.map((x, e) => exo(x, e, true)).join("")}</section>`).join("") : ""}`;
  $("#imprimer", z).onclick = () => window.print();
  $("#retirer", z).onclick = () => papier2(z, ex, prof, n, avecCorrige, nb);
  window.scrollTo(0, 0);
}

/* ---------- Version papier des exercices de bac d'une capacité (#/bacpapier/<id>) ----------
   Les exercices de bac qui travaillent la capacité (exercicesBac), aux nombres tirés au hasard :
   énoncés avec lignes pour rédiger, questions de la capacité repérées par un losange, puis le corrigé. */
V.bacpapier = (z, id, reglage) => {
  const c = capParId(id);
  if (!c) { location.hash = "#/carte"; return; }
  const tous = exercicesBac(id);
  if (!tous.length) { z.innerHTML = `<div class="etroit"><h1>Pas d'exercice de bac</h1><p>Aucun exercice de bac ne travaille encore « ${c.titre} ».</p><p><a class="btn" href="#/cap/${id}">Retour à la capacité</a></p></div>`; return; }
  const ex1 = tous.filter(p => examenDe(p) === EXAMENS.premiere), exT = tous.filter(p => examenDe(p) === EXAMENS.terminale);
  if (typeof reglage === "string") reglage = { classe: reglage };          // #/bacpapier/<id>/terminale (lien de l'espace professeur)
  const R = Object.assign({ classe: exT.length && (!ex1.length || CLASSE_DE(niveauCourant()) === "Terminale") ? "terminale" : ex1.length ? "premiere" : "terminale", nb: 3, corrige: true }, reglage || {});
  if ((R.classe === "premiere" && !ex1.length) || (R.classe === "terminale" && !exT.length)) R.classe = ex1.length ? "premiere" : "terminale";
  const r = Alea(graine()), cle = p => p.caps.includes(id) ? 0 : 1;
  const liste = r.melange(R.classe === "terminale" ? exT : R.classe === "premiere" ? ex1 : tous).sort((a, b) => cle(a) - cle(b)).slice(0, R.nb), tirs = liste.map(p => ({ p, g: p.gen(r) })), TOT = tirs.reduce((t, x) => t + x.p.points, 0);
  const marque = q => q.cap === id ? `<span class="q-cap" title="Question qui travaille la capacité">◆</span> ` : "";
  const exo = ({ p, g }, e, corr) => { const ex = examenDe(p); return `<section class="exo-papier"><h2>Exercice ${e + 1} <small>(${p.points} points · ${ex === EXAMENS.terminale ? "terminale" : "1<sup>re</sup>"} · calculatrice ${ex.calc ? "autorisée" : "interdite"})</small></h2>${corr ? `<p class="titre-exo">${p.titre}</p>` : `<div class="contexte-papier">${rendre(g.contexte)}</div>${g.aide ? `<p class="aide-calcul"><strong>Aide au calcul</strong> ${rendre(g.aide)}</p>` : ""}`}
    <ol class="questions-papier">${g.questions.map(q => corr ? `<li><p class="rep-attendue">${marque(q)}<strong>Réponse :</strong> ${texReponse(q.attendu)}</p><div class="detail">${rendre(q.correction || "")}</div></li>`
      : `<li><div class="enonce">${marque(q)}${rendre(q.consigne)}</div>${q.attendu.type === "qcm" ? `<p class="choix-papier">${q.attendu.choix.map(ch => `<span>☐ ${rendre(ch)}</span>`).join("")}</p>` : ""}<div class="lignes-redac" aria-hidden="true"><span></span><span></span>${q.attendu.type === "qcm" ? "" : "<span></span>"}</div></li>`).join("")}</ol></section>`; };
  const tete = corr => `<header class="tete-feuille"><p class="titre-feuille">Tremplin · ${nomExosBac(id)}${corr ? " · Corrigé" : ""}</p>
    <p><strong>Capacité : ${c.titre}</strong> · ${pluriel(tirs.length, "exercice")} · ${TOT} points</p>
    ${corr ? "" : `<p class="identite">Nom : <span></span> Prénom : <span></span> Classe : <span class="court"></span></p>`}</header>`;
  const opt = (v, t, n) => n ? `<option value="${v}" ${R.classe === v ? "selected" : ""}>${t} (${n})</option>` : "";
  z.innerHTML = `<div class="barre-papier">
      <label>Exercices de <select id="bp-classe">${opt("premiere", "première", ex1.length)}${opt("terminale", "terminale", exT.length)}${ex1.length && exT.length ? opt("tous", "première et terminale", tous.length) : ""}</select></label>
      <label>Nombre <select id="bp-nb">${[1, 2, 3, 4].map(k => `<option ${R.nb === k ? "selected" : ""}>${k}</option>`).join("")}</select></label>
      <label class="case"><input type="checkbox" id="bp-corr" ${R.corrige ? "checked" : ""}> avec le corrigé</label>
      <button class="btn" id="imprimer">Imprimer</button><button class="btn secondaire" id="retirer">Nouveaux tirages</button><a class="btn lien" href="#/cap/${id}">Retour à la capacité</a>
      <p class="muet">Chaque tirage choisit d'autres exercices (d'abord ceux centrés sur la capacité) et d'autres nombres. ◆ repère les questions qui travaillent « ${c.court || c.titre} ».</p></div>
    <section class="feuille"><h1 class="sr-only">${nomExosBac(id)} : ${c.titre}</h1>${tete(false)}<p class="consigne-papier">Les exercices sont indépendants. Toute réponse doit être justifiée.</p>${tirs.map((x, e) => exo(x, e, false)).join("")}</section>
    ${R.corrige ? `<section class="feuille corrige">${tete(true)}${tirs.map((x, e) => exo(x, e, true)).join("")}</section>` : ""}`;
  const relire = () => V.bacpapier(z, id, { classe: $("#bp-classe", z).value, nb: +$("#bp-nb", z).value, corrige: $("#bp-corr", z).checked });
  ["#bp-classe", "#bp-nb", "#bp-corr"].forEach(s => $(s, z).onchange = relire);
  $("#retirer", z).onclick = relire;
  $("#imprimer", z).onclick = () => window.print();
};
