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
const etatVide = () => ({ v: 1, pseudo: "", classe: "", caps: {}, serie: { n: 0, jour: "" }, flash: { meilleur: 0, n: 0 }, test: "", total: 0, sauvegarde: 0 });
function charger() { try { return Object.assign(etatVide(), JSON.parse(localStorage.getItem(CLE) || "{}")); } catch (e) { return etatVide(); } }
function sauver() { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) { /* stockage indisponible : la progression reste en mémoire */ } majPastille(); }
let S = charger();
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
function messageNiveau(id) {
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

/* Ce que l'élève a de mieux à faire maintenant. */
function prochaineEtape() {
  const ids = DOMAINES[0].capacites;
  if (!ids.some(id => niveau(id) !== undefined)) return { texte: "Fais le point en 10 questions : une par capacité. Tu sauras exactement quoi travailler.", lien: "#/test/calcul", bouton: "Faire le point" };
  const dues = ids.filter(aReviser);
  if (dues.length) return { texte: `Tu as ${pluriel(dues.length, "révision")} à faire aujourd'hui : c'est ce qui ancre ce que tu as appris.`, lien: "#/seance", bouton: "Séance du jour" };
  const atrav = ids.find(id => { const b = niveau(id); return b !== undefined && b < 3; }) || ids.find(id => niveau(id) === undefined);
  if (atrav) { const c = capParId(atrav); return { texte: `Prochaine capacité à travailler : <strong>${c.titre.toLowerCase()}</strong>.`, lien: "#/cap/" + atrav, bouton: "C'est parti" }; }
  return { texte: "Toutes les capacités du domaine sont acquises. Entretiens tes automatismes avec une série rapide.", lien: "#/flash", bouton: "Automatismes" };
}

/* ---------- Pages ---------- */
const V = {};
V.accueil = z => {
  const ids = DOMAINES[0].capacites, et = prochaineEtape(), evalue = ids.some(id => niveau(id) !== undefined);
  const compte = st => ids.filter(id => statut(id) === st).length;
  z.innerHTML = `
  <section class="hero">
    <div class="hero-texte">
      <h1>Reprendre pied<br>en maths.</h1>
      <p>Faire le point, comprendre ses erreurs, puis ancrer les bons réflexes. Une capacité à la fois, à ton rythme.</p>
      <div class="actions"><a class="btn grand" href="${et.lien}">${et.bouton}</a>${evalue ? `<a class="btn secondaire grand" href="#/carte">Ma carte</a>` : `<a class="btn secondaire grand" href="#/carte">Voir les capacités</a>`}</div>
    </div>
    <div class="hero-visuel">${logoSaut}</div>
  </section>
  ${evalue ? `<section class="bandeau-etape"><p>${et.texte}</p><a class="btn" href="${et.lien}">${et.bouton}</a></section>` : ""}
  <section class="trois">
    <article><span class="num">1</span><h2>Évaluer</h2><p>Un test court, sans note, repère ce qui est acquis et ce qui coince.</p></article>
    <article><span class="num">2</span><h2>Remédier</h2><p>Fiche méthode, exemple résolu, exercice guidé pas à pas : chaque erreur reçoit une explication ciblée.</p></article>
    <article><span class="num">3</span><h2>Consolider</h2><p>Des révisions espacées dans le temps et des séries d'automatismes, comme à l'épreuve anticipée.</p></article>
  </section>
  <section class="domaines">
    <h2>Les domaines</h2>
    <a class="domaine" href="#/carte">
      <span class="niveau-scol">${DOMAINES[0].niveau}</span>
      <strong>${DOMAINES[0].titre}</strong>
      <span class="muet">${pluriel(ids.length, "capacité")}${evalue ? ` · ${compte("ac") + compte("co")} acquise${compte("ac") + compte("co") > 1 ? "s" : ""}` : ""}</span>
      <span class="barre-dom">${ids.map(id => `<i class="${STATUTS[statut(id)].classe}"></i>`).join("")}</span>
    </a>
    <div class="domaine bientot"><span class="niveau-scol">Seconde</span><strong>Fonctions</strong><span class="muet">Bientôt</span></div>
    <div class="domaine bientot"><span class="niveau-scol">Seconde</span><strong>Statistiques et probabilités</strong><span class="muet">Bientôt</span></div>
    <div class="domaine bientot"><span class="niveau-scol">Première</span><strong>Automatismes de l'épreuve anticipée</strong><span class="muet">Bientôt</span></div>
  </section>
  ${S.serie.n > 1 && S.serie.jour >= plusJours(-1) ? `<p class="serie">🔥 ${S.serie.n} jours d'affilée. Continue !</p>` : ""}`;
};

V.carte = z => {
  const d = DOMAINES[0];
  z.innerHTML = `
  <h1>Ma carte</h1>
  <p class="intro">${d.niveau} · ${d.titre}. ${d.resume}</p>
  <div class="legende">${["nv", "tr", "ec", "ac", "co"].map(st => `<span class="puce ${STATUTS[st].classe}">${STATUTS[st].nom}</span>`).join("")}</div>
  <ol class="carte">${d.capacites.map((id, i) => {
    const c = capParId(id), s = S.caps[id];
    return `<li><a href="#/cap/${id}" class="carte-cap ${STATUTS[statut(id)].classe}">
      <span class="rang">${i + 1}</span>
      <span class="corps"><strong>${c.titre}</strong><span class="etat">${puce(id)}${aReviser(id) ? `<span class="puce st-rev">À réviser</span>` : ""}</span></span>
      ${jauge(s ? s.b : undefined)}</a></li>`;
  }).join("")}</ol>
  <div class="actions fin">${d.capacites.some(id => niveau(id) !== undefined) ? `<a class="btn secondaire" href="#/test/calcul">Refaire le test</a>` : `<a class="btn" href="#/test/calcul">Faire le point (10 questions)</a>`}</div>`;
};

/* ---------- Test de positionnement ---------- */
V.test = (z, idDom) => {
  const d = DOMAINES.find(x => x.id === idDom) || DOMAINES[0];
  z.innerHTML = `
  <div class="etroit">
    <h1>Faire le point</h1>
    <p class="intro">${pluriel(d.capacites.length, "question")}, une par capacité. Il n'y a pas de note et pas de piège : réponds comme tu peux, sans calculatrice, avec un brouillon.</p>
    <ul class="prose">
      <li>Si tu ne sais pas, touche « Je ne sais pas » : c'est une information utile, pas un échec.</li>
      <li>Les réponses ne sont pas corrigées pendant le test : tu verras le bilan à la fin.</li>
      <li>Compte environ 15 minutes.</li>
    </ul>
    ${aideClavier()}
    <div class="actions"><button class="btn grand" id="go">Commencer</button></div>
  </div>`;
  $("#go").onclick = () => deroulerTest(z, d);
};
function deroulerTest(z, d) {
  const r = Alea(graine()), ids = d.capacites, res = {};
  let k = 0;
  const suivante = () => {
    if (k >= ids.length) return bilanTest(z, d, res);
    const c = capParId(ids[k]), item = c.exos[0](r);
    z.innerHTML = `<div class="etroit"><div class="progression" role="progressbar" aria-valuemin="0" aria-valuemax="${ids.length}" aria-valuenow="${k}"><i style="width:${100 * k / ids.length}%"></i></div>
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
    <p class="intro">${groupes.franc.length === d.capacites.length ? "Tout est juste : impressionnant ! Les révisions des prochains jours vont confirmer tout ça." : `${pluriel(groupes.franc.length, "capacité")} déjà en place sur ${d.capacites.length}. Pour le reste, on va s'y mettre une capacité à la fois.`}</p>
    ${groupes.echec.length ? `<section class="bilan st-tr"><h2>À travailler</h2><ul>${liste(groupes.echec)}</ul></section>` : ""}
    ${groupes.aide.length ? `<section class="bilan st-ec"><h2>Presque : le calcul est juste, la présentation est à revoir</h2><ul>${liste(groupes.aide)}</ul></section>` : ""}
    ${groupes.franc.length ? `<section class="bilan st-ac"><h2>Acquis (à confirmer par une révision)</h2><ul>${liste(groupes.franc)}</ul></section>` : ""}
    <div class="actions fin"><a class="btn grand" href="${et.lien}">${et.bouton}</a><a class="btn secondaire" href="#/carte">Voir ma carte</a></div>
  </div>`;
}
const aideClavier = () => `<details class="aide-clavier"><summary>Comment écrire une réponse ?</summary>
  <ul><li>Fraction : tape <kbd>/</kbd> (par exemple 3/4), puis la flèche <kbd>→</kbd> pour sortir de la fraction.</li>
  <li>Puissance : tape <kbd>^</kbd> (par exemple x^2), puis <kbd>→</kbd>.</li>
  <li>Virgule : <kbd>,</kbd> ou <kbd>.</kbd> · Multiplication : <kbd>*</kbd> · Valider : <kbd>Entrée</kbd>.</li>
  <li>Sur téléphone ou tablette, un clavier mathématique s'ouvre quand tu touches la case réponse.</li></ul></details>`;

/* ---------- Une capacité ---------- */
V.cap = (z, id, onglet) => {
  const c = capParId(id); if (!c) return V.carte(z);
  const b = niveau(id);
  onglet = onglet || (b === undefined || b < 1 ? "comprendre" : "entrainer");
  const ong = [["comprendre", "Comprendre"], ["guide", "Pas à pas"], ["entrainer", "S'entraîner"]];
  z.innerHTML = `
  <a class="retour" href="#/carte">Ma carte</a>
  <header class="tete-cap">
    <div><p class="sur-titre">${DOMAINES[0].niveau} · ${c.court}</p><h1>${c.titre}</h1>
    <p class="programme"><span>Programme</span> ${rendre(c.bo)}</p></div>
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
  z.innerHTML = `<div class="entrainement"><div class="bandeau-serie" id="serie" aria-label="Derniers résultats"></div><div id="exo"></div></div>`;
  const nouveau = () => {
    let k; do k = Math.floor(r.reel() * c.exos.length); while (k === dernier && c.exos.length > 1);
    dernier = k;
    const item = c.exos[k](r), hote = $("#exo", z); hote.innerHTML = "";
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
  const ids = DOMAINES[0].capacites, r = Alea(graine());
  const dues = ids.filter(aReviser), encours = ids.filter(id => { const b = niveau(id); return b >= 1 && b <= 2; }), atrav = ids.filter(id => niveau(id) === 0);
  const plan = [...r.melange(dues).slice(0, 4), ...r.melange(encours).slice(0, 3), ...r.melange(atrav).slice(0, 2)].slice(0, 6);
  if (!ids.some(id => niveau(id) !== undefined)) {
    z.innerHTML = `<div class="etroit"><h1>Séance du jour</h1><p class="intro">La séance du jour mélange tes révisions et les capacités en cours. Commence par faire le point pour qu'elle soit adaptée à toi.</p><div class="actions"><a class="btn grand" href="#/test/calcul">Faire le point</a></div></div>`;
    return;
  }
  if (!plan.length) {
    const prochaine = ids.map(id => S.caps[id] && S.caps[id].next).filter(Boolean).sort()[0];
    z.innerHTML = `<div class="etroit"><h1>Séance du jour</h1><p class="intro">Rien à réviser aujourd'hui${prochaine ? ` : prochaine révision le ${dateFr(prochaine)}` : ""}. Tu peux entretenir tes automatismes avec une série rapide.</p><div class="actions"><a class="btn grand" href="#/flash">Automatismes</a></div></div>`;
    return;
  }
  z.innerHTML = `<div class="etroit"><h1>Séance du jour</h1>
    <p class="intro">${pluriel(plan.length, "exercice")} : ${dues.length ? `${pluriel(Math.min(4, dues.length), "révision")} de capacités acquises, ` : ""}puis ${encours.length || atrav.length ? "des capacités en cours" : "c'est tout"}. Réussir une révision du premier coup consolide la capacité.</p>
    ${aideClavier()}<div class="actions"><button class="btn grand" id="go">Commencer</button></div></div>`;
  $("#go").onclick = () => {
    let k = 0; const bilan = [];
    const suivante = () => {
      if (k >= plan.length) {
        z.innerHTML = `<div class="etroit"><h1>Séance terminée</h1><ul class="bilan-seance">${bilan.map(([id, q]) => `<li class="r-${q}"><a href="#/cap/${id}">${capParId(id).titre}</a> <span>${q === "franc" ? "réussi du premier coup" : q === "aide" ? "réussi avec de l'aide" : "à retravailler"}</span></li>`).join("")}</ul>
          <div class="actions fin"><a class="btn" href="#/carte">Voir ma carte</a><a class="btn secondaire" href="#/flash">Automatismes</a></div></div>`;
        return;
      }
      const id = plan[k], c = capParId(id), item = c.exos[Math.floor(r.reel() * c.exos.length)](r);
      z.innerHTML = `<div class="etroit"><div class="progression"><i style="width:${100 * k / plan.length}%"></i></div>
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

/* ---------- Automatismes ---------- */
V.flash = z => {
  z.innerHTML = `<div class="etroit"><h1>Automatismes</h1>
    <p class="intro">10 questions courtes, sans calculatrice, comme dans la première partie de l'épreuve anticipée de mathématiques. Une seule réponse par question ; la correction s'affiche aussitôt.</p>
    ${S.flash.n ? `<p>Ton meilleur score : <strong>${S.flash.meilleur}/10</strong>.</p>` : ""}
    ${aideClavier()}<div class="actions"><button class="btn grand" id="go">Lancer la série</button></div></div>`;
  $("#go").onclick = () => {
    const r = Alea(graine()), ids = r.melange(DOMAINES[0].capacites).slice(0, 10), t0 = Date.now(), res = [];
    let k = 0, chrono;
    const suivante = () => {
      if (k >= ids.length) {
        clearInterval(chrono);
        const score = res.filter(x => x.q === "franc").length, duree = Math.round((Date.now() - t0) / 1000);
        S.flash.n++; S.flash.meilleur = Math.max(S.flash.meilleur, score); sauver();
        z.innerHTML = `<div class="etroit"><h1>${score}/10</h1><p class="intro">En ${Math.floor(duree / 60)} min ${String(duree % 60).padStart(2, "0")} s. ${score >= 8 ? "Excellent, tes automatismes sont solides." : score >= 5 ? "C'est en bonne voie : retravaille les capacités ci-dessous." : "Les capacités ci-dessous sont à reprendre une par une : c'est comme ça qu'on progresse."}</p>
          ${res.some(x => x.q !== "franc") ? `<h2>À revoir</h2><ul class="bilan-seance">${res.filter(x => x.q !== "franc").map(x => `<li class="r-echec"><a href="#/cap/${x.id}">${capParId(x.id).titre}</a></li>`).join("")}</ul>` : ""}
          <div class="actions fin"><button class="btn" id="encore">Une autre série</button><a class="btn secondaire" href="#/carte">Ma carte</a></div></div>`;
        $("#encore").onclick = () => V.flash(z);
        return;
      }
      const id = ids[k], item = capParId(id).flash(r);
      z.innerHTML = `<div class="etroit"><div class="progression"><i style="width:${100 * k / ids.length}%"></i></div>
        <p class="sur-titre">Question ${k + 1} sur 10 <span class="chrono" id="chrono"></span></p><div id="q"></div></div>`;
      const tic = () => { const s = Math.round((Date.now() - t0) / 1000), c = $("#chrono"); if (c) c.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
      tic(); clearInterval(chrono); chrono = setInterval(tic, 1000);
      Question($("#q"), item, {
        mode: "flash", fin: ({ qualite }) => {
          res.push({ id, q: qualite }); k++;
          $("#q").insertAdjacentHTML("beforeend", `<div class="actions suite"><button class="btn" id="suivant">${k < ids.length ? "Question suivante" : "Résultat"}</button></div>`);
          $("#suivant").focus(); $("#suivant").onclick = suivante;
        }
      });
    };
    suivante();
  };
};

/* ---------- Profil ---------- */
V.profil = z => {
  const ids = DOMAINES[0].capacites, acquis = ids.filter(id => niveau(id) >= 3).length;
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
    const { pseudo, classe } = S; S = etatVide(); S.pseudo = pseudo; S.classe = classe; sauver(); V.profil(z);
  };
};

/* ---------- Routeur ---------- */
function aller() {
  const z = $("#app"), [page, a, b] = location.hash.replace(/^#\/?/, "").split("/");
  try { if (window.mathVirtualKeyboard) mathVirtualKeyboard.hide(); } catch (e) { /* rien */ }
  $$(".menu a").forEach(l => l.toggleAttribute("aria-current", l.dataset.nav === page || (page === "cap" && l.dataset.nav === "carte")));
  if (page === "carte") V.carte(z);
  else if (page === "test") V.test(z, a);
  else if (page === "cap") V.cap(z, a, b);
  else if (page === "seance") V.seance(z);
  else if (page === "flash") V.flash(z);
  else if (page === "profil") V.profil(z);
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
  majPastille();
  aller();
});
