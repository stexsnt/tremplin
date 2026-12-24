"use strict";
/* Présentation des niveaux et des domaines : illustrations, anneaux de progression, parcours en « tremplins ».
   Chargé après app.js : remplace l'accueil des domaines et la carte. */

/* ---------- Illustrations des domaines (SVG, couleurs par classes : clair et sombre) ---------- */
/* Vecteur dessiné de (x1, y1) à (x2, y2) : trait qui s'arrête avant la pointe, puis pointe triangulaire exacte. */
function fleche(x1, y1, x2, y2, cls) {
  const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, l = 11, e = 5.5;
  const bx = x2 - ux * l, by = y2 - uy * l, f = n => +n.toFixed(1);
  return `<path class="il-vec ${cls}" d="M${x1} ${y1}L${f(bx + ux * 2)} ${f(by + uy * 2)}"/><path class="il-pointe ${cls}" d="M${x2} ${y2}L${f(bx - uy * e)} ${f(by + ux * e)}L${f(bx + uy * e)} ${f(by - ux * e)}z"/>`;
}
/* Nom d'un vecteur : la lettre et sa petite flèche au-dessus. */
const nomVec = (x, y, l, cls = "") => `<text class="il-nomvec ${cls}" x="${x}" y="${y}" text-anchor="middle">${l}</text><path class="il-mini ${cls}" d="M${x - 6} ${y - 17}h10"/><path class="il-mini-pointe ${cls}" d="M${x + 7.5} ${y - 17}l-5 -3v6z"/>`;
const grille = (xs, ys, x0, x1, y0, y1) => `<g class="il-grille">${xs.map(x => `<path d="M${x} ${y0}V${y1}"/>`).join("")}${ys.map(y => `<path d="M${x0} ${y}H${x1}"/>`).join("")}</g>`;
/* Points d'une suite géométrique (raison 1,8), alignés sur leur courbe pointillée. */
const PTS_SUITE = [0, 1, 2, 3, 4, 5].map(k => [22 + k * 17, +(80 - 3 * 1.8 ** k).toFixed(1)]);
const ILLUS = {
  calcul: `<rect class="il-pale" x="8" y="12" width="40" height="64" rx="10"/><text class="il-txt" x="28" y="39" text-anchor="middle">3</text><rect class="il-encre" x="17" y="44" width="22" height="4" rx="2"/><text class="il-txt" x="28" y="70" text-anchor="middle">4</text>
    <text class="il-txt il-op" x="58" y="54" text-anchor="middle">+</text><rect class="il-accent-fond" x="70" y="12" width="44" height="64" rx="10"/><text class="il-txt il-grand il-blanc" x="91" y="58" text-anchor="middle">x²</text>`,
  fonctions: `<path class="il-axe" d="M12 76h98M22 84V8"/><path class="il-pointille" d="M64 24V76"/><path class="il-courbe" d="M24 66C40 64 46 18 64 18S86 62 106 40"/><circle class="il-accent" cx="64" cy="18" r="6"/>`,
  statistiques: `<path class="il-axe" d="M10 80h100"/><rect class="il-encre" x="18" y="48" width="14" height="32" rx="3"/><rect class="il-accent" x="38" y="24" width="14" height="56" rx="3"/><rect class="il-pale" x="58" y="36" width="14" height="44" rx="3"/><rect class="il-encre" x="78" y="56" width="14" height="24" rx="3"/>
    <path class="il-trait" d="M14 12h26M72 12h32M14 6v12M104 6v12"/><rect class="il-boite" x="40" y="5" width="32" height="14" rx="3"/><path class="il-med" d="M54 5v14"/>`,
  nombres: `<path class="il-axe" d="M6 52h108"/><path class="il-trait" d="M16 46v12M104 46v12"/><rect class="il-accent" x="36" y="49" width="48" height="6" rx="3"/><path class="il-crochet" d="M42 38h-6v28h6M78 38h6v28h-6"/>
    <circle class="il-encre" cx="55.9" cy="52" r="5.5"/><path class="il-radical" d="M43 21.5l3-1.8 4.6 11.3 5-20h14.4"/><text class="il-txt" x="62.8" y="30" text-anchor="middle">2</text><text class="il-txt il-petit" x="36" y="86" text-anchor="middle">1,4</text><text class="il-txt il-petit" x="84" y="86" text-anchor="middle">1,5</text>`,
  geometrie: `${grille([6, 18, 30, 42, 54, 66, 78, 90, 102, 114], [12, 24, 36, 48, 60, 72, 84], 6, 114, 6, 84)}
    <path class="il-pointille" d="M42 12H90M66 60L90 12"/>${fleche(18, 60, 42, 12, "")}${fleche(18, 60, 66, 60, "il-bleu")}${fleche(18, 60, 90, 12, "il-acc")}<circle class="il-encre" cx="18" cy="60" r="4.5"/>${nomVec(20, 32, "u")}${nomVec(42, 87, "v", "il-bleu")}`,
  suites: `<path class="il-axe" d="M10 82h102M14 86V6"/><path class="il-pointille" d="M${PTS_SUITE.map(p => p.join(" ")).join("L")}"/>${PTS_SUITE.map(([x, y], k) => `<circle class="${k === 5 ? "il-accent" : "il-encre"}" cx="${x}" cy="${y}" r="${k === 5 ? 6.5 : 4.5}"/>`).join("")}`,
  "second-degre": `<path class="il-axe" d="M8 56h104M20 86V6"/><path class="il-pointille" d="M60 10V78"/><path class="il-courbe" d="M18 28.5Q60 127.5 102 28.5"/><circle class="il-encre" cx="32" cy="56" r="5"/><circle class="il-encre" cx="88" cy="56" r="5"/><circle class="il-accent" cx="60" cy="78" r="6"/><text class="il-txt" x="96" y="84" text-anchor="middle">Δ</text>`,
  analyse: `<path class="il-axe" d="M10 80h102M18 86V6"/><path class="il-courbe" d="M22 76C52 74 74 54 108 12"/><path class="il-tangente" d="M40 79L100 28.3"/><circle class="il-encre" cx="67.6" cy="55.7" r="5"/>`,
  "geometrie-1": `<path class="il-pointille" d="M70 8V60"/><path class="il-trait" d="M62 60v-8h8"/><path class="il-trait" d="M34 60A16 16 0 0 0 29.3 48.7"/>${fleche(18, 60, 100, 60, "")}${fleche(18, 60, 70, 8, "il-acc")}<circle class="il-encre" cx="18" cy="60" r="4.5"/><circle class="il-encre" cx="70" cy="60" r="3"/>${nomVec(86, 87, "u")}${nomVec(32, 27, "v", "il-acc")}`,
  probas: `<path class="il-trait" d="M14 46L55 20M14 46L55 72M55 20L100 8M55 20L100 32M55 72L100 60M55 72L100 84"/><circle class="il-encre" cx="14" cy="46" r="5"/><circle class="il-accent" cx="55" cy="20" r="6"/><circle class="il-pale" cx="55" cy="72" r="6"/>
    <circle class="il-accent" cx="100" cy="8" r="4"/><circle class="il-pale" cx="100" cy="32" r="4"/><circle class="il-pale" cx="100" cy="60" r="4"/><circle class="il-encre" cx="100" cy="84" r="4"/>`,
  evolutions: `<path class="il-axe" d="M10 80h100"/><rect class="il-pale" x="16" y="54" width="18" height="26" rx="3"/><rect class="il-pale" x="40" y="47.5" width="18" height="32.5" rx="3"/><rect class="il-pale" x="64" y="39.4" width="18" height="40.6" rx="3"/><rect class="il-accent" x="88" y="29.200000000000003" width="18" height="50.8" rx="3"/>
    ${fleche(22, 44, 96, 18, "il-acc")}<text class="il-txt il-petit" x="34" y="22" text-anchor="middle">×1,25</text>`,
  nuage: `<path class="il-axe" d="M10 82h102M16 86V6"/><path class="il-tangente" d="M20 73.9L110 24.8"/>${[[26, 66], [36, 70], [44, 58], [54, 60], [62, 48], [72, 50], [80, 38], [90, 40], [100, 26]].map(([x, y]) => `<circle class="il-encre" cx="${x}" cy="${y}" r="4"/>`).join("")}<circle class="il-accent" cx="62.7" cy="50.7" r="6.5"/>`,
  bac: `<rect class="il-pale" x="20" y="8" width="62" height="76" rx="8"/><path class="il-trait" d="M32 26h38M32 40h38M32 54h24"/><circle class="il-accent" cx="86" cy="62" r="18"/><path class="il-aiguille" d="M86 62V50M86 62l8 5"/>`,
  flash: `<path class="il-eclair" d="M66 6L30 50h26l-8 34 40-48H62z"/>`
};
/* Terminale : courbes calculées point par point pour rester exactes. */
const traceF = (f, x0, x1, pas = 2) => { const t = []; for (let x = x0; x <= x1 + 1e-9; x += pas) t.push(`${+x.toFixed(1)} ${+f(x).toFixed(1)}`); return "M" + t.join("L"); };
ILLUS.polynomes = `<path class="il-axe" d="M8 50h104M20 86V6"/><path class="il-courbe" d="${traceF(x => 50 - .0018 * (x - 30) * (x - 60) * (x - 90), 25, 95, 1)}"/>${[30, 60, 90].map(x => `<circle class="il-encre" cx="${x}" cy="50" r="4.5"/>`).join("")}<circle class="il-accent" cx="42.7" cy="31.3" r="5.5"/>`;
const F_LIM = x => 26 + 52 * Math.exp(-(x - 20) / 18);                    // tend vers l'asymptote y = 26
const F_LN = x => 62 - 20 * Math.log((x - 12) / 24);                      // ln, nul en x = 36
const F_AIRE = x => 60 - 30 * Math.sin((x - 14) * Math.PI / 100);
const BINO = [1, 6, 15, 20, 15, 6, 1];
const HEPTA = Array.from({ length: 7 }, (_, k) => [+(60 + 32 * Math.sin(2 * k * Math.PI / 7)).toFixed(1), +(46 - 32 * Math.cos(2 * k * Math.PI / 7)).toFixed(1)]);
Object.assign(ILLUS, {
  limites: `<path class="il-axe" d="M10 82h102M18 86V6"/><path class="il-pointille" d="M18 26H112"/><path class="il-courbe" d="${traceF(F_LIM, 20, 110)}"/><text class="il-txt il-petit" x="104" y="20" text-anchor="end">ℓ</text>`,
  logarithme: `<path class="il-axe" d="M8 62h104M12 86V6"/><path class="il-courbe" d="${traceF(F_LN, 13.5, 110, 1.5)}"/><circle class="il-accent" cx="36" cy="62" r="5.5"/><text class="il-txt il-petit" x="98" y="28" text-anchor="middle">ln</text>`,
  integrales: `<path class="il-aire" d="M34 80${traceF(F_AIRE, 34, 94).replace("M", "L")}L94 80Z"/><path class="il-axe" d="M10 80h102M18 86V6"/><path class="il-courbe" d="${traceF(F_AIRE, 20, 108)}"/><path class="il-trait" d="M34 80V${F_AIRE(34).toFixed(1)}M94 80V${F_AIRE(94).toFixed(1)}"/><text class="il-txt" x="64" y="66" text-anchor="middle">∫</text>`,
  espace: `<path class="il-cache" d="M18 78L48 60H96M48 60V12"/><path class="il-trait" d="M18 30h48v48H18zM18 30L48 12h48L66 30M96 12v48L66 78"/>${fleche(18, 78, 96, 12, "il-acc")}<circle class="il-encre" cx="18" cy="78" r="5"/>`,
  binomiale: `<path class="il-axe" d="M10 82h100"/>${BINO.map((b, k) => `<rect class="${k === 3 ? "il-accent" : "il-pale"}" x="${16 + k * 13}" y="${82 - b * 3.2}" width="10" height="${b * 3.2}" rx="2"/>`).join("")}`,
  complexes: `<path class="il-axe" d="M8 48h106M54 86V6"/><circle class="il-trait" cx="54" cy="48" r="30"/><path class="il-trait" d="M70 48A16 16 0 0 0 62 34.1"/>${fleche(54, 48, 69, 22, "il-acc")}<circle class="il-encre" cx="69" cy="22" r="4"/><text class="il-txt il-petit" x="80" y="18">z</text>`,
  arithmetique: `<circle class="il-trait" cx="60" cy="36" r="26"/>${Array.from({ length: 12 }, (_, h) => { const a = h * Math.PI / 6, c = Math.cos(a), sn = Math.sin(a), r0 = h % 3 ? 22.5 : 20; return `<path class="il-trait" d="M${(60 + r0 * sn).toFixed(1)} ${(36 - r0 * c).toFixed(1)}L${(60 + 26 * sn).toFixed(1)} ${(36 - 26 * c).toFixed(1)}"/>`; }).join("")}<path class="il-courbe" d="M60 20A16 16 0 0 1 68 49.9"/><path class="il-pointe il-acc" d="M65.4 51.4L74.6 51.3L70 43.5z"/><circle class="il-accent" cx="73" cy="58.5" r="4.5"/><circle class="il-encre" cx="60" cy="10" r="3.5"/><text class="il-txt il-petit il-math" x="60" y="86" text-anchor="middle">17 ≡ 5 [12]</text>`,
  graphes: `<path class="il-trait" d="M20 26L60 12L100 32L84 74L36 72L20 26M60 12L36 72M60 12L84 74"/><path class="il-tangente" d="M20 26L60 12L84 74"/>${[[20, 26], [60, 12], [100, 32], [84, 74], [36, 72]].map(([x, y], k) => `<circle class="${k === 0 || k === 3 ? "il-accent" : "il-encre"}" cx="${x}" cy="${y}" r="6"/>`).join("")}`
});
/* Suites récurrentes (terminale) : courbe de f, droite y = x et escalier qui converge vers le point fixe. */
{
  const f = t => Math.sqrt(.7 * t + .1), X = t => +(16 + 92 * t).toFixed(1), Y = t => +(82 - 74 * t).toFixed(1);
  let u = .08, d = `M${X(u)} ${Y(0)}`; for (let k = 0; k < 5; k++) { const v = f(u); d += `V${Y(v)}H${X(v)}`; u = v; }
  ILLUS["t-suites"] = `<path class="il-axe" d="M10 82h102M16 86V6"/><path class="il-trait il-fin" d="M${X(0)} ${Y(0)}L${X(1)} ${Y(1)}"/><path class="il-courbe" d="M${Array.from({ length: 41 }, (_, k) => `${X(k / 40)} ${Y(f(k / 40))}`).join("L")}"/><path class="il-escalier" d="${d}"/><circle class="il-accent" cx="${X(.8217)}" cy="${Y(.8217)}" r="5"/>`;
}
/* Domaines des premières spécifique et techno : illustrations communes. */
const ILLUS_ALIAS = { "ms-info": "nuage", "ms-alea": "probas", "ms-evolution": "suites", "tt-evolutions": "evolutions", "tt-suites": "suites", "tt-fonctions": "polynomes", "tt-derivation": "analyse", "tt-stats": "nuage", "tt-probas": "probas", "t-suites": "suites", "t-fonctions": "limites", "t-log-trigo": "logarithme", "t-integrales": "integrales", "t-espace": "espace", "t-probas": "binomiale", "x-complexes": "complexes", "x-arithmetique": "arithmetique", "x-graphes": "graphes", "c-suites": "suites", "c-fonctions": "logarithme", "c-integrales": "integrales", "c-probas": "binomiale", "c-stats": "nuage" };
for (const k of Object.keys(ILLUS)) ILLUS[k] = ILLUS[k].replace(/<path class="il-axe" d="M(\d+) (\d+)h(\d+)M(\d+) (\d+)V(\d+)"\/>/, (m, x, y, L, x2, y2, ye) => { [x, y, L, x2, y2, ye] = [x, y, L, x2, y2, ye].map(Number); const xe = x + L;
  return `<path class="il-axe" d="M${x} ${y}h${L - 5}M${x2} ${y2}V${ye + 5}"/><path class="il-pointe-axe" d="M${xe} ${y}l-8 -4.5v9zM${x2} ${ye}l-4.5 8h9z"/>`; });
const illus = id => `<svg class="illus" viewBox="0 0 120 90" aria-hidden="true">${ILLUS[id] || ILLUS[ILLUS_ALIAS[id]] || ILLUS.calcul}</svg>`;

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

/* ---------- Onglets de niveau, regroupés par classe ---------- */
const CLASSE_NIVEAU = { "Seconde": "Seconde", "Première": "Première", "Première spécifique": "Première", "Première techno": "Première", "Terminale": "Terminale", "Maths expertes": "Terminale", "Maths complémentaires": "Terminale" };
const ONGLET_NIVEAU = { "Seconde": "Tronc commun", "Première": "Spécialité", "Première spécifique": "Maths spécifiques", "Première techno": "STMG, techno", "Terminale": "Spécialité", "Maths expertes": "Expertes", "Maths complémentaires": "Complé\u00admentaires" };
function ongletsNiveau(courant, cible) {
  const groupes = [];
  for (const nv of NIVEAUX_SCOL()) {
    const cl = CLASSE_NIVEAU[nv] || nv, g = groupes.find(x => x.cl === cl);
    g ? g.nvs.push(nv) : groupes.push({ cl, nvs: [nv] });
  }
  const bouton = nv => {
    const nb = domainesDu(nv).reduce((t, d) => t + d.capacites.length, 0);
    return `<button type="button" role="tab" aria-selected="${nv === courant}" data-niveau="${nv}" data-cible="${cible}" aria-label="${NOM_NIVEAU[nv] || nv}"><span class="on-nom">${ONGLET_NIVEAU[nv] || NOM_NIVEAU[nv] || nv}</span><span class="on-nb">${nb} capacités</span></button>`;
  };
  return `<div class="onglets-niveau" role="tablist" aria-label="Niveau">${groupes.map(g => `<div class="on-groupe"><span class="on-classe">${g.cl}</span><div class="on-boutons">${g.nvs.map(bouton).join("")}</div></div>`).join("")}</div>`;
}
function brancherNiveau(z, rendu) {
  z.querySelectorAll("[data-niveau]").forEach(b => b.onclick = () => { S.niveau = b.dataset.niveau; sauver(); rendu(); });
  z.querySelectorAll("[data-prof-t]").forEach(a => a.addEventListener("click", () => { S.bac = Object.assign(S.bac || {}, { profilT: a.dataset.profT }); sauver(); }));
}

/* ---------- Tuiles de domaine (accueil) ---------- */
function tuile(d) {
  const p = progression(d);
  return `<a class="tuile" href="#/carte/${d.id}" style="--teinte:var(--t-${d.id}, var(--accent))">
    <span class="tuile-illus">${illus(d.id)}</span>
    <span class="tuile-corps"><span class="niveau-scol">${NOM_NIVEAU[d.niveau] || d.niveau}</span><strong>${d.titre}</strong>
    <span class="tuile-resume">${d.resume}</span>
    <span class="tuile-pied">${anneau(d, 52)}<span class="barre-dom">${d.capacites.map(id => `<i class="${STATUTS[statut(id)].classe}"></i>`).join("")}</span><span class="tuile-go" aria-hidden="true">→</span></span></span></a>`;
}
function tuilesNiveau(nv) {
  const tuileBac = (href, classe, titre, resume, prof) => `<a class="tuile tuile-extra tuile-bac" href="${href}"${prof ? ` data-prof-t="${prof}"` : ""}><span class="tuile-illus">${illus("bac")}</span><span class="tuile-corps"><span class="niveau-scol">${classe}</span><strong>${titre}</strong><span class="tuile-resume">${resume}</span><span class="tuile-pied"><span class="tuile-go" aria-hidden="true">→</span></span></span></a>`;
  const extra = nv === "Seconde"
    ? `<a class="tuile tuile-extra" href="#/flash"><span class="tuile-illus">${illus("flash")}</span><span class="tuile-corps"><span class="niveau-scol">Seconde</span><strong>Automatismes en séries flash</strong><span class="tuile-resume">Toute la liste « Automatismes » du programme, en séries de 10 questions corrigées aussitôt.</span></span></a>`
    : CLASSE_NIVEAU[nv] === "Terminale"
      ? nv === "Terminale"
        ? tuileBac("#/terminale", "Terminale", "Préparer le bac : exercices de 5 points", "Des exercices à questions enchaînées écrits d'après les sujets de bac, des demi-sujets et des sujets complets, corrigés question par question.", "tspe")
        /* Options : pas d'épreuve finale au bac. */
        : tuileBac("#/terminale", nv, "Exercices de type bac", "Des exercices de 5 points à questions enchaînées, seuls ou par deux, corrigés question par question. Cette option n'a pas d'épreuve finale : ils servent à s'entraîner aux contrôles.", nv === "Maths expertes" ? "texp" : "tcomp")
      : tuileBac("#/bac", "Première", "Épreuve anticipée : automatismes et exercices", "Les deux parties de l'épreuve : automatismes chronométrés ou à imprimer, et deux ou trois exercices à plusieurs questions sur 14 points.");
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
  sec.id = "ton-parcours";
  /* Un élève qui revient (parcours choisi, capacité évaluée ou exercice fait) retrouve d'abord ses domaines ;
     la présentation du site passe ensuite. Pour une première visite, l'ordre ne change pas. */
  const habitue = !!S.niveau || S.total > 0 || DOMAINES.some(evalue), voies = z.querySelector(".deux-voies");
  if (habitue && voies) { vieux.remove(); voies.before(sec); z.querySelector(".hero").classList.add("hero-court"); }
  else vieux.replaceWith(sec);
};

/* ---------- La carte : bannière de domaine et parcours en tremplins ---------- */
const DECALAGES = [0, 1, 2, 1.4, .5, 1.1, 2, 1.2, .3, 1, 1.9, 1];      // positions horizontales des étapes (en pas)
/* Domaine ouvert par défaut : celui de la prochaine étape, sinon le premier qui n'est pas entièrement acquis. */
function domaineParDefaut(nv) {
  const doms = domainesDu(nv), lien = prochaineEtape(true).lien;
  const m = lien.match(/#\/(cap|test)\/([\w-]+)/);
  if (m) { const d = m[1] === "test" ? doms.find(x => x.id === m[2]) : doms.find(x => x.capacites.includes(m[2])); if (d) return d; }
  return doms.find(d => progression(d).ac < d.capacites.length) || doms[0];
}
/* Panneau du haut : quoi faire maintenant, et les révisions du jour (la consolidation, visible). */
function panneauGuide(nv) {
  const et = prochaineEtape(true), dejaVu = domainesDu(nv).some(evalue);   // les révisions ont leur encadré à droite
  const ids = TOUTES(), dues = ids.filter(aReviser);   // les révisions de tous les niveaux
  const suivantes = ids.map(id => S.caps[id]).filter(s => s && s.b >= 3 && s.next && s.next > aujourdhui()).map(s => s.next).sort();
  const rev = dues.length
    ? `<p class="pg-titre">${pluriel(dues.length, "capacité")} à revoir aujourd'hui</p>
       <ul class="pg-revs">${dues.slice(0, 5).map(id => `<li><a href="#/cap/${id}">${capParId(id).titre}</a></li>`).join("")}${dues.length > 5 ? `<li class="muet">et ${dues.length - 5} autre${dues.length - 5 > 1 ? "s" : ""}</li>` : ""}</ul>
       <a class="btn" href="#/seance">Faire mes révisions</a>`
    : suivantes.length
      ? `<p class="pg-titre">Rien à revoir aujourd'hui</p><p>Prochaine révision le <strong>${dateFr(suivantes[0])}</strong>. Une capacité acquise revient à 2, 7 puis 21 jours : c'est ce qui la fait tenir.</p>`
      : `<p class="pg-titre">Tes révisions</p><p>Chaque capacité acquise reviendra ici à 2 jours, 7 jours puis 21 jours. Les réussir du premier coup la <strong>consolide</strong>.</p>`;
  return `<section class="panneau-guide" aria-label="Que faire maintenant">
    <div class="pg-go">${illus(dejaVu ? "flash" : "bac").replace('class="illus"', 'class="illus pg-illus"')}
      <div><p class="pg-sur">${dejaVu ? "Reprends ici" : "Par où commencer ?"}</p><p class="pg-texte">${et.texte}</p><a class="btn" href="${et.lien}">${et.bouton} →</a></div></div>
    <div class="pg-rev${dues.length ? " pg-chaud" : ""}">${rev}</div>
  </section>`;
}
/* Teinte d'un domaine, la même que sa tuile d'accueil (pêche, bleu, vert, en alternance). */
const teinte = d => ["t-peche", "t-bleu", "t-vert"][domainesDu(d.niveau).indexOf(d) % 3];
/* Vignette compacte d'un domaine : sert aussi de sélecteur. */
function vignette(d, actif) {
  const p = progression(d);
  return `<a class="vignette ${teinte(d)}${actif ? " actif" : ""}" href="#/carte/${d.id}" ${actif ? 'aria-current="page"' : ""}>
    <span class="vi-illus">${illus(d.id)}</span>
    <span class="vi-corps"><strong>${d.titre}</strong><span class="vi-pied"><span class="barre-dom">${d.capacites.map(id => `<i class="${STATUTS[statut(id)].classe}"></i>`).join("")}</span><span class="vi-nb">${p.ac}/${p.n}</span></span></span></a>`;
}
V.carte = (z, idDom) => {
  const dIci = idDom && DOMAINES.find(d => d.id === idDom);
  if (dIci && dIci.niveau !== niveauCourant()) { S.niveau = dIci.niveau; sauver(); }
  const nv = niveauCourant(), d = dIci || domaineParDefaut(nv);
  const prochaine = (() => { const m = prochaineEtape(true).lien.match(/#\/cap\/([\w-]+)/); return m ? m[1] : null; })();
  const p = progression(d);
  z.innerHTML = `
  <div class="carte-tete"><h1>Ma carte</h1>${ongletsNiveau(nv, "carte")}</div>
  ${panneauGuide(nv)}
  <nav class="vignettes" aria-label="Domaines">${domainesDu(nv).map(x => vignette(x, x === d)).join("")}</nav>
  <section class="dom-carte" id="parcours">
    <header class="banniere ${teinte(d)}">
      <div class="ban-illus">${illus(d.id)}</div>
      <div class="ban-texte"><span class="niveau-scol">${NOM_NIVEAU[d.niveau] || d.niveau}</span><h2>${d.titre}</h2><p>${d.resume}</p>
        <div class="actions">${evalue(d) ? `<a class="btn secondaire" href="#/test/${d.id}">Refaire le test</a>` : `<a class="btn" href="#/test/${d.id}">Faire le point (${pluriel(d.capacites.length, "question")})</a>`}</div></div>
      <div class="ban-anneau">${anneau(d, 96)}<span>${p.ac ? `${p.pct} % acquis` : evalue(d) ? "En route !" : "Pas encore évalué"}</span></div>
    </header>
    <p class="legende-fine" aria-label="Légende">${["nv", "tr", "ec", "ac", "co"].map(st => `<span class="${STATUTS[st].classe}"><i></i>${STATUTS[st].nom}</span>`).join("")}</p>
    <ol class="parcours">${d.capacites.map((id, i) => {
      const c = capParId(id), s = S.caps[id], st = STATUTS[statut(id)].classe;
      return `<li class="etape-p" style="--dec:${DECALAGES[i % DECALAGES.length]}">
        <a href="#/cap/${id}" class="noeud ${st}${id === prochaine ? " ici" : ""}" aria-label="${i + 1}. ${c.titre} : ${STATUTS[statut(id)].nom}">
          <span class="noeud-rond">${niveau(id) >= 3 ? "✓" : i + 1}</span>
          <span class="noeud-carte"><strong>${c.titre}</strong><span class="etat">${puce(id)}${aReviser(id) ? `<span class="puce st-rev">À réviser</span>` : ""}${id === prochaine ? `<span class="puce st-ici">Prochaine étape</span>` : ""}</span>${jauge(s ? s.b : undefined)}</span>
        </a></li>`;
    }).join("")}</ol>
  </section>`;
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

/* ---------- Recherche d'une capacité (accueil, carte, index) ---------- */
const sansAccents = t => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const texteBrut = t => String(t || "").replace(/<[^>]+>/g, " ").replace(/\$[^$]*\$/g, " ").replace(/\\[a-zA-Z]+/g, " ");
/* Index : titre et nom court (poids fort), domaine, ligne du programme et l'essentiel de la fiche. */
let INDEX_CAPS = null;
function indexCaps() {
  return INDEX_CAPS || (INDEX_CAPS = DOMAINES.flatMap(d => d.capacites.map((id, i) => {
    const c = capParId(id);
    return { c, d, i, fort: sansAccents(`${c.titre} ${c.court}`), faible: sansAccents(`${d.titre} ${texteBrut(c.bo)} ${c.fiche.essentiel.map(texteBrut).join(" ")}`) };
  })));
}
/* Une capacité partagée entre niveaux n'apparaît qu'une fois : dans le niveau choisi si elle en fait partie. */
const entreesUniques = es => { const vu = new Map(); for (const e of es) { const d = vu.get(e.c.id); if (!d || (d.d.niveau !== niveauCourant() && e.d.niveau === niveauCourant())) vu.set(e.c.id, e); } return [...vu.values()]; };
function chercherCaps(q) {
  const mots = sansAccents(q).split(/[^a-z0-9²]+/).filter(m => m.length > 1);
  if (!mots.length) return [];
  return indexCaps().map(e => {
    let score = 0;
    for (const m of mots) { const racine = m.length > 4 ? m.slice(0, -1) : m; if (e.fort.includes(racine)) score += 3; else if (e.faible.includes(racine)) score += 1; else return null; }
    return { ...e, score: score + (e.d.niveau === niveauCourant() ? .5 : 0) };
  }).filter(Boolean).sort((a, b) => b.score - a.score).filter((e, i, t) => t.findIndex(f => f.c.id === e.c.id) === i);
}
const ligneCap = e => `<li><a class="res-cap" href="#/cap/${e.c.id}"><span class="res-titre">${e.c.titre}</span><span class="res-dom">${NOM_NIVEAU[e.d.niveau] || e.d.niveau} · ${e.d.titre}</span><span class="res-etat">${puce(e.c.id)}${aReviser(e.c.id) ? `<span class="puce st-rev">À réviser</span>` : ""}</span></a></li>`;
function boiteRecherche(id) {
  return `<div class="recherche" role="search"><label for="${id}" class="sr">Chercher une capacité</label>
    <input id="${id}" type="search" placeholder="Chercher une capacité : fraction, dérivée, cercle…" autocomplete="off" spellcheck="false">
    <ul class="res-liste" hidden aria-live="polite"></ul></div>`;
}
function brancherRecherche(z, id) {
  const champ = z.querySelector("#" + id), liste = champ && champ.nextElementSibling;
  if (!champ) return;
  champ.oninput = () => {
    const q = champ.value.trim(), r = chercherCaps(q);
    liste.hidden = !q;
    liste.innerHTML = r.length ? r.slice(0, 8).map(ligneCap).join("") + (r.length > 8 ? `<li class="res-plus"><a href="#/capacites">Voir toutes les capacités</a></li>` : "")
      : `<li class="res-vide">Aucune capacité ne correspond à « ${esc(q)} ». Essaie un autre mot ou <a href="#/capacites">parcours la liste complète</a>. Si c'est un automatisme (Pythagore, Thalès, conversions…), il est dans les <a href="#/flash">séries Flash</a>.</li>`;
  };
  champ.onkeydown = ev => { if (ev.key === "Enter") { const a = liste.querySelector("a.res-cap"); if (a) location.hash = a.getAttribute("href"); } if (ev.key === "Escape") { champ.value = ""; champ.oninput(); } };
}
const lienIndex = () => `<p class="lien-index"><a href="#/capacites">Toutes les capacités (${CAPACITES.length}) →</a></p>`;

/* L'accueil et la carte reçoivent la recherche et le lien vers l'index. */
const accueilParcours = V.accueil;
V.accueil = z => {
  accueilParcours(z);
  const sec = z.querySelector(".parcours-niveaux"); if (!sec) return;
  const poser = () => {
    if (!sec.querySelector(".recherche")) sec.querySelector(".pn-tete").insertAdjacentHTML("afterend", boiteRecherche("q-accueil"));
    if (!sec.querySelector(".lien-index")) sec.insertAdjacentHTML("beforeend", lienIndex());
    brancherRecherche(sec, "q-accueil");
  };
  poser();
  new MutationObserver(() => { if (!sec.querySelector(".recherche")) poser(); }).observe(sec, { childList: true });   // après un changement de niveau
};
const carteParcours = V.carte;
V.carte = (z, idDom) => {
  carteParcours(z, idDom);
  const v = z.querySelector(".vignettes"); if (!v) return;
  v.insertAdjacentHTML("beforebegin", boiteRecherche("q-carte"));
  v.insertAdjacentHTML("afterend", lienIndex());
  brancherRecherche(z, "q-carte");
};

/* ---------- Index : toutes les capacités, par niveau et par domaine, avec filtres ---------- */
const FILTRES_INDEX = [["tout", "Toutes"], ["tr", "À travailler"], ["ec", "En cours"], ["rev", "À réviser"], ["ac", "Acquises"], ["nv", "Non évaluées"]];
const filtreOk = (id, f) => f === "tout" || (f === "rev" ? aReviser(id) : f === "ac" ? ["ac", "co"].includes(statut(id)) : statut(id) === f);
V.capacites = z => {
  let filtre = "tout", q = "";
  z.innerHTML = `<div class="carte-tete"><h1>Toutes les capacités</h1><button type="button" class="btn secondaire" id="imprimer-index">Imprimer</button></div>
    <p class="intro">${CAPACITES.length} capacités, réparties en ${NIVEAUX_SCOL().length} parcours : ${NIVEAUX_SCOL().map(nv => `${NOM_NIVEAU[nv] || nv} (${domainesDu(nv).reduce((n, d) => n + d.capacites.length, 0)})`).join(", ")}. Certaines sont communes à plusieurs parcours. Touche une capacité pour ouvrir sa fiche, son exercice guidé et ses exercices.</p>
    <div class="index-outils"><input id="q-index" type="search" placeholder="Filtrer : fraction, dérivée, cercle…" autocomplete="off" aria-label="Filtrer les capacités">
    <div class="filtres" role="group" aria-label="Filtrer par état">${FILTRES_INDEX.map(([k, t]) => `<button type="button" class="filtre" data-f="${k}" aria-pressed="${k === "tout"}">${t}<span class="nb"></span></button>`).join("")}</div></div>
    <div id="index-corps"></div>`;
  const dessiner = () => {
    const trouves = q ? new Set(chercherCaps(q).map(e => e.c.id)) : null;
    const ok = id => filtreOk(id, filtre) && (!trouves || trouves.has(id));
    z.querySelectorAll(".filtre").forEach(b => { const n = TOUTES().filter(id => filtreOk(id, b.dataset.f) && (!trouves || trouves.has(id))).length; b.querySelector(".nb").textContent = n; b.setAttribute("aria-pressed", b.dataset.f === filtre); });
    const html = NIVEAUX_SCOL().map(nv => {
      const blocs = domainesDu(nv).map(d => {
        const ids = d.capacites.filter(ok); if (!ids.length) return "";
        return `<section class="index-dom"><h3><a href="#/carte/${d.id}">${d.titre}</a><span class="muet">${progression(d).ac}/${d.capacites.length} acquises</span></h3>
          <ol class="index-liste">${ids.map(id => { const c = capParId(id), s = S.caps[id]; return `<li><a href="#/cap/${id}"><span class="ix-num">${d.capacites.indexOf(id) + 1}</span><span class="ix-titre">${c.titre}</span><span class="ix-etat">${puce(id)}${aReviser(id) ? `<span class="puce st-rev">À réviser</span>` : ""}</span>${jauge(s ? s.b : undefined)}</a></li>`; }).join("")}</ol></section>`;
      }).join("");
      return blocs ? `<h2 class="index-niv">${NOM_NIVEAU[nv] || nv}</h2>${blocs}` : "";
    }).join("");
    z.querySelector("#index-corps").innerHTML = html || `<p class="muet">Aucune capacité ne correspond. <button type="button" class="btn lien" id="tout-voir">Tout afficher</button></p>`;
    const tv = z.querySelector("#tout-voir"); if (tv) tv.onclick = () => { filtre = "tout"; q = ""; z.querySelector("#q-index").value = ""; dessiner(); };
  };
  z.querySelectorAll(".filtre").forEach(b => b.onclick = () => { filtre = b.dataset.f; dessiner(); });
  z.querySelector("#q-index").oninput = ev => { q = ev.target.value.trim(); dessiner(); };
  z.querySelector("#imprimer-index").onclick = () => window.print();
  dessiner();
};


/* ----- Racines carrées à la française dans le texte courant : le trait du radical couvre tout le radicande ----- */
/* Les formules rendues par KaTeX ont déjà leur radical ; ici, seul le texte simple (« √2/2 », « √u », « √(−Δ) »). */
const RE_RAC = /√(\(([^()]*)\)|[−-]?\d+(?:,\d+)?|[−-]?[A-Za-zΔ](?![A-Za-zÀ-ÿ]))/;
function racinesFrancaises(racine) {
  const vus = [], w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeValue.includes("√") && !n.parentElement.closest("code, pre, textarea, script, style, svg, math-field, .katex, .ML__keyboard, .rac, [contenteditable]") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
  while (w.nextNode()) vus.push(w.currentNode);
  vus.forEach(n => {
    let t = n.nodeValue, m; const frag = document.createDocumentFragment();
    while ((m = RE_RAC.exec(t))) {
      if (m.index) frag.append(t.slice(0, m.index));
      const r = document.createElement("span"), sous = document.createElement("span");
      r.className = "rac"; sous.className = "rac-sous"; sous.textContent = m[2] !== undefined ? m[2] : m[1];
      r.append(sous); frag.append(r); t = t.slice(m.index + m[0].length);
    }
    if (frag.childNodes.length) { if (t) frag.append(t); n.replaceWith(frag); }
  });
}
if (typeof MutationObserver !== "undefined" && document.body) {
  let prevu = false;
  const passer = () => { prevu = false; racinesFrancaises(document.body); };
  new MutationObserver(() => { if (!prevu) { prevu = true; requestAnimationFrame(passer); } }).observe(document.body, { childList: true, subtree: true, characterData: true });
  passer();
}
