"use strict";
/* Exercices longs de terminale, à questions enchaînées, calculatrice autorisée, 5 points chacun.
   Profils : tspe (spécialité, épreuve écrite), tcomp (maths complémentaires), texp (maths expertes).
   Chargé après problemes.js et les capacités de terminale (NU, CX, LIM, cT, matT…). */

const pbT = (id, titre, profils, theme, caps, gen) => probleme(id, titre, profils, theme, caps, gen, 5);
const arr = (v, k) => { const p = 10 ** k; return texDec(Q(Math.round(v * p), p)); };

/* 1. Suite arithmético-géométrique : récurrence, suite auxiliaire, limite */
pbT("t-suite", "Une suite arithmético-géométrique", ["tspe", "tcomp"], "Suites, récurrence, limites", ["recurrence", "limites-suites", "suites-geo"], r => {
  const [a, aT] = r.choix([[Q(1, 2), T`0{,}5`], [Q(4, 5), T`0{,}8`], [Q(9, 10), T`0{,}9`]]);
  const l = r.choix([20, 40, 50, 100]), b = qMul(qSub(Q(1), a), Q(l)), u0 = r.hors(0, 3 * l / 2, [l]);
  if (!qEnt(b) || Math.abs(u0 - l) < 4) return PROBLEMES.find(p => p.id === "t-suite").gen(r);
  const u = n => qAdd(qMul(qPow(a, n), Q(u0 - l)), Q(l)), bT = texDec(b), monte = u0 < l;
  let nMin = 0; while (Math.abs(u0 - l) * qVal(a) ** nMin >= 1) nMin++;
  return {
    contexte: T`On considère la suite $(u_n)$ définie par $u_0=${u0}$ et, pour tout entier naturel $n$, $u_{n+1}=${aT}\,u_n+${bT}$. On pose $v_n=u_n-${l}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $u_1$ et $u_2$ : donne $u_2$.`, cap: "recurrence",
        attendu: N(texDec(u(2)), "fini", [er(texDec(u(1)), T`Ça, c'est $u_1$ : applique la relation une seconde fois.`)]),
        indices: [T`$u_1=${aT}\times${u0}+${bT}=${texDec(u(1))}$`], correction: T`$u_1=${texDec(u(1))}$ et $u_2=${aT}\times${texDec(u(1))}+${bT}=${texDec(u(2))}$` },
      { consigne: T`On veut montrer par récurrence que, pour tout $n$, $u_n${monte ? T`\leqslant` : T`\geqslant`}${l}$. Pour l'hérédité, on suppose $u_n${monte ? T`\leqslant` : T`\geqslant`}${l}$. Quelle inégalité en déduit-on ?`, cap: "recurrence",
        attendu: qcm(r, T`$${aT}\,u_n+${bT}${monte ? T`\leqslant` : T`\geqslant`}${aT}\times${l}+${bT}$, donc $u_{n+1}${monte ? T`\leqslant` : T`\geqslant`}${l}$`,
          [[T`$${aT}\,u_n+${bT}${monte ? T`\geqslant` : T`\leqslant`}${aT}\times${l}+${bT}$`, T`On multiplie par $${aT}>0$ : le sens de l'inégalité ne change pas.`], [T`$u_{n+1}=${l}$`, "On ne peut pas conclure à une égalité à partir d'une inégalité."]]),
        indices: [T`Multiplie par $${aT}$ (positif), puis ajoute $${bT}$.`], correction: T`$${aT}\times${l}+${bT}=${l}$ : la propriété est héréditaire.` },
      { consigne: T`Montre que $(v_n)$ est géométrique : quelle est sa raison ?`, cap: "suites-geo",
        attendu: N(texDec(a), "fini", [er(bT, "La raison est le coefficient qui multiplie v_n.")]),
        indices: [T`$v_{n+1}=u_{n+1}-${l}=${aT}\,u_n+${bT}-${l}$`, T`Factorise par $${aT}$.`], correction: T`$v_{n+1}=${aT}\,u_n-${texDec(qMul(a, Q(l)))}=${aT}(u_n-${l})=${aT}\,v_n$ : raison $${aT}$.` },
      { consigne: T`Exprime $u_n$ en fonction de $n$.`, cap: "suites-geo",
        attendu: FN(T`${l}${plusT(u0 - l)}\times${aT}^{n}`, [er(T`${u0}\times${aT}^{n}`, T`C'est $v_n$ qui est géométrique, de premier terme $v_0=${u0 - l}$ ; puis $u_n=v_n+${l}$.`)], { lettre: "n", points: [0, 1, 2, 3, 4], prefixe: "u_n=" }),
        indices: [T`$v_n=v_0\times${aT}^n$ avec $v_0=${u0}-${l}=${u0 - l}$.`], correction: T`$u_n=${l}${plusT(u0 - l)}\times${aT}^{n}$` },
      { consigne: T`Quelle est la limite de la suite $(u_n)$ ?`, cap: "limites-suites",
        attendu: LIM(String(l), [er("0", T`$${aT}^n\to0$, mais $u_n=${l}+v_n$.`), er(T`+\infty`, T`$-1<${aT}<1$ : $${aT}^n$ tend vers 0.`)]),
        indices: [T`$-1<${aT}<1$ donc $\lim ${aT}^n=0$.`], correction: T`$\lim u_n=${l}$` },
      { consigne: T`À l'aide de la calculatrice, donne le plus petit entier $n$ tel que $|u_n-${l}|<1$.`, cap: "limites-suites",
        attendu: N(String(nMin)),
        indices: [T`$|u_n-${l}|=${Math.abs(u0 - l)}\times${aT}^n$ : cherche quand ce nombre passe sous 1 (tableau de valeurs ou logarithme).`], correction: T`$${Math.abs(u0 - l)}\times${aT}^n<1\iff n>\frac{-\ln(${Math.abs(u0 - l)})}{\ln(${aT})}$, soit $n\geqslant ${nMin}$.` }
    ]
  };
});

/* 2. Étude de f(x) = x − k ln x */
pbT("t-ln", "Étude d'une fonction avec le logarithme", ["tspe", "tcomp"], "Logarithme, limites, convexité", ["logarithme", "limites-fonctions", "convexite"], r => {
  const k = r.ent(2, 6), m = T`${k}-${k}\ln(${k})`;
  return {
    contexte: T`On considère la fonction $f$ définie sur $]0\,;+\infty[$ par $f(x)=x-${k}\ln(x)$.`,
    aide: "",
    questions: [
      { consigne: T`Quelle est la limite de $f$ en $0$ ?`, cap: "limites-fonctions",
        attendu: LIM(T`+\infty`, [er(T`-\infty`, T`$\ln(x)\to-\infty$ en $0$, donc $-${k}\ln(x)\to+\infty$.`), er("0", T`$\ln(x)$ n'a pas une limite finie en $0$.`)]),
        indices: [T`$\lim\limits_{x\to0}\ln(x)=-\infty$.`], correction: T`$x\to0$ et $-${k}\ln(x)\to+\infty$ : $f(x)\to+\infty$ quand $x\to0$.` },
      { consigne: T`En écrivant $f(x)=x\left(1-${k}\frac{\ln(x)}{x}\right)$, donne la limite de $f$ en $+\infty$.`, cap: "limites-fonctions",
        attendu: LIM(T`+\infty`, [er("1", T`La parenthèse tend vers 1, mais elle est multipliée par $x$.`)]),
        indices: [T`Croissances comparées : $\lim\limits_{x\to+\infty}\frac{\ln(x)}{x}=0$.`], correction: T`La parenthèse tend vers $1$ et $x\to+\infty$ : $f(x)\to+\infty$ quand $x\to+\infty$.` },
      { consigne: T`Calcule $f'(x)$.`, cap: "logarithme",
        attendu: FN(T`1-\frac{${k}}{x}`, [er(T`1-${k}\ln(x)`, T`La dérivée de $\ln(x)$ est $\frac{1}{x}$.`), er(T`-\frac{${k}}{x}`, T`N'oublie pas la dérivée de $x$, qui vaut 1.`)], { prefixe: "f'(x)=", points: [.5, 1, 2, 3, 5] }),
        indices: [T`$(\ln x)'=\frac{1}{x}$.`], correction: T`$f'(x)=1-\frac{${k}}{x}=\frac{x-${k}}{x}$` },
      { consigne: T`Résous $f'(x)=0$ sur $]0\,;+\infty[$.`, cap: "logarithme",
        attendu: SOL(String(k), [er(String(-k), T`Sur $]0\,;+\infty[$, $\frac{x-${k}}{x}=0\iff x=${k}$.`)]),
        indices: [T`$f'(x)=\frac{x-${k}}{x}$ et $x>0$.`], correction: T`$x=${k}$` },
      { consigne: T`$f$ admet un minimum en $${k}$. Donne sa valeur exacte.`, cap: "logarithme",
        attendu: RE(m, [er(String(k), T`On demande $f(${k})$, pas l'abscisse du minimum.`)]),
        indices: [T`$f(${k})=${k}-${k}\ln(${k})$.`], correction: T`$f(${k})=${m}\approx${arr(k - k * Math.log(k), 2)}$` },
      { consigne: T`Sur $]0\,;+\infty[$, la fonction $f$ est :`, cap: "convexite",
        attendu: qcm(r, "convexe", [["concave", T`$f''(x)=\frac{${k}}{x^2}$ est positive.`], ["ni convexe ni concave", T`$f''(x)=\frac{${k}}{x^2}$ ne change pas de signe.`]]),
        indices: [T`Calcule $f''(x)$ et étudie son signe.`], correction: T`$f''(x)=\frac{${k}}{x^2}>0$ : $f$ est convexe.` }
    ]
  };
});

/* 3. f(x) = (x + a)e^(−x) : dérivée, limite, convexité, intégrale */
pbT("t-integrale", "Une fonction exponentielle et une aire", ["tspe", "tcomp"], "Exponentielle, convexité, intégrale", ["derivee-composee", "convexite", "integrales", "primitives"], r => {
  const a = r.ent(0, 2), xa = a ? T`(x+${a})` : "x", F1 = T`${a + 1}-${a + 2}e^{-1}`, inf = 2 - a, vmax = 1 - a;
  return {
    contexte: T`On considère la fonction $f$ définie sur $\mathbb{R}$ par $f(x)=${xa}e^{-x}$, et sa courbe $\mathcal{C}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $f'(x)$.`, cap: "derivee-composee",
        attendu: FN(T`(${texPoly({ 1: -1, 0: 1 - a })})e^{-x}`, [er(T`(${texPoly({ 1: 1, 0: a + 1 })})e^{-x}`, T`La dérivée de $e^{-x}$ est $-e^{-x}$.`), er(T`-e^{-x}`, T`C'est un produit : $(uv)'=u'v+uv'$.`)], { prefixe: "f'(x)=" }),
        indices: [T`$u(x)=${a ? `x+${a}` : "x"}$, $v(x)=e^{-x}$, $v'(x)=-e^{-x}$.`], correction: T`$f'(x)=e^{-x}-${xa}e^{-x}=(${texPoly({ 1: -1, 0: 1 - a })})e^{-x}$` },
      { consigne: T`En quelle valeur $f$ atteint-elle son maximum ?`, cap: "derivee-composee",
        attendu: N(String(vmax), "fini", [er(String(-vmax), "Vérifie le signe : f′(x) a le signe de son premier facteur.")].filter(e => vmax !== 0)),
        indices: [T`$e^{-x}>0$ : $f'(x)$ a le signe de $${texPoly({ 1: -1, 0: 1 - a })}$.`], correction: T`$f'$ est positive puis négative : maximum en $x=${vmax}$.` },
      { consigne: T`Quelle est la limite de $f$ en $+\infty$ ?`, cap: "limites-fonctions",
        attendu: LIM("0", [er(T`+\infty`, T`Croissances comparées : $\frac{x}{e^x}\to0$.`)]),
        indices: [T`$f(x)=\frac{x}{e^x}${a ? T`+\frac{${a}}{e^x}` : ""}$`], correction: T`Par croissances comparées, $\lim\limits_{x\to+\infty}f(x)=0$.` },
      { consigne: T`On admet que $f''(x)=(${texPoly({ 1: 1, 0: a - 2 })})e^{-x}$. Donne l'abscisse du point d'inflexion de $\mathcal{C}$.`, cap: "convexite",
        attendu: N(String(inf), "fini", [er(String(-inf), T`$${texPoly({ 1: 1, 0: a - 2 })}=0$ : attention au signe.`)].filter(e => inf !== 0)),
        indices: [T`$f''$ s'annule et change de signe.`], correction: T`$f''(x)=0\iff x=${inf}$, et $f''$ change de signe : point d'inflexion d'abscisse $${inf}$.` },
      { consigne: T`Vérifie que $F(x)=-(x+${a + 1})e^{-x}$ est une primitive de $f$, puis calcule la valeur exacte de $\displaystyle\int_0^1 f(x)\,dx$.`, cap: "integrales",
        attendu: RE(F1, [er(T`${a + 2}e^{-1}-${a + 1}`, "C'est F(0) − F(1) : on calcule F(1) − F(0)."), er(T`-${a + 2}e^{-1}`, T`N'oublie pas de retrancher $F(0)=-${a + 1}$.`)]),
        indices: [T`$\int_0^1 f(x)\,dx=F(1)-F(0)$`, T`$F(1)=-${a + 2}e^{-1}$ et $F(0)=-${a + 1}$.`], correction: T`$F(1)-F(0)=-${a + 2}e^{-1}+${a + 1}=${F1}\approx${arr(a + 1 - (a + 2) / Math.E, 3)}$` }
    ]
  };
});

/* 4. Géométrie dans l'espace : plan, droite orthogonale, projeté, distance */
pbT("t-espace", "Distance d'un point à un plan", ["tspe"], "Géométrie dans l'espace", ["vecteurs-espace", "plans-espace"], r => {
  let n, A, u, v, t0;
  do { n = [r.nz(-2, 2), r.nz(-2, 2), r.ent(1, 2)]; A = [r.ent(-2, 2), r.ent(-2, 2), r.ent(-2, 2)]; u = [n[1], -n[0], 0]; v = [n[2], 0, -n[0]]; t0 = r.choix([1, 2, -1]); } while (n[0] === 0);
  const add = (P, w, k = 1) => P.map((x, i) => x + k * w[i]), B = add(A, u), C = add(A, v), H = add(add(A, u), v), D = add(H, n, t0);
  const d = -(n[0] * A[0] + n[1] * A[1] + n[2] * A[2]), nn = n[0] ** 2 + n[1] ** 2 + n[2] ** 2, dist = Math.abs(t0) * Math.sqrt(nn);
  const eq = T`${texPoly({ 1: n[0] })}${n[1] < 0 ? "-" : "+"}${Math.abs(n[1]) === 1 ? "" : Math.abs(n[1])}y${n[2] < 0 ? "-" : "+"}${Math.abs(n[2]) === 1 ? "" : Math.abs(n[2])}z`;
  const distT = Number.isInteger(dist) ? String(dist) : Math.abs(t0) === 1 ? T`\sqrt{${nn}}` : T`${Math.abs(t0)}\sqrt{${nn}}`;
  return {
    contexte: T`Dans un repère orthonormé de l'espace, on considère les points $${pt3("A", ...A)}$, $${pt3("B", ...B)}$, $${pt3("C", ...C)}$ et $${pt3("D", ...D)}$, et le vecteur $${vec3("n", ...n)}$.`,
    aide: "",
    questions: [
      { consigne: T`Donne les coordonnées de $\overrightarrow{AB}$, puis calcule $\vec n\cdot\overrightarrow{AB}$ : donne ce produit scalaire.`, cap: "plans-espace",
        attendu: N("0"), indices: [T`$\overrightarrow{AB}\begin{pmatrix}${u[0]}\\${u[1]}\\${u[2]}\end{pmatrix}$`], correction: T`$${n[0]}\times${par(u[0])}+${par(n[1])}\times${par(u[1])}+${n[2]}\times0=0$` },
      { consigne: T`On vérifie de même que $\vec n\cdot\overrightarrow{AC}=0$. Le vecteur $\vec n$ est-il normal au plan $(ABC)$ ?`, cap: "plans-espace",
        attendu: ouiNon(true, "Il est orthogonal à deux vecteurs non colinéaires du plan."),
        indices: ["Orthogonal à deux vecteurs non colinéaires du plan."], correction: T`$\overrightarrow{AB}$ et $\overrightarrow{AC}$ ne sont pas colinéaires et $\vec n$ leur est orthogonal : $\vec n$ est normal à $(ABC)$.` },
      { consigne: T`Le plan $(ABC)$ a une équation $${eq}+d=0$. Que vaut $d$ ?`, cap: "plans-espace",
        attendu: N(String(d), "fini", d ? [er(String(-d), "Remplace par les coordonnées de A : la somme doit être nulle.")] : [], { prefixe: "d=" }),
        indices: [T`$A$ appartient au plan.`], correction: T`$${n[0] * A[0] + n[1] * A[1] + n[2] * A[2]}+d=0$ donc $d=${d}$.` },
      { consigne: T`La droite $\Delta$ passe par $D$ et a pour vecteur directeur $\vec n$ : $x=${texPoly({ 1: n[0], 0: D[0] }, "t")}$, $y=${texPoly({ 1: n[1], 0: D[1] }, "t")}$, $z=${texPoly({ 1: n[2], 0: D[2] }, "t")}$. Pour quelle valeur de $t$ coupe-t-elle le plan $(ABC)$ ?`, cap: "vecteurs-espace",
        attendu: N(String(-t0), "fini", [er(String(t0), "Remplace x, y, z dans l'équation du plan et résous en t : vérifie le signe.")]),
        indices: [T`Remplace dans $${eq}${plusT(d)}=0$ : tu obtiens une équation du premier degré en $t$.`], correction: T`$${nn}t${plusT(nn * t0)}=0$ donc $t=${-t0}$.` },
      { consigne: T`Donne les coordonnées du point d'intersection $H$.`, cap: "vecteurs-espace",
        attendu: NU(H.join(";"), [er(D.join(";"), "C'est D (t = 0) : remplace t par la valeur trouvée.")], { prefixe: "H" }),
        indices: [T`Remplace $t$ par $${-t0}$ dans la représentation de $\Delta$.`], correction: T`$H(${H.join("\\,;")})$` },
      { consigne: T`$H$ est le projeté orthogonal de $D$ sur le plan. Calcule la distance $DH$.`, cap: "plans-espace",
        attendu: RE(distT, [er(String(nn * t0 * t0), T`Ça, c'est $DH^2$ : prends la racine.`)]),
        indices: [T`$\overrightarrow{HD}=${t0}\,\vec n$`], correction: T`$DH=|${t0}|\times\|\vec n\|=${distT}$` }
    ]
  };
});

/* 5. Loi binomiale : contrôle de qualité */
pbT("t-binomiale", "Un contrôle de qualité", ["tspe", "tcomp"], "Loi binomiale, espérance, variance", ["loi-binomiale", "somme-va"], r => {
  const [p, pT] = r.choix([[.05, T`0{,}05`], [.02, T`0{,}02`], [.1, T`0{,}1`], [.04, T`0{,}04`]]), n = r.choix([20, 30, 50]);
  const P = k => binom(n, k) * p ** k * (1 - p) ** (n - k), p0 = P(0), p1 = 1 - p0, p2 = P(0) + P(1) + P(2);
  return {
    contexte: T`Une usine fabrique des pièces ; $${Math.round(p * 100)}\,\%$ d'entre elles sont défectueuses. On prélève au hasard $${n}$ pièces ; la production est assez grande pour assimiler ce prélèvement à des tirages avec remise. $X$ est le nombre de pièces défectueuses.`,
    aide: "",
    questions: [
      { consigne: T`Quelle est la loi de $X$ ?`, cap: "loi-binomiale",
        attendu: qcm(r, T`La loi binomiale $\mathcal{B}(${n}\,;${pT})$`, [[T`La loi binomiale $\mathcal{B}(${pT}\,;${n})$`, "Les paramètres s'écrivent dans l'ordre : nombre d'épreuves, puis probabilité du succès."], [T`La loi uniforme sur $\{0,\dots,${n}\}$`, "Les valeurs de X ne sont pas équiprobables."]]),
        indices: [`${n} épreuves identiques et indépendantes, à deux issues.`], correction: T`$X\sim\mathcal{B}(${n}\,;${pT})$` },
      { consigne: T`Calcule l'espérance $E(X)$.`, cap: "loi-binomiale",
        attendu: N(texDec(qMul(Q(n), Q(Math.round(p * 100), 100)))), indices: [T`$E(X)=np$`], correction: T`$E(X)=${n}\times${pT}=${texDec(qMul(Q(n), Q(Math.round(p * 100), 100)))}$` },
      { consigne: T`Calcule $P(X=0)$, arrondie à $0{,}001$ près.`, cap: "loi-binomiale",
        attendu: N(arr(p0, 3), "fini", [er(arr(1 - p0, 3), "Ça, c'est P(X ≥ 1).")]),
        indices: [T`$P(X=0)=(1-${pT})^{${n}}$`], correction: T`$P(X=0)=${texDec(Q(Math.round((1 - p) * 100), 100))}^{${n}}\approx${arr(p0, 3)}$` },
      { consigne: T`Calcule la probabilité qu'au moins une pièce soit défectueuse, arrondie à $0{,}001$ près.`, cap: "loi-binomiale",
        attendu: N(arr(p1, 3), "fini", [er(arr(p0, 3), "« Au moins une » est le contraire de « aucune ».")]),
        indices: ["Passe par l'événement contraire."], correction: T`$P(X\geqslant1)=1-P(X=0)\approx${arr(p1, 3)}$` },
      { consigne: T`Calcule $P(X\leqslant2)$, arrondie à $0{,}001$ près (calculatrice).`, cap: "loi-binomiale",
        attendu: N(arr(p2, 3), "fini", [er(arr(P(2), 3), T`Ça, c'est $P(X=2)$ : il faut ajouter $P(X=0)$ et $P(X=1)$.`)]),
        indices: [T`$P(X\leqslant2)=P(X=0)+P(X=1)+P(X=2)$, ou la fonction « binomiale cumulée » de la calculatrice.`], correction: T`$P(X\leqslant2)\approx${arr(p2, 3)}$` },
      { consigne: T`Calcule la variance $V(X)$.`, cap: "somme-va",
        attendu: N(texDec(qMul(Q(n), qMul(Q(Math.round(p * 100), 100), Q(100 - Math.round(p * 100), 100)))), "fini", [er(texDec(qMul(Q(n), Q(Math.round(p * 100), 100))), T`Ça, c'est $E(X)$ ; $V(X)=np(1-p)$.`)]),
        indices: [T`$V(X)=np(1-p)$`], correction: T`$V(X)=${n}\times${pT}\times${texDec(Q(100 - Math.round(p * 100), 100))}=${texDec(qMul(Q(n), qMul(Q(Math.round(p * 100), 100), Q(100 - Math.round(p * 100), 100))))}$` }
    ]
  };
});

/* 6. Durée de vie : loi exponentielle (complémentaires) */
pbT("t-duree-vie", "La durée de vie d'une ampoule", ["tcomp"], "Loi exponentielle", ["lois-densite", "logarithme"], r => {
  const [lam, lT, moy] = r.choix([[.0005, T`0{,}0005`, 2000], [.001, T`0{,}001`, 1000], [.0002, T`0{,}0002`, 5000], [.00025, T`0{,}00025`, 4000]]);
  const t1 = r.choix([500, 1000, 2000]), t2 = t1 * 2;
  return {
    contexte: T`La durée de vie, en heures, d'une ampoule suit la loi exponentielle de paramètre $\lambda=${lT}$. On rappelle que $P(X\leqslant t)=1-e^{-\lambda t}$.`,
    aide: "",
    questions: [
      { consigne: "Quelle est la durée de vie moyenne d'une ampoule, en heures ?", cap: "lois-densite",
        attendu: N(String(moy), "fini", [er(lT, T`L'espérance est $\frac{1}{\lambda}$.`)]), indices: [T`$E(X)=\frac{1}{\lambda}$`], correction: T`$E(X)=\frac{1}{${lT}}=${moy}$ h` },
      { consigne: T`Calcule $P(X\leqslant ${t1})$, arrondie à $0{,}001$ près.`, cap: "lois-densite",
        attendu: N(arr(1 - Math.exp(-lam * t1), 3), "fini", [er(arr(Math.exp(-lam * t1), 3), T`Ça, c'est $P(X>${t1})$.`)]),
        indices: [T`$1-e^{-${lT}\times${t1}}$`], correction: T`$1-e^{-${texDec(Q(Math.round(lam * t1 * 1000), 1000))}}\approx${arr(1 - Math.exp(-lam * t1), 3)}$` },
      { consigne: T`Calcule la probabilité qu'une ampoule dure plus de $${t2}$ heures, arrondie à $0{,}001$ près.`, cap: "lois-densite",
        attendu: N(arr(Math.exp(-lam * t2), 3), "fini", [er(arr(1 - Math.exp(-lam * t2), 3), "« Plus de » : c'est P(X > t), le complément de P(X ≤ t).")]),
        indices: [T`$P(X>t)=e^{-\lambda t}$`], correction: T`$e^{-${texDec(Q(Math.round(lam * t2 * 1000), 1000))}}\approx${arr(Math.exp(-lam * t2), 3)}$` },
      { consigne: T`Une ampoule fonctionne depuis $${t1}$ heures. Quelle est la probabilité qu'elle fonctionne encore $${t1}$ heures de plus ? (arrondie à $0{,}001$)`, cap: "lois-densite",
        attendu: N(arr(Math.exp(-lam * t1), 3), "fini", [er(arr(Math.exp(-lam * t2), 3), "La loi exponentielle est sans mémoire : l'ampoule ne vieillit pas.")]),
        indices: [T`$P_{X>${t1}}(X>${t2})=\frac{P(X>${t2})}{P(X>${t1})}$`], correction: T`$\frac{e^{-${lT}\times${t2}}}{e^{-${lT}\times${t1}}}=e^{-${lT}\times${t1}}\approx${arr(Math.exp(-lam * t1), 3)}$ : absence de mémoire.` },
      { consigne: T`Au bout de combien d'heures la moitié des ampoules est-elle hors service ? Donne la valeur exacte.`, cap: "logarithme",
        attendu: RE(T`${moy}\ln(2)`, [er(String(moy / 2), "La durée médiane n'est pas la moitié de la moyenne : résous 1 − e^(−λt) = 0,5.")]),
        indices: [T`Résous $e^{-${lT}\,t}=0{,}5$.`], correction: T`$-${lT}\,t=\ln(0{,}5)=-\ln(2)$ donc $t=${moy}\ln(2)\approx${Math.round(moy * Math.LN2)}$ h.` }
    ]
  };
});

/* 7. Maths expertes : équation dans ℂ, forme exponentielle, triangle */
pbT("x-triangle", "Une équation dans ℂ et un triangle", ["texp"], "Nombres complexes", ["complexes-equations", "complexes-module"], r => {
  const [a, b, bT, mod, th, nature] = r.choix([
    [1, 1, "1", T`\sqrt{2}`, T`\frac{\pi}{4}`, "rectangle"],
    [2, 2, "2", T`2\sqrt{2}`, T`\frac{\pi}{4}`, "rectangle"],
    [1, Math.sqrt(3), T`\sqrt{3}`, "2", T`\frac{\pi}{3}`, "isocele"],
    [Math.sqrt(3), 1, "1", "2", T`\frac{\pi}{6}`, "equilateral"]]);
  const aT = a === Math.sqrt(3) ? T`\sqrt{3}` : String(a), S = 2 * a, P = Math.round(a * a + b * b);
  const sT = a === Math.sqrt(3) ? T`2\sqrt{3}` : String(S), z1 = T`${aT}+${bT === "1" ? "" : bT}i`, z2 = T`${aT}-${bT === "1" ? "" : bT}i`;
  const NAT = { rectangle: "rectangle isocèle en O", isocele: "isocèle en O, ni rectangle ni équilatéral", equilateral: "équilatéral" };
  return {
    contexte: T`On considère dans $\mathbb{C}$ l'équation $(E)$ : $z^2-${sT}z+${P}=0$. On note $A$ et $B$ les points d'affixes ses deux solutions, $A$ ayant une partie imaginaire positive.`,
    aide: "",
    questions: [
      { consigne: T`Calcule le discriminant de $(E)$.`, cap: "complexes-equations",
        attendu: N(String(Math.round(S * S - 4 * P))), indices: [T`$\Delta=b^2-4ac$ avec $b=-${sT}$.`], correction: T`$\Delta=${Math.round(S * S)}-${4 * P}=${Math.round(S * S - 4 * P)}$` },
      { consigne: T`Résous $(E)$ (sépare les solutions par ;).`, cap: "complexes-equations",
        attendu: CX(`${z1};${z2}`), indices: [T`$z=\frac{${sT}\pm i\sqrt{${Math.round(4 * P - S * S)}}}{2}$`], correction: T`$S=\{${z1}\,;${z2}\}$` },
      { consigne: T`Calcule le module de $z_A=${z1}$.`, cap: "complexes-module",
        attendu: RE(mod, [er(String(P), T`Ça, c'est $|z_A|^2$.`)]), indices: [T`$|a+ib|=\sqrt{a^2+b^2}$`], correction: T`$|z_A|=\sqrt{${P}}=${mod}$` },
      { consigne: T`Écris $z_A$ sous forme exponentielle.`, cap: "complexes-module",
        attendu: CX(T`${mod}e^{i${th}}`, [], { forme: "exponentielle" }), indices: [T`Calcule $\cos\theta=\frac{${aT}}{${mod}}$.`], correction: T`$z_A=${mod}e^{i${th}}$` },
      { consigne: T`Le triangle $OAB$ est :`, cap: "complexes-module",
        attendu: qcm(r, NAT[nature], Object.entries(NAT).filter(([k]) => k !== nature).map(([, v]) => [v, T`L'angle $\widehat{AOB}$ vaut deux fois l'argument de $z_A$, et $OA=OB$.`])),
        indices: [T`$OA=OB$ (solutions conjuguées) ; l'angle $\widehat{AOB}$ vaut $2\times${th}$.`], correction: T`$OA=OB=${mod}$ et $\widehat{AOB}=2\times${th}$ : triangle ${NAT[nature]}.` }
    ]
  };
});

/* 8. Maths expertes : équation diophantienne */
pbT("x-diophante", "Une équation diophantienne", ["texp"], "Arithmétique, Bézout, Gauss", ["pgcd-bezout", "congruences"], r => {
  let a, b; do { a = r.ent(3, 13); b = r.ent(3, 17); } while (pgcdT(a, b) !== 1 || a === b);
  const c = r.ent(2, 9);
  let u = 0; while ((a * u - 1) % b !== 0) u++;
  const v = (1 - a * u) / b, x0 = c * u, y0 = c * v, xmin = modP(x0, b);
  return {
    contexte: T`On cherche les couples d'entiers relatifs $(x\,;y)$ tels que $${a}x+${b}y=${c}$ $(E)$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $\mathrm{PGCD}(${a}\,;${b})$.`, cap: "pgcd-bezout", attendu: N("1"), indices: ["Algorithme d'Euclide."], correction: T`$\mathrm{PGCD}(${a}\,;${b})=1$ : il existe des solutions.` },
      { consigne: T`Trouve des entiers $u$ et $v$ tels que $${a}u+${b}v=1$.`, cap: "pgcd-bezout",
        attendu: { type: "bezout", a, b, d: 1, valeur: `${u};${v}`, erreurs: [] }, indices: ["Remonte l'algorithme d'Euclide, ou essaie de petites valeurs de u."], correction: T`Par exemple $u=${u}$, $v=${v}$.` },
      { consigne: T`Déduis-en une solution particulière $(x_0\,;y_0)$ de $(E)$.`, cap: "pgcd-bezout",
        attendu: { type: "bezout", a, b, d: c, valeur: `${x0};${y0}`, erreurs: [] }, indices: [T`Multiplie l'égalité de Bézout par $${c}$.`], correction: T`Par exemple $(${x0}\,;${y0})$.` },
      { consigne: T`Quelles sont toutes les solutions de $(E)$ ?`, cap: "pgcd-bezout",
        attendu: qcm(r, T`$x=${x0}+${b}k$ et $y=${y0}-${a}k$, $k\in\mathbb{Z}$`, [[T`$x=${x0}+${a}k$ et $y=${y0}-${b}k$, $k\in\mathbb{Z}$`, T`Par le théorème de Gauss, $${b}$ divise $x-x_0$ : c'est $${b}k$ qu'on ajoute à $x$.`], [T`$x=${x0}+${b}k$ et $y=${y0}+${a}k$, $k\in\mathbb{Z}$`, T`Vérifie : $${a}(x_0+${b}k)+${b}(y_0+${a}k)\neq${c}$.`]]),
        indices: [T`Soustrais : $${a}(x-x_0)=-${b}(y-y_0)$, puis théorème de Gauss.`], correction: T`$${a}(x-x_0)=${b}(y_0-y)$ et $\mathrm{PGCD}(${a},${b})=1$ : $${b}$ divise $x-x_0$. D'où $x=x_0+${b}k$, $y=y_0-${a}k$.` },
      { consigne: T`Quelle est la plus petite valeur positive ou nulle de $x$ parmi les solutions ?`, cap: "congruences",
        attendu: N(String(xmin)), indices: [T`$x\equiv x_0\ [${b}]$ : cherche le reste de $${x0}$ dans la division par $${b}$.`], correction: T`$x\equiv${x0}\equiv${xmin}\ [${b}]$ : $x=${xmin}$, avec $y=${(c - a * xmin) / b}$.` }
    ]
  };
});

/* 9. Maths expertes : chaîne de Markov */
pbT("x-markov", "Un abonnement à deux formules", ["texp"], "Matrices, chaînes de Markov", ["markov", "matrices"], r => {
  const a = Q(r.ent(1, 4), 10), b = Q(r.ent(1, 4), 10), p0 = Q(r.ent(3, 7), 10), d = texDec;
  const P = [qSub(Q(1), a), a, b, qSub(Q(1), b)], p1 = qAdd(qMul(p0, P[0]), qMul(qSub(Q(1), p0), P[2])), q1 = qSub(Q(1), p1);
  const P2 = [qAdd(qMul(P[0], P[0]), qMul(P[1], P[2])), qAdd(qMul(P[0], P[1]), qMul(P[1], P[3])), qAdd(qMul(P[2], P[0]), qMul(P[3], P[2])), qAdd(qMul(P[2], P[1]), qMul(P[3], P[3]))];
  const st = qDiv(b, qAdd(a, b));
  return {
    contexte: T`Un opérateur propose deux formules, A et B. Chaque mois, $${d(qMul(a, Q(100)))}\,\%$ des abonnés A passent en B, et $${d(qMul(b, Q(100)))}\,\%$ des abonnés B passent en A ; les autres gardent leur formule. Au départ, la proportion d'abonnés A est $${d(p0)}$.`,
    aide: "",
    questions: [
      { consigne: T`Écris la matrice de transition $P$ (ligne 1 : depuis A ; ligne 2 : depuis B).`, cap: "markov",
        attendu: NU(P.map(d).join(";"), [er([a, qSub(Q(1), a), qSub(Q(1), b), b].map(d).join(";"), "Ligne 1, colonne 1 : rester en A.")], { matrice: 2, prefixe: "P=" }),
        indices: ["Chaque ligne a pour somme 1."], correction: T`$P=${texMatrice(P.map(d).join(";"), 2)}$` },
      { consigne: T`Donne la distribution $\pi_1=(p_1\;q_1)$ après un mois.`, cap: "markov",
        attendu: NU(`${d(p1)};${d(q1)}`), indices: [T`$\pi_1=\pi_0P$ avec $\pi_0=(${d(p0)}\;\;${d(qSub(Q(1), p0))})$.`], correction: T`$p_1=${d(p0)}\times${d(P[0])}+${d(qSub(Q(1), p0))}\times${d(P[2])}=${d(p1)}$, $q_1=${d(q1)}$` },
      { consigne: T`Calcule $P^2$.`, cap: "matrices",
        attendu: NU(P2.map(d).join(";"), [er(P.map(x => d(qMul(x, x))).join(";"), "On ne met pas chaque coefficient au carré : produit ligne × colonne.")], { matrice: 2, prefixe: "P^2=" }),
        indices: ["Ligne × colonne."], correction: T`$P^2=${texMatrice(P2.map(d).join(";"), 2)}$` },
      { consigne: T`Interprète le coefficient ligne 1, colonne 2 de $P^2$ : quelle est la probabilité qu'un abonné A soit en B deux mois plus tard ?`, cap: "markov",
        attendu: N(d(P2[1]), "fini", [er(d(a), "Ça, c'est après un mois.")]), indices: ["C'est le coefficient (1 ; 2) de P²."], correction: T`$${d(P2[1])}$` },
      { consigne: T`Donne la distribution invariante $(p\;q)$.`, cap: "markov",
        attendu: NU(`${texQ(st)};${texQ(qSub(Q(1), st))}`), indices: [T`$p=p(1-a)+(1-p)b$, soit $p=\frac{b}{a+b}$.`], correction: T`$p=\frac{${d(b)}}{${d(qAdd(a, b))}}=${texQ(st)}$ et $q=${texQ(qSub(Q(1), st))}$.` }
    ]
  };
});
