"use strict";
/* Contenu de Tremplin : les capacités, regroupées par domaine.
   Chaque capacité correspond à une capacité attendue du programme et contient :
   - fiche   : l'essentiel, la méthode, le piège à éviter ;
   - exemple : un exercice résolu, dévoilé étape par étape ;
   - guide(r)  : un exercice guidé, découpé en petites questions ;
   - exos[](r) : des générateurs d'exercices (r = tirage au hasard, voir Alea dans moteur.js) ;
   - flash(r)  : une question courte, pour les automatismes.
   Un exercice = { enonce, attendu, indices: [...], correction }. Le texte accepte $…$ pour les formules.
   attendu : voir verifier() dans moteur.js. « num » est le numéro stable de la capacité dans les codes
   envoyés au professeur : ne jamais le changer, en ajouter un nouveau à la suite. */

const T = String.raw;
const mono = (c, k, x = "x") => texPoly({ [k]: c }, x);
const E = (valeur, forme, erreurs = [], extra = {}) => ({ type: "expr", valeur, forme, erreurs, ...extra });
const N = (valeur, forme = "fini", erreurs = [], extra = {}) => ({ type: "nombre", valeur, forme, erreurs, ...extra });
const er = (valeur, msg, etat) => ({ valeur, msg, etat });
const fr = (n, d) => texQ(Q(n, d));
const brut = (n, d) => (n * d < 0 ? "-" : "") + `\\frac{${Math.abs(n)}}{${Math.abs(d)}}`;   // fraction écrite sans simplifier
const suite = (n, d) => { const q = Q(n, d); return q.n === n && q.d === d ? "" : "=" + texQ(q); }; // « = forme simplifiée » si utile
const facteurTex = (a, b) => `\\left(${affine(a, b)}\\right)`;   // (ax+b)
const deg1 = (a, b) => texPoly({ 1: a, 0: b });
/* Une fraction irréductible non entière, de dénominateur entre 2 et dmax. */
function fraction(r, dmax = 9, signe = false) {
  for (;;) { const d = r.ent(2, dmax), n = r.ent(1, 2 * d - 1); if (pgcd(n, d) === 1) return Q(signe ? r.signe() * n : n, d); }
}
const opTex = { "<": "<", "<=": T`\leqslant `, ">": ">", ">=": T`\geqslant ` };
const inverseOp = { "<": ">", "<=": ">=", ">": "<", ">=": "<=" };
/* Intervalle solution de « x op s ». */
const intervalleDe = (op, s) => op === "<" ? { a: -Infinity, b: s, ao: true, bo: true } : op === "<=" ? { a: -Infinity, b: s, ao: true, bo: false }
  : op === ">" ? { a: s, b: Infinity, ao: true, bo: true } : { a: s, b: Infinity, ao: false, bo: true };

const DOMAINES = [
  {
    id: "calcul", niveau: "Seconde", titre: "Calcul numérique et algébrique",
    resume: "Fractions, puissances, pourcentages, développer, factoriser, équations et inéquations : les automatismes de calcul du programme de seconde, indispensables pour l'épreuve anticipée de première.",
    capacites: ["fractions", "puissances", "evolutions", "developper", "identites", "factoriser", "factoriser-ir", "equations", "produit-nul", "inequations"]
  }
];

const CAPACITES = [
/* ===================================================================== 0. Fractions */
{
  id: "fractions", num: 0, titre: "Calculer avec des fractions", court: "Fractions",
  bo: "Effectuer des calculs avec des fractions : somme, différence, produit, quotient ; simplifier.",
  prerequis: [],
  fiche: {
    essentiel: [
      T`Additionner ou soustraire : il faut <strong>le même dénominateur</strong>. $\frac{a}{d}+\frac{b}{d}=\frac{a+b}{d}$`,
      T`Multiplier : numérateurs entre eux, dénominateurs entre eux. $\frac{a}{b}\times\frac{c}{d}=\frac{a\times c}{b\times d}$`,
      T`Diviser par une fraction, c'est multiplier par son inverse. $\frac{a}{b}\div\frac{c}{d}=\frac{a}{b}\times\frac{d}{c}$`,
      T`Simplifier : diviser le numérateur et le dénominateur par un même nombre. $\frac{12}{18}=\frac{2\times6}{3\times6}=\frac{2}{3}$`
    ],
    methode: [
      "Cherche un dénominateur commun : un nombre qui est à la fois dans la table du premier dénominateur et dans celle du second.",
      "Transforme chaque fraction : ce par quoi tu multiplies le dénominateur, tu le multiplies aussi au numérateur.",
      "Additionne (ou soustrais) les numérateurs ; le dénominateur ne change pas.",
      "Simplifie le résultat jusqu'à obtenir une fraction irréductible."
    ],
    piege: T`$\frac{1}{2}+\frac{1}{3}$ ne vaut pas $\frac{2}{5}$ : on n'additionne <strong>jamais</strong> les dénominateurs. $\frac{1}{2}+\frac{1}{3}=\frac{3}{6}+\frac{2}{6}=\frac{5}{6}$.`
  },
  exemple: {
    enonce: T`Calculer $A=\frac{3}{4}+\frac{5}{6}$.`,
    etapes: [
      T`On cherche un dénominateur commun à 4 et 6 : $12$ est dans la table de 4 et dans celle de 6.`,
      T`$\frac{3}{4}=\frac{3\times3}{4\times3}=\frac{9}{12}$ et $\frac{5}{6}=\frac{5\times2}{6\times2}=\frac{10}{12}$.`,
      T`$A=\frac{9}{12}+\frac{10}{12}=\frac{19}{12}$.`,
      T`19 et 12 n'ont pas de diviseur commun (autre que 1) : $\frac{19}{12}$ est irréductible.`
    ]
  },
  guide(r) {
    const [b, d] = r.choix([[4, 6], [6, 8], [6, 9], [4, 10], [10, 15], [6, 10], [8, 12], [9, 12], [6, 15]]);
    const L = ppcm(b, d), a = r.hors(1, b - 1, []), c = r.ent(1, d - 1);
    const A = Q(a, b), C = Q(c, d);
    if (A.d !== b || C.d !== d) return this.guide(r);
    const res = qAdd(A, C);
    return {
      enonce: T`On veut calculer $A=\frac{${a}}{${b}}+\frac{${c}}{${d}}$.`,
      etapes: [
        { consigne: T`Quel est le plus petit dénominateur commun à ${b} et ${d} ?`, attendu: N(String(L), "fini", [er(String(b * d), T`${b * d} convient aussi, mais il existe un dénominateur commun plus petit : cherche dans la table de ${d}.`, "forme"), er(String(b + d), "On ne cherche pas une somme : il faut un nombre qui soit dans la table de " + b + " et dans celle de " + d + ".")]), indice: T`Récite la table de ${d} : ${d}, ${2 * d}, ${3 * d}… Lequel est aussi dans la table de ${b} ?` },
        { consigne: T`On écrit $\frac{${a}}{${b}}$ avec le dénominateur ${L} : $\frac{${a}}{${b}}=\frac{?}{${L}}$. Quel est le numérateur ?`, attendu: N(String(a * L / b), "fini", [er(String(a), T`Le dénominateur a été multiplié par ${L / b} : il faut aussi multiplier le numérateur par ${L / b}.`), er(String(a + L - b), "On ne rajoute pas : on multiplie le numérateur et le dénominateur par le même nombre.")]), indice: T`$${b}\times ${L / b}=${L}$ : multiplie aussi ${a} par ${L / b}.` },
        { consigne: T`Même chose pour $\frac{${c}}{${d}}=\frac{?}{${L}}$. Quel est le numérateur ?`, attendu: N(String(c * L / d), "fini", [er(String(c), T`Le dénominateur a été multiplié par ${L / d} : il faut aussi multiplier le numérateur par ${L / d}.`)]), indice: T`$${d}\times ${L / d}=${L}$ : multiplie aussi ${c} par ${L / d}.` },
        { consigne: T`Termine : $A=\frac{${a * L / b}}{${L}}+\frac{${c * L / d}}{${L}}$. Donne $A$ sous forme de fraction irréductible.`, attendu: N(texQ(res), "irreductible", [er(fr(a * L / b + c * L / d, 2 * L), "Le dénominateur reste " + L + " : on additionne seulement les numérateurs.")]), indice: T`Additionne les numérateurs : $${a * L / b}+${c * L / d}=${a * L / b + c * L / d}$, puis simplifie si c'est possible.`, prefixe: "A=" }
      ]
    };
  },
  exos: [
    function somme(r) {
      const [b, d] = r.choix([[2, 3], [3, 4], [2, 5], [4, 6], [3, 5], [6, 8], [4, 10], [6, 9], [5, 6], [3, 8], [2, 7], [10, 15], [8, 12]]);
      const A = fraction(r, b, false), C = fraction(r, d, false);
      if (A.d !== b || C.d !== d) return somme(r);
      const moins = r.oui(.4), res = moins ? qSub(A, C) : qAdd(A, C), L = ppcm(b, d), s = moins ? "-" : "+";
      if (res.n === 0) return somme(r);
      const nA = A.n * L / b, nC = C.n * L / d;
      return {
        enonce: T`Calcule et donne le résultat sous forme de fraction irréductible : $A=\frac{${A.n}}{${b}}${s}\frac{${C.n}}{${d}}$`,
        attendu: N(texQ(res), "irreductible", [
          er(fr(moins ? A.n - C.n : A.n + C.n, b + d), "On n'additionne pas les dénominateurs : on met d'abord les deux fractions au même dénominateur."),
          er(fr(moins ? A.n - C.n : A.n + C.n, b * d), "Quand on multiplie un dénominateur par un nombre, il faut multiplier aussi le numérateur par ce nombre.")
        ], { prefixe: "A=" }),
        indices: [
          T`Il faut d'abord un dénominateur commun à ${b} et ${d}.`,
          T`Le plus petit dénominateur commun est ${L}.`,
          T`$\frac{${A.n}}{${b}}=\frac{${nA}}{${L}}$ et $\frac{${C.n}}{${d}}=\frac{${nC}}{${L}}$.`
        ],
        correction: T`$A=\frac{${nA}}{${L}}${s}\frac{${nC}}{${L}}=\frac{${moins ? nA - nC : nA + nC}}{${L}}${qEq(res, Q(moins ? nA - nC : nA + nC, L)) && res.d === L ? "" : "=" + texQ(res)}$`
      };
    },
    function produit(r) {
      const A = fraction(r, 9, true), C = fraction(r, 9, r.oui(.3));
      const res = qMul(A, C);
      if (qEnt(res) && r.oui(.7)) return produit(r);
      return {
        enonce: T`Calcule et donne le résultat sous forme de fraction irréductible : $B=${texQ(A)}\times ${par(C)}$`,
        attendu: N(texQ(res), "irreductible", [
          er(texQ(Q(A.n * C.d, A.d * C.n)), "Pour multiplier deux fractions, on multiplie les numérateurs entre eux et les dénominateurs entre eux, pas en croix."),
          er(texQ(Q(A.n * C.d + C.n * A.d, A.d * C.d)), "Ce n'est pas une addition : pour un produit, pas besoin de dénominateur commun.")
        ], { prefixe: "B=" }),
        indices: [
          "Pour un produit, pas besoin de dénominateur commun.",
          T`Numérateur : $${A.n}\times ${par(C.n)}$ ; dénominateur : $${A.d}\times ${C.d}$.`,
          "Simplifie ensuite la fraction obtenue (ou simplifie avant de multiplier)."
        ],
        correction: T`$B=\frac{${A.n}\times ${par(C.n)}}{${A.d}\times ${C.d}}=${brut(A.n * C.n, A.d * C.d)}${suite(A.n * C.n, A.d * C.d)}$`
      };
    },
    function quotient(r) {
      const A = fraction(r, 9), C = fraction(r, 9);
      const res = qDiv(A, C);
      if (qEq(A, C)) return quotient(r);
      return {
        enonce: T`Calcule et donne le résultat sous forme de fraction irréductible : $C=\frac{${A.n}}{${A.d}}\div\frac{${C.n}}{${C.d}}$`,
        attendu: N(texQ(res), "irreductible", [
          er(texQ(qMul(A, C)), "Diviser par une fraction, c'est multiplier par son inverse : on retourne la deuxième fraction."),
          er(texQ(qDiv(C, A)), "C'est la deuxième fraction qu'on retourne, pas la première.")
        ], { prefixe: "C=" }),
        indices: [
          "Diviser par une fraction, c'est multiplier par son inverse.",
          T`L'inverse de $\frac{${C.n}}{${C.d}}$ est $${texQ(Q(C.d, C.n))}$.`,
          T`$C=\frac{${A.n}}{${A.d}}\times ${texQ(Q(C.d, C.n))}$ : il reste à multiplier et à simplifier.`
        ],
        correction: T`$C=\frac{${A.n}}{${A.d}}\times ${texQ(Q(C.d, C.n))}=${brut(A.n * C.d, A.d * C.n)}${suite(A.n * C.d, A.d * C.n)}$`
      };
    },
    function entier(r) {
      const n = r.ent(1, 5), A = fraction(r, 9), moins = r.oui(.4), res = moins ? qSub(Q(n), A) : qAdd(Q(n), A), s = moins ? "-" : "+";
      return {
        enonce: T`Calcule et donne le résultat sous forme de fraction irréductible : $D=${n}${s}\frac{${A.n}}{${A.d}}$`,
        attendu: N(texQ(res), "irreductible", [er(fr(moins ? n - A.n : n + A.n, A.d), T`Pour ajouter un entier à une fraction, écris d'abord l'entier comme une fraction : $${n}=\frac{${n * A.d}}{${A.d}}$.`)], { prefixe: "D=" }),
        indices: [T`Écris ${n} sous forme de fraction de dénominateur ${A.d}.`, T`$${n}=\frac{${n * A.d}}{${A.d}}$.`],
        correction: T`$D=\frac{${n * A.d}}{${A.d}}${s}\frac{${A.n}}{${A.d}}=${texQ(res)}$`
      };
    },
    function simplifier(r) {
      const A = fraction(r, 12), k = r.choix([2, 3, 4, 5, 6, 7, 9, 12]);
      return {
        enonce: T`Écris sous forme de fraction irréductible : $\frac{${A.n * k}}{${A.d * k}}$`,
        attendu: N(texQ(A), "irreductible"),
        indices: [`Cherche un nombre qui divise à la fois ${A.n * k} et ${A.d * k}.`, T`On peut diviser en haut et en bas par ${k}.`],
        correction: T`$\frac{${A.n * k}}{${A.d * k}}=\frac{${A.n}\times ${k}}{${A.d}\times ${k}}=${texQ(A)}$`
      };
    }
  ],
  flash(r) {
    const t = r.ent(0, 2);
    if (t === 0) { const [b, d] = r.choix([[2, 4], [3, 6], [2, 3], [4, 8], [5, 10]]); const res = qAdd(Q(1, b), Q(1, d)); return { enonce: T`$\frac{1}{${b}}+\frac{1}{${d}}=$`, attendu: N(texQ(res), "irreductible", [er(fr(2, b + d), "On n'additionne pas les dénominateurs.")]), correction: T`$\frac{1}{${b}}+\frac{1}{${d}}=${texQ(res)}$` }; }
    if (t === 1) { const k = r.choix([2, 3, 4, 5]), n = r.choix([12, 15, 20, 24, 30, 60]) ; const res = Q(n, k); if (!qEnt(res)) return this.flash(r); return { enonce: T`Combien vaut $\frac{1}{${k}}$ de ${n} ?`, attendu: N(String(res.n)), correction: T`$\frac{1}{${k}}\times ${n}=${res.n}$` }; }
    const A = fraction(r, 6), C = fraction(r, 6), res = qMul(A, C);
    return { enonce: T`$${texQ(A)}\times ${texQ(C)}=$`, attendu: N(texQ(res), "irreductible"), correction: T`$${texQ(A)}\times ${texQ(C)}=${texQ(res)}$` };
  }
},
/* ===================================================================== 1. Puissances */
{
  id: "puissances", num: 1, titre: "Calculer avec des puissances", court: "Puissances",
  bo: "Utiliser les règles de calcul sur les puissances d'exposant entier relatif.",
  prerequis: ["fractions"],
  fiche: {
    essentiel: [
      T`$a^n=a\times a\times\dots\times a$ ($n$ facteurs) ; pour $a\neq0$, $a^0=1$ et $a^{-n}=\frac{1}{a^n}$.`,
      T`Produit : $a^m\times a^p=a^{m+p}$ (on <strong>additionne</strong> les exposants).`,
      T`Quotient : $\frac{a^m}{a^p}=a^{m-p}$ (on <strong>soustrait</strong> : haut moins bas).`,
      T`Puissance de puissance : $\left(a^m\right)^p=a^{m\times p}$ (on <strong>multiplie</strong> les exposants).`
    ],
    methode: [
      "Repère l'opération : produit, quotient, ou puissance d'une puissance.",
      "Vérifie que la base est la même partout : les règles ne marchent que pour une même base.",
      "Applique la règle sur les exposants et garde la base.",
      "Fais attention aux exposants négatifs : $5-(-2)=7$."
    ],
    piege: T`$2^3\times2^4=2^7$, pas $2^{12}$ et surtout pas $4^7$ : on additionne les exposants et la base ne change pas.`
  },
  exemple: {
    enonce: T`Écrire $A=\frac{3^5\times3^2}{3^4}$ sous la forme d'une seule puissance de 3, puis calculer.`,
    etapes: [
      T`Au numérateur, un produit : $3^5\times3^2=3^{5+2}=3^7$.`,
      T`Puis un quotient : $\frac{3^7}{3^4}=3^{7-4}=3^3$.`,
      T`$A=3^3=3\times3\times3=27$.`
    ]
  },
  guide(r) {
    const b = r.choix([2, 3, 10, "x"]), m = r.ent(2, 7), p = r.ent(-3, 6) || 4, q = r.ent(2, 8);
    if (m + p - q === 0 || m + p === q || p === 1 || m * p === m + p || m + p === 1 || Math.abs(m + p - q) === 1) return this.guide(r);
    const B = b === "x" ? "x" : String(b), att = (e, err) => b === "x" ? E(`x^{${e}}`, "puissance", err, { base: "lettre" }) : N(`${b}^{${e}}`, "puissance", err, { base: b });
    return {
      enonce: T`On veut écrire $A=\frac{${B}^{${m}}\times ${B}^{${p}}}{${B}^{${q}}}$ sous la forme d'une seule puissance de ${B}.`,
      etapes: [
        { consigne: T`Simplifie d'abord le numérateur : $${B}^{${m}}\times ${B}^{${p}}=$`, attendu: att(m + p, [er(`${B}^{${m * p}}`, "Dans un produit de puissances, on additionne les exposants (on ne les multiplie pas).")]), indice: T`Produit : on additionne les exposants, $${m}+${par(p)}$.` },
        { consigne: T`Puis le quotient : $\frac{${B}^{${m + p}}}{${B}^{${q}}}=$`, attendu: att(m + p - q, [er(`${B}^{${m + p + q}}`, "Pour un quotient, on soustrait les exposants : celui du haut moins celui du bas."), er(`${B}^{${q - m - p}}`, "C'est l'exposant du haut moins celui du bas, pas l'inverse.")]), indice: T`Quotient : $${m + p}-${q}$.`, prefixe: "A=" }
      ]
    };
  },
  exos: [
    function produit(r) {
      const b = r.choix([2, 3, 5, 10, 10, "x", "x"]), lettre = b === "x";
      const m = lettre ? r.ent(2, 9) : r.nz(-6, 8), p = lettre ? r.ent(2, 9) : r.nz(-6, 8);
      if (m * p === m + p || (!lettre && Math.abs(m + p) > (b === 10 ? 12 : 9)) || m + p === 0) return produit(r);
      const B = String(b), att = lettre ? E : N;
      return {
        enonce: T`Écris sous la forme d'une seule puissance de ${B} : $${B}^{${m}}\times ${B}^{${p}}$`,
        attendu: att(`${B}^{${m + p}}`, "puissance", [er(`${B}^{${m * p}}`, "Dans un produit de puissances de même base, on additionne les exposants (on ne les multiplie pas).")], { base: lettre ? "lettre" : b }),
        indices: ["C'est un produit de deux puissances de même base.", T`Règle : $a^m\times a^p=a^{m+p}$.`, T`Calcule $${m}+${par(p)}$.`],
        correction: T`$${B}^{${m}}\times ${B}^{${p}}=${B}^{${m}+${par(p)}}=${B}^{${m + p}}$`
      };
    },
    function quotient(r) {
      const b = r.choix([2, 3, 10, 10, "x", "x"]), lettre = b === "x";
      const m = lettre ? r.ent(4, 10) : r.nz(-5, 9), p = lettre ? r.ent(2, m - 2) : r.nz(-5, 8);
      if (m === p || m - p === 0 || m + p === m - p || p - m === m - p || (!lettre && Math.abs(m - p) > (b === 10 ? 12 : 9))) return quotient(r);
      const B = String(b), att = lettre ? E : N;
      return {
        enonce: T`Écris sous la forme d'une seule puissance de ${B} : $\frac{${B}^{${m}}}{${B}^{${p}}}$`,
        attendu: att(`${B}^{${m - p}}`, "puissance", [er(`${B}^{${m + p}}`, "Pour un quotient, on soustrait les exposants : celui du haut moins celui du bas."), er(`${B}^{${p - m}}`, "C'est l'exposant du haut moins celui du bas, pas l'inverse.")], { base: lettre ? "lettre" : b }),
        indices: ["C'est un quotient de deux puissances de même base.", T`Règle : $\frac{a^m}{a^p}=a^{m-p}$.`, T`Calcule $${m}-${par(p)}$.`],
        correction: T`$\frac{${B}^{${m}}}{${B}^{${p}}}=${B}^{${m}-${par(p)}}=${B}^{${m - p}}$`
      };
    },
    function puissance(r) {
      const b = r.choix([2, 3, 10, "x", "x"]), lettre = b === "x";
      const m = lettre ? r.ent(2, 6) : r.nz(-4, 4), p = r.ent(2, 4) * (lettre ? 1 : r.signe());
      if (m * p === m + p || (!lettre && Math.abs(m * p) > (b === 10 ? 12 : 9))) return puissance(r);
      const B = String(b), att = lettre ? E : N;
      return {
        enonce: T`Écris sous la forme d'une seule puissance de ${B} : $\left(${B}^{${m}}\right)^{${p}}$`,
        attendu: att(`${B}^{${m * p}}`, "puissance", [er(`${B}^{${m + p}}`, "Pour une puissance de puissance, on multiplie les exposants (on ne les additionne pas).")], { base: lettre ? "lettre" : b }),
        indices: ["C'est une puissance d'une puissance.", T`Règle : $\left(a^m\right)^p=a^{m\times p}$.`, T`Calcule $${m}\times ${par(p)}$.`],
        correction: T`$\left(${B}^{${m}}\right)^{${p}}=${B}^{${m}\times ${par(p)}}=${B}^{${m * p}}$`
      };
    },
    function valeur(r) {
      const t = r.ent(0, 3);
      if (t === 0) { const n = r.ent(-4, -1); const v = qPow(Q(10), n); return { enonce: T`Donne l'écriture décimale de $10^{${n}}$.`, attendu: N(texDec(v), "decimal", [er(String(-(10 ** -n)), T`L'exposant négatif ne rend pas le nombre négatif : $10^{${n}}=\frac{1}{10^{${-n}}}$.`), er(texDec(qPow(Q(10), n + 1)), "Compte bien les zéros : $10^{-1}=0{,}1$, $10^{-2}=0{,}01$…")]), indices: [T`$10^{${n}}=\frac{1}{10^{${-n}}}$.`, T`$10^{-1}=0{,}1$, $10^{-2}=0{,}01$…`], correction: T`$10^{${n}}=\frac{1}{${10 ** -n}}=${texDec(v)}$` }; }
      const b = r.choix([2, 3, 4, 5]), n = t === 1 ? r.ent(-3, -1) : r.ent(2, b === 2 ? 6 : 4);
      const v = qPow(Q(b), n);
      return {
        enonce: T`Calcule $${b}^{${n}}$ et donne le résultat sous forme d'un entier ou d'une fraction.`,
        attendu: N(texQ(v), "irreductible", [er(String(b * n), n < 0 ? T`$${b}^{${n}}$ n'est pas $${b}\times ${par(n)}$ : c'est l'inverse de $${b}^{${-n}}$.` : T`$${b}^{${n}}$ n'est pas $${b}\times ${n}$ : c'est un produit de ${n} facteurs égaux à ${b}.`), ...(n < 0 ? [er(texQ(qNeg(qPow(Q(b), -n))), T`L'exposant négatif ne rend pas le nombre négatif : $a^{-n}=\frac{1}{a^n}$.`)] : [])]),
        indices: n < 0 ? [T`$a^{-n}=\frac{1}{a^n}$.`, T`$${b}^{${n}}=\frac{1}{${b}^{${-n}}}$.`] : [T`$${b}^{${n}}$ est le produit de ${n} facteurs égaux à ${b}.`],
        correction: n < 0 ? T`$${b}^{${n}}=\frac{1}{${b}^{${-n}}}=${texQ(v)}$` : T`$${b}^{${n}}=${Array(n).fill(b).join(T`\times`)}=${v.n}$`
      };
    }
  ],
  flash(r) {
    const t = r.ent(0, 3);
    if (t === 0) { const m = r.ent(2, 6), p = r.ent(2, 6); return { enonce: T`Écris sous la forme $2^n$ : $2^{${m}}\times2^{${p}}$`, attendu: N(`2^{${m + p}}`, "puissance", [er(`2^{${m * p}}`, "On additionne les exposants.")], { base: 2 }), correction: T`$2^{${m}}\times2^{${p}}=2^{${m + p}}$` }; }
    if (t === 1) { const n = r.ent(1, 3); return { enonce: T`Écriture décimale de $10^{${-n}}$ :`, attendu: N(texDec(qPow(Q(10), -n)), "decimal"), correction: T`$10^{${-n}}=${texDec(qPow(Q(10), -n))}$` }; }
    if (t === 2) { const b = r.choix([2, 3, 5, 7, 12]); return { enonce: T`$${b}^0=$`, attendu: N("1", "fini", [er("0", T`Tout nombre non nul à la puissance 0 vaut 1.`), er(String(b), T`$a^0=1$.`)]), correction: T`$${b}^0=1$` }; }
    const b = r.choix([2, 3, 5]), n = b === 2 ? r.ent(3, 5) : 3; return { enonce: T`$${b}^{${n}}=$`, attendu: N(String(b ** n), "fini", [er(String(b * n), "C'est un produit répété, pas une multiplication par l'exposant.")]), correction: T`$${b}^{${n}}=${b ** n}$` };
  }
},
/* ===================================================================== 2. Pourcentages et évolutions */
{
  id: "evolutions", num: 2, titre: "Pourcentages et évolutions", court: "Évolutions",
  bo: "Calculer une proportion ; appliquer un taux d'évolution ; utiliser le coefficient multiplicateur ; évolutions successives et évolution réciproque.",
  prerequis: ["fractions"],
  fiche: {
    essentiel: [
      T`Prendre $t\,\%$ d'une quantité $N$ : $N\times\frac{t}{100}$.`,
      T`Augmenter de $t\,\%$, c'est multiplier par $1+\frac{t}{100}$ ; baisser de $t\,\%$, c'est multiplier par $1-\frac{t}{100}$. Ce nombre est le <strong>coefficient multiplicateur</strong> (CM).`,
      T`Évolutions successives : on <strong>multiplie</strong> les coefficients multiplicateurs.`,
      T`Taux d'évolution global (en %) : $(\text{CM}-1)\times100$. Pour revenir au départ, le CM est $\frac{1}{\text{CM}}$.`
    ],
    methode: [
      "Traduis chaque évolution en coefficient multiplicateur : +12 % donne 1,12 ; −30 % donne 0,7.",
      "Multiplie la valeur de départ par ce coefficient.",
      "Pour plusieurs évolutions, multiplie les coefficients entre eux.",
      "Pour retrouver un taux, calcule (CM − 1) × 100 : un résultat négatif signifie une baisse."
    ],
    piege: T`Une hausse de 20 % suivie d'une baisse de 20 % ne ramène pas au prix de départ : $1{,}2\times0{,}8=0{,}96$, c'est une baisse de 4 %. Les pourcentages ne s'additionnent pas.`
  },
  exemple: {
    enonce: "Un article coûte 80 €. Son prix augmente de 15 %, puis baisse de 10 %. Quel est son prix final ? Quel est le taux d'évolution global ?",
    etapes: [
      T`Hausse de 15 % : CM $=1+\frac{15}{100}=1{,}15$. Baisse de 10 % : CM $=1-\frac{10}{100}=0{,}9$.`,
      T`CM global : $1{,}15\times0{,}9=1{,}035$.`,
      T`Prix final : $80\times1{,}035=82{,}8$ €.`,
      T`Taux global : $(1{,}035-1)\times100=3{,}5$ : c'est une hausse de 3,5 % (et non de 5 %).`
    ]
  },
  guide(r) {
    const t1 = r.choix([10, 20, 25, 30, 40, 50]), t2 = r.choix([10, 20, 25, 30, 40, 50]);
    const c1 = Q(100 + t1, 100), c2 = Q(100 - t2, 100), cg = qMul(c1, c2), tg = qMul(qSub(cg, Q(1)), Q(100));
    if (tg.n === 0) return this.guide(r);
    return {
      enonce: T`Un prix augmente de ${t1} %, puis baisse de ${t2} %. On cherche le taux d'évolution global.`,
      etapes: [
        { consigne: T`Quel est le coefficient multiplicateur de la hausse de ${t1} % ?`, attendu: N(texDec(c1), "fini", [er(texDec(Q(t1, 100)), T`$\frac{${t1}}{100}$ est seulement la part ajoutée : le CM d'une hausse est $1+\frac{${t1}}{100}$.`), er(texDec(Q(100 - t1, 100)), "C'est une hausse : on ajoute, 1 + t/100.")]), indice: T`Hausse de $t\,\%$ : CM $=1+\frac{t}{100}$.`, prefixe: T`\text{CM}_1=` },
        { consigne: T`Et celui de la baisse de ${t2} % ?`, attendu: N(texDec(c2), "fini", [er(texDec(Q(t2, 100)), T`$\frac{${t2}}{100}$ est la part retirée : le CM d'une baisse est $1-\frac{${t2}}{100}$.`), er(texDec(Q(100 + t2, 100)), "C'est une baisse : on retire, 1 − t/100.")]), indice: T`Baisse de $t\,\%$ : CM $=1-\frac{t}{100}$.`, prefixe: T`\text{CM}_2=` },
        { consigne: "Quel est le coefficient multiplicateur global ?", attendu: N(texDec(cg), "fini", [er(texDec(qAdd(c1, c2)), "Pour enchaîner deux évolutions, on multiplie les coefficients (on ne les additionne pas)."), er(texDec(Q(100 + t1 - t2, 100)), "Les pourcentages ne s'additionnent pas : multiplie les deux coefficients.")]), indice: T`Calcule $${texDec(c1)}\times ${texDec(c2)}$.`, prefixe: T`\text{CM}=` },
        { consigne: "Quel est le taux d'évolution global, en % ? (avec un signe − si c'est une baisse)", attendu: N(texDec(tg), "fini", [er(String(t1 - t2), "Les pourcentages ne s'additionnent pas : utilise le coefficient global."), er(texDec(cg), "C'est le coefficient. Le taux s'obtient avec (CM − 1) × 100."), er(texDec(qSub(cg, Q(1))), "Presque : il reste à multiplier par 100 pour l'avoir en %.")], { pourcent: true, suffixe: T`\,\%` }), indice: T`Taux $=(\text{CM}-1)\times100$.` }
      ]
    };
  },
  exos: [
    function cm(r) {
      const t = r.choix([2, 3, 5, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75]), hausse = r.oui();
      const c = Q(hausse ? 100 + t : 100 - t, 100);
      return {
        enonce: `Quel est le coefficient multiplicateur associé à ${hausse ? "une hausse" : "une baisse"} de ${t} % ?`,
        attendu: N(texDec(c), "fini", [
          er(texDec(Q(t, 100)), T`$\frac{${t}}{100}$ est seulement la part qui ${hausse ? "s'ajoute" : "s'enlève"} : le coefficient est $1${hausse ? "+" : "-"}\frac{${t}}{100}$.`),
          er(texDec(Q(hausse ? 100 - t : 100 + t, 100)), hausse ? "Pour une hausse, on ajoute : 1 + t/100." : "Pour une baisse, on retire : 1 − t/100."),
          er(String(hausse ? 1 + t : 1 - t), T`Attention, ${t} % s'écrit $\frac{${t}}{100}$, soit ${txtDec(Q(t, 100))}.`)
        ], { prefixe: T`\text{CM}=` }),
        indices: [hausse ? T`Hausse de $t\,\%$ : on multiplie par $1+\frac{t}{100}$.` : T`Baisse de $t\,\%$ : on multiplie par $1-\frac{t}{100}$.`, T`$\frac{${t}}{100}=${texDec(Q(t, 100))}$.`],
        correction: T`$\text{CM}=1${hausse ? "+" : "-"}\frac{${t}}{100}=${texDec(c)}$`
      };
    },
    function appliquer(r) {
      const t = r.choix([5, 10, 15, 20, 25, 30, 40, 50]), P = r.choix([20, 40, 60, 80, 120, 150, 200, 240, 300, 360, 500]), hausse = r.oui(.55);
      const c = Q(hausse ? 100 + t : 100 - t, 100), res = qMul(Q(P), c), part = qMul(Q(P), Q(t, 100));
      return {
        enonce: `Un article coûte ${P} €. Son prix ${hausse ? "augmente" : "baisse"} de ${t} %. Quel est son nouveau prix ?`,
        attendu: N(texDec(res), "fini", [
          er(texDec(part), `${txtDec(part)} €, c'est le montant de ${hausse ? "l'augmentation" : "la baisse"} : il faut encore ${hausse ? "l'ajouter au" : "le retirer du"} prix de départ.`),
          er(String(hausse ? P + t : P - t), `On ${hausse ? "n'ajoute" : "ne retire"} pas ${t} €, mais ${t} % du prix.`),
          er(texDec(qMul(Q(P), Q(hausse ? 100 - t : 100 + t, 100))), hausse ? "C'est une hausse : le prix doit augmenter." : "C'est une baisse : le prix doit diminuer.")
        ], { suffixe: T`\text{ €}` }),
        indices: [`Utilise le coefficient multiplicateur d'${hausse ? "une hausse" : "une baisse"} de ${t} %.`, T`CM $=${texDec(c)}$.`, T`Calcule $${P}\times ${texDec(c)}$.`],
        correction: T`$${P}\times ${texDec(c)}=${texDec(res)}$ €`
      };
    },
    function successives(r) {
      const t1 = r.choix([10, 20, 25, 30, 40, 50]), t2 = r.choix([10, 20, 25, 30, 40, 50]), h1 = r.oui(.7), h2 = r.oui(.3);
      const c1 = Q(h1 ? 100 + t1 : 100 - t1, 100), c2 = Q(h2 ? 100 + t2 : 100 - t2, 100), cg = qMul(c1, c2), tg = qMul(qSub(cg, Q(1)), Q(100));
      const somme = (h1 ? t1 : -t1) + (h2 ? t2 : -t2);
      if (tg.n === 0 || qEq(tg, Q(somme))) return successives(r);
      const dit = (h, t) => (h ? "augmente de " : "baisse de ") + t + " %";
      return {
        enonce: `Un prix ${dit(h1, t1)}, puis ${dit(h2, t2)}. Quel est le taux d'évolution global, en % ? (Mets un signe − s'il s'agit d'une baisse.)`,
        attendu: N(texDec(tg), "fini", [
          er(String(somme), "Les pourcentages ne s'additionnent pas : on multiplie les coefficients multiplicateurs."),
          er(texDec(cg), "Ça, c'est le coefficient multiplicateur global. Le taux s'obtient avec (CM − 1) × 100."),
          er(texDec(qSub(cg, Q(1))), "Presque : multiplie encore par 100 pour obtenir un pourcentage.")
        ], { pourcent: true, suffixe: T`\,\%`, prefixe: T`\text{taux}=` }),
        indices: [`Traduis chaque évolution par un coefficient multiplicateur.`, T`Les coefficients sont $${texDec(c1)}$ et $${texDec(c2)}$ : multiplie-les.`, T`CM global $=${texDec(cg)}$ ; taux $=(\text{CM}-1)\times100$.`],
        correction: T`$${texDec(c1)}\times ${texDec(c2)}=${texDec(cg)}$ et $(${texDec(cg)}-1)\times100=${texDec(tg)}$ : ${tg.n > 0 ? "hausse" : "baisse"} de ${txtDec(Q(Math.abs(tg.n), tg.d))} %.`
      };
    },
    function reciproque(r) {
      const [t, h, rep] = r.choix([[20, false, 25], [50, false, 100], [60, false, 150], [75, false, 300], [80, false, 400], [25, true, -20], [100, true, -50], [60, true, Q(-75, 2)], [150, true, -60], [300, true, -75]]);
      const repQ = typeof rep === "number" ? Q(rep) : rep;
      return {
        enonce: `Après ${h ? "une hausse" : "une baisse"} de ${t} %, quel taux d'évolution permet de revenir au prix de départ ? (en %, avec un signe − pour une baisse)`,
        attendu: N(texDec(repQ), "fini", [er(String(h ? -t : t), "Revenir au départ ne se fait pas avec le même pourcentage : le coefficient réciproque est 1 divisé par le coefficient de départ.")], { pourcent: true, suffixe: T`\,\%`, prefixe: T`\text{taux}=` }),
        indices: [T`Le coefficient de départ est $${texDec(Q(h ? 100 + t : 100 - t, 100))}$.`, T`Pour revenir au départ, on multiplie par $\frac{1}{${texDec(Q(h ? 100 + t : 100 - t, 100))}}$.`, T`Puis taux $=(\text{CM}-1)\times100$.`],
        correction: T`$\frac{1}{${texDec(Q(h ? 100 + t : 100 - t, 100))}}=${texDec(qDiv(Q(1), Q(h ? 100 + t : 100 - t, 100)))}$ : taux de $${texDec(repQ)}\,\%$.`
      };
    },
    function proportion(r) {
      const t = r.choix([5, 10, 15, 20, 25, 30, 40, 60, 75]), N0 = r.choix([20, 40, 60, 80, 120, 200, 240, 300, 360, 400, 600]);
      const res = qMul(Q(N0), Q(t, 100));
      return {
        enonce: `Dans un groupe de ${N0} élèves, ${t} % sont demi-pensionnaires. Combien d'élèves cela représente-t-il ?`,
        attendu: N(texDec(res), "fini", [er(String(N0 * t), "N'oublie pas de diviser par 100 : t % = t/100."), er(texDec(Q(N0, t)), T`Prendre $t\,\%$ de $N$, c'est $N\times\frac{t}{100}$.`)]),
        indices: [T`Prendre $t\,\%$ de $N$ : $N\times\frac{t}{100}$.`, T`Calcule $${N0}\times\frac{${t}}{100}$.`],
        correction: T`$${N0}\times\frac{${t}}{100}=${texDec(res)}$ élèves.`
      };
    }
  ],
  flash(r) {
    const t = r.ent(0, 2);
    if (t === 0) { const p = r.choix([5, 10, 20, 30, 40]), h = r.oui(); return { enonce: `Coefficient multiplicateur d'${h ? "une hausse" : "une baisse"} de ${p} % :`, attendu: N(texDec(Q(h ? 100 + p : 100 - p, 100)), "fini", [er(texDec(Q(p, 100)), "Le CM est 1 + t/100 ou 1 − t/100.")]), correction: T`$\text{CM}=${texDec(Q(h ? 100 + p : 100 - p, 100))}$` }; }
    if (t === 1) { const p = r.choix([10, 20, 25, 50]), n = r.choix([40, 60, 80, 120, 200]); return { enonce: `${p} % de ${n} :`, attendu: N(texDec(qMul(Q(n), Q(p, 100)))), correction: T`$${n}\times\frac{${p}}{100}=${texDec(qMul(Q(n), Q(p, 100)))}$` }; }
    const c = r.choix([[Q(3, 2), 50], [Q(6, 5), 20], [Q(4, 5), -20], [Q(1, 2), -50], [Q(11, 10), 10], [Q(7, 10), -30]]); return { enonce: T`Multiplier par $${texDec(c[0])}$ revient à appliquer une évolution de combien de % ?`, attendu: N(String(c[1]), "fini", [], { pourcent: true, suffixe: T`\,\%` }), correction: T`$(${texDec(c[0])}-1)\times100=${c[1]}$ : ${c[1] > 0 ? "hausse" : "baisse"} de ${Math.abs(c[1])} %.` };
  }
},
/* ===================================================================== 3. Développer */
{
  id: "developper", num: 3, titre: "Développer et réduire", court: "Développer",
  bo: "Développer une expression (distributivité simple et double) et la réduire.",
  prerequis: [],
  fiche: {
    essentiel: [
      T`Distributivité simple : $k(a+b)=ka+kb$.`,
      T`Double distributivité : $(a+b)(c+d)=ac+ad+bc+bd$ (quatre produits).`,
      T`Un signe − devant une parenthèse change le signe de <strong>tous</strong> les termes : $-(a-b)=-a+b$.`,
      T`Réduire : regrouper les $x^2$, puis les $x$, puis les nombres.`
    ],
    methode: [
      "Multiplie chaque terme de la première parenthèse par chaque terme de la seconde (dessine les flèches).",
      "Écris tous les produits, avec leur signe.",
      "Calcule chaque produit : $x\\times x=x^2$, $3\\times(-2x)=-6x$.",
      "Réduis : regroupe les termes de même degré."
    ],
    piege: T`$3(x+5)$ vaut $3x+15$, pas $3x+5$ : le 3 multiplie les deux termes. Et $(x+2)(x+3)$ n'est pas $x^2+6$ : il y a quatre produits.`
  },
  exemple: {
    enonce: T`Développer et réduire $A=(2x-3)(x+4)$.`,
    etapes: [
      T`Les quatre produits : $2x\times x$, $2x\times4$, $-3\times x$ et $-3\times4$.`,
      T`$A=2x^2+8x-3x-12$.`,
      T`On regroupe les termes en $x$ : $8x-3x=5x$.`,
      T`$A=2x^2+5x-12$.`
    ]
  },
  guide(r) {
    const a = r.nz(1, 4), b = r.nz(-7, 7), c = r.nz(1, 4), d = r.nz(-7, 7) ;
    if (a * d + b * c === 0) return this.guide(r);
    const ax = mono(a, 1), cx = mono(c, 1);
    return {
      enonce: T`On veut développer et réduire $A=${facteurTex(a, b)}${facteurTex(c, d)}$.`,
      etapes: [
        { consigne: T`Premier produit : $${ax}\times ${cx}=$`, attendu: E(mono(a * c, 2), "developpee", [er(mono(a * c, 1), T`$x\times x=x^2$.`)]), indice: T`Multiplie les nombres entre eux, puis $x\times x=x^2$.` },
        { consigne: T`Deuxième produit : $${ax}\times ${par(d)}=$`, attendu: E(mono(a * d, 1), "developpee", [er(mono(-a * d, 1), "Attention au signe.")]), indice: "Règle des signes : même signe donne +, signes contraires donnent −." },
        { consigne: T`Troisième produit : $${par(b)}\times ${cx}=$`, attendu: E(mono(b * c, 1), "developpee", [er(mono(-b * c, 1), "Attention au signe.")]), indice: T`Multiplie ${b} par ${c}, et garde le $x$.` },
        { consigne: T`Quatrième produit : $${par(b)}\times ${par(d)}=$`, attendu: E(String(b * d), "developpee", [er(String(-b * d), "Règle des signes : moins par moins donne plus, moins par plus donne moins.")]), indice: "C'est un produit de deux nombres : attention à la règle des signes." },
        { consigne: T`Additionne les quatre produits et réduis : $A=$`, attendu: E(texPoly({ 2: a * c, 1: a * d + b * c, 0: b * d }), "developpee", [er(texPoly({ 2: a * c, 0: b * d }), "Il faut ajouter les quatre produits, y compris les deux termes en x.")]), indice: T`Regroupe les deux termes en $x$ : $${mono(a * d, 1)}${b * c > 0 ? "+" : ""}${mono(b * c, 1)}$.`, prefixe: "A=" }
      ]
    };
  },
  exos: [
    function simple(r) {
      const k = r.choix([-9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9]), a = r.nz(-6, 6), b = r.nz(-9, 9);
      const res = texPoly({ 1: k * a, 0: k * b });
      return {
        enonce: T`Développe et réduis : $A=${k}${facteurTex(a, b)}$`,
        attendu: E(res, "developpee", [
          er(texPoly({ 1: k * a, 0: b }), T`Le nombre devant la parenthèse multiplie <strong>tous</strong> les termes, y compris le second : $${k}\times ${par(b)}$.`),
          er(texPoly({ 1: k * a, 0: -k * b }), T`Attention aux signes : $${k}\times ${par(b)}=${k * b}$.`),
          er(texPoly({ 1: a, 0: k * b }), T`Le nombre multiplie aussi le terme en $x$ : $${k}\times ${a < 0 ? "(" + mono(a, 1) + ")" : mono(a, 1)}$.`)
        ], { prefixe: "A=" }),
        indices: [T`Distributivité : $k(a+b)=ka+kb$.`, T`Calcule $${k}\times ${mono(a, 1).startsWith("-") ? "(" + mono(a, 1) + ")" : mono(a, 1)}$ et $${k}\times ${par(b)}$.`],
        correction: T`$A=${k}\times ${mono(a, 1).startsWith("-") ? "(" + mono(a, 1) + ")" : mono(a, 1)}+${par(k)}\times ${par(b)}=${res}$`
      };
    },
    function simpleX(r) {
      const k = r.nz(-6, 6), a = r.nz(-5, 5), b = r.nz(-9, 9);
      if (Math.abs(k) === 1 && r.oui(.6)) return simpleX(r);
      const kx = mono(k, 1), res = texPoly({ 2: k * a, 1: k * b });
      return {
        enonce: T`Développe et réduis : $B=${kx}${facteurTex(a, b)}$`,
        attendu: E(res, "developpee", [
          er(texPoly({ 1: k * a, 0: k * b }), T`$x\times x=x^2$ : le premier terme est en $x^2$.`),
          er(texPoly({ 2: k * a, 1: b }), T`$${kx}$ multiplie tous les termes de la parenthèse.`),
          er(texPoly({ 2: k * a, 0: k * b }), T`$${kx}\times ${par(b)}$ contient encore un $x$.`)
        ], { prefixe: "B=" }),
        indices: [T`Multiplie $${kx}$ par chaque terme de la parenthèse.`, T`$x\times x=x^2$.`],
        correction: T`$B=${texPoly({ 2: k * a, 1: k * b })}$`
      };
    },
    function double(r) {
      const a = r.nz(-4, 5), b = r.nz(-9, 9), c = r.nz(1, 5), d = r.nz(-9, 9);
      if (a * d + b * c === 0) return double(r);
      const res = texPoly({ 2: a * c, 1: a * d + b * c, 0: b * d });
      return {
        enonce: T`Développe et réduis : $C=${facteurTex(a, b)}${facteurTex(c, d)}$`,
        attendu: E(res, "developpee", [
          er(texPoly({ 2: a * c, 0: b * d }), "Il y a quatre produits : chaque terme de la première parenthèse multiplie chaque terme de la seconde."),
          er(texPoly({ 2: a * c, 1: a * d + b * c, 0: -b * d }), T`Attention au signe du dernier produit : $${par(b)}\times ${par(d)}=${b * d}$.`),
          er(texPoly({ 1: a * c + a * d + b * c, 0: b * d }), T`$${mono(a, 1)}\times ${mono(c, 1)}$ donne un terme en $x^2$.`)
        ], { prefixe: "C=" }),
        indices: ["Il y a quatre produits à calculer.", T`Les produits : $${mono(a * c, 2)}$, $${mono(a * d, 1)}$, $${mono(b * c, 1)}$ et $${b * d}$.`, "Regroupe les deux termes en x."],
        correction: T`$C=${mono(a * c, 2)}${a * d > 0 ? "+" : ""}${mono(a * d, 1)}${b * c > 0 ? "+" : ""}${mono(b * c, 1)}${b * d > 0 ? "+" : ""}${b * d}=${res}$`
      };
    },
    function moins(r) {
      const k = r.nz(2, 6), a = r.nz(-5, 5), b = r.nz(-9, 9), c = r.nz(-5, 5), d = r.nz(-9, 9);
      if (k * a - c === 0 || d === 0) return moins(r);
      const res = texPoly({ 1: k * a - c, 0: k * b - d });
      return {
        enonce: T`Développe et réduis : $D=${k}${facteurTex(a, b)}-${facteurTex(c, d)}$`,
        attendu: E(res, "developpee", [
          er(texPoly({ 1: k * a - c, 0: k * b + d }), T`Le signe − devant la parenthèse change le signe de <strong>tous</strong> les termes : $-${facteurTex(c, d)}=${texPoly({ 1: -c, 0: -d })}$.`),
          er(texPoly({ 1: k * a + c, 0: k * b + d }), "Le signe − devant la parenthèse change le signe des termes de cette parenthèse."),
          er(texPoly({ 1: k * a - c, 0: b - d }), T`Le ${k} multiplie aussi le second terme de sa parenthèse.`)
        ], { prefixe: "D=" }),
        indices: [T`Développe d'abord $${k}${facteurTex(a, b)}$.`, T`$-${facteurTex(c, d)}=${texPoly({ 1: -c, 0: -d })}$ : tous les signes changent.`, "Regroupe les termes en x, puis les nombres."],
        correction: T`$D=${texPoly({ 1: k * a, 0: k * b })}${texPoly({ 1: -c, 0: -d }).startsWith("-") ? "" : "+"}${texPoly({ 1: -c, 0: -d })}=${res}$`
      };
    }
  ],
  flash(r) {
    const k = r.nz(2, 9) * r.signe(), b = r.nz(-9, 9);
    return { enonce: T`Développe : $${k}${facteurTex(1, b)}=$`, attendu: E(texPoly({ 1: k, 0: k * b }), "developpee", [er(texPoly({ 1: k, 0: b }), "Le nombre multiplie les deux termes.")]), correction: T`$${texPoly({ 1: k, 0: k * b })}$` };
  }
},
/* ===================================================================== 4. Identités remarquables */
{
  id: "identites", num: 4, titre: "Développer avec les identités remarquables", court: "Identités",
  bo: "Développer à l'aide des identités remarquables $(a+b)^2$, $(a-b)^2$ et $(a+b)(a-b)$. (Programme de seconde ; à reprendre en première pendant les années de transition.)",
  prerequis: ["developper"],
  fiche: {
    essentiel: [
      T`$(a+b)^2=a^2+2ab+b^2$`,
      T`$(a-b)^2=a^2-2ab+b^2$`,
      T`$(a+b)(a-b)=a^2-b^2$`,
      T`$a$ peut être $3x$ : alors $a^2=(3x)^2=9x^2$.`
    ],
    methode: [
      "Reconnais la forme : un carré d'une somme, d'une différence, ou le produit (a + b)(a − b).",
      "Repère qui joue le rôle de a et de b.",
      "Calcule séparément $a^2$, $2ab$ et $b^2$.",
      "Écris le résultat en respectant les signes de la formule."
    ],
    piege: T`$(x+3)^2\neq x^2+9$ : il manque le double produit $2\times x\times3=6x$. Donc $(x+3)^2=x^2+6x+9$.`
  },
  exemple: {
    enonce: T`Développer $A=(3x-2)^2$.`,
    etapes: [
      T`C'est $(a-b)^2$ avec $a=3x$ et $b=2$.`,
      T`$a^2=(3x)^2=9x^2$ ; $2ab=2\times3x\times2=12x$ ; $b^2=4$.`,
      T`$A=9x^2-12x+4$.`
    ]
  },
  guide(r) {
    const a = r.ent(2, 5), b = r.ent(1, 7);
    if (pgcd(a, b) > 1) return this.guide(r);
    return {
      enonce: T`On veut développer $A=\left(${a}x-${b}\right)^2$ avec la formule $(a-b)^2=a^2-2ab+b^2$.`,
      etapes: [
        { consigne: T`Ici, que vaut $a$ ?`, attendu: E(`${a}x`, "", [er(String(a), T`$a$ est tout le premier terme, avec le $x$.`)]), indice: "a est le premier terme de la parenthèse.", prefixe: "a=" },
        { consigne: T`Et $b$ ?`, attendu: N(String(b), "fini", [er(String(-b), "Dans la formule (a − b)², le signe − est déjà écrit : b est positif ici.")]), indice: "b est le second terme, sans le signe −.", prefixe: "b=" },
        { consigne: T`Calcule $a^2=\left(${a}x\right)^2$.`, attendu: E(`${a * a}x^2`, "developpee", [er(`${a}x^2`, T`Le nombre aussi est au carré : $(${a}x)^2=${a}^2\times x^2$.`), er(`${2 * a}x`, T`Un carré, c'est un nombre multiplié par lui-même : $(${a}x)^2=${a}x\times ${a}x$.`)]), indice: T`$(${a}x)^2=${a}x\times ${a}x$.`, prefixe: "a^2=" },
        { consigne: T`Calcule le double produit $2ab=2\times ${a}x\times ${b}$.`, attendu: E(`${2 * a * b}x`, "developpee", [er(`${a * b}x`, "N'oublie pas le 2 du double produit.")]), indice: T`Multiplie les trois nombres : $2\times ${a}\times ${b}$.`, prefixe: "2ab=" },
        { consigne: T`Calcule $b^2$.`, attendu: N(String(b * b)), indice: T`$${b}\times ${b}$.`, prefixe: "b^2=" },
        { consigne: "Écris le résultat.", attendu: E(texPoly({ 2: a * a, 1: -2 * a * b, 0: b * b }), "developpee", [er(texPoly({ 2: a * a, 1: -2 * a * b, 0: -b * b }), T`Dans $(a-b)^2=a^2-2ab+b^2$, le dernier terme est $+b^2$.`), er(texPoly({ 2: a * a, 1: 2 * a * b, 0: b * b }), "Dans (a − b)², le double produit est précédé d'un signe −.")]), indice: T`$a^2-2ab+b^2$ avec ce que tu as trouvé.`, prefixe: "A=" }
      ]
    };
  },
  exos: [
    function carre(r) {
      const b = r.nz(-9, 9), res = texPoly({ 2: 1, 1: 2 * b, 0: b * b }), plus = b > 0;
      return {
        enonce: T`Développe : $A=${facteurTex(1, b)}^2$`,
        attendu: E(res, "developpee", [
          er(texPoly({ 2: 1, 0: b * b }), T`$(a${plus ? "+" : "-"}b)^2$ n'est pas égal à $a^2+b^2$ : il manque le double produit $${plus ? "" : "-"}2ab$.`),
          er(texPoly({ 2: 1, 1: b, 0: b * b }), T`Le terme du milieu est le <strong>double</strong> produit : $2\times x\times ${Math.abs(b)}$.`),
          er(texPoly({ 2: 1, 1: -2 * b, 0: b * b }), `Regarde le signe dans la parenthèse : c'est (a ${plus ? "+" : "−"} b)².`),
          er(texPoly({ 2: 1, 1: 2 * b, 0: -b * b }), T`Le dernier terme est $b^2$, un carré : il est toujours positif.`)
        ], { prefixe: "A=" }),
        indices: [plus ? T`Utilise $(a+b)^2=a^2+2ab+b^2$.` : T`Utilise $(a-b)^2=a^2-2ab+b^2$.`, T`Ici $a=x$ et $b=${Math.abs(b)}$.`],
        correction: T`$A=x^2${plus ? "+" : "-"}2\times x\times ${Math.abs(b)}+${Math.abs(b)}^2=${res}$`
      };
    },
    function carreA(r) {
      const a = r.ent(2, 5), b = r.nz(-7, 7), res = texPoly({ 2: a * a, 1: 2 * a * b, 0: b * b }), plus = b > 0;
      return {
        enonce: T`Développe : $B=${facteurTex(a, b)}^2$`,
        attendu: E(res, "developpee", [
          er(texPoly({ 2: a, 1: 2 * a * b, 0: b * b }), T`$(${a}x)^2=${a * a}x^2$ : le nombre aussi est au carré.`),
          er(texPoly({ 2: a * a, 0: b * b }), "Il manque le double produit 2ab."),
          er(texPoly({ 2: a * a, 1: a * b, 0: b * b }), T`Le double produit vaut $2\times ${a}x\times ${Math.abs(b)}$.`)
        ], { prefixe: "B=" }),
        indices: [plus ? T`$(a+b)^2=a^2+2ab+b^2$.` : T`$(a-b)^2=a^2-2ab+b^2$.`, T`Ici $a=${a}x$ et $b=${Math.abs(b)}$.`, T`$a^2=(${a}x)^2=${a * a}x^2$.`],
        correction: T`$B=(${a}x)^2${plus ? "+" : "-"}2\times ${a}x\times ${Math.abs(b)}+${Math.abs(b)}^2=${res}$`
      };
    },
    function difference(r) {
      const a = r.ent(1, 6), b = r.ent(1, 9), sgn = r.oui();
      const res = texPoly({ 2: a * a, 0: -b * b });
      const f1 = facteurTex(a, b), f2 = facteurTex(a, -b);
      return {
        enonce: T`Développe : $C=${sgn ? f1 + f2 : f2 + f1}$`,
        attendu: E(res, "developpee", [
          er(texPoly({ 2: a * a, 0: b * b }), T`$(a+b)(a-b)=a^2-b^2$ : c'est une <strong>différence</strong> de carrés.`),
          er(texPoly({ 2: a, 0: -b * b }), T`$(${mono(a, 1)})^2=${mono(a * a, 2)}$.`),
          er(texPoly({ 2: a * a, 1: -2 * a * b, 0: -b * b }), "Les deux termes en x s'annulent : il n'en reste aucun.")
        ], { prefixe: "C=" }),
        indices: [T`Utilise $(a+b)(a-b)=a^2-b^2$.`, T`Ici $a=${mono(a, 1)}$ et $b=${b}$.`],
        correction: T`$C=(${mono(a, 1)})^2-${b}^2=${res}$`
      };
    }
  ],
  flash(r) {
    const b = r.nz(-6, 6);
    return { enonce: T`Développe : $${facteurTex(1, b)}^2=$`, attendu: E(texPoly({ 2: 1, 1: 2 * b, 0: b * b }), "developpee", [er(texPoly({ 2: 1, 0: b * b }), "Il manque le double produit 2ab.")]), correction: T`$${texPoly({ 2: 1, 1: 2 * b, 0: b * b })}$` };
  }
},
/* ===================================================================== 5. Facteur commun */
{
  id: "factoriser", num: 5, titre: "Factoriser par un facteur commun", court: "Facteur commun",
  bo: "Factoriser une expression en mettant en évidence un facteur commun.",
  prerequis: ["developper"],
  fiche: {
    essentiel: [
      T`Factoriser, c'est transformer une somme en <strong>produit</strong> : $ka+kb=k(a+b)$.`,
      T`Le facteur commun peut être un nombre ($6x+9=3(2x+3)$), la lettre $x$ ($x^2+5x=x(x+5)$) ou une parenthèse entière.`,
      "Factoriser, c'est le contraire de développer : on peut toujours vérifier en redéveloppant."
    ],
    methode: [
      "Écris chaque terme comme un produit.",
      "Repère le facteur présent dans tous les termes (le plus grand possible).",
      "Écris : facteur commun × ( ce qui reste de chaque terme ).",
      "Réduis l'intérieur de la parenthèse, puis vérifie en redéveloppant."
    ],
    piege: T`Dans $3x+3$, quand on sort le 3, il reste 1 : $3x+3=3(x+1)$. Et dans $(x+1)(2x+3)-(x+1)(x-4)$, le − porte sur tout le second facteur : il reste $(2x+3)-(x-4)=x+7$.`
  },
  exemple: {
    enonce: T`Factoriser $A=(x+2)(3x-1)+(x+2)(x+6)$.`,
    etapes: [
      T`Le facteur $(x+2)$ est présent dans les deux termes.`,
      T`$A=(x+2)\left[(3x-1)+(x+6)\right]$.`,
      T`On réduit le crochet : $3x-1+x+6=4x+5$.`,
      T`$A=(x+2)(4x+5)$.`
    ]
  },
  guide(r) {
    const p = r.nz(-6, 6), a = r.nz(1, 4), b = r.nz(-7, 7), c = r.nz(1, 4), d = r.nz(-7, 7), moins = r.oui(.5);
    const A = moins ? a - c : a + c, B = moins ? b - d : b + d;
    if (A === 0 || pgcd(A, B) !== 1 || (A === 1 && B === p)) return this.guide(r);
    const fp = facteurTex(1, p), interieur = texPoly({ 1: A, 0: B });
    return {
      enonce: T`On veut factoriser $A=${fp}${facteurTex(a, b)}${moins ? "-" : "+"}${fp}${facteurTex(c, d)}$.`,
      etapes: [
        { consigne: "Quel est le facteur commun aux deux termes ?", attendu: E(affine(1, p), "", [er(affine(a, b), "Ce facteur n'apparaît que dans le premier terme.")]), indice: "Cherche la parenthèse qui apparaît deux fois." },
        { consigne: T`Que reste-t-il ? Écris le contenu du crochet $\left[${affine(a, b)}${moins ? "-" : "+"}${facteurTex(c, d)}\right]$ une fois réduit.`, attendu: E(interieur, "developpee", moins ? [er(texPoly({ 1: A, 0: b + d }), T`Le signe − porte sur toute la parenthèse : $-${facteurTex(c, d)}=${texPoly({ 1: -c, 0: -d })}$.`)] : []), indice: moins ? T`$-${facteurTex(c, d)}=${texPoly({ 1: -c, 0: -d })}$ : change les deux signes.` : "Additionne les termes en x, puis les nombres." },
        { consigne: "Écris la forme factorisée.", attendu: E(T`${fp}\left(${interieur}\right)`, "factorisee"), indice: "Facteur commun × (ce qui reste).", prefixe: "A=" }
      ]
    };
  },
  exos: [
    function nombre(r) {
      const k = r.ent(2, 9), a = r.nz(-6, 9), b = r.nz(-9, 9);
      if (pgcd(a, b) !== 1) return nombre(r);
      const expr = texPoly({ 1: k * a, 0: k * b });
      return {
        enonce: T`Factorise : $A=${expr}$`,
        attendu: E(T`${k}\left(${affine(a, b)}\right)`, "factorisee", [er(T`${k}\left(${texPoly({ 1: a, 0: k * b })}\right)`, `Quand on sort ${k}, on divise chaque terme par ${k}, y compris le second.`)], { prefixe: "A=" }),
        indices: [T`Cherche le plus grand nombre qui divise ${Math.abs(k * a)} et ${Math.abs(k * b)}.`, `Le facteur commun est ${k}.`, T`$${mono(k * a, 1)}=${k}\times ${mono(a, 1).startsWith("-") ? "(" + mono(a, 1) + ")" : mono(a, 1)}$ et $${k * b}=${k}\times ${par(b)}$.`],
        correction: T`$A=${k}\times ${mono(a, 1).startsWith("-") ? "(" + mono(a, 1) + ")" : mono(a, 1)}+${k}\times ${par(b)}=${k}\left(${affine(a, b)}\right)$`
      };
    },
    function lettre(r) {
      const g = r.choix([1, 1, 2, 3, 4, 5]), a = r.nz(1, 6) * r.choix([1, 1, -1]), b = r.nz(-9, 9);
      if (pgcd(a, b) !== 1) return lettre(r);
      const expr = texPoly({ 2: g * a, 1: g * b });
      const fact = g === 1 ? T`x\left(${affine(a, b)}\right)` : T`${g}x\left(${affine(a, b)}\right)`;
      return {
        enonce: T`Factorise le plus possible : $B=${expr}$`,
        attendu: E(fact, "factorisee", [], { prefixe: "B=" }),
        indices: [T`Les deux termes contiennent $x$${g > 1 ? ` et le nombre ${g}` : ""}.`, `Le facteur commun est $${g === 1 ? "x" : g + "x"}$.`, T`$${mono(g * a, 2)}=${g === 1 ? "" : g}x\times ${mono(a, 1).startsWith("-") ? "(" + mono(a, 1) + ")" : mono(a, 1)}$.`],
        correction: T`$B=${fact}$`
      };
    },
    function parenthese(r) {
      const p = r.nz(-6, 6), a = r.nz(1, 5), b = r.nz(-8, 8), c = r.nz(1, 5), d = r.nz(-8, 8), moins = r.oui(.5);
      const A = moins ? a - c : a + c, B = moins ? b - d : b + d;
      if (A === 0 || pgcd(A, B) !== 1) return parenthese(r);
      const fp = facteurTex(1, p), interieur = texPoly({ 1: A, 0: B });
      return {
        enonce: T`Factorise : $C=${fp}${facteurTex(a, b)}${moins ? "-" : "+"}${fp}${facteurTex(c, d)}$`,
        attendu: E(T`${fp}\left(${interieur}\right)`, "factorisee", moins ? [er(T`${fp}\left(${texPoly({ 1: A, 0: b + d })}\right)`, T`Le signe − porte sur tout le second facteur : $-${facteurTex(c, d)}=${texPoly({ 1: -c, 0: -d })}$.`)] : [], { prefixe: "C=" }),
        indices: [T`Le facteur commun est $${fp}$.`, T`$C=${fp}\left[${affine(a, b)}${moins ? "-" : "+"}${facteurTex(c, d)}\right]$.`, "Réduis le contenu du crochet."],
        correction: T`$C=${fp}\left[${affine(a, b)}${moins ? "-" : "+"}${facteurTex(c, d)}\right]=${fp}\left(${interieur}\right)$`
      };
    },
    function carre(r) {
      const p = r.nz(-6, 6), c = r.nz(-4, 4), d = r.nz(-8, 8);
      const A = 1 + c, B = p + d;
      if (A === 0 || pgcd(A, B) !== 1) return carre(r);
      const fp = facteurTex(1, p), interieur = texPoly({ 1: A, 0: B });
      return {
        enonce: T`Factorise : $D=${fp}^2+${fp}${facteurTex(c, d)}$`,
        attendu: E(T`${fp}\left(${interieur}\right)`, "factorisee", [er(T`${fp}\left(${texPoly({ 1: c, 0: d })}\right)`, T`$${fp}^2=${fp}\times ${fp}$ : quand on sort un facteur $${fp}$, il en reste un.`)], { prefixe: "D=" }),
        indices: [T`$${fp}^2=${fp}${fp}$.`, T`Le facteur commun est $${fp}$.`, T`$D=${fp}\left[${affine(1, p)}${affine(c, d).startsWith("-") ? "" : "+"}${affine(c, d)}\right]$.`],
        correction: T`$D=${fp}\left[${affine(1, p)}${affine(c, d).startsWith("-") ? "" : "+"}${affine(c, d)}\right]=${fp}\left(${interieur}\right)$`
      };
    }
  ],
  flash(r) {
    const k = r.ent(2, 7), b = r.nz(-9, 9) ;
    if (pgcd(k, b) !== 1 || Math.abs(b) === 1) return this.flash(r);
    return { enonce: T`Factorise : $${texPoly({ 1: k, 0: k * b })}=$`, attendu: E(T`${k}\left(${affine(1, b)}\right)`, "factorisee"), correction: T`$${k}\left(${affine(1, b)}\right)$` };
  }
},
/* ===================================================================== 6. Factoriser avec une identité */
{
  id: "factoriser-ir", num: 6, titre: "Factoriser avec une identité remarquable", court: "Factoriser (identités)",
  bo: "Factoriser en reconnaissant une différence de deux carrés $a^2-b^2$ ou un carré $a^2\\pm2ab+b^2$.",
  prerequis: ["identites", "factoriser"],
  fiche: {
    essentiel: [
      T`$a^2-b^2=(a-b)(a+b)$ : une différence de deux carrés.`,
      T`$a^2+2ab+b^2=(a+b)^2$ et $a^2-2ab+b^2=(a-b)^2$.`,
      T`Les carrés à connaître : $1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144$.`
    ],
    methode: [
      "Repère deux carrés : $9x^2=(3x)^2$, $25=5^2$.",
      "S'il n'y a que deux termes séparés par un −, c'est $a^2-b^2$.",
      "S'il y a trois termes, vérifie que celui du milieu est bien le double produit 2ab.",
      "Écris la forme factorisée, puis vérifie en développant."
    ],
    piege: T`$x^2-25=(x-5)(x+5)$, pas $(x-5)^2$ (qui vaut $x^2-10x+25$). Et $x^2+25$ ne se factorise pas avec une identité remarquable.`
  },
  exemple: {
    enonce: T`Factoriser $A=9x^2-16$.`,
    etapes: [
      T`$9x^2=(3x)^2$ et $16=4^2$ : c'est une différence de deux carrés, $a^2-b^2$ avec $a=3x$ et $b=4$.`,
      T`$A=(3x-4)(3x+4)$.`,
      T`Vérification : $(3x-4)(3x+4)=9x^2-16$.`
    ]
  },
  guide(r) {
    const a = r.ent(2, 6), b = r.ent(1, 9);
    if (pgcd(a, b) > 1) return this.guide(r);
    return {
      enonce: T`On veut factoriser $A=${texPoly({ 2: a * a, 0: -b * b })}$.`,
      etapes: [
        { consigne: T`$${a * a}x^2$ est le carré de quelle expression ?`, attendu: E(`${a}x`, "", [er(`${a * a}x`, T`On cherche ce qui, multiplié par lui-même, donne $${a * a}x^2$.`)]), indice: T`$${a * a}=${a}\times ${a}$ et $x^2=x\times x$.`, prefixe: "a=" },
        { consigne: T`$${b * b}$ est le carré de quel nombre positif ?`, attendu: N(String(b), "fini", [er(String(b * b / 2), "On cherche un nombre qui, multiplié par lui-même, donne " + b * b + ".")]), indice: "Récite les carrés : 1, 4, 9, 16, 25, 36…", prefixe: "b=" },
        { consigne: T`Écris la forme factorisée avec $a^2-b^2=(a-b)(a+b)$.`, attendu: E(T`\left(${a}x-${b}\right)\left(${a}x+${b}\right)`, "factorisee", [er(T`\left(${a}x-${b}\right)^2`, T`$(a-b)^2$ donnerait un terme en $x$ : ici c'est $(a-b)(a+b)$.`)]), indice: T`Remplace $a$ par $${a}x$ et $b$ par $${b}$ dans $(a-b)(a+b)$.`, prefixe: "A=" }
      ]
    };
  },
  exos: [
    function difference(r) {
      const b = r.ent(2, 12), expr = texPoly({ 2: 1, 0: -b * b });
      return {
        enonce: T`Factorise : $A=${expr}$`,
        attendu: E(T`\left(x-${b}\right)\left(x+${b}\right)`, "factorisee", [
          er(T`\left(x-${b}\right)^2`, T`$(x-${b})^2=x^2-${2 * b}x+${b * b}$ : ce n'est pas la même chose. Ici, c'est $a^2-b^2=(a-b)(a+b)$.`),
          er(T`\left(x+${b}\right)^2`, T`$(x+${b})^2$ donne un terme en $x$. Ici, c'est $a^2-b^2=(a-b)(a+b)$.`),
          er(T`\left(x-${b * b}\right)\left(x+${b * b}\right)`, T`$b$ est le nombre dont le carré vaut ${b * b} : $b=${b}$.`)
        ], { prefixe: "A=" }),
        indices: [T`$${b * b}=${b}^2$ : c'est une différence de deux carrés.`, T`$a^2-b^2=(a-b)(a+b)$ avec $a=x$ et $b=${b}$.`],
        correction: T`$A=x^2-${b}^2=\left(x-${b}\right)\left(x+${b}\right)$`
      };
    },
    function differenceA(r) {
      const a = r.ent(2, 6), b = r.ent(1, 9);
      if (pgcd(a, b) > 1) return differenceA(r);
      const expr = texPoly({ 2: a * a, 0: -b * b });
      return {
        enonce: T`Factorise : $B=${expr}$`,
        attendu: E(T`\left(${a}x-${b}\right)\left(${a}x+${b}\right)`, "factorisee", [
          er(T`\left(${a}x-${b}\right)^2`, T`Ce serait $${texPoly({ 2: a * a, 1: -2 * a * b, 0: b * b })}$. Ici, c'est $a^2-b^2=(a-b)(a+b)$.`),
          er(T`\left(${a * a}x-${b}\right)\left(${a * a}x+${b}\right)`, T`$a$ est l'expression dont le carré vaut $${a * a}x^2$ : $a=${a}x$.`)
        ], { prefixe: "B=" }),
        indices: [T`$${a * a}x^2=(${a}x)^2$ et $${b * b}=${b}^2$.`, T`$a^2-b^2=(a-b)(a+b)$ avec $a=${a}x$ et $b=${b}$.`],
        correction: T`$B=(${a}x)^2-${b}^2=\left(${a}x-${b}\right)\left(${a}x+${b}\right)$`
      };
    },
    function carreParfait(r) {
      const a = r.choix([1, 1, 2, 3]), b = r.nz(-7, 7);
      if (pgcd(a, Math.abs(b)) > 1) return carreParfait(r);
      const expr = texPoly({ 2: a * a, 1: 2 * a * b, 0: b * b });
      return {
        enonce: T`Factorise : $C=${expr}$`,
        attendu: E(T`${facteurTex(a, b)}^2`, "factorisee", [
          er(T`${facteurTex(a, -b)}^2`, "Le signe du double produit indique le signe dans la parenthèse."),
          er(T`${facteurTex(a, b)}${facteurTex(a, -b)}`, "Il y a un terme en x : ce n'est pas a² − b², mais un carré a² ± 2ab + b².")
        ], { prefixe: "C=" }),
        indices: [T`Trois termes, dont deux carrés : $${mono(a * a, 2)}=(${mono(a, 1)})^2$ et $${b * b}=${Math.abs(b)}^2$.`, T`Vérifie le double produit : $2\times ${mono(a, 1)}\times ${Math.abs(b)}=${mono(2 * a * Math.abs(b), 1)}$.`, b > 0 ? T`C'est $a^2+2ab+b^2=(a+b)^2$.` : T`C'est $a^2-2ab+b^2=(a-b)^2$.`],
        correction: T`$C=${facteurTex(a, b)}^2$`
      };
    },
    function decale(r) {
      const p = r.nz(-5, 5), b = r.ent(2, 7);
      if (p === b || p === -b) return decale(r);
      return {
        enonce: T`Factorise : $D=${facteurTex(1, p)}^2-${b * b}$`,
        attendu: E(T`\left(${affine(1, p - b)}\right)\left(${affine(1, p + b)}\right)`, "factorisee", [er(T`\left(${affine(1, p - b * b)}\right)\left(${affine(1, p + b * b)}\right)`, T`$${b * b}=${b}^2$ : c'est $b=${b}$.`)], { prefixe: "D=" }),
        indices: [T`C'est $a^2-b^2$ avec $a=${affine(1, p)}$ et $b=${b}$.`, T`$D=\left[(${affine(1, p)})-${b}\right]\left[(${affine(1, p)})+${b}\right]$.`, "Réduis chaque crochet."],
        correction: T`$D=\left(${affine(1, p)}-${b}\right)\left(${affine(1, p)}+${b}\right)=\left(${affine(1, p - b)}\right)\left(${affine(1, p + b)}\right)$`
      };
    }
  ],
  flash(r) {
    const b = r.ent(2, 10);
    return { enonce: T`Factorise : $x^2-${b * b}=$`, attendu: E(T`\left(x-${b}\right)\left(x+${b}\right)`, "factorisee", [er(T`\left(x-${b}\right)^2`, "C'est a² − b² = (a − b)(a + b).")]), correction: T`$\left(x-${b}\right)\left(x+${b}\right)$` };
  }
},
/* ===================================================================== 7. Équations */
{
  id: "equations", num: 7, titre: "Résoudre une équation du premier degré", court: "Équations",
  bo: "Résoudre une équation du premier degré à une inconnue.",
  prerequis: ["developper", "fractions"],
  fiche: {
    essentiel: [
      "On peut ajouter ou soustraire un même nombre (ou une même expression) aux deux membres.",
      "On peut multiplier ou diviser les deux membres par un même nombre <strong>non nul</strong>.",
      T`But : obtenir $x=\dots$`
    ],
    methode: [
      "Développe si nécessaire.",
      "Regroupe les termes en x d'un côté et les nombres de l'autre (en faisant la même opération des deux côtés).",
      "Divise les deux membres par le coefficient de x.",
      "Vérifie en remplaçant x par ta solution."
    ],
    piege: T`Dans $3x=12$, on <strong>divise</strong> par 3 : $x=4$. On ne soustrait pas 3. Et dans $x+5=2$, on soustrait 5 des deux côtés : $x=-3$.`
  },
  exemple: {
    enonce: T`Résoudre $5x-3=2x+9$.`,
    etapes: [
      T`On soustrait $2x$ des deux côtés : $3x-3=9$.`,
      T`On ajoute 3 des deux côtés : $3x=12$.`,
      T`On divise par 3 : $x=4$.`,
      T`Vérification : $5\times4-3=17$ et $2\times4+9=17$. La solution est 4.`
    ]
  },
  guide(r) {
    let a = r.nz(-6, 9), c = r.nz(-6, 9);
    if (a === c) return this.guide(r);
    const s = r.nz(-9, 9), b = r.nz(-12, 12), d = (a - c) * s + b;
    if (d === 0 || a - c === 1) return this.guide(r);
    return {
      enonce: T`On veut résoudre $${affine(a, b)}=${affine(c, d)}$.`,
      etapes: [
        { consigne: T`On regroupe les $x$ à gauche et les nombres à droite. L'équation devient $\square\,x=\square$. Quel est le coefficient de $x$ ?`, attendu: N(String(a - c), "fini", [er(String(a + c), T`Pour faire passer $${mono(c, 1)}$ à gauche, on le soustrait des deux côtés : $${a}-${par(c)}$.`)]), indice: T`On soustrait $${mono(c, 1)}$ des deux côtés : $${a}-${par(c)}$.` },
        { consigne: "Et le nombre à droite ?", attendu: N(String(d - b), "fini", [er(String(d + b), T`Pour faire disparaître ${b > 0 ? "+" + b : b} à gauche, on ${b > 0 ? "soustrait " + b : "ajoute " + -b} des deux côtés.`)]), indice: T`$${d}-${par(b)}$.` },
        { consigne: T`Résous $${mono(a - c, 1)}=${d - b}$.`, attendu: N(String(s), "fini", [er(String(d - b - (a - c)), T`Le coefficient multiplie $x$ : on divise par ${a - c}, on ne le soustrait pas.`)]), indice: T`Divise les deux membres par ${a - c}.`, prefixe: "x=" }
      ]
    };
  },
  exos: [
    function simple(r) {
      const a = r.nz(-9, 9), s = r.nz(-9, 9), b = r.nz(-15, 15), c = a * s + b;
      if (Math.abs(a) === 1) return simple(r);
      return {
        enonce: T`Résous l'équation : $${affine(a, b)}=${c}$`,
        attendu: N(String(s), "fini", [
          er(texQ(Q(c + b, a)), T`Pour faire disparaître le ${b > 0 ? "+" + b : b}, on ${b > 0 ? "soustrait " + b : "ajoute " + -b} des deux côtés.`),
          er(String(c - b - a), T`$${a}x$ signifie $${a}\times x$ : on divise par ${a}, on ne soustrait pas.`),
          er(texQ(Q(a, c - b)), T`On divise par le coefficient de $x$ : $x=\frac{${c - b}}{${a}}$, pas l'inverse.`)
        ], { prefixe: "x=" }),
        indices: [T`Commence par isoler $${a}x$ : ${b > 0 ? "soustrais " + b : "ajoute " + -b} des deux côtés.`, T`Tu obtiens $${a}x=${c - b}$.`, `Divise par ${a}.`],
        correction: T`$${a}x=${c}-${par(b)}=${c - b}$, donc $x=\frac{${c - b}}{${a}}=${s}$.`
      };
    },
    function deuxCotes(r) {
      const a = r.nz(-8, 9), c = r.nz(-8, 9), s = r.nz(-9, 9), b = r.nz(-12, 12);
      if (a === c || a + c === 0) return deuxCotes(r);
      const d = (a - c) * s + b;
      return {
        enonce: T`Résous l'équation : $${affine(a, b)}=${affine(c, d)}$`,
        attendu: N(String(s), "fini", [
          er(texQ(Q(d - b, a + c)), T`Pour regrouper les $x$, on soustrait $${mono(c, 1)}$ des deux côtés : il reste $(${a}-${par(c)})x$.`),
          er(texQ(Q(d + b, a - c)), "Attention au signe en faisant passer le nombre de l'autre côté.")
        ], { prefixe: "x=" }),
        indices: [T`Regroupe les $x$ à gauche : soustrais $${mono(c, 1)}$ des deux côtés.`, T`Tu obtiens $${affine(a - c, b)}=${d}$.`, T`Puis $${mono(a - c, 1)}=${d - b}$.`],
        correction: T`$${mono(a - c, 1)}=${d}-${par(b)}$, donc $${mono(a - c, 1)}=${d - b}$${a - c === 1 ? "" : T` et $x=${s}$`}.`
      };
    },
    function parenthese(r) {
      const k = r.choix([-5, -4, -3, -2, 2, 3, 4, 5, 6]), p = r.nz(-8, 8), s = r.nz(-9, 9), m = k * (s + p);
      if (s + p === 0) return parenthese(r);
      return {
        enonce: T`Résous l'équation : $${k}${facteurTex(1, p)}=${m}$`,
        attendu: N(String(s), "fini", [er(texQ(Q(m - p, k)), T`Développe d'abord : $${k}${facteurTex(1, p)}=${affine(k, k * p)}$.`), er(String(m / k + p), "Attention au signe en isolant x.")], { prefixe: "x=" }),
        indices: [T`Développe : $${affine(k, k * p)}=${m}$.`, T`Ou divise directement les deux membres par ${k} : $${affine(1, p)}=${m / k}$.`],
        correction: T`$${affine(1, p)}=\frac{${m}}{${k}}=${m / k}$, donc $x=${s}$.`
      };
    },
    function fractionnaire(r) {
      const a = r.choix([2, 3, 4, 5, 6, 7, 8, -2, -3, -4]), b = r.nz(-9, 9), c = r.nz(-9, 9);
      const s = Q(c - b, a);
      if (qEnt(s) || c === b) return fractionnaire(r);
      return {
        enonce: T`Résous l'équation et donne la solution sous forme de fraction irréductible : $${affine(a, b)}=${c}$`,
        attendu: N(texQ(s), "irreductible", [er(texQ(Q(c + b, a)), "Attention au signe en isolant le terme en x."), er(texQ(Q(a, c - b)), T`On divise par le coefficient de $x$ : $x=\frac{${c - b}}{${a}}$.`)], { prefixe: "x=" }),
        indices: [T`Isole $${a}x$ : $${a}x=${c - b}$.`, T`$x=\frac{${c - b}}{${a}}$ : simplifie si possible.`],
        correction: T`$${a}x=${c - b}$, donc $x=\frac{${c - b}}{${a}}=${texQ(s)}$.`
      };
    }
  ],
  flash(r) {
    const a = r.ent(2, 9), s = r.nz(-9, 9);
    return r.oui() ? { enonce: T`Solution de $${a}x=${a * s}$ :`, attendu: N(String(s), "fini", [er(String(a * s - a), "On divise par " + a + ".")], { prefixe: "x=" }), correction: T`$x=${s}$` }
      : { enonce: T`Solution de $x${a > 0 ? "+" : ""}${a}=${s + a}$ :`, attendu: N(String(s), "fini", [er(String(s + 2 * a), "On soustrait " + a + " des deux côtés.")], { prefixe: "x=" }), correction: T`$x=${s}$` };
  }
},
/* ===================================================================== 8. Produit nul */
{
  id: "produit-nul", num: 8, titre: "Résoudre une équation produit nul", court: "Produit nul",
  bo: "Résoudre une équation produit nul ; s'y ramener en factorisant.",
  prerequis: ["equations", "factoriser"],
  fiche: {
    essentiel: [
      "Un produit est nul si et seulement si l'un au moins de ses facteurs est nul.",
      T`$A\times B=0$ équivaut à $A=0$ ou $B=0$.`,
      T`Il faut un <strong>produit</strong> égal à <strong>0</strong> : sinon, on factorise d'abord.`
    ],
    methode: [
      "Vérifie qu'on a bien un produit égal à 0 (sinon, factorise).",
      "Écris : premier facteur = 0 ou second facteur = 0.",
      "Résous chacune des deux équations.",
      T`Écris l'ensemble des solutions : $S=\{\dots;\dots\}$.`
    ],
    piege: T`$(x-3)(x+5)=0$ a pour solutions $3$ et $-5$, pas $-3$ et $5$ : $x-3=0$ donne $x=3$. Et dans $x(2x+1)=0$, n'oublie pas $x=0$.`
  },
  exemple: {
    enonce: T`Résoudre $(2x-1)(x+4)=0$.`,
    etapes: [
      "Un produit est nul si et seulement si l'un de ses facteurs est nul.",
      T`$2x-1=0$ ou $x+4=0$.`,
      T`$x=\frac{1}{2}$ ou $x=-4$.`,
      T`$S=\left\{-4\,;\frac{1}{2}\right\}$.`
    ]
  },
  guide(r) {
    const a = r.ent(2, 5), b = r.nz(-9, 9), c = r.nz(-6, 6);
    if (pgcd(a, Math.abs(b)) > 1) return this.guide(r);
    const s1 = Q(-b, a), s2 = Q(-c);
    return {
      enonce: T`On veut résoudre $${facteurTex(a, b)}${facteurTex(1, c)}=0$.`,
      etapes: [
        { consigne: T`Résous $${affine(a, b)}=0$.`, attendu: N(texQ(s1), "fini", [er(texQ(Q(b, a)), "Attention au signe : on fait passer " + b + " de l'autre côté."), er(texQ(Q(-a, b)), T`$${a}x=${-b}$ donne $x=\frac{${-b}}{${a}}$.`)]), indice: T`$${a}x=${-b}$, puis divise par ${a}.`, prefixe: "x=" },
        { consigne: T`Résous $${affine(1, c)}=0$.`, attendu: N(texQ(s2), "fini", [er(String(c), T`$x${c > 0 ? "+" : ""}${c}=0$ donne $x=${-c}$ : attention au signe.`)]), indice: `${c > 0 ? "Soustrais " + c : "Ajoute " + -c} des deux côtés.`, prefixe: "x=" },
        { consigne: "Écris l'ensemble des solutions.", attendu: { type: "solutions", valeur: `${texQ(s1)};${texQ(s2)}` }, indice: "Ce sont les deux valeurs trouvées." }
      ]
    };
  },
  exos: [
    function entiers(r) {
      const p = r.nz(-9, 9), q = r.nz(-9, 9);
      if (p === q || p === -q) return entiers(r);
      return {
        enonce: T`Résous l'équation : $${facteurTex(1, -p)}${facteurTex(1, -q)}=0$`,
        attendu: { type: "solutions", valeur: `${p};${q}`, erreurs: [er(`${-p};${-q}`, T`$${affine(1, -p)}=0$ donne $x=${p}$ : attention au signe.`)] },
        indices: ["Un produit est nul si et seulement si l'un de ses facteurs est nul.", T`$${affine(1, -p)}=0$ ou $${affine(1, -q)}=0$.`],
        correction: T`$${affine(1, -p)}=0$ ou $${affine(1, -q)}=0$, donc $S=${texEnsemble([Q(p), Q(q)])}$.`
      };
    },
    function fractions(r) {
      const a = r.ent(1, 5), b = r.nz(-9, 9), c = r.ent(2, 5), d = r.nz(-9, 9);
      const s1 = Q(-b, a), s2 = Q(-d, c);
      if (qEq(s1, s2) || (qEnt(s1) && qEnt(s2))) return fractions(r);
      return {
        enonce: T`Résous l'équation : $${facteurTex(a, b)}${facteurTex(c, d)}=0$`,
        attendu: { type: "solutions", valeur: `${texQ(s1)};${texQ(s2)}`, erreurs: [er(`${texQ(qNeg(s1))};${texQ(qNeg(s2))}`, T`$ax+b=0$ donne $ax=-b$ puis $x=-\frac{b}{a}$ : attention au signe.`), er(`${texQ(Q(-a, b))};${texQ(Q(-c, d))}`, T`$ax=-b$ donne $x=\frac{-b}{a}$ : on divise par $a$.`)] },
        indices: ["Écris : premier facteur = 0 ou second facteur = 0.", T`$${affine(a, b)}=0$ donne $${mono(a, 1)}=${-b}$.`, T`$${affine(c, d)}=0$ donne $${c}x=${-d}$.`],
        correction: T`$x=${texQ(s1)}$ ou $x=${texQ(s2)}$ : $S=${texEnsemble([s1, s2])}$.`
      };
    },
    function zero(r) {
      const a = r.nz(-6, 6), b = r.nz(-9, 9), g = r.choix([1, 1, 2, 3]);
      const s = Q(-b, a);
      return {
        enonce: T`Résous l'équation : $${g === 1 ? "" : g}x${facteurTex(a, b)}=0$`,
        attendu: { type: "solutions", valeur: `0;${texQ(s)}`, erreurs: [er(texQ(s), T`Le facteur $${g === 1 ? "" : g}x$ peut aussi être nul : $x=0$ est une solution.`), er(`0;${texQ(qNeg(s))}`, "Attention au signe de la seconde solution.")] },
        indices: [T`Les facteurs sont $${g === 1 ? "" : g}x$ et $${affine(a, b)}$.`, g === 1 ? T`Le facteur $x$ s'annule pour $x=0$.` : T`$${g}x=0$ donne $x=0$.`],
        correction: T`$x=0$ ou $${affine(a, b)}=0$ : $S=${texEnsemble([Q(0), s])}$.`
      };
    },
    function factoriserDabord(r) {
      const b = r.ent(1, 10), carres = r.oui();
      if (carres) return {
        enonce: T`Résous l'équation : $x^2-${b * b}=0$`,
        attendu: { type: "solutions", valeur: `${b};${-b}`, erreurs: [er(String(b), T`Deux nombres ont pour carré ${b * b} : $${b}$ et $${-b}$.`)] },
        indices: [T`Factorise d'abord : $x^2-${b * b}=(x-${b})(x+${b})$.`, "Puis applique la règle du produit nul."],
        correction: T`$(x-${b})(x+${b})=0$, donc $S=${texEnsemble([Q(-b), Q(b)])}$.`
      };
      const k = r.nz(-9, 9);
      return {
        enonce: T`Résous l'équation : $${texPoly({ 2: 1, 1: k })}=0$`,
        attendu: { type: "solutions", valeur: `0;${-k}`, erreurs: [er(String(-k), T`Factorise par $x$ : $x(${affine(1, k)})=0$. Le facteur $x$ donne aussi une solution.`), er(`0;${k}`, "Attention au signe de la seconde solution.")] },
        indices: [T`Factorise d'abord par $x$.`, T`$x(${affine(1, k)})=0$.`],
        correction: T`$x(${affine(1, k)})=0$, donc $S=${texEnsemble([Q(0), Q(-k)])}$.`
      };
    }
  ],
  flash(r) {
    const p = r.nz(-7, 7), q = r.nz(-7, 7);
    if (p === q || p === -q) return this.flash(r);
    return { enonce: T`Solutions de $${facteurTex(1, -p)}${facteurTex(1, -q)}=0$ :`, attendu: { type: "solutions", valeur: `${p};${q}`, erreurs: [er(`${-p};${-q}`, "Attention au signe.")] }, correction: T`$S=${texEnsemble([Q(p), Q(q)])}$` };
  }
},
/* ===================================================================== 9. Inéquations */
{
  id: "inequations", num: 9, titre: "Résoudre une inéquation du premier degré", court: "Inéquations",
  bo: "Résoudre une inéquation du premier degré ; écrire l'ensemble des solutions sous forme d'intervalle. (Programme de seconde ; à reprendre en première pendant les années de transition.)",
  prerequis: ["equations"],
  fiche: {
    essentiel: [
      "Mêmes règles que pour les équations, sauf une :",
      T`quand on multiplie ou divise par un nombre <strong>négatif</strong>, on <strong>change le sens</strong> de l'inégalité.`,
      T`$x<3$ s'écrit $x\in\left]-\infty\,;3\right[$ ; $x\geqslant3$ s'écrit $x\in\left[3\,;+\infty\right[$.`,
      T`Crochet fermé si la borne est comprise ($\leqslant$, $\geqslant$) ; toujours ouvert du côté de l'infini.`
    ],
    methode: [
      "Regroupe les x d'un côté et les nombres de l'autre.",
      "Divise par le coefficient de x : s'il est négatif, retourne le signe de l'inégalité.",
      "Écris l'ensemble des solutions sous forme d'intervalle.",
      "Vérifie avec une valeur facile de l'intervalle."
    ],
    piege: T`$-2x<6$ donne $x>-3$ : on divise par $-2$, un nombre négatif, donc le sens change.`
  },
  exemple: {
    enonce: T`Résoudre $3-2x\geqslant7$.`,
    etapes: [
      T`On soustrait 3 : $-2x\geqslant4$.`,
      T`On divise par $-2$, qui est négatif : le sens change. $x\leqslant-2$.`,
      T`$S=\left]-\infty\,;-2\right]$ (crochet fermé : $-2$ est solution).`,
      T`Vérification avec $x=-3$ : $3-2\times(-3)=9\geqslant7$. ✓`
    ]
  },
  guide(r) {
    const a = r.choix([-5, -4, -3, -2]), b = r.nz(-9, 9), s = r.nz(-6, 6), c = a * s + b, op = r.choix(["<", "<=", ">", ">="]);
    const fin = inverseOp[op];
    return {
      enonce: T`On veut résoudre $${affine(a, b)}${opTex[op]}${c}$.`,
      etapes: [
        { consigne: T`On isole le terme en $x$ : $${a}x${opTex[op]}\square$. Quel est le nombre de droite ?`, attendu: N(String(c - b), "fini", [er(String(c + b), "Attention au signe : on fait la même opération des deux côtés.")]), indice: T`$${c}-${par(b)}$.` },
        { consigne: T`On divise les deux membres par $${a}$. Que devient l'inégalité ?`, attendu: { type: "qcm", choix: ["Elle garde son sens", "Elle change de sens"], valeur: 1, erreurs: [{ valeur: 0, msg: T`$${a}$ est négatif : quand on divise par un nombre négatif, le sens change.` }] }, indice: T`$${a}$ est-il positif ou négatif ?` },
        { consigne: T`Quelle est la borne ? ($x\;${opTex[fin]}\;\square$)`, attendu: N(String(s), "fini", [er(String(-s), "Attention au signe : divise " + (c - b) + " par " + a + ".")]), indice: T`$\frac{${c - b}}{${a}}$.` },
        { consigne: "Écris l'ensemble des solutions.", attendu: { type: "intervalle", valeur: intervalleDe(fin, Q(s)), erreurs: [{ valeur: intervalleDe(op, Q(s)), msg: "Le sens a changé : l'intervalle part dans l'autre direction." }] }, indice: T`$x${opTex[fin]}${s}$ : ${fin[0] === "<" ? "de −∞ jusqu'à " + s : "de " + s + " jusqu'à +∞"}.` }
      ]
    };
  },
  exos: [
    function simple(r) {
      const a = r.choix([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7]), b = r.nz(-12, 12), op = r.choix(["<", "<=", ">", ">="]);
      const s = r.oui(.75) ? Q(r.nz(-8, 8)) : Q(r.nz(-9, 9), Math.abs(a)), c = qAdd(qMul(Q(a), s), Q(b));
      if (!qEnt(c)) return simple(r);
      const fin = a < 0 ? inverseOp[op] : op;
      return {
        enonce: T`Résous l'inéquation : $${affine(a, b)}${opTex[op]}${c.n}$`,
        attendu: { type: "intervalle", valeur: intervalleDe(fin, s), erreurs: [a < 0 ? { valeur: intervalleDe(op, s), msg: T`Tu as divisé par $${a}$, un nombre négatif : il faut changer le sens de l'inégalité.` } : { valeur: intervalleDe(inverseOp[op], s), msg: `On divise par ${a}, un nombre positif : le sens de l'inégalité ne change pas.` }] },
        indices: [T`Isole $${a}x$ : $${a}x${opTex[op]}${c.n - b}$.`, `Divise par ${a}${a < 0 ? ", qui est négatif : le sens change" : ", qui est positif : le sens reste le même"}.`, T`$x${opTex[fin]}${texQ(s)}$.`],
        correction: T`$${a}x${opTex[op]}${c.n - b}$, donc $x${opTex[fin]}${texQ(s)}$ : $S=${texIntervalle(intervalleDe(fin, s))}$.`
      };
    },
    function deuxCotes(r) {
      const a = r.nz(-6, 7), c = r.nz(-6, 7), b = r.nz(-10, 10), op = r.choix(["<", "<=", ">", ">="]);
      if (a === c) return deuxCotes(r);
      const k = a - c, s = Q(r.nz(-7, 7)), d = qAdd(qMul(Q(k), s), Q(b)).n;
      const fin = k < 0 ? inverseOp[op] : op;
      return {
        enonce: T`Résous l'inéquation : $${affine(a, b)}${opTex[op]}${affine(c, d)}$`,
        attendu: { type: "intervalle", valeur: intervalleDe(fin, s), erreurs: [k < 0 ? { valeur: intervalleDe(op, s), msg: T`Le coefficient de $x$, $${k}$, est négatif : en divisant, il faut changer le sens.` } : { valeur: intervalleDe(inverseOp[op], s), msg: T`Le coefficient de $x$, $${k}$, est positif : le sens ne change pas.` }] },
        indices: [T`Regroupe les $x$ à gauche : $${mono(k, 1)}${opTex[op]}${d - b}$.`, `Divise par ${k}${k < 0 ? " (négatif : le sens change)" : " (positif : le sens reste)"}.`],
        correction: T`$${mono(k, 1)}${opTex[op]}${d - b}$, donc $x${opTex[fin]}${texQ(s)}$ : $S=${texIntervalle(intervalleDe(fin, s))}$.`
      };
    }
  ],
  flash(r) {
    const s = r.nz(-8, 8), b = r.nz(-6, 6), op = r.choix(["<", "<=", ">", ">="]);
    return { enonce: T`Solutions de $x${b > 0 ? "+" : ""}${b}${opTex[op]}${s + b}$ :`, attendu: { type: "intervalle", valeur: intervalleDe(op, Q(s)) }, correction: T`$S=${texIntervalle(intervalleDe(op, Q(s)))}$` };
  }
}
];

const capParId = id => CAPACITES.find(c => c.id === id);
