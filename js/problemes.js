"use strict";
/* Deuxième partie de l'épreuve anticipée de mathématiques (14 points) : des exercices à plusieurs questions
   enchaînées, sans calculatrice, avec une « aide au calcul » quand il faut. Chaque générateur rend
   { contexte, aide, questions: [{ consigne, attendu, indices, correction, cap }] }.
   profils : spe (spécialité), spec (maths spécifiques), techno (voie technologique). Chaque exercice vaut 7 points ;
   un sujet blanc de deuxième partie en compte deux. Chargé après automatismes.js (qcm, tableau, milliers). */

const PROBLEMES = [];
const probleme = (id, titre, profils, theme, caps, gen, points = 7) => PROBLEMES.push({ id, titre, profils, theme, caps, gen, points });
const aideCalcul = l => l.map(([g, d]) => `$${g}=${d}$`).join(" ; ");
const euros = n => T`${milliers(n)}\text{ €}`;

/* 1. Valeur d'une voiture : suite géométrique */
probleme("voiture", "La valeur d'une voiture", ["spe", "spec", "techno"], "Suites géométriques", ["suites-geo", "evolutions", "suites-modeles"], r => {
  const V0 = r.choix([12000, 15000, 18000, 20000, 24000, 30000]), t = r.choix([10, 20]), q = Q(100 - t, 100), qT = texDec(q);
  const ks = t === 10 ? [5, 6, 7] : [3, 4, 5], seuil = t === 10 ? 7 : 4;
  const V1 = V0 * (100 - t) / 100, V5 = qVal(qMul(Q(V0), qPow(q, 5))), V5a = Math.round(V5);
  return {
    contexte: T`Une voiture neuve coûte $${euros(V0)}$. Chaque année, elle perd $${t}\,\%$ de la valeur qu'elle avait l'année précédente. On note $V_n$ sa valeur, en euros, $n$ années après l'achat : $V_0=${milliers(V0)}$.`,
    aide: aideCalcul(ks.map(k => [`${qT}^{${k}}`, texDec(qPow(q, k))])),
    questions: [
      { consigne: T`Calcule $V_1$.`, cap: "evolutions",
        attendu: N(String(V1), "fini", [er(String(V0 - t), `On retire ${t} % de la valeur, pas ${t} €.`), er(String(V0 * (100 + t) / 100), "La voiture perd de la valeur : le coefficient multiplicateur est inférieur à 1.")], { suffixe: T`\text{ €}` }),
        indices: [T`Baisser de $${t}\,\%$, c'est multiplier par $1-\frac{${t}}{100}$.`], correction: T`$V_1=${milliers(V0)}\times${qT}=${milliers(V1)}$` },
      { consigne: T`La suite $(V_n)$ est géométrique. Quelle est sa raison ?`, cap: "suites-geo",
        attendu: N(qT, "fini", [er(texDec(Q(t, 100)), "Ça, c'est le taux de baisse. La raison est le coefficient multiplicateur."), er(texDec(Q(-t, 100)), "La raison est le nombre par lequel on multiplie chaque année.")]),
        indices: ["On passe d'une année à la suivante en multipliant toujours par le même nombre."], correction: T`$V_{n+1}=${qT}\,V_n$ : raison $q=${qT}$.` },
      { consigne: T`Exprime $V_n$ en fonction de $n$.`, cap: "suites-geo",
        attendu: FN(T`${V0}\times${qT}^{n}`, [er(T`${V0}-${V0 * t / 100}n`, "La baisse n'est pas la même chaque année : c'est un pourcentage de la valeur de l'année précédente, donc une suite géométrique."), er(T`${V0}\times${qT}n`, "La raison s'élève à la puissance n.")], { lettre: "n", points: [0, 1, 2, 3, 4, 5], prefixe: "V_n=" }),
        indices: [T`Pour une suite géométrique, $V_n=V_0\times q^n$.`], correction: T`$V_n=${milliers(V0)}\times${qT}^{n}$` },
      { consigne: T`À l'aide de l'aide au calcul, donne la valeur de la voiture au bout de 5 ans, arrondie à l'euro.`, cap: "suites-geo",
        attendu: N(String(V5a), "fini", V5 !== V5a ? [er(texDec(Q(Math.round(V5 * 1e6), 1e6)), "C'est la valeur exacte : arrondis à l'euro près.", "forme")] : [], { suffixe: T`\text{ €}` }),
        indices: [T`$V_5=${milliers(V0)}\times${qT}^{5}$, et $${qT}^5$ est donné.`], correction: T`$V_5=${milliers(V0)}\times${texDec(qPow(q, 5))}\approx${milliers(V5a)}$ €` },
      { consigne: "Comment évolue la valeur de la voiture ?", cap: "suites-geo",
        attendu: qcm(r, T`Elle diminue chaque année, car $0<q<1$ et $V_0>0$`, [[T`Elle augmente, car $q>0$`, "q est positif, mais inférieur à 1 : on multiplie par un nombre plus petit que 1."], ["Elle diminue de la même somme chaque année", "La baisse est un pourcentage de la valeur, qui diminue : la somme perdue diminue aussi."]]),
        indices: ["Compare la raison à 1."], correction: T`$0<${qT}<1$ et $V_0>0$ : la suite est décroissante.` },
      { consigne: "Au bout de combien d'années complètes la voiture vaudra-t-elle moins de la moitié de son prix d'achat ?", cap: "suites-geo",
        attendu: N(String(seuil), "fini", [er(String(seuil - 1), `Au bout de ${seuil - 1} ans, ${qT}^${seuil - 1} est encore supérieur à 0,5.`)]),
        indices: [T`Cherche le premier $n$ tel que $${qT}^n<0{,}5$, dans l'aide au calcul.`], correction: T`$${qT}^{${seuil - 1}}=${texDec(qPow(q, seuil - 1))}>0{,}5$ et $${qT}^{${seuil}}=${texDec(qPow(q, seuil))}<0{,}5$ : au bout de $${seuil}$ ans.` }
    ]
  };
});

/* 2. Jeu de la fête foraine : deux tirages avec remise, variable aléatoire */
probleme("fete-foraine", "Le jeu de la fête foraine", ["spe", "techno"], "Probabilités, variable aléatoire", ["probas-totales", "variables-aleatoires", "va-techno", "bernoulli-repetition"], r => {
  let k, G2, G1, m, p, E;
  do { k = r.ent(1, 4); G2 = r.choix([10, 15, 20, 30]); G1 = r.choix([2, 3, 4, 5]); m = r.choix([1, 2, 3]); p = Q(k, 10); E = qSub(qAdd(qMul(Q(G2), qMul(p, p)), qMul(Q(2 * G1), qMul(p, qSub(Q(1), p)))), Q(m)); } while (qEq(E, Q(0)));
  const pp = qMul(p, p), p1 = qMul(Q(2), qMul(p, qSub(Q(1), p))), p0 = qPow(qSub(Q(1), p), 2), pT = texDec(p);
  return {
    contexte: T`Une urne contient $${k}$ boule${k > 1 ? "s" : ""} rouge${k > 1 ? "s" : ""} et $${10 - k}$ boules vertes. Le joueur paie $${m}$ € pour jouer, puis tire une boule, note sa couleur, la remet dans l'urne et tire une seconde boule. S'il obtient deux boules rouges, il reçoit $${G2}$ € ; s'il obtient exactement une boule rouge, il reçoit $${G1}$ € ; sinon, il ne reçoit rien. On note $X$ le gain algébrique du joueur (ce qu'il reçoit moins sa mise).`,
    aide: "",
    questions: [
      { consigne: "Quelle est la probabilité de tirer deux boules rouges ?", cap: "probas-totales",
        attendu: N(texDec(pp), "fini", [er(texDec(qMul(Q(2), p)), "Le long d'une branche de l'arbre, on multiplie les probabilités.")]),
        indices: [T`Les deux tirages sont indépendants (avec remise) : $P(R_1\cap R_2)=P(R_1)\times P(R_2)$.`], correction: T`$${pT}\times${pT}=${texDec(pp)}$` },
      { consigne: "Quelle est la probabilité d'obtenir exactement une boule rouge ?", cap: "probas-totales",
        attendu: N(texDec(p1), "fini", [er(texDec(qMul(p, qSub(Q(1), p))), "Deux chemins mènent à une seule boule rouge : rouge puis verte, ou verte puis rouge.")]),
        indices: ["Il y a deux chemins dans l'arbre."], correction: T`$${pT}\times${texDec(qSub(Q(1), p))}+${texDec(qSub(Q(1), p))}\times${pT}=${texDec(p1)}$` },
      { consigne: T`Quelles valeurs peut prendre $X$ ? Donne-les dans l'ordre croissant, séparées par un point-virgule.`, cap: "variables-aleatoires",
        attendu: SOL(`${-m};${G1 - m};${G2 - m}`, [er(`0;${G1};${G2}`, "X est le gain algébrique : il faut retirer la mise.")]),
        indices: ["Pour chaque issue, ce que le joueur reçoit moins ce qu'il a payé."], correction: T`$X$ prend les valeurs $${-m}$, $${G1 - m}$ et $${G2 - m}$.` },
      { consigne: T`Calcule l'espérance $E(X)$.`, cap: "variables-aleatoires",
        attendu: N(texDec(E), "fini", [er(texDec(qAdd(E, Q(m))), "C'est l'espérance de ce que le joueur reçoit : il faut retirer la mise.")]),
        indices: [T`$P(X=${-m})=${texDec(p0)}$`, T`$E(X)=${-m}\times${texDec(p0)}+${par(G1 - m)}\times${texDec(p1)}+${G2 - m}\times${texDec(pp)}$`], correction: T`$E(X)=${par(-m)}\times${texDec(p0)}+${par(G1 - m)}\times${texDec(p1)}+${G2 - m}\times${texDec(pp)}=${texDec(E)}$` },
      { consigne: "Le jeu est-il favorable au joueur ?", cap: "variables-aleatoires",
        attendu: ouiNon(qVal(E) > 0, qVal(E) > 0 ? "L'espérance est positive : en moyenne, le joueur gagne." : "L'espérance est négative : en moyenne, le joueur perd."),
        indices: ["Regarde le signe de E(X)."], correction: T`$E(X)=${texDec(E)}$ : ${qVal(E) > 0 ? "favorable au joueur" : "défavorable au joueur"}.` }
    ]
  };
});

/* 3. Étude d'une fonction polynôme de degré 3 */
probleme("degre3", "Étude d'une fonction polynôme", ["spe", "techno"], "Dérivation, variations, tangente", ["derivees", "variations-derivee", "nombre-derive", "derivee-polynome", "tangente"], r => {
  let al, be, d;
  do { al = r.ent(-3, 1); be = al + 2 * r.ent(1, 2); d = r.ent(-5, 5); } while (al === 0 || be === 0);
  const b = -3 * (al + be) / 2, c = 3 * al * be, f = x => x ** 3 + b * x ** 2 + c * x + d;
  return {
    contexte: T`On considère la fonction $f$ définie sur $[${al - 2}\,;${be + 2}]$ par $f(x)=${texPoly({ 3: 1, 2: b, 1: c, 0: d })}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $f'(x)$.`, cap: "derivees",
        attendu: FN(texPoly({ 2: 3, 1: 2 * b, 0: c }), [er(texPoly({ 2: 3, 1: b, 0: c }), T`La dérivée de $${b}x^2$ est $${2 * b}x$.`), er(texPoly({ 2: 3, 1: 2 * b, 0: c + d }), "La dérivée d'une constante est nulle.")].filter(e => e.valeur !== texPoly({ 2: 3, 1: 2 * b, 0: c })), { prefixe: "f'(x)=" }),
        indices: [T`$(x^3)'=3x^2$, $(x^2)'=2x$, $(x)'=1$, et une constante a pour dérivée $0$.`], correction: T`$f'(x)=${texPoly({ 2: 3, 1: 2 * b, 0: c })}$` },
      { consigne: T`Vérifie que $f'(x)=3(x${plusT(-al)})(x${plusT(-be)})$, puis résous $f'(x)=0$.`, cap: "variations-derivee",
        attendu: SOL(`${al};${be}`, [er(`${-al};${-be}`, T`$x${plusT(-al)}=0$ donne $x=${al}$ : attention au signe.`)].filter(e => al !== -be)),
        indices: ["Un produit est nul si l'un de ses facteurs est nul."], correction: T`$S=\{${al}\,;${be}\}$` },
      { consigne: T`Sur l'intervalle $[${al}\,;${be}]$, la fonction $f$ est :`, cap: "variations-derivee",
        attendu: qcm(r, "décroissante", [["croissante", T`Entre les racines, $3(x${plusT(-al)})(x${plusT(-be)})$ est négatif : regarde le signe de $f'$.`], ["constante", "f′ ne s'annule qu'en deux points."]]),
        indices: [T`Le trinôme $f'(x)$ a le signe de $3$ (positif) à l'extérieur des racines, le signe contraire entre elles.`], correction: T`$f'(x)\leqslant0$ sur $[${al}\,;${be}]$ : $f$ y est décroissante.` },
      { consigne: T`Calcule le maximum local $f(${al})$.`, cap: "variations-derivee",
        attendu: N(String(f(al)), "fini", [er(String(f(be)), T`Ça, c'est $f(${be})$, le minimum local.`)].filter(e => e.valeur !== String(f(al)))),
        indices: [T`Remplace $x$ par $${al}$ dans $f(x)$.`], correction: T`$f(${al})=${f(al)}$` },
      { consigne: T`Donne l'équation réduite de la tangente à la courbe de $f$ au point d'abscisse $0$.`, cap: "nombre-derive",
        attendu: FN(texPoly({ 1: c, 0: d }), [er(texPoly({ 1: d, 0: c }), "La pente est f′(0), l'ordonnée à l'origine est f(0).")].filter(e => c !== d && d !== 0), { prefixe: "y=" }),
        indices: [T`$y=f'(0)(x-0)+f(0)$`, T`$f'(0)=${c}$ et $f(0)=${d}$.`], correction: T`$y=${texPoly({ 1: c, 0: d })}$` }
    ]
  };
});

/* 4. Trajectoire d'un ballon : second degré */
probleme("trajectoire", "La trajectoire d'un ballon", ["spe"], "Second degré", ["discriminant", "forme-canonique", "signe-trinome", "factorisation-trinome"], r => {
  const k = r.choix([1, 2, 5]), T0 = r.ent(3, 6), s = r.ent(1, 2), h = t => -k * (t - T0) * (t + s);
  const tm = Q(T0 - s, 2), hm = Q(k * (T0 + s) ** 2, 4);
  return {
    contexte: T`Un ballon est lancé depuis le haut d'un muret. Sa hauteur, en mètres, $t$ secondes après le lancer, est $h(t)=${texPoly({ 2: -k, 1: k * (T0 - s), 0: k * T0 * s }, "t")}$, pour $t\geqslant0$.`,
    aide: "",
    questions: [
      { consigne: "De quelle hauteur le ballon est-il lancé ?", cap: "discriminant",
        attendu: N(String(h(0)), "fini", [], { suffixe: T`\text{ m}` }), indices: [T`Calcule $h(0)$.`], correction: T`$h(0)=${h(0)}$ m` },
      { consigne: T`Résous dans $\mathbb{R}$ l'équation $h(t)=0$.`, cap: "discriminant",
        attendu: SOL(`${T0};${-s}`, [er(`${-T0};${s}`, "Vérifie le signe des racines en les remplaçant dans h(t).")]),
        indices: [T`$\Delta=${(k * (T0 - s)) ** 2 + 4 * k * k * T0 * s}$`, T`Ou vérifie que $h(t)=${-k === -1 ? "-" : -k}(t-${T0})(t+${s})$.`], correction: T`$h(t)=${-k === -1 ? "-" : -k}(t-${T0})(t+${s})$ : $S=\{${-s}\,;${T0}\}$.` },
      { consigne: "Au bout de combien de secondes le ballon touche-t-il le sol ?", cap: "discriminant",
        attendu: N(String(T0), "fini", [er(String(-s), "Le temps est positif : on ne garde que la solution positive.")], { suffixe: T`\text{ s}` }),
        indices: ["Garde la solution qui a un sens ici."], correction: T`Au bout de $${T0}$ s.` },
      { consigne: "À quel instant le ballon atteint-il sa hauteur maximale ?", cap: "forme-canonique",
        attendu: N(texDec(tm), "fini", [er(String(T0), "C'est l'instant où il touche le sol. Le sommet est au milieu des racines.")], { suffixe: T`\text{ s}` }),
        indices: [T`Le sommet de la parabole a pour abscisse $-\frac{b}{2a}$, ou le milieu des deux racines.`], correction: T`$t=\frac{${T0}+(${-s})}{2}=${texDec(tm)}$ s` },
      { consigne: "Quelle est cette hauteur maximale ?", cap: "forme-canonique",
        attendu: N(texDec(hm), "fini", [], { suffixe: T`\text{ m}` }), indices: [T`Calcule $h(${texDec(tm)})$.`], correction: T`$h(${texDec(tm)})=${texDec(hm)}$ m` },
      { consigne: T`Pendant quelle durée le ballon est-il au-dessus de sa hauteur de départ ? Résous $h(t)\geqslant ${h(0)}$ pour $t\geqslant0$.`, cap: "signe-trinome",
        attendu: INT(I(0, T0 - s, false, false), [er(I(0, T0, false, false), "Au bout de ce temps, le ballon est au sol, plus bas que sa hauteur de départ.")]),
        indices: [T`$h(t)\geqslant ${h(0)}\iff ${texPoly({ 2: -k, 1: k * (T0 - s) }, "t")}\geqslant0\iff ${-k === -1 ? "-" : -k}t(t-${T0 - s})\geqslant0$`], correction: T`$S=[0\,;${T0 - s}]$ : pendant $${T0 - s}$ s.` }
    ]
  };
});

/* 5. Fonction (ax + b)e^x */
probleme("exponentielle", "Une fonction avec l'exponentielle", ["spe"], "Exponentielle, dérivée d'un produit", ["exponentielle", "derivees", "variations-derivee"], r => {
  const a = r.choix([1, -1, 2, -2]), x0 = r.choix([-3, -2, -1, 2]), b = -a * x0 - a, ex = T`${coefT(-a)}e^{${x0}}`;
  const fx = affine(a, b), dx = affine(a, a + b);
  return {
    contexte: T`On considère la fonction $f$ définie sur $\mathbb{R}$ par $f(x)=(${fx})e^{x}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $f(0)$.`, cap: "exponentielle", attendu: N(String(b)), indices: [T`$e^0=1$.`], correction: T`$f(0)=${par(b)}\times1=${b}$` },
      { consigne: T`Montre que $f'(x)=(${dx})e^{x}$ : écris $f'(x)$.`, cap: "derivees",
        attendu: FN(T`(${dx})e^{x}`, [er(T`${a}e^{x}`, "C'est la dérivée d'un produit : (uv)′ = u′v + uv′."), er(T`(${fx})e^{x}`, "Tu as dérivé seulement l'exponentielle : il manque u′v.")], { prefixe: "f'(x)=" }),
        indices: [T`$u(x)=${fx}$, $v(x)=e^x$ : $u'(x)=${a}$ et $v'(x)=e^x$.`], correction: T`$f'(x)=${a}e^x+(${fx})e^x=(${dx})e^x$` },
      { consigne: T`Résous $f'(x)=0$.`, cap: "variations-derivee",
        attendu: SOL(String(x0), [er(String(-x0), "Vérifie le signe en remplaçant x par ta solution.")]),
        indices: [T`$e^x>0$ pour tout $x$ : $f'(x)=0\iff ${dx}=0$.`], correction: T`$${dx}=0\iff x=${x0}$` },
      { consigne: T`Que peut-on dire de $f$ en $${x0}$ ?`, cap: "variations-derivee",
        attendu: qcm(r, a > 0 ? `f admet un minimum en ${x0}` : `f admet un maximum en ${x0}`, [[a > 0 ? `f admet un maximum en ${x0}` : `f admet un minimum en ${x0}`, T`Regarde le signe de $${dx}$ avant et après $${x0}$.`], ["f est croissante sur ℝ", T`$f'$ change de signe en $${x0}$.`]]),
        indices: [T`$f'(x)$ a le signe de $${dx}$, une fonction affine de coefficient $${a}$.`], correction: T`$f'$ est ${a > 0 ? "négative puis positive" : "positive puis négative"} : ${a > 0 ? "minimum" : "maximum"} en $${x0}$.` },
      { consigne: T`Calcule la valeur exacte de cet extremum $f(${x0})$.`, cap: "exponentielle",
        attendu: RE(ex, [er(T`${x0 * a + b}`, T`N'oublie pas le facteur $e^{${x0}}$.`)]),
        indices: [T`$f(${x0})=(${a}\times${par(x0)}${plusT(b)})e^{${x0}}$`], correction: T`$f(${x0})=${ex}$` }
    ]
  };
});

/* 6. Géométrie repérée et produit scalaire */
probleme("triangle", "Un triangle dans un repère", ["spe"], "Produit scalaire, géométrie repérée", ["vecteurs", "produit-scalaire", "vecteur-normal", "milieu-distance"], r => {
  let A, u, v, droit;
  do { A = [r.ent(-3, 3), r.ent(-3, 3)]; u = [r.nz(-4, 4), r.nz(-4, 4)]; droit = r.oui(.6); const k = r.choix([1, -1, 2]); v = droit ? [-k * u[1], k * u[0]] : [r.nz(-4, 4), r.nz(-4, 4)]; } while (!droit && u[0] * v[0] + u[1] * v[1] === 0 || u[0] * v[1] === u[1] * v[0]);
  const Bp = [A[0] + u[0], A[1] + u[1]], Cp = [A[0] + v[0], A[1] + v[1]], ps = u[0] * v[0] + u[1] * v[1], n2 = u[0] ** 2 + u[1] ** 2, rac = Math.sqrt(n2);
  const c = -(u[0] * A[0] + u[1] * A[1]), eq = T`${texPoly({ 1: u[0] })}${u[1] < 0 ? "-" : "+"}${Math.abs(u[1]) === 1 ? "" : Math.abs(u[1])}y+c=0`;
  return {
    contexte: T`Dans un repère orthonormé, on considère les points $${ptT("A", ...A)}$, $${ptT("B", ...Bp)}$ et $${ptT("C", ...Cp)}$.`,
    aide: "",
    questions: [
      { consigne: T`Donne les coordonnées du vecteur $\overrightarrow{AB}$.`, cap: "vecteurs",
        attendu: C(cpl(...u), [er(cpl(-u[0], -u[1]), "Les coordonnées de AB s'obtiennent par B moins A.")], { prefixe: T`\overrightarrow{AB}` }),
        indices: [T`$\overrightarrow{AB}(x_B-x_A\,;y_B-y_A)$`], correction: T`$\overrightarrow{AB}(${u[0]}\,;${u[1]})$` },
      { consigne: T`Calcule $\overrightarrow{AB}\cdot\overrightarrow{AC}$.`, cap: "produit-scalaire",
        attendu: N(String(ps), "fini", [er(String(u[0] * v[1] + u[1] * v[0]), "On multiplie les abscisses entre elles et les ordonnées entre elles.")].filter(e => e.valeur !== String(ps))),
        indices: [T`$\overrightarrow{AC}(${v[0]}\,;${v[1]})$`, T`$xx'+yy'$`], correction: T`$${u[0]}\times${par(v[0])}+${par(u[1])}\times${par(v[1])}=${ps}$` },
      { consigne: T`Le triangle $ABC$ est-il rectangle en $A$ ?`, cap: "produit-scalaire",
        attendu: ouiNon(ps === 0, ps === 0 ? "Le produit scalaire est nul : les vecteurs sont orthogonaux." : "Le produit scalaire n'est pas nul : l'angle en A n'est pas droit."),
        indices: ["Rectangle en A si et seulement si le produit scalaire est nul."], correction: ps === 0 ? T`Produit scalaire nul : $ABC$ est rectangle en $A$.` : T`Produit scalaire non nul : $ABC$ n'est pas rectangle en $A$.` },
      { consigne: T`Calcule la longueur $AB$.`, cap: "milieu-distance",
        attendu: RE(Number.isInteger(rac) ? String(rac) : T`\sqrt{${n2}}`, [er(String(n2), T`Ça, c'est $AB^2$ : prends la racine carrée.`)]),
        indices: [T`$AB=\sqrt{(x_B-x_A)^2+(y_B-y_A)^2}$`], correction: T`$AB=\sqrt{${u[0] ** 2}+${u[1] ** 2}}=${Number.isInteger(rac) ? rac : T`\sqrt{${n2}}`}$` },
      { consigne: T`La droite $d$ passe par $A$ et a pour vecteur normal $\overrightarrow{AB}$. Elle a une équation de la forme $${eq}$ : que vaut $c$ ?`, cap: "vecteur-normal",
        attendu: N(String(c), "fini", c ? [er(String(-c), "Remplace x et y par les coordonnées de A : la somme doit être nulle.")] : [], { prefixe: "c=" }),
        indices: [T`$A$ est sur $d$ : $${u[0]}\times${par(A[0])}+${par(u[1])}\times${par(A[1])}+c=0$.`], correction: T`$${u[0] * A[0] + u[1] * A[1]}+c=0$ donc $c=${c}$.` }
    ]
  };
});

/* 7. Enquête de satisfaction : tableau croisé */
probleme("enquete", "Une enquête de satisfaction", ["spec", "techno"], "Tableau croisé, fréquences conditionnelles", ["croises", "proba-cond", "proportions"], r => {
  const nA = r.choix([60, 80, 100]), nL = 200 - nA, sA = 4 * r.ent(Math.ceil(nA * .4 / 4), Math.floor(nA * .9 / 4)), sL = 10 * r.ent(Math.ceil(nL * .3 / 10), Math.floor(nL * .9 / 10)), S = sA + sL;
  const fA = Q(sA, nA), fL = Q(sL, nL);
  if (qEq(fA, fL)) return PROBLEMES.find(p => p.id === "enquete").gen(r);
  const tab = tableau(["Affaires", "Loisirs", "Total"], ["Satisfait", "Non satisfait", "Total"], [[sA, nA - sA, nA], [sL, nL - sL, nL], [S, 200 - S, 200]]);
  return {
    contexte: `Une compagnie aérienne interroge 200 clients : ils voyagent pour leurs affaires ou pour leurs loisirs, et se disent satisfaits ou non.${tab}`,
    aide: "",
    questions: [
      { consigne: "Quelle est la proportion de clients satisfaits ? (fraction ou nombre décimal)", cap: "croises",
        attendu: N(texDec(Q(S, 200)), "fini", [er(String(S), "On demande une proportion : divise par l'effectif total.")]),
        indices: ["Effectif des satisfaits ÷ effectif total."], correction: T`$\frac{${S}}{200}=${texDec(Q(S, 200))}$` },
      { consigne: "Parmi les clients qui voyagent pour leurs affaires, quelle est la proportion de satisfaits ?", cap: "croises",
        attendu: N(texDec(fA), "fini", [er(texDec(Q(sA, 200)), "Parmi les clients d'affaires : on divise par leur effectif, pas par 200."), er(texQ(Q(sA, S)), "Ça, c'est la part des clients d'affaires parmi les satisfaits.")].filter(e => S !== nA)),
        indices: [`On se restreint à la ligne « Affaires » : ${nA} clients.`], correction: T`$\frac{${sA}}{${nA}}=${texDec(fA)}$` },
      { consigne: "Parmi les clients satisfaits, quelle est la proportion de ceux qui voyagent pour leurs affaires ?", cap: "proba-cond",
        attendu: N(texQ(Q(sA, S)), "fini", [er(texDec(fA), "Ça, c'est la part des satisfaits parmi les clients d'affaires : l'ordre compte.")].filter(e => S !== nA)),
        indices: [`On se restreint à la colonne « Satisfait » : ${S} clients.`], correction: T`$\frac{${sA}}{${S}}=${texQ(Q(sA, S))}$` },
      { consigne: T`On choisit un client au hasard. Quelle est la probabilité qu'il voyage pour ses loisirs et soit satisfait ?`, cap: "proba-cond",
        attendu: N(texDec(Q(sL, 200)), "fini", [er(texDec(fL), "« Et » : on compte les clients des deux catégories à la fois, parmi les 200.")]),
        indices: ["Intersection : la case Loisirs et Satisfait, sur 200."], correction: T`$\frac{${sL}}{200}=${texDec(Q(sL, 200))}$` },
      { consigne: "Les clients d'affaires sont-ils, en proportion, plus souvent satisfaits que les clients de loisirs ?", cap: "croises",
        attendu: ouiNon(qVal(fA) > qVal(fL), "Compare les fréquences conditionnelles, pas les effectifs."),
        indices: [`Calcule la proportion de satisfaits parmi les clients de loisirs : ${sL} sur ${nL}.`], correction: T`$${texDec(fA)}$ pour les affaires, $${texDec(fL)}$ pour les loisirs.` }
    ]
  };
});

/* 8. Deux villes : croissance linéaire ou exponentielle */
probleme("deux-villes", "Deux villes qui grandissent", ["spec", "techno"], "Suites arithmétiques et géométriques", ["suites-modeles", "suites-arith", "suites-geo"], r => {
  let u0, ra, v0, n;
  do { u0 = r.choix([6000, 7000, 8000, 9000, 10000]); ra = r.choix([200, 300, 400, 500]); v0 = r.choix([4000, 5000, 6000]); n = [...Array(9).keys()].find(k => v0 * 1.1 ** k > u0 + ra * k); } while (!n || n < 3 || n > 7);
  const pw = k => texDec(qPow(Q(11, 10), k));
  return {
    contexte: T`En 2026, la ville A compte $${milliers(u0)}$ habitants et gagne $${ra}$ habitants par an. La ville B compte $${milliers(v0)}$ habitants et sa population augmente de $10\,\%$ par an. On note $a_n$ et $b_n$ les populations des villes A et B en $2026+n$.`,
    aide: aideCalcul([2, 3, 4, 5, 6, 7].map(k => [`1{,}1^{${k}}`, pw(k)])),
    questions: [
      { consigne: T`Calcule $a_1$ et $b_1$ : donne $b_1$.`, cap: "suites-modeles",
        attendu: N(String(v0 * 11 / 10), "fini", [er(String(v0 + 10), "Augmenter de 10 %, c'est multiplier par 1,1.")]),
        indices: ["Multiplie par 1,1."], correction: T`$a_1=${milliers(u0 + ra)}$ et $b_1=${milliers(v0)}\times1{,}1=${milliers(v0 * 11 / 10)}$` },
      { consigne: T`Exprime $a_n$ en fonction de $n$.`, cap: "suites-arith",
        attendu: FN(T`${u0}+${ra}n`, [er(T`${u0}\times${ra}^{n}`, "La population augmente de la même quantité chaque année : suite arithmétique.")], { lettre: "n", points: [0, 1, 2, 3, 4], prefixe: "a_n=" }),
        indices: ["Suite arithmétique de raison r : a_n = a_0 + nr."], correction: T`$a_n=${milliers(u0)}+${ra}n$` },
      { consigne: T`Exprime $b_n$ en fonction de $n$.`, cap: "suites-geo",
        attendu: FN(T`${v0}\times1{,}1^{n}`, [er(T`${v0}+${v0 / 10}n`, "La hausse est un pourcentage de la population de l'année précédente : suite géométrique.")], { lettre: "n", points: [0, 1, 2, 3, 4], prefixe: "b_n=" }),
        indices: ["Suite géométrique de raison q : b_n = b_0 × qⁿ."], correction: T`$b_n=${milliers(v0)}\times1{,}1^{n}$` },
      { consigne: T`Calcule $b_4$ (à l'unité près).`, cap: "suites-geo",
        attendu: N(String(Math.round(v0 * 1.4641)), "fini", [er(texDec(Q(Math.round(v0 * 14641), 10000)), "Arrondis à l'unité : on compte des habitants.", "forme")].filter(e => !Number.isInteger(v0 * 1.4641))),
        indices: [T`$1{,}1^4=1{,}4641$`], correction: T`$b_4=${milliers(v0)}\times1{,}4641\approx${milliers(Math.round(v0 * 1.4641))}$` },
      { consigne: "En quelle année la ville B dépassera-t-elle la ville A pour la première fois ? Donne l'année.", cap: "suites-modeles",
        attendu: N(String(2026 + n), "fini", [er(String(2025 + n), `En ${2025 + n}, la ville B n'a pas encore dépassé la ville A.`), er(String(n), `n = ${n} correspond à l'année 2026 + ${n}.`)]),
        indices: ["Compare a_n et b_n pour n = 3, 4, 5… avec l'aide au calcul."], correction: T`$a_{${n - 1}}=${milliers(u0 + ra * (n - 1))}$ et $b_{${n - 1}}\approx${milliers(Math.round(v0 * 1.1 ** (n - 1)))}$ ; $a_{${n}}=${milliers(u0 + ra * n)}$ et $b_{${n}}\approx${milliers(Math.round(v0 * 1.1 ** n))}$ : en $${2026 + n}$.` }
    ]
  };
});

/* 9. Évolutions successives et indices */
probleme("prix-indices", "Le prix d'un article", ["spec", "techno"], "Évolutions successives, indices", ["evolutions", "indices", "proportions"], r => {
  let a, b, P0, cm;
  do { a = r.choix([10, 20, 25, 30, 40, 50]); b = r.choix([10, 20, 25, 30, 40]); P0 = r.choix([40, 60, 80, 120, 200]); cm = qMul(Q(100 + a, 100), Q(100 - b, 100)); } while (a === b || !qEstDecimal(qMul(Q(P0), cm)));
  const ev = qMul(qSub(cm, Q(1)), Q(100)), I1 = 100 + a, I2 = qMul(cm, Q(100));
  return {
    contexte: T`Un article coûte $${P0}$ € en 2024. Son prix augmente de $${a}\,\%$ en 2025, puis baisse de $${b}\,\%$ en 2026.`,
    aide: "",
    questions: [
      { consigne: "Quel est le prix de l'article en 2025 ?", cap: "evolutions",
        attendu: N(texDec(qMul(Q(P0), Q(100 + a, 100))), "fini", [er(String(P0 + a), `On augmente de ${a} %, pas de ${a} €.`)], { suffixe: T`\text{ €}` }), indices: [T`Multiplie par $1+\frac{${a}}{100}$.`], correction: T`$${P0}\times${texDec(Q(100 + a, 100))}=${texDec(qMul(Q(P0), Q(100 + a, 100)))}$ €` },
      { consigne: "Quel est le coefficient multiplicateur global entre 2024 et 2026 ?", cap: "evolutions",
        attendu: N(texDec(cm), "fini", [er(texDec(Q(100 + a - b, 100)), "Les pourcentages ne s'additionnent pas : on multiplie les coefficients.")].filter(e => !qEq(Q(100 + a - b, 100), cm))),
        indices: [T`$${texDec(Q(100 + a, 100))}\times${texDec(Q(100 - b, 100))}$`], correction: T`$${texDec(Q(100 + a, 100))}\times${texDec(Q(100 - b, 100))}=${texDec(cm)}$` },
      { consigne: "Quelle est l'évolution globale du prix, en pourcentage ? (négatif pour une baisse)", cap: "evolutions",
        attendu: N(texDec(ev), "fini", [er(String(a - b), "Les pourcentages successifs ne s'additionnent pas.")].filter(e => !qEq(Q(a - b), ev)), { suffixe: T`\,\%`, pourcent: true }),
        indices: ["Taux = coefficient multiplicateur − 1, en pourcentage."], correction: T`$${texDec(cm)}-1=${texDec(qSub(cm, Q(1)))}$, soit $${texDec(ev)}\,\%$.` },
      { consigne: "En prenant 2024 comme base 100, quel est l'indice du prix en 2026 ?", cap: "indices",
        attendu: N(texDec(I2), "fini", [er(String(100 + a - b), "L'indice suit le coefficient multiplicateur global, pas la somme des pourcentages.")].filter(e => !qEq(Q(100 + a - b), I2))),
        indices: [T`Indice = $100\times$ coefficient multiplicateur global.`], correction: T`$100\times${texDec(cm)}=${texDec(I2)}$` },
      { consigne: T`L'indice de 2025 est $${I1}$. Quelle est l'évolution, en pourcentage, entre 2025 et 2026 ?`, cap: "indices",
        attendu: N(String(-b), "fini", [er(texDec(qSub(I2, Q(I1))), "La différence des indices n'est pas un pourcentage d'évolution : c'est le rapport qui compte."), er(String(b), "Le prix baisse : l'évolution est négative.")].filter(e => !qEq(qSub(I2, Q(I1)), Q(-b))), { suffixe: T`\,\%`, pourcent: true }),
        indices: [T`$\frac{${texDec(I2)}}{${I1}}=${texDec(Q(100 - b, 100))}$`], correction: T`$\frac{${texDec(I2)}}{${I1}}-1=${texDec(Q(-b, 100))}$, soit $${-b}\,\%$.` }
    ]
  };
});

/* 10. Ajustement affine d'un nuage de points */
probleme("ajustement", "Le nombre d'abonnés d'un club", ["spec", "techno"], "Statistiques à deux variables, ajustement affine", ["ajustement-affine", "indicateurs"], r => {
  const a = r.choix([Q(3, 2), Q(2), Q(5, 2), Q(3), Q(4)]), b = r.ent(4, 9) * 10, bruit = r.melange([1, -1, 2, -2, 0, 0]);
  const xs = [0, 1, 2, 3, 4, 5], ys = xs.map((x, i) => qAdd(qAdd(qMul(a, Q(x)), Q(b)), Q(bruit[i])));
  const xm = Q(5, 2), ym = qAdd(qMul(a, xm), Q(b)), f = x => qAdd(qMul(a, Q(x)), Q(b));
  let K = r.ent(Math.ceil(qVal(f(7))) + 1, Math.floor(qVal(f(11)))), n = 0; while (qVal(f(n)) <= K) n++;
  const eq = T`y=${texDec(a)}x+${b}`;
  return {
    contexte: T`Le tableau donne le nombre $y_i$ d'abonnés d'un club, $x_i$ années après son ouverture en 2020.${tab2("Rang $x_i$", xs, "Abonnés $y_i$", ys.map(texDec))}Un logiciel donne, pour ce nuage de points, la droite d'ajustement $d$ d'équation $${eq}$.`,
    aide: "",
    questions: [
      { consigne: T`Donne les coordonnées du point moyen $G$ du nuage.`, cap: "indicateurs",
        attendu: C(cpl(xm, ym), [er(cpl(Q(5), ym), "L'abscisse du point moyen est la moyenne des rangs, pas le plus grand rang.")], { prefixe: "G" }),
        indices: [T`$\bar x=\frac{0+1+2+3+4+5}{6}$`, T`$\bar y$ : additionne les six nombres d'abonnés, puis divise par 6.`], correction: T`$\bar x=${texDec(xm)}$ et $\bar y=\frac{${texDec(qMul(ym, Q(6)))}}{6}=${texDec(ym)}$ : $G(${texDec(xm)}\,;${texDec(ym)})$.` },
      { consigne: T`Calcule $${texDec(a)}\times${texDec(xm)}+${b}$. Que peut-on en déduire ?`, cap: "ajustement-affine",
        attendu: N(texDec(ym)), indices: ["La droite d'ajustement passe par le point moyen."], correction: T`$${texDec(a)}\times${texDec(xm)}+${b}=${texDec(ym)}=\bar y$ : $G$ est sur la droite $d$.` },
      { consigne: "Selon ce modèle, combien le club compterait-il d'abonnés en 2028 ?", cap: "ajustement-affine",
        attendu: N(texDec(f(8)), "fini", [er(texDec(f(2028)), "x est le rang de l'année depuis 2020 : en 2028, x = 8."), er(texDec(f(7)), "En 2028, le rang est 8 (2020 a le rang 0).")]),
        indices: [T`2028 correspond à $x=8$.`], correction: T`$${texDec(a)}\times8+${b}=${texDec(f(8))}$ abonnés.` },
      { consigne: T`Selon ce modèle, en quelle année le club dépassera-t-il $${K}$ abonnés ?`, cap: "ajustement-affine",
        attendu: N(String(2020 + n), "fini", [er(String(n), `Le rang ${n} correspond à l'année 2020 + ${n}.`), er(String(2019 + n), `En ${2019 + n}, le modèle donne au plus ${K} abonnés.`)]),
        indices: [T`Résous $${texDec(a)}x+${b}>${K}$, puis prends le premier rang entier.`], correction: T`$${texDec(a)}x+${b}>${K}\iff x>${texDec(qDiv(Q(K - b), a))}$ : premier rang $${n}$, soit en $${2020 + n}$.` },
      { consigne: T`Que représente le coefficient $${texDec(a)}$ de l'équation ?`, cap: "ajustement-affine",
        attendu: qcm(r, `Le club gagne environ ${txtDec(a)} abonnés par an`, [[`Le club comptait ${txtDec(a)} abonnés en 2020`, "Le nombre d'abonnés en 2020 (x = 0) est donné par l'ordonnée à l'origine."], [`Le nombre d'abonnés augmente de ${txtDec(a)} % par an`, "Le modèle est affine : la hausse est un nombre d'abonnés, pas un pourcentage."]]),
        indices: ["Quand x augmente de 1, de combien y augmente-t-il ?"], correction: T`Quand $x$ augmente de 1, $y$ augmente de $${texDec(a)}$ : environ $${texDec(a)}$ abonnés de plus chaque année.` }
    ]
  };
});

/* 11. Test de dépistage : probabilités conditionnelles */
probleme("depistage", "Un test de dépistage", ["spe", "spec", "techno"], "Probabilités conditionnelles, arbre", ["proba-cond", "probas-totales"], r => {
  const p = r.choix([Q(2, 100), Q(5, 100), Q(1, 10)]), s = r.choix([Q(9, 10), Q(95, 100), Q(98, 100)]), f = r.choix([Q(5, 100), Q(1, 10)]);
  const MT = qMul(p, s), NT = qMul(qSub(Q(1), p), f), PT = qAdd(MT, NT), PMT = qDiv(MT, PT), arr = Math.round(qVal(PMT) * 100) / 100;
  const d = texDec;
  return {
    contexte: T`Dans une population, $${d(qMul(p, Q(100)))}\,\%$ des personnes sont atteintes d'une maladie. Un test de dépistage est positif chez $${d(qMul(s, Q(100)))}\,\%$ des malades, et aussi, à tort, chez $${d(qMul(f, Q(100)))}\,\%$ des personnes non malades. On choisit une personne au hasard ; on note $M$ « elle est malade » et $T$ « son test est positif ».`,
    aide: aideCalcul([[`${d(MT)}\\div${d(PT)}`, `${d(Q(Math.round(qVal(PMT) * 1000), 1000))}\\ldots`]]),
    questions: [
      { consigne: T`Calcule $P(M\cap T)$.`, cap: "proba-cond",
        attendu: N(d(MT), "fini", [er(d(s), T`$P_M(T)$ est la probabilité sachant $M$ ; pour $M\cap T$, on multiplie par $P(M)$.`)]),
        indices: [T`$P(M\cap T)=P(M)\times P_M(T)$`], correction: T`$${d(p)}\times${d(s)}=${d(MT)}$` },
      { consigne: T`Calcule $P(\overline{M}\cap T)$.`, cap: "proba-cond",
        attendu: N(d(NT), "fini", [er(d(qMul(p, f)), T`$P(\overline{M})=1-${d(p)}$.`)]),
        indices: [T`$P(\overline{M})=${d(qSub(Q(1), p))}$`], correction: T`$${d(qSub(Q(1), p))}\times${d(f)}=${d(NT)}$` },
      { consigne: T`Calcule $P(T)$.`, cap: "probas-totales",
        attendu: N(d(PT), "fini", [er(d(MT), "Un test peut être positif chez un malade ou chez une personne non malade : formule des probabilités totales.")]),
        indices: ["Formule des probabilités totales : additionne les deux chemins qui mènent à T."], correction: T`$P(T)=${d(MT)}+${d(NT)}=${d(PT)}$` },
      { consigne: T`Le test d'une personne est positif. Quelle est la probabilité qu'elle soit malade ? Arrondis au centième.`, cap: "proba-cond",
        attendu: N(d(Q(Math.round(arr * 100), 100)), "fini", [er(d(s), T`Ça, c'est $P_M(T)$. On cherche $P_T(M)$ : l'ordre compte.`), er(d(MT), T`Ça, c'est $P(M\cap T)$ : il faut diviser par $P(T)$.`)]),
        indices: [T`$P_T(M)=\frac{P(M\cap T)}{P(T)}$`, "Utilise l'aide au calcul."], correction: T`$P_T(M)=\frac{${d(MT)}}{${d(PT)}}\approx${d(Q(Math.round(arr * 100), 100))}$` },
      { consigne: "Que peut-on en conclure ?", cap: "proba-cond",
        attendu: qcm(r, arr < .5 ? "Un test positif ne suffit pas : la personne a plus de chances de ne pas être malade" : "Un test positif rend la maladie probable, mais pas certaine", [[arr < .5 ? "Un test positif prouve que la personne est malade" : "Un test positif prouve que la personne est malade", "Une probabilité inférieure à 1 ne prouve rien avec certitude."], ["Le test ne sert à rien", "Sans test, la probabilité d'être malade n'est que P(M) : un test positif l'augmente beaucoup."]]),
        indices: [T`Compare $P_T(M)$ à $0{,}5$ et à $P(M)$.`], correction: T`$P_T(M)\approx${d(Q(Math.round(arr * 100), 100))}$, bien plus que $P(M)=${d(p)}$, mais ${arr < .5 ? "moins de 0,5" : "moins de 1"}.` }
    ]
  };
});

/* 12. Bénéfice d'une entreprise : second degré factorisé et dérivée */
probleme("benefice", "Le bénéfice d'un atelier", ["spec", "techno"], "Second degré factorisé, dérivée", ["degre2-factorise", "derivee-polynome", "signes"], r => {
  const k = r.choix([1, 2, 5]), a = r.ent(1, 4) * 2, b = a + 2 * r.ent(3, 8), B = x => -k * (x - a) * (x - b), m = (a + b) / 2;
  const dev = texPoly({ 2: -k, 1: k * (a + b), 0: -k * a * b });
  return {
    contexte: T`Un atelier fabrique entre $0$ et $${b + 4}$ objets par jour. Son bénéfice, en euros, pour $x$ objets est $B(x)=${-k === -1 ? "-" : -k}(x-${a})(x-${b})$, c'est-à-dire $B(x)=${dev}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $B(0)$ et interprète : donne $B(0)$.`, cap: "degre2-factorise",
        attendu: N(String(B(0)), "fini", [er(String(-B(0)), T`$B(0)=${-k === -1 ? "-" : -k}\times(-${a})\times(-${b})$ : compte les signes « moins ».`)], { suffixe: T`\text{ €}` }),
        indices: [T`Remplace $x$ par $0$ dans la forme factorisée.`], correction: T`$B(0)=${B(0)}$ : sans production, l'atelier perd $${-B(0)}$ € (les frais fixes).` },
      { consigne: T`Pour combien d'objets le bénéfice est-il nul ? Résous $B(x)=0$.`, cap: "degre2-factorise",
        attendu: SOL(`${a};${b}`, [er(`${-a};${-b}`, T`$x-${a}=0$ donne $x=${a}$.`)]),
        indices: ["Un produit est nul si l'un de ses facteurs est nul."], correction: T`$S=\{${a}\,;${b}\}$` },
      { consigne: T`Pour quelles quantités l'atelier fait-il un bénéfice positif ? Donne l'intervalle des $x$ tels que $B(x)>0$.`, cap: "signes",
        attendu: INT(I(a, b, true, true), [er(I(a, b, false, false), "En a et en b, le bénéfice est nul, pas positif : les crochets sont ouverts."), er(I(0, a, false, true), "Avant la première racine, le bénéfice est négatif : regarde le signe du coefficient de x².")]),
        indices: [T`Le coefficient de $x^2$ est $${-k}$ : la parabole est tournée vers le bas, positive entre les racines.`], correction: T`$B(x)>0$ pour $x\in\,]${a}\,;${b}[$.` },
      { consigne: T`Calcule $B'(x)$.`, cap: "derivee-polynome",
        attendu: FN(texPoly({ 1: -2 * k, 0: k * (a + b) }), [er(texPoly({ 1: -k, 0: k * (a + b) }), T`La dérivée de $x^2$ est $2x$.`)], { prefixe: "B'(x)=" }),
        indices: [T`Pars de la forme développée $B(x)=${dev}$.`], correction: T`$B'(x)=${texPoly({ 1: -2 * k, 0: k * (a + b) })}$` },
      { consigne: "Combien d'objets faut-il fabriquer pour un bénéfice maximal, et quel est ce bénéfice ? Donne le bénéfice maximal.", cap: "derivee-polynome",
        attendu: N(String(B(m)), "fini", [er(String(m), `${m} est le nombre d'objets ; on demande le bénéfice B(${m}).`)].filter(e => m !== B(m)), { suffixe: T`\text{ €}` }),
        indices: [T`$B'(x)=0$ pour $x=${m}$, le milieu des racines.`], correction: T`$B'(x)>0$ avant $${m}$ et $B'(x)<0$ après : maximum pour $${m}$ objets, $B(${m})=${B(m)}$ €.` }
    ]
  };
});

/* 13. Répondre au hasard à un QCM : épreuves de Bernoulli répétées */
probleme("qcm-hasard", "Répondre au hasard à un QCM", ["spe", "spec", "techno"], "Épreuves indépendantes, arbre", ["bernoulli-repetition", "probas-totales", "proba-cond"], r => {
  const k = r.choix([2, 3, 4, 5]), p = Q(1, k), q = Q(k - 1, k), tQ = texQ;
  const tout = qPow(p, 3), rien = qPow(q, 3), un = qMul(Q(3), qMul(p, qMul(q, q)));
  return {
    contexte: T`Un questionnaire comporte trois questions. Pour chacune, ${k === 2 ? "deux réponses sont proposées" : `$${k}$ réponses sont proposées`}, dont une seule est juste. Un élève répond au hasard à chaque question, de façon indépendante. On s'intéresse au nombre de bonnes réponses.`,
    aide: "",
    questions: [
      { consigne: "Quelle est la probabilité que l'élève réponde juste aux trois questions ? (fraction)", cap: "bernoulli-repetition",
        attendu: N(tQ(tout), "fini", [er(tQ(qMul(Q(3), p)), "Les trois réponses justes, c'est un seul chemin de l'arbre : on multiplie les probabilités.")]),
        indices: [T`Chaque réponse est juste avec la probabilité $${tQ(p)}$.`], correction: T`$\left(${tQ(p)}\right)^3=${tQ(tout)}$` },
      { consigne: "Quelle est la probabilité qu'il ne donne aucune bonne réponse ?", cap: "bernoulli-repetition",
        attendu: N(tQ(rien), "fini", [er(tQ(qSub(Q(1), tout)), "Ça, c'est le contraire de « trois bonnes réponses ». « Aucune » : trois fausses.")]),
        indices: [T`Une réponse est fausse avec la probabilité $${tQ(q)}$.`], correction: T`$\left(${tQ(q)}\right)^3=${tQ(rien)}$` },
      { consigne: "Quelle est la probabilité qu'il donne au moins une bonne réponse ?", cap: "probas-totales",
        attendu: N(tQ(qSub(Q(1), rien)), "fini", [er(tQ(rien), "« Au moins une » est l'événement contraire de « aucune ».")]),
        indices: ["Passe par l'événement contraire."], correction: T`$1-${tQ(rien)}=${tQ(qSub(Q(1), rien))}$` },
      { consigne: "Quelle est la probabilité qu'il donne exactement une bonne réponse ?", cap: "bernoulli-repetition",
        attendu: N(tQ(un), "fini", [er(tQ(qMul(p, qMul(q, q))), "Trois chemins mènent à une seule bonne réponse : elle peut être la première, la deuxième ou la troisième.")]),
        indices: ["Combien de chemins de l'arbre donnent une seule bonne réponse ?"], correction: T`$3\times${tQ(p)}\times\left(${tQ(q)}\right)^2=${tQ(un)}$` },
      { consigne: "Répondre au hasard donne-t-il plus de chances d'avoir au moins une bonne réponse que de n'en avoir aucune ?", cap: "probas-totales",
        attendu: ouiNon(qVal(rien) < .5, qVal(rien) < .5 ? "P(au moins une) est supérieure à 1/2." : "P(aucune) est supérieure à 1/2 : avec autant de choix, on a plus de chances de tout rater."),
        indices: ["Compare les deux probabilités, ou compare P(aucune) à 1/2."], correction: T`$P(\text{aucune})=${tQ(rien)}$ et $P(\text{au moins une})=${tQ(qSub(Q(1), rien))}$.` }
    ]
  };
});

/* Sujet de deuxième partie : deux exercices différents du profil, 14 points. */
function sujetProblemes(r, profil, nb = 2) {
  const l = r.melange(PROBLEMES.filter(p => p.profils.includes(profil)));
  if (!l.every(p => p.famille)) return l.slice(0, nb);
  const pris = [], fams = new Set();                    // d'abord une famille différente par exercice
  for (const p of l) if (pris.length < nb && !fams.has(p.famille)) { pris.push(p); fams.add(p.famille); }
  for (const p of l) if (pris.length < nb && !pris.includes(p)) pris.push(p);
  return pris;
}
