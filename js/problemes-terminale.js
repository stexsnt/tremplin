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
      { consigne: T`On suppose que, pour un certain entier naturel $n$, $u_n${monte ? T`\leqslant` : T`\geqslant`}${l}$. Quelle inégalité en déduit-on pour $u_{n+1}$ ?`, cap: "recurrence",
        attendu: qcm(r, T`$${aT}\,u_n+${bT}${monte ? T`\leqslant` : T`\geqslant`}${aT}\times${l}+${bT}$, donc $u_{n+1}${monte ? T`\leqslant` : T`\geqslant`}${l}$`,
          [[T`$${aT}\,u_n+${bT}${monte ? T`\geqslant` : T`\leqslant`}${aT}\times${l}+${bT}$`, T`On multiplie par $${aT}>0$ : le sens de l'inégalité ne change pas.`], [T`$u_{n+1}=${l}$`, "On ne peut pas conclure à une égalité à partir d'une inégalité."]]),
        indices: [T`Multiplie par $${aT}$ (positif), puis ajoute $${bT}$.`], correction: T`$${aT}\times${l}+${bT}=${l}$ : la propriété passe du rang $n$ au rang $n+1$ (hérédité). Comme $u_0=${u0}${monte ? T`\leqslant` : T`\geqslant`}${l}$ (initialisation), on conclut par récurrence : $u_n${monte ? T`\leqslant` : T`\geqslant`}${l}$ pour tout entier naturel $n$.` },
      { consigne: T`Montre que $(v_n)$ est géométrique : quelle est sa raison ?`, cap: "suites-geo",
        attendu: N(texDec(a), "fini", [er(bT, "La raison est le coefficient qui multiplie $v_n$.")]),
        indices: [T`$v_{n+1}=u_{n+1}-${l}=${aT}\,u_n+${bT}-${l}$`, T`Factorise par $${aT}$.`], correction: T`$v_{n+1}=${aT}\,u_n-${texDec(qMul(a, Q(l)))}=${aT}(u_n-${l})=${aT}\,v_n$ : raison $${aT}$.` },
      { consigne: T`Exprime $u_n$ en fonction de $n$.`, cap: "suites-geo",
        attendu: FN(T`${l}${plusT(u0 - l)}\times${aT}^{n}`, [er(T`${u0}\times${aT}^{n}`, T`C'est $v_n$ qui est géométrique, de premier terme $v_0=${u0 - l}$ ; puis $u_n=v_n+${l}$.`)], { lettre: "n", points: [0, 1, 2, 3, 4], prefixe: "u_n=" }),
        indices: [T`$v_n=v_0\times${aT}^n$ avec $v_0=${u0}-${l}=${u0 - l}$.`], correction: T`$u_n=${l}${plusT(u0 - l)}\times${aT}^{n}$` },
      { consigne: T`Quelle est la limite de la suite $(u_n)$ ?`, cap: "limites-suites",
        attendu: LIM(String(l), [er("0", T`$${aT}^n\to0$, mais $u_n=${l}+v_n$.`), er(T`+\infty`, T`$-1<${aT}<1$ : $${aT}^n$ tend vers 0.`)]),
        indices: [T`$-1<${aT}<1$ donc $\lim ${aT}^n=0$.`], correction: T`$\lim u_n=${l}$` },
      { consigne: T`À l'aide de la calculatrice, donne le plus petit entier $n$ tel que $|u_n-${l}|<1$.`, cap: "limites-suites",
        attendu: N(String(nMin)),
        indices: [T`$|u_n-${l}|=${Math.abs(u0 - l)}\times${aT}^n$ : cherche quand ce nombre passe sous 1 (tableau de valeurs ou logarithme).`], correction: T`$${Math.abs(u0 - l)}\times${aT}^n<1\iff n>\frac{-\ln(${Math.abs(u0 - l)})}{\ln(${aT})}$, soit $n\geqslant ${nMin}$.` },
      { consigne: T`On veut obtenir ce rang avec la fonction Python ci-dessous.` + codePy(["def rang():", `    u = ${u0}`, "    n = 0", `    while abs(u - ${l}) >= 1:`, "        ...", "        n = n + 1", "    return n"]) + "Par quelle instruction faut-il remplacer les pointillés ?", cap: "recurrence",
        attendu: qcm(r, `u = ${qVal(a)}*u + ${qVal(b)}`, [[`u = ${qVal(a)}*u`, T`La relation de récurrence est $u_{n+1}=${aT}\,u_n+${bT}$ : il manque $+${bT}$.`], [`n = ${qVal(a)}*n + ${qVal(b)}`, "C'est la suite u qu'on calcule de proche en proche ; n compte seulement les étapes."]]),
        indices: ["Dans la boucle, on passe du terme $u_n$ au terme suivant $u_{n+1}$."], correction: T`On remplace $u$ par le terme suivant : <code>u = ${qVal(a)}*u + ${qVal(b)}</code>. La fonction renvoie alors $${nMin}$.` }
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
      { consigne: T`On rappelle que $\frac{\ln(x)}{x}$ tend vers $0$ en $+\infty$. En écrivant $f(x)=x\left(1-${k}\frac{\ln(x)}{x}\right)$, donne la limite de $f$ en $+\infty$.`, cap: "limites-fonctions",
        attendu: LIM(T`+\infty`, [er("1", T`La parenthèse tend vers 1, mais elle est multipliée par $x$.`)]),
        indices: [T`Croissances comparées : $\lim\limits_{x\to+\infty}\frac{\ln(x)}{x}=0$.`], correction: T`La parenthèse tend vers $1$ et $x\to+\infty$ : $f(x)\to+\infty$ quand $x\to+\infty$.` },
      { consigne: T`Calcule $f'(x)$.`, cap: "logarithme",
        attendu: FN(T`1-\frac{${k}}{x}`, [er(T`1-${k}\ln(x)`, T`La dérivée de $\ln(x)$ est $\frac{1}{x}$.`), er(T`-\frac{${k}}{x}`, T`N'oublie pas la dérivée de $x$, qui vaut 1.`)], { prefixe: "f'(x)=", points: [.5, 1, 2, 3, 5] }),
        indices: [T`$(\ln x)'=\frac{1}{x}$.`], correction: T`$f'(x)=1-\frac{${k}}{x}=\frac{x-${k}}{x}$` },
      { consigne: T`Résous $f'(x)=0$ sur $]0\,;+\infty[$.`, cap: "logarithme",
        attendu: SOL(String(k), [er(String(-k), T`Sur $]0\,;+\infty[$, $\frac{x-${k}}{x}=0\iff x=${k}$.`)]),
        indices: [T`$f'(x)=\frac{x-${k}}{x}$ et $x>0$.`], correction: T`$x=${k}$` },
      { consigne: T`Déduis-en que $f$ admet un minimum, et donne sa valeur exacte.`, cap: "logarithme",
        attendu: RE(m, [er(String(k), T`On demande $f(${k})$, pas l'abscisse du minimum.`)]),
        indices: [T`$f(${k})=${k}-${k}\ln(${k})$.`], correction: T`$f'(x)$ a le signe de $x-${k}$ : négatif sur $]0\,;${k}[$, positif sur $]${k}\,;+\infty[$. Le minimum est $f(${k})=${m}\approx${arr(k - k * Math.log(k), 2)}$` },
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
      { consigne: T`On rappelle que $\frac{e^x}{x}$ tend vers $+\infty$ en $+\infty$. Quelle est la limite de $f$ en $+\infty$ ?`, cap: "limites-fonctions",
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
      { consigne: T`Calcule de même $\vec n\cdot\overrightarrow{AC}$. Le vecteur $\vec n$ est-il normal au plan $(ABC)$ ?`, cap: "plans-espace",
        attendu: ouiNon(true, "Il est orthogonal à deux vecteurs non colinéaires du plan."),
        indices: ["Orthogonal à deux vecteurs non colinéaires du plan."], correction: T`$\vec n\cdot\overrightarrow{AC}=0$. $\overrightarrow{AB}$ et $\overrightarrow{AC}$ ne sont pas colinéaires et $\vec n$ leur est orthogonal : $\vec n$ est normal à $(ABC)$.` },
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
        indices: [`${n} épreuves identiques et indépendantes, à deux issues.`], correction: T`On répète $${n}$ fois, de façon indépendante, la même épreuve à deux issues (pièce défectueuse ou non) : $X\sim\mathcal{B}(${n}\,;${pT})$.` },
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
    contexte: T`La durée de vie $X$, en heures, d'une ampoule suit la loi exponentielle de paramètre $\lambda=${lT}$. On rappelle que $P(X\leqslant t)=1-e^{-\lambda t}$.`,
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
        attendu: RE(T`${moy}\ln(2)`, [er(String(moy / 2), "La durée médiane n'est pas la moitié de la moyenne : résous $1-e^{-\\lambda t}=0{,}5$.")]),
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
    contexte: T`On considère dans $\mathbb{C}$ l'équation $(E)$ : $z^2-${sT}z+${P}=0$. On note $A$ et $B$ les points d'affixes ses deux solutions, $A$ étant celui dont l'affixe $z_A$ a une partie imaginaire positive.`,
    aide: "",
    questions: [
      { consigne: T`Calcule le discriminant de $(E)$.`, cap: "complexes-equations",
        attendu: N(String(Math.round(S * S - 4 * P))), indices: [T`$\Delta=b^2-4ac$ avec $b=-${sT}$.`], correction: T`$\Delta=${Math.round(S * S)}-${4 * P}=${Math.round(S * S - 4 * P)}$` },
      { consigne: T`Résous $(E)$ (sépare les solutions par ;).`, cap: "complexes-equations",
        attendu: CX(`${z1};${z2}`), indices: [T`$z=\frac{${sT}\pm i\sqrt{${Math.round(4 * P - S * S)}}}{2}$`], correction: T`$S=\{${z1}\,;${z2}\}$` },
      { consigne: T`Calcule le module de $z_A$, l'affixe du point $A$.`, cap: "complexes-module",
        attendu: RE(mod, [er(String(P), T`Ça, c'est $|z_A|^2$.`)]), indices: [T`$|a+ib|=\sqrt{a^2+b^2}$`], correction: T`$|z_A|=\sqrt{${P}}=${mod}$` },
      { consigne: T`Écris $z_A$ sous forme exponentielle.`, cap: "complexes-module",
        attendu: CX(T`${mod}e^{i${th}}`, [], { forme: "exponentielle" }), indices: [T`Cherche $\theta$ tel que $\cos\theta=\frac{${aT}}{${mod}}$ et $\sin\theta=\frac{${bT}}{${mod}}$.`], correction: T`$\cos\theta=\frac{${aT}}{${mod}}$ et $\sin\theta=\frac{${bT}}{${mod}}$ : $\theta=${th}$ convient, donc $z_A=${mod}e^{i${th}}$.` },
      { consigne: T`Le triangle $OAB$ est :`, cap: "complexes-module",
        attendu: qcm(r, NAT[nature], Object.entries(NAT).filter(([k]) => k !== nature).map(([, v]) => [v, T`L'angle $\widehat{AOB}$ vaut deux fois l'argument de $z_A$, et $OA=OB$.`])),
        indices: [T`$OA=OB$ (solutions conjuguées) ; l'angle $\widehat{AOB}$ vaut $2\times${th}$.`], correction: T`$OA=OB=${mod}$ et $\widehat{AOB}=2\times${th}=${{ rectangle: T`\frac{\pi}{2}`, isocele: T`\frac{2\pi}{3}`, equilateral: T`\frac{\pi}{3}` }[nature]}$ : triangle ${NAT[nature]}.` }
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
        indices: [T`Soustrais : $${a}(x-x_0)=-${b}(y-y_0)$, puis théorème de Gauss.`], correction: T`$${a}(x-x_0)=${b}(y_0-y)$ et $\mathrm{PGCD}(${a}\,;${b})=1$ : d'après le théorème de Gauss, $${b}$ divise $x-x_0$. D'où $x=x_0+${b}k$, puis $y=y_0-${a}k$. Réciproquement, $${a}(x_0+${b}k)+${b}(y_0-${a}k)=${a}x_0+${b}y_0=${c}$ : tous ces couples conviennent. En partant d'une autre solution particulière, on obtient les mêmes couples.` },
      { consigne: T`Quelle est la plus petite valeur positive ou nulle de $x$ parmi les solutions ?`, cap: "congruences",
        attendu: N(String(xmin)), indices: [T`$x\equiv x_0\ [${b}]$ : cherche le reste de $${x0}$ dans la division par $${b}$.`], correction: T`$x\equiv${x0}\equiv${xmin}\ [${b}]$ : $x=${xmin}$, avec $y=${(c - a * xmin) / b}$.` }
    ]
  };
});

/* 8 bis. Maths expertes : Fermat et les congruences (carrés modulo 3, cubes modulo 9, presque-solutions) */
pbT("x-fermat", "Fermat à l'épreuve des congruences", ["texp"], "Arithmétique, congruences", ["congruences"], r => {
  const [a, b, c, m3] = r.choix([[3, 4, 5, 3], [5, 12, 13, 12], [8, 15, 17, 15], [7, 24, 25, 24], [20, 21, 29, 21], [12, 35, 37, 12], [9, 40, 41, 9], [28, 45, 53, 45], [11, 60, 61, 60], [33, 56, 65, 33]]);
  const [x, y] = r.oui() ? [a, b] : [b, a];
  const simpson = r.oui()
    ? { g: T`3987^{12}+4365^{12}`, d: T`4472^{12}`, n: 3, reste: "1", faux: "2", ind: T`$4472\equiv2\ [3]$ et $2^2=4\equiv1\ [3]$.`, cor: T`$3987$ et $4365$ sont divisibles par $3$ (sommes des chiffres $27$ et $18$) : le membre de gauche est $\equiv0\ [3]$. Or $4472\equiv2\ [3]$, donc $4472^{12}=(2^2)^6\equiv1\ [3]$. Les deux membres sont différents.`, msg: T`$4472\equiv2\ [3]$, mais l'exposant compte : $2^{12}=(2^2)^6$.` }
    : { g: T`1782^{12}+1841^{12}`, d: T`1922^{12}`, n: 2, reste: "0", faux: "1", ind: T`Quelle est la parité de $1922$, donc de $1922^{12}$ ?`, cor: T`$1922$ est pair, donc $1922^{12}\equiv0\ [2]$. Or $1782^{12}$ est pair et $1841^{12}$ est impair : leur somme est impaire, $\equiv1\ [2]$. Les deux membres sont différents.`, msg: T`$1$ est le reste de la somme $1782^{12}+1841^{12}$. On demande celui de $1922^{12}$, et $1922$ est pair.` };
  return {
    contexte: T`Vers 1637, Fermat affirme que pour tout entier $n\geqslant3$, l'équation $a^n+b^n=c^n$ n'a pas de solution en entiers strictement positifs. Pour $n=2$, il y en a : ce sont les triplets pythagoriciens. On étudie quelques conséquences de ces équations avec les congruences.`,
    aide: "",
    questions: [
      { consigne: T`Quels sont les restes possibles d'un carré $x^2$ dans la division par $3$ ?`, cap: "congruences",
        attendu: qcm(r, T`$0$ ou $1$`, [[T`$0$, $1$ ou $2$`, T`Teste $x\equiv0$, $1$, $2\ [3]$ : $2^2=4\equiv1\ [3]$. Le reste $2$ n'apparaît jamais.`], [T`$1$ seulement`, T`Si $x$ est multiple de $3$, $x^2\equiv0\ [3]$.`]]),
        indices: [T`Il suffit d'étudier $x\equiv0$, $x\equiv1$ et $x\equiv2\ [3]$.`], correction: T`$0^2=0$, $1^2=1$, $2^2=4\equiv1\ [3]$ : un carré est congru à $0$ ou $1$ modulo $3$.` },
      { consigne: T`On suppose $a^2+b^2=c^2$, avec $a$ et $b$ non divisibles par $3$. Quel serait le reste de $c^2$ dans la division par $3$ ?`, cap: "congruences",
        attendu: N("2", "fini", [er("1", T`$a^2\equiv1$ et $b^2\equiv1\ [3]$ : additionne.`)]),
        indices: [T`$a^2\equiv1\ [3]$ et $b^2\equiv1\ [3]$.`], correction: T`$c^2=a^2+b^2\equiv1+1=2\ [3]$, ce qui est impossible pour un carré : dans un triplet pythagoricien, $a$ ou $b$ est divisible par $3$.` },
      { consigne: T`Vérifie sur le triplet pythagoricien $(${x}\,;${y}\,;${c})$ : lequel de ces trois nombres est divisible par $3$ ?`, cap: "congruences",
        attendu: N(String(m3), "fini", [er(String(c), T`$${c}$ n'est pas divisible par $3$ : c'est $a$ ou $b$ qui l'est.`)]),
        indices: [T`Vérifie d'abord que $${x}^2+${y}^2=${c}^2$, puis cherche le multiple de $3$.`], correction: T`$${x}^2+${y}^2=${x * x + y * y}=${c}^2$ et $${m3}=3\times${m3 / 3}$.` },
      { consigne: T`Si $x$ n'est pas divisible par $3$, quels sont les restes possibles de $x^3$ dans la division par $9$ ?`, cap: "congruences",
        attendu: qcm(r, T`$1$ ou $8$`, [[T`$1$, $2$, $4$, $5$, $7$ ou $8$`, T`Calcule les cubes : $2^3=8$, $4^3=64\equiv1$, $5^3=125\equiv8\ [9]$… Il ne reste que deux valeurs.`], [T`$0$, $1$ ou $8$`, T`$0$ n'est possible que si $x$ est multiple de $3$.`]]),
        indices: [T`Calcule $x^3$ modulo $9$ pour $x=1$, $2$, $4$, $5$, $7$, $8$.`], correction: T`$1^3=1$, $2^3=8$, $4^3=64\equiv1$, $5^3=125\equiv8$, $7^3=343\equiv1$, $8^3=512\equiv8\ [9]$.` },
      { consigne: T`On suppose $a^3+b^3=c^3$, aucun des trois nombres n'étant divisible par $3$. Que peut-on en déduire ?`, cap: "congruences",
        attendu: qcm(r, T`$a^3+b^3\equiv0$, $2$ ou $7\ [9]$, alors que $c^3\equiv1$ ou $8\ [9]$ : c'est impossible`, [[T`$a^3+b^3\equiv1$ ou $8\ [9]$ : aucune contradiction`, T`$1+1=2$, $1+8=9\equiv0$, $8+8=16\equiv7\ [9]$.`], [T`$a^3+b^3\equiv2\ [9]$ seulement`, T`Il y a trois cas : $1+1$, $1+8$ et $8+8$.`]]),
        indices: [T`Additionne deux restes pris dans $\{1\,;8\}$, modulo $9$.`], correction: T`$1+1=2$, $1+8\equiv0$, $8+8\equiv7\ [9]$ : jamais $1$ ni $8$. Une solution de $a^3+b^3=c^3$ contient forcément un multiple de $3$. C'est le premier pas d'une démonstration complète pour $n=3$.` },
      { consigne: T`Une série télévisée affiche $${simpson.g}=${simpson.d}$, que la calculatrice semble confirmer. Quel est le reste de $${simpson.d}$ dans la division par $${simpson.n}$ ?`, cap: "congruences",
        attendu: N(simpson.reste, "fini", [er(simpson.faux, simpson.msg)]),
        indices: [simpson.ind], correction: simpson.cor }
    ]
  };
});

/* 9. Maths expertes : chaîne de Markov */
pbT("x-markov", "Un abonnement à deux formules", ["texp"], "Matrices, chaînes de Markov", ["markov", "matrices"], r => {
  const a = Q(r.ent(1, 4), 10), b = Q(r.ent(1, 4), 10), p0 = Q(r.hors(3, 7, [qVal(qDiv(qMul(b, Q(10)), qAdd(a, b)))]), 10), d = texDec;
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
        attendu: NU(`${texQ(st)};${texQ(qSub(Q(1), st))}`), indices: [T`Résous $(p\;q)P=(p\;q)$ avec $q=1-p$ : la première colonne donne $p=${d(P[0])}\,p+${d(b)}\,(1-p)$.`], correction: T`$p=\frac{${d(b)}}{${d(qAdd(a, b))}}=${texQ(st)}$ et $q=${texQ(qSub(Q(1), st))}$.` }
    ]
  };
});

/* ===================== Exercices inspirés de l'analyse des sujets de spécialité 2026 =====================
   Structures relevées dans les annales (APMEP) ; énoncés, contextes et nombres propres à Tremplin. */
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
      { consigne: T`Montre que $P(D)=${d(D)}$ : pour cela, donne la valeur de $P(\overline{A}\cap D)$.`, cap: "probas-totales", attendu: N(d(qMul(pb, db)), "fini", [er(d(db), T`Multiplie par $P(\overline{A})=${d(pb)}$.`)]), indices: ["Formule des probabilités totales."], correction: T`$P(\overline{A}\cap D)=${d(pb)}\times${d(db)}=${d(qMul(pb, db))}$, donc $P(D)=${d(AD)}+${d(qMul(pb, db))}=${d(D)}$.` },
      { consigne: T`Une pièce est défectueuse. Quelle est la probabilité qu'elle vienne de la machine A ? Arrondis à $0{,}01$.`, cap: "proba-cond",
        attendu: N(arr(qVal(AD) / pd, 2), "fini", [er(d(da), T`Ça, c'est $P_A(D)$ : on cherche $P_D(A)$.`)]), indices: [T`$P_D(A)=\frac{P(A\cap D)}{P(D)}$`], correction: T`$P_D(A)=\frac{${d(AD)}}{${d(D)}}\approx${arr(qVal(AD) / pd, 2)}$` },
      { consigne: T`On prélève $n$ pièces ; on assimile ces prélèvements à des tirages avec remise et on note $X$ le nombre de pièces défectueuses. Quel est le plus petit $n$ pour lequel la probabilité d'avoir au moins une pièce défectueuse dépasse $${d(seuil)}$ ?`, cap: "loi-binomiale",
        attendu: N(String(n), "fini", [er(String(n - 1), `Pour n = ${n - 1}, la probabilité est encore inférieure à ${txtDec(seuil)}.`)]),
        indices: [T`$P(X\geqslant1)=1-${d(qSub(Q(1), D))}^n$`, T`Résous $1-${d(qSub(Q(1), D))}^n\geqslant${d(seuil)}$ avec le logarithme, ou à la calculatrice.`], correction: T`$n\geqslant\frac{\ln(${d(qSub(Q(1), seuil))})}{\ln(${d(qSub(Q(1), D))})}\approx${arr(Math.log(1 - qVal(seuil)) / Math.log(1 - pd), 3)}$ : $n=${n}$.` },
      { consigne: T`Sur un lot de $${N2}$ pièces, $X$ suit la loi $\mathcal{B}(${N2}\,;${d(D)})$. Calcule la valeur exacte de $V(X)$, sans arrondir.`, cap: "somme-va",
        attendu: N(d(V), "fini", [er(d(qMul(Q(N2), D)), T`Ça, c'est $E(X)$.`)]), indices: [T`$V(X)=np(1-p)$`], correction: T`$V(X)=${N2}\times${d(D)}\times${d(qSub(Q(1), D))}=${d(V)}$` },
      { consigne: T`Quel majorant de $P(|X-E(X)|\geqslant${del})$ l'inégalité de Bienaymé-Tchebychev donne-t-elle ? Donne sa valeur arrondie à $0{,}001$ près.`, cap: "somme-va",
        attendu: N(arr(qVal(V) / del ** 2, 3), "fini", [er(arr(qVal(V) / del, 3), T`Le dénominateur est $\delta^2=${del * del}$.`)]), indices: [T`$P(|X-E(X)|\geqslant\delta)\leqslant\frac{V(X)}{\delta^2}$`], correction: T`$P(|X-E(X)|\geqslant${del})\leqslant\frac{V(X)}{${del}^2}=\frac{${d(V)}}{${del * del}}\approx${arr(qVal(V) / del ** 2, 3)}$` }
    ]
  };
});

/* 11. Suite homographique et suite auxiliaire */
pbT("t-homographique", "Une suite homographique", ["tspe"], "Suites récurrentes, suite auxiliaire, limite", ["recurrence", "limites-suites", "suites-geo"], r => {
  const [a, b] = r.choix([[2, 1], [3, 1], [4, 1], [3, 2], [4, 2], [5, 2], [6, 3]]), u0 = r.hors(1, 4, [a - b]), L = a - b, q = Q(b, a);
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
      { consigne: T`On admet que la suite $(u_n)$ converge vers un réel $\ell>0$ qui vérifie $f(\ell)=\ell$. Que vaut $\ell$ ?`, cap: "limites-suites",
        attendu: N(String(L), "fini", [er("0", "0 vérifie aussi f(x) = x, mais la limite est strictement positive ici.")]),
        indices: [T`$\frac{${a}\ell}{\ell+${b}}=\ell\iff ${a}\ell=\ell^2+${b}\ell$`], correction: T`$\ell(\ell-${L})=0$ et $\ell>0$ : $\ell=${L}$.` },
      { consigne: T`Montre que $(w_n)$ est géométrique : quelle est sa raison ?`, cap: "suites-geo",
        attendu: N(texQ(q), "fini", [er(texQ(Q(a, b)), T`$\frac{1}{u_{n+1}}=\frac{1}{${a}}+\frac{${b}}{${a}}\cdot\frac{1}{u_n}$ : la raison est $\frac{${b}}{${a}}$.`)]),
        indices: [T`$\frac{1}{u_{n+1}}=\frac{u_n+${b}}{${a}u_n}=\frac{1}{${a}}+\frac{${b}}{${a}}\times\frac{1}{u_n}$`], correction: T`$w_{n+1}=\frac{${b}}{${a}}\cdot\frac{1}{u_n}+\frac{1}{${a}}-${texQ(c)}=\frac{${b}}{${a}}\,w_n$ : raison $${texQ(q)}$.` },
      { consigne: T`Exprime $w_n$ en fonction de $n$.`, cap: "suites-geo",
        attendu: FN(T`${texQ(qSub(Q(1, u0), c))}\times\left(${texQ(q)}\right)^{n}`, [er(T`${texQ(Q(1, u0))}\times\left(${texQ(q)}\right)^{n}`, T`Le premier terme est $w_0=\frac{1}{u_0}-${texQ(c)}$.`)], { lettre: "n", points: [0, 1, 2, 3, 4], prefixe: "w_n=" }),
        indices: [T`$w_0=${texQ(Q(1, u0))}-${texQ(c)}=${texQ(qSub(Q(1, u0), c))}$`], correction: T`$w_n=${texQ(qSub(Q(1, u0), c))}\times\left(${texQ(q)}\right)^{n}$` },
      { consigne: T`On considère la fonction Python suivante.` + codePy(["def rang():", `    u = ${u0}`, "    n = 0", `    while abs(u - ${L}) >= 0.01:`, `        u = ${a}*u / (u + ${b})`, "        n = n + 1", "    return n"]) + T`Quelle valeur renvoie l'appel <code>rang()</code> ?`, cap: "limites-suites",
        attendu: N(String(n), "fini", [er(String(n - 1), "À ce rang, l'écart est encore supérieur ou égal à 0,01.")]),
        indices: [T`Calcule les termes successifs à la calculatrice (mode suite), ou utilise $u_n=\frac{1}{w_n+${texQ(c)}}$.`], correction: T`La fonction renvoie le premier rang $n$ tel que $|u_n-${L}|<0{,}01$ ; à la calculatrice (mode suite), on trouve $n=${n}$.` }
    ]
  };
});

/* 12. Équation différentielle : refroidissement, temps d'atteinte */
pbT("t-edo", "Le refroidissement d'une boisson", ["tspe", "tcomp"], "Équations différentielles, logarithme", ["equations-diff", "logarithme"], r => {
  const [k, kT] = r.choix([[.1, T`0{,}1`], [.05, T`0{,}05`], [.2, T`0{,}2`]]), Ta = r.choix([18, 20, 22]), T0 = r.choix([80, 85, 90]), cible = r.choix([40, 45, 50]);
  const C = T0 - Ta, tc = Math.log(C / (cible - Ta)) / k, b = Q(Math.round(k * Ta * 100), 100);
  let tp = 0; while (C * Math.exp(-k * tp) + Ta > cible) tp++;
  return {
    contexte: T`Une boisson est servie à $${T0}$ °C dans une pièce à $${Ta}$ °C. Sa température $\theta(t)$, en °C, au bout de $t$ minutes, vérifie l'équation différentielle $(E)$ : $y'=-${kT}\,y+${texDec(b)}$, avec $\theta(0)=${T0}$.`,
    aide: "",
    questions: [
      { consigne: T`Quelle fonction constante est solution de $(E)$ ?`, cap: "equations-diff", attendu: N(String(Ta), "fini", [er(texDec(b), T`Une constante $c$ vérifie $0=-${kT}c+${texDec(b)}$.`)], { prefixe: "y=" }), indices: [T`Si $y=c$, alors $y'=0$.`], correction: T`$c=\frac{${texDec(b)}}{${kT}}=${Ta}$` },
      { consigne: "Quelles sont les solutions de $(E)$ ?", cap: "equations-diff",
        attendu: qcm(r, T`$y(t)=Ce^{-${kT}t}+${Ta}$, $C\in\mathbb{R}$`, [[T`$y(t)=Ce^{${kT}t}+${Ta}$, $C\in\mathbb{R}$`, T`L'équation est $y'=ay+b$ avec $a=-${kT}$ : l'exponentielle est $e^{at}$.`], [T`$y(t)=Ce^{-${kT}t}$, $C\in\mathbb{R}$`, "Il manque la solution constante."]]),
        indices: [T`Solutions de $y'=ay+b$ : $Ce^{at}-\frac{b}{a}$.`], correction: T`$\theta(t)=Ce^{-${kT}t}+${Ta}$` },
      { consigne: T`Avec $\theta(0)=${T0}$, que vaut $C$ ?`, cap: "equations-diff", attendu: N(String(C), "fini", [er(String(T0), T`$\theta(0)=C+${Ta}$.`)], { prefixe: "C=" }), indices: [T`$e^0=1$`], correction: T`$C+${Ta}=${T0}$ donc $C=${C}$ : $\theta(t)=${C}e^{-${kT}t}+${Ta}$.` },
      { consigne: T`Quelle est la limite de $\theta(t)$ quand $t\to+\infty$ ?`, cap: "equations-diff", attendu: LIM(String(Ta), [er("0", "La boisson tend vers la température de la pièce, pas vers 0 °C.")]), indices: [T`$\lim e^{-${kT}t}=0$`], correction: T`$\lim\theta(t)=${Ta}$ : la boisson prend la température de la pièce.` },
      { consigne: T`Au bout de combien de minutes la boisson atteint-elle $${cible}$ °C ? Donne la valeur exacte.`, cap: "logarithme",
        attendu: RE(T`\frac{\ln\left(\frac{${C}}{${cible - Ta}}\right)}{${kT}}`, [er(T`\frac{\ln\left(\frac{${cible - Ta}}{${C}}\right)}{${kT}}`, "Le temps doit être positif : vérifie le sens du quotient.")]),
        indices: [T`Résous $${C}e^{-${kT}t}+${Ta}=${cible}$.`, T`$e^{-${kT}t}=\frac{${cible - Ta}}{${C}}$, puis applique $\ln$.`], correction: T`$t=\frac{1}{${kT}}\ln\left(\frac{${C}}{${cible - Ta}}\right)\approx${arr(tc, 1)}$ min` },
      { consigne: "Donne ce temps arrondi à la minute.", cap: "logarithme", attendu: N(String(Math.round(tc)), "fini", [er(String(Math.floor(tc) === Math.round(tc) ? Math.ceil(tc) : Math.floor(tc)), "Vérifie l'arrondi à l'unité.")].filter(e => e.valeur !== String(Math.round(tc)))), indices: ["Calculatrice."], correction: T`Environ $${Math.round(tc)}$ minutes.` },
      { consigne: "On considère la fonction Python suivante." + codePy(["from math import exp", "", "def temps():", "    t = 0", `    while ${C} * exp(-${k} * t) + ${Ta} > ${cible}:`, "        t = t + 1", "    return t"]) + "Quelle valeur renvoie l'appel <code>temps()</code> ? Que représente-t-elle ?", cap: "logarithme",
        attendu: N(String(tp), "fini", [er(String(tp - 1), T`À $t=${tp - 1}$ min, la boisson est encore au-dessus de $${cible}$ °C : la boucle continue.`)]),
        indices: [T`La fonction renvoie le plus petit entier $t$ tel que $\theta(t)\leqslant${cible}$.`, T`Utilise la valeur exacte trouvée : $t\approx${arr(tc, 2)}$.`],
        correction: T`$\theta(t)\leqslant${cible}\iff t\geqslant${arr(tc, 2)}$ : la fonction renvoie $${tp}$, le nombre de minutes entières au bout duquel la boisson est à $${cible}$ °C ou moins.` }
    ]
  };
});

/* 13. f(x) = c + k ln(x)/x : asymptote, extremum, convexité, aire */
pbT("t-ln-quotient", "Une fonction quotient avec le logarithme", ["tspe", "tcomp"], "Logarithme, asymptote, primitive, aire", ["logarithme", "limites-fonctions", "primitives", "integrales"], r => {
  const k = r.ent(1, 4), c = r.ent(0, 2), m = r.choix([1, 2]), kc = k === 1 ? "" : String(k);
  const expr = T`${c ? `${c}+` : ""}${kc}\frac{\ln(x)}{x}`, maxi = c ? T`${c}+${kc}e^{-1}` : T`${kc}e^{-1}`, aire = Q(k * m * m, 2), eT = m === 1 ? "e" : T`e^{${m}}`;
  return {
    contexte: T`Soit $f$ la fonction définie sur $]0\,;+\infty[$ par $f(x)=${expr}$, et $\mathcal{C}$ sa courbe.`,
    aide: "",
    questions: [
      { consigne: T`On rappelle que $\frac{\ln x}{x}$ tend vers $0$ en $+\infty$. Quelle est la limite de $f$ en $+\infty$ ?`, cap: "limites-fonctions", attendu: LIM(String(c), [er(T`+\infty`, T`Croissances comparées : $\frac{\ln x}{x}\to0$.`)]), indices: [T`$\lim\limits_{x\to+\infty}\frac{\ln x}{x}=0$`], correction: T`$\lim f=${c}$ : la droite $y=${c}$ est asymptote à $\mathcal{C}$.` },
      { consigne: T`Quelle est la limite de $f$ en $0$ ?`, cap: "limites-fonctions", attendu: LIM(T`-\infty`, [er(T`+\infty`, T`$\ln x\to-\infty$ et $\frac{1}{x}\to+\infty$ : le produit tend vers $-\infty$.`)]), indices: [T`$\frac{\ln x}{x}=\ln x\times\frac{1}{x}$`], correction: T`$\ln x\to-\infty$ et $\frac{1}{x}\to+\infty$ : $f(x)\to-\infty$ quand $x\to0$.` },
      { consigne: T`Calcule $f'(x)$.`, cap: "logarithme",
        attendu: FN(T`\frac{${k}(1-\ln(x))}{x^2}`, [er(T`\frac{${k}}{x^2}`, T`Dérivée d'un quotient : $\frac{\frac{1}{x}\times x-\ln x}{x^2}$.`)], { prefixe: "f'(x)=", points: [.5, 1, 2, 3, 5] }),
        indices: [T`$\left(\frac{u}{v}\right)'=\frac{u'v-uv'}{v^2}$ avec $u=\ln x$, $v=x$.`], correction: T`$f'(x)=${kc}\frac{1-\ln(x)}{x^2}$` },
      { consigne: T`$f$ admet un maximum : en quelle valeur de $x$ ? (valeur exacte)`, cap: "logarithme", attendu: RE("e", [er("1", T`$1-\ln x=0\iff\ln x=1$.`)]), indices: [T`$f'(x)$ a le signe de $1-\ln x$.`], correction: T`$1-\ln x=0\iff x=e$ ; $f'$ est positive avant, négative après.` },
      { consigne: "Donne la valeur exacte de ce maximum.", cap: "logarithme", attendu: RE(maxi, [er(String(c + k), T`$\ln(e)=1$, mais il faut encore diviser par $e$.`)]), indices: [T`$f(e)=${c ? `${c}+` : ""}${kc}\frac{\ln e}{e}$`], correction: T`$f(e)=${maxi}$` },
      { consigne: T`Une primitive de $\frac{\ln x}{x}$ est $\frac{(\ln x)^2}{2}$. Calcule $\displaystyle\int_1^{${eT}}${c ? T`\left(f(x)-${c}\right)` : "f(x)"}\,dx$ ; c'est l'aire, en unités d'aire, du domaine compris entre $\mathcal{C}$, son asymptote et les droites d'équations $x=1$ et $x=${eT}$.`, cap: "integrales",
        attendu: N(texQ(aire), "fini", [er(String(k * m), T`$\left[\frac{(\ln x)^2}{2}\right]$ : il faut élever $\ln(${eT})=${m}$ au carré et diviser par 2.`)].filter(e => e.valeur !== texQ(aire))),
        indices: [T`$${kc}\left[\frac{(\ln x)^2}{2}\right]_1^{${eT}}$`], correction: T`$${kc}\left[\frac{(\ln x)^2}{2}\right]_1^{${eT}}=${k === 1 ? "" : T`${k}\times`}\frac{${m}^2}{2}=${texQ(aire)}$` }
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
      { consigne: T`Sur $[0\,;\pi]$, $f$ est décroissante puis croissante. Donne la valeur exacte de son minimum.`, cap: "trigo-fonctions", attendu: RE(mini), indices: [T`$f(${a})=${a}-${kT}\sin\left(${a}\right)$`], correction: T`$f(${a})=${mini}$` },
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
      { consigne: "Combien d'équipes différentes peut-on former ?", cap: "denombrement", attendu: N(String(tot), "fini", [er(String(Array.from({ length: k }, (_, i) => n - i).reduce((x, y) => x * y, 1)), `L'ordre ne compte pas : divise par ${k}!.`), er(String(n ** k), "Une même personne ne peut pas être choisie deux fois.")]), indices: [T`$\binom{${n}}{${k}}$`], correction: T`$\binom{${n}}{${k}}=${milliers(tot)}$` },
      { consigne: "Combien d'équipes ne comportent que des filles ?", cap: "denombrement", attendu: N(String(binom(f, k))), indices: [T`On choisit les ${k} parmi les ${f} filles.`], correction: T`$\binom{${f}}{${k}}=${binom(f, k)}$` },
      { consigne: "Combien d'équipes comportent au moins une fille et au moins un garçon ?", cap: "denombrement", attendu: N(String(mixte), "fini", [er(String(tot - binom(f, k)), "Il faut aussi retirer les équipes de garçons seulement.")]), indices: ["Passe par le complémentaire : toutes les équipes, moins les équipes non mixtes."], correction: T`$${milliers(tot)}-${milliers(binom(f, k))}-${milliers(binom(g, k))}=${milliers(mixte)}$` },
      { consigne: "Quelle est la probabilité que l'équipe compte exactement une fille ? (fraction irréductible)", cap: "denombrement", attendu: N(texQ(pp)), indices: [T`Une fille parmi ${f}, et ${k - 1} garçons parmi ${g}.`], correction: T`$\frac{${f}\times\binom{${g}}{${k - 1}}}{${milliers(tot)}}=${texQ(pp)}$` },
      { consigne: T`On répète ce tirage $5$ fois, de façon indépendante. Quelle est la probabilité d'obtenir au moins une fois une équipe 100 % féminine ? Arrondis à $0{,}001$.`, cap: "loi-binomiale",
        attendu: N(arr(1 - (1 - binom(f, k) / tot) ** 5, 3), "fini", [er(arr(5 * binom(f, k) / tot, 3), "On ne multiplie pas par 5 : passe par l'événement contraire.")]),
        indices: [T`$1-\left(1-\frac{${milliers(binom(f, k))}}{${milliers(tot)}}\right)^5$`], correction: T`$1-\left(1-\frac{${milliers(binom(f, k))}}{${milliers(tot)}}\right)^5\approx${arr(1 - (1 - binom(f, k) / tot) ** 5, 3)}$` }
    ]
  };
});

/* 16. Vrai ou faux : cinq affirmations tirées de plusieurs thèmes */
const AFFIRMATIONS = [
  r => { const n = r.ent(4, 9), k = r.choix([2, 3]), v = r.oui(), val = v ? n ** k : fact(n) / fact(n - k); return { t: T`Avec ${n} chiffres différents, on peut former $${val}$ codes de ${k} chiffres, répétitions permises.`, vrai: val === n ** k, msg: T`Répétitions permises : $${n}^{${k}}=${n ** k}$ codes.`, cap: "denombrement" }; },
  r => { const a = r.nz(-3, 3), b = r.ent(1, 6), v = r.oui(), c = v ? -b / a : b / a; return { t: T`La fonction constante $y=${texQ(Q(v ? -b : b, a))}$ est solution de $y'=${texPoly({ 1: a }, "y")}+${b}$.`, vrai: v, msg: T`Une constante $c$ est solution si $${texPoly({ 1: a }, "c")}+${b}=0$, soit $c=${texQ(Q(-b, a))}$.`, cap: "equations-diff" }; },
  r => { const a = r.hors(-3, 3, [0, 1, -1]), v = r.oui(); return { t: T`La fonction $x\mapsto e^{${a}x}$ est ${v ? "convexe" : "concave"} sur $\mathbb{R}$.`, vrai: v, msg: T`Sa dérivée seconde, $${a * a}e^{${a}x}$, est positive : elle est convexe.`, cap: "convexite" }; },
  r => { const v = r.oui(); return { t: T`La suite de terme général $\frac{${v ? "\\sin" : "n+\\cos"}(n)}{n+1}$ converge vers ${v ? "$0$" : "$0$"}.`, vrai: v, msg: v ? T`$-1\leqslant\sin n\leqslant1$ : par encadrement, la limite est $0$.` : T`$\frac{n+\cos n}{n+1}$ tend vers $1$ (encadrement), pas vers $0$.`, cap: "limites-suites" }; },
  r => { const a = r.ent(1, 4), v = r.oui(); return { t: T`$\displaystyle\int_{-${a}}^{${a}}x\cos(x)\,dx=${v ? "0" : `2\\int_0^{${a}}x\\cos(x)\\,dx`}$.`, vrai: v, msg: T`$x\mapsto x\cos x$ est impaire : son intégrale sur $[-${a}\,;${a}]$ est nulle.`, cap: "integrales" }; },
  r => { const n = r.choix([20, 50, 100]), p = r.choix([.1, .2, .5]), v = r.oui(), E = n * p; return { t: T`Si $X\sim\mathcal{B}(${n}\,;${String(p).replace(".", "{,}")})$, alors $E(X)=${v ? E : E + 1}$.`, vrai: v, msg: T`$E(X)=np=${E}$.`, cap: "loi-binomiale" }; },
  r => { const q = r.choix([Q(1, 2), Q(1, 3), Q(2, 3)]), v = r.oui(), S = qDiv(Q(1), qSub(Q(1), q)); return { t: T`La somme $1+${texQ(q)}+\left(${texQ(q)}\right)^2+\cdots+\left(${texQ(q)}\right)^n$ tend vers $${v ? texQ(S) : "+\\infty"}$ quand $n\to+\infty$.`, vrai: v, msg: T`C'est $\frac{1-q^{n+1}}{1-q}$ avec $0<q<1$ : la limite est $\frac{1}{1-q}=${texQ(S)}$.`, cap: "limites-suites" }; },
  r => { const a = r.ent(2, 9), v = r.oui(); return { t: T`L'équation $\ln(x)=${v ? "" : "-"}${a}$ a pour solution $x=e^{${a}}$.`, vrai: v, msg: T`$\ln(x)=${v ? "" : "-"}${a}\iff x=e^{${v ? "" : "-"}${a}}$.`, cap: "logarithme" }; },
  r => { const v = r.oui(); return { t: T`La suite définie par $u_1=1$ et $u_{n+1}=u_n+2n+1$ vérifie $u_n=${v ? "n^2" : "n^2+1"}$ pour tout $n\geqslant1$.`, vrai: v, msg: v ? T`Par récurrence : $u_1=1=1^2$ et, si $u_n=n^2$, alors $u_{n+1}=n^2+2n+1=(n+1)^2$.` : T`Pour $n=1$, $u_1=1\neq1^2+1$.`, cap: "recurrence" }; },
  r => { const k = r.ent(2, 5), v = r.oui(); return { t: T`$\displaystyle\int_0^1 e^{${k}x}\,dx=${v ? T`\frac{e^{${k}}-1}{${k}}` : T`\frac{e^{${k}}}{${k}}`}$.`, vrai: v, msg: T`Une primitive de $e^{${k}x}$ est $\frac{1}{${k}}e^{${k}x}$ : l'intégrale vaut $\frac{e^{${k}}-1}{${k}}$.`, cap: "integrales" }; },
  r => { const n = r.choix([10, 12, 16]), c = r.choix([2, 3, 4]), v = r.oui(); return { t: T`Il y a $${v ? `${c}^{${n}}` : `${n}^{${c}}`}$ façons de colorier ${n} cases alignées avec ${c} couleurs (chaque case d'une seule couleur).`, vrai: v, msg: T`On choisit une couleur parmi ${c} pour chacune des ${n} cases : $${c}^{${n}}$ coloriages.`, cap: "denombrement" }; },
  r => { const p = r.choix([Q(1, 2), Q(1, 3), Q(1, 4)]), v = r.oui(), q = qSub(Q(1), p), bon = qMul(Q(3), qMul(p, qMul(q, q))), val = v ? bon : qMul(p, qMul(q, q)); return { t: T`Si $X\sim\mathcal{B}\left(3\,;${texQ(p)}\right)$, alors $P(X=1)=${texQ(val)}$.`, vrai: v, msg: T`$P(X=1)=\binom{3}{1}\times${texQ(p)}\times\left(${texQ(q)}\right)^2=${texQ(bon)}$ : il y a 3 positions possibles pour le succès.`, cap: "loi-binomiale" }; },
  r => { const v = r.oui(); return { t: T`La fonction $x\mapsto xe^{x}$ est convexe sur ${v ? T`$[-2\,;+\infty[$` : T`$\mathbb{R}$`}.`, vrai: v, msg: T`Sa dérivée seconde est $(x+2)e^{x}$, positive seulement pour $x\geqslant-2$.`, cap: "convexite" }; },
  r => { const v = r.oui(); return { t: T`$\displaystyle\int_0^{\pi}x\sin(x)\,dx=${v ? T`\pi` : T`2\pi`}$.`, vrai: v, msg: T`Par parties : $\left[-x\cos x\right]_0^{\pi}+\int_0^{\pi}\cos x\,dx=\pi+0=\pi$.`, cap: "primitives" }; },
  r => { const n = r.choix([4, 5, 6]), v = r.oui(), val = v ? fact(n) : n * (n + 1) / 2; return { t: "La fonction Python ci-dessous renvoie " + val + T` pour l'appel <code>mystere(${n})</code>.` + codePy(["def mystere(n):", "    p = 1", "    for k in range(1, n + 1):", "        p = p * k", "    return p"]), vrai: v, msg: T`La boucle calcule $1\times2\times\cdots\times${n}=${n}!=${fact(n)}$.`, cap: "denombrement" }; },
  r => { const v = r.oui(); return { t: T`La fonction $x\mapsto xe^{x^2}$ est ${v ? "concave" : "convexe"} sur $]-\infty\,;0]$.`, vrai: v, msg: T`$f''(x)=2x\left(2x^2+3\right)e^{x^2}$, négatif pour $x\leqslant0$ : $f$ y est concave.`, cap: "convexite" }; },
  r => { const [N, k] = r.choix([[24, 8], [15, 5], [12, 4]]), v = r.oui(); return { t: T`On peut répartir $${N}$ personnes numérotées en trois groupes nommés A, B et C de $${k}$ personnes chacun de $${v ? T`\frac{${N}!}{(${k}!)^3}` : T`\binom{${N}}{${k}}\times3`}$ façons.`, vrai: v, msg: T`$\binom{${N}}{${k}}\times\binom{${N - k}}{${k}}\times\binom{${k}}{${k}}=\frac{${N}!}{(${k}!)^3}$.`, cap: "denombrement" }; },
  r => { const v = r.oui(); return { t: T`La fonction $h(x)=e^{-x}\sin x$ est ${v ? "" : "la seule "}solution de $y'+y=e^{-x}\cos x$.`, vrai: v, msg: v ? T`$h'(x)=-e^{-x}\sin x+e^{-x}\cos x$, donc $h'+h=e^{-x}\cos x$.` : T`$h$ est solution, mais $h+Ce^{-x}$ l'est aussi pour tout réel $C$.`, cap: "equations-diff" }; },
  r => { const v = r.oui(); return { t: T`Sur $\left[\frac{\pi}{2}\,;\pi\right]$, la courbe de $f(x)=x-\cos x$ est ${v ? "en dessous" : "au-dessus"} de ses tangentes.`, vrai: v, msg: T`$f''(x)=\cos x\leqslant0$ sur $\left[\frac{\pi}{2}\,;\pi\right]$ : $f$ y est concave, sa courbe est en dessous de ses tangentes.`, cap: "convexite" }; },
  r => { const v = r.oui(); return { t: T`La droite d'équation $y=${v ? 1 : 0}$ est asymptote en $+\infty$ à la courbe de $f(x)=1+\frac{\sin x}{x}$.`, vrai: v, msg: T`Pour $x>0$, $-\frac{1}{x}\leqslant\frac{\sin x}{x}\leqslant\frac{1}{x}$ : par encadrement, $f(x)\to1$.`, cap: "limites-fonctions" }; },
  r => { const v = r.oui(), N = r.choix([5, 6]), val = v ? fact(N) / 2 : fact(N - 1); return { t: T`On peut écrire $${val}$ mots de ${N} lettres avec deux fois la lettre A et une fois chacune des lettres ${["B", "C", "D", "E"].slice(0, N - 2).join(", ")}.`, vrai: v, msg: T`On choisit les places des deux A ($\binom{${N}}{2}$ façons), puis on range les ${N - 2} autres lettres ($${N - 2}!$) : $\frac{${N}!}{2}=${fact(N) / 2}$.`, cap: "denombrement" }; }
];
pbT("t-vrai-faux", "Vrai ou faux", ["tspe"], "Plusieurs thèmes", ["denombrement", "equations-diff", "convexite", "limites-suites", "integrales", "loi-binomiale", "logarithme", "recurrence", "primitives"], r => {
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
      { consigne: T`Calcule $\vec n\cdot\overrightarrow{AB}$.`, cap: "plans-espace", attendu: N("0"), indices: [T`$\overrightarrow{AB}\begin{pmatrix}${-a}\\${b}\\0\end{pmatrix}$`], correction: T`$${n[0]}\times${par(-a)}+${n[1]}\times${b}+${n[2]}\times0=0$ ; de même $\vec n\cdot\overrightarrow{AC}=0$. Orthogonal à deux vecteurs non colinéaires du plan $(ABC)$, $\vec n$ est normal à ce plan.` },
      { consigne: T`Le plan $(ABC)$ a une équation $${eq}+d=0$. Que vaut $d$ ?`, cap: "plans-espace", attendu: N(String(dd), "fini", [er(String(-dd), "Remplace par les coordonnées de A : la somme doit être nulle.")], { prefixe: "d=" }), indices: [T`$A$ appartient au plan.`], correction: T`$${n[0] * a}+d=0$ donc $d=${dd}$.` },
      { consigne: T`Le projeté orthogonal $H$ de $O$ sur $(ABC)$ vérifie $\overrightarrow{OH}=t\,\vec n$ pour un certain réel $t$. Lequel ?`, cap: "vecteurs-espace", attendu: N(texQ(Q(-dd, S)), "fini", [er(texQ(Q(dd, S)), "Remplace (x ; y ; z) = t·n dans l'équation du plan : vérifie le signe.")]), indices: [T`$${S}t${plusT(dd)}=0$`], correction: T`$${S}t${plusT(dd)}=0$ donc $t=${texQ(Q(-dd, S))}$.` },
      { consigne: T`Calcule la distance $OH$ (valeur exacte).`, cap: "plans-espace", attendu: RE(Number.isInteger(Math.sqrt(S)) ? texQ(Q(-dd, Math.sqrt(S))) : T`\frac{${-dd}}{${racS}}`, [er(texQ(Q(-dd, S)), T`C'est la valeur de $t$ ; $OH=|t|\times\|\vec n\|$.`)]), indices: [T`$OH=|t|\times\|\vec n\|$ avec $\|\vec n\|=${racS}$.`], correction: T`$OH=${texQ(Q(-dd, S))}\times${racS}=${Number.isInteger(Math.sqrt(S)) ? texQ(Q(-dd, Math.sqrt(S))) : T`\frac{${-dd}}{${racS}}`}$` },
      { consigne: T`Le tétraèdre $OABC$ a pour base le triangle rectangle $OAB$ et pour hauteur $OC$. Calcule son volume.`, cap: "plans-espace", attendu: N(texQ(V), "fini", [er(texQ(Q(a * b * c, 2)), T`$V=\frac13\times\text{aire de la base}\times\text{hauteur}$ et l'aire de $OAB$ est $\frac{${a}\times${b}}{2}$.`)]), indices: [T`$V=\frac{1}{3}\times\frac{OA\times OB}{2}\times OC$`], correction: T`$V=\frac13\times\frac{${a}\times${b}}{2}\times${c}=${texQ(V)}$` },
      { consigne: T`En utilisant $V=\frac13\times\mathcal{A}(ABC)\times OH$, calcule l'aire du triangle $ABC$ (valeur exacte).`, cap: "plans-espace", attendu: RE(Number.isInteger(Math.sqrt(S2)) ? texQ(Q(Math.sqrt(S2), 2)) : T`\frac{\sqrt{${S2}}}{2}`), indices: [T`$\mathcal{A}(ABC)=\frac{3V}{OH}$`], correction: T`$\mathcal{A}(ABC)=\frac{3\times${texQ(V)}}{OH}=${Number.isInteger(Math.sqrt(S2)) ? texQ(Q(Math.sqrt(S2), 2)) : T`\frac{\sqrt{${S2}}}{2}`}$` }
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

/* ===================== Exercices inspirés de l'analyse des sujets de spécialité 2025 ===================== */
const modPow = (b, e, m) => { let r = 1, x = b % m; while (e > 0) { if (e & 1) r = (r * x) % m; x = (x * x) % m; e >>= 1; } return r; };
/* Étapes écrites : divisions de l'algorithme d'Euclide, puis puissances successives (carrés répétés) modulo m. */
const euclideT = (a, b) => { const l = []; while (b) { const s = a % b; if (s) l.push(T`$${a}=${b}\times${(a - s) / b}+${s}$`); [a, b] = [b, s]; } return l.join(", "); };
const puissancesT = (b, e, m) => {
  const l = [], f = [], v = []; let x = b % m;
  for (let k = 1; k <= e; k *= 2) {
    if (k > 1) { x = (x * x) % m; l.push(T`$${b}^{${k}}\equiv${x}\ [${m}]$`); }
    if (Math.floor(e / k) % 2) { f.unshift(k === 1 ? String(b) : T`${b}^{${k}}`); v.unshift(x); }
  }
  return l.join(", ") + (f.length > 1 ? T`, donc $${b}^{${e}}=${f.join(T`\times`)}\equiv${v.join(T`\times`)}\equiv${modPow(b, e, m)}\ [${m}]$` : "");
};

/* 18. Modèle logistique */
pbT("t-logistique", "Un modèle logistique", ["tspe", "tcomp"], "Exponentielle, limite, dérivée, logarithme", ["derivee-composee", "limites-fonctions", "logarithme"], r => {
  const K = r.choix([100, 200, 500, 1000]), C = r.choix([4, 9, 19, 24, 49]), [k, kT] = r.choix([[.5, T`0{,}5`], [.2, T`0{,}2`], [.25, T`0{,}25`], [.4, T`0{,}4`]]);
  const f0 = K / (1 + C), tm = Math.log(C) / k;
  return {
    contexte: T`Une population (en milliers d'individus) est modélisée par $f(t)=\dfrac{${K}}{1+${C}e^{-${kT}t}}$, où $t\geqslant0$ est le temps en années.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $f(0)$.`, cap: "limites-fonctions", attendu: N(texDec(Q(K, 1 + C)), "fini", [er(texQ(Q(K, C)), T`$e^0=1$ : le dénominateur vaut $1+${C}$.`)]), indices: [T`$e^{0}=1$`], correction: T`$f(0)=\frac{${K}}{${1 + C}}=${texDec(Q(K, 1 + C))}$` },
      { consigne: T`Quelle est la limite de $f$ en $+\infty$ ?`, cap: "limites-fonctions", attendu: LIM(String(K), [er("0", T`$e^{-${kT}t}\to0$, donc le dénominateur tend vers 1.`)]), indices: [T`$\lim\limits_{t\to+\infty}e^{-${kT}t}=0$`], correction: T`Le dénominateur tend vers $1$ : la population se stabilise vers $${K}$ milliers.` },
      { consigne: T`Calcule $f'(t)$.`, cap: "derivee-composee",
        attendu: FN(T`\frac{${texDec(Q(Math.round(K * C * k * 100), 100))}e^{-${kT}t}}{(1+${C}e^{-${kT}t})^2}`, [er(T`\frac{-${texDec(Q(Math.round(K * C * k * 100), 100))}e^{-${kT}t}}{(1+${C}e^{-${kT}t})^2}`, T`La dérivée de $e^{-${kT}t}$ est $-${kT}e^{-${kT}t}$ : les deux signes « moins » se compensent.`)], { prefixe: "f'(t)=", lettre: "t", points: [0, 1, 2, 3, 5] }),
        indices: [T`$f=\frac{${K}}{v}$ avec $v(t)=1+${C}e^{-${kT}t}$ : $f'=-\frac{${K}v'}{v^2}$.`], correction: T`$v'(t)=-${Math.abs(C * k - 1) < 1e-9 ? "" : texDec(Q(Math.round(C * k * 100), 100))}e^{-${kT}t}$, donc $f'(t)=\frac{${milliers(texDec(Q(Math.round(K * C * k * 100), 100)))}e^{-${kT}t}}{(1+${C}e^{-${kT}t})^2}>0$.` },
      { consigne: T`Sur $[0\,;+\infty[$, la fonction $f$ est :`, cap: "derivee-composee", attendu: qcm(r, "strictement croissante", [["strictement décroissante", T`$f'(t)$ est un quotient de nombres positifs.`], ["croissante puis décroissante", T`$f'$ ne s'annule pas.`]]), indices: ["Signe de f′(t)."], correction: T`$f'(t)>0$ : $f$ est strictement croissante.` },
      { consigne: T`Résous $f(t)=${K / 2}$ : à quel instant la population atteint-elle la moitié de sa valeur limite ? Valeur exacte.`, cap: "logarithme",
        attendu: RE(T`\frac{\ln(${C})}{${kT}}`, [er(T`-\frac{\ln(${C})}{${kT}}`, "Le temps est positif : vérifie le signe.")]), indices: [T`$f(t)=${K / 2}\iff 1+${C}e^{-${kT}t}=2\iff e^{-${kT}t}=\frac{1}{${C}}$`], correction: T`$-${kT}t=-\ln(${C})$ donc $t=\frac{\ln(${C})}{${kT}}\approx${arr(tm, 1)}$ ans.` },
      { consigne: "Donne cet instant arrondi au dixième d'année.", cap: "logarithme", attendu: N(arr(tm, 1)), indices: ["Calculatrice."], correction: T`$t\approx${arr(tm, 1)}$` }
    ]
  };
});

/* 19. Chaîne à deux états : probabilités et suite arithmético-géométrique */
pbT("t-deux-etats", "Un choix qui se répète", ["tspe", "tcomp"], "Probabilités conditionnelles, suites", ["proba-cond", "probas-totales", "suites-geo", "limites-suites"], r => {
  const al = Q(r.ent(6, 9), 10), be = Q(r.ent(1, 4), 10), p0 = r.choix(qEq(qAdd(al, be), Q(1)) ? [Q(1), Q(0)] : [Q(1), Q(0), Q(1, 2)]), a = qSub(al, be), l = qDiv(be, qSub(Q(1), a)), d = texDec;
  const p1 = qAdd(qMul(a, p0), be), p2 = qAdd(qMul(a, p1), be);
  return {
    contexte: T`Chaque jour, Léo déjeune soit au self (S), soit dehors. S'il a mangé au self un jour, il y retourne le lendemain avec la probabilité $${d(al)}$ ; s'il a mangé dehors, il va au self le lendemain avec la probabilité $${d(be)}$. On note $p_n$ la probabilité qu'il mange au self le jour $n$ ; $p_0=${d(p0)}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $p_1$ puis $p_2$ : donne $p_2$.`, cap: "probas-totales", attendu: N(d(p2), "fini", [er(d(p1), T`Ça, c'est $p_1$.`)].filter(() => !qEq(p1, p2))), indices: [T`Arbre : $p_{n+1}=${d(al)}\,p_n+${d(be)}(1-p_n)$.`], correction: T`$p_1=${d(p1)}$ et $p_2=${d(al)}\times${d(p1)}+${d(be)}\times${d(qSub(Q(1), p1))}=${d(p2)}$` },
      { consigne: T`Montre que $p_{n+1}=a\,p_n+b$ : que vaut $a$ ?`, cap: "proba-cond", attendu: N(d(a), "fini", [er(d(al), T`$${d(al)}p_n+${d(be)}(1-p_n)=(${d(al)}-${d(be)})p_n+${d(be)}$.`)]), indices: ["Développe et regroupe les termes en $p_n$."], correction: T`$p_{n+1}=${d(a)}\,p_n+${d(be)}$ : $a=${d(a)}$ et $b=${d(be)}$.` },
      { consigne: T`Avec les valeurs de $a$ et de $b$ de la question précédente, quel réel $\ell$ vérifie $\ell=a\,\ell+b$ ? (fraction)`, cap: "suites-geo", attendu: N(texQ(l)), indices: [T`$\ell(1-${d(a)})=${d(be)}$`], correction: T`$\ell=${d(a)}\,\ell+${d(be)}$, donc $\ell=\frac{${d(be)}}{${d(qSub(Q(1), a))}}=${texQ(l)}$` },
      { consigne: T`La suite $u_n=p_n-\ell$ est géométrique. Quelle est sa raison ?`, cap: "suites-geo", attendu: N(d(a), "fini", [er(d(be), "La raison est le coefficient de $p_n$.")].filter(() => !qEq(a, be))), indices: [T`$u_{n+1}=p_{n+1}-\ell=${d(a)}(p_n-\ell)$`], correction: T`$u_{n+1}=${d(a)}\,u_n$ : raison $${d(a)}$.` },
      { consigne: T`Quelle est la limite de $(p_n)$ ?`, cap: "limites-suites", attendu: LIM(texQ(l), [er("0", T`$u_n\to0$, donc $p_n=u_n+\ell\to\ell$.`)]), indices: [T`$-1<${d(a)}<1$`], correction: T`$\lim p_n=${texQ(l)}$ : à long terme, Léo mange au self environ ${Math.round(qVal(l) * 100)} % des jours.` }
    ]
  };
});

/* 20. Suite d'intégrales */
pbT("t-suite-integrales", "Une suite d'intégrales", ["tspe"], "Intégration par parties, suites", ["integrales", "primitives", "limites-suites"], r => {
  const neg = r.oui(), d = neg ? "-" : "";
  const I0 = neg ? T`1-e^{-1}` : T`e-1`, I1 = neg ? T`1-2e^{-1}` : "1", I2 = neg ? T`2-5e^{-1}` : T`e-2`;
  const rel = neg ? T`I_{n+1}=(n+1)I_n-e^{-1}` : T`I_{n+1}=e-(n+1)I_n`;
  return {
    contexte: T`Pour tout entier naturel $n$, on pose $I_n=\displaystyle\int_0^1 x^n e^{${d}x}\,dx$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule la valeur exacte de $I_0$.`, cap: "integrales", attendu: RE(I0, [er(neg ? T`e^{-1}-1` : T`1-e`, "Calcule F(1) − F(0), dans cet ordre.")]), indices: [T`Une primitive de $e^{${d}x}$ est $${d}e^{${d}x}$.`], correction: T`$I_0=\left[${d}e^{${d}x}\right]_0^1=${I0}$` },
      { consigne: T`Par une intégration par parties, on montre que $${rel}$. Calcule $I_1$.`, cap: "primitives", attendu: RE(I1), indices: [T`Utilise la relation avec $n=0$.`], correction: T`Relation : avec $u(x)=x^{n+1}$ et $v'(x)=e^{${d}x}$, donc $u'(x)=(n+1)x^n$ et $v(x)=${d}e^{${d}x}$ ($u$ et $v$ sont dérivables, à dérivées continues), $I_{n+1}=\left[${d}x^{n+1}e^{${d}x}\right]_0^1${neg ? "+" : "-"}(n+1)\int_0^1 x^ne^{${d}x}\,dx$, d'où $${rel}$. Avec $n=0$ : $I_1=${neg ? T`1\times(${I0})-e^{-1}` : T`e-1\times(${I0})`}=${I1}$` },
      { consigne: T`Calcule $I_2$.`, cap: "primitives", attendu: RE(I2), indices: [T`Relation avec $n=1$.`], correction: T`$I_2=${neg ? T`2\times(${I1})-e^{-1}` : T`e-2\times${I1}`}=${I2}$` },
      { consigne: T`Pour $x\in[0\,;1]$, on a $x^{n+1}\leqslant x^n$. La suite $(I_n)$ est donc :`, cap: "integrales", attendu: qcm(r, "décroissante", [["croissante", T`On intègre l'inégalité $x^{n+1}e^{${d}x}\leqslant x^ne^{${d}x}$ : $I_{n+1}\leqslant I_n$.`], ["constante", "Les intégrales ne sont pas égales."]]), indices: ["Positivité de l'intégrale."], correction: T`$I_{n+1}-I_n=\int_0^1 (x^{n+1}-x^n)e^{${d}x}dx\leqslant0$ : $(I_n)$ est décroissante.` },
      { consigne: T`On montre que $0\leqslant I_n\leqslant\dfrac{${neg ? "1" : "e"}}{n+1}$. Quelle est la limite de $(I_n)$ ?`, cap: "limites-suites", attendu: LIM("0", [er(neg ? T`e^{-1}` : "e", "Le majorant tend vers 0 : théorème des gendarmes.")]), indices: ["Théorème des gendarmes."], correction: T`$\frac{${neg ? "1" : "e"}}{n+1}\to0$ : par encadrement, $\lim I_n=0$.` }
    ]
  };
});

/* 21. QCM avec points négatifs : binomiale et transformation affine */
pbT("t-qcm-bareme", "Un QCM avec des points négatifs", ["tspe", "tcomp"], "Loi binomiale, espérance, variable affine", ["loi-binomiale", "somme-va"], r => {
  const n = r.choix([10, 20]), c = r.choix([3, 4, 5]), a = r.choix([2, 3, 4]), b = 1, p = 1 / c;
  const P = k => binom(n, k) * p ** k * (1 - p) ** (n - k), k0 = Math.floor(b * n / (a + b)) + 1;
  let ppos = 0; for (let k = k0; k <= n; k++) ppos += P(k);
  const EX = Q(n, c), EY = qSub(qMul(Q(a + b), EX), Q(b * n)), kk = r.ent(2, 4);
  return {
    contexte: T`Un QCM comporte $${n}$ questions ; chacune propose $${c}$ réponses, dont une seule est juste. Une bonne réponse rapporte $${a}$ points, une mauvaise en retire $${b}$. Un candidat répond au hasard à toutes les questions. On note $X$ le nombre de bonnes réponses et $Y$ sa note.`,
    aide: "",
    questions: [
      { consigne: T`Quelle est la loi de $X$ ?`, cap: "loi-binomiale", attendu: qcm(r, T`$\mathcal{B}\left(${n}\,;\frac{1}{${c}}\right)$`, [[T`$\mathcal{B}\left(${c}\,;\frac{1}{${n}}\right)$`, "Les paramètres : nombre de questions, probabilité de réussir une question."], [T`$\mathcal{B}\left(${n}\,;\frac{${c - 1}}{${c}}\right)$`, "Le succès est « la réponse est juste »."]]), indices: [`${n} épreuves indépendantes à deux issues.`], correction: T`On répète $${n}$ fois, de façon indépendante, la même épreuve à deux issues (réponse juste ou non) : $X\sim\mathcal{B}\left(${n}\,;\frac{1}{${c}}\right)$.` },
      { consigne: T`Calcule $P(X=${kk})$, arrondie à $0{,}001$.`, cap: "loi-binomiale", attendu: N(arr(P(kk), 3)), indices: [T`$\binom{${n}}{${kk}}\left(\frac{1}{${c}}\right)^{${kk}}\left(\frac{${c - 1}}{${c}}\right)^{${n - kk}}$`], correction: T`$P(X=${kk})\approx${arr(P(kk), 3)}$` },
      { consigne: T`Exprime la note $Y$ en fonction de $X$.`, cap: "somme-va",
        attendu: FN(texPoly({ 1: a + b, 0: -b * n }, "X"), [er(texPoly({ 1: a, 0: -b * n }, "X"), T`Il y a $${n}-X$ mauvaises réponses : $Y=${a}X-(${n}-X)$.`)], { lettre: "X", prefixe: "Y=" }),
        indices: [T`$Y=${a}X-${b === 1 ? "" : b}(${n}-X)$`], correction: T`$Y=${a}X-(${n}-X)=${texPoly({ 1: a + b, 0: -b * n }, "X")}$` },
      { consigne: T`Calcule $E(Y)$ (valeur exacte).`, cap: "somme-va", attendu: N(texDec(EY), "fini", [er(texDec(EX), T`Ça, c'est $E(X)$ ; $E(aX+b)=aE(X)+b$.`)].filter(() => !qEq(EX, EY))), indices: [T`$E(X)=\frac{${n}}{${c}}$`], correction: T`$E(Y)=${a + b}\times\frac{${n}}{${c}}-${b * n}=${texDec(EY)}$` },
      { consigne: T`Calcule la probabilité que la note soit strictement positive, arrondie à $0{,}001$.`, cap: "loi-binomiale",
        attendu: N(arr(ppos, 3), "fini", [er(arr(1 - ppos, 3), "Ça, c'est la probabilité d'une note négative ou nulle.")]), indices: [T`$Y>0\iff X>\frac{${b * n}}{${a + b}}$, soit $X\geqslant${k0}$.`], correction: T`$P(Y>0)=P(X\geqslant${k0})\approx${arr(ppos, 3)}$` }
    ]
  };
});

/* 22. Équation différentielle avec second membre exponentiel */
pbT("t-glycemie", "Une concentration au cours du temps", ["tspe"], "Équations différentielles, étude de fonction", ["equations-diff", "derivee-composee", "limites-fonctions"], r => {
  const [a, aT, ta] = r.choix([[.5, T`0{,}5`, 1], [1 / 3, T`\frac{1}{3}`, 2], [.25, T`0{,}25`, 3]]);
  const ex = T`e^{-${aT}t}`, vmax = T`${ta + 1}e^{-${texQ(Q(Math.round(ta * a * 12), 12))}}`, sv = r.choix([0.1, 0.05]);
  const py = a === .5 ? "0.5*t" : a === .25 ? "0.25*t" : "t/3", E = t => a === .5 ? Math.exp(-0.5 * t) : a === .25 ? Math.exp(-0.25 * t) : Math.exp(-t / 3);
  let ts = ta; while ((ts + 1) * E(ts) >= sv) ts++;
  return {
    contexte: T`On étudie l'équation différentielle $(E)$ : $y'+${aT}\,y=${ex}$, d'inconnue une fonction $y$ de la variable $t\geqslant0$.`,
    aide: "",
    questions: [
      { consigne: T`Pour $u(t)=t${ex}$, calcule $u'(t)+${aT}\,u(t)$.`, cap: "equations-diff", attendu: FN(ex, [er(T`t${ex}`, T`$u'(t)=${ex}-${aT}t${ex}$.`)], { lettre: "t", points: [0, 1, 2, 3] }), indices: [T`$u'(t)=1\times ${ex}+t\times\left(-${aT}${ex}\right)$`], correction: T`$u'(t)+${aT}u(t)=${ex}$ : $u$ est solution de $(E)$.` },
      { consigne: "Quelles sont les solutions de $(E)$ ?", cap: "equations-diff",
        attendu: qcm(r, T`$y(t)=(t+C)${ex}$, $C\in\mathbb{R}$`, [[T`$y(t)=Ce^{${aT}t}+t${ex}$, $C\in\mathbb{R}$`, T`Les solutions de $y'+${aT}y=0$ sont $Ce^{-${aT}t}$.`], [T`$y(t)=t${ex}+C$, $C\in\mathbb{R}$`, "Une constante n'est pas solution de l'équation homogène."]]),
        indices: ["Solution générale = solution particulière + solutions de l'équation homogène."], correction: T`$y=u+Ce^{-${aT}t}=(t+C)${ex}$` },
      { consigne: T`La solution $f$ vérifie $f(0)=1$. Écris $f(t)$.`, cap: "equations-diff", attendu: FN(T`(t+1)${ex}`, [er(T`t${ex}+1`, T`$f(0)=C$, et $C$ multiplie $e^{-${aT}t}$.`)], { lettre: "t", prefixe: "f(t)=", points: [0, 1, 2, 4] }), indices: [T`$f(0)=(0+C)e^0=C$`], correction: T`$C=1$ : $f(t)=(t+1)${ex}$` },
      { consigne: T`À quel instant $f$ est-elle maximale ?`, cap: "derivee-composee", attendu: N(String(ta), "fini", [er("0", T`$f'(t)=(1-${aT}(t+1))${ex}$ s'annule pour $t=${ta}$.`)]), indices: [T`$f'(t)=\left(1-${aT}(t+1)\right)${ex}$`], correction: T`$f'(t)=1\times ${ex}+(t+1)\times\left(-${aT}${ex}\right)=\left(1-${aT}(t+1)\right)${ex}$. Comme $${ex}>0$, $f'(t)$ a le signe de $1-${aT}(t+1)$, qui s'annule pour $t+1=${ta + 1}$, soit $t=${ta}$. $f'$ est positive avant et négative après : $f$ est maximale en $t=${ta}$.` },
      { consigne: "Donne la valeur exacte de ce maximum.", cap: "derivee-composee", attendu: RE(vmax), indices: [T`$f(${ta})=(${ta}+1)e^{-${aT}\times${ta}}$`], correction: T`$f(${ta})=${vmax}\approx${arr((ta + 1) * Math.exp(-a * ta), 3)}$` },
      { consigne: T`Quelle est la limite de $f$ en $+\infty$ ?`, cap: "limites-fonctions", attendu: LIM("0", [er(T`+\infty`, T`Croissances comparées : $\frac{t}{e^{${aT}t}}\to0$.`)]), indices: [T`$f(t)=\frac{t}{e^{${aT}t}}+\frac{1}{e^{${aT}t}}$`, "Croissances comparées."], correction: T`$f(t)=\frac{t}{e^{${aT}t}}+\frac{1}{e^{${aT}t}}$. Le premier quotient tend vers $0$ (croissances comparées), le second aussi, donc $\lim\limits_{t\to+\infty}f(t)=0$.` },
      { consigne: "On considère la fonction Python suivante." + codePy(["from math import exp", "", "def seuil(s):", "    t = 0", `    while (t + 1) * exp(-${py}) >= s:`, "        t = t + 1", "    return t"]) + T`Quelle valeur renvoie l'appel <code>seuil(${sv})</code> ?`, cap: "limites-fonctions",
        attendu: N(String(ts), "fini", [er(String(ts - 1), T`$f(${ts - 1})\approx${arr(ts * E(ts - 1), 4)}\geqslant${decFr(sv)}$ : la boucle continue.`)]),
        indices: [T`La fonction renvoie le premier entier naturel $t$ tel que $f(t)<${decFr(sv)}$ : tableau de valeurs à la calculatrice.`],
        correction: T`$f(0)=1$, puis $f$ croît jusqu'à son maximum et décroît ensuite. $f(${ts - 1})\approx${arr(ts * E(ts - 1), 4)}\geqslant${decFr(sv)}$ et $f(${ts})\approx${arr((ts + 1) * E(ts), 4)}<${decFr(sv)}$ : la fonction renvoie $${ts}$.` }
    ]
  };
});

/* 23. Maths expertes : un graphe */
pbT("x-graphe", "Un réseau de cinq villes", ["texp"], "Graphes, matrice d'adjacence", ["graphes", "matrices"], r => {
  const n = 5; let A;
  do { A = Array.from({ length: n }, () => Array(n).fill(0)); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (r.oui(.55)) A[i][j] = A[j][i] = 1; }
  while (A.some(l => l.every(x => !x)) || A.flat().reduce((s, x) => s + x, 0) / 2 === 10);
  const mul = (X, Y) => X.map((l, i) => Y[0].map((_, j) => l.reduce((s, x, k) => s + x * Y[k][j], 0))), A2 = mul(A, A), A3 = mul(A2, A);
  const noms = "ABCDE", ar = A.flat().reduce((s, x) => s + x, 0) / 2, i = r.ent(0, 4), p = r.ent(0, 4), q = r.hors(0, 4, [p]), via = [...noms].filter((_, k) => A[p][k] && A[k][q]);
  const liste = [];
  for (let x = 0; x < n; x++) for (let y = x + 1; y < n; y++) if (A[x][y]) liste.push(noms[x] + noms[y]);
  return {
    contexte: T`Cinq villes A, B, C, D, E sont reliées par des routes directes : ${liste.join(", ")}. On représente la situation par un graphe non orienté, de matrice d'adjacence $M$ (sommets dans l'ordre alphabétique).`,
    aide: "",
    questions: [
      { consigne: T`Donne la première ligne de $M$ (cinq nombres séparés par ;).`, cap: "graphes", attendu: NU(A[0].join(";")), indices: ["Un 1 en colonne j si A est relié à la j-ième ville."], correction: T`$(${A[0].join("\\;\\;")})$` },
      { consigne: T`Quel est le degré du sommet ${noms[i]} ?`, cap: "graphes", attendu: N(String(A[i].reduce((s, x) => s + x, 0))), indices: [`Nombre de routes qui partent de ${noms[i]}.`], correction: `Somme de la ligne ${noms[i]} : ${A[i].reduce((s, x) => s + x, 0)}.` },
      { consigne: "Combien le graphe a-t-il d'arêtes ?", cap: "graphes", attendu: N(String(ar), "fini", [er(String(2 * ar), "La somme des degrés compte chaque arête deux fois.")]), indices: ["Somme des degrés ÷ 2."], correction: `La somme des degrés vaut ${2 * ar} et chaque arête y est comptée deux fois : ${2 * ar} ÷ 2 = ${ar} arêtes.` },
      { consigne: "Le graphe est-il complet ?", cap: "graphes", attendu: ouiNon(false, "Toutes les paires de villes ne sont pas reliées directement."), indices: ["Un graphe complet à 5 sommets a 10 arêtes."], correction: `Non : ${ar} arêtes sur 10 possibles.` },
      { consigne: T`Combien y a-t-il de chemins de longueur 2 de ${noms[p]} à ${noms[q]} ?`, cap: "graphes", attendu: N(String(A2[p][q]), "fini", [er(String(A[p][q]), "Ça, c'est le nombre de chemins de longueur 1 : il faut M².")].filter(e => e.valeur !== String(A2[p][q]))), indices: [T`Coefficient (${noms[p]} ; ${noms[q]}) de $M^2$.`], correction: via.length ? T`La ville intermédiaire doit être reliée à la fois à ${noms[p]} et à ${noms[q]} : ${via.join(", ")}. Le coefficient (${noms[p]} ; ${noms[q]}) de $M^2$ vaut donc $${A2[p][q]}$.` : T`Aucune ville n'est reliée à la fois à ${noms[p]} et à ${noms[q]} : le coefficient (${noms[p]} ; ${noms[q]}) de $M^2$ vaut $0$.` },
      { consigne: T`À la calculatrice, combien y a-t-il de chemins de longueur 3 de ${noms[p]} à ${noms[q]} ?`, cap: "matrices", attendu: N(String(A3[p][q]), "fini", [er(String(A2[p][q]), "Ça, c'est la longueur 2 : il faut M³.")].filter(e => e.valeur !== String(A3[p][q]))), indices: [T`Coefficient (${noms[p]} ; ${noms[q]}) de $M^3$.`], correction: T`Le coefficient (${noms[p]} ; ${noms[q]}) de $M^3$ vaut $${A3[p][q]}$ : il y a $${A3[p][q]}$ chemin${A3[p][q] > 1 ? "s" : ""} de longueur 3.` }
    ]
  };
});

/* 24. Maths expertes : racines n-ièmes de l'unité */
pbT("x-racines", "Les racines de l'unité", ["texp"], "Nombres complexes, forme exponentielle, géométrie", ["complexes-module", "complexes-equations"], r => {
  const [n, arg, aire] = r.choix([[3, T`\frac{2\pi}{3}`, T`\frac{3\sqrt{3}}{4}`], [4, T`\frac{\pi}{2}`, "2"], [6, T`\frac{\pi}{3}`, T`\frac{3\sqrt{3}}{2}`]]);
  return {
    contexte: T`On note $\omega=e^{i\frac{2\pi}{${n}}}$ et on s'intéresse à l'équation $z^{${n}}=1$ dans $\mathbb{C}$, dont les solutions sont les racines ${{ 3: "cubiques", 4: "quatrièmes", 6: "sixièmes" }[n]} de l'unité.`,
    aide: "",
    questions: [
      { consigne: T`Combien l'équation $z^{${n}}=1$ a-t-elle de solutions dans $\mathbb{C}$ ?`, cap: "complexes-equations", attendu: N(String(n), "fini", [er(n % 2 ? "1" : "2", T`C'est le nombre de solutions réelles : dans $\mathbb{C}$, il y en a d'autres.`)]), indices: [T`Les solutions sont les $\omega^k$ pour $k$ entier de $0$ à $${n - 1}$.`], correction: T`Les solutions sont les $\omega^k$ pour $k$ entier de $0$ à $${n - 1}$, deux à deux distincts : il y en a $${n}$.` },
      { consigne: T`Donne le module de $\omega$.`, cap: "complexes-module", attendu: N("1"), indices: [T`$|e^{i\theta}|=1$`], correction: T`$|\omega|=1$ : les points sont sur le cercle unité.` },
      { consigne: T`Donne un argument de $\omega^2$ dans $]-\pi\,;\pi]$.`, cap: "complexes-module", attendu: RE((() => { const t = { 3: T`-\frac{2\pi}{3}`, 4: T`\pi`, 6: T`\frac{2\pi}{3}` }; return t[n]; })(), [er(T`\frac{${n === 3 ? 4 : n === 4 ? 1 : 2}\pi}{${n === 4 ? 1 : 3}}`, T`Ramène l'argument dans $]-\pi\,;\pi]$.`)].filter(() => n === 3)), indices: [T`$\arg(\omega^2)=2\arg\omega=2\times${arg}$`], correction: T`$2\times${arg}=${n === 3 ? T`\frac{4\pi}{3}` : n === 4 ? T`\pi` : T`\frac{2\pi}{3}`}$${n === 3 ? T`, soit $-\frac{2\pi}{3}$ modulo $2\pi$` : ""}.` },
      { consigne: T`Calcule $1+\omega+${n === 3 ? "" : T`\cdots+`}\omega^{${n - 1}}$.`, cap: "complexes-equations", attendu: CX("0", [er(String(n), T`C'est une somme géométrique de raison $\omega\neq1$ : elle vaut $\frac{1-\omega^{${n}}}{1-\omega}$.`)]), indices: [T`Somme géométrique : $\frac{1-\omega^{${n}}}{1-\omega}$.`], correction: T`Somme géométrique de raison $\omega\neq1$, et $\omega^{${n}}=1$ : elle vaut $\frac{1-\omega^{${n}}}{1-\omega}=\frac{1-1}{1-\omega}=0$.` },
      { consigne: T`Les points images des solutions de $z^{${n}}=1$ sont les sommets d'un polygone régulier. Calcule son aire (valeur exacte).`, cap: "complexes-module", attendu: RE(aire), indices: [T`${n} triangles de sommet $O$, de côtés 1 et 1 et d'angle $\frac{2\pi}{${n}}$ : aire $\frac12\sin\frac{2\pi}{${n}}$ chacun.`], correction: T`$${n}\times\frac12\sin\left(\frac{2\pi}{${n}}\right)=${aire}$` }
    ]
  };
});

/* 25. Maths expertes : un chiffrement RSA miniature */
pbT("x-rsa", "Un chiffrement RSA miniature", ["texp"], "Arithmétique, congruences, Bézout", ["congruences", "pgcd-bezout", "premiers"], r => {
  const [p, q] = r.choix([[5, 11], [7, 11], [5, 13], [7, 13], [3, 11], [11, 13]]), n = p * q, phi = (p - 1) * (q - 1);
  let e; do { e = r.choix([3, 7, 11, 13, 17]); } while (pgcdT(e, phi) !== 1 || e >= phi || (e * e) % phi === 1 || e % ppcm(p - 1, q - 1) === 1);   // clé privée différente de e, chiffrement différent de l'identité
  let d = 1; while ((e * d) % phi !== 1) d++;
  let m; do { m = r.ent(2, n - 2); } while (modPow(m, e, n) === m);   // message modifié par le chiffrement
  const c = modPow(m, e, n);
  return {
    contexte: T`On choisit les nombres premiers $p=${p}$ et $q=${q}$, puis $n=pq$ et $\varphi=(p-1)(q-1)$. La clé publique est le couple $(n\,;e)$ avec $e=${e}$. Pour chiffrer un entier $m$ tel que $0\leqslant m<n$, on calcule le reste $c$ de $m^{e}$ modulo $n$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $n$ et $\varphi$ : donne $\varphi$.`, cap: "premiers", attendu: N(String(phi), "fini", [er(String(n), T`Ça, c'est $n$ ; $\varphi=(p-1)(q-1)$.`)]), indices: [T`$(${p}-1)(${q}-1)$`], correction: T`$n=${n}$ et $\varphi=${p - 1}\times${q - 1}=${phi}$` },
      { consigne: T`Calcule $\mathrm{PGCD}(${e}\,;\varphi)$.`, cap: "pgcd-bezout", attendu: N("1"), indices: ["Algorithme d'Euclide."], correction: T`Algorithme d'Euclide : ${euclideT(phi, e)}. Le dernier reste non nul est $1$ : $\mathrm{PGCD}(${e}\,;${phi})=1$, donc $${e}$ est inversible modulo $${phi}$.` },
      { consigne: T`Trouve le plus petit entier $d>0$ tel que $${e}d\equiv1\ [\varphi]$ (clé privée).`, cap: "pgcd-bezout", attendu: N(String(d)), indices: [T`Cherche une relation de Bézout $${e}u+${phi}v=1$, puis ramène $u$ entre 1 et $${phi - 1}$.`], correction: T`$${e}\times${d}=${e * d}=${phi}\times${(e * d - 1) / phi}+1$ : $d=${d}$.` },
      { consigne: T`Chiffre le message $m=${m}$ : donne $c$, reste de $${m}^{${e}}$ modulo $${n}$.`, cap: "congruences", attendu: N(String(c)), indices: [T`Calcule les puissances successives de $${m}$ modulo $${n}$, en réduisant à chaque étape.`], correction: T`${puissancesT(m, e, n)} : $c=${c}$.` },
      { consigne: T`Pour déchiffrer, on calcule le reste de $c^{d}$ modulo $n$. Quel nombre retrouve-t-on ?`, cap: "congruences", attendu: N(String(m), "fini", [er(String(c), "Le déchiffrement redonne le message, pas le chiffré.")].filter(() => c !== m)), indices: [T`D'après le théorème RSA (petit théorème de Fermat), $c^d\equiv m^{ed}\equiv m\ [n]$.`], correction: T`On sait que $c^d\equiv m^{ed}\ [n]$ et $ed=${e * d}=1+${e * d - 1 === phi ? "" : (e * d - 1) / phi}\varphi$. Modulo $p=${p}$ : si $p$ ne divise pas $m$, le petit théorème de Fermat donne $m^{p-1}\equiv1$, donc $m^{\varphi}\equiv1$ et $m^{ed}\equiv m$ ; si $p$ divise $m$, $m^{ed}$ et $m$ sont tous deux congrus à $0$. De même modulo $q=${q}$. Comme $p$ et $q$ sont premiers entre eux, $n=pq$ divise $m^{ed}-m$ : $c^d\equiv m\ [n]$. On retrouve le message : $${c}^{${d}}\equiv${m}\ [${n}]$.` }
    ]
  };
});

/* 26. Maths complémentaires : ajustement exponentiel */
pbT("c-ajustement-exp", "Un ajustement exponentiel", ["tcomp"], "Ajustement exponentiel, logarithme", ["ajustement-exponentiel", "logarithme"], r => {
  const [aT, q, t] = r.choix([[T`0{,}05`, Math.exp(.05), 5.1], [T`0{,}1`, Math.exp(.1), 10.5], [T`0{,}08`, Math.exp(.08), 8.3], [T`0{,}12`, Math.exp(.12), 12.7]]), a = +aT.replace("{,}", ".");
  const b = r.choix([3, 4, 5]), bT = String(b), K = r.choix([500, 1000, 2000]), nk = Math.ceil((Math.log(K) - b) / a);
  return {
    contexte: T`Le nombre $y$ d'utilisateurs d'une application (en milliers) est relevé chaque mois $x$. On pose $z=\ln(y)$ ; un ajustement affine de $z$ en $x$ donne $z=${aT}x+${bT}$.`,
    aide: "",
    questions: [
      { consigne: T`Exprime $y$ en fonction de $x$ (valeurs exactes, sans arrondir).`, cap: "ajustement-exponentiel", attendu: FN(T`e^{${aT}x+${bT}}`, [er(T`${aT}x+${bT}`, "Ça, c'est z = ln(y) : reviens à y avec l'exponentielle.")], { prefixe: "y=" }), indices: [T`$z=\ln y\iff y=e^z$`], correction: T`$y=e^{${aT}x+${bT}}=e^{${bT}}\times\left(e^{${aT}}\right)^x$` },
      { consigne: T`Estime $y$ pour $x=12$, arrondi au millier près (donne le nombre de milliers).`, cap: "ajustement-exponentiel", attendu: N(String(Math.round(Math.exp(a * 12 + b)))), indices: [T`$e^{${aT}\times12+${bT}}$`], correction: T`$y\approx${Math.round(Math.exp(a * 12 + b))}$ milliers.` },
      { consigne: "De quel pourcentage le nombre d'utilisateurs augmente-t-il chaque mois ? Arrondis au dixième.", cap: "ajustement-exponentiel", attendu: N(arr((q - 1) * 100, 1), "fini", [er(String(a * 100).replace(".", "{,}"), T`Le coefficient multiplicateur est $e^{${aT}}$, pas $1+${aT}$ : calcule $e^{${aT}}-1$.`)], { suffixe: T`\,\%`, pourcent: true }), indices: [T`Coefficient multiplicateur mensuel : $e^{${aT}}$.`], correction: T`D'un mois au suivant, $y$ est multiplié par $\frac{e^{${aT}(x+1)+${bT}}}{e^{${aT}x+${bT}}}=e^{${aT}}$. $e^{${aT}}-1\approx${arr(q - 1, 3)}$, soit environ $${arr((q - 1) * 100, 1)}\,\%$ par mois.` },
      { consigne: T`À partir de quel mois $x$ le nombre d'utilisateurs dépasse-t-il $${K}$ milliers ?`, cap: "logarithme", attendu: N(String(nk), "fini", [er(String(nk - 1), `Pour x = ${nk - 1}, y est encore inférieur à ${K}.`)]), indices: [T`$e^{${aT}x+${bT}}>${K}\iff ${aT}x+${bT}>\ln(${K})$`], correction: T`$x>\frac{\ln(${K})-${bT}}{${aT}}\approx${arr((Math.log(K) - b) / a, 2)}$ : à partir de $x=${nk}$.` }
    ]
  };
});

Object.entries({ "t-logistique": "fonctions", "t-deux-etats": "suites", "t-suite-integrales": "suites", "t-qcm-bareme": "probas", "t-glycemie": "fonctions", "x-graphe": "matrices", "x-racines": "complexes", "x-rsa": "arithmetique", "c-ajustement-exp": "fonctions" })
  .forEach(([id, f]) => { const p = PROBLEMES.find(x => x.id === id); if (p) p.famille = f; });

/* ---------- Questions d'algorithmique (Python) et lecture de courbes, d'après les annales ---------- */
/* 27. f(x) = ln(1 + e^x) : limites, dérivée, convexité, asymptote, seuil en Python */
pbT("t-softplus", "Une fonction logarithme d'exponentielle", ["tspe"], "Logarithme, exponentielle, convexité, algorithmique", ["logarithme", "limites-fonctions", "derivee-composee", "convexite"], r => {
  const s = r.choix([0.1, 0.01, 0.001]);
  let x = 0; while (Math.log(1 + Math.exp(x)) - x > s) x++;
  return {
    contexte: T`On considère la fonction $f$ définie sur $\mathbb{R}$ par $f(x)=\ln\left(1+e^{x}\right)$. On admet que, pour tout réel $x$, $f(x)=x+\ln\left(1+e^{-x}\right)$.`,
    aide: "",
    questions: [
      { consigne: T`Détermine la limite de $f$ en $-\infty$.`, cap: "limites-fonctions", attendu: LIM("0", [er("-\\infty", T`$e^{x}\to0$, donc $1+e^{x}\to1$ et $\ln(1)=0$.`), er("1", T`$1+e^{x}\to1$, mais on prend ensuite le logarithme : $\ln(1)=0$.`)]), indices: [T`$\lim\limits_{x\to-\infty}e^{x}=0$`], correction: T`$\lim\limits_{x\to-\infty}\left(1+e^{x}\right)=1$ et $\ln(1)=0$, donc $\lim\limits_{x\to-\infty}f(x)=0$ : l'axe des abscisses est asymptote en $-\infty$.` },
      { consigne: T`Calcule $f'(x)$.`, cap: "derivee-composee",
        attendu: FN(T`\frac{e^{x}}{1+e^{x}}`, [er(T`\frac{1}{1+e^{x}}`, T`$(\ln u)'=\frac{u'}{u}$ : il manque $u'(x)=e^{x}$ au numérateur.`)], { prefixe: "f'(x)=", points: [-2, -1, 0, 1, 2] }),
        indices: [T`$f=\ln u$ avec $u(x)=1+e^{x}$.`], correction: T`$u'(x)=e^{x}$, donc $f'(x)=\frac{e^{x}}{1+e^{x}}>0$ : $f$ est strictement croissante sur $\mathbb{R}$.` },
      { consigne: T`On admet que $f''(x)=\dfrac{e^{x}}{\left(1+e^{x}\right)^2}$. La fonction $f$ est :`, cap: "convexite",
        attendu: qcm(r, "convexe sur ℝ", [["concave sur ℝ", T`$f''(x)$ est un quotient de nombres strictement positifs.`], ["convexe puis concave", T`$f''$ ne change pas de signe : il n'y a pas de point d'inflexion.`]]),
        indices: ["Signe de f″(x)."], correction: T`$f''(x)>0$ pour tout réel $x$ : $f$ est convexe sur $\mathbb{R}$.` },
      { consigne: T`Détermine la limite de $f(x)-x$ en $+\infty$.`, cap: "limites-fonctions", attendu: LIM("0", [er("+\\infty", T`$f(x)-x=\ln\left(1+e^{-x}\right)$ et $e^{-x}\to0$.`), er("1", T`$1+e^{-x}\to1$, puis $\ln(1)=0$.`)]),
        indices: [T`Utilise l'écriture $f(x)=x+\ln\left(1+e^{-x}\right)$.`], correction: T`$e^{-x}\to0$ quand $x\to+\infty$, donc $f(x)-x=\ln\left(1+e^{-x}\right)\to\ln(1)=0$ : la droite d'équation $y=x$ est asymptote à la courbe en $+\infty$.` },
      { consigne: "On considère la fonction Python suivante." + codePy(["from math import log, exp", "", "def seuil(s):", "    x = 0", "    while log(1 + exp(x)) - x > s:", "        x = x + 1", "    return x"]) + "Que représente la valeur renvoyée par <code>seuil(s)</code> ?", cap: "limites-fonctions",
        attendu: qcm(r, "le plus petit entier naturel x tel que f(x) − x ⩽ s", [["le plus grand entier naturel x tel que f(x) − x > s", "La boucle s'arrête dès que la condition devient fausse : c'est le premier entier qui ne la vérifie plus."], ["la limite de f(x) − x en +∞", "Le programme renvoie un entier x, pas une limite."]]),
        indices: ["La boucle continue tant que f(x) − x > s : à la sortie, f(x) − x ⩽ s pour la première fois."], correction: T`La boucle augmente $x$ de 1 tant que $f(x)-x>s$ : elle renvoie le plus petit entier $x$ tel que $f(x)-x\leqslant s$ (il existe, car $f(x)-x\to0$).` },
      { consigne: T`Quelle valeur renvoie l'appel <code>seuil(${pyDec(s)})</code> ?`, cap: "limites-fonctions",
        attendu: N(String(x), "fini", [er(String(x - 1), T`Pour $x=${x - 1}$, $f(x)-x\approx${arr(Math.log(1 + Math.exp(x - 1)) - x + 1, 4)}>${decFr(s)}$ : la boucle continue.`)]),
        indices: [T`Calcule $\ln\left(1+e^{-x}\right)$ pour $x=0,1,2,\dots$ à la calculatrice.`],
        correction: T`$f(${x - 1})-${x - 1}\approx${arr(Math.log(1 + Math.exp(x - 1)) - x + 1, 4)}>${decFr(s)}$ et $f(${x})-${x}\approx${arr(Math.log(1 + Math.exp(x)) - x, 4)}\leqslant${decFr(s)}$ : la fonction renvoie $${x}$.` }
    ]
  };
});

/* 28. u(n+1) = ln(e^u(n) + b) : suite auxiliaire arithmétique, terme général, seuil en Python */
pbT("t-suite-ln", "Une suite définie avec un logarithme", ["tspe"], "Suites, logarithme, algorithmique", ["recurrence", "logarithme", "limites-suites"], r => {
  const b = r.choix([2, 3, 4, 5]), A = r.choix([3, 4, 5]);
  let u = 0, n = 0; while (u < A) { u = Math.log(Math.exp(u) + b); n++; }
  const prog = ["from math import log, exp", "", "def rang(A):", "    u = 0", "    n = 0", "    while ...:", `        u = log(exp(u) + ${b})`, "        n = n + 1", "    return n"];
  return {
    contexte: T`On considère la suite $(u_n)$ définie par $u_0=0$ et, pour tout entier naturel $n$, $u_{n+1}=\ln\left(e^{u_n}+${b}\right)$. On pose $v_n=e^{u_n}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule la valeur exacte de $u_1$.`, cap: "logarithme", attendu: RE(T`\ln(${1 + b})`, [er(T`\ln(${b})`, T`$e^{u_0}=e^{0}=1$ : $u_1=\ln(1+${b})$.`)]), indices: [T`$e^{0}=1$`], correction: T`$u_1=\ln\left(e^{0}+${b}\right)=\ln(${1 + b})$` },
      { consigne: T`Pour tout $n$, $v_{n+1}=e^{u_{n+1}}=e^{u_n}+${b}=v_n+${b}$. La suite $(v_n)$ est :`, cap: "recurrence",
        attendu: qcm(r, `arithmétique de raison ${b}`, [[`géométrique de raison ${b}`, T`On ajoute $${b}$ à chaque étape, on ne multiplie pas.`], [T`géométrique de raison $e^{${b}}$`, T`$e^{\ln(X)}=X$ : $v_{n+1}=v_n+${b}$, on ajoute $${b}$.`]]),
        indices: [T`$e^{\ln(X)}=X$ pour $X>0$.`], correction: T`$v_{n+1}=v_n+${b}$ : $(v_n)$ est arithmétique de raison $${b}$ et de premier terme $v_0=e^{0}=1$.` },
      { consigne: T`Exprime $u_n$ en fonction de $n$.`, cap: "logarithme",
        attendu: FN(T`\ln(1+${b}n)`, [er(T`\ln(${b}n)`, T`$v_0=1$ : $v_n=1+${b}n$.`), er(T`1+${b}n`, T`Ça, c'est $v_n=e^{u_n}$ : reviens à $u_n$ avec le logarithme.`)], { prefixe: "u_n=", lettre: "n", points: [0, 1, 2, 3, 5] }),
        indices: [T`$v_n=v_0+n\times${b}$, puis $u_n=\ln(v_n)$.`], correction: T`$v_n=1+${b}n$ et $u_n=\ln(v_n)=\ln(1+${b}n)$.` },
      { consigne: T`Quelle est la limite de la suite $(u_n)$ ?`, cap: "limites-suites", attendu: LIM("+\\infty", [er("0", T`$1+${b}n\to+\infty$ et $\ln X\to+\infty$ quand $X\to+\infty$.`)]), indices: [T`$\ln X\to+\infty$ quand $X\to+\infty$.`], correction: T`$1+${b}n\to+\infty$, donc, par composition, $(u_n)$ tend vers $+\infty$.` },
      { consigne: T`La fonction Python ci-dessous doit renvoyer le plus petit entier $n$ tel que $u_n\geqslant A$.` + codePy(prog) + "Par quoi faut-il remplacer les pointillés ?", cap: "limites-suites",
        attendu: qcm(r, "u < A", [["u >= A", "La boucle tourne TANT QUE la condition est vraie : on continue tant que le seuil n'est pas atteint."], ["u == A", T`Au départ, $u=0$ n'est pas égal à $A$ : la condition est fausse, la boucle ne démarre pas et la fonction renvoie 0.`]]),
        indices: ["On recommence tant que le seuil n'est pas encore atteint."], correction: T`On calcule les termes tant que $u_n<A$ : la condition est <code>u < A</code>.` },
      { consigne: T`Quelle valeur renvoie l'appel <code>rang(${A})</code> ?`, cap: "logarithme",
        attendu: N(String(n), "fini", [er(String(n - 1), T`$u_{${n - 1}}=\ln(${1 + b * (n - 1)})\approx${arr(Math.log(1 + b * (n - 1)), 3)}<${A}$ : la boucle continue.`)]),
        indices: [T`$u_n\geqslant ${A}\iff 1+${b}n\geqslant e^{${A}}$`],
        correction: T`$\ln(1+${b}n)\geqslant${A}\iff n\geqslant\frac{e^{${A}}-1}{${b}}\approx${arr((Math.exp(A) - 1) / b, 2)}$ : la fonction renvoie $${n}$.` }
    ]
  };
});

/* 29. u(n+1) = √(a u(n) + b) : monotonie par récurrence, limite, seuil en Python */
pbT("t-suite-racine", "Une suite définie avec une racine carrée", ["tspe"], "Suites, récurrence, limite, algorithmique", ["recurrence", "limites-suites", "derivee-composee"], r => {
  const [a, b, l] = r.choix([[3, 4, 4], [2, 3, 3], [1, 6, 3], [2, 8, 4], [1, 2, 2], [4, 5, 5]]), p = r.choix([0.1, 0.01, 0.001]);
  const aT = a === 1 ? "" : String(a), rb = Math.sqrt(b), u1 = Number.isInteger(rb) ? String(rb) : T`\sqrt{${b}}`;
  let u = 0, n = 0, ua = 0; while (l - u >= p) { ua = u; u = Math.sqrt(a * u + b); n++; }
  const autre = -b / l, radT = T`\sqrt{${aT}x+${b}}`, fpT = a % 2 ? T`\frac{${a}}{2${radT}}` : T`\frac{${a / 2}}{${radT}}`;
  return {
    contexte: T`Soit $f$ la fonction définie sur $[0\,;+\infty[$ par $f(x)=\sqrt{${aT}x+${b}}$, et $(u_n)$ la suite définie par $u_0=0$ et $u_{n+1}=f(u_n)=\sqrt{${aT}u_n+${b}}$.`,
    aide: "",
    questions: [
      { consigne: T`Donne la valeur exacte de $u_1$.`, cap: "recurrence", attendu: RE(u1), indices: [T`$u_1=f(u_0)=f(0)$`], correction: T`$u_1=\sqrt{${aT ? aT + T`\times` : ""}0+${b}}=${u1}$` },
      { consigne: T`Calcule $f'(x)$.`, cap: "derivee-composee",
        attendu: FN(fpT, [er(T`\frac{1}{2\sqrt{${aT}x+${b}}}`, T`$(\sqrt{u})'=\frac{u'}{2\sqrt u}$ avec $u'=${a}$.`)].filter(() => a !== 1), { prefixe: "f'(x)=", points: [0, 1, 2, 3, 5] }),
        indices: [T`$(\sqrt{u})'=\frac{u'}{2\sqrt{u}}$`], correction: T`$f'(x)=\frac{${a}}{2${radT}}${a % 2 ? "" : "=" + fpT}>0$ : $f$ est strictement croissante sur $[0\,;+\infty[$.` },
      { consigne: T`On démontre par récurrence que, pour tout $n$, $0\leqslant u_n\leqslant u_{n+1}\leqslant${l}$. L'hérédité repose sur le fait que :`, cap: "recurrence",
        attendu: qcm(r, T`f est croissante et f(${l}) = ${l}`, [["f est positive", "La positivité ne permet pas de conserver l'ordre des termes."], ["f est concave", "La concavité ne sert pas ici : on applique f, qui conserve l'ordre, à l'encadrement."]]),
        indices: [T`On applique $f$ à l'encadrement $0\leqslant u_n\leqslant u_{n+1}\leqslant${l}$.`], correction: T`Initialisation : $u_0=0$ et $u_1=${u1}$, donc $0\leqslant u_0\leqslant u_1\leqslant${l}$. Hérédité : si $0\leqslant u_n\leqslant u_{n+1}\leqslant${l}$, comme $f$ est croissante : $f(0)\leqslant f(u_n)\leqslant f(u_{n+1})\leqslant f(${l})$, soit $0\leqslant${u1}\leqslant u_{n+1}\leqslant u_{n+2}\leqslant${l}$ car $f(${l})=\sqrt{${a * l + b}}=${l}$.` },
      { consigne: T`La suite $(u_n)$ est donc :`, cap: "limites-suites",
        attendu: qcm(r, "croissante et majorée, donc convergente", [["croissante, donc de limite +∞", T`Une suite croissante peut converger : celle-ci est majorée par $${l}$.`], ["décroissante et minorée", T`$u_n\leqslant u_{n+1}$ : la suite est croissante.`]]),
        indices: ["Théorème de convergence monotone."], correction: T`$(u_n)$ est croissante et majorée par $${l}$ : d'après le théorème de convergence monotone, elle converge vers une limite $\ell$.` },
      { consigne: T`La limite $\ell$ vérifie $\ell=\sqrt{${aT}\ell+${b}}$ (et $\ell\geqslant0$). Quelle est la limite de $(u_n)$ ?`, cap: "limites-suites",
        attendu: LIM(String(l), [er(String(autre), T`$\ell$ est une racine carrée, donc $\ell\geqslant0$ : on écarte la racine négative.`), er("+\\infty", T`La suite est majorée par $${l}$.`)]),
        indices: [T`$\ell^2=${aT}\ell+${b}\iff\ell^2-${aT}\ell-${b}=0$`], correction: T`$f$ est continue, donc $\ell=f(\ell)$. L'équation $\ell^2-${aT}\ell-${b}=0$ a pour solutions $${l}$ et $${autre}$ ; comme $\ell\geqslant0$, $\lim u_n=${l}$.` },
      { consigne: "On considère la fonction Python suivante." + codePy(["from math import sqrt", "", "def rang(p):", "    u = 0", "    n = 0", `    while ${l} - u >= p:`, `        u = sqrt(${a === 1 ? "" : a + "*"}u + ${b})`, "        n = n + 1", "    return n"]) + T`Quelle valeur renvoie l'appel <code>rang(${pyDec(p)})</code> ?`, cap: "limites-suites",
        attendu: N(String(n), "fini", [er(String(n - 1), T`Pour $n=${n - 1}$, $${l}-u_{${n - 1}}\geqslant${decFr(p)}$ : la boucle continue.`)]),
        indices: ["Calcule les termes successifs à la calculatrice (touche Ans).", T`La fonction renvoie le premier rang $n$ tel que $${l}-u_n<${decFr(p)}$.`],
        correction: T`La fonction renvoie le premier rang $n$ tel que $${l}-u_n<${decFr(p)}$ : $${l}-u_{${n - 1}}\approx${arr(l - ua, 5)}\geqslant${decFr(p)}$ et $${l}-u_{${n}}\approx${arr(l - u, 5)}<${decFr(p)}$, donc $n=${n}$.` }
    ]
  };
});

/* 30. Trois courbes : f, f′ et f″ — les associer, puis lire convexité et extremum */
pbT("t-courbes-fpp", "Trois courbes : f, f′ et f″", ["tspe", "tcomp"], "Dérivée, dérivée seconde, convexité, lecture graphique", ["convexite", "derivee-composee"], r => {
  const h = r.choix([-1, 0, 1]), s = r.choix([1, -1]);
  const F = [x => s * ((x - h) ** 3 / 6 - 2 * (x - h)), x => s * ((x - h) ** 2 / 2 - 2), x => s * (x - h)];   // f, f′, f″
  const noms = r.melange(["1", "2", "3"]), nom = k => T`$\mathcal{C}_${noms[k]}$`;
  const tirets = ["", "9 5", "3 4"];
  // Étiquettes : f au-dessus de son maximum local, f′ sur sa branche gauche, f″ sous (ou sur) la droite à gauche du point d’inflexion.
  const ancres = [[h - 2 * s, 0, -12], [h - 3.4, 10, 4], [h - 2.6, 8, s > 0 ? 16 : -8]];
  const fig = repere({ xmin: -5, xmax: 5, ymin: -5, ymax: 5 }, (X, Y) => F.map((f, k) => {
    const c = courbeCadre(f, X, Y).replace(/<polyline /g, tirets[k] ? `<polyline stroke-dasharray="${tirets[k]}" ` : "<polyline ");
    const [xa, dx, dy] = ancres[k];
    return c + `<text class="g-nom" x="${X(xa) + dx}" y="${Y(f(xa)) + dy}" text-anchor="${k ? "start" : "middle"}">C${noms[k]}</text>`;
  }).join(""), "Trois courbes C1, C2 et C3");
  const choix = [0, 1, 2].map(nom), Imax = h - 2 * s, Imin = h + 2 * s;
  const conv = s > 0 ? I(h, Infinity, false, true) : I(-Infinity, h, true, false), conc = s > 0 ? I(-Infinity, h, true, false) : I(h, Infinity, false, true);
  return {
    contexte: T`Une fonction $f$ est définie et deux fois dérivable sur $\mathbb{R}$. Dans le repère ci-dessous, l'une des courbes représente $f$, une autre sa dérivée $f'$ et la troisième sa dérivée seconde $f''$.` + fig,
    aide: "",
    questions: [
      { consigne: T`Quelle courbe représente la fonction $f$ ?`, cap: "derivee-composee",
        attendu: qcm(r, choix[0], [[choix[1], T`Si c'était $f$, sa dérivée serait ${choix[2]} (elle s'annule là où ${choix[1]} change de sens de variation), et $f''$ serait alors constante : aucune courbe ne convient.`], [choix[2], T`${choix[2]} est une droite : sa dérivée est constante, et aucune des deux autres courbes n'est une droite horizontale.`]]),
        indices: ["La courbe de f′ s'annule là où f change de sens de variation, et elle est positive là où f est croissante.", "La dérivée d'une fonction affine est constante."],
        correction: T`${choix[1]} s'annule en $${h - 2}$ et $${h + 2}$, là où ${choix[0]} change de sens de variation ; ${choix[2]} s'annule en $${h}$, là où ${choix[1]} change de sens de variation. Donc $f$ est représentée par ${choix[0]}, $f'$ par ${choix[1]} et $f''$ par ${choix[2]}.` },
      { consigne: T`Quelle courbe représente $f''$ ?`, cap: "convexite",
        attendu: qcm(r, choix[2], [[choix[1], T`${choix[1]} est la dérivée de ${choix[0]} : c'est $f'$.`], [choix[0], T`${choix[0]} n'est la dérivée d'aucune autre courbe : c'est $f$.`]]),
        indices: [T`$f''$ est la dérivée de $f'$ : elle est positive là où $f'$ est croissante.`],
        correction: T`${choix[2]} est positive là où ${choix[1]} est croissante : c'est la courbe de $f''$.` },
      { consigne: T`Sur quel intervalle la fonction $f$ est-elle convexe ?`, cap: "convexite",
        attendu: { type: "intervalle", valeur: conv, erreurs: [{ valeur: { ...conv, ao: true, bo: true }, etat: "juste", msg: "" }, ...[conc, { ...conc, ao: true, bo: true }].map(v => ({ valeur: v, msg: T`Sur cet intervalle, $f''\leqslant0$ : $f$ y est concave.` }))] },
        indices: [T`$f$ est convexe là où $f''\geqslant0$ (ou là où $f'$ est croissante).`],
        correction: T`${choix[2]} est au-dessus de l'axe des abscisses pour $x${s > 0 ? T`\geqslant` : T`\leqslant`}${h}$ : $f$ est convexe sur $${s > 0 ? T`[${h}\,;+\infty[` : T`]-\infty\,;${h}]`}$.` },
      { consigne: T`En quelle valeur de $x$ la fonction $f$ admet-elle un maximum local ?`, cap: "derivee-composee",
        attendu: N(String(Imax), "fini", [er(String(Imin), T`En $${Imin}$, $f'$ passe du signe $-$ au signe $+$ : c'est un minimum local.`), er(String(h), T`En $${h}$, c'est $f''$ qui s'annule : point d'inflexion, pas extremum.`)]),
        indices: [T`$f$ admet un maximum local là où $f'$ s'annule en passant du signe $+$ au signe $-$.`],
        correction: T`${choix[1]} s'annule en $${Imax}$ en passant de positive à négative : $f$ admet un maximum local en $x=${Imax}$.` },
      { consigne: T`On considère le point de la courbe de $f$ dont l'abscisse annule $f''$. Ce point est :`, cap: "convexite",
        attendu: qcm(r, "un point d'inflexion", [["un point où la tangente est horizontale", T`$f'(${h})=${-2 * s}\neq0$ : la tangente n'est pas horizontale.`], ["un extremum local", T`$f'$ ne s'annule pas en $${h}$.`]]),
        indices: [T`$f''$ s'annule et change de signe en $${h}$.`], correction: T`$f''$ s'annule en changeant de signe en $${h}$ : la convexité change, c'est un point d'inflexion.` }
    ]
  };
});

Object.entries({ "t-softplus": "fonctions", "t-suite-ln": "suites", "t-suite-racine": "suites", "t-courbes-fpp": "fonctions" })
  .forEach(([id, f]) => { const p = PROBLEMES.find(x => x.id === id); if (p) p.famille = f; });

/* 31. f(x) = x ln(x − a) : dérivée, étude d'une fonction auxiliaire, sens de variation, seuil en Python */
pbT("t-xln", "Un produit avec un logarithme", ["tspe"], "Logarithme, dérivée d'un produit, fonction auxiliaire, algorithmique", ["logarithme", "derivee-composee", "limites-fonctions"], r => {
  const a = r.choix([1, 2, 3]), m = r.choix([10, 20, 50]);
  let x = a + 1; while (x * Math.log(x - a) < m) x++;
  const gmin = a === 1 ? "2" : T`\ln(${a})+2`, fx = v => v * Math.log(v - a);
  return {
    contexte: T`On considère la fonction $f$ définie sur $]${a}\,;+\infty[$ par $f(x)=x\ln(x-${a})$.`,
    aide: "",
    questions: [
      { consigne: T`Détermine la limite de $f$ en $${a}$ (à droite).`, cap: "limites-fonctions", attendu: LIM("-\\infty", [er("0", T`$x\to${a}$ mais $\ln(x-${a})\to-\infty$ : le produit tend vers $-\infty$.`), er("+\\infty", T`$\ln(X)\to-\infty$ quand $X\to0$ avec $X>0$.`)]),
        indices: [T`Quand $x\to${a}$, $x-${a}\to0$ avec $x-${a}>0$.`], correction: T`$\lim\limits_{x\to${a}}x=${a}>0$ et $\lim\limits_{x\to${a}}\ln(x-${a})=-\infty$, donc $f(x)\to-\infty$ : la droite d'équation $x=${a}$ est asymptote.` },
      { consigne: T`Calcule $f'(x)$.`, cap: "derivee-composee",
        attendu: FN(T`\ln(x-${a})+\frac{x}{x-${a}}`, [er(T`\frac{x}{x-${a}}`, T`Dérivée d'un produit : $(uv)'=u'v+uv'$ ; il manque $u'v=1\times\ln(x-${a})$.`), er(T`\ln(x-${a})+\frac{1}{x-${a}}`, T`$uv'=x\times\frac{1}{x-${a}}$ : n'oublie pas le facteur $x$.`)], { prefixe: "f'(x)=", points: [a + .5, a + 1, a + 2, a + 3, a + 5] }),
        indices: [T`$u(x)=x$, $v(x)=\ln(x-${a})$, $v'(x)=\frac{1}{x-${a}}$.`], correction: T`$f'(x)=1\times\ln(x-${a})+x\times\frac{1}{x-${a}}=\ln(x-${a})+\frac{x}{x-${a}}$` },
      { consigne: T`On pose $t=x-${a}$, avec $t>0$ : l'expression de $f'(x)$ devient une fonction $g$ de la variable $t$. On admet que $g'(t)=\dfrac{t-${a}}{t^2}$. Quelle est la valeur minimale de $g$ sur $]0\,;+\infty[$ ? Valeur exacte.`, cap: "logarithme",
        attendu: RE(gmin, [er(a === 1 ? "1" : T`\ln(${a})+1`, T`En $t=${a}$, le terme $\frac{${a}}{t}$ vaut aussi 1 : $g(${a})=\ln(${a})+1+1$.`)]),
        indices: [T`$x=t+${a}$, donc $g(t)=\ln t+\frac{t+${a}}{t}=\ln t+1+\frac{${a}}{t}$.`, T`$g'$ est du signe de $t-${a}$ : $g$ est décroissante puis croissante, son minimum est $g(${a})$.`], correction: T`$x=t+${a}$, donc $g(t)=\ln t+\frac{t+${a}}{t}=\ln t+1+\frac{${a}}{t}$. $g'(t)$ a le signe de $t-${a}$ : $g$ est décroissante, puis croissante. Elle admet son minimum en $t=${a}$ : $g(${a})=\ln(${a})+1+1=${gmin}>0$.` },
      { consigne: T`On en déduit que $f$ est, sur $]${a}\,;+\infty[$ :`, cap: "derivee-composee",
        attendu: qcm(r, "strictement croissante", [["strictement décroissante", T`$f'(x)=g(t)\geqslant${gmin}>0$.`], ["décroissante puis croissante", T`C'est $g$ qui est décroissante puis croissante ; $f'$, elle, reste positive.`]]),
        indices: [T`Le minimum de $g$ est strictement positif : quel est le signe de $f'$ ?`], correction: T`$f'(x)=g(x-${a})\geqslant${gmin}>0$ : $f$ est strictement croissante sur $]${a}\,;+\infty[$.` },
      { consigne: T`Résous l'équation $f(x)=0$ sur $]${a}\,;+\infty[$.`, cap: "logarithme",
        attendu: SOL(String(a + 1), [er(`0;${a + 1}`, T`$x=0$ n'appartient pas à $]${a}\,;+\infty[$.`)]),
        indices: [T`Un produit est nul si l'un des facteurs est nul ; $\ln X=0\iff X=1$.`], correction: T`$x\neq0$ sur l'intervalle, donc $\ln(x-${a})=0\iff x-${a}=1\iff x=${a + 1}$.` },
      { consigne: "On considère la fonction Python suivante." + codePy(["from math import log", "", "def seuil(m):", `    x = ${a + 1}`, `    while x * log(x - ${a}) < m:`, "        x = x + 1", "    return x"]) + T`Quelle valeur renvoie l'appel <code>seuil(${m})</code> ?`, cap: "logarithme",
        attendu: N(String(x), "fini", [er(String(x - 1), T`$f(${x - 1})\approx${arr(fx(x - 1), 2)}<${m}$ : la boucle continue.`)]),
        indices: [T`La fonction renvoie le plus petit entier $x\geqslant${a + 1}$ tel que $f(x)\geqslant${m}$ : tableau de valeurs à la calculatrice.`],
        correction: T`$f(${x - 1})\approx${arr(fx(x - 1), 2)}<${m}$ et $f(${x})\approx${arr(fx(x), 2)}\geqslant${m}$ : la fonction renvoie $${x}$ (et $f$ est croissante, donc les entiers suivants conviennent aussi).` }
    ]
  };
});

/* 32. f(x) = (x² + px + q)eˣ : limites, dérivée, extremums, seuil en Python */
pbT("t-poly-exp", "Un polynôme multiplié par l'exponentielle", ["tspe"], "Exponentielle, dérivée d'un produit, extremums, algorithmique", ["limites-fonctions", "derivee-composee"], r => {
  const [r1, r2] = r.choix([[-4, -1], [-3, 0], [-3, 1], [-2, 1], [-1, 2], [-4, 0], [-2, 0], [-1, 1]]);
  const p = -(r1 + r2) - 2, q = r1 * r2 - p, P = x => x * x + p * x + q, M = r.choix([100, 1000]);
  if (p === 0 && q === 0) return PROBLEMES.find(z => z.id === "t-poly-exp").gen(r);
  let x = 0; while (P(x) * Math.exp(x) < M) x++;
  const expTex = (k, e) => k === 0 ? "0" : e === 0 ? String(k) : (k === 1 ? "" : k === -1 ? "-" : String(k)) + (e === 1 ? "e" : T`e^{${e}}`);
  const pyP = ["x**2", p ? `${p > 0 ? " + " : " - "}${Math.abs(p) === 1 ? "" : Math.abs(p) + "*"}x` : "", q ? `${q > 0 ? " + " : " - "}${Math.abs(q)}` : ""].join("");
  const dev = T`x^2e^{x}` + (p ? (p === 1 ? "+" : p === -1 ? "-" : plusT(p)) + T`xe^{x}` : "") + (q ? (q === 1 ? "+" : q === -1 ? "-" : plusT(q)) + T`e^{x}` : "");
  const Pt = texPoly({ 2: 1, 1: p, 0: q }), dPt = texPoly({ 2: 1, 1: p + 2, 0: p + q }), Dpt = p ? `(${texPoly({ 1: 2, 0: p })})` : "2x", eT = r2 === 1 ? "e" : T`e^{${r2}}`, facT = (r2 ? `(${texPoly({ 1: 1, 0: -r1 })})(${texPoly({ 1: 1, 0: -r2 })})` : `x(${texPoly({ 1: 1, 0: -r1 })})`);
  return {
    contexte: T`On considère la fonction $f$ définie sur $\mathbb{R}$ par $f(x)=(${Pt})e^{x}$.`,
    aide: "",
    questions: [
      { consigne: T`Détermine la limite de $f$ en $+\infty$.`, cap: "limites-fonctions", attendu: LIM("+\\infty", [er("0", T`$${Pt}\to+\infty$ et $e^{x}\to+\infty$ : pas de forme indéterminée.`)]), indices: ["Limite d'un produit."], correction: T`$${Pt}\to+\infty$ et $e^{x}\to+\infty$, donc $f(x)\to+\infty$.` },
      { consigne: T`On admet que $\lim\limits_{x\to-\infty}x^2e^{x}=0$ et $\lim\limits_{x\to-\infty}xe^{x}=0$ (croissances comparées). Détermine la limite de $f$ en $-\infty$.`, cap: "limites-fonctions",
        attendu: LIM("0", [er("+\\infty", T`Développe : $f(x)=${dev}$ ; chaque terme tend vers 0.`)]),
        indices: [T`Développe $f(x)$ et utilise les limites données.`], correction: T`$f(x)=${dev}$ et chaque terme tend vers 0 : $\lim\limits_{x\to-\infty}f(x)=0$.` },
      { consigne: T`Calcule $f'(x)$.`, cap: "derivee-composee",
        attendu: FN(T`(${dPt})e^{x}`, [er(T`${Dpt}e^{x}`, T`Dérivée d'un produit : $(uv)'=u'v+uv'$ ; il manque $uv'=(${Pt})e^{x}$.`)], { prefixe: "f'(x)=", points: [-2, -1, 0, 1, 2] }),
        indices: [T`$u(x)=${Pt}$, $v(x)=e^{x}$ : $f'=u'v+uv'=(u'+u)e^{x}$.`], correction: T`$f'(x)=${Dpt}e^{x}+(${Pt})e^{x}=(${dPt})e^{x}$` },
      { consigne: T`Résous l'équation $f'(x)=0$.`, cap: "derivee-composee",
        attendu: SOL(`${r1};${r2}`, [er(`${-r1};${-r2}`, "Attention au signe des racines : vérifie en remplaçant dans le trinôme.")].filter(() => r1 !== -r2)),
        indices: [T`$e^{x}>0$ : $f'(x)=0\iff ${dPt}=0$ (discriminant ou racine évidente).`], correction: T`$e^{x}\neq0$, et $${dPt}=${facT}$ : solutions $${r1}$ et $${r2}$.` },
      { consigne: T`En quelle valeur $f$ admet-elle un minimum local ?`, cap: "derivee-composee",
        attendu: N(String(r2), "fini", [er(String(r1), T`Le trinôme est positif à l'extérieur des racines : $f'$ passe de $+$ à $-$ en $${r1}$, c'est un maximum local.`)]),
        indices: ["Le coefficient de x² est positif : signe du trinôme à l'extérieur et entre les racines."], correction: T`$f'$ est négative entre $${r1}$ et $${r2}$, positive à l'extérieur : $f$ admet un maximum local en $${r1}$ et un minimum local en $${r2}$.` },
      { consigne: T`Donne la valeur exacte de ce minimum local.`, cap: "derivee-composee",
        attendu: RE(expTex(P(r2), r2), [er(String(P(r2)), T`N'oublie pas le facteur $${eT}$.`)].filter(() => r2 !== 0 && P(r2) !== 0)),
        indices: [T`Calcule $f(${r2})$.`], correction: T`$f(${r2})=(${r2 * r2}${plusT(p * r2)}${plusT(q)})${eT}=${expTex(P(r2), r2)}$` },
      { consigne: "On considère la fonction Python suivante." + codePy(["from math import exp", "", "def seuil(M):", "    x = 0", `    while (${pyP}) * exp(x) < M:`, "        x = x + 1", "    return x"]) + T`Quelle valeur renvoie l'appel <code>seuil(${M})</code> ?`, cap: "limites-fonctions",
        attendu: N(String(x), "fini", [er(String(x - 1), T`$f(${x - 1})\approx${arr(P(x - 1) * Math.exp(x - 1), 1)}<${M}$ : la boucle continue.`)]),
        indices: [T`Tableau de valeurs de $f$ pour $x$ entier, à partir de $x=0$.`],
        correction: T`$f(${x - 1})\approx${arr(P(x - 1) * Math.exp(x - 1), 1)}<${M}$ et $f(${x})\approx${arr(P(x) * Math.exp(x), 1)}\geqslant${M}$ : la fonction renvoie $${x}$.` }
    ]
  };
});

/* 33. Expertes : deux algorithmes Python d'arithmétique (Euclide, puissance modulo m) */
pbT("x-algos", "Deux algorithmes d'arithmétique en Python", ["texp"], "PGCD, algorithme d'Euclide, congruences, petit théorème de Fermat", ["pgcd-bezout", "congruences", "premiers"], r => {
  const d = r.choix([3, 4, 6, 7, 12]), [m1, m2] = r.choix([[13, 8], [21, 13], [17, 10], [19, 7], [11, 4]]);
  const A = d * m1, B = d * m2;
  let a = A, b = B, tours = 0; while (b !== 0) { [a, b] = [b, a % b]; tours++; }
  const m = r.choix([7, 11, 13]), base = r.choix([2, 3, 5]), Ne = r.choix([2026, 2027, 1000]);
  const v3 = modPow(base, 3, m), vN = modPow(base, Ne, m), reste = Ne % (m - 1), div = T`${Ne}=${m - 1}\times${Math.floor(Ne / (m - 1))}` + (reste ? `+${reste}` : "");
  return {
    contexte: "On considère les deux fonctions Python suivantes, où a, b, n et m sont des entiers naturels (b et m non nuls)." + codePy(["def mystere(a, b):", "    while b != 0:", "        a, b = b, a % b", "    return a", "", "def puissance_mod(a, n, m):", "    r = 1", "    for k in range(n):", "        r = (r * a) % m", "    return r"]) + "On rappelle que <code>a % b</code> est le reste de la division euclidienne de a par b.",
    aide: "",
    questions: [
      { consigne: T`Quelle valeur renvoie l'appel <code>mystere(${A}, ${B})</code> ?`, cap: "pgcd-bezout",
        attendu: N(String(d), "fini", [er(String(A % B), "Ça, c'est le premier reste : la boucle continue tant que b n'est pas nul."), er("1", T`$${A}$ et $${B}$ sont tous deux multiples de $${d}$.`)].filter(e => e.valeur !== String(d))),
        indices: ["Fais tourner la boucle à la main : à chaque tour, (a, b) devient (b, reste de a par b)."], correction: T`Les couples successifs sont ${(() => { let x = A, y = B, t = [T`$(${x}\,;${y})$`]; while (y) { [x, y] = [y, x % y]; t.push(T`$(${x}\,;${y})$`); } return t.join(", "); })()} : la fonction renvoie $${d}$.` },
      { consigne: T`Que renvoie <code>mystere(a, b)</code> en général ?`, cap: "pgcd-bezout",
        attendu: qcm(r, "le PGCD de a et b", [["le PPCM de a et b", "La valeur renvoyée divise a et b : ce n'est pas un multiple commun."], ["le reste de la division de a par b", "Le premier reste n'est qu'une étape : la boucle recommence jusqu'à un reste nul."]]),
        indices: [T`$\mathrm{PGCD}(a\,;b)=\mathrm{PGCD}(b\,;r)$ où $r$ est le reste de $a$ par $b$.`], correction: T`C'est l'algorithme d'Euclide : comme $\mathrm{PGCD}(a\,;b)=\mathrm{PGCD}(b\,;r)$, le dernier reste non nul est le PGCD.` },
      { consigne: T`Combien de fois la boucle <code>while</code> est-elle exécutée lors de l'appel <code>mystere(${A}, ${B})</code> ?`, cap: "pgcd-bezout",
        attendu: N(String(tours), "fini", [er(String(tours - 1), "Compte aussi le dernier tour, celui qui rend b nul.")]),
        indices: ["Compte les passages de (a, b) à (b, a % b) jusqu'à b = 0."], correction: T`On passe de $(${A}\,;${B})$ à un couple de la forme $(${d}\,;0)$ en $${tours}$ tours de boucle.` },
      { consigne: T`Quelle valeur renvoie l'appel <code>puissance_mod(${base}, 3, ${m})</code> ?`, cap: "congruences",
        attendu: N(String(v3), "fini", [er(String(base ** 3), T`La fonction renvoie un reste modulo $${m}$ : il est compris entre $0$ et $${m - 1}$.`)].filter(() => base ** 3 !== v3)),
        indices: [T`La fonction calcule le reste de $${base}^3$ modulo $${m}$.`], correction: base ** 3 < m ? T`$${base}^3=${base ** 3}$ et $${base ** 3}<${m}$ : le reste est $${v3}$.` : T`$${base}^3=${base ** 3}\equiv${v3}\ [${m}]$` },
      { consigne: T`$${m}$ est premier. Sans faire tourner le programme, donne la valeur renvoyée par <code>puissance_mod(${base}, ${Ne}, ${m})</code>.`, cap: "premiers",
        attendu: N(String(vN), "fini", [er(String(modPow(base, Ne % m, m)), T`Le petit théorème de Fermat donne $${base}^{${m - 1}}\equiv1$ : on divise l'exposant par $${m - 1}$, pas par $${m}$.`)].filter(e => e.valeur !== String(vN))),
        indices: [T`$${m}$ est premier et ne divise pas $${base}$. Petit théorème de Fermat : $${base}^{${m - 1}}\equiv1\ [${m}]$.`, T`$${div}$`],
        correction: T`$${m}$ est premier et ne divise pas $${base}$ : d'après le petit théorème de Fermat, $${base}^{${m - 1}}\equiv1\ [${m}]$. Or $${div}$, donc $${base}^{${Ne}}=\left(${base}^{${m - 1}}\right)^{${Math.floor(Ne / (m - 1))}}${reste ? T`\times${base}^{${reste}}\equiv${base}^{${reste}}\ [${m}]$. Enfin, ${puissancesT(base, reste, m)}` : T`\equiv1\ [${m}]$`}. La fonction renvoie $${vN}$.` }
    ]
  };
});

Object.entries({ "t-xln": "fonctions", "t-poly-exp": "fonctions", "x-algos": "arithmetique" })
  .forEach(([id, f]) => { const p = PROBLEMES.find(x => x.id === id); if (p) p.famille = f; });


/* 34. f(x) = a ln(x)/x² : étude, puis suite d'intégrales et méthode des rectangles en Python */
pbT("t-ln-sur-x2", "Logarithme sur carré, et une aire", ["tspe"], "Logarithme, dérivée, intégrale, algorithmique", ["logarithme", "limites-fonctions", "derivee-composee", "integrales", "primitives"], r => {
  const a = r.choix([1, 2, 3]), b = r.choix([5, 10, 20]), aT = a === 1 ? "" : String(a), par1 = t => a === 1 ? t : `${a}(${t})`, maxT = a === 2 ? T`\frac{1}{e}` : T`\frac{${a}}{2e}`;
  return {
    contexte: T`On considère la fonction $f$ définie sur $]0\,;+\infty[$ par $f(x)=\dfrac{${aT}\ln(x)}{x^2}$, et, pour tout entier $n\geqslant1$, $I_n=\displaystyle\int_1^n f(x)\,dx$.`,
    aide: "",
    questions: [
      { consigne: T`Détermine la limite de $f$ en $0$.`, cap: "limites-fonctions", attendu: LIM("-\\infty", [er("0", T`$\ln(x)\to-\infty$ et $\frac{1}{x^2}\to+\infty$ : pas de forme indéterminée.`), er("+\\infty", T`$\ln(x)<0$ près de 0.`)]), indices: [T`$f(x)=${aT}\ln(x)\times\frac{1}{x^2}$`], correction: T`$\ln(x)\to-\infty$ et $\frac{1}{x^2}\to+\infty$ : $f(x)\to-\infty$ ; l'axe des ordonnées est asymptote.` },
      { consigne: T`Détermine la limite de $f$ en $+\infty$.`, cap: "limites-fonctions", attendu: LIM("0", [er("+\\infty", T`Croissances comparées : $\frac{\ln x}{x}\to0$, et $\frac{1}{x}\to0$.`)]), indices: [T`$f(x)=${aT}\frac{\ln x}{x}\times\frac{1}{x}$`], correction: T`$\frac{\ln x}{x}\to0$ et $\frac{1}{x}\to0$ : $f(x)\to0$ ; l'axe des abscisses est asymptote.` },
      { consigne: T`Calcule $f'(x)$.`, cap: "derivee-composee",
        attendu: FN(T`\frac{${par1(T`1-2\ln(x)`)}}{x^3}`, [er(T`\frac{${a}}{2x^2}`, T`La dérivée d'un quotient n'est pas $\frac{u'}{v'}$, mais $\frac{u'v-uv'}{v^2}$ avec $v=x^2$, $v'=2x$.`), er(T`\frac{${par1(T`1-2\ln(x)`)}}{x^4}`, T`Simplifie par $x$ : $\frac{x-2x\ln x}{x^4}=\frac{1-2\ln x}{x^3}$.`)], { prefixe: "f'(x)=", points: [.5, 1, 2, 3, 5] }),
        indices: [T`$u=${aT}\ln x$, $v=x^2$.`], correction: T`$f'(x)=\frac{\frac{${a}}{x}\times x^2-${aT}\ln(x)\times2x}{x^4}=\frac{${par1(T`1-2\ln x`)}}{x^3}$` },
      { consigne: T`En quelle valeur $f$ admet-elle son maximum ? Valeur exacte.`, cap: "logarithme", attendu: RE(T`\sqrt{e}`, [er("e", T`$1-2\ln x=0\iff\ln x=\frac{1}{2}$.`), er(T`\frac{1}{2}`, T`$\frac12$ est la valeur de $\ln x$, pas de $x$.`)]), indices: [T`$f'(x)$ a le signe de $1-2\ln x$.`], correction: T`Pour $x>0$, $x^3>0$ : $f'(x)$ a le signe de $1-2\ln x$. $1-2\ln x>0\iff x<e^{\frac12}=\sqrt e$ : $f$ croît puis décroît, maximum en $\sqrt e$.` },
      { consigne: T`Donne la valeur exacte de ce maximum.`, cap: "logarithme", attendu: RE(maxT, [er(T`\frac{${a}}{2\sqrt{e}}`, T`$\left(\sqrt e\right)^2=e$.`)]), indices: [T`$\ln\sqrt e=\frac12$ et $\left(\sqrt e\right)^2=e$.`], correction: T`$f(\sqrt e)=\frac{${aT}\ln\sqrt e}{\left(\sqrt e\right)^2}=\frac{${a === 1 ? "" : T`${a}\times`}\frac12}{e}=${maxT}$` },
      { consigne: T`Donne l'équation réduite de la tangente à la courbe au point d'abscisse 1.`, cap: "derivee-composee", attendu: FN(T`${aT}x-${a}`, [er(T`${aT}x`, "f(1) = 0, mais y = f′(1)(x − 1) + f(1) : il y a « − 1 ».")], { prefixe: "y=" }), indices: [T`$f(1)=0$ et $f'(1)=${a}$.`], correction: T`$y=f'(1)(x-1)+f(1)=${a === 1 ? "x-1" : `${a}(x-1)=${a}x-${a}`}$` },
      { consigne: T`La suite $(I_n)$ est :`, cap: "integrales", attendu: qcm(r, "croissante", [["décroissante", T`$I_{n+1}-I_n=\int_n^{n+1}f(x)\,dx$ et $f\geqslant0$ sur $[1\,;+\infty[$.`], ["constante", "Les intégrales ne sont pas égales."]]), indices: [T`Relation de Chasles, et signe de $f$ sur $[1\,;+\infty[$.`], correction: T`$I_{n+1}-I_n=\int_n^{n+1}f(x)\,dx\geqslant0$ car $\ln x\geqslant0$ pour $x\geqslant1$ : $(I_n)$ est croissante.` },
      { consigne: T`Pour approcher $I_{${b}}$ par une somme d'aires de rectangles, on complète la fonction Python suivante.` + codePy(["from math import log", "", "def aire(N):", `    h = ${b - 1} / N`, "    s = 0", "    for k in range(N):", "        x = 1 + k * h", "        s = s + ...", "    return s"]) + "Par quoi faut-il remplacer les pointillés ?", cap: "integrales",
        attendu: qcm(r, `${a === 1 ? "" : a + " * "}log(x) / x**2 * h`, [[`${a === 1 ? "" : a + " * "}log(x) / x**2`, "L'aire d'un rectangle est hauteur × largeur : il manque la largeur h."], ["h", "C'est la largeur seule : il faut la multiplier par la hauteur f(x)."]]),
        indices: ["Chaque rectangle a pour largeur h et pour hauteur f(x)."], correction: T`On ajoute l'aire du rectangle de largeur $h$ et de hauteur $f(x)$ : <code>s = s + ${a === 1 ? "" : a + " * "}log(x) / x**2 * h</code>.` },
      { consigne: T`Une intégration par parties donne $I_n=${a}-\dfrac{${par1(T`1+\ln n`)}}{n}$. Quelle est la limite de $(I_n)$ ?`, cap: "primitives", attendu: LIM(String(a), [er("0", T`$\frac{1+\ln n}{n}\to0$ (croissances comparées) : il reste $${a}$.`), er("+\\infty", "La suite est croissante, mais majorée.")]), indices: [T`$\frac{\ln n}{n}\to0$ et $\frac1n\to0$.`], correction: T`Intégration par parties : avec $u(x)=\ln x$ et $v'(x)=\frac{1}{x^2}$, donc $u'(x)=\frac{1}{x}$ et $v(x)=-\frac{1}{x}$ (fonctions dérivables, à dérivées continues sur $[1\,;n]$), $\displaystyle\int_1^n\frac{\ln x}{x^2}\,dx=\left[-\frac{\ln x}{x}\right]_1^n+\int_1^n\frac{1}{x^2}\,dx=-\frac{\ln n}{n}+1-\frac{1}{n}=1-\frac{1+\ln n}{n}$${a === 1 ? "" : T`, et on multiplie par $${a}$`}. Limite : $\frac{1+\ln n}{n}\to0$ (croissances comparées), donc $\lim I_n=${a}$.` }
    ]
  };
});

/* 35. Suite u(n+1) = 2c − c²/u(n) et équation différentielle (population d'une espèce invasive) */
pbT("t-espece-invasive", "Une espèce invasive dans un étang", ["tspe"], "Suites, récurrence, algorithmique, équation différentielle", ["recurrence", "limites-suites", "equations-diff"], r => {
  const [c, d] = r.choix([[2, .45], [2, .35], [2, .7], [3, .7], [3, .45], [3, .35], [5, .7], [5, .45], [5, .35]]), s = Math.round((c + d) * 100) / 100;
  let u = 2 * c, n = 0; while (u >= s) { u = 2 * c - c * c / u; n++; }
  const cT = c === 1 ? "" : String(c);
  return {
    contexte: T`Un étang est envahi par une espèce de poissons. On modélise leur nombre, en milliers, l'année $n$ par $u_n$, avec $u_0=${2 * c}$ et $u_{n+1}=h(u_n)$ où $h(x)=${2 * c}-\dfrac{${c * c}}{x}$ pour $x>0$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $u_1$.`, cap: "recurrence", attendu: N(texDec(Q(3 * c, 2)), "fini", [er(String(2 * c), "Applique $h$ à $u_0$.")]), indices: [T`$u_1=${2 * c}-\frac{${c * c}}{${2 * c}}$`], correction: T`$u_1=${2 * c}-${texDec(Q(c, 2))}=${texDec(Q(3 * c, 2))}$` },
      { consigne: T`On démontre par récurrence que $${c}\leqslant u_{n+1}\leqslant u_n\leqslant${2 * c}$ pour tout $n$. L'hérédité repose sur le fait que :`, cap: "recurrence",
        attendu: qcm(r, T`$h$ est croissante sur $]0\,;+\infty[$ et $h(${c})=${c}$`, [[T`$h$ est décroissante sur $]0\,;+\infty[$`, T`$h'(x)=\frac{${c * c}}{x^2}>0$ : $h$ est croissante.`], [T`$h(x)>0$ pour tout $x>0$`, T`C'est faux près de $0$, et la positivité ne conserve pas l'ordre des termes.`]]),
        indices: [T`$h'(x)=\frac{${c * c}}{x^2}$`], correction: T`Initialisation : $u_1=${texDec(Q(3 * c, 2))}$ et $u_0=${2 * c}$, donc $${c}\leqslant u_1\leqslant u_0\leqslant${2 * c}$. Hérédité : $h$ est croissante, donc $${c}\leqslant u_{n+1}\leqslant u_n\leqslant${2 * c}$ entraîne $h(${c})\leqslant u_{n+2}\leqslant u_{n+1}\leqslant h(${2 * c})$, avec $h(${c})=${2 * c}-${c}=${c}$ et $h(${2 * c})=${texDec(Q(3 * c, 2))}\leqslant${2 * c}$.` },
      { consigne: T`Décroissante et minorée, la suite converge vers un réel $\ell>0$ qui vérifie $h(\ell)=\ell$. Quelle est la limite de $(u_n)$ ?`, cap: "limites-suites", attendu: LIM(String(c), [er("0", T`$\ell\geqslant${c}$ d'après l'encadrement.`), er(String(2 * c), T`$h(${2 * c})\neq${2 * c}$.`)]), indices: [T`$\ell=${2 * c}-\frac{${c * c}}{\ell}\iff\ell^2-${2 * c}\ell+${c * c}=0\iff(\ell-${c})^2=0$`], correction: T`$h(\ell)=\ell\iff\ell^2-${2 * c}\ell+${c * c}=0\iff(\ell-${c})^2=0$ : $\ell=${c}$. Le nombre de poissons se stabilise vers $${c}$ milliers : l'espèce n'est pas éliminée.` },
      { consigne: T`On admet que $u_n\neq${c}$ pour tout $n$ et on pose $v_n=\dfrac{1}{u_n-${c}}$. On montre que $v_{n+1}=v_n+\dfrac{1}{${c}}$. La suite $(v_n)$ est :`, cap: "recurrence", attendu: qcm(r, T`arithmétique de raison $\frac{1}{${c}}$`, [[T`géométrique de raison $\frac{1}{${c}}$`, T`On ajoute $\frac{1}{${c}}$, on ne multiplie pas.`], [T`arithmétique de raison $${c}$`, T`On ajoute $\frac{1}{${c}}$ à chaque étape.`]]), indices: [T`$v_{n+1}=v_n+\text{constante}$`], correction: T`$u_{n+1}-${c}=${c}-\frac{${c * c}}{u_n}=\frac{${c}(u_n-${c})}{u_n}$, donc $v_{n+1}=\frac{u_n}{${c}(u_n-${c})}=\frac{(u_n-${c})+${c}}{${c}(u_n-${c})}=\frac{1}{${c}}+v_n$. $(v_n)$ est arithmétique de raison $\frac{1}{${c}}$, de premier terme $v_0=\frac{1}{${c}}$ : $v_n=\frac{n+1}{${c}}$ et $u_n=${c}+\frac{${c}}{n+1}$.` },
      { consigne: "On considère la fonction Python suivante." + codePy(["def population(s):", `    u = ${2 * c}`, "    n = 0", "    while u >= s:", `        u = ${2 * c} - ${c * c} / u`, "        n = n + 1", "    return n"]) + T`Quelle valeur renvoie l'appel <code>population(${String(s)})</code> ?`, cap: "limites-suites",
        attendu: N(String(n), "fini", [er(String(n - 1), T`Pour $n=${n - 1}$, $u_n=${c}+\frac{${c}}{${n}}\geqslant${decFr(s)}$.`)]),
        indices: [T`$u_n=${c}+\frac{${c}}{n+1}<${decFr(s)}\iff\frac{${c}}{n+1}<${decFr(d)}$`], correction: T`$u_n<${decFr(s)}\iff n+1>\frac{${c}}{${decFr(d)}}\approx${arr(c / d, 2)}$ : la fonction renvoie $${n}$, première année où il y a moins de $${decFr(s)}$ milliers de poissons.` },
      { consigne: T`Second modèle : le nombre de poissons $p(t)$ (en milliers, $t$ en années) vérifie $p'+p=${c}$ et $p(0)=${2 * c}$. Les solutions de $y'+y=${c}$ sont :`, cap: "equations-diff", attendu: qcm(r, T`$y(t)=Ce^{-t}+${c}$, $C\in\mathbb{R}$`, [[T`$y(t)=Ce^{t}+${c}$, $C\in\mathbb{R}$`, T`$y'=-y+${c}$ : l'exponentielle est $e^{-t}$.`], [T`$y(t)=Ce^{-t}$, $C\in\mathbb{R}$`, "Il manque la solution constante."]]), indices: [T`$y'=ay+b$ : solutions $Ce^{at}-\frac{b}{a}$.`], correction: T`$y'=-y+${c}$ : $y(t)=Ce^{-t}+${c}$.` },
      { consigne: T`Exprime $p(t)$.`, cap: "equations-diff", attendu: FN(T`${cT}e^{-t}+${c}`, [er(T`${2 * c}e^{-t}+${c}`, T`$p(0)=C+${c}=${2 * c}$ : $C=${c}$.`)], { lettre: "t", prefixe: "p(t)=", points: [0, 1, 2, 3] }), indices: [T`$p(0)=C+${c}$`], correction: T`$C=${c}$ : $p(t)=${cT}e^{-t}+${c}$, qui tend aussi vers $${c}$ milliers.` }
    ]
  };
});

/* 36. f(x) = k ln(x² + 1) − mx : convexité, limites, variations, tangente */
pbT("t-ln-x2-plus-1", "Un logarithme et une droite", ["tspe"], "Logarithme, convexité, limites, variations", ["logarithme", "convexite", "limites-fonctions", "derivee-composee"], r => {
  const [k, m, rr] = r.choix([[5, 3, 3], [5, 4, 2], [17, 8, 4]]), d1 = k - m, mT = m === 1 ? "" : String(m);
  return {
    contexte: T`On considère la fonction $f$ définie sur $\mathbb{R}$ par $f(x)=${k}\ln\left(x^2+1\right)-${mT}x$. On admet que $f''(x)=\dfrac{${2 * k}\left(1-x^2\right)}{\left(x^2+1\right)^2}$.`,
    aide: "",
    questions: [
      { consigne: T`Sur quel intervalle $f$ est-elle convexe ?`, cap: "convexite", attendu: { type: "intervalle", valeur: I(-1, 1, false, false), erreurs: [{ valeur: I(-1, 1, true, true), etat: "juste", msg: "" }] }, indices: [T`$f''(x)$ a le signe de $1-x^2$.`], correction: T`$1-x^2\geqslant0\iff x\in[-1\,;1]$ : $f$ est convexe sur $[-1\,;1]$, concave ailleurs ; points d'inflexion en $-1$ et $1$.` },
      { consigne: T`Détermine la limite de $f$ en $-\infty$.`, cap: "limites-fonctions", attendu: LIM("+\\infty", [er("-\\infty", T`En $-\infty$, $-${mT}x\to+\infty$.`)]), indices: [T`$\ln(x^2+1)\to+\infty$ et $-${mT}x\to+\infty$.`], correction: T`Les deux termes tendent vers $+\infty$ : $f(x)\to+\infty$ quand $x\to-\infty$.` },
      { consigne: T`Pour $x>0$, $f(x)=x\left(${k}\dfrac{\ln(x^2+1)}{x}-${m}\right)$, et on admet que $\dfrac{\ln(x^2+1)}{x}\to0$ en $+\infty$. Détermine la limite de $f$ en $+\infty$.`, cap: "limites-fonctions", attendu: LIM("-\\infty", [er("+\\infty", T`La parenthèse tend vers $-${m}$.`)]), indices: [T`La parenthèse tend vers $-${m}$, et $x$ vers $+\infty$.`], correction: T`La parenthèse tend vers $-${m}$ et $x\to+\infty$ : $f(x)\to-\infty$.` },
      { consigne: T`Calcule $f'(x)$ sous la forme d'un seul quotient.`, cap: "derivee-composee",
        attendu: FN(T`\frac{-${mT}x^2+${2 * k}x-${m}}{x^2+1}`, [er(T`\frac{${2 * k}x}{x^2+1}`, T`N'oublie pas la dérivée de $-${mT}x$.`), er(T`\frac{${k}}{x^2+1}-${m}`, T`$(\ln u)'=\frac{u'}{u}$ avec $u'=2x$.`)], { prefixe: "f'(x)=", points: [-2, -1, 0, 1, 2] }),
        indices: [T`$\left(\ln(x^2+1)\right)'=\frac{2x}{x^2+1}$`], correction: T`$f'(x)=\frac{${2 * k}x}{x^2+1}-${m}=\frac{-${mT}x^2+${2 * k}x-${m}}{x^2+1}$` },
      { consigne: T`Résous $f'(x)=0$.`, cap: "derivee-composee", attendu: SOL(`${texQ(Q(1, rr))};${rr}`, [er(`${-rr};${texQ(Q(-1, rr))}`, "Vérifie les signes des racines.")]), indices: [T`$f'(x)=0\iff ${mT}x^2-${2 * k}x+${m}=0$ : discriminant.`], correction: T`$\Delta=${4 * k * k}-${4 * m * m}=${4 * k * k - 4 * m * m}$ ; racines $\frac{1}{${rr}}$ et $${rr}$.` },
      { consigne: T`La fonction $f$ est :`, cap: "derivee-composee", attendu: qcm(r, T`décroissante, puis croissante entre les solutions de $f'(x)=0$, puis décroissante`, [[T`croissante, puis décroissante entre les solutions de $f'(x)=0$, puis croissante`, T`Dans le numérateur, le coefficient de $x^2$ est négatif ($-${m}$) : le trinôme est positif entre ses racines.`], [T`croissante sur $\mathbb{R}$`, T`$f'(x)$ change de signe.`]]), indices: ["Signe du trinôme du numérateur (coefficient de x² négatif)."], correction: T`$x^2+1>0$ : $f'(x)$ a le signe de $-${mT}x^2+${2 * k}x-${m}$, positif entre les racines $\frac{1}{${rr}}$ et $${rr}$, négatif à l'extérieur. $f$ est décroissante sur $\left]-\infty\,;\frac{1}{${rr}}\right]$, croissante sur $\left[\frac{1}{${rr}}\,;${rr}\right]$, décroissante sur $[${rr}\,;+\infty[$.` },
      { consigne: T`Donne l'équation réduite de la tangente à la courbe de $f$ au point d'abscisse 1 (valeurs exactes).`, cap: "logarithme",
        attendu: FN(T`${d1 === 1 ? "" : d1}x+${k}\ln(2)-${k}`, [er(T`${d1 === 1 ? "" : d1}x+${k}\ln(2)-${m}`, T`$y=f'(1)(x-1)+f(1)$ : ${d1 === 1 ? "n'oublie pas le terme $-f'(1)=-1$" : T`développe $${d1}(x-1)$`}.`)], { prefixe: "y=" }), indices: [T`$f(1)=${k}\ln 2-${m}$ et $f'(1)=${d1}$.`], correction: T`$y=f'(1)(x-1)+f(1)=${d1 === 1 ? "" : d1}(x-1)+${k}\ln2-${m}=${d1 === 1 ? "" : d1}x+${k}\ln2-${k}$` }
    ]
  };
});

Object.entries({ "t-ln-sur-x2": "fonctions", "t-espece-invasive": "suites", "t-ln-x2-plus-1": "fonctions" })
  .forEach(([id, f]) => { const p = PROBLEMES.find(x => x.id === id); if (p) p.famille = f; });


/* 37. Pollution d'un étang : suite arithmético-géométrique (boucle for en Python), puis équation différentielle */
pbT("t-polluant", "Un polluant dans un étang", ["tspe"], "Suites, récurrence, algorithmique, équation différentielle, logarithme", ["recurrence", "limites-suites", "equations-diff", "logarithme"], r => {
  const [q, qT, b, k, kT, s] = r.choix([[.995, T`0{,}995`, 6, .005, T`0{,}005`, 50], [.99, T`0{,}99`, 5, .01, T`0{,}01`, 100], [.98, T`0{,}98`, 4, .02, T`0{,}02`, 50]]), L = Math.round(b / (1 - q));
  const V2 = q * b + b, tS = Math.log(L / (L - s)) / k, ratio = texQ(Q(L, L - s));
  return {
    contexte: T`Un polluant s'écoule dans un étang. <strong>Partie A.</strong> On note $V_n$ le volume de polluant (en litres) au bout de $n$ heures : $V_0=0$ et $V_{n+1}=${qT}\,V_n+${b}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $V_2$.`, cap: "recurrence", attendu: N(texDec(Q(Math.round(V2 * 1000), 1000)), "fini", [er(String(b), T`Ça, c'est $V_1$.`)]), indices: [T`$V_1=${b}$`], correction: T`$V_1=${b}$ et $V_2=${qT}\times${b}+${b}=${texDec(Q(Math.round(V2 * 1000), 1000))}$` },
      { consigne: "La fonction Python suivante doit renvoyer V<sub>n</sub>." + codePy(["def volume(n):", "    v = 0", "    for k in range(n):", "        ...", "    return v"]) + "Par quelle instruction faut-il remplacer les pointillés ?", cap: "recurrence",
        attendu: qcm(r, `v = ${q} * v + ${b}`, [[`v = ${q} * v`, `Il manque l'apport de ${b} litres à chaque heure.`], [`v = ${q} * k + ${b}`, "k compte les tours de boucle : c'est v qu'on transforme."]]), indices: ["À chaque tour, v devient le terme suivant."], correction: T`<code>v = ${q} * v + ${b}</code> : la boucle applique $n$ fois la relation de récurrence.` },
      { consigne: T`On démontre par récurrence que $(V_n)$ est croissante et majorée. On en déduit qu'elle converge. Quelle est sa limite ?`, cap: "limites-suites", attendu: LIM(String(L), [er("+\\infty", T`La suite est majorée par $${L}$.`), er(String(b), T`La limite $\ell$ vérifie $\ell=${qT}\,\ell+${b}$.`)]), indices: [T`$\ell=${qT}\,\ell+${b}\iff ${kT}\,\ell=${b}$`], correction: T`Par passage à la limite dans la relation $V_{n+1}=${qT}\,V_n+${b}$, $\ell=${qT}\,\ell+${b}$, donc $\ell=\frac{${b}}{${kT}}=${L}$ : le volume de polluant se stabilise vers $${L}$ litres.` },
      { consigne: T`<strong>Partie B.</strong> Le volume $v(t)$ au temps $t$ (en heures) vérifie $v'=-${kT}\,v+${b}$ et $v(0)=0$. Exprime $v(t)$.`, cap: "equations-diff",
        attendu: FN(T`${L}-${L}e^{-${kT}t}`, [er(T`${L}e^{-${kT}t}`, T`Solutions : $Ce^{-${kT}t}+${L}$ ; avec $v(0)=0$, $C=-${L}$.`), er(T`${L}+${L}e^{-${kT}t}`, T`$v(0)=C+${L}=0$ donne $C=-${L}$.`)], { lettre: "t", prefixe: "v(t)=", points: [0, 10, 50, 100] }),
        indices: [T`Solutions de $y'=ay+b$ : $Ce^{at}-\frac{b}{a}$.`], correction: T`$v(t)=Ce^{-${kT}t}+${L}$ et $v(0)=0$ donne $C=-${L}$ : $v(t)=${L}\left(1-e^{-${kT}t}\right)$.` },
      { consigne: T`Au bout de combien d'heures le volume de polluant dépasse-t-il $${s}$ litres ? Valeur exacte.`, cap: "logarithme",
        attendu: RE(T`\frac{\ln\left(${ratio}\right)}{${kT}}`, [er(T`\frac{\ln\left(${texQ(Q(L - s, L))}\right)}{${kT}}`, "Le temps doit être positif : vérifie le sens du quotient.")]),
        indices: [T`$${L}\left(1-e^{-${kT}t}\right)>${s}\iff e^{-${kT}t}<${texQ(Q(L - s, L))}$`], correction: T`$-${kT}t<\ln\left(${texQ(Q(L - s, L))}\right)\iff t>\frac{\ln\left(${ratio}\right)}{${kT}}\approx${arr(tS, 2)}$ h.` },
      { consigne: T`Au bout de combien d'heures, en nombre entier, le volume dépasse-t-il $${s}$ litres pour la première fois ?`, cap: "logarithme", attendu: N(String(Math.ceil(tS)), "fini", [er(String(Math.floor(tS)), T`$v(${Math.floor(tS)})\approx${arr(L * (1 - Math.exp(-k * Math.floor(tS))), 1)}<${s}$ : il faut arrondir par excès.`)]), indices: ["Calcule une valeur approchée du temps précédent, puis arrondis dans le bon sens."], correction: T`$t>${arr(Math.floor(tS * 100) / 100, 2)}$ environ : à $${Math.floor(tS)}$ h, $v(${Math.floor(tS)})\approx${arr(L * (1 - Math.exp(-k * Math.floor(tS))), 1)}<${s}$, et à $${Math.ceil(tS)}$ h, $v(${Math.ceil(tS)})\approx${arr(L * (1 - Math.exp(-k * Math.ceil(tS))), 1)}>${s}$. C'est donc au bout de $${Math.ceil(tS)}$ h.` }
    ]
  };
});

/* 38. Point fixe de ln(cx² + 1) : suite récurrente, théorème des valeurs intermédiaires, encadrement en Python */
pbT("t-point-fixe", "Un point fixe et deux suites", ["tspe"], "Suites récurrentes, logarithme, TVI, algorithmique", ["recurrence", "limites-suites", "continuite-tvi", "logarithme"], r => {
  const [c, M] = r.choix([[2, 3], [3, 4], [4, 5]]), f = x => Math.log(c * x ** 2 + 1);
  const arrN = v => Math.round(v * 100) / 100; let lo = 2, hi = M; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) - m > 0) lo = m; else hi = m; }
  let a = 2, b = M, n = 0; while (b - a > 10 ** -2) { a = f(a); b = f(b); n++; }
  return {
    contexte: T`Soit $f(x)=\ln\left(${c}x^2+1\right)$ pour $x\geqslant0$ ; $f$ est croissante. On considère les suites définies par $a_0=2$, $b_0=${M}$ et $a_{n+1}=f(a_n)$, $b_{n+1}=f(b_n)$. On pose $g(x)=f(x)-x$.`,
    aide: "",
    questions: [
      { consigne: T`Donne la valeur exacte de $a_1$.`, cap: "logarithme", attendu: RE(T`\ln(${4 * c + 1})`, [er(T`\ln(${2 * c + 1})`, T`$a_0^2=4$.`)]), indices: [T`$a_1=\ln\left(${c}\times2^2+1\right)$`], correction: T`$a_1=\ln(${4 * c + 1})\approx${arr(f(2), 3)}$` },
      { consigne: T`On démontre par récurrence que $2\leqslant a_n\leqslant a_{n+1}\leqslant${M}$. L'hérédité utilise :`, cap: "recurrence",
        attendu: qcm(r, T`la croissance de $f$, avec $f(2)\geqslant2$ et $f(${M})\leqslant${M}$`, [[T`la positivité de $f$`, "La positivité ne conserve pas l'ordre."], [T`la convexité de $f$`, "On applique f, croissante, à l'encadrement : la convexité ne sert pas."]]),
        indices: [T`$f(2)=\ln(${4 * c + 1})\approx${arr(f(2), 2)}$ et $f(${M})=\ln(${c * M * M + 1})\approx${arr(f(M), 2)}$.`], correction: T`Initialisation : $a_1=f(2)\approx${arr(f(2), 2)}$, donc $2\leqslant a_0\leqslant a_1\leqslant${M}$. Hérédité : $f$ est croissante, donc $f(2)\leqslant f(a_n)\leqslant f(a_{n+1})\leqslant f(${M})$, avec $f(2)\geqslant2$ et $f(${M})\leqslant${M}$.` },
      { consigne: T`Calcule $g'(x)$.`, cap: "logarithme",
        attendu: FN(T`\frac{-${c}x^2+${2 * c}x-1}{${c}x^2+1}`, [er(T`\frac{${2 * c}x}{${c}x^2+1}`, T`N'oublie pas la dérivée de $-x$.`)], { prefixe: "g'(x)=", points: [0, 1, 2, 3] }),
        indices: [T`$f'(x)=\frac{${2 * c}x}{${c}x^2+1}$`], correction: T`$g'(x)=\frac{${2 * c}x}{${c}x^2+1}-1=\frac{-${c}x^2+${2 * c}x-1}{${c}x^2+1}$, négatif sur $[2\,;${M}]$ car $-${c}x(x-2)-1<0$.` },
      { consigne: T`$g$ est continue et strictement décroissante sur $[2\,;${M}]$, avec $g(2)>0$ et $g(${M})<0$. L'équation $g(x)=0$ y admet une unique solution $\alpha$. Donne $\alpha$ arrondi au centième.`, cap: "continuite-tvi",
        attendu: N(arr(lo, 2), "fini", [er(arr(lo - .01, 2), "Arrondi au centième : vérifie avec un tableau de valeurs de g.")].filter(e => e.valeur !== arr(lo, 2))),
        indices: ["Tableau de valeurs de g avec un pas de 0,01."], correction: T`$g(${arr(arrN(lo) - .005, 3)})\approx${arr(f(arrN(lo) - .005) - arrN(lo) + .005, 4)}>0$ et $g(${arr(arrN(lo) + .005, 3)})\approx${arr(f(arrN(lo) + .005) - arrN(lo) - .005, 4)}<0$, donc $\alpha\approx${arr(lo, 2)}$ au centième. La suite $(a_n)$, croissante et majorée, converge vers $\ell\in[2\,;${M}]$ ; $f$ est continue, donc $f(\ell)=\ell$ et $\ell=\alpha$.` },
      { consigne: "On considère la fonction Python suivante." + codePy(["from math import log", "", "def algo(p):", "    a = 2", `    b = ${M}`, "    n = 0", "    while b - a > 10**(-p):", `        a = log(${c}*a**2 + 1)`, `        b = log(${c}*b**2 + 1)`, "        n = n + 1", "    return n, a"]) + T`L'appel <code>algo(2)</code> renvoie un couple $(n\,;a)$. Que vaut $n$ ?`, cap: "limites-suites",
        attendu: N(String(n), "fini", [er(String(n - 1), "À ce rang, l'écart b − a dépasse encore 0,01.")]), indices: [T`Calcule $a_n$ et $b_n$ en parallèle à la calculatrice, jusqu'à $b_n-a_n\leqslant0{,}01$.`], correction: T`On trouve $n=${n}$ : $a_{${n}}\approx${arr(a, 3)}$ et $b_{${n}}\approx${arr(b, 3)}$.` },
      { consigne: T`Que vaut $a$ (arrondi au centième) ? Que représente-t-il ?`, cap: "limites-suites",
        attendu: N(arr(a, 2), "fini", [er(arr(b, 2), T`Ça, c'est $b_{${n}}$.`)].filter(e => e.valeur !== arr(a, 2))), indices: [T`$a_n\leqslant\alpha\leqslant b_n$`], correction: T`$a\approx${arr(a, 2)}$ : c'est une valeur approchée par défaut de $\alpha$ à $0{,}01$ près. En effet, $f$ est croissante et $f(\alpha)=\alpha$ : par récurrence, $a_n\leqslant\alpha\leqslant b_n$ pour tout $n$. Donc $a_{${n}}\leqslant\alpha\leqslant b_{${n}}$ et $b_{${n}}-a_{${n}}\leqslant0{,}01$.` }
    ]
  };
});

/* 39. f(x) = x ln(ax − 1) : limite, zéro, dérivées, point d'inflexion, tangente */
pbT("t-x-ln-ax", "Un point d'inflexion sur l'axe", ["tspe"], "Logarithme, dérivées, convexité, tangente", ["logarithme", "convexite", "limites-fonctions", "derivee-composee"], r => {
  const a = r.choix([2, 3, 4]), x1 = Q(1, a), x2 = Q(2, a);
  return {
    contexte: T`On considère la fonction $f$ définie sur $\left]${texQ(x1)}\,;+\infty\right[$ par $f(x)=x\ln(${a}x-1)$. On admet que $f''(x)=\dfrac{${a}(${a}x-2)}{(${a}x-1)^2}$.`,
    aide: "",
    questions: [
      { consigne: T`Détermine la limite de $f$ en $${texQ(x1)}$.`, cap: "limites-fonctions", attendu: LIM("-\\infty", [er("0", T`$x\to${texQ(x1)}>0$ et $\ln(${a}x-1)\to-\infty$.`)]), indices: [T`Quand $x\to${texQ(x1)}$, $${a}x-1\to0^+$.`], correction: T`$x\to${texQ(x1)}$ et $\ln(${a}x-1)\to-\infty$ : $f(x)\to-\infty$, la droite d'équation $x=${texQ(x1)}$ est asymptote.` },
      { consigne: T`Résous $f(x)=0$ sur $\left]${texQ(x1)}\,;+\infty\right[$.`, cap: "logarithme", attendu: SOL(texQ(x2), [er(`0;${texQ(x2)}`, T`$0$ n'est pas dans l'ensemble de définition.`)]), indices: [T`Produit nul ; $\ln X=0\iff X=1$.`], correction: T`$x\neq0$ sur l'intervalle et $\ln(${a}x-1)=0\iff ${a}x-1=1\iff x=${texQ(x2)}$.` },
      { consigne: T`Calcule $f'(x)$.`, cap: "derivee-composee",
        attendu: FN(T`\ln(${a}x-1)+\frac{${a}x}{${a}x-1}`, [er(T`\ln(${a}x-1)+\frac{x}{${a}x-1}`, T`$\left(\ln(${a}x-1)\right)'=\frac{${a}}{${a}x-1}$.`), er(T`\frac{${a}x}{${a}x-1}`, "Dérivée d'un produit : u′v + uv′.")], { prefixe: "f'(x)=", points: [1, 2, 3, 5] }),
        indices: [T`$u=x$, $v=\ln(${a}x-1)$, $v'=\frac{${a}}{${a}x-1}$.`], correction: T`$f'(x)=\ln(${a}x-1)+x\times\frac{${a}}{${a}x-1}$` },
      { consigne: T`Sur quel intervalle $f$ est-elle convexe ?`, cap: "convexite", attendu: { type: "intervalle", valeur: I(x2, Infinity, false, true), erreurs: [{ valeur: I(x2, Infinity, true, true), etat: "juste", msg: "" }, ...[false, true].map(o => ({ valeur: I(x1, x2, true, o), msg: T`Sur cet intervalle, $f''\leqslant0$ : $f$ y est concave.` }))] }, indices: [T`$f''(x)$ a le signe de $${a}x-2$.`], correction: T`$f''(x)\geqslant0\iff x\geqslant${texQ(x2)}$ : $f$ est concave puis convexe ; point d'inflexion d'abscisse $${texQ(x2)}$.` },
      { consigne: T`Donne l'équation réduite de la tangente au point d'inflexion.`, cap: "derivee-composee", attendu: FN(T`2x-${texQ(Q(4, a))}`, [er("2x", T`$y=f'\left(${texQ(x2)}\right)\left(x-${texQ(x2)}\right)+f\left(${texQ(x2)}\right)$ : développe.`)], { prefixe: "y=" }), indices: [T`$f\left(${texQ(x2)}\right)=0$ et $f'\left(${texQ(x2)}\right)=\ln1+\frac{2}{2-1}=2$.`], correction: T`$y=2\left(x-${texQ(x2)}\right)=2x-${texQ(Q(4, a))}$` },
      { consigne: T`On admet que, pour tout réel $a>0$, la courbe de la fonction $x\mapsto x\ln(ax-1)$ a un unique point d'inflexion. Ces points d'inflexion sont tous :`, cap: "convexite", attendu: qcm(r, "sur l'axe des abscisses", [["sur la droite d'équation y = x", T`$f\left(\frac2a\right)=\frac2a\ln(1)=0$.`], ["sur l'axe des ordonnées", T`Leur abscisse $\frac{2}{a}$ n'est pas nulle.`]]), indices: [T`Comme dans l'exercice, l'abscisse du point d'inflexion annule $ax-2$ : c'est $\frac{2}{a}$. Calcule son ordonnée : $\frac{2}{a}\ln\left(a\times\frac2a-1\right)$.`], correction: T`Le point d'inflexion a pour abscisse $\frac{2}{a}$ (solution de $ax-2=0$) et pour ordonnée $\frac2a\ln(2-1)=\frac2a\ln(1)=0$ : tous les points d'inflexion sont sur l'axe des abscisses.` }
    ]
  };
});

/* 40. Deux boules de même couleur : dénombrement, probabilité, inéquation du second degré */
pbT("t-urne-couleurs", "Deux boules de la même couleur", ["tspe"], "Dénombrement, probabilités, second degré", ["denombrement"], r => {
  const [b, r1, r2] = r.choix([[3, 1, 6], [6, 3, 10], [10, 6, 15]]), n1 = r.choix([2, 4]).valueOf(), pn = n => Q(b * (b - 1) + n * (n - 1), (n + b) * (n + b - 1));
  return {
    contexte: T`Une urne contient $${b}$ boules noires et $n$ boules rouges ($n\geqslant2$). On tire simultanément deux boules. On gagne si elles sont de la même couleur ; on note $p_n$ la probabilité de gagner.`,
    aide: "",
    questions: [
      { consigne: "Combien y a-t-il de tirages possibles ?", cap: "denombrement", attendu: qcm(r, T`$\binom{n+${b}}{2}=\frac{(n+${b})(n+${b - 1})}{2}$`, [[T`$(n+${b})^2$`, "Tirage simultané : ni ordre, ni répétition."], [T`$(n+${b})(n+${b - 1})$`, "Ça compte les tirages ordonnés : on divise par 2."]]), indices: [T`Combinaisons de 2 éléments parmi $n+${b}$.`], correction: T`$\binom{n+${b}}{2}=\frac{(n+${b})(n+${b - 1})}{2}$ tirages.` },
      { consigne: T`Calcule $p_{${n1}}$ (fraction irréductible).`, cap: "denombrement", attendu: N(texQ(pn(n1)), "irreductible", [er(texQ(Q(binom(b, 2), binom(n1 + b, 2))), "Il faut aussi compter les tirages de deux boules rouges.")].filter(e => e.valeur !== texQ(pn(n1)))), indices: [T`$p_n=\frac{\binom{${b}}{2}+\binom{n}{2}}{\binom{n+${b}}{2}}$`], correction: T`$p_{${n1}}=\frac{${binom(b, 2)}+${binom(n1, 2)}}{${binom(n1 + b, 2)}}=${texQ(pn(n1))}$` },
      { consigne: T`On montre que $p_n<\frac12\iff n^2-${2 * b + 1}n+${b * (b - 1)}<0$. Résous $n^2-${2 * b + 1}n+${b * (b - 1)}=0$.`, cap: "denombrement", attendu: SOL(`${r1};${r2}`), indices: [T`$\Delta=${(2 * b + 1) ** 2}-${4 * b * (b - 1)}=${8 * b + 1}$`], correction: T`Inéquation : $p_n=\frac{${b * (b - 1)}+n(n-1)}{(n+${b})(n+${b - 1})}<\frac12\iff2n^2-2n+${2 * b * (b - 1)}<n^2+${2 * b - 1}n+${b * (b - 1)}$ (les dénominateurs sont positifs), soit $n^2-${2 * b + 1}n+${b * (b - 1)}<0$. Équation : $\Delta=${8 * b + 1}=${Math.round(Math.sqrt(8 * b + 1))}^2$ : racines $${r1}$ et $${r2}$.` },
      { consigne: T`Quel est le plus petit entier $n$ tel que $p_n<\frac12$ ?`, cap: "denombrement", attendu: N(String(r1 + 1), "fini", [er(String(r1), T`En $n=${r1}$, le trinôme est nul : $p_{${r1}}=\frac12$.`)]), indices: ["Le trinôme est négatif strictement entre ses racines."], correction: T`Trinôme strictement négatif pour $${r1}<n<${r2}$ : le plus petit entier est $${r1 + 1}$.` },
      { consigne: T`Quel est le plus grand entier $n$ tel que $p_n<\frac12$ ?`, cap: "denombrement", attendu: N(String(r2 - 1), "fini", [er(String(r2), T`En $n=${r2}$, $p_n=\frac12$ exactement.`)]), indices: ["Strictement entre les racines."], correction: T`$p_n<\frac12\iff${r1}<n<${r2}$ : le plus grand entier est $${r2 - 1}$.` }
    ]
  };
});

Object.entries({ "t-polluant": "suites", "t-point-fixe": "suites", "t-x-ln-ax": "fonctions", "t-urne-couleurs": "probas" })
  .forEach(([id, f]) => { const p = PROBLEMES.find(x => x.id === id); if (p) p.famille = f; });


/* 41. u(n+1) = kx/√(1 + x²) : point fixe √(k² − 1), suite auxiliaire géométrique, somme en Python */
pbT("t-racine-quotient", "Une suite et une racine carrée", ["tspe"], "Suites récurrentes, récurrence, suite auxiliaire, algorithmique", ["recurrence", "limites-suites", "suites-geo"], r => {
  const k = r.choix([2, 3]), lT = k === 2 ? T`\sqrt{3}` : T`2\sqrt{2}`, L2 = k * k - 1;
  return {
    contexte: T`Soit $f(x)=\dfrac{${k}x}{\sqrt{1+x^2}}$ pour $x\geqslant0$, et la suite définie par $u_0=1$ et $u_{n+1}=f(u_n)$. On admet que $f'(x)=\dfrac{${k}}{\left(1+x^2\right)\sqrt{1+x^2}}$.`,
    aide: "",
    questions: [
      { consigne: T`Résous $f(x)=x$ sur $[0\,;+\infty[$.`, cap: "limites-suites", attendu: SOL(`0;${lT}`, [er(lT, "x = 0 est aussi solution.")]), indices: [T`Pour $x>0$ : $\sqrt{1+x^2}=${k}\iff x^2=${L2}$.`], correction: T`$x=0$, ou $\sqrt{1+x^2}=${k}$, soit $x^2=${L2}$ et $x=${lT}$.` },
      { consigne: T`On note $\ell$ la solution strictement positive de l'équation précédente. On démontre par récurrence que $1\leqslant u_n\leqslant u_{n+1}<\ell$. L'hérédité utilise :`, cap: "recurrence", attendu: qcm(r, T`la stricte croissance de $f$, avec $f(1)\geqslant1$ et $f(\ell)=\ell$`, [[T`la positivité de $f'$ seulement`, T`Il faut aussi les valeurs aux bornes : $f(1)$ et $f(\ell)$.`], [T`la décroissance de $f$`, T`$f'(x)>0$ : $f$ est croissante.`]]), indices: [T`$f'(x)>0$ : on applique $f$ à l'encadrement.`], correction: T`Initialisation : $u_1=f(1)=${k === 2 ? T`\sqrt{2}` : T`\frac{3}{\sqrt{2}}`}\approx${arr(k / Math.SQRT2, 2)}$ et $\ell=${lT}\approx${arr(Math.sqrt(L2), 2)}$, donc $1\leqslant u_0\leqslant u_1<\ell$. Hérédité : $f$ est strictement croissante, donc $f(1)\leqslant f(u_n)\leqslant f(u_{n+1})<f(\ell)$, soit $1\leqslant u_{n+1}\leqslant u_{n+2}<\ell$, car $f(1)\geqslant1$ et $f(\ell)=\ell$.` },
      { consigne: T`Quelle est la limite de $(u_n)$ ?`, cap: "limites-suites", attendu: LIM(lT, [er("0", "La suite est croissante à partir de 1.")]), indices: ["Croissante et majorée : elle converge vers un point fixe de f."], correction: T`$(u_n)$ est croissante et majorée, donc elle converge. $f$ est continue : la limite est une solution de $f(x)=x$. Elle est supérieure ou égale à $1$, donc ce n'est pas $0$ : $\lim u_n=${lT}$.` },
      { consigne: T`On pose $v_n=\dfrac{u_n^2}{${L2}-u_n^2}$. On montre que $(v_n)$ est géométrique : quelle est sa raison ?`, cap: "suites-geo", attendu: N(String(k * k), "fini", [er(String(k), T`$u_{n+1}^2=\frac{${k * k}u_n^2}{1+u_n^2}$ : le carré fait apparaître $${k * k}$.`)]), indices: [T`$u_{n+1}^2=\frac{${k * k}u_n^2}{1+u_n^2}$, puis calcule $v_{n+1}$.`], correction: T`$v_{n+1}=\frac{${k * k}u_n^2}{${L2}(1+u_n^2)-${k * k}u_n^2}=\frac{${k * k}u_n^2}{${L2}-u_n^2}=${k * k}v_n$ : raison $${k * k}$.` },
      { consigne: T`Que vaut $v_0$ ?`, cap: "suites-geo", attendu: N(texQ(Q(1, L2 - 1))), indices: [T`$u_0=1$`], correction: T`$v_0=\frac{1}{${L2}-1}=${texQ(Q(1, L2 - 1))}$, donc $v_n=${texQ(Q(1, L2 - 1))}\times${k * k}^n$.` },
      { consigne: T`On note $S_n=u_0^2+u_1^2+\cdots+u_{n-1}^2$. La fonction Python suivante doit renvoyer la liste $[S_1, S_2, \ldots, S_p]$.` + codePy(["from math import sqrt", "", "def termes(p):", "    u = 1", "    S = 0", "    L = []", "    for k in range(p):", "        ...", "        L.append(S)", `        u = ${k}*u / sqrt(1 + u**2)`, "    return L"]) + "Par quelle instruction faut-il remplacer les pointillés ?", cap: "recurrence",
        attendu: qcm(r, "S = S + u**2", [["S = u**2", "On ajoute le terme à la somme précédente."], ["S = S + u", "La somme porte sur les carrés des termes."]]), indices: ["S accumule les carrés des termes."], correction: T`<code>S = S + u**2</code> : on ajoute $u_k^2$ avant de calculer le terme suivant.` },
      { consigne: T`On démontre que $n\leqslant S_n\leqslant${L2}n$. Quelle est la limite de $\dfrac{S_n}{n^2}$ ?`, cap: "limites-suites", attendu: LIM("0", [er(String(L2), T`$\frac{S_n}{n^2}\leqslant\frac{${L2}}{n}$.`)]), indices: [T`$\frac{1}{n}\leqslant\frac{S_n}{n^2}\leqslant\frac{${L2}}{n}$`], correction: T`$\frac{1}{n}\leqslant\frac{S_n}{n^2}\leqslant\frac{${L2}}{n}$ et les deux encadrants tendent vers $0$ : d'après le théorème des gendarmes, $\frac{S_n}{n^2}\to0$ (et $S_n\to+\infty$ car $S_n\geqslant n$).` }
    ]
  };
});

/* 42. f(x) = x(ln x)² : limites, dérivée, maximum sur ]0 ; 1], équation f(x) = c */
pbT("t-x-ln-carre", "Le logarithme au carré", ["tspe"], "Logarithme, limites, dérivée, TVI", ["logarithme", "limites-fonctions", "derivee-composee", "continuite-tvi"], r => {
  const c = r.choix([2, 3, 5]), f = x => x * Math.log(x) ** 2; let lo = 1, hi = 20; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(m) < c) lo = m; else hi = m; }
  return {
    contexte: T`On considère la fonction $f$ définie sur $]0\,;+\infty[$ par $f(x)=x(\ln x)^2$, et $g(x)=x\ln x$.`,
    aide: "",
    questions: [
      { consigne: T`Détermine la limite de $f$ en $+\infty$.`, cap: "limites-fonctions", attendu: LIM("+\\infty", [er("0", "Pas de forme indéterminée : produit de deux facteurs qui tendent vers +∞.")]), indices: ["Limite d'un produit."], correction: T`$x\to+\infty$ et $(\ln x)^2\to+\infty$ : $f(x)\to+\infty$.` },
      { consigne: T`On montre que $f(x)=4\left(g(\sqrt{x})\right)^2$. Sachant que $\lim\limits_{t\to0}t\ln t=0$, détermine la limite de $f$ en $0$.`, cap: "limites-fonctions", attendu: LIM("0", [er("+\\infty", T`$g(\sqrt x)\to0$ quand $x\to0$.`)]), indices: [T`$\sqrt x\to0$ quand $x\to0$.`], correction: T`$g(\sqrt x)\to0$, donc $f(x)=4\left(g(\sqrt x)\right)^2\to0$.` },
      { consigne: T`Calcule $f'(x)$ sous forme factorisée.`, cap: "derivee-composee",
        attendu: FN(T`\ln(x)(2+\ln(x))`, [er(T`(\ln(x))^2`, "Dérivée d'un produit : u′v + uv′."), er(T`2\ln(x)`, T`$u'v=1\times(\ln x)^2$ : il manque ce terme.`)], { prefixe: "f'(x)=", points: [.5, 1, 2, 3, 5] }),
        indices: [T`$\left((\ln x)^2\right)'=2\times\frac{1}{x}\times\ln x=\frac{2\ln x}{x}$`], correction: T`$f'(x)=(\ln x)^2+x\times\frac{2\ln x}{x}=\ln x\,(2+\ln x)$` },
      { consigne: T`En quelle valeur $f$ admet-elle son maximum sur $]0\,;1]$ ? Valeur exacte.`, cap: "logarithme", attendu: RE(T`e^{-2}`, [er("1", T`En $1$, $f$ vaut $0$ : c'est un minimum.`), er(T`e^{2}`, T`$2+\ln x=0\iff\ln x=-2$.`)]), indices: [T`$f'$ s'annule en $1$ et en $e^{-2}$.`], correction: T`Sur $]0\,;e^{-2}[$, $\ln x<0$ et $2+\ln x<0$, donc $f'(x)>0$ ; sur $]e^{-2}\,;1[$, $\ln x<0$ et $2+\ln x>0$, donc $f'(x)<0$ : maximum en $e^{-2}$.` },
      { consigne: T`Donne la valeur exacte de ce maximum.`, cap: "logarithme", attendu: RE(T`4e^{-2}`, [er(T`-2e^{-2}`, T`$(\ln e^{-2})^2=(-2)^2=4$.`)]), indices: [T`$\ln\left(e^{-2}\right)=-2$`], correction: T`$f\left(e^{-2}\right)=e^{-2}\times(-2)^2=4e^{-2}$` },
      { consigne: T`L'équation $f(x)=${c}$ a une unique solution $\alpha$ sur $[1\,;+\infty[$. Donne $\alpha$ arrondi au dixième.`, cap: "continuite-tvi", attendu: N(arr(lo, 1), "fini", [er(arr(lo + .1, 1), T`Compare $f(x)$ à $${c}$ au milieu de ton encadrement, en $${arr(Math.round(lo * 10) / 10 + .05, 2)}$.`)].filter(e => e.valeur !== arr(lo, 1))), indices: [T`$f$ est continue et strictement croissante sur $[1\,;+\infty[$, de $0$ à $+\infty$ : tableau de valeurs.`], correction: T`$f$ est continue et strictement croissante sur $[1\,;+\infty[$, avec $f(1)=0$ et $f(x)\to+\infty$ quand $x\to+\infty$ : d'après le théorème des valeurs intermédiaires, la solution est unique. $f(${arr(Math.round(lo * 10) / 10 - .05, 2)})\approx${arr(f(Math.round(lo * 10) / 10 - .05), 2)}<${c}$ et $f(${arr(Math.round(lo * 10) / 10 + .05, 2)})\approx${arr(f(Math.round(lo * 10) / 10 + .05), 2)}>${c}$ : $\alpha\approx${arr(lo, 2)}$, soit $${arr(lo, 1)}$ au dixième.` }
    ]
  };
});

/* 43. f(x) = a + b ln(x + 1)/(x + 1) : paramètres, asymptote, maximum, intégrale */
pbT("t-ln-x-plus-1", "Retrouver une fonction logarithme", ["tspe"], "Logarithme, dérivée, limites, intégrale", ["logarithme", "limites-fonctions", "derivee-composee", "integrales", "primitives"], r => {
  const a = r.choix([1, 2, 3]), b = r.choix([2, 3, 4]), carT = t => b === 3 ? T`\frac{3${t}}{2}` : (b === 2 ? "" : "2") + t;
  return {
    contexte: T`Une fonction $f$ est définie sur $]-1\,;+\infty[$ par $f(x)=a+b\,\dfrac{\ln(x+1)}{x+1}$. Sa courbe passe par $A(0\,;${a})$, et la tangente en $A$ a pour coefficient directeur $${b}$.`,
    aide: "",
    questions: [
      { consigne: T`Que vaut $a$ ?`, cap: "logarithme", attendu: N(String(a), "fini", [], { prefixe: "a=" }), indices: [T`$\ln(1)=0$`], correction: T`$f(0)=a+b\times0=a$, donc $a=${a}$.` },
      { consigne: T`On montre que $f'(x)=b\,\dfrac{1-\ln(x+1)}{(x+1)^2}$. Que vaut $b$ ?`, cap: "derivee-composee", attendu: N(String(b), "fini", [], { prefixe: "b=" }), indices: [T`$f'(0)=b$`], correction: T`$f'(0)=b\times\frac{1-\ln 1}{(0+1)^2}=b$, donc $b=${b}$ : $f(x)=${a}+${b}\,\frac{\ln(x+1)}{x+1}$.` },
      { consigne: T`Quelle est la limite de $f$ en $+\infty$ ?`, cap: "limites-fonctions", attendu: LIM(String(a), [er("+\\infty", T`Croissances comparées : $\frac{\ln X}{X}\to0$.`)]), indices: [T`Pose $X=x+1$.`], correction: T`$\frac{\ln X}{X}\to0$ : $f(x)\to${a}$, la droite d'équation $y=${a}$ est asymptote.` },
      { consigne: T`En quelle valeur $f$ admet-elle son maximum ? Valeur exacte.`, cap: "derivee-composee", attendu: RE("e-1", [er("e", T`$\ln(x+1)=1\iff x+1=e$.`), er("0", "En 0, f′(0) = b ≠ 0.")]), indices: [T`$f'(x)$ a le signe de $1-\ln(x+1)$.`], correction: T`$1-\ln(x+1)>0\iff x<e-1$ : $f$ croît puis décroît, maximum en $e-1$.` },
      { consigne: T`Donne la valeur exacte de ce maximum.`, cap: "logarithme", attendu: RE(T`${a}+\frac{${b}}{e}`, [er(T`${a}+${b}e`, T`$f(e-1)=${a}+${b}\times\frac{\ln e}{e}$.`)]), indices: [T`$\ln(e)=1$`], correction: T`$f(e-1)=${a}+${b}\,\frac{1}{e}=${a}+\frac{${b}}{e}$` },
      { consigne: T`Calcule $\displaystyle\int_0^2\frac{\ln(x+1)}{x+1}\,dx$.`, cap: "primitives", attendu: RE(T`\frac{(\ln(3))^2}{2}`, [er(T`(\ln(3))^2`, T`Une primitive de $u'u$ est $\frac{u^2}{2}$.`)]), indices: [T`Forme $u'u$ avec $u(x)=\ln(x+1)$ : primitive $\frac{u^2}{2}$.`], correction: T`$\left[\frac{(\ln(x+1))^2}{2}\right]_0^2=\frac{(\ln 3)^2}{2}$` },
      { consigne: T`$f$ est positive sur $[0\,;2]$. Quelle est l'aire, en unités d'aire, du domaine compris entre la courbe de $f$, l'axe des abscisses et les droites d'équations $x=0$ et $x=2$ ? Valeur exacte.`, cap: "integrales", attendu: RE(T`${2 * a}+${carT(T`(\ln(3))^2`)}`, [er(T`${a}+${carT(T`(\ln(3))^2`)}`, T`$\int_0^2 ${a}\,dx=${2 * a}$.`)]), indices: [T`Linéarité : $\int_0^2 f=\int_0^2 ${a}\,dx+${b}\int_0^2\frac{\ln(x+1)}{x+1}dx$.`], correction: T`$\mathcal A=${2 * a}+${b}\times\frac{(\ln 3)^2}{2}${b === 3 ? "" : T`=${2 * a}+${carT(T`(\ln 3)^2`)}`}$ unités d'aire.` }
    ]
  };
});

/* 44. Une suite homographique : termes, conjecture, récurrence, seuil en Python */
pbT("t-conjecture", "Conjecturer puis démontrer", ["tspe"], "Suites, conjecture, récurrence, algorithmique", ["recurrence", "limites-suites"], r => {
  const h = r.choix([0.01, 0.001]); let u = 0, n = 0; while (1 - u >= h) { u = (u - 2) / (2 * u - 3); n++; }
  return {
    contexte: T`On considère la suite définie par $u_0=0$ et $u_{n+1}=\dfrac{u_n-2}{2u_n-3}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $u_1$ (fraction).`, cap: "recurrence", attendu: N(texQ(Q(2, 3))), indices: [T`$u_1=\frac{0-2}{0-3}$`], correction: T`$u_1=\frac{-2}{-3}=\frac23$` },
      { consigne: T`Calcule $u_2$ puis $u_3$ : donne $u_3$ (fraction irréductible).`, cap: "recurrence", attendu: N(texQ(Q(6, 7)), "irreductible", [er(texQ(Q(4, 5)), T`Ça, c'est $u_2$.`)]), indices: [T`$u_2=\frac{\frac23-2}{\frac43-3}=\frac45$`], correction: T`$u_2=\frac45$ et $u_3=\frac{\frac45-2}{\frac85-3}=\frac67$` },
      { consigne: T`Conjecture une expression de $u_n$ en fonction de $n$.`, cap: "recurrence", attendu: FN(T`\frac{2n}{2n+1}`, [er(T`\frac{n}{n+1}`, T`$u_1=\frac23$, $u_2=\frac45$ : numérateurs pairs.`)], { lettre: "n", prefixe: "u_n=", points: [0, 1, 2, 3, 5] }), indices: [T`$u_0=0$, $\frac23$, $\frac45$, $\frac67$…`], correction: T`$u_n=\frac{2n}{2n+1}$` },
      { consigne: T`Pour l'hérédité, on suppose que l'expression conjecturée est vraie au rang $n$. Exprime alors $u_{n+1}$ en fonction de $n$.`, cap: "recurrence", attendu: FN(T`\frac{2n+2}{2n+3}`, [er(T`\frac{2n+1}{2n+2}`, "Simplifie : numérateur −2n − 2, dénominateur −2n − 3.")], { lettre: "n", prefixe: "u_{n+1}=", points: [0, 1, 2, 3, 5] }), indices: [T`$u_n-2=\frac{-2n-2}{2n+1}$ et $2u_n-3=\frac{-2n-3}{2n+1}$`], correction: T`Si $u_n=\frac{2n}{2n+1}$, alors $u_n-2=\frac{-2n-2}{2n+1}$ et $2u_n-3=\frac{-2n-3}{2n+1}$, donc $u_{n+1}=\frac{-2n-2}{-2n-3}=\frac{2n+2}{2n+3}=\frac{2(n+1)}{2(n+1)+1}$ : la propriété est héréditaire. Elle est vraie au rang $0$, car $u_0=0=\frac{2\times0}{2\times0+1}$. Donc $u_n=\frac{2n}{2n+1}$ pour tout entier naturel $n$.` },
      { consigne: T`Quelle est la limite de $(u_n)$ ?`, cap: "limites-suites", attendu: LIM("1", [er("0", T`$\frac{2n}{2n+1}=\frac{1}{1+\frac{1}{2n}}$.`)]), indices: [T`Divise le numérateur et le dénominateur par $2n$.`], correction: T`Pour $n\geqslant1$, $u_n=\frac{1}{1+\frac{1}{2n}}$ et $\frac{1}{2n}\to0$ : $\lim u_n=1$.` },
      { consigne: "On considère la fonction Python suivante." + codePy(["def seuil(h):", "    u = 0", "    n = 0", "    while 1 - u >= h:", "        u = (u - 2) / (2*u - 3)", "        n = n + 1", "    return n"]) + T`Quelle valeur renvoie l'appel <code>seuil(${h})</code> ?`, cap: "limites-suites",
        attendu: N(String(n), "fini", [er(String(n - 1), T`Pour $n=${n - 1}$, $1-u_n=\frac{1}{${2 * n - 1}}\geqslant${decFr(h)}$.`)]), indices: [T`$1-u_n=\frac{1}{2n+1}$ : résous $\frac{1}{2n+1}<${decFr(h)}$.`], correction: T`$\frac{1}{2n+1}<${decFr(h)}\iff 2n+1>${Math.round(1 / h)}\iff n>${texDec(Q(Math.round(1 / h) - 1, 2))}$ : la fonction renvoie $${n}$.` }
    ]
  };
});

/* 45. Lancers francs : loi binomiale, puis P(Y ≥ 2) = −2p³ + 3p² et équation g(p) = s */
pbT("t-lancers-francs", "Des lancers francs", ["tspe"], "Loi binomiale, polynôme, TVI", ["loi-binomiale", "continuite-tvi"], r => {
  const [p, pT] = r.choix([[.492, T`0{,}492`], [.45, T`0{,}45`], [.6, T`0{,}6`]]), n = r.choix([16, 20]), k = r.choix([5, 6]), [s, sT] = r.choix([[.9, T`0{,}9`], [.8, T`0{,}8`], [.75, T`0{,}75`]]);
  const P = j => binom(n, j) * p ** j * (1 - p) ** (n - j); let sup = 0; for (let j = k + 1; j <= n; j++) sup += P(j);
  const g = x => -2 * x ** 3 + 3 * x * x; let lo = 0, hi = 1; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (g(m) < s) lo = m; else hi = m; }
  return {
    contexte: T`Une joueuse de basket réussit un lancer franc avec la probabilité $${pT}$, les lancers étant indépendants. <strong>Partie A.</strong> Elle tire $${n}$ lancers francs ; $X$ est le nombre de réussites.`,
    aide: "",
    questions: [
      { consigne: T`Calcule la valeur exacte de $E(X)$, sans arrondir.`, cap: "loi-binomiale", attendu: N(texDec(Q(Math.round(n * p * 1000), 1000))), indices: [T`$X\sim\mathcal B(${n}\,;${pT})$ et $E(X)=np$.`], correction: T`On répète $${n}$ fois, de façon indépendante, la même épreuve à deux issues (réussite ou échec) : $X\sim\mathcal B(${n}\,;${pT})$. $E(X)=${n}\times${pT}=${texDec(Q(Math.round(n * p * 1000), 1000))}$ : en moyenne, environ $${Math.round(n * p)}$ réussites.` },
      { consigne: T`Calcule $P(X>${k})$, arrondie au millième.`, cap: "loi-binomiale", attendu: N(arr(sup, 3), "fini", [er(arr(sup + P(k), 3), T`$P(X>${k})=1-P(X\leqslant${k})$ : $${k}$ est exclu.`)].filter(e => e.valeur !== arr(sup, 3))), indices: [T`$P(X>${k})=1-P(X\leqslant${k})$ (calculatrice).`], correction: T`$P(X>${k})=1-P(X\leqslant${k})\approx${arr(sup, 3)}$` },
      { consigne: T`<strong>Partie B.</strong> La probabilité de réussite vaut maintenant $p\in[0\,;1]$ ; elle tire 3 lancers et $Y$ compte les réussites. Exprime $P(Y=2)$ en fonction de $p$.`, cap: "loi-binomiale", attendu: FN("3p^2(1-p)", [er("p^2(1-p)", "Trois positions possibles pour l'échec : on multiplie par 3.")], { lettre: "p", prefixe: "P(Y=2)=", points: [0, .2, .5, .7, 1] }), indices: [T`$\binom{3}{2}p^2(1-p)$`], correction: T`$P(Y=2)=\binom32p^2(1-p)=3p^2(1-p)$` },
      { consigne: T`Exprime $P(Y\geqslant2)$ en fonction de $p$, sous forme développée.`, cap: "loi-binomiale", attendu: FN("-2p^3+3p^2", [er("3p^2(1-p)", T`Il faut ajouter $P(Y=3)=p^3$.`)], { lettre: "p", prefixe: T`P(Y\geqslant2)=`, points: [0, .2, .5, .7, 1] }), indices: [T`$P(Y\geqslant2)=P(Y=2)+P(Y=3)$`], correction: T`$3p^2-3p^3+p^3=-2p^3+3p^2$` },
      { consigne: T`Pour $x\in[0\,;1]$, on note $g(x)$ la valeur de $P(Y\geqslant2)$ lorsque $p=x$. Sur $[0\,;1]$, la fonction $g$ est :`, cap: "continuite-tvi", attendu: qcm(r, "strictement croissante", [["strictement décroissante", T`$g'(x)=6x(1-x)\geqslant0$ sur $[0\,;1]$.`], ["croissante puis décroissante", T`$g'$ ne change pas de signe sur $[0\,;1]$.`]]), indices: [T`$g(x)=-2x^3+3x^2$ et $g'(x)=-6x^2+6x$.`], correction: T`$g(x)=-2x^3+3x^2$, donc $g'(x)=-6x^2+6x=6x(1-x)>0$ sur $]0\,;1[$ : $g$ est strictement croissante de $0$ à $1$.` },
      { consigne: T`L'équation $g(x)=${sT}$ a une unique solution $\alpha$ dans $[0\,;1]$. Donne $\alpha$ arrondi au centième. Que représente-t-il ?`, cap: "continuite-tvi", attendu: N(arr(lo, 2), "fini", [er(arr(lo + .01, 2), T`Compare $g(x)$ à $${sT}$ au milieu de ton encadrement, en $${arr(Math.round(lo * 100) / 100 + .005, 3)}$.`)].filter(e => e.valeur !== arr(lo, 2))), indices: ["TVI, puis tableau de valeurs avec un pas de 0,01."], correction: T`$g$ est continue et strictement croissante, $g(0)=0<${sT}<g(1)=1$ : d'après le théorème des valeurs intermédiaires, la solution est unique. $\alpha\approx${arr(lo, 3)}$, soit $${arr(lo, 2)}$ au centième. La joueuse réussit au moins 2 lancers sur 3 avec une probabilité d'au moins $${sT}$ si, et seulement si, $p\geqslant\alpha$. Au centième, il faut donc arrondir par excès : $p=${arr(Math.ceil(lo * 100) / 100, 2)}$ convient, mais pas $p=${arr(Math.floor(lo * 100) / 100, 2)}$.` }
    ]
  };
});

Object.entries({ "t-racine-quotient": "suites", "t-x-ln-carre": "fonctions", "t-ln-x-plus-1": "fonctions", "t-conjecture": "suites", "t-lancers-francs": "probas" })
  .forEach(([id, f]) => { const p = PROBLEMES.find(x => x.id === id); if (p) p.famille = f; });


/* 46. Une famille de fonctions : primitive, valeur moyenne nulle, zéro de la dérivée en Python */
pbT("t-famille-fk", "Une famille de fonctions", ["tspe"], "Logarithme, primitives, valeur moyenne, algorithmique", ["primitives", "integrales", "logarithme", "derivee-composee"], r => {
  return {
    contexte: T`Pour $k>0$, on considère $f_k(x)=1-x+k\,\dfrac{1+\ln x}{x}$ sur $]0\,;+\infty[$. On pose $h(x)=\dfrac{1+\ln x}{x}$ et $H(x)=\frac12\left(1+\ln x\right)^2$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $H'(x)$.`, cap: "primitives", attendu: FN(T`\frac{1+\ln(x)}{x}`, [er(T`1+\ln(x)`, T`$\left(u^2\right)'=2u'u$ avec $u'(x)=\frac{1}{x}$.`)], { prefixe: "H'(x)=", points: [.5, 1, 2, 3] }), indices: [T`$H=\frac12u^2$ avec $u=1+\ln x$.`], correction: T`$H'(x)=\frac12\times2\times\frac{1}{x}\times(1+\ln x)=h(x)$ : $H$ est une primitive de $h$.` },
      { consigne: T`Calcule $\displaystyle\int_1^e h(x)\,dx$.`, cap: "integrales", attendu: N(texQ(Q(3, 2)), "fini", [er("2", T`$H(1)=\frac12$, pas $0$.`)]), indices: [T`$H(e)-H(1)$ avec $\ln e=1$, $\ln 1=0$.`], correction: T`$H(e)-H(1)=\frac12\times4-\frac12=\frac32$` },
      { consigne: T`Calcule $\displaystyle\int_1^e (1-x)\,dx$. Valeur exacte.`, cap: "primitives", attendu: RE(T`e-\frac{e^2}{2}-\frac{1}{2}`, [er(T`e-\frac{e^2}{2}`, T`N'oublie pas de soustraire la valeur en 1 : $1-\frac12$.`)]), indices: [T`Primitive : $x-\frac{x^2}{2}$.`], correction: T`$\left[x-\frac{x^2}{2}\right]_1^e=e-\frac{e^2}{2}-\frac12=-\frac{(e-1)^2}{2}$` },
      { consigne: T`Pour quelle valeur de $k$ la valeur moyenne de $f_k$ sur $[1\,;e]$ est-elle nulle ? Valeur exacte.`, cap: "integrales", attendu: RE(T`\frac{(e-1)^2}{3}`, [er(T`\frac{(e-1)^2}{2}`, T`$k\times\frac32=\frac{(e-1)^2}{2}$.`)]), indices: [T`Valeur moyenne nulle $\iff\int_1^e f_k=0\iff-\frac{(e-1)^2}{2}+\frac32k=0$.`], correction: T`$\frac32k=\frac{(e-1)^2}{2}\iff k=\frac{(e-1)^2}{3}\approx${arr((Math.E - 1) ** 2 / 3, 3)}$` },
      { consigne: T`Pour $k=1$, calcule $f_1'(x)$.`, cap: "derivee-composee", attendu: FN(T`-1-\frac{\ln(x)}{x^2}`, [er(T`-1+\frac{1}{x}`, "Dérive le quotient (1 + ln x)/x en entier.")], { prefixe: "f_1'(x)=", points: [.5, 1, 2, 3] }), indices: [T`$\left(\frac{1+\ln x}{x}\right)'=\frac{\frac{1}{x}\times x-(1+\ln x)}{x^2}$`], correction: T`$f_1'(x)=-1+\frac{1-(1+\ln x)}{x^2}=-1-\frac{\ln x}{x^2}$` },
      { consigne: T`On admet que $f_1'$ est strictement décroissante sur $]0\,;1]$ et qu'elle s'annule en un unique réel $\alpha$ de $]0\,;+\infty[$. Dans la fonction Python suivante, <code>derivee(x)</code> renvoie la valeur de $f_1'(x)$.` + codePy(["def alpha():", "    x = 0.5", "    while derivee(x) > 0:", "        x = x + 0.01", "    return x"]) + T`Quelle valeur renvoie-t-elle, arrondie au centième ?`, cap: "logarithme",
        attendu: N(T`0{,}66`, "fini", [er(T`0{,}65`, T`En $0{,}65$, $f_1'$ est encore positive : la boucle continue.`)]), indices: [T`Tableau de valeurs de $f_1'$ entre $0{,}5$ et $1$ avec un pas de $0{,}01$.`], correction: T`$f_1'(0{,}65)\approx${arr(-1 - Math.log(.65) / .65 ** 2, 3)}>0$ et $f_1'(0{,}66)\approx${arr(-1 - Math.log(.66) / .66 ** 2, 3)}<0$ : la fonction renvoie environ $0{,}66$, et $0{,}65<\alpha<0{,}66$.` }
    ]
  };
});

/* 47. Modèle logistique : seuil, primitive, valeur moyenne, point d'inflexion */
pbT("t-logistique-moyenne", "Une espèce protégée dans une réserve", ["tspe"], "Exponentielle, logarithme, primitive, valeur moyenne", ["logarithme", "primitives", "integrales", "convexite"], r => {
  const C = r.choix([5, 7, 9]), K = 100 * (1 + C), [k, kT] = r.choix([[.3, T`0{,}3`], [.2, T`0{,}2`], [.5, T`0{,}5`]]), S = 5 * K / 8;
  const tS = Math.log(5 * C / 3) / k, KkT = texQ(Q(K * 10, Math.round(k * 10))), moy = (K / k) * (Math.log(Math.exp(10 * k) + C) - Math.log(1 + C)) / 10;
  return {
    contexte: T`Le nombre d'individus d'une espèce protégée dans une réserve est modélisé par $f(t)=\dfrac{${K}}{1+${C}e^{-${kT}t}}$, où $t$ est le temps en années depuis le 1<sup>er</sup> janvier 2025.`,
    aide: "",
    questions: [
      { consigne: T`Combien d'individus y a-t-il au 1<sup>er</sup> janvier 2025 ?`, cap: "logarithme", attendu: N("100"), indices: [T`$e^0=1$`], correction: T`$f(0)=\frac{${K}}{1+${C}}=100$` },
      { consigne: T`La population se stabilise-t-elle ? Donne la limite de $f$ en $+\infty$.`, cap: "logarithme", attendu: LIM(String(K), [er("+\\infty", T`$e^{-${kT}t}\to0$ : le dénominateur tend vers 1.`)]), indices: [T`$\lim e^{-${kT}t}=0$`], correction: T`$e^{-${kT}t}\to0$ : le dénominateur tend vers $1$, donc $f(t)\to${K}$. La population se stabilise vers $${K}$ individus.` },
      { consigne: T`Résous $f(t)>${S}$ : à partir de quel instant (valeur exacte) la population dépasse-t-elle $${S}$ individus ?`, cap: "logarithme",
        attendu: RE(T`\frac{\ln\left(${texQ(Q(5 * C, 3))}\right)}{${kT}}`, [er(T`\frac{\ln\left(${texQ(Q(3, 5 * C))}\right)}{${kT}}`, "Le temps est positif : vérifie le sens du quotient.")]), indices: [T`$f(t)>${S}\iff1+${C}e^{-${kT}t}<\frac{${K}}{${S}}\iff e^{-${kT}t}<${texQ(Q(3, 5 * C))}$`], correction: T`$f(t)>${S}\iff1+${C}e^{-${kT}t}<\frac{${K}}{${S}}=1{,}6\iff e^{-${kT}t}<\frac{0{,}6}{${C}}=${texQ(Q(3, 5 * C))}$. La fonction $\ln$ est strictement croissante : $-${kT}t<\ln\left(${texQ(Q(3, 5 * C))}\right)\iff t>\frac{\ln\left(${texQ(Q(5 * C, 3))}\right)}{${kT}}\approx${arr(tS, 2)}$ : dans le courant de l'année $${2025 + Math.floor(tS)}$.` },
      { consigne: T`Une primitive de $f$ sur $[0\,;+\infty[$ est :`, cap: "primitives", attendu: qcm(r, T`$F(t)=${KkT}\ln\left(e^{${kT}t}+${C}\right)$`, [[T`$F(t)=${K}\ln\left(e^{${kT}t}+${C}\right)$`, T`Dérive : $\left(\ln u\right)'=\frac{u'}{u}$ fait apparaître le facteur $${kT}$.`], [T`$F(t)=${KkT}\ln\left(1+${C}e^{-${kT}t}\right)$`, T`La dérivée de cette fonction est négative, alors que $f>0$.`]]),
        indices: [T`Écris $f(t)=\frac{${K}e^{${kT}t}}{e^{${kT}t}+${C}}$.`], correction: T`$F'(t)=${KkT}\times\frac{${kT}e^{${kT}t}}{e^{${kT}t}+${C}}=\frac{${K}e^{${kT}t}}{e^{${kT}t}+${C}}$. En divisant le numérateur et le dénominateur par $e^{${kT}t}$, on retrouve $f(t)$.` },
      { consigne: T`Quelle est la population moyenne sur les dix premières années, arrondie à l'unité ?`, cap: "integrales", attendu: N(String(Math.round(moy)), "fini", [er(String(Math.round(moy * 10)), T`La valeur moyenne est $\frac{1}{10}\int_0^{10}f$ : divise par 10.`)]), indices: [T`$\frac{1}{10}\left(F(10)-F(0)\right)$`], correction: T`$\frac{1}{10}\times${KkT}\left(\ln\left(e^{${10 * k}}+${C}\right)-\ln(${1 + C})\right)\approx${Math.round(moy)}$ individus.` },
      { consigne: T`On admet que $f''(t)$ a le même signe que $${C}e^{-${kT}t}-1$. En quel instant la croissance est-elle la plus rapide ? Valeur exacte.`, cap: "convexite", attendu: RE(T`\frac{\ln(${C})}{${kT}}`, [er(T`\ln(${C})`, T`$${C}e^{-${kT}t}=1\iff t=\frac{\ln ${C}}{${kT}}$.`)]), indices: [T`La vitesse de croissance est $f'(t)$ : cherche où $f'$ est maximale, donc où $f''$ s'annule en changeant de signe.`], correction: T`$${C}e^{-${kT}t}-1=0\iff e^{-${kT}t}=${texQ(Q(1, C))}\iff t=\frac{\ln ${C}}{${kT}}\approx${arr(Math.log(C) / k, 2)}$. Avant cet instant, $f''(t)>0$ : la vitesse $f'(t)$ augmente. Après, $f''(t)<0$ : elle diminue. La croissance est donc la plus rapide à cet instant (point d'inflexion).` }
    ]
  };
});

/* 48. Distance d'un point à une droite de l'espace par minimisation de AM² */
pbT("t-distance-droite", "Le point le plus proche sur une droite", ["tspe"], "Géométrie dans l'espace, second degré", ["plans-espace", "vecteurs-espace"], r => {
  const u = r.choix([[1, 2, 2], [2, 1, 2], [2, -1, 2], [1, -2, 2], [1, 1, 1]]), e = r.choix([[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  const v = [u[1] * e[2] - u[2] * e[1], u[2] * e[0] - u[0] * e[2], u[0] * e[1] - u[1] * e[0]], st = r.choix([-2, -1, 1, 2]);
  const A = [r.ent(-3, 3), r.ent(-3, 3), r.ent(-3, 3)], P = A.map((a, i) => a + v[i] - st * u[i]), w = P.map((p, i) => p - A[i]);
  const uu = u.reduce((t, x) => t + x * x, 0), wu = w.reduce((t, x, i) => t + x * u[i], 0), ww = w.reduce((t, x) => t + x * x, 0), vv = v.reduce((t, x) => t + x * x, 0);
  const M = P.map((p, i) => p + st * u[i]), dT = vv === 8 ? T`2\sqrt{2}` : T`\sqrt{${vv}}`, cT = (k, x) => texPoly({ 1: x, 0: k }, "s");
  const carre = (k, x) => cT(k, x) === "s" ? "s^2" : `(${cT(k, x)})^2`;
  return {
    contexte: T`Dans un repère orthonormé de l'espace, on considère le point $A(${A.join("\\,;")})$ et la droite $d$ de représentation paramétrique $\begin{cases}x=${cT(P[0], u[0])}\\y=${cT(P[1], u[1])}\\z=${cT(P[2], u[2])}\end{cases}$, $s\in\mathbb{R}$. Pour tout réel $s$, on note $M$ le point de $d$ de paramètre $s$.`,
    aide: "",
    questions: [
      { consigne: T`Exprime $AM^2$ en fonction de $s$.`, cap: "vecteurs-espace", attendu: FN(texPoly({ 2: uu, 1: 2 * wu, 0: ww }, "s"), [er(texPoly({ 2: uu, 1: wu, 0: ww }, "s"), T`Développe bien : $(a+bs)^2=a^2+2abs+b^2s^2$.`)], { lettre: "s", prefixe: "AM^2=", points: [-2, -1, 0, 1, 2] }), indices: [T`$\overrightarrow{AM}\left(${cT(w[0], u[0])}\,;${cT(w[1], u[1])}\,;${cT(w[2], u[2])}\right)$`], correction: T`$AM^2=${carre(w[0], u[0])}+${carre(w[1], u[1])}+${carre(w[2], u[2])}=${texPoly({ 2: uu, 1: 2 * wu, 0: ww }, "s")}$` },
      { consigne: T`Pour quelle valeur de $s$ la distance $AM$ est-elle minimale ?`, cap: "vecteurs-espace", attendu: N(String(st), "fini", [er(String(-st), T`Le minimum de $as^2+bs+c$ ($a>0$) est atteint en $-\frac{b}{2a}$.`)]), indices: [T`Un trinôme $as^2+bs+c$ avec $a>0$ est minimal en $s=-\frac{b}{2a}$.`], correction: T`Une distance est positive : $AM$ est minimale quand $AM^2$ est minimal. $AM^2$ est un trinôme avec $a=${uu}>0$ : son minimum est atteint en $s=-\frac{${2 * wu}}{2\times${uu}}=${st}$.` },
      { consigne: T`Donne les coordonnées de ce point $M$.`, cap: "vecteurs-espace", attendu: NU(M.join(";"), [er(P.join(";"), T`Ça, c'est le point de paramètre $0$ : remplace $s$ par la valeur trouvée.`)], { prefixe: "M" }), indices: [T`Remplace $s$ par la valeur trouvée dans la représentation paramétrique.`], correction: T`On remplace $s$ par $${st}$ dans la représentation paramétrique : $M(${M.join("\\,;")})$` },
      { consigne: T`Quelle est la distance minimale $AM$ ? Valeur exacte.`, cap: "vecteurs-espace", attendu: RE(dT, [er(String(vv), T`Ça, c'est $AM^2$.`)].filter(e => e.valeur !== dT)), indices: [T`Calcule $AM^2$ pour $s=${st}$, puis la racine carrée.`], correction: T`$AM^2=${uu}\times${par(st)}^2${wu < 0 ? "-" : "+"}${Math.abs(2 * wu)}\times${par(st)}${plusT(ww)}=${vv}$, donc $AM=${vv === 8 ? T`\sqrt{8}=` : ""}${dT}$ : c'est la distance du point $A$ à la droite $d$.` },
      { consigne: T`Ce point $M$ est :`, cap: "plans-espace", attendu: qcm(r, T`le projeté orthogonal de $A$ sur $d$`, [[T`le milieu du segment qui joint $A$ au point de paramètre $0$`, T`Rien ne le justifie : $M$ est le point de $d$ le plus proche de $A$.`], [T`un point quelconque de $d$`, T`On vérifie que $\overrightarrow{AM}\cdot\vec u=0$.`]]), indices: [T`Calcule $\overrightarrow{AM}\cdot\vec u$ avec $\vec u(${u.join("\\,;")})$.`], correction: T`$\overrightarrow{AM}(${v.join("\\,;")})$ et $\overrightarrow{AM}\cdot\vec u=${v.map((x, i) => T`${par(x)}\times${par(u[i])}`).join("+")}=0$ : $(AM)\perp d$ et $M\in d$, donc $M$ est le projeté orthogonal de $A$ sur $d$.` }
    ]
  };
});

Object.entries({ "t-famille-fk": "fonctions", "t-logistique-moyenne": "fonctions", "t-distance-droite": "espace" })
  .forEach(([id, f]) => { const p = PROBLEMES.find(x => x.id === id); if (p) p.famille = f; });

/* ===================== Maths expertes et complémentaires : d'après les annales des bacs S et ES (APMEP, 2019) =====================
   Structures relevées dans les exercices de spécialité de S (matrices, arithmétique) et dans les sujets d'ES ;
   énoncés, contextes et nombres propres à Tremplin, dans le cadre des programmes en vigueur. */
const qN = a => a.n / a.d;
const cpxT = (a, b) => b === 0 ? String(a) : `${a === 0 ? "" : a}${b < 0 ? "-" : a === 0 ? "" : "+"}${Math.abs(b) === 1 ? "" : Math.abs(b)}i`;

/* 49. Deux bassins : suite de matrices U(n+1) = MU(n) + C, point fixe, limites */
pbT("x-bassins", "Deux bassins reliés", ["texp"], "Matrices, suites de matrices, point fixe", ["matrices", "markov"], r => {
  const [c, q, b] = r.choix([[Q(1, 4), Q(3), Q(1, 2)], [Q(1, 4), Q(3, 2), Q(3, 4)], [Q(1, 2), Q(2), Q(1, 2)], [Q(1, 2), Q(3), Q(1, 4)]]);
  const a = Q(1, 2), p = Q(r.ent(1, 3)), d = texDec, y = qDiv(q, qSub(Q(1), c)), x = qDiv(qAdd(qMul(b, y), p), qSub(Q(1), a));
  const a1 = qAdd(qAdd(a, b), p), b1 = qAdd(c, q), M = [a, b, Q(0), c].map(d).join(";");
  const suiteT = (l, k) => T`${d(l)}${k.n < 0 ? "-" : "+"}${Math.abs(k.n) === k.d ? "" : d(Q(Math.abs(k.n), k.d)) + T`\times`}${d(c)}^n`;   // l + k c^n, sans « 1 × »
  return {
    contexte: T`Deux bassins A et B sont reliés. On note $a_n$ et $b_n$ les volumes d'eau (en centaines de litres) des bassins A et B le $n$-ième jour, et $U_n=\begin{pmatrix}a_n\\b_n\end{pmatrix}$, avec $U_0=\begin{pmatrix}1\\1\end{pmatrix}$. Chaque jour : $a_{n+1}=${d(a)}a_n+${d(b)}b_n+${d(p)}$ et $b_{n+1}=${d(c)}b_n+${d(q)}$. Ainsi $U_{n+1}=MU_n+C$ avec $M=${texMatrice(M, 2)}$ et $C=\begin{pmatrix}${d(p)}\\${d(q)}\end{pmatrix}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $U_1$ (donne $a_1$ puis $b_1$).`, cap: "matrices", attendu: NU(`${d(a1)};${d(b1)}`, [er(`${d(b1)};${d(a1)}`, "Dans l'ordre : a₁ puis b₁.")]), indices: [T`$U_1=MU_0+C$ : $a_1=${d(a)}+${d(b)}+${d(p)}$.`], correction: T`$a_1=${d(a1)}$ et $b_1=${d(c)}+${d(q)}=${d(b1)}$.` },
      { consigne: T`Détermine la matrice colonne $X=\begin{pmatrix}x\\y\end{pmatrix}$ telle que $X=MX+C$ (donne $x$ puis $y$).`, cap: "matrices", attendu: NU(`${d(x)};${d(y)}`, [er(`${d(y)};${d(x)}`, "Dans l'ordre : x puis y.")]), indices: [T`Commence par la seconde ligne : $y=${d(c)}y+${d(q)}$.`], correction: T`$y=${d(c)}y+${d(q)}\iff${d(qSub(Q(1), c))}y=${d(q)}\iff y=${d(y)}$. Puis $x=${d(a)}x+${d(b)}\times${d(y)}+${d(p)}\iff${d(qSub(Q(1), a))}x=${d(qAdd(qMul(b, y), p))}\iff x=${d(x)}$.` },
      { consigne: T`On pose $V_n=U_n-X$. Alors, pour tout $n$ :`, cap: "matrices", attendu: qcm(r, T`$V_{n+1}=MV_n$`, [[T`$V_{n+1}=MV_n+C$`, T`$V_{n+1}=MU_n+C-(MX+C)$ : $C$ disparaît.`], [T`$V_{n+1}=MV_n-X$`, T`Remplace $X$ par $MX+C$.`]]), indices: [T`$V_{n+1}=U_{n+1}-X=(MU_n+C)-(MX+C)$.`], correction: T`$V_{n+1}=MU_n+C-MX-C=M(U_n-X)=MV_n$. On en déduit, par récurrence, $V_n=M^nV_0$.` },
      { consigne: T`Quelle est l'expression de $b_n$ ?`, cap: "markov", attendu: qcm(r, T`$b_n=${suiteT(y, qSub(Q(1), y))}$`, [[T`$b_n=${suiteT(q, Q(1))}$`, T`Vérifie avec $n=0$ : $b_0=1$.`], [T`$b_n=${suiteT(q, qSub(Q(1), q))}$`, T`Vérifie avec $n=1$ : $b_1=${d(b1)}$. C'est la suite $(b_n-${d(y)})$ qui est géométrique.`]]), indices: [T`$b_{n+1}-${d(y)}=${d(c)}\left(b_n-${d(y)}\right)$.`], correction: T`$b_{n+1}-${d(y)}=${d(c)}b_n+${d(q)}-${d(y)}=${d(c)}\left(b_n-${d(y)}\right)$ : $(b_n-${d(y)})$ est géométrique de raison $${d(c)}$ et de premier terme $1-${d(y)}=${d(qSub(Q(1), y))}$. Donc $b_n=${suiteT(y, qSub(Q(1), y))}$.` },
      { consigne: T`On admet que $M^n$ tend vers la matrice nulle. Vers quelles valeurs tendent $a_n$ et $b_n$ ?`, cap: "matrices", attendu: NU(`${d(x)};${d(y)}`, [er(`${d(a1)};${d(b1)}`, "Ça, c'est U₁ : on cherche la limite de Uₙ = X + MⁿV₀.")]), indices: [T`$U_n=X+M^nV_0$.`], correction: T`$U_n=X+M^nV_0\to X$ : $a_n\to${d(x)}$ et $b_n\to${d(y)}$ (en centaines de litres). $V_0$ a des coefficients négatifs et $M$ des coefficients positifs ou nuls : les volumes restent inférieurs à ces limites. Il faut prévoir au moins $${d(qMul(x, Q(100)))}$ litres pour A et $${d(qMul(y, Q(100)))}$ litres pour B.` }
    ]
  };
});

/* 50. Larves et adultes : vecteurs propres, décomposition, rapport limite */
pbT("x-larves", "Larves et insectes adultes", ["texp"], "Matrices, suites de matrices", ["matrices"], r => {
  const [b, c, k] = r.choix([[2, Q(1, 2), 2], [4, Q(1, 4), 4]]), s = r.choix([Q(1, 4), Q(1, 5)]), d = texDec;
  const l1 = qAdd(s, Q(1)), l2 = qSub(s, Q(1)), al = r.ent(30, 80), be = r.ent(5, al - 5), L0 = k * (al - be), A0 = al + be;
  const pc = v => d(qMul(v, Q(100)));
  return {
    contexte: T`Dans un élevage, on compte chaque semaine les larves $\ell_n$ et les adultes $a_n$ (en milliers). D'une semaine à l'autre, $${pc(s)}\,\%$ des larves restent des larves et $${pc(c)}\,\%$ deviennent adultes (les autres meurent) ; $${pc(s)}\,\%$ des adultes survivent, et chaque adulte produit $${b}$ larves. On pose $X_n=\begin{pmatrix}\ell_n\\a_n\end{pmatrix}$, avec $\ell_0=${L0}$ et $a_0=${A0}$.`,
    aide: "",
    questions: [
      { consigne: T`Donne la matrice $A$ telle que $X_{n+1}=AX_n$.`, cap: "matrices", attendu: NU([s, Q(b), c, s].map(d).join(";"), [er([s, c, Q(b), s].map(d).join(";"), T`Première ligne : $\ell_{n+1}=${d(s)}\ell_n+${b}a_n$.`)], { matrice: 2, prefixe: "A=" }), indices: [T`$\ell_{n+1}=${d(s)}\ell_n+${b}a_n$ et $a_{n+1}=${d(c)}\ell_n+${d(s)}a_n$.`], correction: T`$A=${texMatrice([s, Q(b), c, s].map(d).join(";"), 2)}$` },
      { consigne: T`On pose $U=\begin{pmatrix}${k}\\1\end{pmatrix}$. Calcule $AU$ : c'est $\lambda U$ pour quel réel $\lambda$ ?`, cap: "matrices", attendu: N(d(l1), "fini", [er(d(qMul(l1, Q(k))), T`Ça, c'est la première ligne de $AU$, égale à $${k}\lambda$ : divise par $${k}$.`)]), indices: [T`$AU=\begin{pmatrix}${d(s)}\times${k}+${b}\\${d(c)}\times${k}+${d(s)}\end{pmatrix}$`], correction: T`$AU=\begin{pmatrix}${d(qMul(l1, Q(k)))}\\${d(l1)}\end{pmatrix}=${d(l1)}\,U$ : $\lambda=${d(l1)}$.` },
      { consigne: T`Pour quel réel $v$ la matrice $V=\begin{pmatrix}v\\1\end{pmatrix}$ vérifie-t-elle $AV=${d(l2)}V$ ?`, cap: "matrices", attendu: N(String(-k), "fini", [er(String(k), "Avec v = " + k + ", on retrouve U.")]), indices: [T`Seconde ligne : $${d(c)}v+${d(s)}=${d(l2)}$.`], correction: T`$${d(c)}v=${d(l2)}-${d(s)}=-1$, donc $v=${-k}$ ; on vérifie la première ligne : $${d(s)}\times(${-k})+${b}=${d(qMul(l2, Q(-k)))}=${d(l2)}\times(${-k})$.` },
      { consigne: T`Trouve les réels $\alpha$ et $\beta$ tels que $X_0=\alpha U+\beta V$ (donne $\alpha$ puis $\beta$).`, cap: "matrices", attendu: NU(`${al};${be}`, [er(`${be};${al}`, "Dans l'ordre : α puis β.")]), indices: [T`$${k}\alpha-${k}\beta=${L0}$ et $\alpha+\beta=${A0}$.`], correction: T`$\alpha-\beta=${al - be}$ et $\alpha+\beta=${A0}$ : $\alpha=${al}$, $\beta=${be}$.` },
      { consigne: T`Alors $X_n=\alpha\lambda^nU+\beta\,(${d(l2)})^nV$. Vers quelle valeur tend le rapport $\frac{\ell_n}{a_n}$ ?`, cap: "matrices", attendu: N(String(k), "fini", [er(d(l1), T`Ça, c'est le facteur de croissance. Divise $\ell_n$ et $a_n$ par $${d(l1)}^n$.`)]), indices: [T`$\frac{\ell_n}{a_n}=\frac{${k * al}\times${d(l1)}^n-${k * be}\times(${d(l2)})^n}{${al}\times${d(l1)}^n+${be}\times(${d(l2)})^n}$ ; divise par $${d(l1)}^n$.`], correction: T`On divise $\ell_n$ et $a_n$ par $${d(l1)}^n$ : $\frac{\ell_n}{a_n}=\frac{${k * al}-${k * be}\left(\frac{${d(l2)}}{${d(l1)}}\right)^n}{${al}+${be}\left(\frac{${d(l2)}}{${d(l1)}}\right)^n}$. Comme $-1<\frac{${d(l2)}}{${d(l1)}}<1$, le rapport tend vers $\frac{${k * al}}{${al}}=${k}$. À long terme, il y a environ ${k} fois plus de larves que d'adultes, et la population croît d'environ $${pc(s)}\,\%$ par semaine.` }
    ]
  };
});

/* 51. Une suite récurrente d'ordre 2 : matrice, forme explicite, PGCD */
pbT("x-suite-pgcd", "Une suite et des PGCD", ["texp"], "Matrices, suites, PGCD", ["matrices", "pgcd-bezout"], r => {
  const q = r.ent(3, 6), m = r.choix([8, 10, 12]);
  return {
    contexte: T`On définit la suite $(u_n)$ par $u_0=0$, $u_1=1$ et, pour tout entier naturel $n$, $u_{n+2}=${q + 1}u_{n+1}-${q}u_n$. On pose $V_n=\begin{pmatrix}u_{n+1}\\u_n\end{pmatrix}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $u_2$ et $u_3$.`, cap: "matrices", attendu: NU(`${q + 1};${q * q + q + 1}`), indices: [T`$u_2=${q + 1}\times1-${q}\times0$.`], correction: T`$u_2=${q + 1}$ et $u_3=${q + 1}\times${q + 1}-${q}=${q * q + q + 1}$.` },
      { consigne: T`Donne la matrice $A$ telle que $V_{n+1}=AV_n$.`, cap: "matrices", attendu: NU(`${q + 1};${-q};1;0`, [er(`${q + 1};1;${-q};0`, T`Première ligne : $u_{n+2}=${q + 1}u_{n+1}-${q}u_n$.`)], { matrice: 2, prefixe: "A=" }), indices: [T`$V_{n+1}=\begin{pmatrix}u_{n+2}\\u_{n+1}\end{pmatrix}$ ; la seconde ligne recopie $u_{n+1}$.`], correction: T`$u_{n+2}=${q + 1}\times u_{n+1}-${q}\times u_n$ et $u_{n+1}=1\times u_{n+1}+0\times u_n$ : $A=${texMatrice(`${q + 1};${-q};1;0`, 2)}$.` },
      { consigne: T`On admet que $A^n$ se calcule avec une diagonalisation. Quelle est l'expression de $u_n$ ?`, cap: "matrices", attendu: qcm(r, T`$u_n=\frac{${q}^n-1}{${q - 1}}$`, [[T`$u_n=\frac{${q}^{n+1}-1}{${q - 1}}$`, T`Vérifie avec $u_0=0$.`], [T`$u_n=${q}^{n-1}$`, T`Vérifie avec $u_2=${q + 1}$.`]]), indices: ["Teste chaque formule pour n = 0, 1 et 2."], correction: T`Les deux autres formules sont fausses pour $n=0$ ou $n=2$. Celle-ci donne $\frac{${q}^0-1}{${q - 1}}=0$ et $\frac{${q}^1-1}{${q - 1}}=1$, et elle vérifie la relation de récurrence : $${q + 1}\times\frac{${q}^{n+1}-1}{${q - 1}}-${q}\times\frac{${q}^n-1}{${q - 1}}=\frac{${q}^{n+2}-1}{${q - 1}}$.` },
      { consigne: T`Calcule $u_{n+1}-${q}u_n$.`, cap: "pgcd-bezout", attendu: N("1", "fini", [er("0", T`Remplace $u_n$ et $u_{n+1}$ par la formule explicite.`)]), indices: [T`$${q}^{n+1}-1-${q}\left(${q}^n-1\right)$, divisé par $${q - 1}$.`], correction: T`$u_{n+1}-${q}u_n=\frac{${q}^{n+1}-1-${q}^{n+1}+${q}}{${q - 1}}=1$ : par Bézout, $\mathrm{PGCD}(u_{n+1}\,;u_n)=1$.` },
      { consigne: T`Déduis-en $\mathrm{PGCD}\left(${q}^{${m + 1}}-1\,;${q}^{${m}}-1\right)$.`, cap: "pgcd-bezout", attendu: N(String(q - 1), "fini", [er("1", T`$${q}^n-1=${q - 1}u_n$ : on multiplie le PGCD des $u_n$ par $${q - 1}$.`)]), indices: [T`$${q}^{n}-1=${q - 1}\,u_n$ et $\mathrm{PGCD}(ka\,;kb)=k\,\mathrm{PGCD}(a\,;b)$.`], correction: T`$${q}^n-1=${q - 1}u_n$, donc le PGCD cherché est $\mathrm{PGCD}(${q - 1}u_{${m + 1}}\,;${q - 1}u_{${m}})=${q - 1}\times\mathrm{PGCD}(u_{${m + 1}}\,;u_{${m}})=${q - 1}\times1=${q - 1}$.` }
    ]
  };
});

/* 52. Sommes de cubes et différence de deux carrés */
pbT("x-cubes", "Cubes, carrés et congruences", ["texp"], "Congruences, diviseurs", ["congruences", "premiers"], r => {
  const N0 = r.choix([32, 40, 77, 85, 95, 104, 112]), sols = [];   // congrus à 4 ou 5 modulo 9, au moins deux couples
  for (let dd = 1; dd * dd < N0; dd++) if (N0 % dd === 0 && (N0 / dd - dd) % 2 === 0) sols.push([(dd + N0 / dd) / 2, (N0 / dd - dd) / 2]);
  let paires = 0; for (let dd = 1; dd * dd < N0; dd++) if (N0 % dd === 0) paires++;
  const [xm, ym] = sols[0];
  return {
    contexte: T`On s'intéresse à l'entier $N=${N0}$ : peut-on l'écrire comme somme de trois cubes, ou comme différence de deux carrés ?`,
    aide: "",
    questions: [
      { consigne: T`Quels sont les restes possibles de $x^3$ dans la division par 9, pour $x$ entier ?`, cap: "congruences", attendu: qcm(r, "0, 1 ou 8", [["0, 1, 4 ou 7", "Ce sont les restes des carrés modulo 9, pas ceux des cubes."], ["tous les restes de 0 à 8", "Fais un tableau : x ≡ 0, 1, …, 8 [9] et calcule x³ modulo 9."]]), indices: [T`Tableau des restes : $x\equiv0,1,\dots,8\ [9]$, puis $x^3$ modulo 9.`], correction: T`$0^3,3^3,6^3\equiv0$ ; $1^3,4^3,7^3\equiv1$ ; $2^3,5^3,8^3\equiv8\ [9]$.` },
      { consigne: T`Quel est le reste de $${N0}$ dans la division par 9 ?`, cap: "congruences", attendu: N(String(N0 % 9)), indices: [T`$${N0}=9\times${Math.floor(N0 / 9)}+\dots$`], correction: T`$${N0}=9\times${Math.floor(N0 / 9)}+${N0 % 9}$` },
      { consigne: T`$${N0}$ peut-il s'écrire $a^3+b^3+c^3$ avec $a$, $b$, $c$ entiers relatifs ?`, cap: "congruences", attendu: ouiNon(false, T`Une somme de trois restes pris parmi 0, 1 et 8 (soit 0, 1 et −1) n'est jamais congrue à ${N0 % 9} modulo 9.`), indices: [T`Les sommes de trois nombres pris parmi $0$, $1$, $-1$ vont de $-3$ à $3$.`], correction: T`Modulo 9, $a^3+b^3+c^3$ est congru à un nombre entre $-3$ et $3$ : le reste est $0$, $1$, $2$, $3$, $6$, $7$ ou $8$, jamais $${N0 % 9}$. C'est impossible.` },
      { consigne: T`Combien y a-t-il de couples d'entiers naturels $(x\,;y)$ tels que $x^2-y^2=${N0}$ ?`, cap: "premiers", attendu: N(String(sols.length), "fini", paires !== sols.length ? [er(String(paires), "x − y et x + y doivent avoir la même parité (leur somme 2x est paire).")] : []), indices: [T`$(x-y)(x+y)=${N0}$ : cherche les diviseurs, avec $x-y$ et $x+y$ de même parité.`], correction: T`$(x-y)(x+y)=${N0}$ avec $x-y\leqslant x+y$, de même parité : ${sols.map(([x, y]) => T`$${x - y}\times${x + y}$ donne $(${x}\,;${y})$`).join(", ")}. Il y a $${sols.length}$ couples.` },
      { consigne: T`Parmi ces couples, donne celui pour lequel $x$ est le plus grand.`, cap: "premiers", attendu: NU(`${xm};${ym}`), indices: [T`$x$ est la moitié de la somme $(x-y)+(x+y)$ : prends $x-y$ le plus petit possible.`], correction: T`$x-y=${xm - ym}$ et $x+y=${xm + ym}$ donnent $2x=${2 * xm}$, donc $x=${xm}$ et $y=${ym}$. On vérifie : $${xm}^2-${ym}^2=${xm * xm}-${ym * ym}=${N0}$` }
    ]
  };
});

/* 53. Une chaîne de Markov à trois états : météo, distribution invariante */
pbT("x-meteo", "Le temps qu'il fera", ["texp"], "Chaînes de Markov, matrices", ["markov", "matrices"], r => {
  const pi = r.choix([[5, 3, 2], [4, 4, 2], [6, 3, 1], [5, 2, 3]]).map(v => Q(v, 10)), lam = r.choix([Q(2, 5), Q(1, 2), Q(3, 5)]), d = texDec;
  const P = [0, 1, 2].map(i => [0, 1, 2].map(j => qAdd(i === j ? lam : Q(0), qMul(qSub(Q(1), lam), pi[j]))));
  const pi0 = [Q(1, 2), Q(1, 2), Q(0)], pi1 = [0, 1, 2].map(j => qAdd(qMul(pi0[0], P[0][j]), qMul(pi0[1], P[1][j])));
  const p31 = [0, 1, 2].reduce((t, k) => qAdd(t, qMul(P[2][k], P[k][0])), Q(0));
  return {
    contexte: T`Chaque jour, le temps est classé : soleil (S), nuages (N) ou pluie (P). On modélise par une chaîne de Markov de matrice de transition (états dans l'ordre S, N, P) $P=${texMatrice(P.flat().map(d).join(";"), 3)}$.`,
    aide: "",
    questions: [
      { consigne: T`Aujourd'hui, il y a une chance sur deux pour le soleil et une sur deux pour les nuages : $\pi_0=(0{,}5\;\;0{,}5\;\;0)$. Donne $\pi_1$.`, cap: "markov", attendu: NU(pi1.map(d).join(";")), indices: [T`$\pi_1=\pi_0P$ : moyenne des deux premières lignes.`], correction: T`$\pi_1=\pi_0P$. Premier coefficient : $0{,}5\times${d(P[0][0])}+0{,}5\times${d(P[1][0])}+0\times${d(P[2][0])}=${d(pi1[0])}$. De même pour les deux autres : $\pi_1=(${pi1.map(d).join("\\;\\;")})$.` },
      { consigne: T`On suppose maintenant qu'il pleut aujourd'hui. Quelle est la probabilité qu'il fasse soleil dans deux jours ?`, cap: "matrices", attendu: N(d(p31), "fini", [er(d(P[2][0]), "Ça, c'est pour demain : il faut le coefficient (3 ; 1) de P².")]), indices: [T`Coefficient ligne 3, colonne 1 de $P^2$ : $\sum_k p_{3k}\,p_{k1}$.`], correction: T`$${[0, 1, 2].map(k => `${d(P[2][k])}\\times${d(P[k][0])}`).join("+")}=${d(p31)}$` },
      { consigne: T`Donne la distribution invariante $\pi=(x\;\;y\;\;z)$, c'est-à-dire telle que $\pi P=\pi$ et $x+y+z=1$.`, cap: "markov", attendu: NU(pi.map(d).join(";")), indices: [T`Première colonne : $x=${d(P[0][0])}x+${d(P[1][0])}y+${d(P[2][0])}z$. Remplace $y+z$ par $1-x$.`], correction: T`Première colonne : $x=${d(P[0][0])}x+${d(P[1][0])}(y+z)=${d(P[0][0])}x+${d(P[1][0])}(1-x)$, donc $${d(qSub(Q(1), lam))}x=${d(P[1][0])}$ et $x=${d(pi[0])}$. Deuxième colonne : $y=${d(P[1][1])}y+${d(P[0][1])}(1-y)$, donc $${d(qSub(Q(1), lam))}y=${d(P[0][1])}$ et $y=${d(pi[1])}$. Enfin $z=1-x-y=${d(pi[2])}$ : $\pi=(${pi.map(d).join("\\;\\;")})$.` },
      { consigne: T`À long terme, sur une période de 200 jours, combien de jours de pluie peut-on prévoir ?`, cap: "markov", attendu: N(String(Math.round(200 * qN(pi[2]))), "fini", [er(String(Math.round(200 * qN(pi[0]))), "Ça, ce sont les jours de soleil.")]), indices: ["La distribution converge vers π."], correction: T`Les coefficients de $P$ sont tous strictement positifs : la distribution converge vers $\pi$. À long terme, il pleut avec une probabilité proche de $${d(pi[2])}$ : $200\times${d(pi[2])}=${Math.round(200 * qN(pi[2]))}$ jours.` }
    ]
  };
});

/* 54. Une suite de nombres complexes : module géométrique, seuil, argument */
pbT("x-suite-complexe", "Une spirale de points", ["texp"], "Nombres complexes, suites, forme exponentielle", ["complexes-module", "complexes-algebrique"], r => {
  const [re, im, th3, th3f, argT] = r.choix([[1, 1, T`\frac{3\pi}{4}`, T`\frac{\pi}{4}`, T`\frac{\pi}{4}`], [-1, 1, T`\frac{\pi}{4}`, T`\frac{9\pi}{4}`, T`\frac{3\pi}{4}`], [1, -1, T`-\frac{3\pi}{4}`, T`-\frac{\pi}{4}`, T`-\frac{\pi}{4}`]]);
  const z0 = r.choix([4, 8, 16]), nS = Math.floor(Math.log(100 * z0) / Math.log(Math.SQRT2)) + 1;
  const w = T`\frac{${cpxT(re, im)}}{2}`;
  return {
    contexte: T`On définit $z_0=${z0}$ et, pour tout entier naturel $n$, $z_{n+1}=${w}\,z_n$. On note $M_n$ le point d'affixe $z_n$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $z_1$ sous forme algébrique.`, cap: "complexes-algebrique", attendu: CX(cpxT(z0 * re / 2, z0 * im / 2), [], { forme: "algebrique" }), indices: [T`$${z0}\times${w}$`], correction: T`$z_1=${w}\times${z0}=${z0 / 2}(${cpxT(re, im)})=${cpxT(z0 * re / 2, z0 * im / 2)}$` },
      { consigne: T`Quel est le module de $${w}$ ?`, cap: "complexes-module", attendu: RE(T`\frac{\sqrt{2}}{2}`, [er(T`\frac{1}{2}`, T`$|${cpxT(re, im)}|=\sqrt{2}$, puis on divise par 2.`)]), indices: [T`$|${cpxT(re, im)}|=\sqrt{${par(re)}^2+${par(im)}^2}$`], correction: T`$|${cpxT(re, im)}|=\sqrt{${par(re)}^2+${par(im)}^2}=\sqrt{2}$, donc $\left|${w}\right|=\frac{\sqrt{2}}{2}$. À chaque étape, le module est multiplié par $\frac{\sqrt{2}}{2}$ : $|z_n|=${z0}\left(\frac{\sqrt{2}}{2}\right)^n$, suite géométrique.` },
      { consigne: T`Quelle est la limite de $|z_n|$ ?`, cap: "complexes-module", attendu: LIM("0", [er("+\\infty", T`La raison $\frac{\sqrt{2}}{2}$ est comprise entre 0 et 1.`)]), indices: [T`Suite géométrique de raison $\frac{\sqrt{2}}{2}\approx0{,}71$.`], correction: T`$0<\frac{\sqrt{2}}{2}<1$ : $|z_n|\to0$, les points $M_n$ s'enroulent vers l'origine.` },
      { consigne: T`À partir de quel rang $n$ a-t-on $OM_n<0{,}01$ ?`, cap: "complexes-module", attendu: N(String(nS), "fini", [er(String(nS - 1), T`Au rang ${nS - 1}, la distance dépasse encore 0,01.`)]), indices: [T`$${z0}\left(\frac{\sqrt{2}}{2}\right)^n<0{,}01\iff n>\frac{\ln(${100 * z0})}{\ln\sqrt{2}}$`], correction: T`$OM_n=|z_n|=\frac{${z0}}{\left(\sqrt2\right)^n}$, donc $OM_n<0{,}01\iff\left(\sqrt2\right)^n>${100 * z0}\iff n>\frac{\ln ${100 * z0}}{\ln\sqrt{2}}$. Or $\frac{\ln ${100 * z0}}{\ln\sqrt{2}}\approx${arr(Math.log(100 * z0) / Math.log(Math.SQRT2), 2)}$ : à partir de $n=${nS}$.` },
      { consigne: T`Donne un argument de $z_3$ dans $]-\pi\,;\pi]$.`, cap: "complexes-module", attendu: RE(th3, [er(th3f, T`Multiplie l'argument de $${w}$ par 3, puis ramène le résultat dans $]-\pi\,;\pi]$.`)].filter(e => e.valeur !== th3), { forme: undefined }), indices: [T`$\arg z_3=\arg z_0+3\arg\left(${w}\right)$ et $\arg z_0=0$.`], correction: T`$z_0>0$, donc $\arg z_0=0$. Un argument de $${w}$ est $${argT}$ : un argument de $z_3$ est $3\times${im < 0 ? T`\left(${argT}\right)` : argT}=${re < 0 ? T`\frac{9\pi}{4}=\frac{\pi}{4}+2\pi$, soit $\frac{\pi}{4}$ dans $]-\pi\,;\pi]` : th3}$.` }
    ]
  };
});

/* 55. Complémentaires : un parc de vélos (suite arithmético-géométrique, seuil par le logarithme) */
pbT("c-velos", "Un parc de vélos en libre-service", ["tcomp"], "Suites, limite, logarithme", ["suites-modeles", "limites-suites", "logarithme"], r => {
  const [q, qT, L] = r.choix([[.9, T`0{,}9`, 300], [.9, T`0{,}9`, 500], [.8, T`0{,}8`, 200], [.8, T`0{,}8`, 250], [.95, T`0{,}95`, 600], [.95, T`0{,}95`, 800]]);
  const b = Math.round(L * (1 - q)), D = Math.round(L * r.choix([.4, .6])), u0 = L - D, S = L - Math.round(D * r.choix([.1, .2])), t = (L - S) / D, tQ = texDec(Q(L - S, D));
  const nS = Math.floor(Math.log(t) / Math.log(q)) + 1, u1 = Math.round(q * u0 + b), pct = Math.round(100 * (1 - q));
  return {
    contexte: T`Une ville met en service ${u0} vélos en libre-service en 2027. Chaque année, $${pct}\,\%$ des vélos sont retirés car usés, et la ville achète ${b} vélos neufs. On note $u_n$ le nombre de vélos en $2027+n$ : $u_0=${u0}$ et $u_{n+1}=${qT}u_n+${b}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $u_1$.`, cap: "suites-modeles", attendu: N(String(u1)), indices: [T`$${qT}\times${u0}+${b}$`], correction: T`$u_1=${u1}$` },
      { consigne: T`On pose $v_n=u_n-${L}$. Montre que $(v_n)$ est géométrique : quelle est sa raison ?`, cap: "suites-modeles", attendu: N(qT, "fini", [er(String(b), T`La raison est le nombre qui multiplie $v_n$, pas celui qu'on ajoute.`)]), indices: [T`$v_{n+1}=${qT}u_n+${b}-${L}=${qT}\left(u_n-${L}\right)$`], correction: T`$v_{n+1}=u_{n+1}-${L}=${qT}u_n+${b}-${L}=${qT}u_n-${L - b}=${qT}\left(u_n-${L}\right)=${qT}v_n$ : raison $${qT}$, premier terme $v_0=${-D}$.` },
      { consigne: T`Quelle est l'expression de $u_n$ ?`, cap: "suites-modeles", attendu: qcm(r, T`$u_n=${L}-${D}\times${qT}^n$`, [[T`$u_n=${L}+${D}\times${qT}^n$`, T`$v_0=u_0-${L}$ est négatif.`], [T`$u_n=${u0}\times${qT}^n+${b}$`, "La suite u n'est pas géométrique : c'est v qui l'est."]]), indices: [T`$v_n=v_0\times${qT}^n$ et $u_n=v_n+${L}$.`], correction: T`$v_n=-${D}\times${qT}^n$ et $u_n=v_n+${L}$, donc $u_n=${L}-${D}\times${qT}^n$.` },
      { consigne: T`Quelle est la limite de $(u_n)$ ?`, cap: "limites-suites", attendu: LIM(String(L), [er("+\\infty", T`$${qT}^n\to0$.`)]), indices: [T`$0<${qT}<1$`], correction: T`$${qT}^n\to0$ donc $u_n\to${L}$ : le parc se stabilise vers ${L} vélos.` },
      { consigne: T`À partir de quel rang $n$ le parc compte-t-il plus de ${S} vélos ?`, cap: "logarithme", attendu: N(String(nS), "fini", [er(String(nS - 1), "Arrondis à l'entier supérieur : n doit dépasser la valeur trouvée.")]), indices: [T`$${L}-${D}\times${qT}^n>${S}\iff ${qT}^n<${tQ}$, puis le logarithme (attention, $\ln ${qT}<0$).`], correction: T`$${L}-${D}\times${qT}^n>${S}\iff${qT}^n<${tQ}\iff n\ln ${qT}<\ln ${tQ}\iff n>\frac{\ln ${tQ}}{\ln ${qT}}$ (le sens change, car $\ln ${qT}<0$). Or $\frac{\ln ${tQ}}{\ln ${qT}}\approx${arr(Math.log(t) / Math.log(q), 2)}$ : $n=${nS}$, soit en $${2027 + nS}$.` }
    ]
  };
});

/* 56. Complémentaires : une fonction de demande (exponentielle, primitive, valeur moyenne) */
pbT("c-demande", "La demande d'un produit", ["tcomp"], "Exponentielle, dérivée, primitive, valeur moyenne", ["derivee-composee", "primitives", "integrales"], r => {
  const [a, b, k, kT] = r.choix([[10, 10, .2, T`0{,}2`], [10, 20, .2, T`0{,}2`], [20, 20, .2, T`0{,}2`], [20, 40, .2, T`0{,}2`], [20, 20, .25, T`0{,}25`], [20, 40, .25, T`0{,}25`]]);
  const xs = Math.round(1 / k - b / a), ak = Math.round(a * k), c0 = Math.round(a - k * b), A1 = Math.round(a / k), B1 = Math.round(b / k + a / (k * k));
  const f = x => (a * x + b) * Math.exp(-k * x), F = x => -(A1 * x + B1) * Math.exp(-k * x), [x1, x2] = r.choix([[2, 10], [4, 12], [5, 15]]), moy = (F(x2) - F(x1)) / (x2 - x1);
  const kx = texDec(Q(Math.round(k * xs * 100), 100));
  return {
    contexte: T`Pour un prix de $x$ euros ($0\leqslant x\leqslant20$), la demande d'un produit est $f(x)=(${a}x+${b})e^{-${kT}x}$, en milliers d'unités.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $f'(x)$.`, cap: "derivee-composee", attendu: FN(T`(${texPoly({ 1: -ak, 0: c0 })})e^{-${kT}x}`, [er(T`${a}e^{-${kT}x}`, "Dérivée d'un produit : (uv)' = u'v + uv'.")], { prefixe: "f'(x)=", points: [0, 1, 2, 3] }), indices: [T`$(uv)'=u'v+uv'$ avec $u=${a}x+${b}$ et $v=e^{-${kT}x}$.`], correction: T`$f'(x)=${a}e^{-${kT}x}-${kT}(${a}x+${b})e^{-${kT}x}=(${texPoly({ 1: -ak, 0: c0 })})e^{-${kT}x}$` },
      { consigne: T`Pour quel prix la demande est-elle maximale ?`, cap: "derivee-composee", attendu: N(String(xs)), indices: [T`$e^{-${kT}x}>0$ : $f'(x)$ a le signe de $${texPoly({ 1: -ak, 0: c0 })}$.`], correction: T`$${texPoly({ 1: -ak, 0: c0 })}=0\iff x=${xs}$. $f'(x)>0$ avant et $f'(x)<0$ après : la demande est maximale pour ${xs} euros.` },
      { consigne: T`Quelle est cette demande maximale ? Valeur exacte, en milliers.`, cap: "derivee-composee", attendu: RE(T`${a * xs + b}e^{-${kx}}`, [er(String(a * xs + b), "N'oublie pas le facteur exponentiel.")]), indices: [T`Calcule $f(${xs})$.`], correction: T`$f(${xs})=${a * xs + b}e^{-${kx}}\approx${arr(f(xs), 2)}$ milliers.` },
      { consigne: T`Une primitive de $f$ sur $[0\,;20]$ est :`, cap: "primitives", attendu: qcm(r, T`$F(x)=(-${A1}x-${B1})e^{-${kT}x}$`, [[T`$F(x)=(${A1}x+${B1})e^{-${kT}x}$`, "Dérive : le signe ne convient pas."], [T`$F(x)=(-${A1}x-${Math.round(b / k)})e^{-${kT}x}$`, T`Dérive : il manque un terme constant.`]]), indices: ["Dérive chaque proposition et compare avec f."], correction: T`$F'(x)=-${A1}e^{-${kT}x}+${kT}(${A1}x+${B1})e^{-${kT}x}=(${a}x+${b})e^{-${kT}x}$` },
      { consigne: T`Quelle est la demande moyenne quand le prix varie entre ${x1} et ${x2} euros ? Arrondis au centième (en milliers).`, cap: "integrales", attendu: N(arr(moy, 2), "fini", [er(arr(F(x2) - F(x1), 2), T`La valeur moyenne est $\frac{1}{${x2 - x1}}\int_{${x1}}^{${x2}}f$.`)]), indices: [T`$\frac{1}{${x2}-${x1}}\left(F(${x2})-F(${x1})\right)$`], correction: T`$F(${x2})=-${A1 * x2 + B1}e^{-${texDec(Q(Math.round(k * x2 * 100), 100))}}$ et $F(${x1})=-${A1 * x1 + B1}e^{-${texDec(Q(Math.round(k * x1 * 100), 100))}}$. Valeur moyenne : $\frac{F(${x2})-F(${x1})}{${x2 - x1}}\approx${arr(moy, 2)}$ milliers d'unités.` }
    ]
  };
});

/* 57. Complémentaires : attendre le bus (loi uniforme, binomiale, géométrique) */
pbT("c-attente", "Attendre le bus", ["tcomp"], "Loi uniforme, loi binomiale, loi géométrique", ["lois-densite", "loi-binomiale", "lois-discretes"], r => {
  const [Tm, p] = r.choix([[20, Q(1, 4)], [20, Q(1, 5)], [20, Q(2, 5)], [15, Q(1, 3)], [15, Q(1, 5)], [12, Q(1, 4)], [12, Q(1, 3)]]);
  const m = Math.round(Tm * (1 - qN(p))), n = qN(p) > .3 ? 10 : r.choix([10, 20]), d = texDec,   // P(Y ≥ 1) ne s'arrondit jamais à 1
    pq = qSub(Q(1), p);
  const p3 = qMul(qMul(pq, pq), p), au1 = 1 - Math.pow(qN(pq), n);
  return {
    contexte: T`Un bus passe toutes les ${Tm} minutes. Léa arrive à l'arrêt au hasard : son temps d'attente $X$, en minutes, suit la loi uniforme sur $[0\,;${Tm}]$. Elle prend ce bus tous les jours, et les attentes d'un jour à l'autre sont indépendantes.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $P(X\leqslant${m})$.`, cap: "lois-densite", attendu: N(texQ(Q(m, Tm)), "fini", [er(texQ(p), T`Ça, c'est $P(X>${m})$.`)]), indices: [T`Loi uniforme : $P(X\leqslant t)=\frac{t}{${Tm}}$.`], correction: T`$P(X\leqslant${m})=\frac{${m}}{${Tm}}=${texQ(Q(m, Tm))}$` },
      { consigne: T`Quel est le temps d'attente moyen ?`, cap: "lois-densite", attendu: N(d(Q(Tm, 2))), indices: [T`$E(X)=\frac{a+b}{2}$`], correction: T`$E(X)=\frac{0+${Tm}}{2}=${d(Q(Tm, 2))}$ minutes.` },
      { consigne: T`Sur ${n} jours, on note $Y$ le nombre de jours où Léa attend plus de ${m} minutes. Calcule $P(Y\geqslant1)$, arrondi au millième.`, cap: "loi-binomiale", attendu: N(arr(au1, 3), "fini", [er(arr(1 - au1, 3), T`Ça, c'est $P(Y=0)$.`)]), indices: [T`$Y$ suit la loi binomiale $\mathcal{B}(${n}\,;${texQ(p)})$ ; $P(Y\geqslant1)=1-P(Y=0)$.`], correction: T`Chaque jour, $P(X>${m})=${texQ(p)}$, et les ${n} jours sont indépendants : $Y$ suit la loi binomiale $\mathcal{B}\left(${n}\,;${texQ(p)}\right)$. $P(Y\geqslant1)=1-P(Y=0)=1-\left(${texQ(pq)}\right)^{${n}}\approx${arr(au1, 3)}$` },
      { consigne: T`On note $Z$ le rang du premier jour où Léa attend plus de ${m} minutes. Calcule $P(Z=3)$, valeur exacte.`, cap: "lois-discretes", attendu: N(texQ(p3), "fini", [er(texQ(qMul(qMul(p, p), pq)), "Il faut deux échecs puis un succès : (1 − p)² × p.")]), indices: [T`$Z$ suit la loi géométrique de paramètre $${texQ(p)}$ : $P(Z=k)=(1-p)^{k-1}p$.`], correction: T`Il faut deux jours d'attente d'au plus ${m} minutes, puis un jour d'attente de plus de ${m} minutes : $P(Z=3)=\left(${texQ(pq)}\right)^2\times${texQ(p)}=${texQ(p3)}$` },
      { consigne: T`En moyenne, au bout de combien de jours Léa attend-elle plus de ${m} minutes pour la première fois ?`, cap: "lois-discretes", attendu: N(texQ(qDiv(Q(1), p))), indices: [T`Loi géométrique : $E(Z)=\frac{1}{p}$.`], correction: T`$E(Z)=\frac{1}{${texQ(p)}}=${texQ(qDiv(Q(1), p))}$ jours.` }
    ]
  };
});

/* 58. Complémentaires : ln(x) + a/x (minimum, convexité, primitive, valeur moyenne) */
pbT("c-ln-moyenne", "Un logarithme et un quotient", ["tcomp"], "Logarithme, convexité, primitive, valeur moyenne", ["logarithme", "convexite", "integrales"], r => {
  const a = r.ent(2, 6);
  return {
    contexte: T`On considère la fonction $f$ définie sur $]0\,;+\infty[$ par $f(x)=\ln x+\dfrac{${a}}{x}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $f'(x)$ sous la forme d'un seul quotient.`, cap: "logarithme", attendu: FN(T`\frac{x-${a}}{x^2}`, [er(T`\frac{x+${a}}{x^2}`, T`La dérivée de $\frac{${a}}{x}$ est $-\frac{${a}}{x^2}$.`)], { prefixe: "f'(x)=", points: [1, 2, 3, 5] }), indices: [T`$(\ln x)'=\frac{1}{x}$ et $\left(\frac{1}{x}\right)'=-\frac{1}{x^2}$.`], correction: T`$f'(x)=\frac{1}{x}-\frac{${a}}{x^2}=\frac{x-${a}}{x^2}$` },
      { consigne: T`Quel est le minimum de $f$ ? Valeur exacte.`, cap: "logarithme", attendu: RE(T`\ln(${a})+1`, [er(T`\ln(${a})`, T`$\frac{${a}}{${a}}=1$ s'ajoute.`)]), indices: [T`$f'$ est négative avant $${a}$ et positive après.`], correction: T`$x^2>0$ : $f'(x)$ a le signe de $x-${a}$, négatif sur $]0\,;${a}[$ et positif ensuite. Le minimum est atteint en $x=${a}$ : $f(${a})=\ln ${a}+\frac{${a}}{${a}}=\ln ${a}+1$.` },
      { consigne: T`On admet que $f''(x)=\dfrac{${2 * a}-x}{x^3}$. Alors $f$ est :`, cap: "convexite", attendu: qcm(r, T`convexe sur $]0\,;${2 * a}]$ et concave sur $[${2 * a}\,;+\infty[$`, [[T`concave sur $]0\,;${2 * a}]$ et convexe sur $[${2 * a}\,;+\infty[$`, T`Pour $x<${2 * a}$, $f''(x)>0$ : $f$ est convexe.`], [T`convexe sur $]0\,;${a}]$ et concave sur $[${a}\,;+\infty[$`, T`$${a}$ annule $f'$, pas $f''$.`]]), indices: [T`Signe de $${2 * a}-x$ (car $x^3>0$).`], correction: T`$f''(x)>0$ sur $]0\,;${2 * a}[$ et $f''(x)<0$ ensuite : point d'inflexion d'abscisse $${2 * a}$.` },
      { consigne: T`Une primitive de $f$ sur $]0\,;+\infty[$ est :`, cap: "integrales", attendu: qcm(r, T`$F(x)=(x+${a})\ln x-x$`, [[T`$F(x)=(x+${a})\ln x$`, T`Dérive : $\ln x+\frac{x+${a}}{x}=\ln x+1+\frac{${a}}{x}$, il y a 1 de trop.`], [T`$F(x)=\frac{1}{x}-\frac{${a}}{x^2}$`, "Ça, c'est la dérivée de f, pas une primitive."]]), indices: ["Dérive chaque proposition."], correction: T`$F'(x)=\ln x+\frac{x+${a}}{x}-1=\ln x+\frac{${a}}{x}=f(x)$` },
      { consigne: T`Calcule la valeur moyenne de $f$ sur $[1\,;e]$. Valeur exacte.`, cap: "integrales", attendu: RE(T`\frac{${a + 1}}{e-1}`, [er(String(a + 1), T`On divise l'intégrale par la longueur $e-1$.`)]), indices: [T`$\frac{1}{e-1}\left(F(e)-F(1)\right)$ avec $\ln e=1$ et $\ln1=0$.`], correction: T`$F(e)=e+${a}-e=${a}$ et $F(1)=-1$ : valeur moyenne $\frac{${a + 1}}{e-1}\approx${arr((a + 1) / (Math.E - 1), 2)}$.` }
    ]
  };
});

Object.entries({ "x-bassins": "matrices", "x-larves": "matrices", "x-suite-pgcd": "arithmetique", "x-cubes": "arithmetique", "x-meteo": "matrices", "x-suite-complexe": "complexes", "c-velos": "suites", "c-demande": "fonctions", "c-attente": "probas", "c-ln-moyenne": "fonctions" })
  .forEach(([id, f]) => { const p = PROBLEMES.find(x => x.id === id); if (p) p.famille = f; });

/* ===================== Options : d'après les annales du bac S 2018 (APMEP) =====================
   Exercices de spécialité (Fibonacci, équations de Pell, nombres parfaits), exercices communs (complexes,
   refroidissement, loi exponentielle, suite définie avec une racine) ; énoncés et nombres propres à Tremplin. */

/* 59. Fibonacci et matrices */
pbT("x-fibonacci", "Fibonacci et matrices", ["texp"], "Matrices, PGCD, divisibilité", ["matrices", "pgcd-bezout", "premiers"], r => {
  const fib = [0, 1]; for (let i = 2; i < 30; i++) fib.push(fib[i - 1] + fib[i - 2]);
  const k = r.choix([3, 4, 5]), m = r.choix([10, 12, 15]), nC = r.choix([5, 6, 7, 8]), [nc, bon, faux1, faux2, msg1] = r.choix([
    [15, T`$a_3=2$ et $a_5=5$ divisent $a_{15}$`, T`$a_{15}$ est divisible par 15`, T`$15$ n'est pas premier, donc $a_{15}$ non plus, sans autre argument`, T`C'est faux : $a_{15}=610=15\times40+10$.`],
    [21, T`$a_3=2$ et $a_7=13$ divisent $a_{21}$`, T`$a_{21}$ est divisible par 21`, T`$21$ n'est pas premier, donc $a_{21}$ non plus, sans autre argument`, T`C'est faux : $a_{21}=10946=21\times521+5$.`],
    [25, T`$a_5=5$ divise $a_{25}$`, T`$a_{25}$ est pair`, T`$25$ n'est pas premier, donc $a_{25}$ non plus, sans autre argument`, T`C'est faux : $a_{25}=75025$ est impair.`]]);
  return {
    contexte: T`La suite de Fibonacci est définie par $a_0=0$, $a_1=1$ et $a_{n+2}=a_{n+1}+a_n$. On pose $F=\begin{pmatrix}1&1\\1&0\end{pmatrix}$ et on admet que, pour tout $n\geqslant1$, $F^n=\begin{pmatrix}a_{n+1}&a_n\\a_n&a_{n-1}\end{pmatrix}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $F^{${k}}$.`, cap: "matrices", attendu: NU(`${fib[k + 1]};${fib[k]};${fib[k]};${fib[k - 1]}`, [er(`${fib[k]};${fib[k - 1]};${fib[k - 1]};${fib[k - 2]}`, T`Ça, c'est $F^{${k - 1}}$.`)], { matrice: 2, prefixe: `F^${k}=` }), indices: [T`$F^2=\begin{pmatrix}2&1\\1&1\end{pmatrix}$, puis multiplie par $F$.`], correction: T`On multiplie par $F$ de proche en proche, ou on utilise la formule admise avec $a_{${k + 1}}=${fib[k + 1]}$, $a_{${k}}=${fib[k]}$ et $a_{${k - 1}}=${fib[k - 1]}$ : $F^{${k}}=${texMatrice(`${fib[k + 1]};${fib[k]};${fib[k]};${fib[k - 1]}`, 2)}$` },
      { consigne: T`Calcule $a_{${m}}$.`, cap: "matrices", attendu: N(String(fib[m]), "fini", [er(String(fib[m + 1]), T`Ça, c'est $a_{${m + 1}}$ : $a_0=0$.`)]), indices: ["Calcule les termes de proche en proche."], correction: T`Termes successifs à partir de $a_0$ : ${fib.slice(0, m + 1).join(" ; ")}. Donc $a_{${m}}=${fib[m]}$.` },
      { consigne: T`Le déterminant de $\begin{pmatrix}x&y\\z&t\end{pmatrix}$ est le nombre $xt-yz$. On admet que $\det\left(F^n\right)=(\det F)^n$. Calcule $a_{${nC + 1}}a_{${nC - 1}}-a_{${nC}}^2$.`, cap: "matrices", attendu: N(String((-1) ** nC), "fini", [er(String(-((-1) ** nC)), T`$\det F=-1$ et $n=${nC}$.`)]), indices: [T`$\det F=1\times0-1\times1=-1$.`], correction: T`$a_{${nC + 1}}a_{${nC - 1}}-a_{${nC}}^2=\det\left(F^{${nC}}\right)=(-1)^{${nC}}=${(-1) ** nC}$ ; on vérifie : $${fib[nC + 1]}\times${fib[nC - 1]}-${fib[nC]}^2=${(-1) ** nC}$.` },
      { consigne: T`Déduis-en $\mathrm{PGCD}\left(a_{${m}}\,;a_{${m + 1}}\right)$.`, cap: "pgcd-bezout", attendu: N("1"), indices: [T`$a_{n+1}a_{n-1}-a_n^2=\pm1$ : c'est une relation de Bézout entre $a_{n+1}$ et $a_n$.`], correction: T`Un diviseur commun de $a_n$ et $a_{n+1}$ divise $a_{n+1}a_{n-1}-a_n^2=\pm1$ : $\mathrm{PGCD}=1$, deux termes consécutifs sont premiers entre eux.` },
      { consigne: T`On admet que $a_p$ divise $a_{np}$. Pourquoi $a_{${nc}}$ n'est-il pas premier ?`, cap: "premiers", attendu: qcm(r, bon, [[faux1, msg1], [faux2, T`Ce n'est pas une preuve : $4$ n'est pas premier, et pourtant $a_4=3$ est premier. Il faut un diviseur.`]]), indices: [T`Écris $${nc}$ comme un produit et utilise la propriété.`], correction: T`${bon} : $a_{${nc}}=${fib[nc]}$ a un diviseur différent de 1 et de lui-même.` }
    ]
  };
});

/* 60. Équation de Pell-Fermat et matrices */
pbT("x-pell", "L'équation x² − dy² = 1", ["texp"], "Arithmétique, matrices", ["congruences", "matrices"], r => {
  const [dd, x1, y1] = r.choix([[2, 3, 2], [3, 2, 1], [8, 3, 1], [5, 9, 4], [6, 5, 2]]);
  const A = [x1, dd * y1, y1, x1], s2 = [x1 * x1 + dd * y1 * y1, 2 * x1 * y1], s3 = [x1 * s2[0] + dd * y1 * s2[1], y1 * s2[0] + x1 * s2[1]];
  const xpT = (monoT(x1, "x") + monoT(dd * y1, "y")).slice(1), ypT = (monoT(y1, "x") + monoT(x1, "y")).slice(1);
  return {
    contexte: T`On cherche les couples d'entiers naturels $(x\,;y)$ tels que $x^2-${dd}y^2=1$. On pose $A=${texMatrice(A.join(";"), 2)}$ et, pour un couple $(x\,;y)$, on calcule $\begin{pmatrix}x'\\y'\end{pmatrix}=A\begin{pmatrix}x\\y\end{pmatrix}$.`,
    aide: "",
    questions: [
      { consigne: T`Donne la solution $(x\,;y)$ avec $y\geqslant1$ le plus petit possible.`, cap: "congruences", attendu: NU(`${x1};${y1}`), indices: [T`Essaie $y=1$, $2$, … : $${dd}y^2+1$ doit être un carré.`], correction: T`$${x1}^2-${dd}\times${y1}^2=${x1 * x1}-${dd * y1 * y1}=1$` },
      { consigne: T`Calcule $x'^2-${dd}y'^2$ en fonction de $x^2-${dd}y^2$.`, cap: "matrices", attendu: qcm(r, T`$x'^2-${dd}y'^2=x^2-${dd}y^2$`, [[T`$x'^2-${dd}y'^2=${x1}\left(x^2-${dd}y^2\right)$`, "Développe vraiment : les termes croisés s'annulent."], [T`$x'^2-${dd}y'^2=\left(x^2-${dd}y^2\right)^2$`, "Développe vraiment : les termes croisés s'annulent."]]), indices: [T`$x'=${xpT}$, $y'=${ypT}$.`], correction: T`$x'^2-${dd}y'^2=(${xpT})^2-${dd}(${ypT})^2=(${x1 * x1}-${dd * y1 * y1})x^2+(${2 * x1 * dd * y1}-${2 * x1 * dd * y1})xy+(${(dd * y1) ** 2}-${dd * x1 * x1})y^2=x^2-${dd}y^2$ : $A$ transforme une solution en solution.` },
      { consigne: T`Applique $A$ à la solution trouvée à la question 1 : quelle solution obtiens-tu ?`, cap: "matrices", attendu: NU(`${s2[0]};${s2[1]}`, [er(`${s2[1]};${s2[0]}`, "Dans l'ordre : x' puis y'.")]), indices: [T`$x'=${x1}\times${x1}+${dd * y1}\times${y1}$ et $y'=${y1}\times${x1}+${x1}\times${y1}$.`], correction: T`$x'=${x1 * x1}+${dd * y1 * y1}=${s2[0]}$ et $y'=${x1 * y1}+${x1 * y1}=${s2[1]}$ : on obtient $(${s2[0]}\,;${s2[1]})$. On vérifie : $${s2[0]}^2-${dd}\times${s2[1]}^2=${s2[0] ** 2}-${dd * s2[1] ** 2}=1$.` },
      { consigne: T`Applique encore $A$ : donne la solution suivante.`, cap: "matrices", attendu: NU(`${s3[0]};${s3[1]}`), indices: [T`$A\begin{pmatrix}${s2[0]}\\${s2[1]}\end{pmatrix}$`], correction: T`$x'=${x1}\times${s2[0]}+${dd * y1}\times${s2[1]}=${s3[0]}$ et $y'=${y1}\times${s2[0]}+${x1}\times${s2[1]}=${s3[1]}$ : $(${s3[0]}\,;${s3[1]})$.` },
      { consigne: "L'équation a-t-elle une infinité de solutions ?", cap: "matrices", attendu: qcm(r, "oui : en appliquant A, x augmente strictement, on obtient des solutions toujours nouvelles", [["non : il n'y en a que trois", "Rien n'arrête la construction."], ["on ne peut pas savoir", "A donne toujours une nouvelle solution, plus grande."]]), indices: [T`$x'=${x1}x+${dd * y1}y>x$.`], correction: T`$x'>x$ : les solutions construites sont toutes distinctes, il y en a une infinité.` }
    ]
  };
});

/* 61. Rotation de centre O dans le plan complexe */
pbT("x-rotation", "Une rotation dans le plan complexe", ["texp"], "Nombres complexes, forme exponentielle, géométrie", ["complexes-module", "complexes-algebrique"], r => {
  const a = -r.ent(2, 5), b = r.ent(1, 3), c = r.ent(b + 1, 6);
  return {
    contexte: T`On pose $j=-\frac{1}{2}+\frac{\sqrt{3}}{2}i$. Les points $A$, $B$, $C$ ont pour affixes respectives $a=${a}$, $b=${b}$ et $c=${c}$ ; on note $A'$, $B'$, $C'$ les points d'affixes respectives $ja$, $jb$, $jc$.`,
    aide: "",
    questions: [
      { consigne: T`Quelle est la forme exponentielle de $j$ ?`, cap: "complexes-module", attendu: qcm(r, T`$e^{i\frac{2\pi}{3}}$`, [[T`$e^{i\frac{\pi}{3}}$`, T`$\cos\frac{\pi}{3}=\frac12$, mais la partie réelle de $j$ est $-\frac12$.`], [T`$e^{-i\frac{2\pi}{3}}$`, "La partie imaginaire de j est positive."]]), indices: [T`$|j|=1$ ; cherche $\theta$ avec $\cos\theta=-\frac12$ et $\sin\theta=\frac{\sqrt3}{2}$.`], correction: T`$|j|=\sqrt{\frac14+\frac34}=1$ et $j=e^{i\frac{2\pi}{3}}$.` },
      { consigne: T`Quel est le module de l'affixe de $B'$ ?`, cap: "complexes-module", attendu: N(String(b)), indices: [T`$|jb|=|j|\times|b|$`], correction: T`$|jb|=1\times${b}=${b}$ : $OB'=OB$.` },
      { consigne: T`Donne un argument de l'affixe de $A'$ dans $]-\pi\,;\pi]$.`, cap: "complexes-module", attendu: RE(T`-\frac{\pi}{3}`, [er(T`\frac{2\pi}{3}`, T`$a<0$ : $\arg a=\pi$, donc $\arg(ja)=\pi+\frac{2\pi}{3}$, à ramener.`)]), indices: [T`$\arg(ja)=\arg j+\arg a$ et $\arg(${a})=\pi$.`], correction: T`$\arg j+\arg a=\frac{2\pi}{3}+\pi=\frac{5\pi}{3}$ et $\frac{5\pi}{3}-2\pi=-\frac{\pi}{3}$ : $ja=${-a}e^{-i\frac{\pi}{3}}$.` },
      { consigne: T`Quelle est la distance $A'C'$ ?`, cap: "complexes-module", attendu: N(String(c - a)), indices: [T`$|jc-ja|=|j|\times|c-a|$`], correction: T`$A'C'=|j(c-a)|=|c-a|=${c - a}$ : la multiplication par $j$ conserve les distances.` },
      { consigne: T`Les points $A'$, $B'$, $C'$ sont-ils alignés ?`, cap: "complexes-algebrique", attendu: qcm(r, T`oui : $\frac{jc-jb}{ja-jb}=\frac{c-b}{a-b}$ est réel`, [["non : ils sont sur trois cercles différents", "Être sur des cercles différents n'empêche pas l'alignement."], ["on ne peut pas le savoir sans figure", "Le quotient des affixes suffit."]]), indices: [T`Calcule $\frac{z_{C'}-z_{B'}}{z_{A'}-z_{B'}}$.`], correction: T`$\frac{jc-jb}{ja-jb}=\frac{j(c-b)}{j(a-b)}=\frac{c-b}{a-b}=${texQ(Q(c - b, a - b))}$, qui est réel : $A'$, $B'$, $C'$ sont alignés, images de points alignés par la rotation de centre $O$ d'angle $\frac{2\pi}{3}$.` }
    ]
  };
});

/* 62. Somme de puissances de 1 + i et 1 − i */
pbT("x-somme-puissances", "Une somme de puissances", ["texp"], "Nombres complexes, forme exponentielle", ["complexes-module", "complexes-algebrique"], r => {
  const m = r.choix([3, 4, 5, 7, 8, 9]), S = Math.round(2 * Math.SQRT2 ** m * Math.cos(m * Math.PI / 4));
  return {
    contexte: T`Pour tout entier naturel $n$, on pose $S_n=(1+i)^n+(1-i)^n$.`,
    aide: "",
    questions: [
      { consigne: T`Quelle est la forme exponentielle de $1+i$ ?`, cap: "complexes-module", attendu: qcm(r, T`$\sqrt{2}\,e^{i\frac{\pi}{4}}$`, [[T`$2\,e^{i\frac{\pi}{4}}$`, T`$|1+i|=\sqrt{1+1}$.`], [T`$\sqrt{2}\,e^{i\frac{\pi}{2}}$`, T`$\cos\theta=\sin\theta=\frac{\sqrt2}{2}$ : $\theta=\frac{\pi}{4}$.`]]), indices: [T`Module $\sqrt{1^2+1^2}$, puis l'argument.`], correction: T`$1+i=\sqrt{2}e^{i\frac{\pi}{4}}$ et $1-i=\sqrt{2}e^{-i\frac{\pi}{4}}$.` },
      { consigne: T`Alors $S_n$ est égal à :`, cap: "complexes-module", attendu: qcm(r, T`$2\left(\sqrt{2}\right)^n\cos\left(\frac{n\pi}{4}\right)$`, [[T`$2\left(\sqrt{2}\right)^n\sin\left(\frac{n\pi}{4}\right)$`, T`$e^{i\theta}+e^{-i\theta}=2\cos\theta$.`], [T`$2^n\cos\left(\frac{n\pi}{4}\right)$`, T`Le module de $1+i$ est $\sqrt2$, pas 2.`]]), indices: [T`$e^{i\theta}+e^{-i\theta}=2\cos\theta$.`], correction: T`$S_n=\left(\sqrt2\right)^n\left(e^{i\frac{n\pi}{4}}+e^{-i\frac{n\pi}{4}}\right)=2\left(\sqrt2\right)^n\cos\frac{n\pi}{4}$` },
      { consigne: T`Calcule $S_{${m}}$.`, cap: "complexes-algebrique", attendu: N(String(S), "fini", S !== 0 ? [er(String(-S), "Attention au signe du cosinus.")] : []), indices: [T`$2\left(\sqrt2\right)^{${m}}\cos\frac{${m}\pi}{4}$`], correction: T`$S_{${m}}=2\left(\sqrt2\right)^{${m}}\cos\frac{${m}\pi}{4}=2\times${m % 2 ? T`${2 ** ((m - 1) / 2)}\sqrt2` : 2 ** (m / 2)}\times${{ 3: T`\left(-\frac{\sqrt2}{2}\right)`, 4: "(-1)", 5: T`\left(-\frac{\sqrt2}{2}\right)`, 7: T`\frac{\sqrt2}{2}`, 8: "1", 9: T`\frac{\sqrt2}{2}` }[m]}=${S}$` },
      { consigne: T`Affirmation : « $S_n$ est un réel pour tout entier $n$. »`, cap: "complexes-module", attendu: vraiFaux(true, T`$S_n$ est la somme de $z^n$ et de son conjugué : c'est $2\,\mathrm{Re}(z^n)$.`), indices: [T`$1-i=\overline{1+i}$`], correction: T`$(1-i)^n=\overline{(1+i)^n}$, donc $S_n=2\,\mathrm{Re}\left((1+i)^n\right)$ est réel.` },
      { consigne: T`Pour quels entiers $n$ a-t-on $S_n=0$ ?`, cap: "complexes-module", attendu: qcm(r, T`ceux qui s'écrivent $n=4k+2$, avec $k$ entier naturel`, [[T`aucun`, T`$S_2=(1+i)^2+(1-i)^2=2i-2i=0$.`], [T`les multiples de 4`, T`$\cos\frac{4k\pi}{4}=\cos(k\pi)=\pm1$.`]]), indices: [T`$\cos\frac{n\pi}{4}=0\iff\frac{n\pi}{4}=\frac{\pi}{2}+k\pi$.`], correction: T`$\frac{n\pi}{4}=\frac{\pi}{2}+k\pi\iff n=2+4k$, avec $k$ entier naturel puisque $n\geqslant0$ : il y a une infinité de tels entiers.` }
    ]
  };
});

/* 63. Nombres parfaits */
pbT("x-parfaits", "Des nombres parfaits", ["texp"], "Diviseurs, nombres premiers", ["premiers", "congruences"], r => {
  const [n, p] = r.choix([[2, 7], [4, 31], [6, 127]]), u = 2 ** n * p, [nf, uf] = r.choix([[3, 120], [5, 2016]]);
  return {
    contexte: T`Un entier est <b>parfait</b> si la somme de tous ses diviseurs positifs (lui compris) vaut le double de l'entier. On note $\sigma(N)$ cette somme. Pour $n\geqslant1$, on pose $p_n=2^{n+1}-1$ et $u_n=2^n\,p_n$.`,
    aide: "",
    questions: [
      n === 2   // σ(28) est demandé à la question 3
        ? { consigne: T`Calcule $\sigma(6)$. L'entier 6 est-il parfait ?`, cap: "premiers", attendu: N("12", "fini", [er("6", "Compte aussi 6 lui-même parmi les diviseurs.")]), indices: ["Diviseurs de 6 : 1, 2, 3, 6."], correction: T`$1+2+3+6=12=2\times6$ : 6 est parfait (c'est $u_1=2\times3$).` }
        : { consigne: T`Calcule $\sigma(28)$. L'entier 28 est-il parfait ?`, cap: "premiers", attendu: N("56", "fini", [er("28", "Compte aussi 28 lui-même parmi les diviseurs.")]), indices: ["Diviseurs de 28 : 1, 2, 4, 7, 14, 28."], correction: T`$1+2+4+7+14+28=56=2\times28$ : 28 est parfait (c'est $u_2=4\times7$).` },
      { consigne: T`Calcule $1+2+2^2+\dots+2^{${n}}$.`, cap: "premiers", attendu: N(String(2 ** (n + 1) - 1), "fini", [er(String(2 ** (n + 1)), T`Somme géométrique : $\frac{2^{${n + 1}}-1}{2-1}$.`)]), indices: [T`Somme des termes d'une suite géométrique de raison 2.`], correction: T`$\frac{2^{${n + 1}}-1}{2-1}=${2 ** (n + 1) - 1}$` },
      { consigne: T`On admet que le nombre $p_{${n}}$ est premier. Calcule $\sigma\left(u_{${n}}\right)$.`, cap: "premiers", attendu: N(String(2 * u), "fini", [er(String(2 ** (n + 1) - 1 + p), T`Les diviseurs sont les $2^k$, mais aussi les $2^k\times p_{${n}}$.`)]), indices: [T`$p_{${n}}=${p}$ et $u_{${n}}=2^{${n}}\times${p}$. Les diviseurs sont $2^k$ et $2^k\times${p}$ pour $0\leqslant k\leqslant${n}$ : $\sigma=(1+2+\dots+2^{${n}})(1+${p})$.`], correction: T`$p_{${n}}=${p}$ et $u_{${n}}=2^{${n}}\times${p}=${u}$. Les diviseurs de $u_{${n}}$ sont les $2^k$ et les $2^k\times${p}$, pour $0\leqslant k\leqslant${n}$ : $\sigma(${u})=(1+2+\dots+2^{${n}})(1+${p})=${2 ** (n + 1) - 1}\times${p + 1}=${2 * u}=2\times${u}$ : $${u}$ est parfait.` },
      { consigne: T`Dans le cas général, si $p_n$ est premier, $\sigma(u_n)$ vaut :`, cap: "premiers", attendu: qcm(r, T`$(2^{n+1}-1)(1+p_n)=2u_n$`, [[T`$2^{n+1}-1+p_n$`, T`Il manque les diviseurs $2^k\times p_n$ avec $k\geqslant1$.`], [T`$u_n+1$`, "C'est le cas d'un nombre premier, pas de uₙ."]]), indices: [T`$1+p_n=2^{n+1}$.`], correction: T`$\sigma(u_n)=(2^{n+1}-1)(1+p_n)=p_n\times2^{n+1}=2u_n$ : $u_n$ est parfait dès que $p_n$ est premier.` },
      { consigne: T`$u_{${nf}}=${uf}$ est-il parfait ?`, cap: "premiers", attendu: ouiNon(false, T`$p_{${nf}}=${2 ** (nf + 1) - 1}$ n'est pas premier ($${2 ** (nf + 1) - 1}=${nf === 3 ? "3\\times5" : "3^2\\times7"}$) et le calcul donne $\sigma(${uf})=${nf === 3 ? 360 : 6552}$, pas $${2 * uf}$.`), indices: [T`$p_{${nf}}=${2 ** (nf + 1) - 1}$ n'est pas premier : la question 4 ne permet pas de conclure. Calcule $\sigma$ avec $${uf}=${nf === 3 ? T`2^3\times3\times5` : T`2^5\times3^2\times7`}$.`], correction: T`$p_{${nf}}=${2 ** (nf + 1) - 1}$ n'est pas premier : la question 4 ne permet pas de conclure, il faut calculer. $${uf}=${nf === 3 ? T`2^3\times3\times5` : T`2^5\times3^2\times7`}$, donc $\sigma(${uf})=${nf === 3 ? T`(1+2+2^2+2^3)(1+3)(1+5)=15\times4\times6=360` : T`(1+\dots+2^5)(1+3+3^2)(1+7)=63\times13\times8=6552`}$. Or $2\times${uf}=${2 * uf}$ : $${uf}$ n'est pas parfait.` }
    ]
  };
});

/* 64. Un graphe orienté : vols à sens unique */
pbT("x-adjacence", "Des vols à sens unique", ["texp"], "Graphes orientés, matrice d'adjacence", ["graphes", "matrices"], r => {
  const S = ["A", "B", "C", "D", "E"]; let M;
  do { M = S.map((_, i) => S.map((_, j) => i !== j && r.ent(0, 9) < 4 ? 1 : 0)); }
  while (M.some(l => !l.some(x => x)) || S.some((_, j) => !M.some(l => l[j])) || M.flat().reduce((a, b) => a + b, 0) < 8 || M.flat().reduce((a, b) => a + b, 0) > 11 || !M.some((l, i) => l.some((x, j) => x && !M[j][i])));
  const mul = (X, Y) => X.map((l, i) => Y[0].map((_, j) => l.reduce((t, v, k) => t + v * Y[k][j], 0))), M2 = mul(M, M), M3 = mul(M2, M);
  const arcs = []; M.forEach((l, i) => l.forEach((x, j) => { if (x) arcs.push(`${S[i]}→${S[j]}`); }));
  const so = r.ent(0, 4), dsort = M[so].reduce((a, b) => a + b, 0), dent = M.reduce((t, l) => t + l[so], 0);
  const [i0, j0] = (() => { for (const [i, j] of r.melange(S.map((_, i) => S.map((_, j) => [i, j])).flat())) if (M[i][j] && !M[j][i]) return [i, j]; })();
  const reliees = X => S.map((_, i) => S.map((_, j) => [i, j])).flat().filter(([i, j]) => i !== j && X[i][j]);   // au moins un trajet
  const [i2, j2] = r.choix(reliees(M2)), [i3, j3] = r.choix(reliees(M3));
  const via = S.filter((_, k) => M[i2][k] && M[k][j2]).map(k => `${S[i2]}→${k}→${S[j2]}`);
  const via3 = S.map((x, k) => S.filter((_, l) => M[i3][k] && M[k][l] && M[l][j3]).map(y => `${S[i3]}→${x}→${y}→${S[j3]}`)).flat();
  return {
    contexte: T`Une petite compagnie aérienne relie cinq villes ${S.join(", ")} par des vols directs, certains dans un seul sens : ${arcs.join(", ")}. On modélise par un graphe orienté de matrice d'adjacence $M$ (sommets dans l'ordre alphabétique ; $m_{ij}=1$ s'il existe un vol de la ville $i$ vers la ville $j$).`,
    aide: "",
    questions: [
      { consigne: T`Combien de vols partent de ${S[so]} ? Combien y arrivent ? (Donne les deux nombres dans cet ordre.)`, cap: "graphes", attendu: NU(`${dsort};${dent}`, dsort !== dent ? [er(`${dent};${dsort}`, "Dans l'ordre : départs puis arrivées.")] : []), indices: [T`Départs : la ligne ${S[so]} de $M$ ; arrivées : la colonne ${S[so]}.`], correction: T`${dsort} vol${dsort > 1 ? "s partent" : " part"} de ${S[so]} (${S.filter((_, j) => M[so][j]).map(x => `${S[so]}→${x}`).join(", ")}) et ${dent} y arrive${dent > 1 ? "nt" : ""} (${S.filter((_, i) => M[i][so]).map(x => `${x}→${S[so]}`).join(", ")}).` },
      { consigne: T`La matrice $M$ est-elle symétrique ?`, cap: "graphes", attendu: qcm(r, T`Non : il existe un vol ${S[i0]}→${S[j0]} mais pas de vol ${S[j0]}→${S[i0]}`, [["Oui : la matrice d'un graphe est toujours symétrique", "Seulement pour un graphe non orienté."], ["On ne peut pas le savoir sans M²", "Il suffit de comparer mᵢⱼ et mⱼᵢ."]]), indices: [T`Compare $m_{ij}$ et $m_{ji}$.`], correction: T`$m_{${S[i0]}${S[j0]}}=1$ et $m_{${S[j0]}${S[i0]}}=0$ : $M$ n'est pas symétrique, le graphe est orienté.` },
      { consigne: T`Donne la première ligne de $M$ (celle de A), sous la forme d'une liste de 5 nombres.`, cap: "matrices", attendu: NU(M[0].join(";"), [er(M.map(l => l[0]).join(";"), "Ça, c'est la première colonne (les vols qui arrivent en A).")].filter(e => e.valeur !== M[0].join(";"))), indices: ["Un 1 en colonne j s'il existe un vol de A vers la j-ième ville."], correction: T`Depuis A, on peut aller à ${S.filter((_, j) => M[0][j]).join(", ")} : la première ligne est $(${M[0].join("\\;\\;")})$.` },
      { consigne: T`Combien de trajets en exactement deux vols mènent de ${S[i2]} à ${S[j2]} ?`, cap: "graphes", attendu: N(String(M2[i2][j2]), "fini", M2[i2][j2] !== M2[j2][i2] ? [er(String(M2[j2][i2]), "Ça, c'est dans l'autre sens.")] : []), indices: [T`Coefficient ligne ${S[i2]}, colonne ${S[j2]} de $M^2$ : les escales $k$ avec ${S[i2]}→$k$ et $k$→${S[j2]}.`], correction: T`$\left(M^2\right)_{${S[i2]}${S[j2]}}=${M2[i2][j2]}$ : ${via.join(", ")}.` },
      { consigne: T`À l'aide de la calculatrice, combien de trajets en exactement trois vols mènent de ${S[i3]} à ${S[j3]} ? (On peut passer plusieurs fois par une même ville.)`, cap: "graphes", attendu: N(String(M3[i3][j3]), "fini", M2[i3][j3] !== M3[i3][j3] ? [er(String(M2[i3][j3]), "Ça, c'est en deux vols : il faut M³.")] : []), indices: [T`Coefficient de $M^3$.`], correction: T`$\left(M^3\right)_{${S[i3]}${S[j3]}}=${M3[i3][j3]}$ : ${via3.join(", ")}.` }
    ]
  };
});

/* 65. Complémentaires : refroidissement d'un four (suite, puis équation différentielle) */
pbT("c-four", "Le refroidissement d'un four", ["tcomp"], "Suites, équation différentielle, valeur moyenne", ["suites-modeles", "equations-diff", "integrales"], r => {
  const [q, qT, k, kT] = r.choix([[.82, T`0{,}82`, .2, T`0{,}2`], [.8, T`0{,}8`, .25, T`0{,}25`], [.85, T`0{,}85`, .2, T`0{,}2`]]);
  const L = r.choix([20, 25]), T0 = 1000, b = texDec(Q(Math.round(L * (1 - q) * 100), 100)), Sc = r.choix([70, 100]), D = T0 - L;
  const rap = texDec(Q(D, Sc - L)), moy = L + D * (1 - Math.exp(-15 * k)) / (15 * k), T1 = q * T0 + L * (1 - q);
  return {
    contexte: T`Un four de céramiste est à $${T0}\,°$C quand on l'éteint ; la pièce est à $${L}\,°$C. <b>Modèle discret</b> : la température $T_n$ après $n$ heures vérifie $T_0=${T0}$ et $T_{n+1}=${qT}T_n+${b}$. <b>Modèle continu</b> : la température $f(t)$ vérifie $f'(t)=-${kT}f(t)+${texDec(Q(Math.round(k * L * 100), 100))}$ et $f(0)=${T0}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $T_1$.`, cap: "suites-modeles", attendu: N(texDec(Q(Math.round(T1 * 100), 100))), indices: [T`$${qT}\times${T0}+${b}$`], correction: T`$T_1=${texDec(Q(Math.round(T1 * 100), 100))}\,°$C` },
      { consigne: T`Quelle est l'expression de $T_n$ ?`, cap: "suites-modeles", attendu: qcm(r, T`$T_n=${D}\times${qT}^n+${L}$`, [[T`$T_n=${T0}\times${qT}^n+${L}$`, T`Vérifie $T_0$ : $(T_n-${L})$ est géométrique de premier terme $${D}$.`], [T`$T_n=${D}\times${qT}^n-${L}$`, "Vérifie avec n = 0."]]), indices: [T`$(T_n-${L})$ est géométrique de raison $${qT}$.`], correction: T`$T_{n+1}-${L}=${qT}T_n+${b}-${L}=${qT}\left(T_n-${L}\right)$ : $(T_n-${L})$ est géométrique de raison $${qT}$ et de premier terme $${T0}-${L}=${D}$. Donc $T_n=${D}\times${qT}^n+${L}$.` },
      { consigne: T`Résous l'équation différentielle : donne $f(t)$.`, cap: "equations-diff", attendu: FN(T`${D}e^{-${kT}t}+${L}`, [er(T`${T0}e^{-${kT}t}+${L}`, T`$f(0)=${T0}$ impose une constante égale à $${T0}-${L}$.`)], { lettre: "t", prefixe: "f(t)=", points: [0, 1, 2, 5] }), indices: [T`Solutions de $y'=ay+b$ : $Ce^{at}-\frac{b}{a}$, ici la solution constante vaut $${L}$.`], correction: T`$f(t)=Ce^{-${kT}t}+${L}$ et $f(0)=C+${L}=${T0}$ : $f(t)=${D}e^{-${kT}t}+${L}$.` },
      { consigne: T`Avec le modèle continu, au bout de combien d'heures la température descend-elle à $${Sc}\,°$C ? Valeur exacte.`, cap: "equations-diff", attendu: RE(T`\frac{\ln\left(${rap}\right)}{${kT}}`, [er(T`\ln\left(${rap}\right)`, T`N'oublie pas de diviser par $${kT}$.`)]), indices: [T`$${D}e^{-${kT}t}+${L}=${Sc}\iff e^{-${kT}t}=\frac{${Sc - L}}{${D}}$`], correction: T`$${D}e^{-${kT}t}+${L}=${Sc}\iff e^{-${kT}t}=\frac{${Sc - L}}{${D}}\iff-${kT}t=\ln\left(\frac{${Sc - L}}{${D}}\right)=-\ln\left(${rap}\right)\iff t=\frac{\ln\left(${rap}\right)}{${kT}}$. Or $\frac{\ln\left(${rap}\right)}{${kT}}\approx${arr(Math.log(D / (Sc - L)) / k, 1)}$ heures.` },
      { consigne: T`Quelle est la température moyenne du four pendant les 15 premières heures ? Arrondis au degré.`, cap: "integrales", attendu: N(String(Math.round(moy)), "fini", [er(String(Math.round(moy * 15)), "Divise l'intégrale par 15.")]), indices: [T`$\frac{1}{15}\int_0^{15}f(t)\,dt$, avec une primitive $-\frac{${D}}{${kT}}e^{-${kT}t}+${L}t$.`], correction: T`$\frac{1}{15}\left[-${Math.round(D / k)}e^{-${kT}t}+${L}t\right]_0^{15}=\frac{1}{15}\left(-${Math.round(D / k)}e^{-${texDec(Q(Math.round(k * 1500), 100))}}+${15 * L}+${Math.round(D / k)}\right)\approx${Math.round(moy)}\,°$C.` }
    ]
  };
});

/* 66. Complémentaires : attente aux caisses (loi exponentielle, probabilités totales, seuil binomial) */
pbT("c-caisses", "Passer en caisse", ["tcomp"], "Loi exponentielle, probabilités totales, loi binomiale", ["lois-densite", "loi-binomiale", "logarithme"], r => {
  const [lam, lT] = r.choix([[.2, T`0{,}2`], [.25, T`0{,}25`], [.15, T`0{,}15`]]), b = r.choix([5, 10]), [pg, pgT] = r.choix([[.01, T`0{,}01`], [.02, T`0{,}02`], [.05, T`0{,}05`]]);
  const p10 = Math.exp(-10 * lam), pa = arr(1 - p10, 2), pA = Number(pa.replace("{,}", ".")), pc = .6, cible = .7, xmin = Math.ceil(100 * (cible - pc) / (pA - pc) - 1e-9);
  const nS = Math.floor(Math.log(.5) / Math.log(1 - pg)) + 1;
  return {
    contexte: T`Dans un magasin, le temps d'attente $X$ (en minutes) à une borne automatique suit la loi exponentielle de paramètre $\lambda=${lT}$ : $P(X>t)=e^{-${lT}t}$.`,
    aide: "",
    questions: [
      { consigne: T`Quel est le temps d'attente moyen à une borne ?${lam === .15 ? " Arrondis au dixième de minute." : ""}`, cap: "lois-densite", attendu: N(texDec(Q(Math.round(1 / lam * 10), 10)), "fini", [er(lT, T`$E(X)=\frac{1}{\lambda}$.`)].concat(lam === .15 ? [er(T`\frac{20}{3}`, "C'est la valeur exacte : donne maintenant son arrondi au dixième.", "forme")] : [])), indices: [T`$E(X)=\frac{1}{\lambda}$`], correction: T`$E(X)=\frac{1}{${lT}}${lam === .15 ? T`\approx` : "="}${texDec(Q(Math.round(1 / lam * 10), 10))}$ minutes.` },
      { consigne: T`Calcule $P(X>10)$, arrondie au millième.`, cap: "lois-densite", attendu: N(arr(p10, 3), "fini", [er(arr(1 - p10, 3), T`Ça, c'est $P(X\leqslant10)$.`)]), indices: [T`$e^{-${lT}\times10}$`], correction: T`$P(X>10)=e^{-${texDec(Q(Math.round(lam * 100), 10))}}\approx${arr(p10, 3)}$` },
      { consigne: T`Un client attend déjà depuis ${b} minutes. Quelle est la probabilité qu'il attende encore plus de 10 minutes ? Arrondis au millième.`, cap: "lois-densite", attendu: N(arr(p10, 3), "fini", [er(arr(Math.exp(-(10 + b) * lam), 3), T`Il faut la probabilité conditionnelle $P_{X>${b}}(X>${b + 10})$.`)]), indices: [T`$P_{X>${b}}(X>${b + 10})=\frac{e^{-${lT}\times${b + 10}}}{e^{-${lT}\times${b}}}$`], correction: T`$P_{X>${b}}(X>${b + 10})=\frac{P(X>${b + 10})}{P(X>${b})}=\frac{e^{-${lT}\times${b + 10}}}{e^{-${lT}\times${b}}}=e^{-${lT}\times10}\approx${arr(p10, 3)}$ : la loi exponentielle est « sans mémoire ».` },
      { consigne: T`À une borne, $${Math.round(100 * pA)}\,\%$ des clients attendent moins de 10 minutes ; en caisse classique, seulement $60\,\%$. On note $x$ la proportion de clients qui passent aux bornes. Quel pourcentage minimal (entier) faut-il pour que plus de $70\,\%$ des clients attendent moins de 10 minutes ?`, cap: "loi-binomiale", attendu: N(String(xmin), "fini", [er(String(xmin - 1), "Arrondis au-dessus : l'inégalité doit être stricte.")]), indices: [T`Probabilités totales : $${pa}x+0{,}6(1-x)>0{,}7$.`], correction: T`$${pa}x+0{,}6(1-x)>0{,}7\iff${arr(pA - pc, 2)}x>0{,}1\iff x>\frac{0{,}1}{${arr(pA - pc, 2)}}$. Or $\frac{0{,}1}{${arr(pA - pc, 2)}}${lam === .25 ? "=" : T`\approx`}${arr(.1 / (pA - pc), 4)}$ : il faut au moins $${xmin}\,\%$.` },
      { consigne: T`Chaque passage en caisse donne une carte à gratter, qui est gagnante avec la probabilité $${pgT}$, indépendamment des autres. Combien de passages au minimum pour avoir plus d'une chance sur deux de gagner au moins une fois ?`, cap: "logarithme", attendu: N(String(nS), "fini", [er(String(nS - 1), "Il faut dépasser strictement 1/2 : arrondis au-dessus.")]), indices: [T`$1-(1-${pgT})^n>0{,}5\iff n>\frac{\ln 0{,}5}{\ln(1-${pgT})}$`], correction: T`La probabilité de gagner au moins une fois en $n$ passages est $1-${arr(1 - pg, 2)}^n$. $1-${arr(1 - pg, 2)}^n>0{,}5\iff${arr(1 - pg, 2)}^n<0{,}5\iff n>\frac{\ln0{,}5}{\ln${arr(1 - pg, 2)}}$ (le sens change, car $\ln${arr(1 - pg, 2)}<0$). Or $\frac{\ln0{,}5}{\ln${arr(1 - pg, 2)}}\approx${arr(Math.log(.5) / Math.log(1 - pg), 2)}$ : $${nS}$ passages.` }
    ]
  };
});

/* 67. Complémentaires : u(n+1) = e^a √u(n), avec un logarithme */
pbT("c-suite-racine-e", "Une suite et son logarithme", ["tcomp"], "Suites, logarithme, limite", ["suites-modeles", "logarithme", "limites-suites"], r => {
  const a = r.choix([1, 2]), eA = a === 1 ? "e" : "e^{2}", nS = Math.floor(Math.log2(2 * a / -Math.log(.99))) + 1;
  return {
    contexte: T`On considère la suite définie par $u_0=1$ et $u_{n+1}=${eA}\sqrt{u_n}$. On admet que $u_n>0$ pour tout $n$ et on pose $v_n=\ln(u_n)-${2 * a}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $u_1$. Valeur exacte.`, cap: "suites-modeles", attendu: RE(eA, [er("1", T`$u_1=${eA}\times\sqrt{1}$.`)]), indices: [T`$\sqrt1=1$`], correction: T`$u_1=${eA}$` },
      { consigne: T`Exprime $v_{n+1}$ en fonction de $v_n$ : $(v_n)$ est géométrique, de quelle raison ?`, cap: "logarithme", attendu: N(T`0{,}5`, "fini", [er("2", T`$\ln\sqrt{u}=\frac12\ln u$.`)]), indices: [T`$\ln(u_{n+1})=${a}+\frac12\ln(u_n)$.`], correction: T`$v_{n+1}=\ln\left(${eA}\sqrt{u_n}\right)-${2 * a}=${a}+\frac12\ln u_n-${2 * a}=\frac12\left(\ln u_n-${2 * a}\right)=\frac12v_n$` },
      { consigne: T`On note $q$ la raison de $(v_n)$. Quelle est l'expression de $u_n$ ?`, cap: "suites-modeles", attendu: qcm(r, T`$u_n=e^{${2 * a}-${2 * a}q^n}$`, [[T`$u_n=${2 * a}-${2 * a}q^n$`, T`Ça, c'est $\ln(u_n)$.`], [T`$u_n=e^{${2 * a}+${2 * a}q^n}$`, T`$v_0=\ln1-${2 * a}=-${2 * a}$.`]]), indices: [T`$v_n=-${2 * a}\times0{,}5^n$ et $u_n=e^{v_n+${2 * a}}$.`], correction: T`$v_0=\ln1-${2 * a}=-${2 * a}$ et $q=0{,}5$, donc $v_n=-${2 * a}\times0{,}5^n$. Comme $\ln(u_n)=v_n+${2 * a}$, on a $u_n=e^{${2 * a}-${2 * a}\times0{,}5^n}$.` },
      { consigne: T`Vers quel réel converge $(u_n)$ ? Valeur exacte.`, cap: "limites-suites", attendu: RE(T`e^{${2 * a}}`, [er(String(2 * a), T`Ça, c'est la limite de $\ln(u_n)$.`)]), indices: [T`$0{,}5^n\to0$ et la fonction exponentielle est continue.`], correction: T`$0{,}5^n\to0$, donc l'exposant $${2 * a}-${2 * a}\times0{,}5^n$ tend vers $${2 * a}$ et $u_n\to e^{${2 * a}}\approx${arr(Math.exp(2 * a), 2)}$` },
      { consigne: T`On note $\ell$ la limite de $(u_n)$. À partir de quel rang a-t-on $u_n>0{,}99\,\ell$ ?`, cap: "logarithme", attendu: N(String(nS), "fini", [er(String(nS - 1), "Arrondis au-dessus.")]), indices: [T`$u_n>0{,}99e^{${2 * a}}\iff v_n>\ln0{,}99\iff ${2 * a}\times0{,}5^n<-\ln0{,}99$.`], correction: T`$u_n>0{,}99e^{${2 * a}}\iff\ln(u_n)>\ln0{,}99+${2 * a}\iff v_n>\ln0{,}99\iff0{,}5^n<\frac{-\ln0{,}99}{${2 * a}}$. On prend le logarithme et on divise par $\ln0{,}5<0$ : $n$ doit dépasser environ $${arr(Math.log2(2 * a / -Math.log(.99)), 2)}$, donc à partir de $n=${nS}$.` }
    ]
  };
});

Object.entries({ "x-fibonacci": "arithmetique", "x-pell": "arithmetique", "x-rotation": "complexes", "x-somme-puissances": "complexes", "x-parfaits": "arithmetique", "x-adjacence": "matrices", "c-four": "fonctions", "c-caisses": "probas", "c-suite-racine-e": "suites" })
  .forEach(([id, f]) => { const p = PROBLEMES.find(x => x.id === id); if (p) p.famille = f; });


/* ===================== Options : d'après les annales du bac ES 2018 (APMEP) ===================== */

/* 68. Une chaîne de Markov avec un état absorbant */
pbT("x-machines", "Des machines qui s'usent", ["texp"], "Chaînes de Markov, état absorbant, algorithme", ["markov", "matrices"], r => {
  const [f, fT] = r.choix([[.9, T`0{,}9`], [.85, T`0{,}85`]]), [s, sT] = r.choix([[.8, T`0{,}8`], [.7, T`0{,}7`], [.75, T`0{,}75`]]), d = x => texDec(Q(Math.round(x * 10000), 10000));
  const P = [[f, 1 - f, 0], [0, s, 1 - s], [0, 0, 1]], P2 = [f * f, f * (1 - f) + (1 - f) * s, (1 - f) * (1 - s)];
  const f1 = +(1 - f).toFixed(2), s1 = +(1 - s).toFixed(2); let F = 1, Sx = 0, D = 0, n = 0, Dp = 0; while (D < .3) { Dp = D; [F, Sx, D] = [f * F, f1 * F + s * Sx, s1 * Sx + D]; n++; }
  return {
    contexte: T`Les machines d'une usine sont dans l'un de trois états : en fonctionnement (F), fragilisée (S) ou en panne (D), définitivement. Chaque semaine, une machine F reste F avec la probabilité $${fT}$ et devient S sinon ; une machine S reste S avec la probabilité $${sT}$ et tombe en panne sinon. Au départ, toutes les machines fonctionnent : $\pi_0=(1\;\;0\;\;0)$.`,
    aide: "",
    questions: [
      { consigne: T`Donne la matrice de transition $P$ (états dans l'ordre F, S, D).`, cap: "markov", attendu: NU(P.flat().map(d).join(";"), [er([[f, 0, 0], [1 - f, s, 0], [0, 1 - s, 1]].flat().map(d).join(";"), "Chaque ligne correspond à l'état de départ : la somme de ses coefficients vaut 1.")], { matrice: 3, prefixe: "P=" }), indices: ["La ligne de D : une machine en panne le reste (boucle de poids 1)."], correction: T`$P=${texMatrice(P.flat().map(d).join(";"), 3)}$` },
      { consigne: T`Calcule $\pi_2=\pi_0P^2$.`, cap: "markov", attendu: NU(P2.map(d).join(";")), indices: [T`$\pi_1=(${d(f)}\;\;${d(1 - f)}\;\;0)$, puis $\pi_2=\pi_1P$.`], correction: T`$\pi_1=(${d(f)}\;\;${d(1 - f)}\;\;0)$, puis $${d(f)}\times${d(f)}=${d(P2[0])}$, $${d(f)}\times${d(1 - f)}+${d(1 - f)}\times${d(s)}=${d(P2[1])}$ et $${d(1 - f)}\times${d(1 - s)}=${d(P2[2])}$ : $\pi_2=(${P2.map(d).join("\\;\\;")})$.` },
      { consigne: "Quelle est la distribution invariante π (telle que πP = π) ?", cap: "markov", attendu: NU("0;0;1"), indices: [T`Avec $\pi=(x\;\;y\;\;z)$, la première colonne donne $x=${d(f)}x$, donc $x=0$.`], correction: T`$x=${d(f)}x$ donne $x=0$, puis $y=${d(s)}y$ donne $y=0$, et $x+y+z=1$ donne $z=1$ : $\pi=(0\;\;0\;\;1)$. À long terme, toutes les machines finissent en panne : D est un état absorbant.` },
      { consigne: T`Le programme suivant calcule l'évolution semaine après semaine.` + codePy(["F, S, D = 1, 0, 0", "n = 0", "while D < 0.3:", `    F, S, D = ${pyDec(f)}*F, ${pyDec(+(1 - f).toFixed(2))}*F + ${pyDec(s)}*S, ${pyDec(+(1 - s).toFixed(2))}*S + D`, "    n = n + 1", "print(n)"]) + T`Que représente la valeur affichée ?`, cap: "markov", attendu: qcm(r, "la première semaine où au moins 30 % des machines sont en panne", [["le nombre de machines en panne au bout de 30 semaines", "La boucle s'arrête quand D atteint 0,3 : n compte les semaines."], ["la proportion de machines en panne à long terme", "À long terme, cette proportion vaut 1."]]), indices: ["La boucle continue tant que D < 0,3."], correction: T`$n$ compte les semaines ; la boucle s'arrête au premier $n$ tel que la proportion de machines en panne atteint $30\,\%$.` },
      { consigne: "Quelle valeur ce programme affiche-t-il ?", cap: "markov", attendu: N(String(n), "fini", [er(String(n - 1), "À ce rang, la proportion est encore sous 0,3.")]), indices: ["Calcule les états successifs à la calculatrice (ou avec un tableur)."], correction: T`Proportion de machines en panne : environ $${arr(Dp, 3)}$ à la semaine $${n - 1}$ et $${arr(D, 3)}$ à la semaine $${n}$. Le programme affiche $${n}$.` }
    ]
  };
});

/* 69. Complémentaires : deux modèles de croissance (géométrique, arithmético-géométrique) */
pbT("c-deux-modeles", "Deux magasins, deux croissances", ["tcomp"], "Suites géométriques et arithmético-géométriques, seuils", ["suites-modeles", "limites-suites", "logarithme"], r => {
  const [qa, qaT, pa] = r.choix([[1.08, T`1{,}08`, 8], [1.1, T`1{,}1`, 10]]), [qb, qbT, bb] = r.choix([[.9, T`0{,}9`, 110], [.8, T`0{,}8`, 200]]), v0 = r.choix([500, 600]), u0 = r.choix([300, 400]);
  const L = Math.round(bb / (1 - qb)), v1 = Math.round(qb * v0 + bb), nL = Math.floor(Math.log(L / u0) / Math.log(qa)) + 1;
  let u = u0, v = v0, n = 0; while (!(u > v)) { u *= qa; v = qb * v + bb; n++; }
  return {
    contexte: T`En 2027, le magasin A réalise un chiffre d'affaires de ${u0} milliers d'euros, en hausse de $${pa}\,\%$ par an : $u_n=${u0}\times${qaT}^n$. Le magasin B part de ${v0} milliers d'euros, avec $v_{n+1}=${qbT}v_n+${bb}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $v_1$.`, cap: "suites-modeles", attendu: N(String(v1)), indices: [T`$${qbT}\times${v0}+${bb}$`], correction: T`$v_1=${v1}$` },
      { consigne: T`On pose $w_n=v_n-${L}$. Quelle est l'expression de $v_n$ ?`, cap: "suites-modeles", attendu: qcm(r, T`$v_n=${L}${v0 - L < 0 ? "-" : "+"}${Math.abs(v0 - L)}\times${qbT}^n$`, [[T`$v_n=${v0}\times${qbT}^n+${bb}$`, "v n'est pas géométrique : c'est w qui l'est."], [T`$v_n=${L}${v0 - L < 0 ? "+" : "-"}${Math.abs(v0 - L)}\times${qbT}^n$`, T`$w_0=v_0-${L}=${v0 - L}$.`]]), indices: [T`$w_{n+1}=${qbT}w_n$ et $w_0=${v0 - L}$.`], correction: T`$w_n=${v0 - L}\times${qbT}^n$, donc $v_n=${L}${v0 - L < 0 ? "-" : "+"}${Math.abs(v0 - L)}\times${qbT}^n$.` },
      { consigne: T`Le chiffre d'affaires de B atteindra-t-il un jour ${L + 400} milliers d'euros ?`, cap: "limites-suites", attendu: ouiNon(false, T`$v_n$ augmente mais reste inférieur à sa limite ${L}.`), indices: [T`Quelle est la limite de $v_n$ ? Et $v_n$ la dépasse-t-elle ?`], correction: T`$v_n=${L}-${L - v0}\times${qbT}^n<${L}$ : la suite croît vers ${L} sans jamais l'atteindre, donc jamais ${L + 400}.` },
      { consigne: T`À partir de quel rang $n$ le chiffre d'affaires de A dépasse-t-il ${L} milliers d'euros ?`, cap: "logarithme", attendu: N(String(nL), "fini", [er(String(nL - 1), "Arrondis au-dessus.")]), indices: [T`$${u0}\times${qaT}^n>${L}\iff n>\frac{\ln\left(${texDec(Q(L, u0))}\right)}{\ln ${qaT}}$`], correction: T`$${u0}\times${qaT}^n>${L}\iff${qaT}^n>${texDec(Q(L, u0))}\iff n>\frac{\ln\left(${texDec(Q(L, u0))}\right)}{\ln ${qaT}}$, car $\ln ${qaT}>0$. Or $\frac{\ln\left(${texDec(Q(L, u0))}\right)}{\ln ${qaT}}\approx${arr(Math.log(L / u0) / Math.log(qa), 2)}$ : à partir de $n=${nL}$, soit en ${2027 + nL}.` },
      { consigne: T`En quelle année le magasin A dépasse-t-il le magasin B pour la première fois ? (Calculatrice ou tableur.)`, cap: "suites-modeles", attendu: N(String(2027 + n), "fini", [er(String(2027 + nL), "Ça, c'est quand A dépasse " + L + " : B est encore en dessous de sa limite.")].filter(e => e.valeur !== String(2027 + n))), indices: [T`Compare $u_n$ et $v_n$ année par année, ou programme une boucle « tant que u <= v ».`], correction: T`$u_{${n - 1}}\approx${Math.round(u0 * qa ** (n - 1))}$ et $v_{${n - 1}}\approx${Math.round(L - (L - v0) * qb ** (n - 1))}$ : A est encore derrière B. $u_{${n}}\approx${Math.round(u)}$ et $v_{${n}}\approx${Math.round(v)}$ : A dépasse B au rang $${n}$, en ${2027 + n}.` }
    ]
  };
});

/* 70. Complémentaires : un coût moyen (x + a − ln x)/x */
pbT("c-cout-moyen", "Le coût moyen d'une production", ["tcomp"], "Logarithme, dérivée, minimum, primitive", ["logarithme", "derivee-composee", "primitives"], r => {
  const a = r.choix([1, 2, 3]), b = a + 1;
  return {
    contexte: T`Une entreprise fabrique entre 100 et 10 000 pièces. Pour $x$ centaines de pièces ($1\leqslant x\leqslant100$), le coût moyen d'une pièce, en euros, est $f(x)=\dfrac{x+${a}-\ln x}{x}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $f'(x)$ sous la forme d'un seul quotient.`, cap: "derivee-composee", attendu: FN(T`\frac{\ln(x)-${b}}{x^2}`, [er(T`\frac{${b}-\ln(x)}{x^2}`, T`Écris $f(x)=1+\frac{${a}}{x}-\frac{\ln x}{x}$ et dérive terme à terme.`)], { prefixe: "f'(x)=", points: [1, 2, 3, 5] }), indices: [T`$f(x)=1+\frac{${a}}{x}-\frac{\ln x}{x}$ et $\left(\frac{\ln x}{x}\right)'=\frac{1-\ln x}{x^2}$.`], correction: T`$f'(x)=-\frac{${a}}{x^2}-\frac{1-\ln x}{x^2}=\frac{\ln x-${b}}{x^2}$` },
      { consigne: T`Pour quelle valeur de $x$ le coût moyen est-il minimal ? Valeur exacte.`, cap: "logarithme", attendu: RE(T`e^{${b}}`, [er(T`e^{${a}}`, T`$\ln x-${b}=0\iff x=e^{${b}}$.`)]), indices: [T`$f'(x)$ a le signe de $\ln x-${b}$.`], correction: T`$f'$ est négative puis positive, et s'annule en $x=e^{${b}}\approx${arr(Math.exp(b), 2)}$.` },
      { consigne: "Combien de pièces faut-il alors produire ? Arrondis à l'unité.", cap: "logarithme", attendu: N(String(Math.round(100 * Math.exp(b))), "fini", [er(String(Math.round(Math.exp(b))), "x est en centaines de pièces.")]), indices: [T`$x$ est en centaines : multiplie $e^{${b}}$ par 100.`], correction: T`$100e^{${b}}\approx${Math.round(100 * Math.exp(b))}$ pièces.` },
      { consigne: "Quel est ce coût moyen minimal ? Valeur exacte.", cap: "logarithme", attendu: RE(T`1-e^{-${b}}`, [er("1", T`$f(e^{${b}})=\frac{e^{${b}}+${a}-${b}}{e^{${b}}}$.`)]), indices: [T`$\ln\left(e^{${b}}\right)=${b}$.`], correction: T`$f\left(e^{${b}}\right)=\frac{e^{${b}}+${a}-${b}}{e^{${b}}}=\frac{e^{${b}}-1}{e^{${b}}}=1-e^{-${b}}\approx${arr(1 - Math.exp(-b), 3)}$ euro.` },
      { consigne: "Une primitive de f sur [1 ; 100] est :", cap: "primitives", attendu: qcm(r, T`$F(x)=x+${a}\ln x-\frac{(\ln x)^2}{2}$`, [[T`$F(x)=x+${a}\ln x+\frac{(\ln x)^2}{2}$`, T`Une primitive de $\frac{\ln x}{x}$ est $\frac{(\ln x)^2}{2}$, et il y a un signe moins.`], [T`$F(x)=x+${a}\ln x-\frac{\ln x}{x}$`, "Dérive : on ne retrouve pas f."]]), indices: [T`$f(x)=1+\frac{${a}}{x}-\frac{\ln x}{x}$, et $\frac{\ln x}{x}=u'u$ avec $u=\ln x$.`], correction: T`$F'(x)=1+\frac{${a}}{x}-\frac{\ln x}{x}=f(x)$` }
    ]
  };
});

Object.entries({ "x-machines": "matrices", "c-deux-modeles": "suites", "c-cout-moyen": "fonctions" })
  .forEach(([id, f]) => { const p = PROBLEMES.find(x => x.id === id); if (p) p.famille = f; });

/* ===================== Options : d'après les annales des bacs S et ES 2017 (APMEP) ===================== */

/* 71. Une équation de degré 4 et un quadrilatère */
pbT("x-degre4", "Une équation de degré 4", ["texp"], "Nombres complexes, équations, géométrie", ["complexes-equations", "complexes-module"], r => {
  const m = r.choix([2, 3, 4]), los = m === 2;
  return {
    contexte: T`On considère dans $\mathbb{C}$ l'équation $(E)$ : $z^4+${m}z^3-z-${m}=0$. On note $A$ et $B$ les points d'affixes $1$ et $-${m}$, puis $C$ et $D$ les points dont les affixes sont les deux solutions non réelles de $(E)$, avec $C$ au-dessus de l'axe des réels.`,
    aide: "",
    questions: [
      { consigne: T`Que vaut $1^4+${m}\times1^3-1-${m}$ ?`, cap: "complexes-equations", attendu: N("0"), indices: ["Calcule simplement."], correction: T`$1+${m}-1-${m}=0$ : $1$ est solution de $(E)$.` },
      { consigne: T`Le polynôme $z^4+${m}z^3-z-${m}$ se factorise en :`, cap: "complexes-equations", attendu: qcm(r, T`$\left(z^2+${m - 1 === 1 ? "" : m - 1}z-${m}\right)\left(z^2+z+1\right)$`, [[T`$\left(z^2+${m - 1 === 1 ? "" : m - 1}z+${m}\right)\left(z^2+z+1\right)$`, T`Développe : le terme constant doit valoir $-${m}$.`], [T`$\left(z^2-${m - 1 === 1 ? "" : m - 1}z-${m}\right)\left(z^2+z+1\right)$`, T`Développe : le coefficient de $z^3$ doit valoir $${m}$.`]]), indices: [T`Remarque : $z^4+${m}z^3-z-${m}=z^3(z+${m})-(z+${m})$.`], correction: T`$z^4+${m}z^3-z-${m}=(z+${m})(z^3-1)=(z+${m})(z-1)(z^2+z+1)=\left(z^2+${m - 1 === 1 ? "" : m - 1}z-${m}\right)\left(z^2+z+1\right)$` },
      { consigne: T`Les solutions de $z^2+z+1=0$ sont :`, cap: "complexes-equations", attendu: qcm(r, T`$-\frac12+\frac{\sqrt3}{2}i$ et $-\frac12-\frac{\sqrt3}{2}i$`, [[T`$\frac12+\frac{\sqrt3}{2}i$ et $\frac12-\frac{\sqrt3}{2}i$`, T`La somme des solutions vaut $-\frac{b}{a}=-1$.`], [T`$-1$ et $0$`, T`$\Delta=-3<0$ : pas de solution réelle.`]]), indices: [T`$\Delta=1-4=-3$`], correction: T`$\Delta=1-4=-3<0$ : $z=\frac{-1\pm i\sqrt3}{2}$. Avec la question 2, $(E)$ a quatre solutions : $1$, $-${m}$ et ces deux nombres, affixes de $C$ et $D$.` },
      { consigne: T`Quel est le module de ces deux solutions ?`, cap: "complexes-module", attendu: N("1", "fini", [er(T`\frac{1}{2}`, T`$\sqrt{\frac14+\frac34}$.`)]), indices: [T`$\sqrt{\left(-\frac12\right)^2+\left(\frac{\sqrt3}{2}\right)^2}$`], correction: T`$\sqrt{\frac14+\frac34}=1$ : $C$ et $D$ sont sur le cercle de centre $O$ et de rayon 1, comme $A$.` },
      { consigne: T`Le quadrilatère $ACBD$ est-il un losange ?`, cap: "complexes-module", attendu: ouiNon(los, los ? T`Les diagonales $[AB]$ et $[CD]$ ont le même milieu $-\frac12$ et sont perpendiculaires.` : T`Le milieu de $[AB]$ est $${texQ(Q(1 - m, 2))}$, celui de $[CD]$ est $-\frac12$ : ce n'est pas un parallélogramme.`), indices: [T`Compare les milieux des diagonales $[AB]$ et $[CD]$, et regarde leurs directions.`], correction: los ? T`Milieux confondus en $-\frac12$ et diagonales perpendiculaires (l'une horizontale, l'autre verticale) : $ACBD$ est un losange.` : T`Les milieux $${texQ(Q(1 - m, 2))}$ et $-\frac12$ diffèrent : $ACBD$ n'est pas un parallélogramme, donc pas un losange ($AC=AD$ et $BC=BD$ : c'est un cerf-volant).` }
    ]
  };
});

/* 72. Une clé de contrôle modulo 10 */
pbT("x-cle", "Une clé de contrôle", ["texp"], "Congruences, divisibilité", ["congruences", "pgcd-bezout"], r => {
  const a = r.choix([3, 7]), c = [r.ent(1, 9), r.ent(0, 9), r.ent(0, 9), r.ent(0, 9), r.ent(0, 9)], S = c[0] + c[2] + c[4] + a * (c[1] + c[3]), k = S % 10;
  const c3 = r.ent(0, 4);
  return {
    contexte: T`Un code est formé de cinq chiffres $c_1c_2c_3c_4c_5$, suivis d'une clé $k$ : le reste de la division par 10 de $S=c_1+c_3+c_5+a\,(c_2+c_4)$, où $a$ est un entier de 1 à 9 choisi une fois pour toutes.`,
    aide: "",
    questions: [
      { consigne: T`Avec $a=${a}$, quelle est la clé du code ${c.join("")} ?`, cap: "congruences", attendu: N(String(k), "fini", S !== k ? [er(String(S), "La clé est le reste de S modulo 10, un seul chiffre.")] : []), indices: [T`$S=${c[0]}+${c[2]}+${c[4]}+${a}\times(${c[1]}+${c[3]})$`], correction: T`$S=${c[0]}+${c[2]}+${c[4]}+${a}\times${c[1] + c[3]}=${S}\equiv${k}\ [10]$ : la clé est ${k}.` },
      { consigne: T`Avec $a=2$, on se trompe sur $c_2$ : on écrit 8 au lieu de 3. L'erreur est-elle détectée ?`, cap: "congruences", attendu: ouiNon(false, T`$S$ change de $2\times5=10\equiv0\ [10]$ : la clé ne change pas.`), indices: [T`De combien $S$ change-t-il, modulo 10 ?`], correction: T`$S'-S=2\times(8-3)=10\equiv0\ [10]$ : même clé, l'erreur passe inaperçue.` },
      { consigne: T`On intervertit $c_3$ et $c_4$. De combien change $S$ ?`, cap: "congruences", attendu: qcm(r, T`$S'-S=(a-1)(c_3-c_4)$`, [[T`$S'-S=a\,(c_3-c_4)$`, T`$c_3$ passe avec le coefficient $a$, et $c_4$ avec le coefficient 1.`], [T`$S'-S=0$`, "Les coefficients de c₃ et c₄ ne sont pas les mêmes."]]), indices: [T`$S'=c_1+c_4+c_5+a(c_2+c_3)$`], correction: T`$S'-S=c_4+ac_3-c_3-ac_4=(a-1)(c_3-c_4)$` },
      { consigne: T`Avec $a=${a}$, intervertir $c_3=${c3}$ et $c_4=${c3 + 5}$ est-il détecté ?`, cap: "congruences", attendu: ouiNon(false, T`$(${a}-1)\times(${c3}-${c3 + 5})=${(a - 1) * -5}\equiv0\ [10]$.`), indices: [T`Calcule $(a-1)(c_3-c_4)$ modulo 10.`], correction: T`$${a - 1}\times(-5)=${(a - 1) * -5}$, multiple de 10 : la clé ne change pas.` },
      { consigne: T`Pour quelles valeurs de $a$ (de 1 à 9) toute interversion de deux chiffres différents $c_3$ et $c_4$ est-elle détectée ?`, cap: "pgcd-bezout", attendu: qcm(r, "2, 4 et 8", [["3, 7 et 9", "Pour a = 3, (a − 1) × 5 = 10 : non détecté."], ["toutes sauf 1", T`Il faut que $a-1$ soit premier avec 10. Contre-exemple : $a=3$, avec $c_3-c_4=5$.`]]), indices: [T`$(a-1)(c_3-c_4)\not\equiv0\ [10]$ pour tout $c_3-c_4$ non nul : il faut $\mathrm{PGCD}(a-1\,;10)=1$.`], correction: T`L'interversion n'est pas détectée quand 10 divise $(a-1)(c_3-c_4)$. Si $a-1$ est premier avec 10, alors 10 divise $c_3-c_4$ (théorème de Gauss) : impossible pour deux chiffres différents. C'est le cas pour $a-1\in\{1\,;3\,;7\}$, soit $a\in\{2\,;4\,;8\}$. Les autres valeurs ne conviennent pas : si $a-1$ est pair (ou nul), un écart de 5 n'est pas détecté ; si $a-1=5$, c'est un écart de 2.` }
    ]
  };
});

/* 73. Un chiffrement affine modulo 26 */
pbT("x-affine", "Un chiffrement affine", ["texp"], "Congruences, inverse modulo 26", ["congruences", "pgcd-bezout"], r => {
  const [a, ai] = r.choix([[3, 9], [5, 21], [7, 15], [9, 3], [11, 19]]), b = r.ent(1, 25), L = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const code = n => (a * n + b) % 26, reduit = v => T`${v}${v === (v % 26 + 26) % 26 ? "" : T`=${Math.floor(v / 26)}\times26+${(v % 26 + 26) % 26}`}`;
  let n1, n2; do { n1 = r.ent(1, 25); } while (a * n1 + b < 26 || code(n1) === n1);   // une vraie réduction modulo 26
  do { n2 = r.ent(1, 25); } while (n2 === n1 || code(n2) === n2);
  const m1 = code(n1), m2 = code(n2);
  const autres = (bon, k) => r.melange([...L].filter(x => x !== bon)).slice(0, k);
  const [f1, f2] = autres(L[m1], 2), [g1, g2] = autres(L[n2], 2);
  return {
    contexte: T`On numérote les lettres de A = 0 à Z = 25. Pour coder une lettre de rang $n$, on calcule le reste $m$ de $${a}n+${b}$ dans la division par 26 : la lettre codée est celle de rang $m$.`,
    aide: "",
    questions: [
      { consigne: T`Comment se code la lettre ${L[n1]} ?`, cap: "congruences", attendu: qcm(r, L[m1], [[f1, `${L[n1]} a le rang ${n1} : calcule ${a} × ${n1} + ${b} modulo 26.`], [f2, `${L[n1]} a le rang ${n1} : calcule ${a} × ${n1} + ${b} modulo 26.`]]), indices: [T`$${a}\times${n1}+${b}=${a * n1 + b}$`], correction: T`${L[n1]} a le rang ${n1} : $${a}\times${n1}+${b}=${reduit(a * n1 + b)}$. Le reste est ${m1} : ${L[n1]} se code ${L[m1]}.` },
      { consigne: T`Quel entier $u$ entre 0 et 25 vérifie $${a}u\equiv1\ [26]$ ?`, cap: "pgcd-bezout", attendu: N(String(ai), "fini", [er(String(26 - ai), T`Vérifie : $${a}\times${26 - ai}=${a * (26 - ai)}\equiv-1$.`)]), indices: [T`Teste les multiples de ${a}, ou cherche une relation de Bézout $${a}u+26v=1$.`], correction: T`$${a}\times${ai}=${a * ai}=${Math.floor(a * ai / 26)}\times26+1$ : $u=${ai}$.` },
      { consigne: T`$u$ est l'entier trouvé à la question 2. Pour décoder une lettre de rang $m$, on calcule $n$ :`, cap: "congruences", attendu: qcm(r, T`$n\equiv u(m-${b})\ [26]$`, [[T`$n\equiv um-${b}\ [26]$`, T`Il faut d'abord retirer ${b}, puis multiplier par l'inverse.`], [T`$n\equiv${a}(m-${b})\ [26]$`, T`On multiplie par l'inverse de ${a}, pas par ${a}.`]]), indices: [T`$m\equiv${a}n+${b}\iff ${a}n\equiv m-${b}$, puis multiplie par ${ai}.`], correction: T`$${a}n\equiv m-${b}\ [26]$. On multiplie par $u=${ai}$, l'inverse de ${a} modulo 26 : $n\equiv${ai}(m-${b})\ [26]$.` },
      { consigne: T`Décode la lettre ${L[m2]}.`, cap: "congruences", attendu: qcm(r, L[n2], [[g1, "Applique la formule de décodage avec m = " + m2 + "."], [g2, "Applique la formule de décodage avec m = " + m2 + "."]]), indices: [T`$${ai}\times(${m2}-${b})$ modulo 26.`], correction: T`${L[m2]} a le rang ${m2} : $${ai}\times(${m2}-${b})=${ai}\times${par(m2 - b)}=${reduit(ai * (m2 - b))}$. Le reste est ${n2} : c'est ${L[n2]}.` },
      { consigne: "Pourquoi ne pourrait-on pas utiliser 13 à la place de " + a + " ?", cap: "pgcd-bezout", attendu: qcm(r, "13 n'est pas premier avec 26 : deux lettres différentes auraient le même code", [["13 est un nombre premier", `${a === 3 || a === 5 || a === 7 || a === 11 ? a + " est premier aussi" : "Le caractère premier de 13 n'est pas en cause"} : c'est le PGCD avec 26 qui compte.`], ["le calcul serait trop long", "La raison est arithmétique."]]), indices: [T`$13\times0$ et $13\times2$ modulo 26 ?`], correction: T`$13\times2=26\equiv0=13\times0$ : A et C auraient le même code. Le codage est inversible si et seulement si $\mathrm{PGCD}(a\,;26)=1$.` }
    ]
  };
});

/* 74. Des lignes de transmission : diagonalisation et seuil */
pbT("x-transmission", "Un signal qui traverse des relais", ["texp"], "Matrices, diagonalisation, chaînes de Markov", ["matrices", "markov"], r => {
  const [p, pT, rT] = r.choix([[.98, T`0{,}98`, T`0{,}96`], [.99, T`0{,}99`, T`0{,}98`], [.95, T`0{,}95`, T`0{,}9`]]), rr = 2 * p - 1, q2 = 2 * p * (1 - p);
  const nM = Math.floor(Math.log(.5) / Math.log(rr));
  return {
    contexte: T`Un bit (0 ou 1) traverse une suite de relais. Chaque relais le transmet correctement avec la probabilité $p=${pT}$ et l'inverse sinon. On modélise par la matrice $A=${texMatrice(`${texDec(Q(Math.round(p * 100), 100))};${texDec(Q(Math.round((1 - p) * 100), 100))};${texDec(Q(Math.round((1 - p) * 100), 100))};${texDec(Q(Math.round(p * 100), 100))}`, 2)}$. On pose $P=\begin{pmatrix}1&1\\1&-1\end{pmatrix}$ et on admet que $A=PDP^{-1}$ avec $D=\begin{pmatrix}1&0\\0&r\end{pmatrix}$, où $r$ est un réel calculé à la question 2. On note $q_n$ la probabilité que le bit soit faux après $n$ relais : on admet que $q_n=\dfrac{1-r^n}{2}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $P^{-1}$.`, cap: "matrices", attendu: NU("0{,}5;0{,}5;0{,}5;-0{,}5", [er("1;1;1;-1", T`$P^2=2I$, donc $P^{-1}=\frac12P$.`)], { matrice: 2, prefixe: "P^{-1}=" }), indices: [T`Calcule $P^2$.`], correction: T`$P^2=\begin{pmatrix}2&0\\0&2\end{pmatrix}=2I$, donc $P\times\frac12P=I$ et $P^{-1}=\frac12P=${texMatrice("0{,}5;0{,}5;0{,}5;-0{,}5", 2)}$.` },
      { consigne: T`La seconde colonne de $P$ est $V=\begin{pmatrix}1\\-1\end{pmatrix}$. Calcule $AV$ : c'est $rV$ pour quel réel $r$ ?`, cap: "matrices", attendu: N(rT, "fini", [er("1", T`Ça, c'est pour la première colonne de $P$.`)]), indices: [T`Première ligne de $AV$ : $${pT}\times1+${arr(1 - p, 2)}\times(-1)$.`], correction: T`$AV=\begin{pmatrix}${pT}-${arr(1 - p, 2)}\\${arr(1 - p, 2)}-${pT}\end{pmatrix}=\begin{pmatrix}${rT}\\-${rT}\end{pmatrix}=${rT}\,V$ : $r=${rT}$.` },
      { consigne: T`Calcule $q_2$, la probabilité d'erreur après deux relais.`, cap: "markov", attendu: N(texDec(Q(Math.round(q2 * 10000), 10000)), "fini", [er(texDec(Q(Math.round((1 - p) * 100), 100)), "Ça, c'est pour un seul relais.")]), indices: [T`$q_2=\frac{1-${rT}^2}{2}$ ; ou : une seule des deux transmissions est fausse.`], correction: T`$q_2=\frac{1-${rT}^2}{2}=\frac{1-${arr(rr * rr, 4)}}{2}=${arr(q2, 4)}$. Autre méthode : une seule des deux transmissions est fausse, $q_2=2p(1-p)$.` },
      { consigne: T`Quelle est la limite de $q_n$ ?`, cap: "markov", attendu: LIM(T`0{,}5`, [er("1", T`$${rT}^n\to0$, donc $q_n\to\frac12$.`)]), indices: [T`$0<${rT}<1$`], correction: T`$0<${rT}<1$, donc $${rT}^n\to0$ et $q_n\to\frac12$ : après beaucoup de relais, le bit reçu est tiré à pile ou face.` },
      { consigne: T`Combien de relais au maximum pour que la probabilité d'erreur reste inférieure ou égale à $0{,}25$ ?`, cap: "markov", attendu: N(String(nM), "fini", [er(String(nM + 1), "Arrondis au-dessous : n doit rester inférieur à la valeur trouvée.")]), indices: [T`$q_n\leqslant0{,}25\iff ${rT}^n\geqslant0{,}5\iff n\leqslant\frac{\ln0{,}5}{\ln${rT}}$`], correction: T`$\frac{1-${rT}^n}{2}\leqslant0{,}25\iff${rT}^n\geqslant0{,}5\iff n\leqslant\frac{\ln0{,}5}{\ln${rT}}$ (le sens change, car $\ln${rT}<0$). Or $\frac{\ln0{,}5}{\ln${rT}}\approx${arr(Math.log(.5) / Math.log(rr), 2)}$ : au plus $${nM}$ relais.` }
    ]
  };
});

/* 75. Complémentaires : la loi de Benford */
pbT("c-benford", "La loi du premier chiffre", ["tcomp"], "Logarithme, loi de probabilité discrète", ["logarithme", "lois-discretes"], r => {
  const k = r.choix([2, 3, 4]), c9 = Math.log(10 / 9) / Math.LN10;
  return {
    contexte: T`Dans beaucoup de tableaux de données (populations des communes, montants de factures…), le premier chiffre $X$ d'un nombre suit la loi de Benford : pour $c$ de 1 à 9, $P(X=c)=\dfrac{\ln\left(1+\frac{1}{c}\right)}{\ln 10}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $P(X=1)$, valeur exacte.`, cap: "logarithme", attendu: RE(T`\frac{\ln(2)}{\ln(10)}`, [er(T`\frac{1}{9}`, "La loi n'est pas uniforme : c'est tout son intérêt.")]), indices: [T`$1+\frac11=2$`], correction: T`$P(X=1)=\frac{\ln 2}{\ln10}\approx${arr(Math.LN2 / Math.LN10, 3)}$ : environ 30 % des nombres commencent par 1, bien plus que $\frac19$.` },
      { consigne: T`Calcule $P(X=9)$, arrondie au millième.`, cap: "logarithme", attendu: N(arr(c9, 3)), indices: [T`$1+\frac19=\frac{10}{9}$`], correction: T`$P(X=9)=\frac{\ln\frac{10}{9}}{\ln10}\approx${arr(c9, 3)}$` },
      { consigne: T`Montre que $P(X\leqslant${k})$ se simplifie : quelle est sa valeur exacte ?`, cap: "logarithme", attendu: RE(T`\frac{\ln(${k + 1})}{\ln(10)}`), indices: [T`$\ln\left(1+\frac1c\right)=\ln(c+1)-\ln c$ : les termes se télescopent.`], correction: T`$1+\frac1c=\frac{c+1}{c}$, donc $\ln\left(1+\frac1c\right)=\ln(c+1)-\ln c$. Les numérateurs s'ajoutent et se simplifient : $(\ln2-\ln1)+${[...Array(k - 1)].map((_, i) => `(\\ln${i + 3}-\\ln${i + 2})`).join("+")}=\ln ${k + 1}-\ln1=\ln ${k + 1}$. Donc $P(X\leqslant${k})=\frac{\ln ${k + 1}}{\ln10}$.` },
      { consigne: "La somme des neuf probabilités vaut-elle bien 1 ?", cap: "logarithme", attendu: ouiNon(true, T`Par télescopage, la somme vaut $\frac{\ln10-\ln1}{\ln10}=1$.`), indices: ["Même télescopage, jusqu'à c = 9."], correction: T`$\sum_{c=1}^{9}P(X=c)=\frac{\ln10-\ln1}{\ln10}=1$, et les neuf nombres sont positifs : c'est bien une loi de probabilité.` },
      { consigne: T`Affirmation : « $P(X\geqslant5)=P(X=1)$. »`, cap: "logarithme", attendu: vraiFaux(true, T`$P(X\geqslant5)=\frac{\ln10-\ln5}{\ln10}=\frac{\ln2}{\ln10}$.`), indices: [T`$P(X\geqslant5)=1-P(X\leqslant4)$, puis $\ln10-\ln5=\ln2$.`], correction: T`$P(X\geqslant5)=\frac{\ln10-\ln5}{\ln10}=\frac{\ln2}{\ln10}=P(X=1)$ : il y a autant de nombres commençant par 1 que par 5, 6, 7, 8 ou 9 réunis.` }
    ]
  };
});

/* 76. Complémentaires : aire entre deux courbes */
pbT("c-motif", "Un motif décoratif", ["tcomp"], "Exponentielle, convexité, primitive, aire", ["derivee-composee", "convexite", "primitives", "integrales"], r => {
  const k = r.choix([3, 4]), aire = k === 3 ? T`\frac{e^{3}-7}{9}` : T`\frac{3e^{4}-31}{48}`, aireV = (Math.exp(k) - 1 - k) / (k * k) - 1 / 3;
  return {
    contexte: T`Un motif est délimité, sur $[0\,;1]$, par les courbes de $f(x)=(1-x)e^{${k}x}$ et de $g(x)=(1-x)^2$ ; la courbe de $f$ est au-dessus de celle de $g$. Unité : le décimètre.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $f'(x)$.`, cap: "derivee-composee", attendu: FN(T`(${texPoly({ 1: -k, 0: k - 1 })})e^{${k}x}`, [er(T`-e^{${k}x}`, "Dérivée d'un produit : (uv)' = u'v + uv'.")], { prefixe: "f'(x)=", points: [0, .5, 1, 2] }), indices: [T`$u=1-x$, $v=e^{${k}x}$, $v'=${k}e^{${k}x}$.`], correction: T`$f'(x)=-e^{${k}x}+${k}(1-x)e^{${k}x}=(${texPoly({ 1: -k, 0: k - 1 })})e^{${k}x}$` },
      { consigne: T`On admet que $f''(x)=${k}(${texPoly({ 1: -k, 0: k - 2 })})e^{${k}x}$. Quelle est l'abscisse du point d'inflexion ?`, cap: "convexite", attendu: N(texQ(Q(k - 2, k)), "fini", [er(texQ(Q(k - 1, k)), "Ça, c'est où f' s'annule (le maximum).")]), indices: [T`$f''$ change de signe quand $${texPoly({ 1: -k, 0: k - 2 })}=0$.`], correction: T`$x=${texQ(Q(k - 2, k))}$ : $f$ est convexe avant, concave après.` },
      { consigne: "Une primitive de f est :", cap: "primitives", attendu: qcm(r, T`$F(x)=\frac{${k + 1}-${k}x}{${k * k}}e^{${k}x}$`, [[T`$F(x)=\frac{1-x}{${k}}e^{${k}x}$`, T`Dérive : on obtient $(1-x)e^{${k}x}$, mais aussi un terme $-\frac{1}{${k}}e^{${k}x}$ en trop.`], [T`$F(x)=\frac{${k + 1}-${k}x}{${k}}e^{${k}x}$`, T`Dérive : le dénominateur doit être $${k}^2$.`]]), indices: ["Dérive chaque proposition."], correction: T`$F'(x)=\frac{-${k}}{${k * k}}e^{${k}x}+\frac{${k + 1}-${k}x}{${k}}e^{${k}x}=\frac{-1+${k + 1}-${k}x}{${k}}e^{${k}x}=(1-x)e^{${k}x}$` },
      { consigne: T`Calcule $\displaystyle\int_0^1 f(x)\,dx$, valeur exacte.`, cap: "integrales", attendu: RE(T`\frac{e^{${k}}-${k + 1}}{${k * k}}`, [er(T`\frac{e^{${k}}}{${k * k}}`, T`$F(0)=\frac{${k + 1}}{${k * k}}$ n'est pas nul.`)]), indices: [T`$F(1)-F(0)$ avec $F(1)=\frac{1}{${k * k}}e^{${k}}$.`], correction: T`$F(1)-F(0)=\frac{e^{${k}}}{${k * k}}-\frac{${k + 1}}{${k * k}}=\frac{e^{${k}}-${k + 1}}{${k * k}}$` },
      { consigne: T`Calcule l'aire du motif, en dm², valeur exacte.`, cap: "integrales", attendu: RE(aire, [er(T`\frac{e^{${k}}-${k + 1}}{${k * k}}`, T`Retire l'intégrale de $g$, qui vaut $\frac13$.`)]), indices: [T`Aire $=\int_0^1(f-g)$ et $\int_0^1(1-x)^2dx=\frac13$.`], correction: T`Une primitive de $g$ est $G(x)=-\frac{(1-x)^3}{3}$, donc $\int_0^1g(x)\,dx=G(1)-G(0)=0+\frac13=\frac13$. Aire : $\frac{e^{${k}}-${k + 1}}{${k * k}}-\frac13=${aire}\approx${arr(aireV, 2)}$ dm².` }
    ]
  };
});

Object.entries({ "x-degre4": "complexes", "x-cle": "arithmetique", "x-affine": "arithmetique", "x-transmission": "matrices", "c-benford": "probas", "c-motif": "fonctions" })
  .forEach(([id, f]) => { const p = PROBLEMES.find(x => x.id === id); if (p) p.famille = f; });
