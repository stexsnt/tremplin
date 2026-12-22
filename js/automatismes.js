"use strict";
/* Automatismes de l'épreuve anticipée de mathématiques (fin de première).
   Format : note de service du 11 septembre 2026 (BO spécial n° 4 du 17 septembre 2026) — première partie
   notée sur 6 points, « liste de questions à réponses courtes », sans calculatrice.
   Liste des automatismes : programmes de première (BO n° 14 du 2 avril 2026), commune aux trois sujets
   (spécialité, mathématiques spécifiques de l'enseignement scientifique, voie technologique), à laquelle
   s'ajoutent les automatismes de seconde.
   Chaque générateur renvoie un exercice { enonce, attendu, correction } (voir capacites.js) ;
   « profils » restreint un générateur à certains sujets, « cap » renvoie à la capacité de Tremplin à retravailler. */

const PROFILS = {
  spe: { nom: "Spécialité mathématiques", court: "Spécialité", detail: "Voie générale, avec la spécialité maths", questions: 8, minutes: 20 },
  spec: { nom: "Mathématiques spécifiques (enseignement scientifique)", court: "Maths spécifiques", detail: "Voie générale, sans la spécialité maths", questions: 8, minutes: 20 },
  techno: { nom: "Voie technologique (STMG, STI2D, ST2S…)", court: "Voie technologique", detail: "STMG, STI2D, ST2S, STL, STD2A, STHR", questions: 12, minutes: 25 }
};

/* ---------- Dessins (SVG) ---------- */
function repere({ xmin, xmax, ymin, ymax, u = 32, pas = 1 }, dessin, legende) {
  const m = 18, W = (xmax - xmin) * u + 2 * m, H = (ymax - ymin) * u + 2 * m;
  const X = x => +(m + (x - xmin) * u).toFixed(1), Y = y => +(m + (ymax - y) * u).toFixed(1);
  let s = "";
  for (let x = xmin; x <= xmax; x++) s += `<line class="g-grille" x1="${X(x)}" y1="${Y(ymin)}" x2="${X(x)}" y2="${Y(ymax)}"/>`;
  for (let y = ymin; y <= ymax; y++) s += `<line class="g-grille" x1="${X(xmin)}" y1="${Y(y)}" x2="${X(xmax)}" y2="${Y(y)}"/>`;
  s += `<line class="g-axe" x1="${X(xmin)}" y1="${Y(0)}" x2="${X(xmax)}" y2="${Y(0)}" marker-end="url(#fl)"/><line class="g-axe" x1="${X(0)}" y1="${Y(ymin)}" x2="${X(0)}" y2="${Y(ymax)}" marker-end="url(#fl)"/>`;
  for (let x = xmin; x <= xmax; x += pas) if (x !== 0 && x < xmax) s += `<text x="${X(x)}" y="${Y(0) + 13}" text-anchor="middle">${String(x).replace("-", "−")}</text>`;
  for (let y = ymin; y <= ymax; y += pas) if (y !== 0 && y < ymax) s += `<text x="${X(0) - 5}" y="${Y(y) + 4}" text-anchor="end">${String(y).replace("-", "−")}</text>`;
  s += `<text x="${X(0) - 5}" y="${Y(0) + 13}" text-anchor="end">0</text>`;
  return `<svg class="graphe" viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="${legende}"><defs><marker id="fl" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" class="g-fleche"/></marker></defs>${s}${dessin(X, Y)}</svg>`;
}
const courbe = (pts, X, Y, nom) => `<polyline class="g-courbe" points="${pts.map(([x, y]) => X(x) + "," + Y(y)).join(" ")}"/>` + (nom ? `<text class="g-nom" x="${X(pts[0][0]) + 8}" y="${Y(pts[0][1]) + (pts[1][1] > pts[0][1] ? 16 : -8)}">${nom}</text>` : "");

/* Droite d'équation y = mx + p dans un repère [-5 ; 5]². */
function droiteSVG(m, p) {
  return repere({ xmin: -5, xmax: 5, ymin: -5, ymax: 5 }, (X, Y) => {
    const mv = qVal(m), bouts = [];
    for (const x of [-5, 5]) { const y = mv * x + p; if (y >= -5 && y <= 5) bouts.push([x, y]); }
    for (const y of [-5, 5]) { const x = (y - p) / mv; if (x > -5 && x < 5) bouts.push([x, y]); }
    bouts.sort((u, v) => u[0] - v[0]); const [u, v] = [bouts[0], bouts[bouts.length - 1]];
    return `<line class="g-courbe" x1="${X(u[0])}" y1="${Y(u[1])}" x2="${X(v[0])}" y2="${Y(v[1])}"/><text class="g-nom" x="${X(v[0]) - 6}" y="${Y(v[1]) + (mv > 0 ? 16 : -6)}" text-anchor="end">d</text>`;
  }, "Droite d");
}
/* Fonction affine par morceaux à nœuds entiers, sans palier, entre deux valeurs. */
function marche(r, xmin, xmax, ymin, ymax) {
  const pts = [[xmin, r.ent(ymin + 1, ymax - 1)]];
  for (let x = xmin + 1; x <= xmax; x++) { let y, k = 0; do y = pts[pts.length - 1][1] + r.choix([-2, -1, 1, 2]); while ((y <= ymin || y >= ymax) && ++k < 50); pts.push([x, Math.max(ymin + 1, Math.min(ymax - 1, y))]); }
  return pts;
}
/* Courbe « en bosse » (croissante puis décroissante) ou « en creux », nœuds entiers, strictement monotone par morceaux. */
function bosse(r, xmin, xmax, creux) {
  const sommet = r.ent(xmin + 2, xmax - 2), pts = [];
  let y = creux ? r.ent(2, 4) : r.ent(-4, -2);
  for (let x = xmin; x <= xmax; x++) { pts.push([x, y]); y += (x < sommet ? 1 : -1) * (creux ? -1 : 1) * r.choix([1, 1, 2]); }
  if (pts.some(p => p[1] < -5 || p[1] > 5)) return bosse(r, xmin, xmax, creux);   // la courbe reste dans le cadre
  return { pts, sommet };
}

function boite({ min, q1, me, q3, max }, a, b, pas, titre) {
  const W = 360, g = 20, u = (W - 2 * g) / (b - a), X = v => +(g + (v - a) * u).toFixed(1);
  let s = `<line class="g-axe" x1="${g}" y1="70" x2="${W - g}" y2="70"/>`;
  for (let v = a; v <= b; v += pas) s += `<line class="g-axe" x1="${X(v)}" y1="66" x2="${X(v)}" y2="74"/><text x="${X(v)}" y="88" text-anchor="middle">${v}</text>`;
  s += `<line class="g-boite" x1="${X(min)}" y1="35" x2="${X(q1)}" y2="35"/><line class="g-boite" x1="${X(q3)}" y1="35" x2="${X(max)}" y2="35"/>`;
  s += `<rect class="g-boite g-corps" x="${X(q1)}" y="20" width="${X(q3) - X(q1)}" height="30"/><line class="g-boite g-med" x1="${X(me)}" y1="20" x2="${X(me)}" y2="50"/>`;
  s += `<line class="g-boite" x1="${X(min)}" y1="27" x2="${X(min)}" y2="43"/><line class="g-boite" x1="${X(max)}" y1="27" x2="${X(max)}" y2="43"/>`;
  return `<svg class="graphe large" viewBox="0 0 ${W} 96" role="img" aria-label="${titre}">${s}</svg>`;
}
function barres(cats, effs, titreX) {
  const W = 340, H = 190, g = 34, bas = 150, max = Math.ceil(Math.max(...effs) / 2) * 2 + 2, uy = (bas - 15) / max, l = (W - g - 10) / cats.length;
  let s = "";
  for (let v = 0; v <= max; v += 2) s += `<line class="g-grille" x1="${g}" y1="${bas - v * uy}" x2="${W - 6}" y2="${bas - v * uy}"/><text x="${g - 5}" y="${bas - v * uy + 4}" text-anchor="end">${v}</text>`;
  cats.forEach((c, i) => { s += `<rect class="g-barre" x="${g + i * l + l * .2}" y="${bas - effs[i] * uy}" width="${l * .6}" height="${effs[i] * uy}"/><text x="${g + i * l + l / 2}" y="${bas + 15}" text-anchor="middle">${c}</text>`; });
  s += `<line class="g-axe" x1="${g}" y1="${bas}" x2="${W - 6}" y2="${bas}"/><text x="${W / 2}" y="${H - 6}" text-anchor="middle">${titreX}</text><text x="4" y="10">effectif</text>`;
  return `<svg class="graphe large" viewBox="0 0 ${W} ${H}" role="img" aria-label="Diagramme en barres">${s}</svg>`;
}
const barre = t => `<tspan text-decoration="overline">${t}</tspan>`;
function arbre(pA, pBA, pBnA) {
  const t = (x, y, txt, cl = "") => `<text x="${x}" y="${y}" class="${cl}">${txt}</text>`, l = (x1, y1, x2, y2) => `<line class="g-axe" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  const d = v => txtDec(v);
  const s = l(10, 100, 110, 45) + l(10, 100, 110, 155) + t(120, 50, "A", "g-ev") + t(118, 160, barre("A"), "g-ev")
    + l(140, 45, 240, 18) + l(140, 45, 240, 72) + l(140, 155, 240, 128) + l(140, 155, 240, 182)
    + t(248, 23, "B", "g-ev") + t(248, 77, barre("B"), "g-ev") + t(248, 133, "B", "g-ev") + t(248, 187, barre("B"), "g-ev")
    + t(44, 62, d(pA), "g-p") + t(44, 148, d(qSub(Q(1), pA)), "g-p") + t(172, 22, d(pBA), "g-p") + t(172, 76, d(qSub(Q(1), pBA)), "g-p") + t(172, 132, d(pBnA), "g-p") + t(172, 186, d(qSub(Q(1), pBnA)), "g-p");
  return `<svg class="graphe" viewBox="0 0 280 200" width="280" role="img" aria-label="Arbre pondéré : P(A) = ${d(pA)}, P_A(B) = ${d(pBA)}, P de B sachant non A = ${d(pBnA)}">${s}</svg>`;
}
const tableau = (lignes, cols, cases) => `<table class="tab-enonce"><thead><tr><th></th>${cols.map(c => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${lignes.map((li, i) => `<tr><th scope="row">${li}</th>${cases[i].map(v => `<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const dec = q => texDec(q);

/* ---------- Les familles d'automatismes ---------- */
const capFlash = id => r => capParId(id).flash(r);
const capExo = (id, nom) => r => capParId(id).exos.find(g => g.name === nom)(r);

const FAMILLES = [
{
  id: "numerique", titre: "Calcul numérique", resume: "comparaisons, fractions, puissances, écritures d'un nombre, ordres de grandeur, vraisemblance, conversions",
  gens: [
    { f(r) {
      const A = fraction(r, 9), Bd = r.choix([Q(r.ent(1, 99), 100), Q(r.ent(1, 9), 10)]);
      if (qEq(A, Bd) || qEstDecimal(A)) return this.f(r);
      const grand = qVal(A) > qVal(Bd) ? A : Bd;
      return { enonce: T`Quel est le plus grand des deux nombres $${texQ(A)}$ et $${texDec(Bd)}$ ?`, attendu: N(qEq(grand, A) ? texQ(A) : texDec(Bd), "fini", [er(qEq(grand, A) ? texDec(Bd) : texQ(A), "Compare-les sous la même écriture, par exemple en calculant la différence ou en passant tout en écriture décimale.")]), correction: T`$${texQ(A)}\approx${texDec(Q(Math.round(1000 * qVal(A)), 1000))}$, donc le plus grand est $${qEq(grand, A) ? texQ(A) : texDec(Bd)}$.` };
    } },
    { cap: "fractions", f: capFlash("fractions") },
    { cap: "fractions", f(r) {
      const n = r.ent(2, 9), k = r.choix(["double", "triple", "moitié"]), v = k === "double" ? Q(1, 2 * n) : k === "triple" ? Q(1, 3 * n) : Q(2, n);
      return { enonce: `Quel est l'inverse ${k === "moitié" ? "de la moitié" : "du " + k} de ${n} ?`, attendu: N(texQ(v), "fini", [er(String(k === "double" ? 2 * n : k === "triple" ? 3 * n : n / 2), "C'est le nombre lui-même : l'inverse de a est 1/a.")]), correction: T`${k === "moitié" ? `La moitié de ${n} est $\\frac{${n}}{2}$` : `Le ${k} de ${n} est ${k === "double" ? 2 * n : 3 * n}`}, son inverse est $${texQ(v)}$.` };
    } },
    { cap: "fractions", f(r) {
      const A = Q(1, r.ent(2, 5)), B = Q(r.ent(1, 5), r.ent(2, 6)); if (qEq(A, B) || B.d === 1) return this.f(r);
      const v = qAdd(qDiv(A, B), Q(1));
      return { enonce: T`On considère $A=${texQ(A)}$ et $B=${texQ(B)}$. Calcule $\frac{A}{B}+1$.`, attendu: N(texQ(v), "fini", [er(texQ(qAdd(qMul(A, B), Q(1))), "Diviser par B, c'est multiplier par l'inverse de B.")]), correction: T`$\frac{A}{B}=${texQ(A)}\times${texQ(Q(B.d, B.n))}=${texQ(qDiv(A, B))}$, donc $\frac{A}{B}+1=${texQ(v)}$.` };
    } },
    { cap: "puissances", f: capFlash("puissances") },
    { cap: "puissances", f(r) {
      const a = r.ent(2, 9), n = r.ent(2, 5), p = r.ent(-4, -1);
      const v = qMul(Q(a), qPow(Q(10), n + p));
      return { enonce: T`Donne l'écriture décimale de $${a}\times10^{${n}}\times10^{${p}}$.`, attendu: N(texDec(v), "decimal", Math.abs(n * p) <= 12 ? [er(texDec(qMul(Q(a), qPow(Q(10), n * p))), T`On additionne les exposants : $10^{${n}}\times10^{${p}}=10^{${n + p}}$.`)] : []), correction: T`$10^{${n}}\times10^{${p}}=10^{${n + p}}$, donc le nombre vaut $${avecEspaces(texDec(v))}$.` };
    } },
    { f(r) {
      const [n, d] = r.choix([[1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 8], [3, 8], [7, 20], [9, 25], [3, 20], [1, 20], [11, 50]]), k = r.ent(0, 2);
      if (k === 0) return { enonce: T`Donne l'écriture décimale de $\frac{${n}}{${d}}$.`, attendu: N(texDec(Q(n, d)), "decimal"), correction: T`$\frac{${n}}{${d}}=${texDec(Q(n, d))}$` };
      if (k === 1) return { enonce: T`Écris $${texDec(Q(n, d))}$ sous forme de fraction irréductible.`, attendu: N(texQ(Q(n, d)), "irreductible"), correction: T`$${texDec(Q(n, d))}=${texQ(Q(n, d))}$` };
      return { enonce: T`Écris $\frac{${n}}{${d}}$ sous forme de pourcentage.`, attendu: N(texDec(Q(100 * n, d)), "fini", [er(texDec(Q(n, d)), "C'est l'écriture décimale : multiplie par 100 pour avoir un pourcentage.")], { pourcent: true, suffixe: T`\,\%` }), correction: T`$\frac{${n}}{${d}}=${texDec(Q(n, d))}=${texDec(Q(100 * n, d))}\,\%$` };
    } },
    { f(r) {
      const c = r.ent(0, 4);
      if (c === 0) { const h = r.choix([Q(3, 2), Q(5, 4), Q(9, 4), Q(1, 4), Q(3, 4), Q(13, 10), Q(5, 2)]); const m = qMul(h, Q(60)); return { enonce: T`Convertis $${texDec(h)}$ h en minutes.`, attendu: N(texDec(m), "fini", [er(String(Math.round(qVal(h) * 100)), "Une heure vaut 60 minutes, pas 100.")], { suffixe: T`\text{ min}` }), correction: T`$${texDec(h)}\times60=${texDec(m)}$ min` }; }
      if (c === 1) { const mi = r.choix([15, 30, 45, 6, 12, 24, 36, 48]), hh = r.ent(1, 3), v = qAdd(Q(hh), Q(mi, 60)); return { enonce: `Écris ${hh} h ${mi} min en heures, sous forme décimale.`, attendu: N(texDec(v), "fini", [er(`${hh}{,}${mi}`, `${mi} min ne font pas 0,${mi} h : ${mi} min = ${mi}/60 h.`)], { suffixe: T`\text{ h}` }), correction: T`$${mi}$ min $=\frac{${mi}}{60}$ h $=${texDec(Q(mi, 60))}$ h, donc $${texDec(v)}$ h.` }; }
      if (c === 2) { const v = r.choix([18, 36, 54, 72, 90, 108, 144]); return { enonce: `Une voiture roule à ${v} km/h. Quelle est sa vitesse en m/s ?`, attendu: N(String(v / 3.6), "fini", [er(String(v * 1000 / 60), "Une heure compte 3 600 secondes.")], { suffixe: T`\text{ m/s}` }), correction: T`$${v}$ km/h $=\frac{${v}\,000\text{ m}}{3\,600\text{ s}}=${v / 3.6}$ m/s` }; }
      if (c === 3) { const a = r.choix([Q(1, 4), Q(3, 2), Q(1, 2), Q(2), Q(3, 4), Q(1, 10)]); return { enonce: T`Convertis $${texDec(a)}$ m² en cm².`, attendu: N(texDec(qMul(a, Q(10000))), "fini", [er(texDec(qMul(a, Q(100))), T`$1\text{ m}=100\text{ cm}$, donc $1\text{ m}^2=100\times100=10\,000\text{ cm}^2$.`)], { suffixe: T`\text{ cm}^2` }), correction: T`$${texDec(a)}\times10\,000=${avecEspaces(texDec(qMul(a, Q(10000))))}$ cm²` }; }
      const l = r.choix([Q(3, 2), Q(1, 4), Q(5, 2), Q(3, 4), Q(1, 5)]); return { enonce: T`Convertis $${texDec(l)}$ L en cL.`, attendu: N(texDec(qMul(l, Q(100))), "fini", [er(texDec(qMul(l, Q(1000))), "1 L = 100 cL (et 1 000 mL).")], { suffixe: T`\text{ cL}` }), correction: T`$${texDec(l)}\times100=${texDec(qMul(l, Q(100)))}$ cL` };
    } },
    { f(r) {                     // conversions de volumes et débits (sujets 2026)
      const c = r.ent(0, 2);
      if (c === 0) { const v = r.choix([Q(3, 2), Q(5, 2), Q(1, 4), Q(12), Q(7, 10), Q(2)]); return { enonce: T`Convertis $${texDec(v)}$ cm³ en mm³.`, attendu: N(texDec(qMul(v, Q(1000))), "fini", [er(texDec(qMul(v, Q(100))), T`$1\text{ cm}=10\text{ mm}$, donc $1\text{ cm}^3=10^3=1\,000\text{ mm}^3$.`), er(texDec(qMul(v, Q(10))), T`Un volume : on multiplie par $10^3$, pas par 10.`)], { suffixe: T`\text{ mm}^3` }), correction: T`$1\text{ cm}^3=1\,000\text{ mm}^3$ : $${texDec(v)}\times1\,000=${milliers(qVal(qMul(v, Q(1000))))}$ mm³` }; }
      if (c === 1) { const v = r.choix([Q(3, 2), Q(5, 2), Q(1, 4), Q(2), Q(3, 4), Q(1, 2)]); return { enonce: T`Un aquarium contient $${texDec(v)}$ m³ d'eau. Combien de litres cela fait-il ?`, attendu: N(texDec(qMul(v, Q(1000))), "fini", [er(texDec(qMul(v, Q(100))), T`$1\text{ m}^3=1\,000\text{ dm}^3=1\,000$ L.`)], { suffixe: T`\text{ L}` }), correction: T`$1\text{ m}^3=1\,000$ L : $${texDec(v)}\times1\,000=${milliers(qVal(qMul(v, Q(1000))))}$ L` }; }
      const [im, mn] = r.choix([[3600, 2], [1440, 1], [7200, 5], [2400, 4], [1800, 1], [4800, 2]]), d = im / (60 * mn);
      return { enonce: `Une caméra enregistre ${milliers(im).replace("\\,", " ")} images en ${mn} minute${mn > 1 ? "s" : ""}. Combien d'images enregistre-t-elle par seconde ?`, attendu: N(String(d), "fini", [er(String(im / mn), "Ça, c'est le nombre d'images par minute : une minute compte 60 secondes.")].filter(e => e.valeur !== String(d))), correction: T`$${mn}$ min $=${60 * mn}$ s et $\frac{${milliers(im)}}{${60 * mn}}=${d}$ images par seconde.` };
    } }
  ]
},
{
  id: "algebrique", titre: "Calcul algébrique", resume: "calcul littéral, développer, factoriser, équations, inéquations, isoler une variable, formules",
  gens: [
    { cap: "developper", f: capFlash("developper") },
    { cap: "identites", f: capFlash("identites") },
    { cap: "factoriser", f: capFlash("factoriser") },
    { cap: "factoriser-ir", f: capFlash("factoriser-ir") },
    { cap: "equations", f: capExo("equations", "deuxCotes") },
    { cap: "produit-nul", f: capFlash("produit-nul") },
    { cap: "inequations", f(r) {
      const a = r.nz(-5, 5), s = r.nz(-6, 6), b = -a * s, op = r.choix([">", "<"]);
      const fin = a < 0 ? inverseOp[op] : op;
      return { enonce: T`Pour quelles valeurs de $x$ a-t-on $${affine(a, b)}${opTex[op]}0$ ? Donne l'ensemble des solutions.`, attendu: { type: "intervalle", valeur: intervalleDe(fin, Q(s)), erreurs: [{ valeur: intervalleDe(op, Q(s)), msg: a < 0 ? `Le coefficient de x est négatif : quand on divise par ${a}, le sens change.` : "Le coefficient de x est positif : le sens ne change pas." }] }, correction: T`$${affine(a, b)}${opTex[op]}0 \iff ${mono(a, 1)}${opTex[op]}${-b} \iff x${opTex[fin]}${s}$ : $S=${texIntervalle(intervalleDe(fin, Q(s)))}$.` };
    } },
    { cap: "inequations", f(r) {
      const p = r.nz(-6, 6), q = r.hors(-6, 6, [p, 0]), [a, b] = [Math.min(p, q), Math.max(p, q)], neg = r.oui();
      const I = neg ? { a: Q(a), b: Q(b), ao: false, bo: false } : null;
      if (!neg) return { enonce: T`Résous $${facteurTex(1, -p)}${facteurTex(1, -q)}=0$.`, attendu: { type: "solutions", valeur: `${p};${q}`, erreurs: [er(`${-p};${-q}`, "Attention au signe : x − a = 0 donne x = a.")] }, correction: T`$S=${texEnsemble([Q(p), Q(q)])}$` };
      return { enonce: T`Sur quel intervalle l'expression $${facteurTex(1, -p)}${facteurTex(1, -q)}$ est-elle négative ou nulle ?`, attendu: { type: "intervalle", valeur: I, erreurs: [{ valeur: { a: Q(a), b: Q(b), ao: true, bo: true }, msg: "« Négative ou nulle » : les valeurs où le produit s'annule sont comprises, crochets fermés." }] }, correction: T`Le produit s'annule en ${a} et ${b} ; un trinôme est du signe de son coefficient (ici positif) à l'extérieur des racines, donc négatif entre elles : $S=${texIntervalle(I)}$.` };
    } },
    { cap: "equations", f(r) {
      const k = r.ent(1, 12);
      return { enonce: T`Résous l'équation $x^2=${k * k}$.`, attendu: { type: "solutions", valeur: `${k};${-k}`, erreurs: [er(String(k), T`Deux nombres ont pour carré ${k * k} : $${k}$ et $${-k}$.`), er(`${k * k / 2}`, T`$x^2$ signifie $x\times x$, pas $2x$.`)] }, correction: T`$x^2=${k * k}\iff x=${k}$ ou $x=${-k}$ : $S=${texEnsemble([Q(-k), Q(k)])}$` };
    } },
    { cap: "equations", f(r) {
      const a = r.nz(-12, 12), b = r.hors(-6, 6, [0, 1, -1]), s0 = Q(a, b);
      return { enonce: T`Résous l'équation $\frac{${a}}{x}=${b}$ (avec $x\neq0$).`, attendu: N(texQ(s0), "fini", [er(texQ(Q(b, a)), T`$\frac{${a}}{x}=${b}$ donne $${a}=${b}x$, puis $x=\frac{${a}}{${b}}$.`), er(String(a * b), "On divise, on ne multiplie pas.")], { prefixe: "x=" }), correction: T`$${a}=${b}x$, donc $x=${a % b === 0 ? a / b : brut(a, b) + suite(a, b)}$.` };
    } },
    { f(r) {
      const a = Q(r.ent(1, 3), r.choix([2, 3, 4])), b = r.ent(2, 9), c = r.nz(-4, 4), d = r.ent(2, 5);
      const v = qAdd(a, Q(b * c, d));
      return { enonce: T`On considère la relation $F=a+\frac{bc}{d}$. Calcule $F$ pour $a=${texQ(a)}$, $b=${b}$, $c=${c}$ et $d=${d}$.`, attendu: N(texQ(v), "fini", [er(texQ(qDiv(qAdd(a, Q(b * c)), Q(d))), "La fraction ne porte que sur bc : on calcule d'abord bc/d, puis on ajoute a.")]), correction: T`$F=${texQ(a)}+\frac{${b}\times${par(c)}}{${d}}=${texQ(a)}${b * c < 0 ? "" : "+"}${texQ(Q(b * c, d))}=${texQ(v)}$` };
    } },
    { f(r) {
      const L = r.ent(4, 15), l = r.ent(2, L - 1), P = 2 * (L + l);
      return { enonce: T`Le périmètre d'un rectangle est $P=2(L+\ell)$. Sachant que $P=${P}$ et $L=${L}$, que vaut $\ell$ ?`, attendu: N(String(l), "fini", [er(String(P - L), T`$2(L+\ell)$ : il faut d'abord diviser $P$ par 2.`), er(String(P / 2 + L), "Attention au signe en isolant ℓ.")], { prefixe: T`\ell=` }), correction: T`$L+\ell=\frac{P}{2}=${P / 2}$, donc $\ell=${P / 2}-${L}=${l}$.` };
    } }
  ]
},
{
  id: "proportions", titre: "Proportions et pourcentages", resume: "partie, tout, proportion de proportion",
  gens: [
    { cap: "evolutions", f: capExo("evolutions", "proportion") },
    { f(r) {
      const [t, reste] = r.choix([[75, 9], [80, 6], [60, 12], [90, 3], [70, 9], [40, 15], [25, 21], [65, 7]]), tot = Math.round(reste * 100 / (100 - t));
      return { enonce: `Dans une classe, ${t} % des élèves étudient l'espagnol. Les autres, au nombre de ${reste}, étudient l'allemand. Combien d'élèves compte la classe ?`, attendu: N(String(tot), "fini", [er(String(Math.round(reste * 100 / t)), `Les ${reste} élèves représentent ${100 - t} % de la classe, pas ${t} %.`)]), correction: `Les ${reste} élèves représentent ${100 - t} % de la classe, donc la classe compte ${reste} × 100 / ${100 - t} = ${tot} élèves.` };
    } },
    { f(r) {
      const [n, d] = r.choix([[3, 5], [2, 3], [3, 4], [2, 5], [5, 6], [4, 7]]), k = r.ent(Math.ceil(90 / d), 48), part = n * k;
      return { enonce: T`Dans un lycée, ${part} élèves suivent une option, ce qui représente $\frac{${n}}{${d}}$ des élèves de première. Combien y a-t-il d'élèves en première ?`, attendu: N(String(d * k), "fini", [er(texQ(Q(part * n, d)), T`On cherche le tout : $\frac{${n}}{${d}}\times N=${part}$, donc $N=${part}\times\frac{${d}}{${n}}$.`)]), correction: T`$N=${part}\div\frac{${n}}{${d}}=${part}\times\frac{${d}}{${n}}=${d * k}$` };
    } },
    { f(r) {
      const N0 = r.choix([20, 25, 40, 50, 80, 200]), p = r.ent(1, N0 - 1), v = Q(100 * p, N0);
      if (!qEnt(v)) return this.f(r);
      return { enonce: `Sur ${N0} personnes interrogées, ${p} déclarent pratiquer un sport collectif. Quelle proportion cela représente-t-il, en pourcentage ?`, attendu: N(String(v.n), "fini", [er(texDec(Q(p, N0)), "C'est la proportion en écriture décimale : multiplie par 100.")], { pourcent: true, suffixe: T`\,\%` }), correction: T`$\frac{${p}}{${N0}}=${texDec(Q(p, N0))}=${v.n}\,\%$` };
    } },
    { f(r) {
      const a = r.choix([20, 40, 50, 60, 80]), b = r.choix([10, 20, 25, 50, 75]), v = a * b / 100;
      return { enonce: `Dans une entreprise, ${a} % des salariés sont des femmes et ${b} % d'entre elles travaillent à temps partiel. Quel pourcentage des salariés sont des femmes à temps partiel ?`, attendu: N(texDec(Q(a * b, 100)), "fini", [er(String(a + b), "Une proportion d'une proportion se multiplie : on n'additionne pas les pourcentages."), er(String(b), `${b} % est la part parmi les femmes seulement.`)], { pourcent: true, suffixe: T`\,\%` }), correction: T`$${texDec(Q(a, 100))}\times${texDec(Q(b, 100))}=${texDec(Q(a * b, 10000))}$, soit $${texDec(Q(a * b, 100))}\,\%$.` };
    } }
  ]
},
{
  id: "evolutions", titre: "Évolutions et variations", resume: "coefficient multiplicateur, taux, évolutions successives et réciproques",
  gens: [
    { cap: "evolutions", f: capExo("evolutions", "cm") },
    { cap: "evolutions", f: capExo("evolutions", "appliquer") },
    { cap: "evolutions", f: capExo("evolutions", "successives") },
    { cap: "evolutions", f: capExo("evolutions", "reciproque") },
    { cap: "evolutions", f(r) {
      const [a, b] = r.choix([[80, 92], [50, 60], [40, 30], [200, 150], [120, 150], [60, 45], [250, 300], [25, 30], [400, 360]]), t = Q(100 * (b - a), a);
      return { enonce: `Un prix passe de ${a} € à ${b} €. Quel est le taux d'évolution, en % ? (avec un signe − pour une baisse)`, attendu: N(texDec(t), "fini", [er(String(b - a), "C'est la variation absolue, en euros. Le taux est la variation divisée par la valeur de départ."), er(texDec(Q(100 * (b - a), b)), "On divise par la valeur de départ, pas par la valeur d'arrivée.")], { pourcent: true, suffixe: T`\,\%` }), correction: T`$\frac{${b}-${a}}{${a}}=${texDec(Q(b - a, a))}$, soit $${texDec(t)}\,\%$.` };
    } },
    { cap: "evolutions", f(r) {
      const [t, h] = r.choix([[20, true], [25, true], [50, true], [10, true], [20, false], [25, false], [40, false], [50, false]]), fin = r.choix([30, 60, 90, 120, 150, 240]), c = Q(h ? 100 + t : 100 - t, 100), ini = qDiv(Q(fin), c);
      if (!qEnt(qMul(ini, Q(100)))) return this.f(r);
      return { enonce: `Après ${h ? "une hausse" : "une baisse"} de ${t} %, un article coûte ${fin} €. Quel était son prix avant ${h ? "la hausse" : "la baisse"} ?`, attendu: N(texDec(ini), "fini", [er(String(h ? fin - t : fin + t), `On ne retire pas ${t} € : ${t} % portent sur le prix de départ.`), er(texDec(qMul(Q(fin), Q(h ? 100 - t : 100 + t, 100))), `Appliquer ${h ? "une baisse" : "une hausse"} de ${t} % ne ramène pas au prix de départ : on divise par le coefficient.`)], { suffixe: T`\text{ €}` }), correction: T`Prix initial $\times${texDec(c)}=${fin}$, donc prix initial $=\frac{${fin}}{${texDec(c)}}=${texDec(ini)}$ €.` };
    } },
    { cap: "evolutions", f(r) {
      const c = r.choix([Q(39, 40), Q(21, 20), Q(23, 20), Q(9, 10), Q(13, 10), Q(3, 4), Q(2), Q(49, 50), Q(103, 100)]), t = qMul(qSub(c, Q(1)), Q(100));
      return { enonce: T`Un prix est multiplié par $${texDec(c)}$. Quel est le taux d'évolution correspondant, en % ? (avec un signe − pour une baisse)`, attendu: N(texDec(t), "fini", [er(texDec(qMul(c, Q(100))), T`Le taux est $(\text{CM}-1)\times100$.`)], { pourcent: true, suffixe: T`\,\%` }), correction: T`$(${texDec(c)}-1)\times100=${texDec(t)}$ : ${t.n > 0 ? "hausse" : "baisse"} de ${txtDec(Q(Math.abs(t.n), t.d))} %.` };
    } }
  ]
},
{
  id: "fonctions", titre: "Fonctions et représentations", resume: "lecture graphique, équation de courbe, fonctions affines et linéaires, droites, signe",
  gens: [
    { f(r) {
      const pts = marche(r, -4, 5, -4, 5), [a, fa] = r.choix(pts.slice(1, -1));
      return { enonce: `On a tracé la courbe d'une fonction $f$. Lis graphiquement $f(${a})$.` + repere({ xmin: -4, xmax: 5, ymin: -4, ymax: 5 }, (X, Y) => courbe(pts, X, Y, "𝒞f"), "Courbe de la fonction f"), attendu: N(String(fa), "fini", [], { prefixe: `f(${a})=` }), correction: T`Le point de la courbe d'abscisse ${a} a pour ordonnée ${fa} : $f(${a})=${fa}$.` };
    } },
    { f(r) {
      for (;;) {
        const pts = marche(r, -4, 5, -4, 5), k = r.choix(pts.slice(1, -1))[1];
        let ok = true; for (let i = 0; i + 1 < pts.length; i++) if ((pts[i][1] - k) * (pts[i + 1][1] - k) < 0) ok = false;
        const ant = pts.filter(p => p[1] === k).map(p => p[0]);
        if (!ok || ant.length > 3) continue;
        return { enonce: `On a tracé la courbe d'une fonction $f$ définie sur $[-4\\,;5]$. Donne le ou les antécédents de $${k}$ par $f$.` + repere({ xmin: -4, xmax: 5, ymin: -4, ymax: 5 }, (X, Y) => courbe(pts, X, Y, "𝒞f") + `<line class="g-aide" x1="${X(-4)}" y1="${Y(k)}" x2="${X(5)}" y2="${Y(k)}"/>`, "Courbe de la fonction f"),
          attendu: { type: "solutions", valeur: ant.join(";"), erreurs: [] }, correction: T`On cherche les abscisses des points de la courbe d'ordonnée ${k} : ${ant.length > 1 ? "les antécédents sont" : "l'antécédent est"} $${ant.join(" ; ")}$.` };
      }
    } },
    { f(r) {
      const { pts, sommet } = bosse(r, -4, 5, false), creux = false;
      const [xs, ys] = pts.find(p => p[0] === sommet);
      const k = r.choix([...new Set(pts.filter(p => p[0] < sommet).map(p => p[1]))].filter(v => v < ys && pts.some(p => p[0] > sommet && p[1] === v)));
      if (k === undefined || creux) return this.f(r);
      const x1 = pts.find(p => p[0] < sommet && p[1] === k)[0], x2 = pts.find(p => p[0] > sommet && p[1] === k)[0], strict = r.oui();
      const I = { a: Q(x1), b: Q(x2), ao: strict, bo: strict };
      return { enonce: T`On a tracé la courbe d'une fonction $f$ définie sur $[-4\,;5]$. Résous graphiquement $f(x)${strict ? ">" : T`\geqslant`}${k}$.` + repere({ xmin: -4, xmax: 5, ymin: -5, ymax: 6 }, (X, Y) => courbe(pts, X, Y, "") + `<line class="g-aide" x1="${X(-4)}" y1="${Y(k)}" x2="${X(5)}" y2="${Y(k)}"/>`, "Courbe de la fonction f"),
        attendu: { type: "intervalle", valeur: I, erreurs: [{ valeur: { ...I, ao: !strict, bo: !strict }, msg: strict ? "Inégalité stricte : les points où f(x) = k ne sont pas solutions, crochets ouverts." : "Avec ⩾, les points où f(x) = k sont solutions : crochets fermés." }] }, correction: T`La courbe est au-dessus de la droite d'équation $y=${k}$ entre les abscisses ${x1} et ${x2} : $S=${texIntervalle(I)}$.` };
    } },
    { f(r) {
      const { pts, sommet } = bosse(r, -4, 5, false);
      const I = { a: Q(-4), b: Q(sommet), ao: false, bo: false };
      if (sommet <= -3) return this.f(r);
      return { enonce: `Sur quel intervalle la fonction $f$, dont on a tracé la courbe, est-elle croissante ?` + repere({ xmin: -4, xmax: 5, ymin: -5, ymax: 6 }, (X, Y) => courbe(pts, X, Y, "𝒞f"), "Courbe de la fonction f"),
        attendu: { type: "intervalle", valeur: I, erreurs: [{ valeur: { ...I, ao: true, bo: true }, etat: "juste", msg: "" }, { valeur: { ...I, ao: false, bo: true }, etat: "juste", msg: "" }, { valeur: { ...I, ao: true, bo: false }, etat: "juste", msg: "" }, { valeur: { a: Q(sommet), b: Q(5), ao: false, bo: false }, msg: "Sur cet intervalle, la courbe descend : f est décroissante." }] }, correction: T`La courbe monte de l'abscisse $-4$ jusqu'au sommet d'abscisse ${sommet} : $f$ est croissante sur $${texIntervalle(I)}$.` };
    } },
    { f(r) {
      const m = r.choix([Q(2), Q(-1), Q(3), Q(-2), Q(1, 2), Q(-1, 2), Q(1), Q(1, 3), Q(-3)]), p = r.ent(-3, 3);
            const att = texPoly({ 1: m, 0: p });
      return { enonce: T`Donne l'équation réduite de la droite $d$ tracée ci-dessous.` + droiteSVG(m, p),
        attendu: E(att, "", [er(texPoly({ 1: Q(m.d, m.n), 0: p }), "Le coefficient directeur est l'accroissement vertical pour une avancée de 1 vers la droite (Δy/Δx), pas l'inverse."), er(texPoly({ 1: m, 0: -p }), "L'ordonnée à l'origine se lit là où la droite coupe l'axe des ordonnées."), er(texPoly({ 1: qNeg(m), 0: p }), "Regarde le sens : si la droite descend, le coefficient directeur est négatif.")], { prefixe: "y=" }), correction: T`La droite coupe l'axe des ordonnées en ${p} et ${qVal(m) > 0 ? "monte" : "descend"} de $${texQ(qVal(m) > 0 ? m : qNeg(m))}$ quand $x$ augmente de 1 : $y=${att}$.` };
    } },
    { f(r) {
      const x1 = r.ent(-5, 3), x2 = x1 + r.ent(1, 4), y1 = r.ent(-5, 5), y2 = r.hors(-6, 6, [y1]), m = Q(y2 - y1, x2 - x1);
      return { enonce: T`Quel est le coefficient directeur de la droite passant par $A(${x1}\,;${y1})$ et $B(${x2}\,;${y2})$ ?`, attendu: N(texQ(m), "fini", [er(texQ(Q(x2 - x1, y2 - y1 || 1)), T`C'est $\frac{y_B-y_A}{x_B-x_A}$ : les ordonnées en haut.`), er(texQ(Q(y2 + y1, x2 + x1 || 1)), "On fait des différences, pas des sommes.")]), correction: T`$m=\frac{${y2}-${par(y1)}}{${x2}-${par(x1)}}=${x2 - x1 === 1 ? y2 - y1 : brut(y2 - y1, x2 - x1) + suite(y2 - y1, x2 - x1)}$` };
    } },
    { f(r) {
      const m = r.nz(-4, 4), p = r.ent(-6, 6), x = r.nz(-4, 4);
      return { enonce: T`Le point $A(${x}\,;y_A)$ appartient à la droite d'équation $y=${affine(m, p)}$. Calcule $y_A$.`, attendu: N(String(m * x + p), "fini", [er(String(m + x + p), "On remplace x par l'abscisse : y = m × x + p.")], { prefixe: "y_A=" }), correction: T`$y_A=${m}\times${par(x)}${p >= 0 ? "+" : ""}${p}=${m * x + p}$` };
    } },
    { f(r) {
      const { pts, sommet } = bosse(r, -4, 5, false), zs = pts.filter(p => p[1] === 0);
      const g = pts.filter(p => p[0] < sommet && p[1] === 0), d = pts.filter(p => p[0] > sommet && p[1] === 0);
      if (g.length !== 1 || d.length !== 1 || zs.length !== 2) return this.f(r);
      const I = { a: Q(g[0][0]), b: Q(d[0][0]), ao: true, bo: true };
      return { enonce: `Sur quel intervalle la fonction $f$ est-elle strictement positive ?` + repere({ xmin: -4, xmax: 5, ymin: -5, ymax: 6 }, (X, Y) => courbe(pts, X, Y, "𝒞f"), "Courbe de la fonction f"),
        attendu: { type: "intervalle", valeur: I, erreurs: [{ valeur: { ...I, ao: false, bo: false }, msg: "« Strictement positive » : là où f s'annule, elle n'est pas positive strictement, crochets ouverts." }] }, correction: T`La courbe est strictement au-dessus de l'axe des abscisses entre ${g[0][0]} et ${d[0][0]} : $f(x)>0$ pour $x\in${texIntervalle(I)}$.` };
    } },
    { f(r) {                     // point d'une parabole donnée sous forme canonique (sujets 2026)
      const a = r.nz(-3, 3), al = r.nz(-4, 4), be = r.ent(-5, 5), x0 = r.hors(-3, 3, [al]), y0 = a * (x0 - al) ** 2 + be;
      const ft = T`${a === 1 ? "" : a === -1 ? "-" : a}(x${plusT(-al)})^2${plusT(be)}`;
      const faux = [y0 + 2 * a * (x0 - al) * (x0 - al) === y0 ? y0 + 1 : a * (x0 + al) ** 2 + be, a * (x0 - al) + be, (a * (x0 - al)) ** 2 + be].filter((v, i, t) => v !== y0 && t.indexOf(v) === i).slice(0, 3);
      if (faux.length < 2) return this.f(r);
      return { enonce: T`On considère la fonction $f$ définie par $f(x)=${ft}$. Le point de sa courbe d'abscisse $${x0}$ a pour ordonnée :`, attendu: qcm(r, `$${y0}$`, faux.map(v => [`$${v}$`, T`Calcule dans l'ordre : $x-${par(al)}$, puis le carré, puis $\times${par(a)}$, puis $${plusT(be) || "+0"}$.`])), correction: T`$f(${x0})=${a === 1 ? "" : a === -1 ? "-" : a + T`\times`}(${x0}${plusT(-al)})^2${plusT(be)}=${a === 1 ? "" : a === -1 ? "-" : a + T`\times`}${(x0 - al) ** 2}${plusT(be)}=${y0}$` };
    } }
  ]
},
{
  id: "statistiques", titre: "Statistiques", resume: "diagrammes en barres et circulaires, courbes, moyenne, médiane, quartiles, classes, boîtes à moustaches",
  gens: [
    { f(r) {
      const n = r.ent(4, 6); let v; do v = Array.from({ length: n }, () => r.ent(4, 18)); while (v.reduce((a, b) => a + b) % n);
      const m = v.reduce((a, b) => a + b) / n;
      return { enonce: `Voici les notes d'un élève : ${v.join(" ; ")}. Quelle est sa moyenne ?`, attendu: N(String(m), "fini", [er(String([...v].sort((a, b) => a - b)[Math.floor(n / 2)]), "Ça, c'est une valeur du milieu de la série. La moyenne est la somme divisée par le nombre de notes.")]), correction: `Somme : ${v.reduce((a, b) => a + b)} ; moyenne : ${v.reduce((a, b) => a + b)} / ${n} = ${m}.` };
    } },
    { f(r) {
      const vals = r.choix([[8, 12, 16], [10, 12, 15], [5, 10, 20], [9, 11, 14], [6, 12, 18]]), eff = vals.map(() => r.ent(1, 5)), N0 = eff.reduce((a, b) => a + b), s = vals.reduce((a, v, i) => a + v * eff[i], 0), m = Q(s, N0);
      if (!qEstDecimal(m)) return this.f(r);
      return { enonce: `Une série statistique est donnée par le tableau ci-dessous. Calcule sa moyenne.` + tableau(["Effectif"], vals.map(String), [eff]).replace("<th></th>", "<th>Valeur</th>"), attendu: N(texDec(m), "fini", [er(texDec(Q(vals.reduce((a, b) => a + b), 3)), "Il faut pondérer chaque valeur par son effectif.")]), correction: T`$\bar x=\frac{${vals.map((v, i) => `${v}\\times${eff[i]}`).join("+")}}{${N0}}=\frac{${s}}{${N0}}=${texDec(m)}$` };
    } },
    { f(r) {
      const n = r.choix([7, 8, 9]), v = r.melange(Array.from({ length: n }, () => r.ent(2, 20))), t = [...v].sort((a, b) => a - b);
      const me = n % 2 ? Q(t[(n - 1) / 2]) : Q(t[n / 2 - 1] + t[n / 2], 2);
      return { enonce: `Donne la médiane de la série : ${v.join(" ; ")}.`, attendu: N(texDec(me), "fini", [er(String(v[Math.floor(n / 2)]), "Il faut d'abord ranger les valeurs dans l'ordre croissant.")]), correction: `Série rangée : ${t.join(" ; ")}. ${n % 2 ? `La médiane est la ${(n + 1) / 2}e valeur : ${txtDec(me)}.` : `La médiane est la moyenne des ${n / 2}e et ${n / 2 + 1}e valeurs : ${txtDec(me)}.`}` };
    } },
    { f(r) {
      const n = r.choix([8, 10, 12]), t = Array.from({ length: n }, () => r.ent(1, 25)).sort((a, b) => a - b), haut = r.oui(), rang = haut ? Math.ceil(3 * n / 4) : Math.ceil(n / 4);
      return { enonce: `Voici une série rangée dans l'ordre croissant : ${t.join(" ; ")}. Donne son ${haut ? "troisième quartile" : "premier quartile"}.`, attendu: N(String(t[rang - 1]), "fini", []), correction: `${n} valeurs : ${haut ? "3" : "1"} × ${n} / 4 = ${txtDec(Q((haut ? 3 : 1) * n, 4))}, on prend la ${rang}e valeur : ${haut ? "Q₃" : "Q₁"} = ${t[rang - 1]}.` };
    } },
    { f(r) {
      const q1 = r.ent(4, 8) * 2, me = q1 + r.ent(1, 4) * 2, q3 = me + r.ent(1, 4) * 2, min = q1 - r.ent(1, 3) * 2, max = q3 + r.ent(1, 4) * 2;
      const k = r.ent(0, 2), b = boite({ min, q1, me, q3, max }, 0, 40, 4, "Boîte à moustaches");
      if (max > 40 || min < 0) return this.f(r);
      const qs = [[`Quelle est la médiane de cette série ?`, me, `La médiane est le trait dans la boîte : ${me}.`], [`Quel est l'écart interquartile de cette série ?`, q3 - q1, `Q₃ − Q₁ = ${q3} − ${q1} = ${q3 - q1}.`], [`Quelle est la plus petite valeur de la série telle qu'au moins 75 % des valeurs lui soient inférieures ou égales ?`, q3, `C'est le troisième quartile : ${q3}.`]][k];
      return { enonce: `On a représenté une série par la boîte à moustaches ci-dessous (axe gradué de 4 en 4). ${qs[0]}` + b, attendu: N(String(qs[1]), "fini", k === 1 ? [er(String(max - min), "Ça, c'est l'étendue (max − min). L'écart interquartile est Q₃ − Q₁.")] : k === 2 ? [er(String(max), "C'est vrai aussi du maximum, mais on cherche la plus petite valeur qui convient : le troisième quartile.")] : []), correction: qs[2] };
    } },
    { f(r) {
      const cats = ["0", "1", "2", "3", "4"], tot = r.choix([20, 25, 40, 50]);
      let eff; do { eff = cats.map(() => r.ent(1, 12)); } while (eff.reduce((a, b) => a + b) !== tot);
      const i = r.ent(0, 4), f = Q(100 * eff[i], tot);
      if (!qEstDecimal(f)) return this.f(r);
      const k = r.oui();
      return { enonce: `Le diagramme donne le nombre de frères et sœurs des élèves d'un groupe. ${k ? "Combien d'élèves compte ce groupe ?" : `Quelle est la fréquence, en %, des élèves ayant ${cats[i]} frère${i > 1 ? "s" : ""} ou sœur${i > 1 ? "s" : ""} ?`}` + barres(cats, eff, "nombre de frères et sœurs"),
        attendu: k ? N(String(tot)) : N(texDec(f), "fini", [er(String(eff[i]), "Ça, c'est l'effectif. La fréquence est l'effectif divisé par l'effectif total.")], { pourcent: true, suffixe: T`\,\%` }), correction: k ? `${eff.join(" + ")} = ${tot} élèves.` : `Effectif ${eff[i]}, total ${tot} : ${eff[i]} / ${tot} = ${txtDec(Q(eff[i], tot))}, soit ${txtDec(f)} %.` };
    } },
    { f(r) {                     // effet d'une valeur extrême sur la moyenne et la médiane (sujets 2026)
      const base = [r.ent(6, 9)]; while (base.length < 5) base.push(base[base.length - 1] + r.ent(1, 2));   // cinq valeurs distinctes
      const big = r.choix([40, 50, 60]);
      const s0 = base.reduce((t, v) => t + v, 0), m0 = Q(s0, 5), m1 = Q(s0 - base[4] + big, 5);
      return { enonce: T`Dans la série $${base.join("\\,;")}$, on remplace la plus grande valeur, $${base[4]}$, par $${big}$. Que se passe-t-il ?`,
        attendu: qcm(r, "la moyenne augmente, la médiane ne change pas", [["la moyenne et la médiane augmentent", "La médiane est la valeur du milieu de la série rangée : elle ne bouge pas."], ["la médiane augmente, la moyenne ne change pas", "La somme des valeurs augmente : la moyenne aussi."], ["rien ne change", "La somme des valeurs change, donc la moyenne aussi."]]),
        correction: T`La médiane reste $${base[2]}$ (valeur du milieu) ; la moyenne passe de $${texDec(m0)}$ à $${texDec(m1)}$ : une valeur extrême influence la moyenne, pas la médiane.` };
    } }
  ]
},
{
  id: "probabilites", titre: "Probabilités", resume: "probabilité entre 0 et 1, contraire, somme des issues, équiprobabilité, tableaux croisés, arbres",
  gens: [
    { f(r) {
      const p = Q(r.ent(1, 19) * 5, 100);
      return { enonce: T`On sait que $P(A)=${dec(p)}$. Que vaut $P\left(\overline{A}\right)$ ?`, attendu: N(dec(qSub(Q(1), p)), "fini", [er(dec(qNeg(p)), T`Une probabilité est toujours entre 0 et 1 : $P(\overline{A})=1-P(A)$.`)]), correction: T`$P(\overline{A})=1-${dec(p)}=${dec(qSub(Q(1), p))}$` };
    } },
    { f(r) {
      const rr = r.ent(2, 7), b = r.ent(1, 6), v = r.ent(1, 5), tot = rr + b + v, c = r.choix(["rouge", "bleue", "verte"]), n = c === "rouge" ? rr : c === "bleue" ? b : v;
      return { enonce: `Une urne contient ${rr} boules rouges, ${b} bleue${b > 1 ? "s" : ""} et ${v} verte${v > 1 ? "s" : ""}, indiscernables au toucher. On tire une boule au hasard. Quelle est la probabilité qu'elle soit ${c} ?`, attendu: N(texQ(Q(n, tot)), "fini", [er(texQ(Q(n, tot - n)), "On divise par le nombre total de boules, pas par le nombre des autres boules.")]), correction: T`Équiprobabilité : $\frac{${n}}{${tot}}${Q(n, tot).d !== tot ? "=" + texQ(Q(n, tot)) : ""}$` };
    } },
    { f(r) {
      const k = r.ent(0, 2), [ev, n] = [["un multiple de 3", 2], ["un nombre pair", 3], ["un nombre strictement supérieur à 4", 2]][k];
      return { enonce: `On lance un dé équilibré à six faces. Quelle est la probabilité d'obtenir ${ev} ?`, attendu: N(texQ(Q(n, 6)), "fini"), correction: T`${n} issues favorables sur 6 : $\frac{${n}}{6}=${texQ(Q(n, 6))}$.` };
    } },
    { f(r) {
      const a = r.ent(4, 15), b = r.ent(4, 15), c = r.ent(4, 15), d = r.ent(4, 15), tot = a + b + c + d;
      const k = r.ent(0, 2), lignes = ["Fille", "Garçon"], cols = ["Externe", "Demi-pensionnaire", "Total"];
      const cases = [[a, b, a + b], [c, d, c + d], [a + c, b + d, tot]];
      const t = tableau([...lignes, "Total"], cols, cases);
      const q = [[T`un élève choisi au hasard soit une fille demi-pensionnaire : $P(F\cap D)$`, Q(b, tot), T`$P(F\cap D)=\frac{${b}}{${tot}}$`, [er(texQ(Q(b, a + b)), T`C'est $P_F(D)$ : ici on prend l'élève parmi tous les élèves, le dénominateur est ${tot}.`)]],
        [T`un élève soit demi-pensionnaire sachant que c'est une fille : $P_F(D)$`, Q(b, a + b), T`$P_F(D)=\frac{${b}}{${a + b}}$ (on se limite aux ${a + b} filles)`, [er(texQ(Q(b, tot)), T`« Sachant que c'est une fille » : on ne compte que les filles, le dénominateur est ${a + b}.`), er(texQ(Q(b, b + d)), T`C'est $P_D(F)$ : la condition est « fille », on divise par le nombre de filles.`)]],
        [T`un élève soit une fille sachant qu'il est demi-pensionnaire : $P_D(F)$`, Q(b, b + d), T`$P_D(F)=\frac{${b}}{${b + d}}$ (on se limite aux ${b + d} demi-pensionnaires)`, [er(texQ(Q(b, a + b)), T`C'est $P_F(D)$ : ici la condition est « demi-pensionnaire ».`), er(texQ(Q(b, tot)), T`« Sachant qu'il est demi-pensionnaire » : on divise par ${b + d}.`)]]][k];
      return { enonce: `Le tableau donne la répartition des élèves de première d'un lycée. On note $F$ « l'élève est une fille » et $D$ « l'élève est demi-pensionnaire ». Quelle est la probabilité qu'${q[0]} ?` + t, attendu: N(texQ(q[1]), "fini", q[3]), correction: q[2] + (q[1].d !== (k === 0 ? tot : k === 1 ? a + b : b + d) ? T` $=${texQ(q[1])}$` : "") + "." };
    } },
    { f(r) {
      const pA = Q(r.ent(1, 9), 10), pBA = Q(r.ent(1, 9), 10), pBnA = Q(r.ent(1, 9), 10), k = r.oui();
      const inter = qMul(pA, pBA), pB = qAdd(inter, qMul(qSub(Q(1), pA), pBnA));
      return { enonce: (k ? T`D'après l'arbre pondéré, calcule $P(A\cap B)$.` : T`D'après l'arbre pondéré, calcule $P(B)$.`) + arbre(pA, pBA, pBnA),
        attendu: N(dec(k ? inter : pB), "fini", k ? [er(dec(pBA), T`$P_A(B)$ est la probabilité de B sachant A ; $P(A\cap B)=P(A)\times P_A(B)$.`), er(dec(qAdd(pA, pBA)), "Le long d'un chemin, on multiplie les probabilités.")] : [er(dec(inter), T`Il y a deux chemins qui mènent à B : $P(B)=P(A\cap B)+P(\overline{A}\cap B)$.`), er(dec(qAdd(pBA, pBnA)), "On n'additionne pas les probabilités conditionnelles : multiplie le long de chaque chemin, puis additionne.")]),
        correction: k ? T`$P(A\cap B)=${dec(pA)}\times${dec(pBA)}=${dec(inter)}$` : T`$P(B)=${dec(pA)}\times${dec(pBA)}+${dec(qSub(Q(1), pA))}\times${dec(pBnA)}=${dec(pB)}$` };
    } }
  ]
},
{
  id: "geometrie", titre: "Géométrie", resume: "droite graduée, repérage, périmètres, aires, volumes, Pythagore, Thalès, trigonométrie",
  gens: [
    { f(r) {
      const [a, b, c] = r.choix([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25]]), hyp = r.oui();
      return hyp ? { enonce: `Un triangle ABC est rectangle en A avec AB = ${a} cm et AC = ${b} cm. Calcule BC.`, attendu: N(String(c), "fini", [er(String(a + b), "Le théorème de Pythagore porte sur les carrés : BC² = AB² + AC²."), er(String(a * a + b * b), "Ça, c'est BC². Il reste à prendre la racine carrée.")], { prefixe: "BC=", suffixe: T`\text{ cm}` }), correction: T`$BC^2=${a}^2+${b}^2=${a * a + b * b}$, donc $BC=${c}$ cm.` }
        : { enonce: `Un triangle ABC est rectangle en A avec BC = ${c} cm et AB = ${a} cm. Calcule AC.`, attendu: N(String(b), "fini", [er(String(c - a), "Le théorème de Pythagore porte sur les carrés : AC² = BC² − AB²."), er(String(c * c - a * a), "Ça, c'est AC². Il reste à prendre la racine carrée.")], { prefixe: "AC=", suffixe: T`\text{ cm}` }), correction: T`$AC^2=${c}^2-${a}^2=${c * c - a * a}$, donc $AC=${b}$ cm.` };
    } },
    { f(r) {
      const k = r.choix([2, 3, 4, Q(3, 2), Q(5, 2)]), K = typeof k === "number" ? Q(k) : k, am = r.ent(2, 6) * 2, an = r.ent(2, 7) * 2;
      const ab = qMul(Q(am), K), ac = qMul(Q(an), K);
      return { enonce: `Dans un triangle ABC, M est sur [AB] et N sur [AC], avec (MN) parallèle à (BC). On sait que AM = ${am}, AB = ${txtDec(ab)} et AN = ${an}. Calcule AC.`, attendu: N(texDec(ac), "fini", [er(texDec(qAdd(Q(an), qSub(ab, Q(am)))), "Avec le théorème de Thalès, les longueurs sont proportionnelles : on multiplie, on n'ajoute pas.")], { prefixe: "AC=" }), correction: T`Thalès : $\frac{AM}{AB}=\frac{AN}{AC}$, donc $AC=\frac{AN\times AB}{AM}=\frac{${an}\times${texDec(ab)}}{${am}}=${texDec(ac)}$.` };
    } },
    { f(r) {
      const k = r.ent(0, 3);
      if (k === 0) { const b = r.ent(2, 12), h = r.ent(2, 10); return { enonce: `Calcule l'aire d'un triangle de base ${b} cm et de hauteur associée ${h} cm.`, attendu: N(texDec(Q(b * h, 2)), "fini", [er(String(b * h), "L'aire d'un triangle est base × hauteur ÷ 2.")], { suffixe: T`\text{ cm}^2` }), correction: T`$\frac{${b}\times${h}}{2}=${texDec(Q(b * h, 2))}$ cm²` }; }
      if (k === 1) { const rr = r.ent(2, 10); return { enonce: `Donne la valeur exacte de l'aire d'un disque de rayon ${rr} cm.`, attendu: E(`${rr * rr}\\pi`, "", [er(`${2 * rr}\\pi`, T`Ça, c'est le périmètre $2\pi r$. L'aire est $\pi r^2$.`)], { lettre: "π", suffixe: T`\text{ cm}^2` }), correction: T`$\pi\times${rr}^2=${rr * rr}\pi$ cm²` }; }
      if (k === 2) { const rr = r.ent(2, 12); return { enonce: `Donne la valeur exacte du périmètre d'un cercle de rayon ${rr} cm.`, attendu: E(`${2 * rr}\\pi`, "", [er(`${rr * rr}\\pi`, T`Ça, c'est l'aire $\pi r^2$. Le périmètre est $2\pi r$.`), er(`${rr}\\pi`, T`Le périmètre est $2\pi r$ (ou $\pi d$).`)], { lettre: "π", suffixe: T`\text{ cm}` }), correction: T`$2\times\pi\times${rr}=${2 * rr}\pi$ cm` }; }
      const L = r.ent(2, 9), l = r.ent(2, 9), h = r.ent(2, 9); return { enonce: `Calcule le volume d'un pavé droit de dimensions ${L} cm, ${l} cm et ${h} cm.`, attendu: N(String(L * l * h), "fini", [er(String(2 * (L * l + l * h + L * h)), "Ça, c'est l'aire totale des faces. Le volume est longueur × largeur × hauteur.")], { suffixe: T`\text{ cm}^3` }), correction: T`$${L}\times${l}\times${h}=${L * l * h}$ cm³` };
    } },
    { f(r) {
      const k = r.ent(0, 2);
      if (k === 0) { const c = r.ent(2, 9) * 3, h = r.ent(2, 9); return { enonce: `Calcule le volume d'une pyramide dont la base est un carré de côté ${c} cm et dont la hauteur est ${h} cm.`, attendu: N(String(c * c * h / 3), "fini", [er(String(c * c * h), T`Le volume d'une pyramide est $\frac{1}{3}\times$ aire de la base $\times$ hauteur.`)], { suffixe: T`\text{ cm}^3` }), correction: T`$\frac{1}{3}\times${c}^2\times${h}=${c * c * h / 3}$ cm³` }; }
      if (k === 1) { const rr = r.choix([3, 6]); return { enonce: `Donne la valeur exacte du volume d'une boule de rayon ${rr} cm.`, attendu: E(`${4 * rr ** 3 / 3}\\pi`, "", [er(`${4 * rr * rr}\\pi`, T`Ça, c'est l'aire de la sphère. Le volume est $\frac{4}{3}\pi r^3$.`)], { lettre: "π", suffixe: T`\text{ cm}^3` }), correction: T`$\frac{4}{3}\times\pi\times${rr}^3=${4 * rr ** 3 / 3}\pi$ cm³` }; }
      const rr = r.ent(2, 6), h = r.ent(2, 9); return { enonce: `Donne la valeur exacte du volume d'un cylindre de rayon ${rr} cm et de hauteur ${h} cm.`, attendu: E(`${rr * rr * h}\\pi`, "", [er(`${2 * rr * h}\\pi`, T`Le volume d'un cylindre est $\pi r^2 h$.`)], { lettre: "π", suffixe: T`\text{ cm}^3` }), correction: T`$\pi\times${rr}^2\times${h}=${rr * rr * h}\pi$ cm³` };
    } },
    { f(r) {
      const [a, b, c] = r.choix([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]), fn = r.choix(["cos", "sin", "tan"]);
      const v = fn === "cos" ? Q(a, c) : fn === "sin" ? Q(b, c) : Q(b, a);
      return { enonce: T`Le triangle ABC est rectangle en A, avec AB = ${a}, AC = ${b} et BC = ${c}. Donne la valeur exacte de $${"\\" + fn}\widehat{ABC}$.`, attendu: N(texQ(v), "fini", [er(texQ(Q(v.d, v.n)), "C'est l'inverse : relis la formule."), er(texQ(fn === "cos" ? Q(b, c) : fn === "sin" ? Q(a, c) : Q(a, b)), "Repère bien le côté opposé et le côté adjacent à l'angle B.")]), correction: fn === "cos" ? T`$\cos\widehat{ABC}=\frac{\text{adjacent}}{\text{hypoténuse}}=\frac{AB}{BC}=${texQ(v)}$` : fn === "sin" ? T`$\sin\widehat{ABC}=\frac{\text{opposé}}{\text{hypoténuse}}=\frac{AC}{BC}=${texQ(v)}$` : T`$\tan\widehat{ABC}=\frac{\text{opposé}}{\text{adjacent}}=\frac{AC}{AB}=${texQ(v)}$` };
    } },
    { f(r) {
      const x = r.nz(-4, 4), y = r.nz(-4, 4), abs = r.oui();
      return { enonce: `Lis ${abs ? "l'abscisse" : "l'ordonnée"} du point A placé dans le repère.` + repere({ xmin: -5, xmax: 5, ymin: -5, ymax: 5 }, (X, Y) => `<circle class="g-point" cx="${X(x)}" cy="${Y(y)}" r="4.5"/><text class="g-nom" x="${X(x) + 7}" y="${Y(y) - 7}">A</text>`, "Point A dans un repère"),
        attendu: N(String(abs ? x : y), "fini", [er(String(abs ? y : x), abs ? "L'abscisse se lit sur l'axe horizontal." : "L'ordonnée se lit sur l'axe vertical.")], { prefixe: abs ? "x_A=" : "y_A=" }), correction: T`$A(${x}\,;${y})$ : ${abs ? "abscisse" : "ordonnée"} ${abs ? x : y}.` };
    } }
  ]
}
];

/* ---------- Automatismes de seconde : compléments ----------
   Pour couvrir toute la liste « Automatismes » du programme de seconde (BO n° 14 du 2 avril 2026) :
   comparer, ordre de grandeur, vraisemblance, conversions, calcul littéral élémentaire, isoler une variable,
   application d'une formule, équation de courbe, fonctions affines et linéaires, droite graduée, périmètres et
   volumes, diagrammes circulaires, courbes, comparaison de boîtes, probabilités. */
/* QCM : la bonne réponse et les mauvaises, chacune avec son explication ; l'ordre des propositions est tiré au hasard. */
function qcm(r, bonne, fausses) {
  fausses = fausses.filter(([c], i) => c !== bonne && fausses.findIndex(f => f[0] === c) === i);     // jamais deux fois la même proposition
  const choix = r.melange([bonne, ...fausses.map(f => f[0])]);
  return { type: "qcm", choix, valeur: choix.indexOf(bonne), erreurs: fausses.map(([c, msg]) => ({ valeur: choix.indexOf(c), msg })) };
}
const milliers = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\\,");      // 12500 → 12\,500 (dans une formule)
const avecEspaces = t => /^\d{5,}$/.test(String(t)) ? milliers(t) : t;              // seulement les entiers d'au moins cinq chiffres
/* Droite graduée : graduation tous les « pas », point A d'abscisse v. */
function droiteGraduee(debut, pas, n, v, lbl) {
  const W = 360, g = 22, u = (W - 2 * g) / n, X = x => +(g + qVal(qDiv(qSub(x, debut), pas)) * u).toFixed(1);
  let s = `<line class="g-axe" x1="${g - 12}" y1="40" x2="${W - 8}" y2="40" marker-end="url(#flg)"/>`;
  for (let k = 0; k <= n; k++) { const x = qAdd(debut, qMul(pas, Q(k))); s += `<line class="g-axe" x1="${X(x)}" y1="${k % lbl ? 35 : 31}" x2="${X(x)}" y2="${k % lbl ? 45 : 49}"/>` + (k % lbl ? "" : `<text x="${X(x)}" y="66" text-anchor="middle">${txtDec(x).replace("-", "−")}</text>`); }
  s += `<circle class="g-point" cx="${X(v)}" cy="40" r="5"/><text class="g-ev" x="${X(v)}" y="22" text-anchor="middle">A</text>`;
  return `<svg class="graphe large" viewBox="0 0 ${W} 76" role="img" aria-label="Droite graduée portant le point A"><defs><marker id="flg" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" class="g-fleche"/></marker></defs>${s}</svg>`;
}
/* Diagramme circulaire (360°) ou semi-circulaire (180°) : parts en %, étiquettes dans les secteurs. */
function camembert(parts, noms, demi) {
  const cx = 150, cy = demi ? 150 : 120, R = 110, tot = demi ? 180 : 360;
  let a0 = demi ? 180 : -90, s = "";
  parts.forEach((p, i) => {
    const a = p * tot / 100, a1 = a0 + a, rad = d => d * Math.PI / 180;
    const P = d => `${(cx + R * Math.cos(rad(d))).toFixed(1)},${(cy + R * Math.sin(rad(d))).toFixed(1)}`, m = rad(a0 + a / 2);
    s += `<path class="g-s${i % 4 + 1}" d="M${cx},${cy} L${P(a0)} A${R},${R} 0 ${a > 180 ? 1 : 0} 1 ${P(a1)} Z"/>`;
    s += `<text class="g-ev" x="${(cx + .62 * R * Math.cos(m)).toFixed(1)}" y="${(cy + .62 * R * Math.sin(m) + 5).toFixed(1)}" text-anchor="middle">${noms[i]}</text>`;
    a0 = a1;
  });
  return `<svg class="graphe" viewBox="0 0 300 ${demi ? 160 : 240}" width="300" role="img" aria-label="Diagramme ${demi ? "semi-circulaire" : "circulaire"}">${s}</svg>`;
}
/* Deux boîtes à moustaches sur un même axe. */
function deuxBoites(A, B, a, b, pas) {
  const W = 360, g = 34, u = (W - g - 14) / (b - a), X = v => +(g + (v - a) * u).toFixed(1);
  const une = (q, y, nom) => `<text class="g-ev" x="4" y="${y + 5}">${nom}</text><line class="g-boite" x1="${X(q.min)}" y1="${y}" x2="${X(q.q1)}" y2="${y}"/><line class="g-boite" x1="${X(q.q3)}" y1="${y}" x2="${X(q.max)}" y2="${y}"/><rect class="g-boite g-corps" x="${X(q.q1)}" y="${y - 13}" width="${X(q.q3) - X(q.q1)}" height="26"/><line class="g-boite g-med" x1="${X(q.me)}" y1="${y - 13}" x2="${X(q.me)}" y2="${y + 13}"/><line class="g-boite" x1="${X(q.min)}" y1="${y - 7}" x2="${X(q.min)}" y2="${y + 7}"/><line class="g-boite" x1="${X(q.max)}" y1="${y - 7}" x2="${X(q.max)}" y2="${y + 7}"/>`;
  let s = une(A, 26, "A") + une(B, 72, "B") + `<line class="g-axe" x1="${g}" y1="104" x2="${W - 14}" y2="104"/>`;
  for (let v = a; v <= b; v += pas) s += `<line class="g-axe" x1="${X(v)}" y1="100" x2="${X(v)}" y2="108"/><text x="${X(v)}" y="122" text-anchor="middle">${v}</text>`;
  return `<svg class="graphe large" viewBox="0 0 ${W} 130" role="img" aria-label="Deux boîtes à moustaches, séries A et B">${s}</svg>`;
}
const quartilesAleatoires = (r, pas) => { const q1 = r.ent(3, 7) * pas, me = q1 + r.ent(1, 3) * pas, q3 = me + r.ent(1, 3) * pas; return { min: q1 - r.ent(1, 3) * pas, q1, me, q3, max: q3 + r.ent(1, 3) * pas }; };

const AJOUTS_SECONDE = {
  numerique: [
    // Comparer deux nombres : par la différence, ou par le quotient s'ils sont positifs
    { cap: "fractions", f(r) {
      if (r.oui()) {
        const [a, b, c, d] = r.choix([[3, 7, 4, 9], [5, 8, 3, 5], [2, 3, 5, 7], [4, 5, 7, 9], [5, 6, 7, 8], [3, 4, 5, 7], [7, 10, 2, 3], [5, 9, 4, 7]]);
        const A = Q(a, b), B = Q(c, d), diff = qSub(A, B), plusGrand = qVal(diff) > 0 ? "A" : "B";
        return { enonce: T`On considère $A=\frac{${a}}{${b}}$ et $B=\frac{${c}}{${d}}$. Lequel est le plus grand ?`,
          attendu: qcm(r, plusGrand === "A" ? "$A$" : "$B$", [[plusGrand === "A" ? "$B$" : "$A$", T`Calcule $A-B$ au même dénominateur ${b * d} : $A-B=${texQ(diff)}$, ${qVal(diff) > 0 ? "positif, donc A > B" : "négatif, donc A < B"}.`], ["Ils sont égaux", "Deux fractions égales ont des produits en croix égaux : ici ce n'est pas le cas."]]),
          correction: T`$A-B=\frac{${a * d}}{${b * d}}-\frac{${c * b}}{${b * d}}=${texQ(diff)}$ : ${qVal(diff) > 0 ? "$A>B$" : "$A<B$"}.` };
      }
      const k = r.choix([Q(4, 5), Q(9, 10), Q(6, 5), Q(3, 2), Q(1, 2), Q(5, 4), Q(7, 10), Q(11, 10)]), plusGrand = qVal(k) > 1 ? "$a$" : "$b$";
      return { enonce: T`Deux nombres $a$ et $b$ strictement positifs vérifient $\frac{a}{b}=${texDec(k)}$. Lequel est le plus grand ?`,
        attendu: qcm(r, plusGrand, [[plusGrand === "$a$" ? "$b$" : "$a$", T`$a=${texDec(k)}\times b$ : multiplier un nombre positif par ${qVal(k) > 1 ? "un nombre plus grand que 1 l'agrandit" : "un nombre plus petit que 1 le diminue"}.`], ["On ne peut pas savoir", "Pour deux nombres positifs, il suffit de comparer leur quotient à 1."]]),
        correction: T`$a=${texDec(k)}\times b$ et $${texDec(k)}${qVal(k) > 1 ? ">" : "<"}1$, donc ${qVal(k) > 1 ? "$a>b$" : "$a<b$"}.` };
    } },
    // Ordre de grandeur
    { f(r) {
      const [A, B] = r.choix([[50, 200], [0.5, 4000], [30, 300], [400, 20], [0.2, 600], [3000, 40], [60, 50], [0.3, 900]]);
      const bruit = x => { const e = r.choix([-0.04, -0.03, -0.02, 0.02, 0.03, 0.04]); const v = +(x * (1 + e)).toPrecision(3); return v; };
      const a = bruit(A), b = bruit(B), P = A * B, aff = x => milliers(String(x).replace(".", "{,}"));
      const ch = [P, P * 10, P / 10, P * 100].map(v => `$${aff(+v.toPrecision(3))}$`);
      return { enonce: T`Sans calculatrice, donne un ordre de grandeur de $${aff(a)}\times${aff(b)}$.`,
        attendu: qcm(r, ch[0], [[ch[1], "Arrondis chaque facteur à un nombre simple, puis compte bien les zéros."], [ch[2], "Arrondis chaque facteur à un nombre simple, puis compte bien les zéros."], [ch[3], "Ce résultat est cent fois trop grand : recompte les zéros."]]),
        correction: T`$${aff(a)}\approx${aff(A)}$ et $${aff(b)}\approx${aff(B)}$, donc le produit vaut environ $${aff(A)}\times${aff(B)}=${aff(P)}$.` };
    } },
    // Vraisemblance d'un résultat
    { f(r) {
      const k = r.ent(0, 3);
      if (k === 0) {
        const [d, t] = r.choix([[30, 1.5], [45, 1.5], [36, 2], [50, 2.5], [24, 1.5]]), v = d / t;
        return { enonce: T`Un cycliste parcourt ${d} km en ${String(t).replace(".", ",")} h. Quelle vitesse moyenne est vraisemblable ?`,
          attendu: qcm(r, `${v} km/h`, [[`${String(d * t).replace(".", ",")} km/h`, "La vitesse est une distance divisée par une durée, pas un produit."], [`${v * 10} km/h`, "C'est beaucoup trop rapide pour un cycliste : recompte."], [`${String(v / 10).replace(".", ",")} km/h`, "C'est la vitesse d'un piéton très lent : recompte."]]),
          correction: `v = d / t = ${d} / ${String(t).replace(".", ",")} = ${v} km/h.` };
      }
      if (k === 1) {
        const p = r.choix([40, 60, 80, 120, 150]), t = r.choix([20, 25, 30]);
        return { enonce: `Un article à ${p} € est soldé avec une remise de ${t} %. Quel est le nouveau prix ?`,
          attendu: qcm(r, `${txtDec(Q(p * (100 - t), 100))} €`, [[`${txtDec(Q(p * (100 + t), 100))} €`, "Une remise fait baisser le prix : le nouveau prix est plus petit que l'ancien."], [`${txtDec(Q(p * t, 100))} €`, "C'est le montant de la remise, pas le nouveau prix."], [`${p - t} €`, "On ne retire pas le pourcentage comme un nombre d'euros."]]),
          correction: T`$${p}\times${texDec(Q(100 - t, 100))}=${texDec(Q(p * (100 - t), 100))}$ €.` };
      }
      if (k === 2) {
        const notes = Array.from({ length: 5 }, () => r.ent(8, 16)), m = notes.reduce((a, b) => a + b) / 5;
        if (!Number.isInteger(m * 10)) return this.f(r);
        const mx = Math.max(...notes), mn = Math.min(...notes), aff = x => String(x).replace(".", ",");
        return { enonce: `Les notes d'un élève sont ${notes.join(" ; ")}. Quelle moyenne est vraisemblable, avant même de la calculer ?`,
          attendu: qcm(r, aff(m), [[aff(mx + 2), `Une moyenne est toujours entre la plus petite et la plus grande valeur (ici entre ${mn} et ${mx}).`], [aff(mn - 2), `Une moyenne est toujours entre la plus petite et la plus grande valeur (ici entre ${mn} et ${mx}).`], [String(notes.reduce((a, b) => a + b)), "C'est la somme des notes : il faut encore la diviser par 5."]]),
          correction: `La moyenne est entre ${mn} et ${mx} : (${notes.join(" + ")}) / 5 = ${aff(m)}.` };
      }
      const L = r.ent(3, 6), l = r.ent(2, L);
      return { enonce: `Une chambre rectangulaire mesure ${L} m sur ${l} m. Quelle aire est vraisemblable ?`,
        attendu: qcm(r, T`$${L * l}$ m²`, [[T`$${2 * (L + l)}$ m`, "Ça, c'est le périmètre, en mètres. L'aire s'exprime en m²."], [T`$${milliers(L * l * 100)}$ m²`, "C'est l'aire d'un grand gymnase : une chambre fait quelques m²."], [T`$${milliers(L * l * 10000)}$ m²`, "Tu as converti en cm² sans changer l'unité."]]),
        correction: T`$${L}\times${l}=${L * l}$ m².` };
    } },
    // Puissances et vraisemblance : presque-solutions de Fermat (1729 de Ramanujan, égalités des Simpson)
    { cap: "puissances", f(r) {
      const k = r.ent(0, 2);
      if (k === 0) {
        const [a, b, note] = r.choix([[9, 10, T`$=12^3+1$ : il s'en faut d'une unité pour que ce soit un cube. Ramanujan aimait ce nombre : $1729=1^3+12^3=9^3+10^3$.`], [1, 12, T`Et $1729=9^3+10^3$ aussi : c'est le plus petit entier qui s'écrit de deux façons comme somme de deux cubes.`], [6, 8, T`$=9^3-1$ : il s'en faut d'une unité pour que ce soit un cube.`], [3, 4, T`Ce n'est pas un cube : $4^3=64$ et $5^3=125$.`]]);
        return { enonce: T`Calcule $${a}^3+${b}^3$.`, attendu: N(String(a ** 3 + b ** 3), "fini", [er(String((a + b) ** 3), T`$(${a}+${b})^3$ n'est pas égal à $${a}^3+${b}^3$ : calcule chaque cube séparément.`)]),
          correction: T`$${a}^3+${b}^3=${a ** 3}+${milliers(b ** 3)}=${milliers(a ** 3 + b ** 3)}$. ${note}` };
      }
      if (k === 1) return { enonce: T`Sur un tableau, on lit $3987^{12}+4365^{12}=4472^{12}$, et une calculatrice affiche la même valeur pour les deux membres. Cette égalité est-elle exacte ?`,
        attendu: qcm(r, "Non : 3987 et 4365 sont divisibles par 3, 4472 ne l'est pas", [["Oui : la calculatrice le confirme", "La calculatrice arrondit : elle n'affiche que les premiers chiffres de nombres qui en ont 44."], ["On ne peut pas savoir sans calcul exact", "Le critère de divisibilité par 3 suffit : sommes des chiffres 27, 18 et 17."]]),
        correction: T`Sommes des chiffres : $27$ et $18$, divisibles par $3$ ; donc le membre de gauche est divisible par $3$. Celle de $4472$ vaut $17$ : $4472^{12}$ n'est pas divisible par $3$. L'égalité est fausse.` };
      return { enonce: T`Sur un tableau, on lit $1782^{12}+1841^{12}=1922^{12}$, et une calculatrice affiche la même valeur pour les deux membres. Cette égalité est-elle exacte ?`,
        attendu: qcm(r, "Non : le membre de gauche est impair, celui de droite est pair", [["Oui : la calculatrice le confirme", "La calculatrice arrondit : elle n'affiche que les premiers chiffres de très grands nombres."], ["On ne peut pas savoir sans calcul exact", "La parité suffit : pair plus impair donne un nombre impair."]]),
        correction: T`$1782^{12}$ est pair et $1841^{12}$ est impair : leur somme est impaire. Or $1922^{12}$ est pair. L'égalité est fausse.` };
    } },
    // Conversions : longueurs, volumes, contenances, masses
    { f(r) {
      const k = r.ent(0, 5), aff = q => texDec(q);
      const cas = [
        [r.choix([Q(3, 2), Q(5, 2), Q(12), Q(1, 4), Q(7, 10)]), "km", "m", Q(1000), "1 km = 1 000 m."],
        [r.choix([Q(250), Q(45), Q(1500), Q(8)]), "mm", "m", Q(1, 1000), "1 m = 1 000 mm, donc on divise par 1 000."],
        [r.choix([Q(2), Q(3, 2), Q(1, 4), Q(5)]), "m³", "L", Q(1000), "1 m³ = 1 000 dm³ = 1 000 L."],
        [r.choix([Q(250), Q(500), Q(33), Q(1500)]), "cm³", "L", Q(1, 1000), "1 cm³ = 1 mL et 1 L = 1 000 mL."],
        [r.choix([Q(3, 2), Q(1, 4), Q(5, 2), Q(2)]), "t", "kg", Q(1000), "1 t = 1 000 kg."],
        [r.choix([Q(250), Q(1500), Q(75), Q(2500)]), "g", "kg", Q(1, 1000), "1 kg = 1 000 g, donc on divise par 1 000."]][k];
      const [v, u1, u2, c, rappel] = cas, res = qMul(v, c), faux = qVal(c) > 1 ? qMul(v, Q(100)) : qMul(v, Q(1, 100));
      return { enonce: T`Convertis $${aff(v)}$ ${u1} en ${u2}.`, attendu: N(aff(res), "fini", [er(aff(faux), rappel), er(aff(qDiv(v, c)), "Tu as converti dans le mauvais sens : " + rappel)], { suffixe: T`\text{ ${u2}}` }),
        correction: T`${rappel} $${avecEspaces(aff(v))}$ ${u1} $=${avecEspaces(aff(res))}$ ${u2}.` };
    } }
  ],
  algebrique: [
    // Calcul littéral élémentaire : parenthèses précédées d'un signe −
    { cap: "developper", f(r) {
      const b = r.nz(-9, 9), c = r.ent(1, 9), k = r.ent(0, 1);
      if (k === 0) return { enonce: T`Écris sans parenthèses et réduis : $A=-\left(${affine(1, b)}\right)$.`, attendu: E(affine(-1, -b), "developpee", [er(affine(-1, b), T`Le signe − devant la parenthèse change le signe de chaque terme : $-(a+b)=-a-b$.`)], { prefixe: "A=" }),
        correction: T`$-(a+b)=-a-b$ : $A=${affine(-1, -b)}$.` };
      const a = r.nz(-5, 5);
      return { enonce: T`Écris sans parenthèses et réduis : $B=${c}-\left(${affine(a, b)}\right)$.`, attendu: E(affine(-a, c - b), "developpee", [er(affine(-a, c + b), T`Le signe − change aussi le signe du second terme : $-(${affine(a, b)})=${affine(-a, -b)}$.`), er(affine(a, c + b), "Le signe − devant la parenthèse change le signe de chaque terme.")], { prefixe: "B=" }),
        correction: T`$B=${c}${affine(-a, -b).replace(/^(?!-)/, "+")}=${affine(-a, c - b)}$.` };
    } },
    // Calcul littéral élémentaire : règles sur les quotients
    { cap: "fractions", f(r) {
      const cas = [
        [T`\frac{1}{\frac{1}{a}}`, "$a$", [[T`$\frac{1}{a}$`, "Diviser par un nombre, c'est multiplier par son inverse : 1 ÷ (1/a) = 1 × a."], [T`$\frac{1}{a^2}$`, "Diviser par 1/a, c'est multiplier par a."]]],
        [T`\frac{a}{\frac{b}{c}}`, T`$\frac{ac}{b}$`, [[T`$\frac{a}{bc}$`, "Diviser par b/c, c'est multiplier par son inverse c/b."], [T`$\frac{ab}{c}$`, "On multiplie par l'inverse de b/c, c'est-à-dire c/b."]]],
        [T`\frac{a}{b}\div\frac{c}{d}`, T`$\frac{ad}{bc}$`, [[T`$\frac{ac}{bd}$`, "Ça, c'est le produit. Pour diviser, on multiplie par l'inverse : (a/b) × (d/c)."], [T`$\frac{bc}{ad}$`, "Tu as pris l'inverse de la première fraction au lieu de la seconde."]]],
        [T`\frac{ab}{c}`, T`$a\times\frac{b}{c}$`, [[T`$\frac{a}{c}\times\frac{b}{c}$`, "Le dénominateur c n'apparaît qu'une fois : (a/c) × (b/c) = ab/c²."], [T`$\frac{a}{b}\times c$`, "La lettre c est au dénominateur, elle ne peut pas passer en facteur."]]],
        [T`\frac{a}{-1}`, "$-a$", [["$a$", "Diviser par −1 change le signe."], ["$1-a$", "Diviser par −1, c'est multiplier par −1."]]],
        [T`0\div a`, "$0$", [["$a$", "Zéro divisé par un nombre non nul donne zéro."], ["On ne peut pas le calculer", "C'est la division PAR zéro qui est impossible ; 0 divisé par a vaut 0."]]]];
      const [q, bonne, fausses] = r.choix(cas);
      return { enonce: T`Pour des nombres non nuls, à quoi est égal $${q}$ ?`, attendu: qcm(r, bonne, fausses), correction: T`$${q}=${bonne.replace(/\$/g, "")}$` };
    } },
    // Isoler une variable dans une formule d'une autre discipline
    { f(r) {
      const cas = [
        ["U=R\\times I", "la loi d'Ohm", "I", "I=\\frac{U}{R}", [["I=U\\times R", "Pour isoler I, on divise les deux membres par R."], ["I=\\frac{R}{U}", "C'est l'inverse : U = R × I donne I = U / R."], ["I=U-R", "R multiplie I : on divise par R, on ne soustrait pas."]]],
        ["v=\\frac{d}{t}", "la formule de la vitesse moyenne", "t", "t=\\frac{d}{v}", [["t=d\\times v", "v = d / t donne d = v × t, puis t = d / v."], ["t=\\frac{v}{d}", "C'est l'inverse : t = d / v."], ["t=d-v", "On ne soustrait pas : on multiplie par t, puis on divise par v."]]],
        ["\\rho=\\frac{m}{V}", "la formule de la masse volumique", "V", "V=\\frac{m}{\\rho}", [["V=m\\times\\rho", "ρ = m / V donne m = ρ × V, puis V = m / ρ."], ["V=\\frac{\\rho}{m}", "C'est l'inverse : V = m / ρ."], ["V=m-\\rho", "On ne soustrait pas : on multiplie par V, puis on divise par ρ."]]],
        ["P=U\\times I", "la formule de la puissance électrique", "U", "U=\\frac{P}{I}", [["U=P\\times I", "Pour isoler U, on divise par I."], ["U=\\frac{I}{P}", "C'est l'inverse : U = P / I."], ["U=P-I", "I multiplie U : on divise par I."]]],
        ["E=m\\times g\\times h", "la formule de l'énergie potentielle", "h", "h=\\frac{E}{m\\times g}", [["h=E\\times m\\times g", "On divise par m × g pour isoler h."], ["h=\\frac{E}{m}\\times g", "On divise par m ET par g."], ["h=E-m-g", "m et g multiplient h : on divise."]]],
        ["y=2x+3", "l'équation de droite", "x", "x=\\frac{y-3}{2}", [["x=\\frac{y}{2}-3", "On retire 3 d'abord, puis on divise par 2 : x = (y − 3) / 2."], ["x=\\frac{y+3}{2}", "On soustrait 3 aux deux membres, on ne l'ajoute pas."], ["x=2y-3", "On n'échange pas x et y : on retire 3, puis on divise par 2."]]]];
      const [f, nom, v, bonne, fausses] = r.choix(cas), m = s => `$${s}$`;
      return { enonce: T`Dans ${nom} $${f}$, exprime $${v}$ en fonction des autres grandeurs.`, attendu: qcm(r, m(bonne), fausses.map(([c, e]) => [m(c), e])), correction: T`$${f}$ donne $${bonne}$.` };
    } },
    // Application numérique d'une formule
    { f(r) {
      const k = r.ent(0, 3);
      if (k === 0) { const m = r.choix([2, 4, 10, 50, 1000]), v = r.choix([2, 3, 4, 10, 20]); return { enonce: T`L'énergie cinétique est $E_c=\frac12mv^2$. Calcule $E_c$ (en J) pour $m=${m}$ kg et $v=${v}$ m/s.`, attendu: N(String(m * v * v / 2), "fini", [er(String(m * v / 2), T`On élève $v$ au carré : $v^2=${v * v}$.`), er(String(m * v * v), T`N'oublie pas le facteur $\frac12$.`), er(String((m * v) ** 2 / 2), T`Seul $v$ est au carré, pas $m$.`)], { suffixe: T`\text{ J}` }), correction: T`$E_c=\frac12\times${m}\times${v}^2=${avecEspaces(m * v * v / 2)}$ J.` }; }
      if (k === 1) { const U = r.choix([12, 230, 9, 24]), I = r.choix([Q(1, 2), Q(2), Q(5), Q(3, 2), Q(1, 10)]); return { enonce: T`La puissance électrique est $P=U\times I$. Calcule $P$ (en W) pour $U=${U}$ V et $I=${texDec(I)}$ A.`, attendu: N(texDec(qMul(Q(U), I)), "fini", [er(texDec(qDiv(Q(U), I)), "P = U × I : on multiplie, on ne divise pas.")], { suffixe: T`\text{ W}` }), correction: T`$P=${U}\times${texDec(I)}=${texDec(qMul(Q(U), I))}$ W.` }; }
      if (k === 2) { const t = r.choix([Q(1, 2), Q(3, 2), Q(2), Q(5, 2), Q(1, 4)]), v = r.choix([60, 80, 90, 120]), d = qMul(Q(v), t); if (!qEnt(d)) return this.f(r); return { enonce: T`Une voiture roule à ${v} km/h pendant $${texDec(t)}$ h. Avec $d=v\times t$, quelle distance parcourt-elle (en km) ?`, attendu: N(String(d.n), "fini", [er(texDec(qDiv(Q(v), t)), "d = v × t : on multiplie la vitesse par la durée.")], { suffixe: T`\text{ km}` }), correction: T`$d=${v}\times${texDec(t)}=${d.n}$ km.` }; }
      const C = r.choix([0, 10, 20, 25, 30, 100, -10]), F = C * 9 / 5 + 32;
      return { enonce: T`Pour convertir des degrés Celsius en degrés Fahrenheit, on utilise $F=\frac95C+32$. Calcule $F$ pour $C=${C}$.`, attendu: N(String(F), "fini", [er(texDec(qMul(Q(9, 5), Q(C + 32))), T`On multiplie d'abord $C$ par $\frac95$, puis on ajoute 32 (priorités opératoires).`)]), correction: T`$F=\frac95\times${C < 0 ? `(${C})` : C}+32=${F}$.` };
    } }
  ],
  fonctions: [
    // Équation de courbe : appartenance d'un point
    { cap: "images", f(r) {
      const a = r.nz(-3, 3), c = r.ent(-5, 5), x = r.nz(-3, 3), y = a * x * x + c, oui = r.oui(), yA = oui ? y : y + r.choix([-2, -1, 1, 2]);
      const eq = texPoly({ 2: Q(a), 0: Q(c) });
      return { enonce: T`Le point $A(${x}\,;${yA})$ appartient-il à la courbe d'équation $y=${eq}$ ?`,
        attendu: { type: "qcm", choix: ["Oui", "Non"], valeur: oui ? 0 : 1, erreurs: [{ valeur: oui ? 1 : 0, msg: T`Remplace $x$ par $${x}$ : on trouve $y=${y}$${oui ? ", égal à l'ordonnée de A." : T`, différent de $${yA}$.`}` }] },
        correction: T`Pour $x=${x}$ : $${a === 1 ? "" : a === -1 ? "-" : a + "\\times"}(${x})^2${c ? (c > 0 ? "+" : "") + c : ""}=${y}$ ; ${oui ? "c'est l'ordonnée de A : oui" : T`ce n'est pas $${yA}$ : non`}.` };
    } },
    // Équation de courbe : calcul d'une coordonnée
    { cap: "images", f(r) {
      const a = r.nz(-3, 3), b = r.ent(-4, 4), c = r.ent(-5, 5), x = r.nz(-3, 3), y = a * x * x + b * x + c;
      const eq = texPoly({ 2: Q(a), 1: Q(b), 0: Q(c) });
      return { enonce: T`Calcule l'ordonnée du point d'abscisse $${x}$ de la courbe d'équation $y=${eq}$.`,
        attendu: N(String(y), "fini", x < 0 ? [er(String(-a * x * x + b * x + c), T`$(${x})^2=${x * x}$ est positif : le carré d'un nombre négatif est positif.`)] : x === 2 ? [] : [er(String(a * 2 * x + b * x + c), T`$x^2$ n'est pas $2x$ : $${x}^2=${x * x}$.`)]),
        correction: T`$y=${a === 1 ? "" : a === -1 ? "-" : a + "\\times"}(${x})^2${b ? (b > 0 ? "+" : "") + b + "\\times(" + x + ")" : ""}${c ? (c > 0 ? "+" : "") + c : ""}=${y}$` };
    } },
    // Reconnaître une fonction affine, linéaire
    { cap: "affines", f(r) {
      const m = r.nz(-6, 6), p = r.nz(-9, 9), lin = r.oui();
      const bonne = lin ? T`$f(x)=${texPoly({ 1: Q(m) })}$` : r.choix([T`$f(x)=${affine(m, p)}$`, T`$f(x)=${p}${m > 0 ? "+" : ""}${texPoly({ 1: Q(m) })}$`]);
      const fausses = [[T`$g(x)=${texPoly({ 2: Q(m), 0: Q(p) })}$`, "Il y a un x² : la courbe n'est pas une droite."], [T`$h(x)=\frac{${Math.abs(m)}}{x}${p > 0 ? "+" : ""}${p}$`, "x est au dénominateur : ce n'est pas une fonction affine."]];
      fausses.push(lin ? [T`$k(x)=${affine(m, p)}$`, "Elle est affine, mais pas linéaire : une fonction linéaire s'écrit f(x) = mx, sans terme constant."] : [T`$k(x)=\sqrt{x}+${Math.abs(p)}$`, "La racine carrée n'est pas une fonction affine."]);
      // Les noms suivent l'ordre d'affichage : la bonne réponse ne s'appelle pas toujours f.
      const att = qcm(r, bonne, fausses); att.choix = att.choix.map((c, i) => c.replace(/^\$[a-z]/, () => "$" + "fghk"[i]));
      return { enonce: `Laquelle de ces fonctions est ${lin ? "linéaire" : "affine"} ?`, attendu: att,
        correction: lin ? "Une fonction linéaire s'écrit f(x) = mx : sa courbe est une droite passant par l'origine." : "Une fonction affine s'écrit f(x) = mx + p : sa courbe est une droite." };
    } },
    // Lire une courbe issue d'un contexte (hauteur d'eau)
    { cap: "images", f(r) {
      const a0 = r.choix([4, 5]), b0 = r.choix([2.5, 3]), phi = r.ent(0, 11), haut = r.oui();   // marée : période d'environ 12 h
      const pts = Array.from({ length: 11 }, (_, t) => [t, Math.max(1, Math.min(8, Math.round(a0 + b0 * Math.sin(2 * Math.PI * (t - phi) / 12))))]);
      const ys = pts.map(p => p[1]), max = Math.max(...ys);
      if (haut && ys.filter(y => y === max).length > 1) return this.f(r);
      const [x0, y0] = r.choix(pts.slice(1, -1));
      const g = repere({ xmin: 0, xmax: 11, ymin: 0, ymax: 9, u: 28 }, (X, Y) => courbe(pts, X, Y), "Hauteur d'eau en fonction du temps");
      return haut ? { enonce: "La courbe donne la hauteur d'eau (en m) dans un port en fonction du temps (en h) écoulé depuis minuit. Au bout de combien d'heures la hauteur est-elle maximale ?" + g, attendu: N(String(pts[ys.indexOf(max)][0]), "fini", [er(String(max), "Ça, c'est la hauteur maximale (une ordonnée). On demande le moment : une abscisse.")], { suffixe: T`\text{ h}` }), correction: `Le point le plus haut a pour coordonnées (${pts[ys.indexOf(max)][0]} ; ${max}) : la hauteur est maximale au bout de ${pts[ys.indexOf(max)][0]} h.` }
        : { enonce: `La courbe donne la hauteur d'eau (en m) dans un port en fonction du temps (en h) écoulé depuis minuit. Quelle est la hauteur d'eau au bout de ${x0} h ?` + g, attendu: N(String(y0), "fini", x0 !== y0 ? [er(String(x0), "Le temps se lit en abscisse ; la hauteur, en ordonnée.")] : [], { suffixe: T`\text{ m}` }), correction: `On part de ${x0} sur l'axe horizontal, on monte jusqu'à la courbe : la hauteur est ${y0} m.` };
    } }
  ],
  statistiques: [
    // Diagramme circulaire ou semi-circulaire
    { cap: "proportions", f(r) {
      const noms = r.choix([["Bus", "Vélo", "Pied", "Voiture"], ["Foot", "Hand", "Tennis", "Judo"], ["Rap", "Pop", "Rock", "Jazz"]]);
      let parts; do parts = [r.ent(2, 8), r.ent(2, 8), r.ent(2, 8)].map(v => v * 5); while (parts.reduce((a, b) => a + b) > 85);
      parts.push(100 - parts.reduce((a, b) => a + b));
      const demi = r.oui(.4), i = r.ent(0, 3), tot = demi ? 180 : 360, angle = parts[i] * tot / 100;
      if (!Number.isInteger(angle)) return this.f(r);
      return { enonce: `Le diagramme ${demi ? "semi-circulaire" : "circulaire"} représente la répartition des réponses à un sondage. Le secteur « ${noms[i]} » mesure ${angle}°. Quel pourcentage des réponses représente-t-il ?` + camembert(parts, noms, demi),
        attendu: N(String(parts[i]), "fini", [er(texDec(Q(angle * 100, demi ? 360 : 180)), demi ? "Un diagramme semi-circulaire représente 100 % sur 180°, pas sur 360°." : "Un diagramme circulaire représente 100 % sur 360°."), er(String(angle), "C'est la mesure de l'angle, pas un pourcentage.")], { pourcent: true, suffixe: T`\,\%` }),
        correction: T`${demi ? "180" : "360"}° représentent 100 % : $\frac{${angle}}{${tot}}\times100=${parts[i]}$ %.` };
    } },
    // Comparer deux distributions avec des boîtes à moustaches
    { cap: "indicateurs", f(r) {
      const A = quartilesAleatoires(r, 2), B = quartilesAleatoires(r, 2), k = r.ent(0, 2);
      if (A.min < 0 || B.min < 0 || A.max > 40 || B.max > 40) return this.f(r);
      const eiA = A.q3 - A.q1, eiB = B.q3 - B.q1;
      const q = [["la plus grande médiane", A.me, B.me, "La médiane est le trait à l'intérieur de la boîte."], ["le plus grand écart interquartile", eiA, eiB, "L'écart interquartile est la largeur de la boîte : Q₃ − Q₁."], ["la plus grande étendue", A.max - A.min, B.max - B.min, "L'étendue est la distance entre les deux extrémités des moustaches."]][k];
      if (q[1] === q[2]) return this.f(r);
      const bonne = q[1] > q[2] ? "Série A" : "Série B";
      return { enonce: `On compare deux séries A et B à l'aide de leurs boîtes à moustaches (axe gradué de 4 en 4). Quelle série a ${q[0]} ?` + deuxBoites(A, B, 0, 40, 4),
        attendu: qcm(r, bonne, [[bonne === "Série A" ? "Série B" : "Série A", q[3]], ["Elles sont égales", q[3]]]), correction: `${q[3]} A : ${q[1]} ; B : ${q[2]}. C'est donc la ${bonne.toLowerCase()}.` };
    } },
    // Série regroupée en classes (moyenne avec les centres, classe médiane)
    { cap: "classes", f: capFlash("classes") }
  ],
  probabilites: [
    // Une probabilité est un nombre entre 0 et 1
    { f(r) {
      const bon = r.choix([["0{,}35", ""], ["\\frac{3}{4}", ""], ["1", ""], ["0", ""], ["0{,}9", ""]])[0], peut = r.oui();
      const imp = [["1{,}2", "Une probabilité ne dépasse jamais 1."], ["-0{,}3", "Une probabilité n'est jamais négative."], ["\\frac{5}{4}", "5/4 est plus grand que 1 : ce n'est pas une probabilité."], ["120\\,\\%", "120 % = 1,2 : c'est plus que 1."]];
      if (peut) { const f3 = r.melange(imp).slice(0, 3); return { enonce: "Lequel de ces nombres peut être une probabilité ?", attendu: qcm(r, `$${bon}$`, f3.map(([c, m]) => [`$${c}$`, m])), correction: T`Une probabilité est un nombre entre 0 et 1 : seul $${bon}$ convient.` }; }
      const [c, m] = r.choix(imp), oks = r.melange(["0{,}35", "\\frac{3}{4}", "1", "0", "0{,}9", "\\frac{1}{3}"]).slice(0, 3);
      return { enonce: "Lequel de ces nombres ne peut pas être une probabilité ?", attendu: qcm(r, `$${c}$`, oks.map(o => [`$${o}$`, "Ce nombre est entre 0 et 1 : il peut être une probabilité."])), correction: `${m}` };
    } },
    // Probabilité d'un événement comme somme des probabilités de ses issues
    { f(r) {
      let p; do p = Array.from({ length: 5 }, () => r.ent(1, 5) * 5); while (p.reduce((a, b) => a + b) >= 95 || p.reduce((a, b) => a + b) < 65);
      p.push(100 - p.reduce((a, b) => a + b));
      const d = v => texDec(Q(v, 100)), manque = r.oui();
      if (manque) {
        const i = r.ent(0, 5), cases = p.map((v, j) => j === i ? "?" : `$${d(v)}$`);
        return { enonce: `Un dé à six faces est truqué. Le tableau donne la probabilité de chaque face. Quelle est la probabilité d'obtenir ${i + 1} ?` + tableau(["Probabilité"], ["1", "2", "3", "4", "5", "6"], [cases]).replace("<th></th>", "<th>Face</th>"),
          attendu: N(d(p[i]), "fini", [er(d(100 - p[i]), "La somme des probabilités des six faces vaut 1 : on calcule 1 moins la somme des cinq autres.")]), correction: T`La somme des probabilités vaut 1 : $1-${d(100 - p[i])}=${d(p[i])}$.` };
      }
      const pairs = p[1] + p[3] + p[5];
      return { enonce: "Un dé à six faces est truqué. Le tableau donne la probabilité de chaque face. Quelle est la probabilité d'obtenir un nombre pair ?" + tableau(["Probabilité"], ["1", "2", "3", "4", "5", "6"], [p.map(v => `$${d(v)}$`)]).replace("<th></th>", "<th>Face</th>"),
        attendu: N(d(pairs), "fini", [er("\\frac{1}{2}", "Le dé est truqué : les faces ne sont pas équiprobables. Additionne les probabilités des faces 2, 4 et 6."), er(d(100 - pairs), "Ça, c'est la probabilité d'obtenir un nombre impair.")]),
        correction: T`$P(\text{pair})=P(2)+P(4)+P(6)=${d(p[1])}+${d(p[3])}+${d(p[5])}=${d(pairs)}$.` };
    } }
  ],
  geometrie: [
    // Droite graduée : abscisse d'un point
    { f(r) {
      const [pas, lbl] = r.choix([[Q(1, 2), 2], [Q(1, 4), 4], [Q(1, 10), 10], [Q(1, 5), 5]]), n = lbl === 10 ? 20 : 12;
      const debut = qMul(Q(-r.ent(1, Math.floor(n / lbl) - 1)), qMul(pas, Q(lbl))), k = r.hors(1, n - 1, [...Array(n).keys()].filter(j => j % lbl === 0));
      const v = qAdd(debut, qMul(pas, Q(k)));
      return { enonce: "Lis l'abscisse du point A sur la droite graduée." + droiteGraduee(debut, pas, n, v, lbl),
        attendu: N(texDec(v), "fini", [er(String(k), "Compte la valeur d'une graduation : l'unité est partagée en " + lbl + " parts."), ...(qVal(v) < 0 ? [er(texDec(qNeg(v)), "A est à gauche de 0 : son abscisse est négative.")] : [])], { prefixe: "x_A=" }),
        correction: T`L'unité est partagée en ${lbl} : une graduation vaut $${texDec(pas)}$. A est à $${k}$ graduation${k > 1 ? "s" : ""} à droite de $${texDec(debut)}$, donc $x_A=${texDec(v)}$.` };
    } },
    // Périmètres et volumes (prisme, cône)
    { f(r) {
      const k = r.ent(0, 3);
      if (k === 0) { const a = r.ent(2, 9), b = r.ent(2, 9); return { enonce: `Calcule le périmètre d'un rectangle de longueur ${Math.max(a, b)} cm et de largeur ${Math.min(a, b)} cm.`, attendu: N(String(2 * (a + b)), "fini", [er(String(a * b), "Ça, c'est l'aire. Le périmètre est la longueur du tour : 2 × (L + ℓ)."), er(String(a + b), "Le tour du rectangle compte chaque côté deux fois.")], { suffixe: T`\text{ cm}` }), correction: T`$P=2\times(${Math.max(a, b)}+${Math.min(a, b)})=${2 * (a + b)}$ cm.` }; }
      if (k === 1) { const [a, b, c] = r.choix([[3, 4, 5], [6, 8, 10], [5, 12, 13]]); return { enonce: `Calcule le périmètre d'un triangle de côtés ${a} cm, ${b} cm et ${c} cm.`, attendu: N(String(a + b + c), "fini", [er(String(a * b / 2), "Ça, c'est l'aire du triangle rectangle. Le périmètre est la somme des côtés.")], { suffixe: T`\text{ cm}` }), correction: `P = ${a} + ${b} + ${c} = ${a + b + c} cm.` }; }
      if (k === 2) { const a = r.ent(2, 6) * 2, b = r.ent(2, 8), h = r.ent(2, 10); return { enonce: `Un prisme droit a pour base un triangle rectangle dont les côtés de l'angle droit mesurent ${a} cm et ${b} cm. Sa hauteur est ${h} cm. Calcule son volume.`, attendu: N(String(a * b / 2 * h), "fini", [er(String(a * b * h), T`L'aire de la base est celle d'un triangle : $\frac{${a}\times${b}}{2}$.`), er(texDec(Q(a * b * h, 6)), "Ce n'est pas une pyramide : le volume d'un prisme est aire de la base × hauteur, sans diviser par 3.")], { suffixe: T`\text{ cm}^3` }), correction: T`$V=\frac{${a}\times${b}}{2}\times${h}=${a * b / 2 * h}$ cm³.` }; }
      const rr = r.ent(2, 6), h = r.ent(1, 4) * 3;
      return { enonce: T`Donne la valeur exacte du volume d'un cône de révolution de rayon ${rr} cm et de hauteur ${h} cm.`, attendu: E(`${rr * rr * h / 3}\\pi`, "", [er(`${rr * rr * h}\\pi`, T`C'est le volume du cylindre : pour un cône, on divise par 3, $V=\frac{\pi r^2h}{3}$.`), er(`${2 * rr * h / 3}\\pi`, T`L'aire de la base est $\pi r^2$, avec le rayon au carré.`)], { lettre: "π", suffixe: T`\text{ cm}^3` }), correction: T`$V=\frac{\pi\times${rr}^2\times${h}}{3}=${rr * rr * h / 3}\pi$ cm³.` };
    } }
  ]
};
for (const [id, gens] of Object.entries(AJOUTS_SECONDE)) FAMILLES.find(f => f.id === id).gens.push(...gens);

/* La liste « Automatismes » du programme de seconde (BO n° 14 du 2 avril 2026), bloc par bloc,
   avec les familles de questions qui l'entraînent. */
const PROGRAMME_AUTOMATISMES = [
  { titre: "Calcul numérique et algébrique", familles: ["numerique", "algebrique"], items: ["Comparer deux nombres, par leur différence ou, s'ils sont positifs, par leur quotient", "Calculer et comparer avec des fractions simples", "Calculer avec des puissances", "Passer d'une écriture à une autre (décimale, fraction, pourcentage)", "Estimer un ordre de grandeur, vérifier la vraisemblance d'un résultat", "Convertir des unités (longueurs, aires, volumes, contenances, durées, vitesses, masses)", "Calcul littéral élémentaire : −(a + b), règles sur les quotients", "Développer, factoriser, réduire ; identités remarquables", "Résoudre x² = a, ax + b = cx + d, a/x = b, une inéquation du premier degré", "Isoler une variable, appliquer une formule"] },
  { titre: "Proportions et pourcentages", familles: ["proportions"], items: ["Calculer et exprimer une proportion sous différentes formes", "Calculer une partie connaissant le tout, ou le tout connaissant une partie"] },
  { titre: "Évolutions et variations", familles: ["evolutions"], items: ["Passer de « augmenter de 5 % » à « multiplier par 1,05 », et inversement"] },
  { titre: "Fonctions et représentations", familles: ["fonctions"], items: ["Lire graphiquement images et antécédents", "Exploiter une équation de courbe (appartenance d'un point, coordonnées)", "Reconnaître une fonction linéaire, affine ; sa courbe est une droite"] },
  { titre: "Géométrie", familles: ["geometrie"], items: ["Repérer un point sur une droite graduée, dans un repère", "Périmètres, aires et volumes usuels", "Pythagore, Thalès, trigonométrie dans le triangle rectangle"] },
  { titre: "Statistiques", familles: ["statistiques"], items: ["Lire des diagrammes (barres, circulaire, semi-circulaire, courbe)", "Moyenne, médiane, quartiles, y compris pour des données regroupées en classes", "Comparer des distributions avec des boîtes à moustaches"] },
  { titre: "Probabilités", familles: ["probabilites"], items: ["Une probabilité est un nombre entre 0 et 1", "Probabilité de l'événement contraire", "Probabilité d'un événement comme somme des probabilités de ses issues", "Équiprobabilité : P(A) = Card(A) / Card(Ω)"] }
];

/* Niveau de chaque automatisme : 2 = liste de seconde, 1 = liste de première (programmes du BO du 2 avril 2026).
   Les programmes de première ajoutent leur liste à celle de seconde : l'épreuve porte sur les deux.
   Un tableau par famille, dans l'ordre de ses générateurs (tests/verifier.js contrôle les longueurs). */
const NIVEAUX_GENS = {
  numerique: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
  algebrique: [2, 2, 2, 2, 2, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2],
  proportions: [2, 2, 2, 2, 2],
  evolutions: [2, 1, 1, 1, 1, 1, 2],
  fonctions: [2, 2, 1, 1, 1, 1, 2, 1, 1, 2, 2, 2, 2],
  statistiques: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
  probabilites: [2, 2, 2, 1, 1, 2, 2],
  geometrie: [2, 2, 2, 2, 2, 2, 2, 2]
};
FAMILLES.forEach(f => f.gens.forEach((g, i) => { g.niv = (NIVEAUX_GENS[f.id] || [])[i] || 2; }));
/* Capacité de Tremplin à retravailler après une erreur, pour les familles qui n'en indiquent pas. */
const CAP_FAMILLES = {
  fonctions: ["images", "images", "resolution-graphique", "variations", "affines", "affines", "images", "resolution-graphique", "images"],
  statistiques: ["indicateurs", "indicateurs", "indicateurs", "indicateurs", "indicateurs", "proportions", "indicateurs"],
  probabilites: [null, null, null, "proba-cond", "proba-cond"],
  proportions: ["evolutions", "proportions", "proportions", "proportions", "proportions"]
};
FAMILLES.forEach(f => f.gens.forEach((g, i) => { if (!g.cap && CAP_FAMILLES[f.id]) g.cap = CAP_FAMILLES[f.id][i]; }));
const NIVEAUX = { tous: "Seconde et première (comme à l'épreuve)", "2": "Automatismes de seconde", "1": "Automatismes de première" };

/* Poids par défaut des familles dans un sujet (proche des sujets de juin 2026). */
const POIDS = { numerique: 2, algebrique: 2, proportions: 1, evolutions: 2, fonctions: 2, statistiques: 1, probabilites: 1, geometrie: 1 };

/* Compose un sujet : n questions réparties sur les familles choisies, sans répéter un générateur tant qu'il en reste. */
function composerSujet(r, profil, n, familles, niveau = "tous") {
  const gensDe = f => f.gens.filter(g => (!g.profils || g.profils.includes(profil)) && (niveau === "tous" || String(g.niv) === String(niveau)));
  const fams = FAMILLES.filter(f => (!familles || !familles.length || familles.includes(f.id)) && gensDe(f).length);
  const sac = fams.flatMap(f => Array(POIDS[f.id] || 1).fill(f));
  let ordre = r.melange(fams);                       // chaque famille au moins une fois si possible
  while (ordre.length < n) ordre.push(...r.melange(sac));
  if (n < fams.length) ordre = r.melange(sac).filter((f, i, t) => t.indexOf(f) === i);
  const pris = new Map(), sujet = [];
  for (const f of ordre.slice(0, n)) {
    const dispo = gensDe(f).filter(g => !(pris.get(f.id) || []).includes(g));
    const g = r.choix(dispo.length ? dispo : gensDe(f));
    pris.set(f.id, [...(pris.get(f.id) || []), g]);
    sujet.push({ famille: f.id, cap: g.cap, niv: g.niv, item: g.f.call(g, r) });
  }
  // Questions rangées par famille, dans l'ordre du programme, comme sur un sujet
  return sujet.sort((a, b) => FAMILLES.findIndex(f => f.id === a.famille) - FAMILLES.findIndex(f => f.id === b.famille));
}
