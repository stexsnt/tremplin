"use strict";
/* Première spécialité : « Suites numériques » et « Second degré » (programme d'enseignement de spécialité
   de mathématiques de première générale). Même format que capacites.js. Les QCM passent par qcm() (automatismes.js).
   Les réponses avec exponentielle, cosinus ou racine carrée utilisent les types « fonction » et « reel » du moteur. */

const FN = (valeur, erreurs = [], extra = {}) => ({ type: "fonction", valeur, erreurs, ...extra });
const RE = (valeur, erreurs = [], extra = {}) => ({ type: "reel", valeur, erreurs, ...extra });
const EN = (valeur, forme, erreurs = [], extra = {}) => E(valeur, forme, erreurs, { lettre: "n", ...extra });
const polyN = c => texPoly(c, "n");
/* u_{n+1} = p u_n + q */
const recT = (p, q, u = "u") => T`${u}_{n+1}=${p === 1 ? "" : p === -1 ? "-" : p}${u}_n${q ? (q < 0 ? "-" : "+") + Math.abs(q) : ""}`;
/* (x − k) pour les formes factorisées */
const facX = k => k === 0 ? "x" : T`\left(${affine(1, -k)}\right)`;
const coefT = a => a === 1 ? "" : a === -1 ? "-" : String(a);
const trinome = (a, b, c) => texPoly({ 2: a, 1: b, 0: c });
const SOL = (valeur, erreurs = []) => ({ type: "solutions", valeur, erreurs });
const INT = (valeur, erreurs = []) => ({ type: "intervalle", valeur, erreurs });

DOMAINES.push({
  id: "suites", niveau: "Première", titre: "Suites numériques",
  resume: "Calculer des termes, reconnaître une suite arithmétique ou géométrique, sommer, étudier le sens de variation.",
  capacites: ["suites-calcul", "suites-arith", "suites-geo", "suites-sens"]
}, {
  id: "second-degre", niveau: "Première", titre: "Second degré",
  resume: "Discriminant, forme canonique et sommet, factorisation, signe d'un trinôme et inéquations.",
  capacites: ["discriminant", "forme-canonique", "factorisation-trinome", "signe-trinome"]
});

CAPACITES.push(
/* ===================================================================== 34. Termes d'une suite */
{
  id: "suites-calcul", num: 34, titre: "Calculer les termes d'une suite", court: "Termes",
  bo: "Modes de génération d'une suite numérique : définition explicite, définition par une relation de récurrence. Calculer des termes.",
  prerequis: ["fractions"],
  fiche: {
    essentiel: [
      T`Une <strong>suite</strong> $(u_n)$ associe à chaque entier naturel $n$ un nombre $u_n$, appelé terme de rang $n$.`,
      T`<strong>Forme explicite</strong> : $u_n=f(n)$. On calcule directement n'importe quel terme, par exemple $u_n=n^2+1$ donne $u_{10}=101$.`,
      T`<strong>Récurrence</strong> : on donne le premier terme et une relation $u_{n+1}=f(u_n)$. Chaque terme se calcule à partir du précédent.`
    ],
    methode: [
      T`Forme explicite : remplace $n$ par le rang demandé, avec des parenthèses.`,
      T`Récurrence : calcule les termes un par un, $u_1$ à partir de $u_0$, puis $u_2$ à partir de $u_1$, etc.`,
      T`Pour écrire $u_{n+1}$ quand $u_n=f(n)$, remplace <em>chaque</em> $n$ par $n+1$.`
    ],
    piege: T`$u_{n+1}$ n'est pas $u_n+1$ : avec $u_n=3n$, on a $u_{n+1}=3(n+1)=3n+3$, et non $3n+1$.`
  },
  exemple: {
    enonce: T`On donne $u_0=2$ et $u_{n+1}=3u_n-1$. Calculer $u_3$.`,
    etapes: [T`$u_1=3\times2-1=5$`, T`$u_2=3\times5-1=14$`, T`$u_3=3\times14-1=41$`]
  },
  guide(r) {
    const u0 = r.ent(-3, 4), p = r.choix([2, 3, -2]), q = r.nz(-4, 4), u1 = p * u0 + q, u2 = p * u1 + q, u3 = p * u2 + q;
    return {
      enonce: T`On donne $u_0=${u0}$ et $${recT(p, q)}$. On cherche $u_3$.`,
      etapes: [
        { consigne: T`Calcule $u_1$ (remplace $u_n$ par $u_0=${u0}$).`, attendu: N(String(u1)), indice: T`$u_1=${p}\times${par(u0)}${q < 0 ? "-" : "+"}${Math.abs(q)}$` },
        { consigne: T`Calcule $u_2$ à partir de $u_1=${u1}$.`, attendu: N(String(u2)), indice: T`$u_2=${p}\times${par(u1)}${q < 0 ? "-" : "+"}${Math.abs(q)}$` },
        { consigne: T`Calcule enfin $u_3$.`, attendu: N(String(u3), "fini", [er(String(u2), "Ça, c'est u₂ : il faut encore une étape.")]), indice: T`$u_3=${p}\times${par(u2)}${q < 0 ? "-" : "+"}${Math.abs(q)}$` }
      ]
    };
  },
  exos: [
    function explicite(r) {
      const a = r.nz(-3, 3), b = r.ent(-6, 6), c = r.ent(-9, 9), k = r.ent(2, 9), v = a * k * k + b * k + c;
      return {
        enonce: T`La suite $(u_n)$ est définie par $u_n=${polyN({ 2: a, 1: b, 0: c })}$. Calcule $u_{${k}}$.`,
        attendu: N(String(v), "fini", [er(String(a * (k - 1) ** 2 + b * (k - 1) + c), T`Ça, c'est $u_{${k - 1}}$ : remplace $n$ par ${k}.`), er(String(a * 2 * k + b * k + c), "Le carré de n, ce n'est pas 2 × n.")]),
        indices: [T`Remplace chaque $n$ par $${k}$.`, T`$u_{${k}}=${a === 1 ? "" : a === -1 ? "-" : a + T`\times`}${k}^2${b ? (b < 0 ? "-" : "+") + T`${Math.abs(b)}\times${k}` : ""}${c ? (c < 0 ? "-" : "+") + Math.abs(c) : ""}$`],
        correction: T`$u_{${k}}=${a === 1 ? "" : a === -1 ? "-" : a + T`\times`}${k * k}${b ? (b < 0 ? "-" : "+") + Math.abs(b * k) : ""}${c ? (c < 0 ? "-" : "+") + Math.abs(c) : ""}=${v}$`
      };
    },
    function recurrence(r) {
      const u0 = r.ent(-4, 5), p = r.choix([2, -1, 3, -2, 1]), q = r.nz(-5, 5), t = [u0];
      for (let i = 0; i < 3; i++) t.push(p * t[i] + q);
      return {
        enonce: T`On donne $u_0=${u0}$ et, pour tout entier $n$, $${recT(p, q)}$. Calcule $u_3$.`,
        attendu: N(String(t[3]), "fini", [er(String(t[2]), "Ça, c'est u₂ : compte bien les étapes depuis u₀."), er(String(p * 3 + q), "La relation s'applique au terme précédent, pas au rang n.")]),
        indices: ["Calcule u₁, puis u₂, puis u₃, chacun à partir du précédent.", T`$u_1=${t[1]}$ et $u_2=${t[2]}$.`],
        correction: T`$u_1=${t[1]}$, $u_2=${t[2]}$, $u_3=${t[3]}$.`
      };
    },
    function suivant(r) {
      const a = r.nz(-6, 6), b = r.ent(-9, 9), sq = r.oui(.4);
      if (sq) {
        const c = r.ent(-5, 5);
        return {
          enonce: T`On donne $u_n=n^2${c ? (c < 0 ? "-" : "+") + Math.abs(c) : ""}$. Exprime $u_{n+1}$ en fonction de $n$, sous forme développée et réduite.`,
          attendu: EN(polyN({ 2: 1, 1: 2, 0: 1 + c }), "developpee", [er(polyN({ 2: 1, 0: c + 1 }), T`$u_{n+1}$ n'est pas $u_n+1$ : remplace $n$ par $(n+1)$.`), er(polyN({ 2: 1, 0: 1 + c }), T`$(n+1)^2=n^2+2n+1$ : n'oublie pas le double produit.`)]),
          indices: [T`$u_{n+1}=(n+1)^2${c ? (c < 0 ? "-" : "+") + Math.abs(c) : ""}$`, T`$(n+1)^2=n^2+2n+1$`],
          correction: T`$u_{n+1}=(n+1)^2${c ? (c < 0 ? "-" : "+") + Math.abs(c) : ""}=${polyN({ 2: 1, 1: 2, 0: 1 + c })}$`
        };
      }
      return {
        enonce: T`On donne $u_n=${polyN({ 1: a, 0: b })}$. Exprime $u_{n+1}$ en fonction de $n$, sous forme réduite.`,
        attendu: EN(polyN({ 1: a, 0: a + b }), "developpee", [er(polyN({ 1: a, 0: b + 1 }), T`$u_{n+1}$ n'est pas $u_n+1$ : remplace $n$ par $(n+1)$.`)]),
        indices: [T`$u_{n+1}=${a === 1 ? "" : a === -1 ? "-" : a}(n+1)${b ? (b < 0 ? "-" : "+") + Math.abs(b) : ""}$`, "Développe, puis réduis."],
        correction: T`$u_{n+1}=${a === 1 ? "" : a === -1 ? "-" : a}(n+1)${b ? (b < 0 ? "-" : "+") + Math.abs(b) : ""}=${polyN({ 1: a, 0: a + b })}$`
      };
    },
    function rang(r) {
      const a = r.choix([2, 3, 4, 5, -2, -3]), b = r.ent(-10, 10), n = r.ent(4, 30), v = a * n + b;
      return {
        enonce: T`La suite $(u_n)$ est définie par $u_n=${polyN({ 1: a, 0: b })}$. Pour quel entier $n$ a-t-on $u_n=${v}$ ?`,
        attendu: N(String(n), "fini", [er(String(a * v + b), "On cherche le rang n, pas la valeur d'un terme.")], { prefixe: "n=" }),
        indices: [T`Résous l'équation $${polyN({ 1: a, 0: b })}=${v}$.`],
        correction: T`$${polyN({ 1: a, 0: b })}=${v}\iff ${a}n=${v - b}\iff n=${n}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 35. Suites arithmétiques */
{
  id: "suites-arith", num: 35, titre: "Suites arithmétiques", court: "Arithmétiques",
  bo: "Suites arithmétiques : exemples, définition, calcul du terme général. Somme des termes consécutifs ; somme 1 + 2 + … + n. Lien avec l'évolution linéaire.",
  prerequis: ["suites-calcul"],
  fiche: {
    essentiel: [
      T`$(u_n)$ est <strong>arithmétique de raison $r$</strong> si on passe d'un terme au suivant en ajoutant toujours $r$ : $u_{n+1}=u_n+r$.`,
      T`Terme général : $u_n=u_0+nr$, et plus généralement $u_n=u_p+(n-p)r$.`,
      T`$1+2+\dots+n=\frac{n(n+1)}{2}$. Somme de termes consécutifs : (nombre de termes) $\times\frac{\text{premier}+\text{dernier}}{2}$.`,
      T`Si $r>0$ la suite est croissante, si $r<0$ elle est décroissante. Ses points sont alignés : croissance <strong>linéaire</strong>.`
    ],
    methode: [
      T`Pour trouver la raison à partir de deux termes : $r=\frac{u_n-u_p}{n-p}$.`,
      T`Pour reconnaître une suite arithmétique, calcule $u_{n+1}-u_n$ : il doit être constant.`,
      T`Compte les termes d'une somme : de $u_0$ à $u_n$, il y en a $n+1$.`
    ],
    piege: T`Si la suite commence à $u_0$, alors $u_n=u_0+nr$. Si elle commence à $u_1$, alors $u_n=u_1+(n-1)r$ : attention au premier rang.`
  },
  exemple: {
    enonce: T`$(u_n)$ est arithmétique, $u_4=17$ et $u_9=42$. Calculer la raison, puis $u_0$.`,
    etapes: [T`De $u_4$ à $u_9$ on ajoute 5 fois la raison : $5r=42-17=25$, donc $r=5$.`, T`$u_4=u_0+4r$, donc $u_0=17-20=-3$.`, T`Terme général : $u_n=-3+5n$.`]
  },
  guide(r) {
    const p = r.ent(1, 4), d = r.ent(2, 5), rr = r.nz(-6, 7), u0 = r.ent(-10, 10), up = u0 + p * rr, uq = u0 + (p + d) * rr;
    return {
      enonce: T`$(u_n)$ est arithmétique, avec $u_{${p}}=${up}$ et $u_{${p + d}}=${uq}$. On cherche $u_0$ et le terme général.`,
      etapes: [
        { consigne: T`Combien de fois ajoute-t-on la raison pour passer de $u_{${p}}$ à $u_{${p + d}}$ ?`, attendu: N(String(d)), indice: `${p + d} − ${p}` },
        { consigne: T`Calcule la raison $r$.`, attendu: N(String(rr), "fini", [er(String(uq - up), `Ça fait ${d} fois la raison : divise par ${d}.`)]), indice: T`$${d}r=${uq}-${par(up)}$` },
        { consigne: T`Calcule $u_0$.`, attendu: N(String(u0)), indice: T`$u_{${p}}=u_0+${p === 1 ? "" : p}r$` },
        { consigne: T`Donne $u_n$ en fonction de $n$.`, attendu: EN(polyN({ 1: rr, 0: u0 }), "developpee", [er(polyN({ 1: u0, 0: rr }), "La raison multiplie n ; u₀ est le terme constant.")]), indice: T`$u_n=u_0+nr$` }
      ]
    };
  },
  exos: [
    function terme(r) {
      const u0 = r.ent(-20, 20), rr = r.nz(-9, 9), n = r.ent(10, 60);
      return {
        enonce: T`$(u_n)$ est arithmétique de premier terme $u_0=${u0}$ et de raison $${rr}$. Calcule $u_{${n}}$.`,
        attendu: N(String(u0 + n * rr), "fini", [er(String(u0 + (n - 1) * rr), T`La suite commence à $u_0$ : $u_{${n}}=u_0+${n === 1 ? "" : n}r$.`), er(String(u0 * n + rr), "C'est la raison qu'on multiplie par n, pas u₀.")]),
        indices: [T`$u_n=u_0+nr$`],
        correction: T`$u_{${n}}=${u0}${rr < 0 ? "-" : "+"}${n}\times${Math.abs(rr)}=${u0 + n * rr}$`
      };
    },
    function raison(r) {
      const p = r.ent(1, 6), d = r.ent(2, 8), rr = r.nz(-8, 8), up = r.ent(-20, 30), uq = up + d * rr;
      return {
        enonce: T`$(u_n)$ est arithmétique, avec $u_{${p}}=${up}$ et $u_{${p + d}}=${uq}$. Quelle est sa raison ?`,
        attendu: N(String(rr), "fini", [er(String(uq - up), `Entre ces deux termes, on ajoute ${d} fois la raison.`), er(String(-rr), "Calcule le terme d'arrivée moins le terme de départ.")], { prefixe: "r=" }),
        indices: [T`$u_{${p + d}}=u_{${p}}+${d === 1 ? "" : d}r$`],
        correction: T`$${d}r=${uq}-${par(up)}=${uq - up}$ donc $r=${rr}$.`
      };
    },
    function sommeEntiers(r) {
      const n = r.choix([20, 30, 40, 50, 60, 80, 99, 100, 200]);
      return {
        enonce: T`Calcule $S=1+2+3+\dots+${n}$.`,
        attendu: N(String(n * (n + 1) / 2), "fini", [er(String(n * n / 2), T`La formule est $\frac{n(n+1)}{2}$.`), er(String(n * (n + 1)), "N'oublie pas de diviser par 2.")]),
        indices: [T`$1+2+\dots+n=\frac{n(n+1)}{2}$`],
        correction: T`$S=\frac{${n}\times${n + 1}}{2}=${n * (n + 1) / 2}$`
      };
    },
    function sommeTermes(r) {
      const u0 = r.ent(1, 12), rr = r.ent(2, 6), n = r.ent(9, 20), un = u0 + n * rr, s = (n + 1) * (u0 + un) / 2;
      return {
        enonce: T`$(u_n)$ est arithmétique, $u_0=${u0}$ et de raison $${rr}$. Calcule $S=u_0+u_1+\dots+u_{${n}}$.`,
        attendu: N(String(s), "fini", [er(String(n * (u0 + un) / 2), T`De $u_0$ à $u_{${n}}$ il y a ${n + 1} termes, pas ${n}.`)]),
        indices: [T`$u_{${n}}=${un}$.`, T`$S=(\text{nombre de termes})\times\frac{u_0+u_{${n}}}{2}$, avec ${n + 1} termes.`],
        correction: T`$u_{${n}}=${u0}+${n}\times${rr}=${un}$ et $S=${n + 1}\times\frac{${u0}+${un}}{2}=${s}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 36. Suites géométriques */
{
  id: "suites-geo", num: 36, titre: "Suites géométriques", court: "Géométriques",
  bo: "Suites géométriques : exemples, définition, calcul du terme général. Somme 1 + q + … + qⁿ. Lien avec l'évolution exponentielle (taux d'évolution constant).",
  prerequis: ["suites-calcul", "puissances"],
  fiche: {
    essentiel: [
      T`$(u_n)$ est <strong>géométrique de raison $q$</strong> si on passe d'un terme au suivant en multipliant toujours par $q$ : $u_{n+1}=q\,u_n$.`,
      T`Terme général : $u_n=u_0\times q^n$, et plus généralement $u_n=u_p\times q^{n-p}$.`,
      T`Pour $q\neq1$ : $1+q+q^2+\dots+q^n=\frac{1-q^{n+1}}{1-q}$.`,
      T`Une évolution de $t\,\%$ par période multiplie par $1+\frac{t}{100}$ : c'est une suite géométrique de raison $q=1+\frac{t}{100}$.`
    ],
    methode: [
      T`Raison à partir de deux termes consécutifs : $q=\frac{u_{n+1}}{u_n}$.`,
      T`Pour reconnaître une suite géométrique, calcule $\frac{u_{n+1}}{u_n}$ : il doit être constant.`,
      "Une baisse de 20 % multiplie par 0,8 ; une hausse de 3 % multiplie par 1,03."
    ],
    piege: T`$u_0\times q^n$ n'est pas $(u_0\times q)^n$ : seul $q$ est élevé à la puissance $n$.`
  },
  exemple: {
    enonce: T`Un capital de 2 000 € est placé à 3 % par an. On note $C_n$ le capital après $n$ années.`,
    etapes: [T`Chaque année le capital est multiplié par $1{,}03$ : $(C_n)$ est géométrique de raison $1{,}03$.`, T`$C_n=2000\times1{,}03^n$.`, T`Après 10 ans : $C_{10}=2000\times1{,}03^{10}\approx2687{,}83$ €.`]
  },
  guide(r) {
    const u0 = r.choix([1, 2, 3, 5, -2]), q = r.choix([2, 3, -2]), n = r.ent(3, 5);
    return {
      enonce: T`$(u_n)$ est géométrique, $u_0=${u0}$ et $u_1=${u0 * q}$. On cherche $u_{${n}}$.`,
      etapes: [
        { consigne: "Calcule la raison q.", attendu: N(String(q), "fini", [er(String(u0 * q - u0), "Ça, c'est une différence : pour une suite géométrique, on divise.")]), indice: T`$q=\frac{u_1}{u_0}$` },
        { consigne: T`Calcule $${par(q)}^{${n}}$.`, attendu: N(String(q ** n), "fini", [er(String(q * n), `Une puissance n'est pas un produit par ${n}.`)]), indice: `${n} facteurs égaux à ${q}.` },
        { consigne: T`Calcule $u_{${n}}=u_0\times q^{${n}}$.`, attendu: N(String(u0 * q ** n)), indice: T`$${u0}\times${par(q ** n)}$` }
      ]
    };
  },
  exos: [
    function terme(r) {
      const u0 = r.choix([1, 2, 3, 4, 5, -1, -3]), q = r.choix([2, 3, -2, -3, 2, Q(1, 2)]), n = typeof q === "number" ? r.ent(3, 6) : r.ent(2, 5);
      const qq = typeof q === "number" ? Q(q) : q, v = qMul(Q(u0), qPow(qq, n));
      return {
        enonce: T`$(u_n)$ est géométrique de premier terme $u_0=${u0}$ et de raison $${texQ(qq)}$. Calcule $u_{${n}}$.`,
        attendu: N(texQ(v), "irreductible", [er(texQ(qMul(Q(u0), qPow(qq, n - 1))), T`La suite commence à $u_0$ : $u_{${n}}=u_0\times q^{${n}}$.`), er(texQ(qAdd(Q(u0), qMul(qq, Q(n)))), "Pour une suite géométrique on multiplie par q, on n'ajoute pas.")]),
        indices: [T`$u_n=u_0\times q^n$`],
        correction: T`$u_{${n}}=${u0}\times${typeof q === "number" ? par(q) : T`\left(${texQ(qq)}\right)`}^{${n}}=${texQ(v)}$`
      };
    },
    function raison(r) {
      const u = r.choix([2, 3, 4, 5, 6, 8, -4]), q = r.choix([Q(2), Q(3), Q(-2), Q(1, 2), Q(3, 2), Q(-1, 2)]), u1 = qMul(Q(u), q);
      if (!qEnt(u1)) return raison(r);
      return {
        enonce: T`$(u_n)$ est géométrique, avec $u_5=${u}$ et $u_6=${texQ(u1)}$. Quelle est sa raison ?`,
        attendu: N(texQ(q), "irreductible", [er(texQ(qSub(u1, Q(u))), "Ça, c'est une différence : pour une suite géométrique, q est un quotient."), er(texQ(qDiv(Q(u), u1)), "C'est u₆ divisé par u₅, pas l'inverse.")], { prefixe: "q=" }),
        indices: [T`$q=\frac{u_6}{u_5}$`],
        correction: T`$q=\frac{${texQ(u1)}}{${u}}=${texQ(q)}$`
      };
    },
    function evolution(r) {
      const t = r.choix([2, 3, 4, 5, 8, 10, 12, 15, 20, 25]);
      const [quoi, verbe] = r.choix([["Une population", "augmente"], ["Le prix d'un abonnement", "augmente"], ["La valeur d'une voiture", "baisse"], ["Le nombre d'abonnés d'un journal", "baisse"]]);
      const hausse = verbe === "augmente", q = Q(100 + (hausse ? t : -t), 100);
      return {
        enonce: `${quoi} ${verbe} de ${t} % chaque année. On note u<sub>n</sub> la valeur après n années : (u<sub>n</sub>) est géométrique. Quelle est sa raison ?`,
        attendu: N(texDec(q), "fini", [er(texDec(Q(t, 100)), `${hausse ? "Ajouter" : "Retirer"} ${t} %, c'est multiplier par 1 ${hausse ? "+" : "−"} ${t}/100 : la raison est proche de 1.`), er(texDec(Q(100 + (hausse ? -t : t), 100)), hausse ? "Une hausse multiplie par un nombre plus grand que 1." : "Une baisse multiplie par un nombre plus petit que 1.")], { prefixe: "q=" }),
        indices: [hausse ? T`Une hausse de $t\,\%$ multiplie par $1+\frac{t}{100}$.` : T`Une baisse de $t\,\%$ multiplie par $1-\frac{t}{100}$.`],
        correction: T`$q=1${hausse ? "+" : "-"}\frac{${t}}{100}=${texDec(q)}$`
      };
    },
    function somme(r) {
      const q = r.choix([2, 3, 2]), n = q === 2 ? r.ent(5, 10) : r.ent(4, 6), s = (q ** (n + 1) - 1) / (q - 1);
      return {
        enonce: T`Calcule $S=1+${q}+${q}^2+\dots+${q}^{${n}}$.`,
        attendu: N(String(s), "fini", [er(String((q ** n - 1) / (q - 1)), T`De $${q}^0$ à $${q}^{${n}}$ il y a ${n + 1} termes : l'exposant en haut est ${n + 1}.`)]),
        indices: [T`$1+q+\dots+q^n=\frac{1-q^{n+1}}{1-q}$`, T`$S=\frac{1-${q}^{${n + 1}}}{1-${q}}$`],
        correction: T`$S=\frac{1-${q}^{${n + 1}}}{1-${q}}=\frac{${1 - q ** (n + 1)}}{${1 - q}}=${s}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 37. Sens de variation */
{
  id: "suites-sens", num: 37, titre: "Sens de variation d'une suite", court: "Variations",
  bo: "Sens de variation d'une suite. Étudier le signe de u(n+1) − u(n). Sens de variation d'une suite arithmétique, d'une suite géométrique de premier terme positif.",
  prerequis: ["suites-arith", "suites-geo"],
  fiche: {
    essentiel: [
      T`$(u_n)$ est <strong>croissante</strong> si $u_{n+1}\geqslant u_n$ pour tout $n$, <strong>décroissante</strong> si $u_{n+1}\leqslant u_n$ pour tout $n$.`,
      T`Méthode générale : étudier le <strong>signe de $u_{n+1}-u_n$</strong>.`,
      T`Arithmétique de raison $r$ : croissante si $r>0$, décroissante si $r<0$.`,
      T`Géométrique de raison $q>0$ et $u_0>0$ : croissante si $q>1$, décroissante si $0<q<1$.`
    ],
    methode: [
      T`Calcule $u_{n+1}-u_n$, simplifie, puis cherche son signe pour $n\geqslant0$.`,
      T`Si $u_n=f(n)$ et $f$ est croissante sur $[0\,;+\infty[$, alors $(u_n)$ est croissante.`,
      "Calculer les premiers termes donne une idée, mais ne prouve rien."
    ],
    piege: T`Avec $q<0$, une suite géométrique change de signe à chaque terme : elle n'est ni croissante ni décroissante.`
  },
  exemple: {
    enonce: T`Étudier le sens de variation de $u_n=n^2+3n$.`,
    etapes: [T`$u_{n+1}=(n+1)^2+3(n+1)=n^2+5n+4$.`, T`$u_{n+1}-u_n=2n+4$.`, T`Pour $n\geqslant0$, $2n+4>0$ : la suite est croissante.`]
  },
  guide(r) {
    const b = r.ent(-1, 6), c = r.ent(-5, 5);
    return {
      enonce: T`On étudie le sens de variation de $u_n=${polyN({ 2: 1, 1: b, 0: c })}$.`,
      etapes: [
        { consigne: T`Exprime $u_{n+1}$ sous forme développée réduite.`, attendu: EN(polyN({ 2: 1, 1: 2 + b, 0: 1 + b + c }), "developpee"), indice: T`$u_{n+1}=(n+1)^2${b ? (b < 0 ? "-" : "+") + (Math.abs(b) === 1 ? "" : Math.abs(b)) + "(n+1)" : ""}${c ? (c < 0 ? "-" : "+") + Math.abs(c) : ""}$` },
        { consigne: T`Calcule $u_{n+1}-u_n$.`, attendu: EN(polyN({ 1: 2, 0: 1 + b }), "developpee", [er(polyN({ 1: 2, 0: b }), T`Attention au $+1$ de $(n+1)^2=n^2+2n+1$.`)]), indice: "Les termes en n² s'éliminent." },
        { consigne: T`Pour $n\geqslant0$, quel est le signe de $u_{n+1}-u_n$ ? Conclus.`, attendu: qcm(r, "Positif : la suite est croissante", [["Négatif : la suite est décroissante", T`Pour $n\geqslant0$, $${polyN({ 1: 2, 0: 1 + b })}\geqslant${1 + b}$.`], ["Le signe change : la suite n'est pas monotone", "Regarde la valeur pour n = 0 : l'expression ne fait qu'augmenter ensuite."]]), indice: T`Que vaut $${polyN({ 1: 2, 0: 1 + b })}$ pour $n=0$ ?` }
      ]
    };
  },
  exos: [
    function difference(r) {
      const a = r.nz(-3, 3), b = r.ent(-6, 6), c = r.ent(-9, 9);
      return {
        enonce: T`On donne $u_n=${polyN({ 2: a, 1: b, 0: c })}$. Exprime $u_{n+1}-u_n$ en fonction de $n$.`,
        attendu: EN(polyN({ 1: 2 * a, 0: a + b }), "developpee", [er(polyN({ 1: 2 * a, 0: b }), T`Développe bien $(n+1)^2=n^2+2n+1$ : il reste un terme constant.`)]),
        indices: [T`$u_{n+1}=${a === 1 ? "" : a === -1 ? "-" : a}(n+1)^2${b ? (b < 0 ? "-" : "+") + (Math.abs(b) === 1 ? "" : Math.abs(b)) + "(n+1)" : ""}${c ? (c < 0 ? "-" : "+") + Math.abs(c) : ""}$`, "Développe, puis soustrais u(n) : les termes en n² disparaissent."],
        correction: T`$u_{n+1}=${polyN({ 2: a, 1: 2 * a + b, 0: a + b + c })}$, donc $u_{n+1}-u_n=${polyN({ 1: 2 * a, 0: a + b })}$.`
      };
    },
    function arithGeo(r) {
      const cas = r.ent(0, 3);
      if (cas < 2) {
        const u0 = r.ent(-10, 10), rr = r.nz(-6, 6);
        const bonne = rr > 0 ? "Croissante" : "Décroissante";
        return {
          enonce: T`La suite $(u_n)$ est définie par $u_n=${polyN({ 1: rr, 0: u0 })}$. Quel est son sens de variation ?`,
          attendu: qcm(r, bonne, [[rr > 0 ? "Décroissante" : "Croissante", `C'est une suite arithmétique de raison ${rr} : ${rr > 0 ? "on ajoute un nombre positif" : "on ajoute un nombre négatif"} à chaque rang.`], ["Ni croissante ni décroissante", "Une suite arithmétique de raison non nulle est toujours monotone."]]),
          indices: [T`$u_{n+1}-u_n=${rr}$.`],
          correction: T`$(u_n)$ est arithmétique de raison $${rr}${rr > 0 ? ">" : "<"}0$ : elle est ${bonne.toLowerCase()}.`
        };
      }
      const u0 = r.choix([1, 2, 5, 10, 100]), q = r.choix([Q(2), Q(3), Q(1, 2), Q(1, 3), Q(9, 10), Q(105, 100), Q(-2)]);
      const v = qVal(q), bonne = v < 0 ? "Ni croissante ni décroissante" : v > 1 ? "Croissante" : "Décroissante";
      const fausses = ["Croissante", "Décroissante", "Ni croissante ni décroissante"].filter(x => x !== bonne).map(x => [x, v < 0 ? "Avec une raison négative, les termes changent de signe à chaque rang." : v > 1 ? "Multiplier un nombre positif par q > 1 l'agrandit." : "Multiplier un nombre positif par 0 < q < 1 le diminue."]);
      return {
        enonce: T`$(u_n)$ est géométrique, de premier terme $u_0=${u0}$ et de raison $q=${texDec(q)}$. Quel est son sens de variation ?`,
        attendu: qcm(r, bonne, fausses),
        indices: ["Compare q à 0 et à 1."],
        correction: v < 0 ? T`$q<0$ : les termes sont alternativement positifs et négatifs, la suite n'est pas monotone.` : T`$u_0>0$ et $q${v > 1 ? ">1" : T`\in\,]0\,;1[`}$ : la suite est ${bonne.toLowerCase()}.`
      };
    },
    function recurrenceSigne(r) {
      const plus = r.oui(), k = r.ent(1, 9);
      const terme = plus ? r.choix([T`n^2+${k}`, T`${k}`, T`\frac{${k}}{n+1}`]) : r.choix([T`n^2+${k}`, T`${k}`, T`\frac{${k}}{n+1}`]);
      const bonne = plus ? "Croissante" : "Décroissante", tp = terme.startsWith("n^2") ? T`\left(${terme}\right)` : terme;
      return {
        enonce: T`On donne $u_0=${r.ent(-5, 5)}$ et $u_{n+1}=u_n${plus ? "+" : "-"}${tp}$. Quel est le sens de variation de $(u_n)$ ?`,
        attendu: qcm(r, bonne, [[plus ? "Décroissante" : "Croissante", T`$u_{n+1}-u_n=${plus ? terme : "-" + tp}$ : quel est son signe ?`], ["On ne peut pas savoir sans u₁, u₂, u₃", "Le signe de u(n+1) − u(n) suffit, sans calculer de terme."]]),
        indices: [T`Calcule $u_{n+1}-u_n$.`],
        correction: T`$u_{n+1}-u_n=${plus ? terme : "-" + tp}$, qui est strictement ${plus ? "positif" : "négatif"} pour tout $n$ : la suite est ${bonne.toLowerCase()}.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 38. Discriminant */
{
  id: "discriminant", num: 38, titre: "Discriminant et équations du second degré", court: "Discriminant",
  bo: "Fonction polynôme du second degré. Discriminant. Résoudre une équation du second degré ; nombre de solutions selon le signe du discriminant.",
  prerequis: ["produit-nul", "racines"],
  fiche: {
    essentiel: [
      T`Pour $ax^2+bx+c$ (avec $a\neq0$), le <strong>discriminant</strong> est $\Delta=b^2-4ac$.`,
      T`Si $\Delta>0$ : deux solutions $x_1=\frac{-b-\sqrt\Delta}{2a}$ et $x_2=\frac{-b+\sqrt\Delta}{2a}$.`,
      T`Si $\Delta=0$ : une seule solution $x_0=-\frac{b}{2a}$.`,
      T`Si $\Delta<0$ : aucune solution réelle.`
    ],
    methode: [
      T`Repère $a$, $b$ et $c$ avec leur signe, après avoir mis l'équation sous la forme $ax^2+bx+c=0$.`,
      T`Calcule $\Delta$ avec des parenthèses : $b^2=(-3)^2=9$.`,
      T`Si $b=0$ ou $c=0$, pas besoin de $\Delta$ : factorise ou isole $x^2$.`
    ],
    piege: T`$(-5)^2=25$ mais $-5^2=-25$ : $b^2$ est toujours positif ou nul.`
  },
  exemple: {
    enonce: T`Résoudre $2x^2-x-6=0$.`,
    etapes: [T`$a=2$, $b=-1$, $c=-6$ : $\Delta=(-1)^2-4\times2\times(-6)=49$.`, T`$\Delta>0$ et $\sqrt\Delta=7$.`, T`$x_1=\frac{1-7}{4}=-\frac{3}{2}$ et $x_2=\frac{1+7}{4}=2$.`]
  },
  guide(r) {
    const x1 = r.ent(-6, 4), x2 = r.ent(x1 + 1, 7), a = r.choix([1, 1, 2, -1]), b = -a * (x1 + x2), c = a * x1 * x2, D = b * b - 4 * a * c, s = Math.round(Math.sqrt(D));
    return {
      enonce: T`On veut résoudre $${trinome(a, b, c)}=0$.`,
      etapes: [
        { consigne: T`Calcule le discriminant $\Delta$.`, attendu: N(String(D), "fini", [er(String(b * b + 4 * a * c), T`$\Delta=b^2-4ac$ : attention au signe.`), er(String(-b * b - 4 * a * c), T`$b^2$ est positif : $(${b})^2=${b * b}$.`)], { prefixe: T`\Delta=` }), indice: T`$a=${a}$, $b=${b}$, $c=${c}$.` },
        { consigne: T`Calcule $\sqrt{\Delta}$.`, attendu: N(String(s)), indice: `Quel nombre au carré donne ${D} ?` },
        { consigne: "Donne les solutions de l'équation.", attendu: SOL(`${x1};${x2}`, [er(`${-x1};${-x2}`, T`Les solutions sont $\frac{-b\pm\sqrt\Delta}{2a}$ : attention au signe de $-b$.`)]), indice: T`$x=\frac{${-b}\pm${s}}{${2 * a}}$` }
      ]
    };
  },
  exos: [
    function delta(r) {
      const a = r.nz(-4, 4), b = r.nz(-9, 9), c = r.nz(-9, 9), D = b * b - 4 * a * c;
      return {
        enonce: T`Calcule le discriminant de $${trinome(a, b, c)}$.`,
        attendu: N(String(D), "fini", [er(String(b * b + 4 * a * c), T`$\Delta=b^2-4ac$, avec un moins.`), er(String(-b * b - 4 * a * c), T`$b^2=(${b})^2=${b * b}$ est positif.`), er(String(b - 4 * a * c), T`On élève $b$ au carré.`)], { prefixe: T`\Delta=` }),
        indices: [T`$a=${a}$, $b=${b}$, $c=${c}$.`, T`$\Delta=${par(b)}^2-4\times${par(a)}\times${par(c)}$`],
        correction: T`$\Delta=${par(b)}^2-4\times${par(a)}\times${par(c)}=${b * b}${-4 * a * c < 0 ? "-" : "+"}${Math.abs(4 * a * c)}=${D}$`
      };
    },
    function nombreSolutions(r) {
      const k = r.ent(0, 2), a = r.choix([1, 2, -1, 3]);
      let b, c;
      if (k === 1) { const x0 = r.ent(-4, 4); b = -2 * a * x0; c = a * x0 * x0; }
      else if (k === 2) { b = r.ent(-6, 6); c = -Math.sign(a) * r.ent(1, 9); }
      else { b = r.ent(-4, 4); c = Math.sign(a) * (Math.floor(b * b / (4 * Math.abs(a))) + r.ent(1, 5)); }
      const D = b * b - 4 * a * c, lib = ["Aucune solution réelle", "Une seule solution", "Deux solutions"];
      return {
        enonce: T`Combien de solutions réelles l'équation $${trinome(a, b, c)}=0$ possède-t-elle ?`,
        attendu: qcm(r, lib[k], lib.filter((_, i) => i !== k).map(l => [l, T`Calcule $\Delta=b^2-4ac=${D}$ et regarde son signe.`])),
        indices: [T`Calcule $\Delta=b^2-4ac$.`],
        correction: T`$\Delta=${par(b)}^2-4\times${par(a)}\times${par(c)}=${D}$ : ${D > 0 ? "deux solutions" : D === 0 ? "une seule solution" : "aucune solution réelle"}.`
      };
    },
    function resoudre(r) {
      const k = r.ent(0, 9), a = r.choix([1, 1, 2, -1, 3, -2]);
      if (k < 7) {
        const x1 = r.ent(-7, 5), x2 = r.ent(x1 + 1, 8), b = -a * (x1 + x2), c = a * x1 * x2, D = b * b - 4 * a * c;
        return {
          enonce: T`Résous dans $\mathbb{R}$ l'équation $${trinome(a, b, c)}=0$.`,
          attendu: SOL(`${x1};${x2}`, [er(`${-x1};${-x2}`, T`Les solutions sont $\frac{-b\pm\sqrt\Delta}{2a}$ : n'oublie pas le signe de $-b$.`)]),
          indices: [T`$\Delta=${D}$ et $\sqrt\Delta=${Math.sqrt(D)}$.`, T`$x=\frac{${-b}\pm${Math.sqrt(D)}}{${2 * a}}$`],
          correction: T`$\Delta=${D}$, $\sqrt\Delta=${Math.sqrt(D)}$ ; $x_1=\frac{${-b}-${Math.sqrt(D)}}{${2 * a}}=${a > 0 ? x1 : x2}$ et $x_2=\frac{${-b}+${Math.sqrt(D)}}{${2 * a}}=${a > 0 ? x2 : x1}$.`
        };
      }
      if (k < 9) {
        const x0 = r.nz(-5, 5), b = -2 * a * x0, c = a * x0 * x0;
        return {
          enonce: T`Résous dans $\mathbb{R}$ l'équation $${trinome(a, b, c)}=0$.`,
          attendu: SOL(String(x0), [er(String(-x0), T`$x_0=-\frac{b}{2a}$ : attention au signe.`)]),
          indices: [T`$\Delta=0$ : une seule solution, $x_0=-\frac{b}{2a}$.`],
          correction: T`$\Delta=${par(b)}^2-4\times${par(a)}\times${c}=0$, donc une seule solution $x_0=-\frac{${b}}{${2 * a}}=${x0}$.`
        };
      }
      const b = r.ent(-3, 3), c = a > 0 ? r.ent(b * b, b * b + 8) + 1 : -(r.ent(b * b, b * b + 8) + 1), D = b * b - 4 * a * c;
      return {
        enonce: T`Résous dans $\mathbb{R}$ l'équation $${trinome(a, b, c)}=0$.`,
        attendu: SOL("", []),
        indices: [T`Calcule $\Delta$ et regarde son signe.`],
        correction: T`$\Delta=${D}<0$ : l'équation n'a pas de solution réelle, $S=\varnothing$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 39. Forme canonique */
{
  id: "forme-canonique", num: 39, titre: "Forme canonique, sommet de la parabole", court: "Canonique",
  bo: "Forme canonique d'une fonction polynôme du second degré. Représentation graphique : parabole, sommet, axe de symétrie. Variations, extremum.",
  prerequis: ["identites", "variations"],
  fiche: {
    essentiel: [
      T`Tout trinôme s'écrit $f(x)=a(x-\alpha)^2+\beta$ : c'est la <strong>forme canonique</strong>, avec $\alpha=-\frac{b}{2a}$ et $\beta=f(\alpha)$.`,
      T`La courbe est une <strong>parabole</strong> de sommet $S(\alpha\,;\beta)$ et d'axe de symétrie la droite d'équation $x=\alpha$.`,
      T`Si $a>0$, $f$ admet un <strong>minimum</strong> $\beta$ en $\alpha$ (parabole « tournée vers le haut ») ; si $a<0$, un <strong>maximum</strong>.`
    ],
    methode: [
      T`Calcule $\alpha=-\frac{b}{2a}$, puis $\beta=f(\alpha)$ en remplaçant $x$ par $\alpha$.`,
      T`Lis la forme canonique : $3(x+2)^2-5$ donne $\alpha=-2$ (signe contraire) et $\beta=-5$.`,
      T`Si les racines $x_1$ et $x_2$ sont connues, $\alpha=\frac{x_1+x_2}{2}$ (milieu des racines).`
    ],
    piege: T`Dans $a(x-\alpha)^2+\beta$, on lit $\alpha$ avec le signe contraire : $(x+4)^2$ correspond à $\alpha=-4$.`
  },
  exemple: {
    enonce: T`Forme canonique et sommet de $f(x)=2x^2-12x+13$.`,
    etapes: [T`$\alpha=-\frac{-12}{2\times2}=3$.`, T`$\beta=f(3)=18-36+13=-5$.`, T`$f(x)=2(x-3)^2-5$ : sommet $S(3\,;-5)$, minimum $-5$ atteint en $x=3$.`]
  },
  guide(r) {
    const a = r.choix([1, 2, -1, 3, -2]), al = r.nz(-5, 5), be = r.ent(-8, 8), b = -2 * a * al, c = a * al * al + be;
    return {
      enonce: T`On cherche la forme canonique de $f(x)=${trinome(a, b, c)}$.`,
      etapes: [
        { consigne: T`Calcule $\alpha=-\frac{b}{2a}$.`, attendu: N(String(al), "fini", [er(String(-al), T`$\alpha=-\frac{b}{2a}$ : n'oublie pas le signe moins.`)], { prefixe: T`\alpha=` }), indice: T`$b=${b}$ et $2a=${2 * a}$.` },
        { consigne: T`Calcule $\beta=f(\alpha)$.`, attendu: N(String(be), "fini", [], { prefixe: T`\beta=` }), indice: T`$f(${al})=${a === 1 ? "" : a === -1 ? "-" : a + T`\times`}${par(al)}^2${b < 0 ? "-" : "+"}${Math.abs(b)}\times${par(al)}${c ? (c < 0 ? "-" : "+") + Math.abs(c) : ""}$` },
        { consigne: "Écris la forme canonique de f(x).", attendu: E(T`${coefT(a)}${facX(al)}^2${be ? (be < 0 ? "-" : "+") + Math.abs(be) : ""}`, "canonique", [er(T`${coefT(a)}${facX(-al)}^2${be ? (be < 0 ? "-" : "+") + Math.abs(be) : ""}`, T`Dans $(x-\alpha)^2$, avec $\alpha=${al}$, on écrit $${affine(1, -al)}$.`)]), indice: T`$f(x)=a(x-\alpha)^2+\beta$` }
      ]
    };
  },
  exos: [
    function sommet(r) {
      const a = r.choix([1, 2, -1, 3, -2, -3]), al = r.ent(-5, 5), be = r.ent(-8, 8), b = -2 * a * al, c = a * al * al + be;
      if (al === 0 && be === 0) return sommet(r);
      return {
        enonce: T`Donne les coordonnées du sommet de la parabole d'équation $y=${trinome(a, b, c)}$.`,
        attendu: C(`${al};${be}`, [er(`${-al};${a * al * al + 2 * a * al * al + c}`, T`$\alpha=-\frac{b}{2a}$ : attention au signe.`)], { prefixe: "S" }),
        indices: [T`$\alpha=-\frac{b}{2a}$`, T`$\beta=f(\alpha)$`],
        correction: T`${b ? T`$\alpha=-\frac{${b}}{${2 * a}}=${al}$` : T`$b=0$ donc $\alpha=0$`} et $\beta=f(${al})=${be}$ : $S(${al}\,;${be})$.`
      };
    },
    function canonique(r) {
      const a = r.choix([1, 1, 2, -1, 3]), al = r.nz(-6, 6), be = r.ent(-9, 9), b = -2 * a * al, c = a * al * al + be;
      const bonne = T`${coefT(a)}${facX(al)}^2${be ? (be < 0 ? "-" : "+") + Math.abs(be) : ""}`;
      return {
        enonce: T`Écris $f(x)=${trinome(a, b, c)}$ sous forme canonique.`,
        attendu: E(bonne, "canonique", [er(T`${coefT(a)}${facX(-al)}^2${be ? (be < 0 ? "-" : "+") + Math.abs(be) : ""}`, T`$\alpha=${al}$, donc on écrit $(${affine(1, -al)})^2$.`), er(T`${coefT(a)}${facX(al)}^2${c ? (c < 0 ? "-" : "+") + Math.abs(c) : ""}`, T`$\beta$ n'est pas $c$ : $\beta=f(\alpha)$.`)]),
        indices: [T`$\alpha=-\frac{b}{2a}=${al}$`, T`$\beta=f(${al})=${be}$`],
        correction: T`$\alpha=${al}$, $\beta=f(${al})=${be}$ donc $f(x)=${bonne}$.`
      };
    },
    function extremum(r) {
      const a = r.choix([2, 3, -1, -2, 1, -3, 5]), al = r.nz(-6, 6), be = r.nz(-9, 9);
      if (al === be) return extremum(r);                    // α et β échangés donneraient deux fois la bonne réponse
      const f = T`${coefT(a)}${facX(al)}^2${be < 0 ? "-" : "+"}${Math.abs(be)}`, nat = a > 0 ? "minimum" : "maximum", aut = a > 0 ? "maximum" : "minimum";
      return {
        enonce: T`On donne $f(x)=${f}$. Que peut-on dire de $f$ ?`,
        attendu: qcm(r, T`$f$ admet un ${nat} égal à $${be}$, atteint en $x=${al}$`, [
          [T`$f$ admet un ${aut} égal à $${be}$, atteint en $x=${al}$`, T`Ici $a=${a}$ est ${a > 0 ? "positif : la parabole est tournée vers le haut" : "négatif : la parabole est tournée vers le bas"}.`],
          [T`$f$ admet un ${nat} égal à $${be}$, atteint en $x=${-al}$`, T`Dans $(${affine(1, -al)})^2$, on lit $\alpha=${al}$ : signe contraire de celui écrit.`],
          [T`$f$ admet un ${nat} égal à $${al}$, atteint en $x=${be}$`, T`L'extremum est $\beta$, atteint en $\alpha$.`]]),
        indices: [T`Forme $a(x-\alpha)^2+\beta$ : repère $a$, $\alpha$ et $\beta$.`],
        correction: T`$a=${a}${a > 0 ? ">" : "<"}0$, $\alpha=${al}$, $\beta=${be}$ : ${nat} $${be}$ atteint en $x=${al}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 40. Factoriser un trinôme */
{
  id: "factorisation-trinome", num: 40, titre: "Factoriser un trinôme, somme et produit des racines", court: "Factoriser",
  bo: "Factorisation d'un polynôme du second degré : a(x − x₁)(x − x₂). Somme et produit des racines. Racine évidente.",
  prerequis: ["discriminant"],
  fiche: {
    essentiel: [
      T`Si $\Delta>0$, $ax^2+bx+c=a(x-x_1)(x-x_2)$ où $x_1$ et $x_2$ sont les racines.`,
      T`Si $\Delta=0$, $ax^2+bx+c=a(x-x_0)^2$. Si $\Delta<0$, le trinôme ne se factorise pas.`,
      T`Somme et produit des racines : $x_1+x_2=-\frac{b}{a}$ et $x_1\,x_2=\frac{c}{a}$.`
    ],
    methode: [
      "Cherche les racines (discriminant ou racine évidente), puis écris a(x − x₁)(x − x₂) sans oublier a.",
      T`<strong>Racine évidente</strong> : essaie $1$, $-1$, $2$… Si $x_1$ est racine, l'autre est $x_2=\frac{c}{a\,x_1}$.`,
      "Vérifie en redéveloppant."
    ],
    piege: T`$2x^2-2x-4=2(x+1)(x-2)$ : le facteur $a=2$ ne disparaît pas.`
  },
  exemple: {
    enonce: T`Factoriser $3x^2-3x-18$.`,
    etapes: [T`$\Delta=9+216=225=15^2$.`, T`$x_1=\frac{3-15}{6}=-2$ et $x_2=\frac{3+15}{6}=3$.`, T`$3x^2-3x-18=3(x+2)(x-3)$.`]
  },
  guide(r) {
    const a = r.choix([2, 3, -1, -2]), x1 = r.choix([1, -1]), x2 = r.hors(-6, 6, [0, x1]), b = -a * (x1 + x2), c = a * x1 * x2;
    return {
      enonce: T`On veut factoriser $${trinome(a, b, c)}$ en remarquant une racine évidente.`,
      etapes: [
        { consigne: T`Calcule la valeur du trinôme pour $x=${x1}$.`, attendu: N("0"), indice: T`Remplace $x$ par $${x1}$.` },
        { consigne: T`$${x1}$ est donc racine. Le produit des racines vaut $\frac{c}{a}$ : trouve l'autre racine.`, attendu: N(String(x2), "fini", [er(String(-x2), "Le produit des racines est c/a : attention au signe.")]), indice: T`$${x1}\times x_2=${texQ(Q(c, a))}$` },
        { consigne: "Écris la forme factorisée.", attendu: E(T`${coefT(a)}${facX(x1)}${facX(x2)}`, "factorisee", [er(T`${facX(x1)}${facX(x2)}`, T`N'oublie pas le coefficient $a=${a}$ devant.`)]), indice: T`$a(x-x_1)(x-x_2)$` }
      ]
    };
  },
  exos: [
    function factoriser(r) {
      const a = r.choix([1, 1, 2, -1, 3, -2]), x1 = r.ent(-6, 4), x2 = r.ent(x1 + 1, 7), b = -a * (x1 + x2), c = a * x1 * x2;
      const bonne = T`${coefT(a)}${facX(x1)}${facX(x2)}`, err = [er(T`${coefT(a)}${facX(-x1)}${facX(-x2)}`, T`Avec la racine $${x1}$, le facteur est $(x-(${x1}))$.`)];
      if (a !== 1) err.push(er(T`${facX(x1)}${facX(x2)}`, T`N'oublie pas le coefficient $a=${a}$ devant.`));
      return {
        enonce: T`Factorise $${trinome(a, b, c)}$.`,
        attendu: E(bonne, "factorisee", err),
        indices: [T`Cherche les racines : $\Delta=${b * b - 4 * a * c}$.`, T`Les racines sont $${x1}$ et $${x2}$ : $a(x-x_1)(x-x_2)$.`],
        correction: T`Racines $${x1}$ et $${x2}$ : $${trinome(a, b, c)}=${bonne}$.`
      };
    },
    function autreRacine(r) {
      const a = r.choix([1, 2, -1, 3]), x1 = r.choix([1, -1, 2]), x2 = r.hors(-9, 9, [0, x1, -x1]), b = -a * (x1 + x2), c = a * x1 * x2;
      return {
        enonce: T`$${x1}$ est une racine de $${trinome(a, b, c)}$. Quelle est l'autre racine ?`,
        attendu: N(String(x2), "fini", [er(String(-x2), T`Le produit des racines vaut $\frac{c}{a}$ : attention au signe.`), er(String(c), T`Le produit des racines vaut $\frac{c}{a}$, et il faut diviser par $${x1}$.`)], { prefixe: "x_2=" }),
        indices: [T`$x_1\times x_2=\frac{c}{a}=${texQ(Q(c, a))}$`],
        correction: T`$${x1}\times x_2=${texQ(Q(c, a))}$ donc $x_2=${x2}$.`
      };
    },
    function sommeProduit(r) {
      const a = r.choix([1, 2, -1, 3, -3, 4]), b = r.nz(-9, 9), c = r.nz(-9, 9), somme = r.oui();
      if (b * b - 4 * a * c <= 0) return sommeProduit(r);
      const v = somme ? Q(-b, a) : Q(c, a);
      return {
        enonce: T`Sans calculer les racines $x_1$ et $x_2$ de $${trinome(a, b, c)}$, donne ${somme ? T`leur somme $x_1+x_2$` : T`leur produit $x_1\,x_2$`}.`,
        attendu: N(texQ(v), "irreductible", somme ? [er(texQ(Q(b, a)), T`La somme vaut $-\frac{b}{a}$ : attention au signe.`)] : [er(texQ(Q(-c, a)), T`Le produit vaut $\frac{c}{a}$, sans signe moins.`)]),
        indices: [somme ? T`$x_1+x_2=-\frac{b}{a}$` : T`$x_1\,x_2=\frac{c}{a}$`],
        correction: somme ? T`$x_1+x_2=-\frac{b}{a}=${texQ(v)}$` : T`$x_1\,x_2=\frac{c}{a}=${texQ(v)}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 41. Signe d'un trinôme */
{
  id: "signe-trinome", num: 41, titre: "Signe d'un trinôme, inéquations du second degré", court: "Signe",
  bo: "Signe d'une fonction polynôme du second degré : signe de a à l'extérieur des racines, signe contraire entre les racines. Résoudre une inéquation du second degré.",
  prerequis: ["factorisation-trinome", "signes"],
  fiche: {
    essentiel: [
      T`Un trinôme est <strong>du signe de $a$ à l'extérieur des racines</strong> et du signe contraire entre les racines.`,
      T`Si $\Delta<0$, il est toujours du signe de $a$. Si $\Delta=0$, il est du signe de $a$ et s'annule en $x_0$.`,
      "Graphiquement : la parabole est au-dessus de l'axe des abscisses là où le trinôme est positif."
    ],
    methode: [
      "Mets tout d'un côté : ax² + bx + c > 0 (ou < 0…).",
      "Cherche les racines, puis le signe de a.",
      "Dresse le tableau de signes et lis les intervalles qui conviennent (crochets ouverts pour < et >)."
    ],
    piege: T`$-x^2+4>0$ : ici $a=-1<0$, donc le trinôme est positif <em>entre</em> les racines : $S=]-2\,;2[$.`
  },
  exemple: {
    enonce: T`Résoudre $x^2-x-6\leqslant0$.`,
    etapes: [T`Racines : $-2$ et $3$ ($\Delta=25$).`, T`$a=1>0$ : le trinôme est négatif entre les racines.`, T`$S=[-2\,;3]$.`]
  },
  guide(r) {
    const a = r.choix([1, 2, -1, -2]), x1 = r.ent(-6, 3), x2 = r.ent(x1 + 1, 6), b = -a * (x1 + x2), c = a * x1 * x2, op = a > 0 ? r.choix(["<", "<="]) : r.choix([">", ">="]);
    const ferme = op.length === 2;
    return {
      enonce: T`On résout $${trinome(a, b, c)}${opTex[op]}0$.`,
      etapes: [
        { consigne: "Donne les racines du trinôme.", attendu: SOL(`${x1};${x2}`), indice: T`$\Delta=${b * b - 4 * a * c}$` },
        { consigne: T`$a=${a}$. Entre les racines, quel est le signe du trinôme ?`, attendu: qcm(r, a > 0 ? "Négatif" : "Positif", [[a > 0 ? "Positif" : "Négatif", "Entre les racines, le trinôme est du signe contraire de a."]]), indice: "Du signe de a à l'extérieur des racines." },
        { consigne: "Donne l'ensemble des solutions.", attendu: INT(I(x1, x2, !ferme, !ferme)), indice: ferme ? "Les racines sont solutions : crochets fermés." : "Les racines ne sont pas solutions : crochets ouverts." }
      ]
    };
  },
  exos: [
    function entreRacines(r) {
      const a = r.choix([1, 1, 2, -1, -2, 3]), x1 = r.ent(-7, 4), x2 = r.ent(x1 + 1, 7), b = -a * (x1 + x2), c = a * x1 * x2, op = a > 0 ? r.choix(["<", "<="]) : r.choix([">", ">="]);
      const ferme = op.length === 2, V = I(x1, x2, !ferme, !ferme);
      return {
        enonce: T`Résous l'inéquation $${trinome(a, b, c)}${opTex[op]}0$.`,
        attendu: INT(V, [{ valeur: I(-x2, -x1, !ferme, !ferme), msg: "Vérifie les racines : remplace x par chacune." }]),
        indices: [T`Les racines sont $${x1}$ et $${x2}$.`, T`$a=${a}$ : le trinôme est ${a > 0 ? "négatif" : "positif"} entre les racines.`],
        correction: T`Racines $${x1}$ et $${x2}$, $a${a > 0 ? ">" : "<"}0$ : le trinôme est ${a > 0 ? "négatif" : "positif"} entre les racines, $S=${texIntervalle(V)}$.`
      };
    },
    function exterieur(r) {
      const a = r.choix([1, 2, -1, -3]), x1 = r.ent(-7, 4), x2 = r.ent(x1 + 1, 7), b = -a * (x1 + x2), c = a * x1 * x2, op = a > 0 ? r.choix([">", ">="]) : r.choix(["<", "<="]);
      // Inégalité stricte : les racines sont exclues, crochets tournés vers l'extérieur.
      const o = op.length === 1, g = o ? "]" : "[", d = o ? "[" : "]";
      const ext = T`$]-\infty\,;${x1}${d}\cup${g}${x2}\,;+\infty[$`, int = T`$${o ? "]" : "["}${x1}\,;${x2}${o ? "[" : "]"}$`;
      const ext2 = T`$]-\infty\,;${x1}${g}\cup${d}${x2}\,;+\infty[$`;
      return {
        enonce: T`Quel est l'ensemble des solutions de $${trinome(a, b, c)}${opTex[op]}0$ ?`,
        attendu: qcm(r, ext, [[int, T`$a=${a}$ : entre les racines, le trinôme est du signe ${a > 0 ? "négatif" : "positif"}.`], [ext2, o ? "Avec une inégalité stricte, les racines ne sont pas solutions : crochets ouverts." : "Avec une inégalité large, les racines sont solutions : crochets fermés."], [T`$\varnothing$`, "Le trinôme a deux racines : il change de signe."]]),
        indices: [T`Racines : $${x1}$ et $${x2}$.`, "Du signe de a à l'extérieur des racines."],
        correction: T`$a${a > 0 ? ">" : "<"}0$ : le trinôme est ${a > 0 ? "positif" : "négatif"} à l'extérieur des racines, $S=${ext.slice(1, -1)}$.`
      };
    },
    function deltaNegatif(r) {
      const a = r.choix([1, 2, -1, -2, 3]), b = r.ent(-4, 4), c = a > 0 ? Math.floor(b * b / (4 * a)) + r.ent(1, 6) : -(Math.floor(b * b / (4 * -a)) + r.ent(1, 6)), D = b * b - 4 * a * c;
      const pos = r.oui(), bonne = (a > 0) === pos ? T`$\mathbb{R}$` : T`$\varnothing$`;
      return {
        enonce: T`Quel est l'ensemble des solutions de $${trinome(a, b, c)}${pos ? ">" : "<"}0$ ?`,
        attendu: qcm(r, bonne, [[bonne === T`$\mathbb{R}$` ? T`$\varnothing$` : T`$\mathbb{R}$`, T`$\Delta=${D}<0$ : le trinôme garde le signe de $a=${a}$.`], [T`$\{0\}$`, "Le trinôme ne s'annule jamais."]]),
        indices: [T`Calcule $\Delta$.`, T`Si $\Delta<0$, le trinôme est toujours du signe de $a$.`],
        correction: T`$\Delta=${D}<0$ : le trinôme est toujours ${a > 0 ? "positif" : "négatif"}, donc $S=${bonne.slice(1, -1)}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
}
);
