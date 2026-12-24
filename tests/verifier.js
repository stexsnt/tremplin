// Vérifie tout le contenu de Tremplin, sans navigateur :
// - pour chaque générateur, des centaines de tirages : la réponse attendue est reconnue juste,
//   chaque erreur prévue est reconnue fausse (sinon le tirage est dégénéré), l'écriture est propre ;
// - le moteur de lecture et de vérification sur une liste de cas connus.
// Usage : node tests/verifier.js   (code de sortie 1 en cas d'échec)
const fs = require("fs"), path = require("path");
const src = f => fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8");
const M = new Function(src("moteur.js") + src("capacites.js") + src("capacites-fonctions.js") + src("capacites-stats.js") + src("capacites-nombres.js") + src("capacites-geometrie.js") + src("capacites-premiere-algebre.js") + src("capacites-premiere-analyse.js") + src("capacites-premiere-geo-proba.js") + src("capacites-premiere-tronc.js") + src("capacites-terminale-analyse.js") + src("capacites-terminale-2.js") + src("capacites-graphiques.js") + src("automatismes.js") + src("problemes.js") + src("problemes-terminale.js") + src("problemes-espace-trigo.js") + src("objectifs.js") + "; return { PROBLEMES, OBJECTIFS, verifier, lire, Q, CAPACITES, DOMAINES, Alea, FAMILLES, PROFILS, composerSujet, NIVEAUX_GENS, sujetProblemes };")();
const { PROBLEMES, OBJECTIFS, verifier, CAPACITES, DOMAINES, Alea, Q, FAMILLES, PROFILS, composerSujet, sujetProblemes } = M;
/* Sujets de deuxième partie de première : 14 points, deux ou trois exercices distincts. */
for (const prof of ["spe", "spec", "techno"]) { const tailles = new Set(); for (let k = 1; k <= 200; k++) { const sj = sujetProblemes(Alea(k), prof); tailles.add(sj.length); const tot = sj.reduce((t, p) => t + p.points, 0); if (tot !== 14 || new Set(sj).size !== sj.length) { console.log("ECHEC sujet de première", prof, sj.map(p => p.id + ":" + p.points).join(" ")); process.exitCode = 1; break; } } console.log(`sujets de première ${prof} : ${[...tailles].sort().join(" ou ")} exercices, 14 points`); }

let echecs = 0, avert = 0;
const echec = (...m) => { echecs++; if (echecs < 60) console.log("ECHEC", ...m); };

/* ---------- 1. Moteur : cas connus ---------- */
const E = (valeur, forme, erreurs = []) => ({ type: "expr", valeur, forme, erreurs });
const cas = [
  [E("3x-12", "developpee"), "3x-12", "juste"], [E("3x-12", "developpee"), "-12+3x", "juste"], [E("3x-12", "developpee"), "3(x-4)", "forme"],
  [E("3x-12", "developpee"), "3x-10-2", "forme"], [E("3x-12", "developpee"), "3x-4", "faux"], [E("3x-12", "developpee"), "3x-", "illisible"],
  [E("6x^2+x-2", "developpee"), "\\left(2x-1\\right)\\left(3x+2\\right)", "forme"], [E("6x^2+x-2", "developpee"), "6x^2+x-2", "juste"],
  [E("x^2-\\frac{1}{2}x", "developpee"), "x^2-\\frac12x", "juste"], [E("x^2-\\frac{1}{2}x", "developpee"), "x^2-\\frac{x}{2}", "juste"],
  [E("3(2x+3)", "factorisee"), "3\\left(2x+3\\right)", "juste"], [E("3(2x+3)", "factorisee"), "6x+9", "forme"], [E("3(2x+3)", "factorisee"), "-3(-2x-3)", "juste"],
  [E("3x(x+2)", "factorisee"), "x\\left(3x+6\\right)", "forme"], [E("3x(x+2)", "factorisee"), "3x\\left(x+2\\right)", "juste"],
  [E("(x-3)(x+3)", "factorisee"), "(x+3)(x-3)", "juste"], [E("(x+3)^2", "factorisee"), "(x+3)(x+3)", "juste"], [E("(x+3)^2", "factorisee"), "\\left(x+3\\right)^2", "juste"],
  [E("x^2-9", "factorisee"), "(x^2-9)", "forme"],
  [{ type: "nombre", valeur: "\\frac{11}{12}", forme: "irreductible" }, "\\frac{22}{24}", "forme"], [{ type: "nombre", valeur: "\\frac{11}{12}", forme: "irreductible" }, "11/12", "juste"],
  [{ type: "nombre", valeur: "\\frac{11}{12}", forme: "irreductible" }, "\\frac34+\\frac16", "forme"], [{ type: "nombre", valeur: "-\\frac{5}{2}", forme: "irreductible" }, "\\frac{-5}{2}", "juste"],
  [{ type: "nombre", valeur: "-\\frac{5}{2}", forme: "irreductible" }, "-\\frac{5}{2}", "juste"], [{ type: "nombre", valeur: "-\\frac{5}{2}", forme: "irreductible" }, "-2{,}5", "forme"],
  [{ type: "nombre", valeur: "1{,}2" }, "1,2", "juste"], [{ type: "nombre", valeur: "1{,}2" }, "\\frac65", "juste"], [{ type: "nombre", valeur: "1{,}2" }, "1+0,2", "forme"],
  [{ type: "nombre", valeur: "0{,}001", forme: "decimal" }, "\\frac{1}{1000}", "forme"], [{ type: "nombre", valeur: "25", pourcent: true }, "25\\%", "juste"],
  [{ type: "nombre", valeur: "2^{8}", forme: "puissance", base: 2 }, "2^8", "juste"], [{ type: "nombre", valeur: "2^{8}", forme: "puissance", base: 2 }, "256", "forme"],
  [{ type: "nombre", valeur: "10^{-3}", forme: "puissance", base: 10 }, "10^{-3}", "juste"], [{ type: "expr", valeur: "x^{-2}", forme: "puissance", base: "lettre" }, "x^{-2}", "juste"],
  [{ type: "solutions", valeur: "3;-2" }, "-2;3", "juste"], [{ type: "solutions", valeur: "3;-2" }, "x=3 \\text{ ou } x=-2", "juste"], [{ type: "solutions", valeur: "3;-2" }, "3", "faux"],
  [{ type: "solutions", valeur: "\\frac12;-2" }, "0,5;-2", "juste"], [{ type: "solutions", valeur: "" }, "\\varnothing", "juste"],
  [{ type: "intervalle", valeur: { a: -Infinity, b: Q(3), ao: true, bo: false } }, { a: "-\\infty", b: "3", ao: true, bo: false }, "juste"],
  [{ type: "intervalle", valeur: { a: -Infinity, b: Q(3), ao: true, bo: false } }, { a: "-\\infty", b: "3", ao: false, bo: false }, "faux"],
  [{ type: "intervalle", valeur: { a: Q(1, 2), b: Infinity, ao: true, bo: true } }, { a: "\\frac12", b: "+\\infty", ao: true, bo: true }, "juste"],
  [{ type: "nombre", valeur: "4" }, "x", "illisible"], [E("3x-12", "developpee"), "3y-12", "illisible"], [E("3x-12", "developpee"), "\\frac{3x}{\\placeholder{}}", "illisible"],
  [{ type: "nombre", valeur: "19200", forme: "fini", erreurs: [] }, "19 200", "juste"],          // espaces des milliers
  [{ type: "nombre", valeur: "19200", forme: "fini", erreurs: [] }, "19 20", "illisible"],
];
for (const [att, s, etat] of cas) { const r = verifier(att, s); if (r.etat !== etat) echec("moteur", JSON.stringify(s), "donne", r.etat, "au lieu de", etat, r.msg || ""); }

/* ---------- 2. Contenu ---------- */
const numeros = new Set();
for (const c of CAPACITES) {
  if (numeros.has(c.num)) echec("numéro de capacité en double :", c.num); numeros.add(c.num);
  for (const p of c.prerequis) if (!CAPACITES.some(d => d.id === p)) echec(c.id, "prérequis inconnu", p);
  if (!OBJECTIFS[c.id]) echec(c.id, "pas d'objectif dans objectifs.js");
}
for (const d of DOMAINES) for (const id of d.capacites) if (!CAPACITES.some(c => c.id === id)) echec("domaine", d.id, "capacité inconnue", id);

const MAUVAIS = [[/[\t\f\v\x08]/, "commande LaTeX abîmée (\\t, \\f…)"], [/\+\s*-/, "+-"], [/-\s*-(?!\\infty)/, "--"], [/(^|[^0-9}.,])1x/, "1x"], [/(^|[^0-9.,])0x/, "0x"], [/x\^\{?1\}?(?![0-9])/, "x^1"], [/undefined|NaN|\[object|Infinity/, "valeur manquante"], [/\+\s*\$?$/, "+ final"], [/\(\+/, "(+"], [/=\s*\+/, "=+"], [/\\frac\{[^}]*\}\{1\}/, "/1"], [/\\frac\{0\}/, "0/…"], [/\{-?0\}x/, "0x"], [/\$\{/, "${ non évalué"]];
/* Commandes LaTeX utilisées sur le site : une commande inconnue est presque toujours collée à une lettre (« \\timese », « \\iffx »). */
const COMMANDES = new Set("Delta Omega alpha approx arg bar begin beta big Big binom cap cdot cdots cos cup delta det dfrac displaystyle div dots ell end equiv exp frac geqslant iff imath in infty int jmath lambda ldots left leqslant lim limits ln mapsto mathbb mathcal mathrm mu neq not notin omega overline overrightarrow perp pi pm quad qquad rho right sigma sim sin sqrt square sum tan text theta times to varnothing varphi vec widehat".split(" "));
function propre(txt, ou) {
  if (typeof txt !== "string") return;
  for (const m of txt.replace(/\\\\/g, " ").matchAll(/\\([a-zA-Z]+)/g)) if (!COMMANDES.has(m[1])) { echec(ou, "commande LaTeX inconnue \\" + m[1] + " :", txt.slice(0, 160)); return; }
  for (const [re, nom] of MAUVAIS) if (re.test(txt)) { echec(ou, `écriture « ${nom} » :`, txt.slice(0, 160)); return; }
  if ((txt.match(/(?<!\\)\$/g) || []).length % 2) echec(ou, "nombre impair de $ :", txt.slice(0, 160));
  let p = 0; for (const ch of txt.replace(/\\[{}]/g, "")) { if (ch === "{") p++; if (ch === "}") p--; if (p < 0) break; }
  if (p !== 0) echec(ou, "accolades déséquilibrées :", txt.slice(0, 160));
}
function controle(item, ou, stats) {
  const att = item.attendu;
  if (!att) return echec(ou, "pas de réponse attendue");
  propre(att.valeur, ou + " réponse"); (att.choix || []).forEach(c => propre(c, ou + " choix"));
  propre(item.enonce, ou + " énoncé"); propre(item.correction, ou + " correction"); propre(item.consigne, ou + " consigne");
  (item.indices || []).forEach((t, i) => propre(t, ou + " indice " + (i + 1))); propre(item.indice, ou + " indice");
  const bonne = att.type === "intervalle" ? { a: borne(att.valeur.a), b: borne(att.valeur.b), ao: att.valeur.ao, bo: att.valeur.bo } : att.valeur;
  if (att.type === "qcm") {
    if (new Set(att.choix).size < att.choix.length) echec(ou, "proposition de QCM en double :", att.choix.join(" | "));
    // Deux vecteurs colinéaires parmi les propositions d'un vecteur normal : deux bonnes réponses.
    if (/Quel vecteur est normal/.test(item.enonce || "")) {
      const v = att.choix.map(c => (c.match(/-?\d+/g) || []).map(Number)), b = v[att.valeur];
      if (v.some((w, i) => i !== att.valeur && w[0] * b[1] === w[1] * b[0])) echec(ou, "autre vecteur normal parmi les propositions");
    }
    // Union d'intervalles : crochets ouverts en -infini..a et b..+infini si et seulement si l'inégalité est stricte.
    if (/\\cup/.test(att.choix[att.valeur]) && /ensemble des solutions/.test(item.enonce || "") && /[<>]0\$/.test(item.enonce) !== /\[\\cup\]/.test(att.choix[att.valeur])) echec(ou, "crochets :", item.enonce, att.choix[att.valeur]);
  }
  const r = verifier(att, bonne);
  if (r.etat !== "juste") echec(ou, "la bonne réponse n'est pas acceptée :", JSON.stringify(bonne), r.etat, r.msg, "|", item.enonce || item.consigne);
  for (const e of att.erreurs || []) {
    if (e.etat === "juste") { const v = att.type === "intervalle" ? { a: borne(e.valeur.a), b: borne(e.valeur.b), ao: e.valeur.ao, bo: e.valeur.bo } : e.valeur; if (verifier(att, v).etat !== "juste") echec(ou, "variante juste refusée :", JSON.stringify(v)); continue; }
    const v = att.type === "intervalle" ? { a: borne(e.valeur.a), b: borne(e.valeur.b), ao: e.valeur.ao, bo: e.valeur.bo } : e.valeur;
    const re = verifier(att, v);
    if (re.etat === "juste") { stats.degeneres++; if (stats.degeneres <= 2) console.log("  (sans effet)", ou, JSON.stringify(v), "|", (item.enonce || item.consigne).slice(0, 120)); }
    else if (re.etat === "illisible") echec(ou, "erreur prévue illisible :", JSON.stringify(v), re.msg);
    propre(e.msg, ou + " message d'erreur");
  }
}
const borne = b => b === Infinity ? "+\\infty" : b === -Infinity ? "-\\infty" : (b.d === 1 ? String(b.n) : `\\frac{${b.n}}{${b.d}}`);

const N = +process.argv[2] || 300;
const SEUL = process.env.SEUL ? process.env.SEUL.split(",") : null;   // SEUL=suites-geo,discriminant : ne vérifier que ces capacités
for (const c of CAPACITES) {
  if (SEUL && !SEUL.includes(c.id)) continue;
  const stats = { degeneres: 0, total: 0 };
  ["essentiel", "methode"].forEach(k => c.fiche[k].forEach(t => propre(t, c.id + " fiche")));
  propre(c.fiche.piege, c.id + " piège"); propre(c.exemple.enonce, c.id + " exemple"); c.exemple.etapes.forEach(t => propre(t, c.id + " exemple"));
  for (let k = 0; k < N; k++) {
    const r = Alea(1000 + k);
    try {
      c.exos.forEach((g, i) => { stats.total++; controle(g(Alea(k * 7919 + i)), `${c.id}.${g.name}#${k}`, stats); });
      const fl = c.flash(Alea(k * 31 + 5)); stats.total++; controle(fl, `${c.id}.flash#${k}`, stats);
      const gd = c.guide(r); propre(gd.enonce, c.id + " guide");
      gd.etapes.forEach((e, i) => { stats.total++; controle(e, `${c.id}.guide#${k}.${i + 1}`, stats); });
    } catch (e) { echec(c.id, "tirage", k, "plante :", e.stack.split("\n").slice(0, 3).join(" ")); }
  }
  const taux = stats.degeneres / stats.total;
  if (taux > 0.05) { avert++; console.log(`AVERTISSEMENT ${c.id} : ${stats.degeneres} erreurs prévues égales à la bonne réponse sur ${stats.total} exercices.`); }
  console.log(`${c.id.padEnd(14)} ${stats.total} exercices vérifiés${stats.degeneres ? `, ${stats.degeneres} erreur(s) prévue(s) sans effet` : ""}`);
}
/* ---------- 3. Automatismes de l'épreuve anticipée ---------- */
for (const f of SEUL ? [] : FAMILLES) {
  const stats = { degeneres: 0, total: 0 };
  f.gens.forEach((g, i) => {
    if (g.cap && !CAPACITES.some(c => c.id === g.cap)) echec(f.id, "capacité inconnue", g.cap);
    for (let k = 0; k < N; k++) {
      try { stats.total++; controle(g.f.call(g, Alea(k * 104729 + i)), `${f.id}.${i}#${k}`, stats); }
      catch (e) { echec(f.id, "générateur", i, "tirage", k, "plante :", e.stack.split("\n").slice(0, 3).join(" ")); }
    }
  });
  console.log(`${("bac." + f.id).padEnd(18)} ${stats.total} questions vérifiées${stats.degeneres ? `, ${stats.degeneres} erreur(s) prévue(s) sans effet` : ""}`);
}
for (const f of FAMILLES) if (!M.NIVEAUX_GENS[f.id] || M.NIVEAUX_GENS[f.id].length !== f.gens.length) echec("NIVEAUX_GENS", f.id, "ne correspond pas au nombre de générateurs", f.gens.length);
for (const p of Object.keys(PROFILS)) for (let k = 0; k < 60; k++) {
  const n = 5 + (k % 20), niv = ["tous", "2", "1"][k % 3], sujet = composerSujet(Alea(k), p, n, k % 4 ? null : ["fonctions", "probabilites"], niv);
  if (niv !== "tous" && sujet.some(q => String(q.niv) !== niv)) echec("sujet de niveau", niv, "contient une question d'un autre niveau");
  if (sujet.length !== n) echec("sujet", p, "contient", sujet.length, "questions au lieu de", n);
}
/* ---------- 4. Exercices de la deuxième partie de l'épreuve anticipée ---------- */
for (const p of SEUL ? PROBLEMES.filter(p => SEUL.includes("pb:" + p.id)) : PROBLEMES) {
  const stats = { degeneres: 0, total: 0 };
  p.caps.forEach(id => { if (!CAPACITES.some(c => c.id === id)) echec("problème", p.id, "capacité inconnue", id); });
  for (let k = 0; k < N; k++) {
    try {
      const g = p.gen(Alea(k * 7177 + 3)); propre(g.contexte, p.id + " contexte"); propre(g.aide, p.id + " aide");
      g.questions.forEach((q, i) => { stats.total++; if (q.cap && !CAPACITES.some(c => c.id === q.cap)) echec(p.id, "capacité inconnue", q.cap); controle(q, `${p.id}#${k}.${i + 1}`, stats); });
    } catch (e) { echec("problème", p.id, "tirage", k, "plante :", e.stack.split("\n").slice(0, 3).join(" ")); }
  }
  console.log(`${("pb." + p.id).padEnd(18)} ${stats.total} questions vérifiées${stats.degeneres ? `, ${stats.degeneres} erreur(s) prévue(s) sans effet` : ""}`);
}
echecs += require("./gabarits.js");
console.log(echecs ? `\n${echecs} échec(s).` : "\nTout est bon.");
process.exitCode = echecs ? 1 : 0;
