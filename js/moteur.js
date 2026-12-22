"use strict";
/* Moteur mathématique de Tremplin.
   - nombres rationnels exacts (aucune erreur d'arrondi : 0,1 + 0,2 vaut bien 0,3) ;
   - lecture des réponses : LaTeX produit par le clavier mathématique (MathLive) ou texte simple
     tapé au clavier (2x(x+1), 3/4, x^2) ;
   - calcul avec des polynômes à une lettre, pour savoir si deux écritures sont égales ;
   - contrôle de la forme demandée (développée réduite, factorisée, fraction irréductible…) ;
   - vérification d'une réponse et choix du message à afficher.
   Ce fichier est chargé tel quel par le site et par tests/verifier.js. */

/* ---------- Rationnels ---------- */
const pgcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const ppcm = (a, b) => Math.abs(a * b) / pgcd(a, b);
class ErreurLecture extends Error {}
const sur = n => { if (!Number.isSafeInteger(n)) throw new ErreurLecture("Les nombres de ta réponse sont trop grands : vérifie ton calcul."); return n; };
function Q(n, d = 1) {
  if (d === 0) throw new ErreurLecture("Ta réponse contient une division par zéro.");
  if (d < 0) { n = -n; d = -d; }
  const g = pgcd(n, d) || 1;
  return { n: sur(n / g), d: sur(d / g) };
}
const qAdd = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
const qSub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const qMul = (a, b) => Q(a.n * b.n, a.d * b.d);
const qDiv = (a, b) => Q(a.n * b.d, a.d * b.n);
const qNeg = a => Q(-a.n, a.d);
const qEq = (a, b) => a.n === b.n && a.d === b.d;
const qVal = a => a.n / a.d;
const qEnt = a => a.d === 1;
function qPow(a, k) {
  if (k < 0) { if (a.n === 0) throw new ErreurLecture("Ta réponse contient une division par zéro."); a = Q(a.d, a.n); k = -k; }
  let r = Q(1); for (let i = 0; i < k; i++) r = qMul(r, a); return r;
}
/* Nombre décimal écrit avec un point : « 2.35 » donne 235/100, exactement. */
function qDec(txt) {
  const [e, f = ""] = txt.split(".");
  return Q(sur(Number((e || "0") + f)), sur(10 ** f.length));
}
/* Un rationnel a-t-il une écriture décimale finie ? (dénominateur de la forme 2^a·5^b) */
const qEstDecimal = a => { let d = a.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; };

/* ---------- Écriture LaTeX (énoncés et corrections) ---------- */
function texQ(a) {                       // -3/4 → -\frac{3}{4}
  if (a.d === 1) return String(a.n);
  return (a.n < 0 ? "-" : "") + `\\frac{${Math.abs(a.n)}}{${a.d}}`;
}
function texDec(a) {                     // 6/5 → 1{,}2 (écriture décimale à la française)
  if (!qEstDecimal(a)) return texQ(a);
  let k = 0; while ((10 ** k) % a.d !== 0) k++;
  const n = Math.abs(a.n) * (10 ** k / a.d), s = String(n).padStart(k + 1, "0");
  const ent = s.slice(0, s.length - k), dec = s.slice(s.length - k).replace(/0+$/, "");
  return (a.n < 0 ? "-" : "") + ent + (dec ? "{,}" + dec : "");
}
const txtDec = a => texDec(a).replace("{,}", ",");      // pour le texte hors formule
const par = a => (typeof a === "number" ? a < 0 : a.n < 0) ? `(${typeof a === "number" ? a : texQ(a)})` : (typeof a === "number" ? String(a) : texQ(a));
/* Polynôme donné par ses coefficients { degré: rationnel ou entier } → « 3x^2-x+\frac{1}{2} ». */
function texPoly(coefs, x = "x") {
  const degs = Object.keys(coefs).map(Number).sort((a, b) => b - a);
  let s = "";
  for (const k of degs) {
    let c = coefs[k]; if (typeof c === "number") c = Q(c);
    if (c.n === 0) continue;
    const neg = c.n < 0, abs = Q(Math.abs(c.n), c.d);
    const lettre = k === 0 ? "" : k === 1 ? x : `${x}^{${k}}`;
    let corps = k === 0 ? texQ(abs) : qEq(abs, Q(1)) ? lettre : texQ(abs) + lettre;
    s += neg ? "-" + corps : (s ? "+" : "") + corps;
  }
  return s || "0";
}
const affine = (a, b, x = "x") => texPoly({ 1: a, 0: b }, x);

/* ---------- Lecture ---------- */
/* Les commandes \frac et \sqrt acceptent un argument sans accolades (« \frac34 ») : on les ajoute. */
function accolades(s) {
  let r = "", i = 0;
  const arg = () => {
    while (s[i] === " ") i++;
    if (s[i] === "{") { let d = 0, j = i; do { if (s[j] === "{") d++; else if (s[j] === "}") d--; j++; } while (d && j < s.length); const a = s.slice(i + 1, j - 1); i = j; return "{" + accolades(a) + "}"; }
    if (s[i] === "\\") { const m = s.slice(i).match(/^\\[a-zA-Z]+/); if (m) { i += m[0].length; return "{" + m[0] + "}"; } }
    return i < s.length ? "{" + s[i++] + "}" : "{}";
  };
  while (i < s.length) {
    const m = s.slice(i).match(/^\\(frac|sqrt)(?![a-zA-Z])/);
    if (m) { i += m[0].length; r += "\\" + m[1]; if (m[1] === "sqrt" && s[i] === "[") { const j = s.indexOf("]", i); i = j + 1; } r += arg(); if (m[1] === "frac") r += arg(); }
    else r += s[i++];
  }
  return r;
}
function normaliser(s) {
  s = String(s == null ? "" : s);
  if (/\\placeholder|□/.test(s)) throw new ErreurLecture("Une case de ta réponse est restée vide.");
  s = s.replace(/\\operatorname\{(\w+)\}/g, "\\$1").replace(/\\exponentialE(?![a-zA-Z])/g, "e").replace(/\\imaginaryI(?![a-zA-Z])/g, "i").replace(/\\mathrm\{i\}/g, "i").replace(/\\mathrm\{e\}/g, "e")
    .replace(/\\[dt]frac/g, "\\frac").replace(/\\(left|right|displaystyle|mathrm|bigl|bigr|Bigl|Bigr)(?![a-zA-Z])/g, "")
    .replace(/\\lbrace|\\\{/g, "{").replace(/\\rbrace|\\\}/g, "}")
    .replace(/\\(lparen)/g, "(").replace(/\\(rparen)/g, ")")
    .replace(/\{,\}/g, ".").replace(/(\d),(?=\d)/g, "$1.")
    .replace(/\\(times|cdot|ast)(?![a-zA-Z])|×|·|∙/g, "*").replace(/\\div(?![a-zA-Z])|÷|:/g, "/")
    .replace(/[−–—]/g, "-").replace(/\\%/g, "%").replace(/\\infty|∞|\+?\\infin/g, "∞")
    .replace(/\\(le|leq|leqslant)(?![a-zA-Z])/g, "≤").replace(/\\(ge|geq|geqslant)(?![a-zA-Z])/g, "≥")
    .replace(/\\(lt)(?![a-zA-Z])/g, "<").replace(/\\(gt)(?![a-zA-Z])/g, ">")
    .replace(/\\(varnothing|emptyset)(?![a-zA-Z])|∅/g, "∅")
    .replace(/\\text\{[^}]*\}/g, " ").replace(/\\[,;:! ]|\\q?quad|~/g, " ")
    .replace(/(^|[^\d.])(\d{1,3}(?:[ \u00a0\u202f]+\d{3})+)(?![\d])/g, (t, av, n) => av + n.replace(/\D/g, ""))     // « 19 200 » : espaces des milliers
    .replace(/²/g, "^2").replace(/³/g, "^3").replace(/(^|[^\\a-zA-Z])pi(?![a-zA-Z])/g, "$1π");
  return accolades(s);
}
const FONCTIONS_USUELLES = ["exp", "cos", "sin", "ln"];
function jetons(s) {
  const t = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    let m;
    if ((m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)/))) { t.push({ k: "n", v: m[0] }); i += m[0].length; continue; }
    if ((m = s.slice(i).match(/^\\[a-zA-Z]+/))) {
      const nom = m[0].slice(1); i += m[0].length;
      if (nom === "frac" || nom === "sqrt" || nom === "binom") t.push({ k: nom });
      else if (FONCTIONS_USUELLES.includes(nom)) t.push({ k: "fn", v: nom });
      else if (nom === "pi") t.push({ k: "v", v: "π" });
      else throw new ErreurLecture(`Je ne sais pas lire « ${m[0]} » dans ta réponse.`);
      continue;
    }
    if ((m = s.slice(i).match(/^(exp|cos|sin|sqrt|ln)/))) { t.push(m[1] === "sqrt" ? { k: "sqrt" } : { k: "fn", v: m[1] }); i += m[0].length; continue; }
    if (/[a-zA-Zπ]/.test(c)) { t.push({ k: "v", v: c }); i++; continue; }
    if ("+-*/^(){}[]%∞=;<>≤≥∅!".includes(c)) { t.push({ k: c }); i++; continue; }
    throw new ErreurLecture(`Je ne sais pas lire le caractère « ${c} ».`);
  }
  return t;
}
/* Arbre : n (nombre), v (lettre), + (somme), * (produit), / (quotient), ^ (puissance),
   - (opposé), () (parenthèses écrites), % (pourcentage), √ (racine), ∞. */
function lire(s) {
  const t = jetons(normaliser(s)); let p = 0;
  if (!t.length) throw new ErreurLecture("Ta réponse est vide.");
  const voit = k => p < t.length && t[p].k === k;
  const prend = k => { if (!voit(k)) throw new ErreurLecture(k === ")" ? "Une parenthèse n'est pas fermée." : k === "}" ? "Une accolade n'est pas fermée." : "Ta réponse est incomplète."); return t[p++]; };
  const debutFacteur = () => p < t.length && ["v", "(", "{", "frac", "sqrt", "∞", "fn", "binom"].includes(t[p].k);
  function somme() {
    const termes = [terme()];
    while (voit("+") || voit("-")) { const op = t[p++].k; const x = terme(); termes.push(op === "-" ? { k: "-", a: x, sous: true } : x); }
    return termes.length === 1 ? termes[0] : { k: "+", t: termes };
  }
  function terme() {
    if (voit("-")) { p++; return { k: "-", a: terme() }; }
    if (voit("+")) { p++; return terme(); }
    let acc = facteur();
    for (;;) {
      if (voit("*")) { p++; acc = produit(acc, facteur(), true); }
      else if (voit("/")) { p++; acc = { k: "/", a: acc, b: facteur() }; }
      else if (debutFacteur()) acc = produit(acc, facteur(), false);
      else if (voit("n")) throw new ErreurLecture("Il manque une opération entre deux nombres (par exemple ×).");
      else return acc;
    }
  }
  const produit = (a, b, explicite) => ({ k: "*", f: [...(a.k === "*" && !a.ferme ? a.f : [a]), b], explicite: explicite || (a.k === "*" && a.explicite) });
  function facteur() {
    if (voit("-")) { p++; return { k: "-", a: facteur() }; }
    let b = primaire();
    while (voit("^")) {
      p++;
      let e;
      if (voit("{")) { p++; e = somme(); prend("}"); }
      else if (voit("-")) { p++; e = { k: "-", a: primaire() }; }
      else e = primaire();
      b = { k: "^", a: b, b: e };
    }
    while (voit("!")) { p++; b = { k: "!", a: b }; }       // factorielle
    while (voit("%")) { p++; b = { k: "%", a: b }; }
    return b;
  }
  function primaire() {
    if (p >= t.length) throw new ErreurLecture("Ta réponse est incomplète.");
    const j = t[p++];
    if (j.k === "n") return { k: "n", v: j.v.includes(".") ? qDec(j.v) : Q(sur(Number(j.v))), dec: j.v.includes(".") };
    if (j.k === "v") return { k: "v", n: j.v };
    if (j.k === "(") { const e = somme(); prend(")"); return { k: "()", a: e }; }
    if (j.k === "{") { if (voit("}")) throw new ErreurLecture("Une case de ta réponse est restée vide."); const e = somme(); prend("}"); return e.k === "*" ? Object.assign(e, { ferme: true }) : e; }
    if (j.k === "frac") { prend("{"); const a = somme(); prend("}"); prend("{"); const b = somme(); prend("}"); return { k: "/", a, b, frac: true }; }
    if (j.k === "binom") { prend("{"); const a = somme(); prend("}"); prend("{"); const b = somme(); prend("}"); return { k: "C", a, b }; }
    if (j.k === "sqrt") { if (voit("(")) return { k: "√", a: primaire() }; prend("{"); const a = somme(); prend("}"); return { k: "√", a }; }
    if (j.k === "∞") return { k: "∞" };
    if (j.k === "fn") {                      // \cos(x), \exp{2x}, \sin x
      if (p >= t.length) throw new ErreurLecture("Il manque ce qui suit « " + j.v + " ».");
      return { k: "fn", f: j.v, a: voit("(") || voit("{") ? primaire() : facteur() };
    }
    if (j.k === ")" || j.k === "}") throw new ErreurLecture("Il y a une parenthèse fermante en trop.");
    throw new ErreurLecture(`Le symbole « ${j.k} » n'est pas attendu à cet endroit.`);
  }
  const r = somme();
  if (p < t.length) {
    const k = t[p].k;
    throw new ErreurLecture(k === ")" || k === "}" ? "Il y a une parenthèse fermante en trop." : "=<>≤≥".includes(k) ? "Écris seulement le résultat, sans signe = ni inégalité." : k === ";" ? "Une seule valeur est attendue ici." : `Le symbole « ${k} » n'est pas attendu à cet endroit.`);
  }
  return r;
}

/* ---------- Polynômes (de Laurent) à une lettre : { degré: rationnel } ---------- */
const P = (coefs = {}) => { const r = {}; for (const [k, c] of Object.entries(coefs)) if (c.n !== 0) r[k] = c; return r; };
const pConst = q => P({ 0: q });
const pDegs = a => Object.keys(a).map(Number);
const pDeg = a => pDegs(a).length ? Math.max(...pDegs(a)) : -Infinity;
const pEstConst = a => pDegs(a).every(k => k === 0);
const pVal0 = a => a[0] || Q(0);
function pAdd(a, b) { const r = { ...a }; for (const [k, c] of Object.entries(b)) r[k] = r[k] ? qAdd(r[k], c) : c; return P(r); }
const pNeg = a => P(Object.fromEntries(Object.entries(a).map(([k, c]) => [k, qNeg(c)])));
function pMul(a, b) {
  const r = {};
  for (const [i, c] of Object.entries(a)) for (const [j, d] of Object.entries(b)) {
    const k = +i + +j; if (Math.abs(k) > 200) throw new ErreurLecture("Les exposants de ta réponse sont trop grands.");
    r[k] = r[k] ? qAdd(r[k], qMul(c, d)) : qMul(c, d);
  }
  return P(r);
}
function pDiv(a, b) {
  const t = Object.entries(b);
  if (!t.length) throw new ErreurLecture("Ta réponse contient une division par zéro.");
  if (t.length > 1) throw new ErreurLecture("Je ne sais pas vérifier une division par une somme : simplifie ta réponse.");
  const [k, c] = t[0];
  return P(Object.fromEntries(Object.entries(a).map(([i, d]) => [+i - +k, qDiv(d, c)])));
}
function pPow(a, e) {
  if (!pEstConst(e) || !qEnt(pVal0(e))) throw new ErreurLecture("Un exposant doit être un nombre entier.");
  const k = pVal0(e).n;
  if (Math.abs(k) > 200) throw new ErreurLecture("Les exposants de ta réponse sont trop grands.");
  if (k < 0) return pPow(pDiv(pConst(Q(1)), a), pConst(Q(-k)));
  let r = pConst(Q(1)); for (let i = 0; i < k; i++) r = pMul(r, a); return r;
}
const pEq = (a, b) => { const ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every(k => b[k] && qEq(a[k], b[k])); };
/* Valeur d'un arbre ; « x » est la lettre attendue (null si la réponse doit être un nombre). */
function evaluer(n, x) {
  switch (n.k) {
    case "n": return pConst(n.v);
    case "v":
      if (x && n.n === x) return P({ 1: Q(1) });
      throw new ErreurLecture(n.n === "π" ? (x ? `Le nombre π n'est pas attendu ici.` : `Donne une valeur sans π : le résultat est un nombre décimal ou une fraction.`) : x ? `La lettre ${n.n} n'est pas attendue : l'expression s'écrit avec ${x === "π" ? "le nombre π" : x}.` : `La réponse est un nombre : la lettre ${n.n} n'a rien à faire ici.`);
    case "+": return n.t.reduce((s, e) => pAdd(s, evaluer(e, x)), P());
    case "-": return pNeg(evaluer(n.a, x));
    case "*": return n.f.reduce((s, e) => pMul(s, evaluer(e, x)), pConst(Q(1)));
    case "/": return pDiv(evaluer(n.a, x), evaluer(n.b, x));
    case "^": return pPow(evaluer(n.a, x), evaluer(n.b, x));
    case "()": return evaluer(n.a, x);
    case "%": return pMul(evaluer(n.a, x), pConst(Q(1, 100)));
    case "√": {
      const v = evaluer(n.a, x);
      if (pEstConst(v)) { const q = pVal0(v), rn = Math.round(Math.sqrt(q.n)), rd = Math.round(Math.sqrt(q.d)); if (q.n >= 0 && rn * rn === q.n && rd * rd === q.d) return pConst(Q(rn, rd)); }
      throw new ErreurLecture("Je ne sais pas vérifier une racine carrée ici : donne la valeur exacte sans racine.");
    }
    case "∞": throw new ErreurLecture("Le symbole ∞ n'est pas attendu ici.");
    case "fn": throw new ErreurLecture(`La fonction ${n.f === "ln" ? "ln" : n.f} n'est pas attendue ici.`);
    case "!": case "C": { const v = entierDe(n); return pConst(Q(v)); }
  }
  throw new ErreurLecture("Je n'arrive pas à lire ta réponse.");
}

/* Factorielle et coefficient binomial d'entiers naturels (constants). */
const fact = k => { let r = 1; for (let i = 2; i <= k; i++) r *= i; return r; };
const binom = (n, k) => k < 0 || k > n ? 0 : Math.round(fact(n) / (fact(k) * fact(n - k)));
function entierDe(n) {
  const val = a => { const v = evaluer(a, null); if (!pEstConst(v) || pVal0(v).d !== 1 || pVal0(v).n < 0 || pVal0(v).n > 20) throw new ErreurLecture("La factorielle et les coefficients binomiaux portent sur des entiers naturels."); return pVal0(v).n; };
  return n.k === "!" ? fact(val(n.a)) : binom(val(n.a), val(n.b));
}
/* Valeur numérique (nombre flottant) d'un arbre, la lettre x valant v : sert aux réponses avec
   exponentielle, cosinus, sinus ou racine carrée, comparées en plusieurs points. La lettre e est le nombre e. */
function evalNum(n, x, v) {
  switch (n.k) {
    case "n": return qVal(n.v);
    case "v":
      if (x && n.n === x) return v;
      if (n.n === "e") return Math.E;
      if (n.n === "π") return Math.PI;
      throw new ErreurLecture(x ? `La lettre ${n.n} n'est pas attendue : l'expression s'écrit avec ${x}.` : `La réponse est un nombre : la lettre ${n.n} n'a rien à faire ici.`);
    case "+": return n.t.reduce((s, e) => s + evalNum(e, x, v), 0);
    case "-": return -evalNum(n.a, x, v);
    case "*": return n.f.reduce((s, e) => s * evalNum(e, x, v), 1);
    case "/": return evalNum(n.a, x, v) / evalNum(n.b, x, v);
    case "^": return Math.pow(evalNum(n.a, x, v), evalNum(n.b, x, v));
    case "()": return evalNum(n.a, x, v);
    case "%": return evalNum(n.a, x, v) / 100;
    case "√": return Math.sqrt(evalNum(n.a, x, v));
    case "fn": return Math[n.f === "ln" ? "log" : n.f](evalNum(n.a, x, v));
    case "!": return fact(Math.round(evalNum(n.a, x, v)));
    case "C": return binom(Math.round(evalNum(n.a, x, v)), Math.round(evalNum(n.b, x, v)));
    case "∞": throw new ErreurLecture("Le symbole ∞ n'est pas attendu ici.");
  }
  throw new ErreurLecture("Je n'arrive pas à lire ta réponse.");
}
/* ---------- Nombres complexes : [partie réelle, partie imaginaire] ; la lettre i est l'unité imaginaire ---------- */
const cMul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cDiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
function evalC(n) {
  switch (n.k) {
    case "n": return [qVal(n.v), 0];
    case "v": if (n.n === "i") return [0, 1]; if (n.n === "e") return [Math.E, 0]; if (n.n === "π") return [Math.PI, 0];
      throw new ErreurLecture(`La lettre ${n.n} n'a rien à faire ici : un nombre complexe s'écrit avec i.`);
    case "+": return n.t.reduce((s, e) => { const z = evalC(e); return [s[0] + z[0], s[1] + z[1]]; }, [0, 0]);
    case "-": { const z = evalC(n.a); return [-z[0], -z[1]]; }
    case "*": return n.f.reduce((s, e) => cMul(s, evalC(e)), [1, 0]);
    case "/": return cDiv(evalC(n.a), evalC(n.b));
    case "()": return evalC(n.a);
    case "√": { const z = evalC(n.a); if (Math.abs(z[1]) > 1e-12 || z[0] < 0) throw new ErreurLecture("La racine carrée ne s'applique qu'à un réel positif."); return [Math.sqrt(z[0]), 0]; }
    case "^": {
      const b = evalC(n.a), e = evalC(n.b);
      if (n.a.k === "v" && n.a.n === "e") { const r = Math.exp(e[0]); return [r * Math.cos(e[1]), r * Math.sin(e[1])]; }   // e^{iθ}
      if (Math.abs(e[1]) > 1e-12 || !Number.isInteger(Math.round(e[0] * 1e9) / 1e9)) throw new ErreurLecture("Seules les puissances entières d'un complexe sont attendues ici.");
      let k = Math.round(e[0]), z = [1, 0]; const base = k < 0 ? cDiv([1, 0], b) : b; k = Math.abs(k);
      for (let j = 0; j < k; j++) z = cMul(z, base); return z;
    }
    case "fn": { const z = evalC(n.a); if (n.f === "exp") { const r = Math.exp(z[0]); return [r * Math.cos(z[1]), r * Math.sin(z[1])]; }
      if (Math.abs(z[1]) > 1e-12) throw new ErreurLecture(`${n.f} ne s'applique ici qu'à un réel.`); return [Math[n.f === "ln" ? "log" : n.f](z[0]), 0]; }
    case "!": case "C": return [evalNum(n, null, 0), 0];
    case "%": { const z = evalC(n.a); return [z[0] / 100, z[1] / 100]; }
  }
  throw new ErreurLecture("Je n'arrive pas à lire ce nombre complexe.");
}
const procheC = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= 1e-8 * (1 + Math.hypot(b[0], b[1]));
/* Forme algébrique a + ib : la lettre i n'apparaît qu'une fois, hors parenthèse, quotient et puissance. */
function formeAlgebrique(n) {
  if (nbLettres(n, "i") > 1) return "algebrique";
  const mauvais = m => m.k === "()" || m.k === "^" || (m.k === "/" && nbLettres(m.b, "i") > 0) || m.k === "fn";
  const voitI = m => nbLettres(m, "i") > 0;
  const fouille = m => (voitI(m) && mauvais(m)) || [m.a, m.b, ...(m.t || m.f || [])].filter(Boolean).some(fouille);
  return fouille(n) && !(n.k === "/" && !voitI(n.b) && !fouille(n.a)) ? "algebrique" : "";
}
/* Forme exponentielle r e^{iθ} : une exponentielle de base e dont l'exposant contient i, éventuellement multipliée par un réel. */
function formeExponentielle(n) {
  let s = sansPar(n); if (s.k === "-") s = sansPar(s.a);
  const estExp = m => (m.k === "^" && m.a.k === "v" && m.a.n === "e" && nbLettres(m.b, "i") > 0) || (m.k === "fn" && m.f === "exp");
  if (estExp(s)) return "";
  if (s.k === "*" && s.f.filter(estExp).length === 1 && s.f.filter(f => !estExp(f)).every(f => nbLettres(f, "i") === 0)) return "";
  return "exponentielle";
}
const procheNum = (a, b) => Math.abs(a - b) <= 1e-8 * (1 + Math.abs(b));
const POINTS_TEST = [-1.73, -0.91, -0.37, 0.43, 1.21, 1.87, 2.69, 3.31];
/* Les deux arbres ont-ils les mêmes valeurs aux points de test ? (null si aucun point n'est utilisable) */
function memesValeurs(a, b, x, points) {
  let k = 0;
  for (const t of points || POINTS_TEST) {
    const vb = evalNum(b, x, t); if (!isFinite(vb)) continue;
    const va = evalNum(a, x, t); if (!isFinite(va) || !procheNum(va, vb)) return false;
    k++;
  }
  return k >= 3 ? true : null;
}
/* Égales à une constante près (primitives) : la différence prend la même valeur en tous les points. */
function aUneConstantePres(a, b, x, points) {
  let k = 0, c = null;
  for (const t of points || POINTS_TEST) {
    const vb = evalNum(b, x, t); if (!isFinite(vb)) continue;
    const va = evalNum(a, x, t); if (!isFinite(va)) return false;
    if (c === null) c = va - vb; else if (!procheNum(va - vb, c)) return false;
    k++;
  }
  return k >= 3 ? true : null;
}
/* Une seule puissance d'une base numérique donnée : 2^{3x}. */
function formeUnePuissance(n, base) {
  const s = sansPar(n), b = s.k === "^" ? sansPar(s.a) : null;
  return b && b.k === "n" && !b.dec && b.v.n === base && b.v.d === 1 ? "" : "puissance";
}
/* Une seule exponentielle : e^{…} ou exp(…), éventuellement précédée d'un signe moins. */
function formeExpSeule(n) {
  let s = sansPar(n); if (s.k === "-") s = sansPar(s.a);
  return (s.k === "^" && s.a.k === "v" && s.a.n === "e") || (s.k === "fn" && s.f === "exp") ? "" : "exp-seule";
}

/* ---------- Formes ---------- */
const sansPar = n => { while (n.k === "()") n = n.a; return n; };
const aLettre = n => n.k === "v" || (n.a && aLettre(n.a)) || (n.b && aLettre(n.b)) || (n.t || n.f || []).some(aLettre);
const estNombre = n => n.k === "n" || (n.k === "/" && n.a.k === "n" && n.b.k === "n");
const estPuissLettre = n => n.k === "^" && n.a.k === "v" && (n.b.k === "n" || (n.b.k === "-" && n.b.a.k === "n"));
function estMonome(n) {
  if (n.k === "-") n = n.a;
  if (n.k === "n" || n.k === "v" || estPuissLettre(n)) return true;
  if (estNombre(n)) return true;
  if (n.k === "/" && n.b.k === "n" && aLettre(n.a)) { const a = n.a; return a.k === "v" || estPuissLettre(a) || (a.k === "*" && a.f.length === 2 && a.f[0].k === "n" && (a.f[1].k === "v" || estPuissLettre(a.f[1]))); }
  if (n.k === "*" && n.f.length === 2) { const [a, b] = n.f; return estNombre(a) && (b.k === "v" || estPuissLettre(b)); }
  return false;
}
/* Produit de puissances de nombres premiers : 2^3 × 3 × 5^2. */
const estPremier = n => n > 1 && Array.from({ length: Math.floor(Math.sqrt(n)) - 1 }, (_, k) => k + 2).every(d => n % d);
function formePremiers(n) {
  const s = sansPar(n), fs = s.k === "*" ? s.f : [s];
  const ok = f => { f = sansPar(f); if (f.k === "^") return f.a.k === "n" && estPremier(qVal(f.a.v)) && f.b.k === "n"; return f.k === "n" && !f.dec && estPremier(qVal(f.v)); };
  return fs.every(ok) ? "" : "premiers";
}
/* Nombre d'apparitions de la lettre : la forme canonique a(x−α)²+β ne l'écrit qu'une fois. */
const nbLettres = (n, x) => (n.k === "v" && n.n === x ? 1 : 0) + (n.a ? nbLettres(n.a, x) : 0) + (n.b ? nbLettres(n.b, x) : 0) + (n.t || n.f || []).reduce((s, e) => s + nbLettres(e, x), 0);
/* Développée et réduite : une somme de monômes, au plus un par puissance de la lettre. */
function formeDeveloppee(n, x) {
  const s = sansPar(n), termes = s.k === "+" ? s.t : [s];
  const degs = [];
  for (const t of termes) {
    const u = t.k === "-" ? t.a : t;
    if (!estMonome(u)) return cherche(u, "()") ? "parentheses" : "reduire";
    const d = pDegs(evaluer(u, x)); if (d.length !== 1) return d.length ? "reduire" : "zero";
    if (degs.includes(d[0])) return "reduire";
    degs.push(d[0]);
  }
  return "";
}
const cherche = (n, k) => n.k === k || (n.a && cherche(n.a, k)) || (n.b && cherche(n.b, k)) || (n.t || n.f || []).some(e => cherche(e, k));
/* Factorisée (au sens du lycée) : un produit dont les facteurs non constants sont du premier degré. */
function formeFactorisee(n, x) {
  let s = sansPar(n); if (s.k === "-") s = sansPar(s.a);
  if (s.k === "/" && !aLettre(s.b)) s = sansPar(s.a);
  const facteurs = s.k === "*" ? s.f : s.k === "^" ? [s] : null;
  if (!facteurs) return { raison: "pas-produit" };
  let nonConst = 0, total = 0, remarque = "";
  for (let f of facteurs) {
    f = sansPar(f); let mult = 1;
    if (f.k === "^" && aLettre(f.a)) { const e = evaluer(f.b, null); mult = qEnt(pVal0(e)) ? pVal0(e).n : 1; f = sansPar(f.a); }
    const v = evaluer(f, x); total += mult;
    if (pEstConst(v)) continue;
    nonConst += mult;
    if (pDeg(v) > 1 && !(f.k === "v")) return { raison: "incomplet-degre", facteur: f };
    const cs = Object.values(v);
    if (cs.every(qEnt) && cs.length > 1) { const g = cs.reduce((a, c) => pgcd(a, c.n), 0); if (g > 1) return { raison: "incomplet-commun", k: g }; }
    if (f.k === "+" && formeDeveloppee(f, x)) remarque = "Ta factorisation est juste ; pense quand même à réduire l'intérieur des parenthèses.";
  }
  if (!nonConst || total < 2) return { raison: "pas-produit" };
  return { raison: "", remarque };
}
/* Nombre : « fini » (un seul nombre ou une fraction), fraction irréductible, écriture décimale. */
function formeNombre(n, forme) {
  let s = sansPar(n); if (s.k === "-") s = sansPar(s.a);
  if (s.k === "%") s = sansPar(s.a);
  const entier = m => m.k === "n" && !m.dec;
  const signe = m => { m = sansPar(m); return m.k === "-" ? sansPar(m.a) : m; };
  if (forme === "decimal") return s.k === "n" ? "" : "decimal";
  if (s.k === "n") return forme === "irreductible" && s.dec && !qEnt(s.v) ? "fraction" : "";
  if (s.k === "/" && entier(signe(s.a)) && entier(signe(s.b))) {
    if (forme !== "irreductible") return "";
    const a = signe(s.a).v.n, b = signe(s.b).v.n;
    if (b === 1) return "entier";
    return pgcd(a, b) > 1 ? "simplifier" : "";
  }
  return "calcul";
}
function formePuissance(n, base, x) {
  const s = sansPar(n);
  if (s.k !== "^") return "puissance";
  const b = sansPar(s.a);
  const bonneBase = base === "lettre" ? b.k === "v" && b.n === x : (b.k === "n" && !b.dec && b.v.n === base) || (base < 0 && b.k === "-" && b.a.k === "n" && b.a.v.n === -base);
  if (!bonneBase) return "puissance";
  const e = sansPar(s.b), ent = e.k === "n" ? !e.dec : e.k === "-" && sansPar(e.a).k === "n";
  return ent ? "" : "puissance";
}

/* Exposant entier d'une écriture « base^n » (null si ce n'est pas une puissance de cette base). */
function exposant(arbre, base, x) {
  if (formePuissance(arbre, base, x)) return null;
  const e = sansPar(sansPar(arbre).b);
  return e.k === "n" ? e.v.n : -sansPar(e.a).v.n;
}

/* ---------- Ensembles de solutions et intervalles ---------- */
function lireSolutions(s, x = "x") {
  let t = normaliser(String(s).replace(/\\(text|mathrm)\{\s*(ou|et)\s*\}/g, ";")).replace(/\s+/g, " ").trim();
  t = t.replace(/^S\s*=\s*/, "").replace(/^\{(.*)\}$/, "$1").trim();
  if (/^∅$|^\{\s*\}$|^$/.test(t)) return [];
  const morceaux = t.split(/;|\bou\b|\bet\b/).map(m => m.trim()).filter(Boolean);
  const vals = morceaux.map(m => {
    m = m.replace(new RegExp("^" + x + "\\s*="), "").trim();
    if (!m) throw new ErreurLecture("Une valeur manque dans ta liste.");
    if (m.includes("∅")) throw new ErreurLecture("L'ensemble vide s'écrit seul.");
    const arbre = lire(m);
    try { const v = evaluer(arbre, null); if (pEstConst(v)) return pVal0(v); } catch (e) { if (!(e instanceof ErreurLecture)) throw e; }
    const f = evalNum(arbre, null, 0); if (!isFinite(f)) throw new ErreurLecture("Une des valeurs ne se calcule pas.");
    return { num: f, tex: m };                // valeur exacte non rationnelle (ln 3, √2, π/3…)
  });
  return vals.filter((v, i) => vals.findIndex(w => eqSol(v, w)) === i);
}
const valSol = v => v.num !== undefined ? v.num : qVal(v);
const eqSol = (a, b) => a.num === undefined && b.num === undefined ? qEq(a, b) : procheNum(valSol(a), valSol(b));
const memesEnsembles = (a, b) => a.length === b.length && a.every(v => b.some(w => eqSol(v, w)));
const texEnsemble = vals => vals.length ? `\\left\\{${[...vals].sort((a, b) => valSol(a) - valSol(b)).map(v => v.num !== undefined ? v.tex : texQ(v)).join(" ; ")}\\right\\}` : "\\varnothing";
/* Intervalle : { a, b } valant un rationnel ou ±Infinity, { ao, bo } = crochet ouvert. */
function lireBorne(s) {
  const t = sansPar(lire(s));
  if (t.k === "∞") return Infinity;
  if (t.k === "-" && sansPar(t.a).k === "∞") return -Infinity;
  return pVal0(evaluer(t, null));
}
const valB = b => typeof b === "number" ? b : qVal(b);
const egalB = (a, b) => typeof a === "number" || typeof b === "number" ? a === b : qEq(a, b);
const texBorne = b => b === Infinity ? "+\\infty" : b === -Infinity ? "-\\infty" : texQ(b);
const texIntervalle = I => `${I.ao ? "\\left]" : "\\left["}${texBorne(I.a)}\\,;\\,${texBorne(I.b)}${I.bo ? "\\right[" : "\\right]"}`;

/* ---------- Vérification d'une réponse ----------
   attendu = { type, valeur, forme, lettre, base, erreurs: [{ valeur, msg }] }
   type : "expr" (expression en x), "nombre", "solutions" (liste de valeurs), "intervalle", "qcm".
   Renvoie { etat: "juste" | "forme" | "faux" | "illisible", msg, remarque }. */
const MSG_FORME = {
  parentheses: "Le calcul est juste, mais il reste des parenthèses : développe complètement.",
  reduire: "Le calcul est juste, mais il faut encore réduire : regroupe les termes de même degré.",
  zero: "Le calcul est juste, mais réduis ton écriture.",
  "pas-produit": "C'est bien égal, mais ce n'est pas un produit : factoriser, c'est écrire sous la forme d'un produit de facteurs.",
  "incomplet-degre": "C'est bien égal, mais un des facteurs peut encore se factoriser.",
  "incomplet-commun": "C'est juste, mais un des facteurs contient encore un facteur commun : tu peux le sortir.",
  simplifier: "C'est la bonne valeur, mais la fraction n'est pas irréductible : simplifie-la.",
  entier: "C'est la bonne valeur : écris simplement le nombre entier.",
  fraction: "C'est la bonne valeur, mais on attend une fraction (irréductible), pas un nombre décimal.",
  decimal: "C'est la bonne valeur : donne maintenant son écriture décimale.",
  calcul: "C'est la bonne valeur, mais le calcul n'est pas terminé : donne un seul nombre.",
  puissance: "C'est la bonne valeur, mais on attend l'écriture sous la forme d'une seule puissance.",
  canonique: "C'est bien égal, mais ce n'est pas la forme canonique : on attend a(x − α)² + β, où x n'apparaît qu'une fois.",
  premiers: "C'est bien égal, mais on attend un produit de nombres premiers (avec des puissances), comme 2^3 × 3 × 5.",
  "un-ln": "C'est bien égal, mais on attend un seul logarithme, de la forme ln(a) : utilise les propriétés de ln.",
  algebrique: "C'est bien le bon nombre, mais on attend la forme algébrique a + ib : développe et regroupe.",
  exponentielle: "C'est bien le bon nombre, mais on attend la forme exponentielle r e^{iθ}.",
  "exp-seule": "C'est bien égal, mais on attend une seule exponentielle : utilise les règles de calcul pour regrouper.",
  approchee: "C'est une valeur approchée : on attend la valeur exacte (avec une fraction, une racine carrée ou π)."
};
function verifier(att, saisie) {
  try {
    if (att.type === "qcm") { const e = (att.erreurs || []).find(e => e.valeur === saisie); return saisie === att.valeur ? { etat: "juste" } : { etat: "faux", msg: e ? e.msg : "Ce n'est pas la bonne réponse." }; }
    if (att.type === "solutions") {
      const v = lireSolutions(saisie, att.lettre || "x"), bon = att._v || (att._v = lireSolutions(att.valeur, att.lettre || "x"));
      if (memesEnsembles(v, bon)) return { etat: "juste" };
      for (const e of att.erreurs || []) if (memesEnsembles(v, lireSolutions(e.valeur, att.lettre || "x"))) return { etat: e.etat || "faux", msg: e.msg };
      if (v.length < bon.length && v.every(a => bon.some(b => eqSol(a, b)))) return { etat: "faux", msg: `Il manque ${bon.length - v.length > 1 ? "des solutions" : "une solution"} : chaque facteur nul donne une solution.` };
      if (v.length > bon.length && bon.every(a => v.some(b => eqSol(a, b)))) return { etat: "faux", msg: "Tu as trop de valeurs : vérifie chacune en la remplaçant dans l'équation." };
      return { etat: "faux", msg: "Ce ne sont pas les bonnes solutions." };
    }
    if (att.type === "point") {            // point placé sur un repère (saisie graphique) : « x;y »
      const nb = c => { const t = (Array.isArray(c) ? c : String(c).split(";")).map(Number); if (t.length !== 2 || t.some(isNaN)) throw new ErreurLecture("Place le point sur le repère."); return t; };
      const [x, y] = nb(saisie), [X, Y] = nb(att.valeur), eq = (u, v) => Math.abs(u - v) < 1e-6;
      if (eq(x, X) && eq(y, Y)) return { etat: "juste" };
      for (const e of att.erreurs || []) { const [u, v] = nb(e.valeur); if (eq(x, u) && eq(y, v)) return { etat: e.etat || "faux", msg: e.msg }; }
      if (eq(x, Y) && eq(y, X)) return { etat: "faux", msg: "Tu as inversé les coordonnées : l'abscisse se lit sur l'axe horizontal, l'ordonnée sur l'axe vertical." };
      if (eq(x, X)) return { etat: "faux", msg: "La bonne abscisse, mais pas la bonne ordonnée." };
      if (eq(y, Y)) return { etat: "faux", msg: "La bonne ordonnée, mais pas la bonne abscisse." };
      return { etat: "faux", msg: att.msgFaux || "Ce n'est pas le bon point." };
    }
    if (att.type === "droite") {           // droite tracée par deux points : « x1;y1;x2;y2 »
      const nb = c => { const t = (Array.isArray(c) ? c : String(c).split(";")).map(Number); if (t.length !== 4 || t.some(isNaN)) throw new ErreurLecture("Place deux points pour tracer la droite."); if (t[0] === t[2] && t[1] === t[3]) throw new ErreurLecture("Tes deux points sont confondus : place deux points distincts."); return t; };
      const surD = (x, y, d) => Math.abs((d[2] - d[0]) * (y - d[1]) - (d[3] - d[1]) * (x - d[0])) < 1e-6;
      const meme = (u, d) => surD(u[0], u[1], d) && surD(u[2], u[3], d);
      const v = nb(saisie), d = nb(att.valeur);
      if (meme(v, d)) return { etat: "juste" };
      for (const e of att.erreurs || []) if (meme(v, nb(e.valeur))) return { etat: e.etat || "faux", msg: e.msg };
      const pente = t => t[2] === t[0] ? Infinity : (t[3] - t[1]) / (t[2] - t[0]);
      if (Math.abs(pente(v) - pente(d)) < 1e-9 || (pente(v) === Infinity && pente(d) === Infinity)) return { etat: "faux", msg: "Ta droite a la bonne direction (elle est parallèle à la bonne), mais elle ne passe pas au bon endroit." };
      if (surD(v[0], v[1], d) || surD(v[2], v[3], d)) return { etat: "faux", msg: "Un de tes deux points est bien sur la droite, pas l'autre : vérifie la direction." };
      return { etat: "faux", msg: att.msgFaux || "Ce n'est pas la bonne droite." };
    }
    if (att.type === "couple") {           // coordonnées (x ; y) : chaque nombre est comparé à sa place
      const lireC = c => { const t = typeof c === "string" ? c.split(";") : [c.x, c.y]; if (t.length !== 2 || !String(t[0]).trim() || !String(t[1]).trim()) throw new ErreurLecture("Il faut écrire les deux coordonnées."); return t.map(u => pVal0(evaluer(lire(u), null))); };
      const [a, b] = lireC(saisie), [A, B] = att._c || (att._c = lireC(att.valeur));
      if (qEq(a, A) && qEq(b, B)) return { etat: "juste" };
      for (const e of att.erreurs || []) { try { const [u, v] = lireC(e.valeur); if (qEq(a, u) && qEq(b, v)) return { etat: e.etat || "faux", msg: e.msg }; } catch (z) { /* ignorée */ } }
      if (qEq(a, B) && qEq(b, A)) return { etat: "faux", msg: "Tu as inversé les deux coordonnées : l'abscisse d'abord, l'ordonnée ensuite." };
      if (qEq(a, A)) return { etat: "faux", msg: "La première coordonnée est juste, pas la seconde." };
      if (qEq(b, B)) return { etat: "faux", msg: "La seconde coordonnée est juste, pas la première." };
      return { etat: "faux", msg: att.msgFaux || "Ce ne sont pas les bonnes coordonnées." };
    }
    if (att.type === "fonction") {          // expression avec exp, cos, sin ou √ : comparaison en plusieurs points
      const x = att.lettre || "x", a = lire(saisie), b = att._a || (att._a = lire(att.valeur));
      const ok = att.constante ? aUneConstantePres(a, b, x, att.points) : memesValeurs(a, b, x, att.points);
      if (ok === null) throw new ErreurLecture("Je n'arrive pas à calculer ta réponse.");
      if (ok) {
        const raison = att.forme === "exp-seule" ? formeExpSeule(a) : att.forme === "une-puissance" ? formeUnePuissance(a, att.base) : "";
        return raison ? { etat: "forme", msg: (att.msgForme && att.msgForme[raison]) || MSG_FORME[raison] } : { etat: "juste" };
      }
      for (const e of att.erreurs || []) { try { if (memesValeurs(a, lire(e.valeur), x, att.points)) return { etat: e.etat || "faux", msg: e.msg }; } catch (z) { /* ignorée */ } }
      if (memesValeurs(a, { k: "-", a: b }, x, att.points)) return { etat: "faux", msg: "Presque : tous les signes sont inversés. Vérifie la règle des signes." };
      return { etat: "faux", msg: att.msgFaux || "Ce n'est pas la bonne expression." };
    }
    if (att.type === "complexe") {           // un ou plusieurs complexes (liste séparée par ;)
      const liste = c => String(c).replace(/^\s*S\s*=\s*/, "").replace(/^\\left\\\{|\\right\\\}$/g, "").split(";").map(u => u.trim()).filter(Boolean);
      const vals = c => liste(c).map(u => evalC(lire(u))), a = vals(saisie), b = att._z || (att._z = vals(att.valeur));
      if (!a.length) throw new ErreurLecture("Ta réponse est vide.");
      const memes = (u, w) => u.length === w.length && u.every(z => w.some(y => procheC(z, y))) && w.every(y => u.some(z => procheC(z, y)));
      if (memes(a, b)) {
        if (att.forme && a.length === 1) { const t = lire(liste(saisie)[0]), raison = att.forme === "algebrique" ? formeAlgebrique(t) : formeExponentielle(t); if (raison) return { etat: "forme", msg: MSG_FORME[raison] }; }
        return { etat: "juste" };
      }
      for (const e of att.erreurs || []) { try { if (memes(a, vals(e.valeur))) return { etat: e.etat || "faux", msg: e.msg }; } catch (z) { /* ignorée */ } }
      if (a.length === 1 && b.length === 1 && procheC(a[0], [b[0][0], -b[0][1]]) && Math.abs(b[0][1]) > 1e-9) return { etat: "faux", msg: "Presque : c'est le conjugué. Vérifie le signe de la partie imaginaire." };
      if (b.length > 1 && a.length < b.length && a.every(z => b.some(y => procheC(z, y)))) return { etat: "faux", msg: "Il manque une solution : pense au conjugué." };
      return { etat: "faux", msg: att.msgFaux || "Ce n'est pas le bon nombre." };
    }
    if (att.type === "limite") {             // +∞, −∞ ou un nombre réel
      const lim = c => { const t = sansPar(lire(c)); if (t.k === "∞") return Infinity; if (t.k === "-" && sansPar(t.a).k === "∞") return -Infinity; if (cherche(t, "∞")) throw new ErreurLecture("Écris +∞, −∞ ou un nombre."); return evalNum(t, null, 0); };
      const a = lim(saisie), b = att._l !== undefined ? att._l : (att._l = lim(att.valeur));
      const egal = (u, w) => isFinite(w) ? isFinite(u) && procheNum(u, w) : u === w;
      if (egal(a, b)) return { etat: "juste" };
      for (const e of att.erreurs || []) { try { if (egal(a, lim(e.valeur))) return { etat: e.etat || "faux", msg: e.msg }; } catch (z) { /* ignorée */ } }
      if (!isFinite(b) && a === -b) return { etat: "faux", msg: "Presque : c'est l'infini de l'autre signe." };
      return { etat: "faux", msg: att.msgFaux || (isFinite(b) && !isFinite(a) ? "La limite est finie ici." : !isFinite(b) && isFinite(a) ? "La limite n'est pas finie ici." : "Ce n'est pas la bonne limite.") };
    }
    if (att.type === "bezout") {             // un couple (u ; v) d'entiers tel que a·u + b·v = d (il y en a une infinité)
      const t = Array.isArray(saisie) ? saisie : typeof saisie === "string" ? saisie.split(";") : [saisie.x, saisie.y];
      if (t.length !== 2 || t.some(u => !String(u).trim())) throw new ErreurLecture("Il faut écrire les deux nombres u et v.");
      const [u, v] = t.map(w => evalNum(lire(String(w)), null, 0));
      if (![u, v].every(Number.isInteger)) return { etat: "faux", msg: "u et v doivent être des entiers relatifs." };
      const val = att.a * u + att.b * v;
      if (val === att.d) return { etat: "juste" };
      if (val === -att.d) return { etat: "faux", msg: `On obtient ${val} : change le signe de u et de v.` };
      return { etat: "faux", msg: `Avec ces valeurs, ${att.a} × u + ${att.b} × v vaut ${val}, pas ${att.d}.` };
    }
    if (att.type === "nuplet") {             // coordonnées dans l'espace (x ; y ; z), matrice (case par case)
      const lireN = c => { const t = Array.isArray(c) ? c : String(c).split(";"); if (t.some(u => !String(u).trim())) throw new ErreurLecture("Une case est restée vide."); return t.map(u => evalNum(lire(String(u)), null, 0)); };
      const a = lireN(saisie), b = att._n || (att._n = lireN(att.valeur));
      if (a.length !== b.length) throw new ErreurLecture(`Il faut ${b.length} nombres.`);
      const ok = (u, w) => u.every((z, k) => procheNum(z, w[k]));
      if (ok(a, b)) return { etat: "juste" };
      for (const e of att.erreurs || []) { try { if (ok(a, lireN(e.valeur))) return { etat: e.etat || "faux", msg: e.msg }; } catch (z) { /* ignorée */ } }
      const justes = a.filter((z, k) => procheNum(z, b[k])).length;
      return { etat: "faux", msg: att.msgFaux || (justes ? `${justes} ${justes > 1 ? "nombres sont justes" : "nombre est juste"} sur ${b.length} : vérifie les autres.` : "Ce ne sont pas les bons nombres.") };
    }
    if (att.type === "reel") {              // nombre réel exact : racines carrées, π, cosinus…
      const a = lire(saisie), va = evalNum(a, null, 0), vb = att._r !== undefined ? att._r : (att._r = evalNum(lire(att.valeur), null, 0));
      if (!isFinite(va)) throw new ErreurLecture("Ta réponse ne se calcule pas.");
      if (procheNum(va, vb)) {
        if (att.forme === "un-ln") { const t = sansPar(a); if (!(t.k === "fn" && t.f === "ln")) return { etat: "forme", msg: MSG_FORME["un-ln"] }; }
        return { etat: "juste" };
      }
      for (const e of att.erreurs || []) { try { if (procheNum(va, evalNum(lire(e.valeur), null, 0))) return { etat: e.etat || "faux", msg: e.msg }; } catch (z) { /* ignorée */ } }
      if (vb !== 0 && Math.abs(va - vb) <= 0.006 * Math.max(1, Math.abs(vb)) && cherche(a, "n") && JSON.stringify(a).includes('"dec":true')) return { etat: "faux", msg: MSG_FORME.approchee };
      if (vb !== 0 && procheNum(va, -vb)) return { etat: "faux", msg: "Presque : c'est le signe qui ne va pas." };
      return { etat: "faux", msg: att.msgFaux || "Ce n'est pas la bonne valeur." };
    }
    if (att.type === "intervalle") {
      const I = { a: lireBorne(saisie.a), b: lireBorne(saisie.b), ao: saisie.ao, bo: saisie.bo }, J = att.valeur;
      if (valB(I.a) >= valB(I.b)) return { etat: "faux", msg: "Dans un intervalle, la plus petite borne s'écrit à gauche." };
      if ((I.a === -Infinity && !I.ao) || (I.b === Infinity && !I.bo)) return { etat: "faux", msg: "Du côté de l'infini, le crochet est toujours ouvert." };
      const memes = (X, Y) => egalB(X.a, Y.a) && egalB(X.b, Y.b);
      if (memes(I, J) && I.ao === J.ao && I.bo === J.bo) return { etat: "juste" };
      for (const e of att.erreurs || []) if (memes(I, e.valeur) && I.ao === e.valeur.ao && I.bo === e.valeur.bo) return e.etat === "juste" ? { etat: "juste" } : { etat: e.etat || "faux", msg: e.msg };
      if (memes(I, J)) return { etat: "faux", msg: "Les bornes sont justes, mais regarde les crochets : avec < ou >, la borne n'est pas comprise (crochet ouvert) ; avec ≤ ou ≥, elle l'est (crochet fermé)." };
      return { etat: "faux", msg: "Ce n'est pas le bon intervalle." };
    }
    const x = att.type === "expr" ? (att.lettre || "x") : null;
    const arbre = lire(saisie);
    if (att.forme === "puissance") {       // comparaison directe des exposants : pas de très grands nombres
      const e = exposant(arbre, att.base, x);
      if (e !== null) {
        if (e === exposant(lire(att.valeur), att.base, x)) return { etat: "juste" };
        for (const er of att.erreurs || []) { try { if (e === exposant(lire(er.valeur), att.base, x)) return { etat: er.etat || "faux", msg: er.msg }; } catch (z) { /* ignorée */ } }
        return { etat: "faux", msg: "Ce n'est pas le bon exposant : reprends la règle de calcul." };
      }
    }
    let v = evaluer(arbre, x);
    if (att.pourcent && sansPar(arbre).k === "%") v = pMul(v, pConst(Q(100)));   // « 25 % » quand on attend un nombre de pourcents
    const bon = att._p || (att._p = evaluer(lire(att.valeur), x));
    if (pEq(v, bon)) {
      let raison = "", remarque = "";
      if (att.forme === "developpee") raison = formeDeveloppee(arbre, x);
      else if (att.forme === "factorisee") { const f = formeFactorisee(arbre, x); raison = f.raison; remarque = f.remarque; }
      else if (att.forme === "puissance") raison = formePuissance(arbre, att.base, x);
      else if (att.forme === "canonique") raison = nbLettres(arbre, x) === 1 ? "" : "canonique";
      else if (att.forme === "premiers") raison = formePremiers(arbre);
      else if (att.type === "nombre") raison = formeNombre(arbre, att.forme || "fini");
      if (raison) return { etat: "forme", msg: (att.msgForme && att.msgForme[raison]) || MSG_FORME[raison] };
      return { etat: "juste", remarque };
    }
    for (const e of att.erreurs || []) {
      try { if (pEq(v, e._p || (e._p = evaluer(lire(e.valeur), x)))) return { etat: e.etat || "faux", msg: e.msg }; } catch (err) { /* erreur prévue illisible : ignorée */ }
    }
    if (x && pEq(v, pNeg(bon))) return { etat: "faux", msg: "Presque : tous les signes sont inversés. Vérifie la règle des signes." };
    if (!x && qEq(pVal0(v), qNeg(pVal0(bon))) && pVal0(bon).n !== 0) return { etat: "faux", msg: "Presque : c'est le signe qui ne va pas." };
    return { etat: "faux", msg: att.msgFaux || "Ce n'est pas le bon résultat." };
  } catch (e) {
    if (e instanceof ErreurLecture) return { etat: "illisible", msg: e.message };
    throw e;
  }
}

/* ---------- Hasard reproductible ---------- */
function Alea(graine = Date.now()) {
  let s = graine >>> 0;
  const suiv = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const r = {
    reel: suiv,
    ent: (a, b) => a + Math.floor(suiv() * (b - a + 1)),
    nz: (a, b) => { let v; do v = r.ent(a, b); while (v === 0); return v; },
    hors: (a, b, exclus) => { let v, k = 0; do v = r.ent(a, b); while (exclus.includes(v) && ++k < 200); return v; },
    choix: t => t[Math.floor(suiv() * t.length)],
    signe: () => (suiv() < .5 ? -1 : 1),
    oui: (p = .5) => suiv() < p,
    melange: t => { const c = [...t]; for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(suiv() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; }
  };
  return r;
}
/* Matrice écrite ligne par ligne « a;b;c;d » en LaTeX. */
const texMatrice = (v, c) => { const t = String(v).split(";"), l = []; for (let k = 0; k < t.length; k += c) l.push(t.slice(k, k + c).join(" & ")); return "\\begin{pmatrix}" + l.join("\\\\") + "\\end{pmatrix}"; };
