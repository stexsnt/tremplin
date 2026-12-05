"use strict";
/* Présentation des niveaux et des domaines : illustrations, anneaux de progression, parcours en « tremplins ».
   Chargé après app.js : remplace l'accueil des domaines et la carte. */

/* ---------- Illustrations des domaines (SVG, couleurs par classes : clair et sombre) ---------- */
const ILLUS = {
  calcul: `<rect class="il-pale" x="10" y="14" width="44" height="58" rx="10"/><text class="il-txt" x="32" y="40" text-anchor="middle">3</text><rect class="il-encre" x="19" y="45" width="26" height="4" rx="2"/><text class="il-txt" x="32" y="68" text-anchor="middle">4</text>
    <text class="il-txt il-grand" x="88" y="52" text-anchor="middle">x²</text><circle class="il-accent" cx="102" cy="20" r="7"/><path class="il-trait" d="M66 74h44"/>`,
  fonctions: `<path class="il-axe" d="M12 76h98M22 84V8"/><path class="il-courbe" d="M24 66C40 64 46 18 64 18S86 62 106 40"/><circle class="il-accent" cx="64" cy="18" r="6"/><path class="il-pointille" d="M64 24V76"/>`,
  statistiques: `<path class="il-axe" d="M10 78h100"/><rect class="il-encre" x="18" y="46" width="14" height="32" rx="3"/><rect class="il-accent" x="38" y="22" width="14" height="56" rx="3"/><rect class="il-pale" x="58" y="34" width="14" height="44" rx="3"/><rect class="il-encre" x="78" y="54" width="14" height="24" rx="3"/>
    <path class="il-trait" d="M14 12h90"/><rect class="il-boite" x="40" y="6" width="32" height="12" rx="3"/><path class="il-med" d="M54 6v12"/>`,
  nombres: `<path class="il-axe" d="M8 56h104"/><path class="il-trait" d="M20 50v12M40 50v12M60 50v12M80 50v12M100 50v12"/><path class="il-crochet" d="M36 40h-6v32h6M88 40h6v32h-6"/><rect class="il-accent" x="34" y="53" width="56" height="6" rx="3" opacity=".9"/>
    <text class="il-txt" x="60" y="28" text-anchor="middle">√2 ≈ 1,41</text>`,
  geometrie: `<g class="il-grille">${[20, 40, 60, 80, 100].map(x => `<path d="M${x} 8v74"/>`).join("")}${[20, 40, 60, 80].map(y => `<path d="M10 ${y}h100"/>`).join("")}</g>
    <path class="il-pointille" d="M60 20L100 40L60 60"/><path class="il-vec" d="M20 60L60 20"/><path class="il-vec2" d="M20 60L60 60"/><path class="il-vec il-acc" d="M20 60L100 40"/><circle class="il-encre" cx="20" cy="60" r="4"/>`,
  suites: `<path class="il-axe" d="M10 80h102M16 86V6"/>${[0, 1, 2, 3, 4, 5].map(k => `<circle class="${k === 5 ? "il-accent" : "il-encre"}" cx="${24 + k * 16}" cy="${74 - 4 * 1.5 ** k}" r="${k === 5 ? 6 : 4.5}"/>`).join("")}<path class="il-pointille" d="M24 70C60 66 90 50 104 30"/>`,
  "second-degre": `<path class="il-axe" d="M8 60h104M60 86V6"/><path class="il-courbe" d="M22 12Q60 112 98 12"/><circle class="il-encre" cx="35" cy="60" r="5"/><circle class="il-encre" cx="85" cy="60" r="5"/><circle class="il-accent" cx="60" cy="62" r="6"/><text class="il-txt" x="88" y="84" text-anchor="middle">Δ</text>`,
  analyse: `<path class="il-axe" d="M10 78h102M20 86V6"/><path class="il-courbe" d="M24 74C50 72 70 52 108 10"/><path class="il-tangente" d="M36 76L104 22"/><circle class="il-encre" cx="70" cy="49" r="5"/>`,
  "geometrie-1": `<path class="il-vec" d="M18 70L94 70"/><path class="il-vec il-acc" d="M18 70L70 16"/><path class="il-pointille" d="M70 16V70"/><path class="il-trait" d="M62 70v-8h8"/><text class="il-txt" x="92" y="36" text-anchor="middle">u·v</text>`,
  probas: `<path class="il-trait" d="M14 46L52 20M14 46L52 72M58 20L96 8M58 20L96 32M58 72L96 60M58 72L96 84"/><circle class="il-encre" cx="14" cy="46" r="5"/><circle class="il-accent" cx="55" cy="20" r="6"/><circle class="il-pale" cx="55" cy="72" r="6"/>
    <circle class="il-accent" cx="100" cy="8" r="4"/><circle class="il-pale" cx="100" cy="32" r="4"/><circle class="il-pale" cx="100" cy="60" r="4"/><circle class="il-encre" cx="100" cy="84" r="4"/>`,
  bac: `<rect class="il-pale" x="22" y="8" width="62" height="76" rx="8"/><path class="il-trait" d="M34 26h38M34 40h38M34 54h26"/><circle class="il-accent" cx="88" cy="62" r="18"/><path class="il-aiguille" d="M88 62V50M88 62l8 5"/>`,
  flash: `<path class="il-eclair" d="M66 6L30 50h26l-8 34 40-48H62z"/>`
};
const illus = id => `<svg class="illus" viewBox="0 0 120 90" aria-hidden="true">${ILLUS[id] || ILLUS.calcul}</svg>`;

/* Progression d'un domaine : capacités acquises (ou consolidées) et en cours. */
function progression(d) {
  const n = d.capacites.length, ac = d.capacites.filter(id => niveau(id) >= 3).length, ec = d.capacites.filter(id => { const b = niveau(id); return b !== undefined && b > 0 && b < 3; }).length;
  return { n, ac, ec, pct: Math.round(100 * ac / n) };
}
/* Anneau : arc vert pour l'acquis, arc ambre pour l'en-cours. */
function anneau(d, taille = 64) {
  const { n, ac, ec } = progression(d), R = 26, L = 2 * Math.PI * R, a = L * ac / n, e = L * ec / n;
  return `<svg class="anneau" viewBox="0 0 64 64" width="${taille}" height="${taille}" role="img" aria-label="${ac} capacité${ac > 1 ? "s" : ""} acquise${ac > 1 ? "s" : ""} sur ${n}">
    <circle class="an-fond" cx="32" cy="32" r="${R}"/>
    ${e ? `<circle class="an-ec" cx="32" cy="32" r="${R}" stroke-dasharray="${(a + e).toFixed(1)} ${L.toFixed(1)}"/>` : ""}
    ${a ? `<circle class="an-ac" cx="32" cy="32" r="${R}" stroke-dasharray="${a.toFixed(1)} ${L.toFixed(1)}"/>` : ""}
    <text x="32" y="31" text-anchor="middle" class="an-n">${ac}</text><text x="32" y="44" text-anchor="middle" class="an-sur">sur ${n}</text></svg>`;
}

/* ---------- Onglets de niveau ---------- */
function ongletsNiveau(courant, cible) {
  return `<div class="onglets-niveau" role="tablist" aria-label="Niveau">${NIVEAUX_SCOL().map(nv => {
    const nb = domainesDu(nv).reduce((t, d) => t + d.capacites.length, 0);
    return `<button type="button" role="tab" aria-selected="${nv === courant}" data-niveau="${nv}" data-cible="${cible}"><span class="on-nom">${NOM_NIVEAU[nv] || nv}</span><span class="on-nb">${nb} capacités</span></button>`;
  }).join("")}</div>`;
}
function brancherNiveau(z, rendu) {
  z.querySelectorAll("[data-niveau]").forEach(b => b.onclick = () => { S.niveau = b.dataset.niveau; sauver(); rendu(); });
}

/* ---------- Tuiles de domaine (accueil) ---------- */
function tuile(d) {
  const p = progression(d);
  return `<a class="tuile" href="#/carte/${d.id}" style="--teinte:var(--t-${d.id}, var(--accent))">
    <span class="tuile-illus">${illus(d.id)}</span>
    <span class="tuile-corps"><span class="niveau-scol">${d.niveau}</span><strong>${d.titre}</strong>
    <span class="tuile-resume">${d.resume}</span>
    <span class="tuile-pied">${anneau(d, 52)}<span class="barre-dom">${d.capacites.map(id => `<i class="${STATUTS[statut(id)].classe}"></i>`).join("")}</span><span class="tuile-go" aria-hidden="true">→</span></span></span></a>`;
}
function tuilesNiveau(nv) {
  const extra = nv === "Seconde"
    ? `<a class="tuile tuile-extra" href="#/flash"><span class="tuile-illus">${illus("flash")}</span><span class="tuile-corps"><span class="niveau-scol">Seconde</span><strong>Automatismes en séries flash</strong><span class="tuile-resume">Toute la liste « Automatismes » du programme, en séries de 10 questions corrigées aussitôt.</span></span></a>`
    : `<a class="tuile tuile-extra" href="#/bac"><span class="tuile-illus">${illus("bac")}</span><span class="tuile-corps"><span class="niveau-scol">Première</span><strong>Épreuve anticipée : automatismes</strong><span class="tuile-resume">Sujets blancs chronométrés ou à imprimer : spécialité, maths spécifiques, voie technologique.</span></span></a>`;
  return `<div class="tuiles">${domainesDu(nv).map(tuile).join("")}${extra}</div>`;
}
/* L'accueil garde son héros ; la section des domaines devient le parcours par niveau. */
const accueilBase = V.accueil;
V.accueil = z => {
  accueilBase(z);
  const vieux = z.querySelector(".domaines");
  if (!vieux) return;
  const sec = document.createElement("section");
  sec.className = "parcours-niveaux";
  const rendu = () => {
    const nv = niveauCourant();
    sec.innerHTML = `<div class="pn-tete"><h2>Ton parcours</h2>${ongletsNiveau(nv, "accueil")}</div>${tuilesNiveau(nv)}`;
    brancherNiveau(sec, rendu);
  };
  rendu();
  vieux.replaceWith(sec);
};

/* ---------- La carte : bannière de domaine et parcours en tremplins ---------- */
const DECALAGES = [0, 1, 2, 1.4, .5, 1.1, 2, 1.2, .3, 1, 1.9, 1];      // positions horizontales des étapes (en pas)
V.carte = (z, idDom) => {
  const dIci = idDom && DOMAINES.find(d => d.id === idDom);
  if (dIci && dIci.niveau !== niveauCourant()) { S.niveau = dIci.niveau; sauver(); }
  const nv = niveauCourant(), doms = dIci ? [dIci] : domainesDu(nv);
  const prochaine = (() => { const et = prochaineEtape(); const m = et.lien.match(/#\/cap\/([\w-]+)/); return m ? m[1] : null; })();
  z.innerHTML = `
  <div class="carte-tete"><h1>Ma carte</h1>${ongletsNiveau(nv, "carte")}</div>
  <nav class="choix-dom" aria-label="Domaines"><a href="#/carte" ${!idDom ? 'aria-current="page"' : ""}>Tous les domaines</a>${domainesDu(nv).map(d => `<a href="#/carte/${d.id}" ${idDom === d.id ? 'aria-current="page"' : ""}>${d.titre}</a>`).join("")}</nav>
  <div class="legende">${["nv", "tr", "ec", "ac", "co"].map(st => `<span class="puce ${STATUTS[st].classe}">${STATUTS[st].nom}</span>`).join("")}</div>
  ${doms.map(d => {
    const p = progression(d);
    return `<section class="dom-carte">
    <header class="banniere">
      <div class="ban-illus">${illus(d.id)}</div>
      <div class="ban-texte"><span class="niveau-scol">${d.niveau}</span><h2>${d.titre}</h2><p>${d.resume}</p>
        <div class="actions">${evalue(d) ? `<a class="btn secondaire" href="#/test/${d.id}">Refaire le test</a>` : `<a class="btn" href="#/test/${d.id}">Faire le point (${pluriel(d.capacites.length, "question")})</a>`}</div></div>
      <div class="ban-anneau">${anneau(d, 96)}<span>${p.ac ? `${p.pct} % acquis` : "C'est parti !"}</span></div>
    </header>
    <ol class="parcours">${d.capacites.map((id, i) => {
      const c = capParId(id), s = S.caps[id], st = STATUTS[statut(id)].classe;
      return `<li class="etape-p" style="--dec:${DECALAGES[i % DECALAGES.length]}">
        <a href="#/cap/${id}" class="noeud ${st}${id === prochaine ? " ici" : ""}" aria-label="${i + 1}. ${c.titre} : ${STATUTS[statut(id)].nom}">
          <span class="noeud-rond">${niveau(id) >= 3 ? "✓" : i + 1}</span>
          <span class="noeud-carte"><strong>${c.titre}</strong><span class="etat">${puce(id)}${aReviser(id) ? `<span class="puce st-rev">À réviser</span>` : ""}${id === prochaine ? `<span class="puce st-ici">Prochaine étape</span>` : ""}</span>${jauge(s ? s.b : undefined)}</span>
        </a></li>`;
    }).join("")}</ol>
  </section>`;
  }).join("")}`;
  brancherNiveau(z, () => { location.hash = "#/carte"; V.carte(z); });
  tracerParcours(z);
};

/* Trajectoire pointillée (comme l'arc du logo) qui relie les étapes du parcours. */
function tracerParcours(z) {
  const dessiner = () => z.querySelectorAll(".parcours").forEach(ol => {
    ol.querySelectorAll(":scope > svg.trajet").forEach(s => s.remove());
    const o = ol.getBoundingClientRect(), pts = [...ol.querySelectorAll(".noeud-rond")].map(e => { const b = e.getBoundingClientRect(); return [b.left - o.left + b.width / 2, b.top - o.top + b.height / 2]; });
    if (pts.length < 2) return;
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], my = (y0 + y1) / 2; d += ` C${x0.toFixed(1)} ${my.toFixed(1)} ${x1.toFixed(1)} ${my.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`; }
    ol.insertAdjacentHTML("afterbegin", `<svg class="trajet" width="${o.width}" height="${o.height}" aria-hidden="true"><path d="${d}"/></svg>`);
  });
  requestAnimationFrame(dessiner);
  clearTimeout(tracerParcours.t);
  window.removeEventListener("resize", tracerParcours.surRedim || (() => {}));
  tracerParcours.surRedim = () => { clearTimeout(tracerParcours.t); tracerParcours.t = setTimeout(dessiner, 120); };
  window.addEventListener("resize", tracerParcours.surRedim);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(dessiner);
}
