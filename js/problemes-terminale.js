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

/* ===================== Exercices inspirés de l'analyse des sujets de spécialité 2026 =====================
   Structures relevées dans les annales (APMEP) ; énoncés, contextes et nombres propres à Tremplin. */
const vraiFaux = (vrai, msg) => ({ type: "qcm", choix: ["Vrai", "Faux"], valeur: vrai ? 0 : 1, erreurs: [{ valeur: vrai ? 1 : 0, msg }] });
const premierN = (f, max = 500) => { let n = 0; while (!f(n) && n < max) n++; return n; };

/* 10. Probabilités complètes : arbre, Bayes, binomiale, seuil, Bienaymé-Tchebychev */
pbT("t-probas", "Une chaîne de fabrication", ["tspe"], "Probabilités conditionnelles, binomiale, concentration", ["proba-cond", "probas-totales", "loi-binomiale", "somme-va"], r => {
  const pa = r.choix([Q(6, 10), Q(7, 10), Q(65, 100)]), da = r.choix([Q(2, 100), Q(3, 100), Q(4, 100)]), db = r.choix([Q(5, 100), Q(6, 100), Q(8, 100)]);
  const pb = qSub(Q(1), pa), D = qAdd(qMul(pa, da), qMul(pb, db)), AD = qMul(pa, da), d = texDec, pd = qVal(D);
  const seuil = r.choix([Q(9, 10), Q(95, 100), Q(99, 100)]), n = premierN(k => 1 - (1 - pd) ** k >= qVal(seuil));
  const N2 = r.choix([100, 200, 400]), V = qMul(Q(N2), qMul(D, qSub(Q(1), D))), del = r.choix([10, 15, 20]);
  return {
    contexte: T`Une usine a deux machines. La machine A fabrique $${d(qMul(pa, Q(100)))}\,\%$ des pièces, la machine B les autres. $${d(qMul(da, Q(100)))}\,\%$ des pièces de A et $${d(qMul(db, Q(100)))}\,\%$ des pièces de B sont défectueuses. On prélève une pièce au hasard ; $A$ : « elle vient de la machine A », $D$ : « elle est défectueuse ».`,
    aide: "",
    questions: [
      { consigne: T`Calcule $P(A\cap D)$.`, cap: "proba-cond", attendu: N(d(AD), "fini", [er(d(da), T`$P_A(D)$ est une probabilité conditionnelle ; il faut multiplier par $P(A)$.`)]), indices: [T`$P(A\cap D)=P(A)\times P_A(D)$`], correction: T`$${d(pa)}\times${d(da)}=${d(AD)}$` },
      { consigne: T`Montre que $P(D)=${d(D)}$ : donne le calcul de $P(\overline{A}\cap D)$.`, cap: "probas-totales", attendu: N(d(qMul(pb, db)), "fini", [er(d(db), T`Multiplie par $P(\overline{A})=${d(pb)}$.`)]), indices: ["Formule des probabilités totales."], correction: T`$P(\overline{A}\cap D)=${d(pb)}\times${d(db)}=${d(qMul(pb, db))}$, donc $P(D)=${d(AD)}+${d(qMul(pb, db))}=${d(D)}$.` },
      { consigne: T`Une pièce est défectueuse. Quelle est la probabilité qu'elle vienne de la machine A ? Arrondis à $0{,}01$.`, cap: "proba-cond",
        attendu: N(arr(qVal(AD) / pd, 2), "fini", [er(d(da), T`Ça, c'est $P_A(D)$ : on cherche $P_D(A)$.`)]), indices: [T`$P_D(A)=\frac{P(A\cap D)}{P(D)}$`], correction: T`$P_D(A)=\frac{${d(AD)}}{${d(D)}}\approx${arr(qVal(AD) / pd, 2)}$` },
      { consigne: T`On prélève $n$ pièces, assimilées à des tirages avec remise. Quel est le plus petit $n$ pour lequel la probabilité d'avoir au moins une pièce défectueuse dépasse $${d(seuil)}$ ?`, cap: "loi-binomiale",
        attendu: N(String(n), "fini", [er(String(n - 1), `Pour n = ${n - 1}, la probabilité est encore inférieure à ${txtDec(seuil)}.`)]),
        indices: [T`$P(X\geqslant1)=1-${d(qSub(Q(1), D))}^n$`, T`Résous $1-${d(qSub(Q(1), D))}^n\geqslant${d(seuil)}$ avec le logarithme, ou à la calculatrice.`], correction: T`$n\geqslant\frac{\ln(${d(qSub(Q(1), seuil))})}{\ln(${d(qSub(Q(1), D))})}\approx${arr(Math.log(1 - qVal(seuil)) / Math.log(1 - pd), 1)}$ : $n=${n}$.` },
      { consigne: T`Sur un lot de $${N2}$ pièces, $X$ suit la loi $\mathcal{B}(${N2}\,;${d(D)})$. Calcule $V(X)$.`, cap: "somme-va",
        attendu: N(d(V), "fini", [er(d(qMul(Q(N2), D)), T`Ça, c'est $E(X)$.`)]), indices: [T`$V(X)=np(1-p)$`], correction: T`$V(X)=${N2}\times${d(D)}\times${d(qSub(Q(1), D))}=${d(V)}$` },
      { consigne: T`D'après l'inégalité de Bienaymé-Tchebychev, $P(|X-E(X)|\geqslant${del})$ est inférieure ou égale à quel nombre ? Arrondis à $0{,}001$.`, cap: "somme-va",
        attendu: N(arr(qVal(V) / del ** 2, 3), "fini", [er(arr(qVal(V) / del, 3), T`Le dénominateur est $\delta^2=${del * del}$.`)]), indices: [T`$P(|X-E(X)|\geqslant\delta)\leqslant\frac{V(X)}{\delta^2}$`], correction: T`$\frac{${d(V)}}{${del * del}}\approx${arr(qVal(V) / del ** 2, 3)}$` }
    ]
  };
});

/* 11. Suite homographique et suite auxiliaire */
pbT("t-homographique", "Une suite homographique", ["tspe"], "Suites récurrentes, suite auxiliaire, limite", ["recurrence", "limites-suites", "suites-geo"], r => {
  const [a, b] = r.choix([[2, 1], [3, 1], [4, 1], [3, 2], [4, 2], [5, 2], [6, 3]]), u0 = r.ent(1, 3), L = a - b, q = Q(b, a);
  const f = x => a * x / (x + b), u1 = qDiv(Q(a * u0), Q(u0 + b)), c = Q(1, a - b);
  let x = u0, n = 0; while (Math.abs(x - L) >= .01) { x = f(x); n++; }
  return {
    contexte: T`Soit $f$ la fonction définie sur $[0\,;+\infty[$ par $f(x)=\dfrac{${a}x}{x+${b}}$, et la suite définie par $u_0=${u0}$ et $u_{n+1}=f(u_n)$. On admet que $u_n>0$ pour tout $n$. On pose $w_n=\dfrac{1}{u_n}-${texQ(c)}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $u_1$ (valeur exacte).`, cap: "recurrence", attendu: N(texQ(u1)), indices: [T`$u_1=f(${u0})$`], correction: T`$u_1=\frac{${a * u0}}{${u0 + b}}=${texQ(u1)}$` },
      { consigne: T`Calcule $f'(x)$.`, cap: "recurrence",
        attendu: FN(T`\frac{${a * b}}{(x+${b})^2}`, [er(T`\frac{${a}}{(x+${b})^2}`, T`$\left(\frac{u}{v}\right)'=\frac{u'v-uv'}{v^2}$ : ici $u'v-uv'=${a}(x+${b})-${a}x$.`)].filter(() => b !== 1), { prefixe: "f'(x)=" }),
        indices: [T`Dérivée d'un quotient.`], correction: T`$f'(x)=\frac{${a}(x+${b})-${a}x}{(x+${b})^2}=\frac{${a * b}}{(x+${b})^2}>0$ : $f$ est croissante.` },
      { consigne: T`La suite $(u_n)$ converge vers un réel $\ell>0$ qui vérifie $f(\ell)=\ell$. Que vaut $\ell$ ?`, cap: "limites-suites",
        attendu: N(String(L), "fini", [er("0", "0 vérifie aussi f(x) = x, mais la limite est strictement positive ici.")]),
        indices: [T`$\frac{${a}\ell}{\ell+${b}}=\ell\iff ${a}\ell=\ell^2+${b}\ell$`], correction: T`$\ell(\ell-${L})=0$ et $\ell>0$ : $\ell=${L}$.` },
      { consigne: T`Montre que $(w_n)$ est géométrique : quelle est sa raison ?`, cap: "suites-geo",
        attendu: N(texQ(q), "fini", [er(texQ(Q(a, b)), T`$\frac{1}{u_{n+1}}=\frac{1}{${a}}+\frac{${b}}{${a}}\cdot\frac{1}{u_n}$ : la raison est $\frac{${b}}{${a}}$.`)]),
        indices: [T`$\frac{1}{u_{n+1}}=\frac{u_n+${b}}{${a}u_n}=\frac{1}{${a}}+\frac{${b}}{${a}}\times\frac{1}{u_n}$`], correction: T`$w_{n+1}=\frac{${b}}{${a}}\cdot\frac{1}{u_n}+\frac{1}{${a}}-${texQ(c)}=\frac{${b}}{${a}}\,w_n$ : raison $${texQ(q)}$.` },
      { consigne: T`Exprime $w_n$ en fonction de $n$.`, cap: "suites-geo",
        attendu: FN(T`${texQ(qSub(Q(1, u0), c))}\times\left(${texQ(q)}\right)^{n}`, [er(T`${texQ(Q(1, u0))}\times\left(${texQ(q)}\right)^{n}`, T`Le premier terme est $w_0=\frac{1}{u_0}-${texQ(c)}$.`)], { lettre: "n", points: [0, 1, 2, 3, 4], prefixe: "w_n=" }),
        indices: [T`$w_0=${texQ(Q(1, u0))}-${texQ(c)}=${texQ(qSub(Q(1, u0), c))}$`], correction: T`$w_n=${texQ(qSub(Q(1, u0), c))}\times\left(${texQ(q)}\right)^{n}$` },
      { consigne: T`Un programme cherche le premier rang $n$ tel que $|u_n-${L}|<0{,}01$. Quel rang renvoie-t-il ?`, cap: "limites-suites",
        attendu: N(String(n), "fini", [er(String(n - 1), "À ce rang, l'écart est encore supérieur ou égal à 0,01.")]),
        indices: ["Calcule les termes successifs à la calculatrice (mode suite), ou utilise u_n = 1/(w_n + c)."], correction: T`À la calculatrice, le premier rang est $n=${n}$.` }
    ]
  };
});

/* 12. Équation différentielle : refroidissement, temps d'atteinte */
pbT("t-edo", "Le refroidissement d'une boisson", ["tspe", "tcomp"], "Équations différentielles, logarithme", ["equations-diff", "logarithme"], r => {
  const [k, kT] = r.choix([[.1, T`0{,}1`], [.05, T`0{,}05`], [.2, T`0{,}2`]]), Ta = r.choix([18, 20, 22]), T0 = r.choix([80, 85, 90]), cible = r.choix([40, 45, 50]);
  const C = T0 - Ta, tc = Math.log(C / (cible - Ta)) / k, b = Q(Math.round(k * Ta * 100), 100);
  return {
    contexte: T`Une boisson est servie à $${T0}$ °C dans une pièce à $${Ta}$ °C. Sa température $\theta(t)$, en °C, au bout de $t$ minutes, vérifie l'équation différentielle $(E)$ : $y'=-${kT}\,y+${texDec(b)}$, avec $\theta(0)=${T0}$.`,
    aide: "",
    questions: [
      { consigne: T`Quelle fonction constante est solution de $(E)$ ?`, cap: "equations-diff", attendu: N(String(Ta), "fini", [er(texDec(b), T`Une constante $c$ vérifie $0=-${kT}c+${texDec(b)}$.`)], { prefixe: "y=" }), indices: [T`Si $y=c$, alors $y'=0$.`], correction: T`$c=\frac{${texDec(b)}}{${kT}}=${Ta}$` },
      { consigne: "Quelles sont les solutions de (E) ?", cap: "equations-diff",
        attendu: qcm(r, T`$y(t)=Ce^{-${kT}t}+${Ta}$, $C\in\mathbb{R}$`, [[T`$y(t)=Ce^{${kT}t}+${Ta}$, $C\in\mathbb{R}$`, T`L'équation est $y'=ay+b$ avec $a=-${kT}$ : l'exponentielle est $e^{at}$.`], [T`$y(t)=Ce^{-${kT}t}$, $C\in\mathbb{R}$`, "Il manque la solution constante."]]),
        indices: [T`Solutions de $y'=ay+b$ : $Ce^{at}-\frac{b}{a}$.`], correction: T`$\theta(t)=Ce^{-${kT}t}+${Ta}$` },
      { consigne: T`Avec $\theta(0)=${T0}$, que vaut $C$ ?`, cap: "equations-diff", attendu: N(String(C), "fini", [er(String(T0), T`$\theta(0)=C+${Ta}$.`)], { prefixe: "C=" }), indices: [T`$e^0=1$`], correction: T`$C+${Ta}=${T0}$ donc $C=${C}$ : $\theta(t)=${C}e^{-${kT}t}+${Ta}$.` },
      { consigne: T`Quelle est la limite de $\theta(t)$ quand $t\to+\infty$ ?`, cap: "equations-diff", attendu: LIM(String(Ta), [er("0", "La boisson tend vers la température de la pièce, pas vers 0 °C.")]), indices: [T`$\lim e^{-${kT}t}=0$`], correction: T`$\lim\theta(t)=${Ta}$ : la boisson prend la température de la pièce.` },
      { consigne: T`Au bout de combien de minutes la boisson atteint-elle $${cible}$ °C ? Donne la valeur exacte.`, cap: "logarithme",
        attendu: RE(T`\frac{\ln\left(\frac{${C}}{${cible - Ta}}\right)}{${kT}}`, [er(T`\frac{\ln\left(\frac{${cible - Ta}}{${C}}\right)}{${kT}}`, "Le temps doit être positif : vérifie le sens du quotient.")]),
        indices: [T`Résous $${C}e^{-${kT}t}+${Ta}=${cible}$.`, T`$e^{-${kT}t}=\frac{${cible - Ta}}{${C}}$, puis applique $\ln$.`], correction: T`$t=\frac{1}{${kT}}\ln\left(\frac{${C}}{${cible - Ta}}\right)\approx${arr(tc, 1)}$ min` },
      { consigne: "Donne ce temps arrondi à la minute.", cap: "logarithme", attendu: N(String(Math.round(tc)), "fini", [er(String(Math.floor(tc) === Math.round(tc) ? Math.ceil(tc) : Math.floor(tc)), "Vérifie l'arrondi à l'unité.")].filter(e => e.valeur !== String(Math.round(tc)))), indices: ["Calculatrice."], correction: T`Environ $${Math.round(tc)}$ minutes.` }
    ]
  };
});

/* 13. f(x) = c + k ln(x)/x : asymptote, extremum, convexité, aire */
pbT("t-ln-quotient", "Une fonction quotient avec le logarithme", ["tspe", "tcomp"], "Logarithme, asymptote, primitive, aire", ["logarithme", "limites-fonctions", "primitives", "integrales"], r => {
  const k = r.ent(1, 4), c = r.ent(0, 2), m = r.choix([1, 2]), kc = k === 1 ? "" : String(k);
  const expr = T`${c ? `${c}+` : ""}${kc}\frac{\ln(x)}{x}`, maxi = c ? T`${c}+${kc}e^{-1}` : T`${kc}e^{-1}`, aire = Q(k * m * m, 2);
  return {
    contexte: T`Soit $f$ la fonction définie sur $]0\,;+\infty[$ par $f(x)=${expr}$, et $\mathcal{C}$ sa courbe.`,
    aide: "",
    questions: [
      { consigne: T`Quelle est la limite de $f$ en $+\infty$ ?`, cap: "limites-fonctions", attendu: LIM(String(c), [er(T`+\infty`, T`Croissances comparées : $\frac{\ln x}{x}\to0$.`)]), indices: [T`$\lim\limits_{x\to+\infty}\frac{\ln x}{x}=0$`], correction: T`$\lim f=${c}$ : la droite $y=${c}$ est asymptote à $\mathcal{C}$.` },
      { consigne: T`Quelle est la limite de $f$ en $0$ ?`, cap: "limites-fonctions", attendu: LIM(T`-\infty`, [er(T`+\infty`, T`$\ln x\to-\infty$ et $\frac{1}{x}\to+\infty$ : le produit tend vers $-\infty$.`)]), indices: [T`$\frac{\ln x}{x}=\ln x\times\frac{1}{x}$`], correction: T`$\ln x\to-\infty$ et $\frac{1}{x}\to+\infty$ : $f(x)\to-\infty$ quand $x\to0$.` },
      { consigne: T`Calcule $f'(x)$.`, cap: "logarithme",
        attendu: FN(T`\frac{${k}(1-\ln(x))}{x^2}`, [er(T`\frac{${k}}{x^2}`, T`Dérivée d'un quotient : $\frac{\frac{1}{x}\times x-\ln x}{x^2}$.`)], { prefixe: "f'(x)=", points: [.5, 1, 2, 3, 5] }),
        indices: [T`$\left(\frac{u}{v}\right)'=\frac{u'v-uv'}{v^2}$ avec $u=\ln x$, $v=x$.`], correction: T`$f'(x)=${kc}\frac{1-\ln(x)}{x^2}$` },
      { consigne: T`$f$ admet un maximum : en quelle valeur de $x$ ? (valeur exacte)`, cap: "logarithme", attendu: RE("e", [er("1", T`$1-\ln x=0\iff\ln x=1$.`)]), indices: [T`$f'(x)$ a le signe de $1-\ln x$.`], correction: T`$1-\ln x=0\iff x=e$ ; $f'$ est positive avant, négative après.` },
      { consigne: "Donne la valeur exacte de ce maximum.", cap: "logarithme", attendu: RE(maxi, [er(String(c + k), T`$\ln(e)=1$, mais il faut encore diviser par $e$.`)]), indices: [T`$f(e)=${c ? `${c}+` : ""}${kc}\frac{\ln e}{e}$`], correction: T`$f(e)=${maxi}$` },
      { consigne: T`Une primitive de $\frac{\ln x}{x}$ est $\frac{(\ln x)^2}{2}$. Calcule $\displaystyle\int_1^{e^{${m}}}\left(f(x)-${c}\right)dx$ ; c'est l'aire entre $\mathcal{C}$ et son asymptote.`, cap: "integrales",
        attendu: N(texQ(aire), "fini", [er(String(k * m), T`$\left[\frac{(\ln x)^2}{2}\right]$ : il faut élever $\ln(e^{${m}})=${m}$ au carré et diviser par 2.`)].filter(e => e.valeur !== texQ(aire))),
        indices: [T`$${kc}\left[\frac{(\ln x)^2}{2}\right]_1^{e^{${m}}}$`], correction: T`$${kc}\times\frac{${m}^2-0}{2}=${texQ(aire)}$` }
    ]
  };
});

/* 14. Fonction trigonométrique sur [0 ; π] */
pbT("t-trigo", "Une fonction trigonométrique", ["tspe"], "Fonctions trigonométriques, convexité, intégrale", ["trigo-fonctions", "convexite", "integrales"], r => {
  const [kT, a, mini, integ] = r.choix([["2", T`\frac{\pi}{3}`, T`\frac{\pi}{3}-\sqrt{3}`, T`\frac{\pi^2}{2}-4`], [T`\sqrt{2}`, T`\frac{\pi}{4}`, T`\frac{\pi}{4}-1`, T`\frac{\pi^2}{2}-2\sqrt{2}`]]);
  return {
    contexte: T`Soit $f$ la fonction définie sur $[0\,;\pi]$ par $f(x)=x-${kT}\sin(x)$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $f'(x)$.`, cap: "trigo-fonctions", attendu: FN(T`1-${kT}\cos(x)`, [er(T`1+${kT}\cos(x)`, T`$(\sin x)'=\cos x$, donc $(-${kT}\sin x)'=-${kT}\cos x$.`), er(T`1-${kT}\sin(x)`, T`La dérivée de $\sin$ est $\cos$.`)], { prefixe: "f'(x)=" }), indices: [T`$(\sin x)'=\cos x$`], correction: T`$f'(x)=1-${kT}\cos(x)$` },
      { consigne: T`Résous $f'(x)=0$ sur $[0\,;\pi]$.`, cap: "trigo-fonctions", attendu: SOL(a, [er(T`-${a}`, T`On cherche $x$ dans $[0\,;\pi]$.`)]), indices: [T`$\cos x=\frac{1}{${kT}}$`], correction: T`$\cos x=\frac{1}{${kT}}$ sur $[0\,;\pi]$ : $x=${a}$.` },
      { consigne: T`$f$ est décroissante sur $[0\,;${a}]$ puis croissante. Donne la valeur exacte de son minimum.`, cap: "trigo-fonctions", attendu: RE(mini), indices: [T`$f(${a})=${a}-${kT}\sin\left(${a}\right)$`], correction: T`$f(${a})=${mini}$` },
      { consigne: T`Calcule $f''(x)$.`, cap: "convexite", attendu: FN(T`${kT}\sin(x)`, [er(T`-${kT}\sin(x)`, T`$(\cos x)'=-\sin x$, donc $(-${kT}\cos x)'=${kT}\sin x$.`)], { prefixe: "f''(x)=" }), indices: [T`Dérive $f'(x)=1-${kT}\cos x$.`], correction: T`$f''(x)=${kT}\sin(x)$` },
      { consigne: T`Sur $[0\,;\pi]$, la fonction $f$ est :`, cap: "convexite", attendu: qcm(r, "convexe", [["concave", T`$\sin x\geqslant0$ sur $[0\,;\pi]$, donc $f''\geqslant0$.`], ["ni convexe ni concave", T`$f''$ ne change pas de signe sur $[0\,;\pi]$.`]]), indices: [T`Signe de $\sin x$ sur $[0\,;\pi]$.`], correction: T`$f''(x)=${kT}\sin x\geqslant0$ : $f$ est convexe.` },
      { consigne: T`Calcule la valeur exacte de $\displaystyle\int_0^{\pi}f(x)\,dx$.`, cap: "integrales", attendu: RE(integ, [er(T`\frac{\pi^2}{2}`, T`N'oublie pas $\int_0^\pi ${kT}\sin x\,dx$.`)]), indices: [T`Une primitive de $f$ est $\frac{x^2}{2}+${kT}\cos x$.`], correction: T`$\left[\frac{x^2}{2}+${kT}\cos x\right]_0^\pi=\frac{\pi^2}{2}-${kT}-${kT}=${integ}$` }
    ]
  };
});

/* 15. Dénombrement et probabilités */
pbT("t-comite", "Former une équipe", ["tspe"], "Dénombrement, probabilités, binomiale", ["denombrement", "loi-binomiale"], r => {
  const f = r.ent(8, 14), g = r.ent(8, 14), n = f + g, k = r.choix([3, 4]), tot = binom(n, k), mixte = tot - binom(f, k) - binom(g, k);
  const pp = Q(binom(f, 1) * binom(g, k - 1), tot);
  return {
    contexte: T`Un club compte $${f}$ filles et $${g}$ garçons. On forme au hasard une équipe de $${k}$ personnes (sans ordre ni rôle).`,
    aide: "",
    questions: [
      { consigne: "Combien d'équipes différentes peut-on former ?", cap: "denombrement", attendu: N(String(tot), "fini", [er(String(Array.from({ length: k }, (_, i) => n - i).reduce((x, y) => x * y, 1)), `L'ordre ne compte pas : divise par ${k}!.`), er(String(n ** k), "Une même personne ne peut pas être choisie deux fois.")]), indices: [T`$\binom{${n}}{${k}}$`], correction: T`$\binom{${n}}{${k}}=${tot}$` },
      { consigne: "Combien d'équipes ne comportent que des filles ?", cap: "denombrement", attendu: N(String(binom(f, k))), indices: [T`On choisit les ${k} parmi les ${f} filles.`], correction: T`$\binom{${f}}{${k}}=${binom(f, k)}$` },
      { consigne: "Combien d'équipes comportent au moins une fille et au moins un garçon ?", cap: "denombrement", attendu: N(String(mixte), "fini", [er(String(tot - binom(f, k)), "Il faut aussi retirer les équipes de garçons seulement.")]), indices: ["Passe par le complémentaire : toutes les équipes, moins les équipes non mixtes."], correction: T`$${tot}-${binom(f, k)}-${binom(g, k)}=${mixte}$` },
      { consigne: "Quelle est la probabilité que l'équipe compte exactement une fille ? (fraction irréductible)", cap: "denombrement", attendu: N(texQ(pp)), indices: [T`Une fille parmi ${f}, et ${k - 1} garçons parmi ${g}.`], correction: T`$\frac{${f}\times\binom{${g}}{${k - 1}}}{${tot}}=${texQ(pp)}$` },
      { consigne: T`On répète ce tirage $5$ fois, de façon indépendante. Quelle est la probabilité d'obtenir au moins une fois une équipe 100 % féminine ? Arrondis à $0{,}001$.`, cap: "loi-binomiale",
        attendu: N(arr(1 - (1 - binom(f, k) / tot) ** 5, 3), "fini", [er(arr(5 * binom(f, k) / tot, 3), "On ne multiplie pas par 5 : passe par l'événement contraire.")]),
        indices: [T`$1-\left(1-\frac{${binom(f, k)}}{${tot}}\right)^5$`], correction: T`$1-\left(1-\frac{${binom(f, k)}}{${tot}}\right)^5\approx${arr(1 - (1 - binom(f, k) / tot) ** 5, 3)}$` }
    ]
  };
});

/* 16. Vrai ou faux : cinq affirmations tirées de plusieurs thèmes */
const AFFIRMATIONS = [
  r => { const n = r.ent(4, 9), k = r.choix([2, 3]), v = r.oui(), val = v ? n ** k : fact(n) / fact(n - k); return { t: T`Avec ${n} chiffres différents, on peut former $${val}$ codes de ${k} chiffres, répétitions permises.`, vrai: val === n ** k, msg: T`Répétitions permises : $${n}^{${k}}=${n ** k}$ codes.`, cap: "denombrement" }; },
  r => { const a = r.nz(-3, 3), b = r.ent(1, 6), v = r.oui(), c = v ? -b / a : b / a; return { t: T`La fonction constante $y=${texQ(Q(v ? -b : b, a))}$ est solution de $y'=${a}y+${b}$.`, vrai: v, msg: T`Une constante $c$ est solution si $${a}c+${b}=0$, soit $c=${texQ(Q(-b, a))}$.`, cap: "equations-diff" }; },
  r => { const a = r.hors(-3, 3, [0, 1, -1]), v = r.oui(); return { t: T`La fonction $x\mapsto e^{${a}x}$ est ${v ? "convexe" : "concave"} sur $\mathbb{R}$.`, vrai: v, msg: T`Sa dérivée seconde, $${a * a}e^{${a}x}$, est positive : elle est convexe.`, cap: "convexite" }; },
  r => { const v = r.oui(); return { t: T`La suite de terme général $\frac{${v ? "\\sin" : "n+\\cos"}(n)}{n+1}$ converge vers ${v ? "$0$" : "$0$"}.`, vrai: v, msg: v ? T`$-1\leqslant\sin n\leqslant1$ : par encadrement, la limite est $0$.` : T`$\frac{n+\cos n}{n+1}$ tend vers $1$ (encadrement), pas vers $0$.`, cap: "limites-suites" }; },
  r => { const a = r.ent(1, 4), v = r.oui(); return { t: T`$\displaystyle\int_{-${a}}^{${a}}x\cos(x)\,dx=${v ? "0" : `2\\int_0^{${a}}x\\cos(x)\\,dx`}$.`, vrai: v, msg: T`$x\mapsto x\cos x$ est impaire : son intégrale sur $[-${a}\,;${a}]$ est nulle.`, cap: "integrales" }; },
  r => { const n = r.choix([20, 50, 100]), p = r.choix([.1, .2, .5]), v = r.oui(), E = n * p; return { t: T`Si $X\sim\mathcal{B}(${n}\,;${String(p).replace(".", "{,}")})$, alors $E(X)=${v ? E : E + 1}$.`, vrai: v, msg: T`$E(X)=np=${E}$.`, cap: "loi-binomiale" }; },
  r => { const q = r.choix([Q(1, 2), Q(1, 3), Q(2, 3)]), v = r.oui(), S = qDiv(Q(1), qSub(Q(1), q)); return { t: T`La somme $1+${texQ(q)}+\left(${texQ(q)}\right)^2+\cdots+\left(${texQ(q)}\right)^n$ tend vers $${v ? texQ(S) : "+\\infty"}$ quand $n\to+\infty$.`, vrai: v, msg: T`C'est $\frac{1-q^{n+1}}{1-q}$ avec $0<q<1$ : la limite est $\frac{1}{1-q}=${texQ(S)}$.`, cap: "limites-suites" }; },
  r => { const a = r.ent(2, 9), v = r.oui(); return { t: T`L'équation $\ln(x)=${v ? "" : "-"}${a}$ a pour solution $x=e^{${a}}$.`, vrai: v, msg: T`$\ln(x)=${v ? "" : "-"}${a}\iff x=e^{${v ? "" : "-"}${a}}$.`, cap: "logarithme" }; }
];
pbT("t-vrai-faux", "Vrai ou faux", ["tspe"], "Plusieurs thèmes", ["denombrement", "equations-diff", "convexite", "limites-suites", "integrales", "loi-binomiale", "logarithme"], r => {
  const l = r.melange(AFFIRMATIONS.map((g, i) => i)).slice(0, 5).map(i => AFFIRMATIONS[i](r));
  return {
    contexte: "Pour chacune des affirmations suivantes, indique si elle est vraie ou fausse. Sur une copie, chaque réponse doit être justifiée ; une réponse sans justification ne rapporte pas de point.",
    aide: "",
    questions: l.map((a, i) => ({ consigne: T`Affirmation ${i + 1} : ${a.t}`, cap: a.cap, attendu: vraiFaux(a.vrai, a.msg), indices: ["Vérifie l'affirmation par un calcul ou un contre-exemple."], correction: `${a.vrai ? "Vraie" : "Fausse"}. ${a.msg}` }))
  };
});

/* 17. Tétraèdre « coin de cube » : plan, distance par le calcul et par le volume */
pbT("t-tetraedre", "Un tétraèdre et une distance", ["tspe"], "Géométrie dans l'espace, volume", ["plans-espace", "vecteurs-espace"], r => {
  let a, b, c; do { [a, b, c] = [r.choix([1, 2, 3, 4, 6]), r.choix([1, 2, 3, 4, 6]), r.choix([1, 2, 3, 4, 6])]; } while (a === b && b === c);
  const g = pgcdT(pgcdT(b * c, a * c), a * b), n = [b * c / g, a * c / g, a * b / g], dd = -n[0] * a, S = n[0] ** 2 + n[1] ** 2 + n[2] ** 2;
  const S2 = (b * c) ** 2 + (a * c) ** 2 + (a * b) ** 2, V = Q(a * b * c, 6), racS = Number.isInteger(Math.sqrt(S)) ? String(Math.sqrt(S)) : T`\sqrt{${S}}`;
  const eq = T`${n[0] === 1 ? "" : n[0]}x+${n[1] === 1 ? "" : n[1]}y+${n[2] === 1 ? "" : n[2]}z`;
  return {
    contexte: T`Dans un repère orthonormé $(O\,;\vec\imath,\vec\jmath,\vec k)$, on considère les points $${pt3("A", a, 0, 0)}$, $${pt3("B", 0, b, 0)}$ et $${pt3("C", 0, 0, c)}$, et le vecteur $${vec3("n", ...n)}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $\vec n\cdot\overrightarrow{AB}$.`, cap: "plans-espace", attendu: N("0"), indices: [T`$\overrightarrow{AB}\begin{pmatrix}${-a}\\${b}\\0\end{pmatrix}$`], correction: T`$${n[0]}\times${par(-a)}+${n[1]}\times${b}+${n[2]}\times0=0$ ; de même $\vec n\cdot\overrightarrow{AC}=0$ : $\vec n$ est normal au plan $(ABC)$.` },
      { consigne: T`Le plan $(ABC)$ a une équation $${eq}+d=0$. Que vaut $d$ ?`, cap: "plans-espace", attendu: N(String(dd), "fini", [er(String(-dd), "Remplace par les coordonnées de A : la somme doit être nulle.")], { prefixe: "d=" }), indices: [T`$A$ appartient au plan.`], correction: T`$${n[0] * a}+d=0$ donc $d=${dd}$.` },
      { consigne: T`Le projeté orthogonal $H$ de $O$ sur $(ABC)$ est $O+t\,\vec n$ pour une valeur de $t$. Laquelle ?`, cap: "vecteurs-espace", attendu: N(texQ(Q(-dd, S)), "fini", [er(texQ(Q(dd, S)), "Remplace (x ; y ; z) = t·n dans l'équation du plan : vérifie le signe.")]), indices: [T`$${S}t${plusT(dd)}=0$`], correction: T`$${S}t${plusT(dd)}=0$ donc $t=${texQ(Q(-dd, S))}$.` },
      { consigne: T`Calcule la distance $OH$ (valeur exacte).`, cap: "plans-espace", attendu: RE(T`\frac{${-dd}}{${racS}}`, [er(texQ(Q(-dd, S)), T`C'est la valeur de $t$ ; $OH=|t|\times\|\vec n\|$.`)]), indices: [T`$OH=|t|\times\|\vec n\|$ avec $\|\vec n\|=${racS}$.`], correction: T`$OH=${texQ(Q(-dd, S))}\times${racS}=\frac{${-dd}}{${racS}}$` },
      { consigne: T`Le tétraèdre $OABC$ a pour base le triangle rectangle $OAB$ et pour hauteur $OC$. Calcule son volume.`, cap: "plans-espace", attendu: N(texQ(V), "fini", [er(texQ(Q(a * b * c, 2)), T`$V=\frac13\times\text{aire de la base}\times\text{hauteur}$ et l'aire de $OAB$ est $\frac{${a}\times${b}}{2}$.`)]), indices: [T`$V=\frac{1}{3}\times\frac{OA\times OB}{2}\times OC$`], correction: T`$V=\frac13\times\frac{${a}\times${b}}{2}\times${c}=${texQ(V)}$` },
      { consigne: T`En utilisant $V=\frac13\times\mathcal{A}(ABC)\times OH$, calcule l'aire du triangle $ABC$ (valeur exacte).`, cap: "plans-espace", attendu: RE(T`\frac{\sqrt{${S2}}}{2}`), indices: [T`$\mathcal{A}(ABC)=\frac{3V}{OH}$`], correction: T`$\mathcal{A}(ABC)=\frac{3\times${texQ(V)}}{OH}=\frac{\sqrt{${S2}}}{2}$` }
    ]
  };
});

/* Familles, pour composer des sujets équilibrés (un exercice de chaque famille dans un sujet complet). */
Object.entries({
  "t-binomiale": "probas", "t-probas": "probas", "t-comite": "probas", "t-duree-vie": "probas",
  "t-espace": "espace", "t-tetraedre": "espace",
  "t-ln": "fonctions", "t-integrale": "fonctions", "t-ln-quotient": "fonctions", "t-trigo": "fonctions",
  "t-suite": "suites", "t-homographique": "suites", "t-edo": "suites", "t-vrai-faux": "suites",
  "x-triangle": "complexes", "x-diophante": "arithmetique", "x-markov": "matrices"
}).forEach(([id, f]) => { const p = PROBLEMES.find(x => x.id === id); if (p) p.famille = f; });
