"use strict";
/* Deuxième partie de l'épreuve anticipée de mathématiques (14 points) : des exercices à plusieurs questions
   enchaînées, sans calculatrice, avec une « aide au calcul » quand il faut. Chaque générateur rend
   { contexte, aide, questions: [{ consigne, attendu, indices, correction, cap }] }.
   profils : spe (spécialité), spec (maths spécifiques), techno (voie technologique). Un exercice vaut 4 à 7 points ;
   un sujet blanc de deuxième partie en compte deux ou trois, 14 points en tout. Chargé après automatismes.js (qcm, tableau, milliers). */

const PROBLEMES = [];
const probleme = (id, titre, profils, theme, caps, gen, points = 7) => PROBLEMES.push({ id, titre, profils, theme, caps, gen, points });
const aideCalcul = l => l.map(([g, d]) => `$${g}=${d}$`).join(" ; ");
const euros = n => T`${milliers(n)}\text{ €}`;
/* Programme Python affiché dans un énoncé (indentation conservée, « < » échappé). */
const codePy = lignes => `<pre class="code-py"><code>${lignes.join("\n").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code></pre>`;
const pyDec = v => String(v);                       // 0.01 → « 0.01 » : point décimal, comme en Python
const decFr = v => texDec(Q(Math.round(v * 1e6), 1e6)); // 0.01 → 0{,}01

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

/* ---------- Exercices écrits d'après les sujets de l'épreuve anticipée 2026 (annales APMEP) ----------
   Comme dans les sujets, la deuxième partie compte deux ou trois exercices dont les barèmes font 14 points
   (7 + 7, 5 + 5 + 4, 6 + 4 + 4…). Énoncés propres à Tremplin : seules les structures sont reprises. */
const vraiFaux = (vrai, msg) => ({ type: "qcm", choix: ["Vrai", "Faux"], valeur: vrai ? 0 : 1, erreurs: [{ valeur: vrai ? 1 : 0, msg }] });
const decV = v => texDec(Q(Math.round(v * 1e6), 1e6));

/* 14. Spécialité : trois affirmations indépendantes, vrai ou faux */
const AFF_1RE = [
  r => { const k = r.nz(-5, 5), plus = r.oui();       // discriminant avec paramètre
    return { cap: "discriminant", aff: T`Pour tout réel $u$, l'équation $x^2${k === 1 ? "+" : k === -1 ? "-" : plusT(k)}x${plus ? "-" : "+"}u^2=0$ admet deux solutions réelles distinctes.`, vrai: plus,
      msg: plus ? T`$\Delta=${k * k}+4u^2>0$ pour tout $u$.` : T`$\Delta=${k * k}-4u^2$ est négatif dès que $u$ est grand : par exemple pour $u=${Math.abs(k)}$.`,
      corr: plus ? T`$\Delta=${par(k)}^2+4u^2=${k * k}+4u^2>0$ : deux solutions pour tout $u$. Vrai.` : T`$\Delta=${k * k}-4u^2$ ; pour $u=${Math.abs(k)}$, $\Delta=${-3 * k * k}<0$ : pas de solution. Faux.` }; },
  r => { const a = r.choix([2, 3, 4, 5]), c = r.choix([1, 3, 5, 7]), bon = r.oui();   // suite géométrique de raison 1/a
    return { cap: "suites-geo", aff: T`La suite définie par $u_n=${c === 1 ? "" : c + T`\times`}${a}^{-n}$ est géométrique de raison $${bon ? T`\frac{1}{${a}}` : a}$.`, vrai: bon,
      msg: bon ? T`$\frac{u_{n+1}}{u_n}=${a}^{-1}=\frac{1}{${a}}$.` : T`$\frac{u_{n+1}}{u_n}=${a}^{-(n+1)+n}=${a}^{-1}$ : la raison est $\frac{1}{${a}}$.`,
      corr: T`$\frac{u_{n+1}}{u_n}=\frac{${a}^{-n-1}}{${a}^{-n}}=${a}^{-1}=\frac{1}{${a}}$ : la suite est géométrique de raison $\frac{1}{${a}}$. ${bon ? "Vrai." : "Faux."}` }; },
  r => { const c = r.ent(-3, 3), t = r.nz(-3, 4), bon = r.oui(), yA = t + 1 + c + (bon ? 0 : r.choix([1, -1]));   // tangente à e^x + c en 0
    const f = c ? T`e^{x}${plusT(c)}` : T`e^{x}`;
    return { cap: "exponentielle", aff: T`La tangente à la courbe de $f(x)=${f}$ au point d'abscisse $0$ passe par le point $A(${t}\,;${yA})$.`, vrai: bon,
      msg: T`La tangente a pour équation $y=x${plusT(1 + c)}$ : pour $x=${t}$, $y=${t + 1 + c}$.`,
      corr: T`$f(0)=${1 + c}$ et $f'(0)=e^{0}=1$ : tangente $y=x${plusT(1 + c)}$. Pour $x=${t}$ : $y=${t + 1 + c}${bon ? "" : T`\neq${yA}`}$. ${bon ? "Vrai." : "Faux."}` }; },
  r => { const k = r.choix([1, 2, 3]), bon = r.oui(), x0 = bon ? -k : k;   // maximum local d'un polynôme de degré 3
    return { cap: "variations-derivee", aff: T`La fonction $f(x)=x^3-${3 * k * k}x$ admet un maximum local en $x=${x0}$.`, vrai: bon,
      msg: T`$f'(x)=3x^2-${3 * k * k}=3(x-${k})(x+${k})$ : $f'$ passe de $+$ à $-$ en $-${k}$ (maximum) et de $-$ à $+$ en $${k}$ (minimum).`,
      corr: T`$f'(x)=3(x-${k})(x+${k})$ est positive à l'extérieur des racines : maximum local en $-${k}$, minimum local en $${k}$. ${bon ? "Vrai." : "Faux."}` }; },
  r => { const [pa, pb] = r.choix([[Q(2, 5), Q(1, 2)], [Q(3, 10), Q(1, 2)], [Q(1, 4), Q(2, 5)], [Q(3, 5), Q(1, 2)]]), bon = r.oui(), pab = bon ? qMul(pa, pb) : qAdd(qMul(pa, pb), Q(1, 10));
    return { cap: "probas-totales", aff: T`$P(A)=${texDec(pa)}$, $P(B)=${texDec(pb)}$ et $P(A\cap B)=${texDec(pab)}$ : les événements $A$ et $B$ sont indépendants.`, vrai: bon,
      msg: T`Indépendants si et seulement si $P(A\cap B)=P(A)\times P(B)=${texDec(qMul(pa, pb))}$.`,
      corr: T`$P(A)\times P(B)=${texDec(pa)}\times${texDec(pb)}=${texDec(qMul(pa, pb))}$, ${bon ? "égal" : "différent de"} $P(A\cap B)=${texDec(pab)}$. ${bon ? "Vrai." : "Faux."}` }; },
  r => { const a = r.nz(-5, 5), b = r.nz(-5, 5), bon = r.oui(), v = bon ? [-b, a] : [b, a];   // orthogonalité
    if (!bon && a * b === 0) return AFF_1RE[5](r);
    return { cap: "produit-scalaire", aff: T`Les vecteurs $\vec u(${a}\,;${b})$ et $\vec v(${v[0]}\,;${v[1]})$ sont orthogonaux.`, vrai: bon || a * v[0] + b * v[1] === 0,
      msg: T`$\vec u\cdot\vec v=${a}\times${par(v[0])}+${par(b)}\times${par(v[1])}=${a * v[0] + b * v[1]}$.`,
      corr: T`$\vec u\cdot\vec v=${a * v[0] + b * v[1]}$ : ${a * v[0] + b * v[1] === 0 ? "les vecteurs sont orthogonaux. Vrai." : "le produit scalaire n'est pas nul. Faux."}` }; }
];
probleme("vrai-faux-1re", "Trois affirmations à justifier", ["spe"], "Second degré, suites, dérivation, probabilités", ["discriminant", "suites-geo", "exponentielle", "variations-derivee", "probas-totales", "produit-scalaire"], r => {
  const affs = r.melange(AFF_1RE.map((g, i) => i)).slice(0, 3).map(i => AFF_1RE[i](r));
  return {
    contexte: "Pour chacune des trois affirmations suivantes, indépendantes, indique si elle est vraie ou fausse. Sur ta copie, justifie chaque réponse.",
    aide: "",
    questions: affs.map((a, k) => ({ consigne: `<strong>Affirmation ${k + 1}.</strong> ${a.aff}`, cap: a.cap, attendu: vraiFaux(a.vrai, a.msg), indices: [a.msg], correction: a.corr }))
  };
}, 5);

/* 15. Spécialité : niveau d'un lac, suite géométrique, boucle Python, modèle exponentiel */
probleme("lac", "Le niveau d'un lac", ["spe"], "Suites géométriques, algorithmique, exponentielle", ["suites-geo", "exponentielle", "derivees", "variations-derivee"], r => {
  const [u0, S, B] = r.choix([[1100, 1020, 50], [1200, 1100, 100], [900, 850, 50], [1000, 950, 100]]), A = u0 - B;
  const [t, qT, kT] = r.choix([[1, T`0{,}99`, T`0{,}01`], [2, T`0{,}98`, T`0{,}02`]]), q = 1 - t / 100, u1 = u0 * q, Ak = A * t / 100;
  return {
    contexte: T`Le niveau d'un lac (en mètres d'altitude) baisse depuis plusieurs années : il était de $${milliers(u0)}$ m en 2020. En dessous de $${milliers(S)}$ m, la centrale électrique du barrage ne peut plus fonctionner.<br><strong>Partie A.</strong> On suppose que le niveau baisse de $${t}\,\%$ par an. On note $u_n$ le niveau en $2020+n$ ; $u_0=${milliers(u0)}$.`,
    aide: aideCalcul([[T`${milliers(u0)}\times${qT}`, texDec(Q(Math.round(u1 * 100), 100))], [T`${milliers(u0)}\times${kT}`, String(u0 * t / 100)], [T`${milliers(A)}\times${kT}`, texDec(Q(Math.round(Ak * 100), 100))]]),
    questions: [
      { consigne: T`Calcule $u_1$.`, cap: "suites-geo", attendu: N(texDec(Q(Math.round(u1 * 100), 100)), "fini", [er(String(u0 - t), `Baisser de ${t} %, ce n'est pas retirer ${t} m : on multiplie par ${texDec(Q(100 - t, 100))}.`)]), indices: [T`Baisser de $${t}\,\%$, c'est multiplier par $${qT}$.`], correction: T`$u_1=${milliers(u0)}\times${qT}=${texDec(Q(Math.round(u1 * 100), 100))}$ m` },
      { consigne: T`Exprime $u_{n+1}$ en fonction de $u_n$ :`, cap: "suites-geo",
        attendu: qcm(r, T`$u_{n+1}=${qT}\,u_n$`, [[T`$u_{n+1}=u_n-${t}$`, `La baisse est un pourcentage du niveau de l'année précédente, pas ${t} m.`], [T`$u_{n+1}=${kT}\,u_n$`, T`$${kT}\,u_n$ est la baisse ; le nouveau niveau est $u_n-${kT}\,u_n$.`]]),
        indices: [T`$u_n-${kT}\,u_n=(1-${kT})u_n$`], correction: T`$u_{n+1}=u_n-${kT}\,u_n=${qT}\,u_n$ : la suite est géométrique de raison $${qT}$.` },
      { consigne: T`Exprime $u_n$ en fonction de $n$.`, cap: "suites-geo",
        attendu: FN(T`${u0}\times${qT}^{n}`, [er(T`${u0}-${t}n`, "La suite est géométrique, pas arithmétique.")], { lettre: "n", points: [0, 1, 2, 3, 4], prefixe: "u_n=" }),
        indices: [T`$u_n=u_0\times q^n$`], correction: T`$u_n=${milliers(u0)}\times${qT}^{n}$` },
      { consigne: T`Pour trouver l'année où la centrale s'arrête, on complète le programme Python ci-dessous.` + codePy(["u = " + u0, "n = 0", "while ...:", "    u = " + decV(q).replace("{,}", ".") + " * u", "    n = n + 1", "print(2020 + n)"]) + "Par quoi faut-il remplacer les pointillés ?", cap: "suites-geo",
        attendu: qcm(r, `u >= ${S}`, [[`u < ${S}`, "La boucle tourne TANT QUE la condition est vraie : on continue tant que la centrale fonctionne encore."], [`n < ${S}`, `C'est le niveau u qu'on compare à ${S} m, pas le nombre d'années.`]]),
        indices: ["On recommence tant que le niveau est encore suffisant."], correction: T`On calcule les niveaux tant que $u\geqslant${milliers(S)}$ : condition <code>u >= ${S}</code>. Le programme affiche la première année où le niveau passe sous $${milliers(S)}$ m.` },
      { consigne: T`<strong>Partie B.</strong> On modélise maintenant le niveau par $f(t)=${milliers(A)}e^{-${kT}t}+${B}$, où $t\geqslant0$ est le nombre d'années depuis 2020. Ce modèle donne-t-il le bon niveau en 2020 ? Calcule $f(0)$.`, cap: "exponentielle",
        attendu: N(String(u0), "fini", [er(String(A), T`$e^{0}=1$ : $f(0)=${milliers(A)}+${B}$.`)]), indices: [T`$e^{0}=1$`], correction: T`$f(0)=${milliers(A)}\times1+${B}=${milliers(u0)}$ : le modèle est cohérent.` },
      { consigne: T`Calcule $f'(t)$.`, cap: "derivees",
        attendu: FN(T`-${texDec(Q(Math.round(Ak * 100), 100))}e^{-${kT}t}`, [er(T`${A}e^{-${kT}t}`, T`La dérivée de $e^{kt}$ est $ke^{kt}$ : il faut multiplier par $-${kT}$.`), er(T`-${texDec(Q(Math.round(Ak * 100), 100))}e^{-${kT}t}+${B}`, "La dérivée d'une constante est nulle.")], { lettre: "t", prefixe: "f'(t)=", points: [0, 1, 2, 5, 10] }),
        indices: [T`$\left(e^{kt}\right)'=k\,e^{kt}$ avec $k=-${kT}$.`], correction: T`$f'(t)=${milliers(A)}\times(-${kT})e^{-${kT}t}=-${texDec(Q(Math.round(Ak * 100), 100))}e^{-${kT}t}$` },
      { consigne: T`Sur $[0\,;+\infty[$, la fonction $f$ est :`, cap: "variations-derivee",
        attendu: qcm(r, "strictement décroissante", [["strictement croissante", T`$e^{-${kT}t}>0$, donc $f'(t)<0$.`], ["décroissante puis croissante", "f′ ne s'annule pas."]]),
        indices: ["Signe de f′(t) : une exponentielle est toujours positive."], correction: T`$e^{-${kT}t}>0$ donc $f'(t)<0$ : $f$ est strictement décroissante, le niveau baisse.` }
    ]
  };
});

/* 16. Spécialité : angle de deux vecteurs par le produit scalaire */
probleme("angle-vecteurs", "Un angle par le produit scalaire", ["spe"], "Vecteurs, produit scalaire, angle", ["vecteurs", "produit-scalaire", "milieu-distance"], r => {
  const A = [r.ent(-3, 3), r.ent(-2, 4)], k = r.choix([2, 3, 4]), m = r.choix([1, 2, 3]), type = r.choix(["aigu", "obtus", "droit"]), s = r.choix([1, -1]);
  const u = [k, 0], v = type === "aigu" ? [m, s * m] : type === "obtus" ? [-m, s * m] : [0, s * m];
  const B = [A[0] + u[0], A[1]], Cc = [A[0] + v[0], A[1] + v[1]], ps = u[0] * v[0];
  const AC = type === "droit" ? String(m) : m === 1 ? T`\sqrt{2}` : T`${m}\sqrt{2}`, cosT = type === "aigu" ? T`\frac{\sqrt{2}}{2}` : type === "obtus" ? T`-\frac{\sqrt{2}}{2}` : "0";
  const ang = { aigu: T`$\frac{\pi}{4}$`, obtus: T`$\frac{3\pi}{4}$`, droit: T`$\frac{\pi}{2}$` };
  return {
    contexte: T`Dans un repère orthonormé, on considère les points $${ptT("A", ...A)}$, $${ptT("B", ...B)}$ et $${ptT("C", ...Cc)}$.`,
    aide: "",
    questions: [
      { consigne: T`Donne les coordonnées du vecteur $\overrightarrow{AC}$.`, cap: "vecteurs", attendu: C(cpl(...v), [er(cpl(-v[0], -v[1]), "Les coordonnées de AC s'obtiennent par C moins A.")], { prefixe: T`\overrightarrow{AC}` }), indices: [T`$\overrightarrow{AC}(x_C-x_A\,;y_C-y_A)$`], correction: T`$\overrightarrow{AC}(${v[0]}\,;${v[1]})$ (et $\overrightarrow{AB}(${k}\,;0)$).` },
      { consigne: T`Calcule $\overrightarrow{AB}\cdot\overrightarrow{AC}$.`, cap: "produit-scalaire", attendu: N(String(ps), "fini", [er(String(k * v[1]), "On multiplie abscisse par abscisse et ordonnée par ordonnée.")].filter(e => e.valeur !== String(ps))), indices: [T`$xx'+yy'$`], correction: T`$${k}\times${par(v[0])}+0\times${par(v[1])}=${ps}$` },
      { consigne: T`On a $AB=${k}$. Calcule la longueur $AC$ (valeur exacte).`, cap: "milieu-distance", attendu: RE(AC, [er(String(type === "droit" ? m * m : 2 * m * m), T`Ça, c'est $AC^2$ : prends la racine carrée.`)].filter(e => e.valeur !== AC)), indices: [T`$AC=\sqrt{x^2+y^2}$`], correction: T`$AC=\sqrt{${v[0] ** 2}+${v[1] ** 2}}=${AC}$` },
      { consigne: T`On rappelle que $\overrightarrow{AB}\cdot\overrightarrow{AC}=AB\times AC\times\cos\widehat{BAC}$. Que vaut $\cos\widehat{BAC}$ ?`, cap: "produit-scalaire",
        attendu: RE(cosT, type === "droit" ? [] : [er(type === "aigu" ? T`-\frac{\sqrt{2}}{2}` : T`\frac{\sqrt{2}}{2}`, "Le signe du cosinus est celui du produit scalaire.")]),
        indices: [T`$\cos\widehat{BAC}=\frac{\overrightarrow{AB}\cdot\overrightarrow{AC}}{AB\times AC}$`], correction: type === "droit" ? T`Le produit scalaire est nul : $\cos\widehat{BAC}=0$.` : T`$\cos\widehat{BAC}=\frac{${ps}}{${k}\times${AC}}=${cosT}$` },
      { consigne: T`Une mesure de l'angle $\widehat{BAC}$, en radians, est :`, cap: "produit-scalaire",
        attendu: qcm(r, ang[type], Object.entries(ang).filter(([t2]) => t2 !== type).map(([, a]) => [a, T`$\cos\left(${a.replace(/\$/g, "")}\right)\neq${cosT}$.`])),
        indices: [T`$\cos\frac{\pi}{4}=\frac{\sqrt{2}}{2}$, $\cos\frac{\pi}{2}=0$, $\cos\frac{3\pi}{4}=-\frac{\sqrt{2}}{2}$.`], correction: T`$\cos\widehat{BAC}=${cosT}$ : $\widehat{BAC}=${ang[type].replace(/\$/g, "")}$.` }
    ]
  };
}, 4);

/* 17. Spécialité : fonction (ax² + bx + c)/x, tangente, variations, tangente parallèle */
probleme("quotient-x", "Une fonction quotient", ["spe"], "Dérivation, variations, tangentes", ["derivees", "variations-derivee", "nombre-derive"], r => {
  const p = r.choix([1, 2]), q = r.choix([1, 2, 3].filter(x => x !== p)), b = r.ent(1, 9), a = p * p, c = q * q, oui = r.oui();
  const f1 = a + b + c, d1 = a - c, m = oui ? a - 1 : a + r.ent(1, 3), xT = q;
  const num = texPoly({ 2: a, 1: b, 0: c }), fx = x => a * x + b + c / x;
  return {
    contexte: T`On considère la fonction $f$ définie sur $]0\,;+\infty[$ par $f(x)=\dfrac{${num}}{x}$. On note $\mathcal{C}_f$ sa courbe.`,
    aide: "",
    questions: [
      { consigne: T`Calcule $f(1)$.`, cap: "nombre-derive", attendu: N(String(f1)), indices: ["Remplace x par 1."], correction: T`$f(1)=${a}+${b}+${c}=${f1}$` },
      { consigne: T`Calcule $f'(x)$.`, cap: "derivees",
        attendu: FN(T`\frac{${texPoly({ 2: a, 0: -c })}}{x^2}`, [er(T`${2 * a}x+${b}`, "On dérive un quotient : on ne dérive pas seulement le numérateur.")], { prefixe: "f'(x)=", points: [.5, 1, 2, 3, 5] }),
        indices: [T`Écris $f(x)=${a === 1 ? "" : a}x+${b}+\frac{${c}}{x}$ et dérive terme à terme.`], correction: T`$f(x)=${a === 1 ? "" : a}x+${b}+\frac{${c}}{x}$ donc $f'(x)=${a}-\frac{${c}}{x^2}=\frac{${texPoly({ 2: a, 0: -c })}}{x^2}=\frac{(${texPoly({ 1: p, 0: -q })})(${texPoly({ 1: p, 0: q })})}{x^2}$` },
      { consigne: T`Donne l'équation réduite de la tangente à $\mathcal{C}_f$ au point d'abscisse 1.`, cap: "nombre-derive",
        attendu: FN(texPoly({ 1: d1, 0: f1 - d1 }), [er(texPoly({ 1: d1, 0: f1 }), "y = f′(1)(x − 1) + f(1) : n'oublie pas le « − 1 ».")], { prefixe: "y=" }),
        indices: [T`$y=f'(1)(x-1)+f(1)$ avec $f'(1)=${d1}$.`], correction: T`$f'(1)=${a}-${c}=${d1}$ : $y=${d1}(x-1)+${f1}$, soit $y=${texPoly({ 1: d1, 0: f1 - d1 })}$.` },
      { consigne: T`Sur $]0\,;+\infty[$, la fonction $f$ est :`, cap: "variations-derivee",
        attendu: qcm(r, p === 1 ? T`décroissante sur $]0\,;${q}]$ puis croissante` : T`décroissante sur $\left]0\,;\frac{${q}}{${p}}\right]$ puis croissante`, [[T`croissante sur $]0\,;+\infty[$`, T`$f'(x)<0$ pour $x$ proche de 0.`], [p === 1 ? T`croissante sur $]0\,;${q}]$ puis décroissante` : T`croissante sur $\left]0\,;\frac{${q}}{${p}}\right]$ puis décroissante`, T`Sur $]0\,;+\infty[$, $x^2>0$ et $${texPoly({ 1: p, 0: q })}>0$ : $f'$ a le signe de $${texPoly({ 1: p, 0: -q })}$.`]]),
        indices: [T`$f'(x)$ a le signe de $${texPoly({ 1: p, 0: -q })}$ sur $]0\,;+\infty[$.`], correction: T`$f'(x)<0$ avant $${p === 1 ? q : T`\frac{${q}}{${p}}`}$ et $f'(x)>0$ après : $f$ admet un minimum égal à $${2 * p * q + b}$.` },
      { consigne: T`Existe-t-il une tangente à $\mathcal{C}_f$ parallèle à la droite d'équation $y=${m === 0 ? "" : m === 1 ? "x+" : m + "x+"}5$ ?`, cap: "nombre-derive",
        attendu: ouiNon(oui, oui ? T`Résous $f'(x)=${m}$ : $\frac{${c}}{x^2}=${a - m}$.` : T`$f'(x)=${a}-\frac{${c}}{x^2}<${a}$ : elle ne peut pas valoir $${m}$.`),
        indices: [T`Deux droites sont parallèles si elles ont le même coefficient directeur : résous $f'(x)=${m}$.`],
        correction: oui ? T`$f'(x)=${m}\iff\frac{${c}}{x^2}=1\iff x^2=${c}\iff x=${xT}$ (car $x>0$) : la tangente au point d'abscisse $${xT}$ convient.` : T`$f'(x)=${m}\iff\frac{${c}}{x^2}=${a - m}$, impossible car $\frac{${c}}{x^2}>0$ : il n'existe pas de telle tangente.` }
    ]
  };
}, 5);

/* 18. Spécialité : suite arithmético-géométrique (population protégée) */
probleme("population", "Protéger une espèce", ["spe"], "Suites, suite auxiliaire géométrique", ["suites-calcul", "suites-geo", "suites-sens"], r => {
  const [t, qT, R, u0] = r.choix([[4, T`0{,}96`, 200, 10500], [5, T`0{,}95`, 300, 9000], [2, T`0{,}98`, 100, 8000], [4, T`0{,}96`, 160, 7000], [5, T`0{,}95`, 150, 6000]]);
  const q = 1 - t / 100, l = R * 100 / t, v0 = u0 - l, u1 = u0 * q + R;
  const S = r.oui() ? l - r.choix([500, 1000]) : l + r.choix([500, 1000]), sous = S > l;
  let nS = 0; while (sous && l + v0 * q ** nS >= S) nS++;
  return {
    contexte: T`En 2022, une réserve compte $${milliers(u0)}$ animaux d'une espèce protégée. Chaque année, $${t}\,\%$ des animaux disparaissent (braconnage, maladies) et on en réintroduit $${R}$. On note $u_n$ le nombre d'animaux en $2022+n$ : $u_0=${milliers(u0)}$ et $u_{n+1}=${qT}\,u_n+${R}$. On pose $v_n=u_n-${milliers(l)}$.`,
    aide: aideCalcul([[T`${milliers(u0)}\times${qT}`, milliers(Math.round(u0 * q))], ...(sous ? [[T`${qT}^{${nS - 1}}`, decV(Math.round(q ** (nS - 1) * 1000) / 1000)], [T`${qT}^{${nS}}`, decV(Math.round(q ** nS * 1000) / 1000)]] : [])]),
    questions: [
      { consigne: T`Calcule $u_1$, le nombre d'animaux en 2023.`, cap: "suites-calcul", attendu: N(String(u1), "fini", [er(String(Math.round(u0 * q)), `N'oublie pas les ${R} animaux réintroduits.`)]), indices: [T`$u_1=${qT}\times${milliers(u0)}+${R}$`], correction: T`$u_1=${milliers(Math.round(u0 * q))}+${R}=${milliers(u1)}$` },
      { consigne: T`Calcule $v_0$.`, cap: "suites-calcul", attendu: N(String(v0)), indices: [T`$v_0=u_0-${milliers(l)}$`], correction: T`$v_0=${milliers(u0)}-${milliers(l)}=${milliers(v0)}$` },
      { consigne: T`On montre que $v_{n+1}=${qT}\,v_n$. La suite $(v_n)$ est donc :`, cap: "suites-geo",
        attendu: qcm(r, T`géométrique de raison $${qT}$`, [[T`arithmétique de raison $${R}$`, T`$v_{n+1}=${qT}\,v_n$ : on multiplie par $${qT}$ à chaque étape.`], [T`géométrique de raison $${R}$`, "La raison est le coefficient qui multiplie v_n."]]),
        indices: [T`$v_{n+1}=u_{n+1}-${milliers(l)}=${qT}\,u_n+${R}-${milliers(l)}$`], correction: T`$v_{n+1}=${qT}\,u_n-${milliers(Math.round(q * l))}=${qT}(u_n-${milliers(l)})=${qT}\,v_n$ : géométrique de raison $${qT}$.` },
      { consigne: T`Exprime $u_n$ en fonction de $n$.`, cap: "suites-geo",
        attendu: FN(T`${l}+${v0}\times${qT}^{n}`, [er(T`${v0}\times${qT}^{n}`, T`Ça, c'est $v_n$ : $u_n=v_n+${milliers(l)}$.`), er(T`${u0}\times${qT}^{n}`, "Ce n'est pas u qui est géométrique, mais v.")], { lettre: "n", points: [0, 1, 2, 3, 4], prefixe: "u_n=" }),
        indices: [T`$v_n=v_0\times${qT}^n$, puis $u_n=v_n+${milliers(l)}$.`], correction: T`$v_n=${milliers(v0)}\times${qT}^{n}$ et $u_n=${milliers(l)}+${milliers(v0)}\times${qT}^{n}$` },
      { consigne: T`Selon ce modèle, le nombre d'animaux passera-t-il un jour sous $${milliers(S)}$ ?`, cap: "suites-sens",
        attendu: ouiNon(sous, sous ? T`$${milliers(v0)}\times${qT}^n$ devient aussi petit qu'on veut : $u_n$ finit par passer sous $${milliers(S)}$.` : T`$v_n>0$, donc $u_n>${milliers(l)}>${milliers(S)}$ pour tout $n$.`),
        indices: [T`Pour tout $n$, $u_n=${milliers(l)}+${milliers(v0)}\times${qT}^{n}$ avec $${milliers(v0)}\times${qT}^{n}>0$.`],
        correction: sous ? T`$u_{${nS}}=${milliers(l)}+${milliers(v0)}\times${qT}^{${nS}}<${milliers(S)}$ (aide au calcul) : oui, en $${2022 + nS}$.` : T`$${milliers(v0)}\times${qT}^n>0$, donc $u_n>${milliers(l)}$ : la population ne passe jamais sous $${milliers(S)}$.` }
    ]
  };
}, 5);

/* 19. Spécialité : polynôme du second degré, puis (ax² + c)eˣ */
probleme("trinome-exp", "Un trinôme, puis une exponentielle", ["spe"], "Second degré, dérivée d'un produit, tangente", ["signe-trinome", "exponentielle", "derivees", "variations-derivee"], r => {
  const [r1, r2] = r.choix([[-3, 1], [-4, 2], [-5, 3], [-2, 0], [-6, 4]]), a = r.choix([1, 2, 3]), c = a * r1 * r2;
  const g = texPoly({ 2: a, 1: 2 * a, 0: c }), P = texPoly({ 2: a, 0: c });
  return {
    contexte: T`<strong>Partie A.</strong> Soit $g$ la fonction définie sur $\mathbb{R}$ par $g(x)=${g}$.<br><strong>Partie B.</strong> Soit $f$ la fonction définie sur $\mathbb{R}$ par $f(x)=(${P})e^{x}$.`,
    aide: "",
    questions: [
      { consigne: T`Résous l'équation $g(x)=0$.`, cap: "signe-trinome", attendu: SOL(`${r1};${r2}`, [er(`${-r1};${-r2}`, "Vérifie en remplaçant : attention aux signes.")]), indices: [T`Calcule le discriminant, ou factorise par $${a}$ puis cherche une racine évidente.`], correction: T`$g(x)=${a === 1 ? "" : a}${r1 ? T`(x${plusT(-r1)})` : "x"}${r2 ? T`(x${plusT(-r2)})` : "x"}$ : solutions $${r1}$ et $${r2}$.` },
      { consigne: T`Sur quel intervalle $g(x)$ est-il négatif ?`, cap: "signe-trinome",
        attendu: { type: "intervalle", valeur: I(r1, r2, false, false), erreurs: [] },
        indices: [T`Le coefficient de $x^2$ est positif : $g$ est négatif entre ses racines.`], correction: T`$g(x)\leqslant0$ sur $[${r1}\,;${r2}]$ (entre les racines, signe contraire de $${a}$).` },
      { consigne: T`Montre que $f'(x)=g(x)e^{x}$ : calcule $f'(x)$.`, cap: "derivees",
        attendu: FN(T`(${g})e^{x}`, [er(T`${2 * a}xe^{x}`, T`Dérivée d'un produit : $(uv)'=u'v+uv'$.`)], { prefixe: "f'(x)=", points: [-2, -1, 0, 1, 2] }),
        indices: [T`$u(x)=${P}$, $v(x)=e^{x}$ : $f'(x)=${2 * a}xe^{x}+(${P})e^{x}$.`], correction: T`$f'(x)=${2 * a}xe^{x}+(${P})e^{x}=(${g})e^{x}=g(x)e^{x}$` },
      { consigne: T`La fonction $f$ est :`, cap: "variations-derivee",
        attendu: qcm(r, T`croissante, puis décroissante sur $[${r1}\,;${r2}]$, puis croissante`, [[T`décroissante, puis croissante sur $[${r1}\,;${r2}]$, puis décroissante`, T`$e^{x}>0$ : $f'$ a le signe de $g$, négatif entre les racines.`], [T`croissante sur $\mathbb{R}$`, "f′ s'annule et change de signe."]]),
        indices: [T`$e^{x}>0$ : $f'(x)$ a le signe de $g(x)$.`], correction: T`$f'$ a le signe de $g$ : positive, négative sur $[${r1}\,;${r2}]$, puis positive.` },
      { consigne: T`Donne l'équation réduite de la tangente à la courbe de $f$ au point d'abscisse 0.`, cap: "exponentielle",
        attendu: FN(texPoly({ 1: c, 0: c }) || "0", [er(texPoly({ 1: c, 0: 0 }) || "0", "N'oublie pas f(0) : y = f′(0)x + f(0).")].filter(() => c !== 0), { prefixe: "y=" }),
        indices: [T`$y=f'(0)(x-0)+f(0)$`], correction: T`$f(0)=${c}$ et $f'(0)=g(0)=${c}$ : $y=${texPoly({ 1: c, 0: c }) || "0"}$` }
    ]
  };
}, 5);

/* 20. Maths spécifiques et techno : tableau croisé et indépendance */
probleme("sportifs", "Des sportifs de haut niveau", ["spec", "techno"], "Tableau croisé, probabilités conditionnelles, indépendance", ["croises", "proba-cond", "probas-totales"], r => {
  const N0 = 120, J = r.choix([24, 30, 40]), [s2, s1, sT] = r.choix([[50, 56, 14], [50, 40, 30], [60, 36, 24], [48, 42, 30]]), indep = r.oui();
  const jT = indep ? J * sT / N0 : J * sT / N0 + r.choix([-2, 2, 3]);
  if (!Number.isInteger(jT) || jT < 1 || jT >= sT) return PROBLEMES.find(p => p.id === "sportifs").gen(r);
  const j2 = Math.min(s2 - 1, Math.round((J - jT) / 2)), j1 = J - jT - j2;
  if (j1 < 1 || j1 >= s1) return PROBLEMES.find(p => p.id === "sportifs").gen(r);
  const A = N0 - J, a2 = s2 - j2, a1 = s1 - j1, aT = sT - jT;
  const tab = tableau(["Natation", "Judo", "Total"], ["Seconde", "Première", "Terminale", "Total"], [[a2, "…", aT, A], [j2, j1, jT, J], [s2, s1, sT, N0]]);
  return {
    contexte: `Un lycée accueille ${N0} sportifs de haut niveau, en section natation ou judo. Le tableau donne leur répartition (une case est effacée). On choisit un de ces élèves au hasard ; on note N : « il est en natation », J : « il est en judo », S : « il est en seconde », T : « il est en terminale ».${tab}`,
    aide: "",
    questions: [
      { consigne: "Combien d'élèves de première sont en natation ?", cap: "croises", attendu: N(String(a1), "fini", [er(String(s1), "C'est le total des élèves de première : retire ceux qui font du judo.")]), indices: [`Total de la colonne Première moins le judo : ${s1} − ${j1}.`], correction: T`$${s1}-${j1}=${a1}$ (on vérifie : $${a2}+${a1}+${aT}=${A}$).` },
      { consigne: T`Calcule $P(N\cap S)$ (fraction irréductible).`, cap: "croises", attendu: N(texQ(Q(a2, N0)), "irreductible", [er(texQ(Q(a2, s2)), T`$P(N\cap S)$ : on divise par l'effectif total, $${N0}$.`)]), indices: [`Case Natation et Seconde, sur ${N0}.`], correction: T`$P(N\cap S)=\frac{${a2}}{${N0}}=${texQ(Q(a2, N0))}$` },
      { consigne: "On choisit un élève de seconde. Quelle est la probabilité qu'il soit en natation ? (fraction irréductible)", cap: "proba-cond", attendu: N(texQ(Q(a2, s2)), "irreductible", [er(texQ(Q(a2, N0)), `On se restreint aux ${s2} élèves de seconde.`), er(texQ(Q(a2, A)), "Ça, c'est la part des élèves de seconde parmi les nageurs.")]), indices: [`Colonne Seconde : ${s2} élèves.`], correction: T`$P_S(N)=\frac{${a2}}{${s2}}=${texQ(Q(a2, s2))}$` },
      { consigne: T`Calcule $P(J)$ (fraction irréductible).`, cap: "croises", attendu: N(texQ(Q(J, N0)), "irreductible"), indices: [`${J} judokas sur ${N0}.`], correction: T`$P(J)=\frac{${J}}{${N0}}=${texQ(Q(J, N0))}$` },
      { consigne: T`Calcule $P_T(J)$ (fraction irréductible).`, cap: "proba-cond", attendu: N(texQ(Q(jT, sT)), "irreductible", [er(texQ(Q(jT, J)), "Ça, c'est P_J(T) : on se restreint aux élèves de terminale.")].filter(e => e.valeur !== texQ(Q(jT, sT)))), indices: [`Colonne Terminale : ${sT} élèves.`], correction: T`$P_T(J)=\frac{${jT}}{${sT}}=${texQ(Q(jT, sT))}$` },
      { consigne: "Les événements J et T sont-ils indépendants ?", cap: "proba-cond", attendu: ouiNon(indep, indep ? "P_T(J) = P(J) : savoir que l'élève est en terminale ne change pas la probabilité qu'il fasse du judo." : "P_T(J) ≠ P(J)."),
        indices: ["J et T sont indépendants si et seulement si P_T(J) = P(J)."], correction: indep ? T`$P_T(J)=${texQ(Q(jT, sT))}=P(J)$ : indépendants.` : T`$P_T(J)=${texQ(Q(jT, sT))}\neq${texQ(Q(J, N0))}=P(J)$ : pas indépendants.` }
    ]
  };
}, 6);

/* 21. Maths spécifiques et techno : deux abonnements, tableur */
probleme("abonnements", "Deux abonnements", ["spec", "techno"], "Suites arithmétiques et géométriques, tableur", ["suites-arith", "suites-geo", "suites-modeles"], r => {
  let a0, ra, b0, n;
  do { a0 = r.choix([240, 250, 300]); ra = r.choix([20, 25, 30]); b0 = r.choix([180, 200]); n = [...Array(20).keys()].find(k => b0 * 1.1 ** k > a0 + ra * k); } while (!n || n < 4 || n > 14);
  const lignes = Array.from({ length: n + 2 }, (_, k) => [k, a0 + ra * k, Math.round(b0 * 1.1 ** k), a0 + ra * k - Math.round(b0 * 1.1 ** k)]).slice(n - 2);
  const tab = `<table class="tab-enonce"><thead><tr><th></th><th scope="col">A</th><th scope="col">B</th><th scope="col">C</th><th scope="col">D</th></tr></thead><tbody><tr><th scope="row">1</th><td>n</td><td>a<sub>n</sub></td><td>b<sub>n</sub></td><td>c<sub>n</sub></td></tr>${lignes.map(([k, x, y, z]) => `<tr><th scope="row">${k + 2}</th><td>${k}</td><td>${x}</td><td>${y}</td><td>${z}</td></tr>`).join("")}</tbody></table>`;
  return {
    contexte: T`Une salle de sport propose deux formules. Formule 1 : $${a0}$ € en 2026, puis $${ra}$ € de plus chaque année. Formule 2 : $${b0}$ € en 2026, puis une hausse de $10\,\%$ par an. On note $a_n$ et $b_n$ les prix des formules 1 et 2 en $2026+n$, et $c_n=a_n-b_n$. Extrait d'une feuille de calcul (prix arrondis à l'euro) :` + tab,
    aide: "",
    questions: [
      { consigne: T`Calcule $a_2$.`, cap: "suites-arith", attendu: N(String(a0 + 2 * ra), "fini", [er(String(a0 + ra), T`Ça, c'est $a_1$.`)]), indices: [T`$a_2=a_0+2\times${ra}$`], correction: T`$a_2=${a0}+2\times${ra}=${a0 + 2 * ra}$ : en 2028, la formule 1 coûte $${a0 + 2 * ra}$ €.` },
      { consigne: T`La suite $(a_n)$ est :`, cap: "suites-arith", attendu: qcm(r, `arithmétique de raison ${ra}`, [[`géométrique de raison ${ra}`, `On ajoute ${ra} € chaque année : suite arithmétique.`], [`arithmétique de raison ${a0}`, `${a0} est le premier terme.`]]), indices: ["On ajoute toujours la même somme."], correction: T`$a_{n+1}=a_n+${ra}$ : arithmétique de raison $${ra}$.` },
      { consigne: T`Justifie que $b_1=${b0 * 11 / 10}$ : quel calcul ?`, cap: "suites-geo", attendu: qcm(r, T`$${b0}\times1{,}1$`, [[T`$${b0}+10$`, "Une hausse de 10 % ajoute 10 % du prix, pas 10 €."], [T`$${b0}\times0{,}1$`, T`$${b0}\times0{,}1$ est le montant de la hausse, pas le nouveau prix.`]]), indices: ["Augmenter de 10 %, c'est multiplier par 1,1."], correction: T`$b_1=${b0}\times1{,}1=${b0 * 11 / 10}$ : $(b_n)$ est géométrique de raison $1{,}1$.` },
      { consigne: "Quelle formule a-t-on saisie dans la cellule D2, puis recopiée vers le bas ?", cap: "suites-modeles", attendu: qcm(r, "=B2-C2", [["=C2-B2", "c_n = a_n − b_n : la colonne B moins la colonne C."], ["=B2-C3", "Sur la ligne 2, on soustrait C2 (même ligne), pas C3."]]), indices: ["c_n = a_n − b_n."], correction: T`<code>=B2-C2</code>, puisque $c_n=a_n-b_n$.` },
      { consigne: "À partir de quelle année la formule 2 devient-elle plus chère que la formule 1 ?", cap: "suites-modeles", attendu: N(String(2026 + n), "fini", [er(String(n), `n = ${n} correspond à l'année 2026 + ${n}.`), er(String(2025 + n), `En ${2025 + n}, c est encore positif : la formule 1 est plus chère.`)]),
        indices: [T`La formule 2 est plus chère quand $c_n<0$.`], correction: T`$c_{${n - 1}}>0$ et $c_{${n}}<0$ : à partir de $n=${n}$, soit en $${2026 + n}$.` }
    ]
  };
}, 5);

/* 22. Maths spécifiques et techno : croissance d'un enfant, tangentes et nombre dérivé */
probleme("croissance", "La croissance d'une adolescente", ["spec", "techno"], "Lecture graphique, nombre dérivé, tangentes", ["nombre-derive", "tangente"], r => {
  const H = r.choix([165, 170, 175]), plusVite12 = r.oui();
  const nds = plusVite12 ? [[10, H - 40, 3], [12, H - 30, 8], [14, H - 15, 3], [17, H, 0], [20, H, 0]] : [[10, H - 40, 2], [12, H - 35, 3], [14, H - 25, 8], [17, H, 0], [20, H, 0]];
  const h = t => { let i = 0; while (i < nds.length - 2 && t > nds[i + 1][0]) i++; const [x0, y0, m0] = nds[i], [x1, y1, m1] = nds[i + 1], d = x1 - x0, s = (t - x0) / d, s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * y0 + (s3 - 2 * s2 + s) * d * m0 + (-2 * s3 + 3 * s2) * y1 + (s3 - s2) * d * m1; };
  const pente = t => nds.find(n => n[0] === t)[2], y0 = H - 45, W = 360, Ht = 300, g = 34, X = t => +(g + (t - 10) * (W - g - 10) / 10).toFixed(1), Y = y => +(Ht - 26 - (y - y0) * (Ht - 40) / 50).toFixed(1);
  let s = "";
  for (let t = 10; t <= 20; t++) s += `<line class="g-grille" x1="${X(t)}" y1="${Y(y0)}" x2="${X(t)}" y2="${Y(y0 + 50)}"/><text x="${X(t)}" y="${Y(y0) + 14}" text-anchor="middle">${t}</text>`;
  for (let y = y0; y <= y0 + 50; y += 5) s += `<line class="g-grille" x1="${X(10)}" y1="${Y(y)}" x2="${X(20)}" y2="${Y(y)}"/>` + (y % 10 === 0 ? `<text x="${X(10) - 4}" y="${Y(y) + 4}" text-anchor="end">${y}</text>` : "");
  s += `<line class="g-axe" x1="${X(10)}" y1="${Y(y0)}" x2="${X(20)}" y2="${Y(y0)}"/><line class="g-axe" x1="${X(10)}" y1="${Y(y0)}" x2="${X(10)}" y2="${Y(y0 + 50)}"/>`;
  const pts = []; for (let t = 10; t <= 20.001; t += .125) pts.push(`${X(t)},${Y(h(t))}`);
  s += `<polyline class="g-courbe" points="${pts.join(" ")}"/>`;
  [[12, "A"], [14, "B"], [17, "C"]].forEach(([t, nom]) => { const m = pente(t), y = h(t); s += `<line class="g-tangente" x1="${X(t - 1)}" y1="${Y(y - m)}" x2="${X(t + 1)}" y2="${Y(y + m)}"/><circle class="g-point" cx="${X(t)}" cy="${Y(y)}" r="3.5"/><text class="g-nom" x="${X(t) - 8}" y="${Y(y) - 8}" text-anchor="end">${nom}</text>`; });
  s += `<text x="${X(20)}" y="${Y(y0) - 6}" text-anchor="end">âge (ans)</text><text x="${X(10) + 6}" y="${Y(y0 + 50) + 12}">taille (cm)</text>`;
  const fig = `<svg class="graphe" viewBox="0 0 ${W} ${Ht}" width="${W}" role="img" aria-label="Courbe de la taille en fonction de l'âge, avec trois tangentes">${s}</svg>`;
  return {
    contexte: T`La taille (en cm) d'une adolescente en fonction de son âge $t$ (en années) est modélisée par une fonction $f$, représentée ci-dessous avec ses tangentes aux points $A$, $B$ et $C$ d'abscisses 12, 14 et 17. La vitesse de croissance à l'âge $t$ est le nombre dérivé $f'(t)$, en cm par an.` + fig,
    aide: "",
    questions: [
      { consigne: "Lis sur le graphique la taille de l'adolescente à 14 ans.", cap: "nombre-derive", attendu: N(String(nds[2][1]), "fini", [], { suffixe: T`\text{ cm}` }), indices: ["Lis l'ordonnée du point B."], correction: T`$f(14)=${nds[2][1]}$ cm.` },
      { consigne: "À quel âge grandit-elle le plus vite : à 12 ans ou à 14 ans ?", cap: "tangente",
        attendu: qcm(r, plusVite12 ? "à 12 ans" : "à 14 ans", [[plusVite12 ? "à 14 ans" : "à 12 ans", "Compare les pentes des tangentes en A et en B : la plus raide correspond à la plus grande vitesse."], ["à la même vitesse", "Les deux tangentes n'ont pas la même pente."]]),
        indices: ["La vitesse de croissance est la pente de la tangente."], correction: T`$f'(12)=${pente(12)}$ et $f'(14)=${pente(14)}$ (pentes des tangentes) : elle grandit plus vite à ${plusVite12 ? "12" : "14"} ans.` },
      { consigne: T`Quelle est la pente de la tangente en $B$ ? (lis deux points de la tangente)`, cap: "tangente", attendu: N(String(pente(14)), "fini", [er(String(pente(12)), "Ça, c'est la pente en A.")].filter(e => pente(12) !== pente(14))), indices: ["Depuis B, avance d'un an et lis de combien la tangente monte."], correction: T`$f'(14)=${pente(14)}$ : à 14 ans, elle grandit d'environ $${pente(14)}$ cm par an.` },
      { consigne: "Pourquoi peut-on dire qu'elle a fini de grandir à 17 ans ?", cap: "nombre-derive",
        attendu: qcm(r, "la tangente en C est horizontale : f′(17) = 0", [["f(17) = 0", "f(17) est sa taille, pas sa vitesse de croissance."], ["la courbe s'arrête en C", "La courbe continue après C, mais elle reste horizontale."]]), indices: ["Regarde la tangente en C."], correction: T`La tangente en $C$ est horizontale : $f'(17)=0$, la vitesse de croissance est nulle ; ensuite la courbe reste plate.` },
      { consigne: "Quelle est sa taille adulte ?", cap: "nombre-derive", attendu: N(String(H), "fini", [], { suffixe: T`\text{ cm}` }), indices: ["Lis l'ordonnée de C."], correction: T`$${H}$ cm.` }
    ]
  };
}, 4);

/* 23. Techno et maths spécifiques : lecture d'une courbe puis calcul (f(x) = −(x − r1)(x − r2)) */
probleme("lecture-calcul", "Lire une courbe, puis calculer", ["techno", "spec"], "Lecture graphique, nombre dérivé, second degré", ["nombre-derive", "tangente", "derivee-polynome", "degre2-factorise"], r => {
  const [r1, r2] = r.choix([[-1, 3], [-3, 1], [-2, 2], [0, 4], [-4, 0]]), al = (r1 + r2) / 2, gauche = r.oui();
  const f = x => -(x - r1) * (x - r2), a = gauche ? r1 - 1 : r2 + 1, sl = -2 * a + r1 + r2, Cx = gauche ? a + 1 : a - 1, Cy = f(a) + sl * (Cx - a);
  const dev = texPoly({ 2: -1, 1: r1 + r2, 0: -r1 * r2 });
  const fig = repere({ xmin: r1 - 2, xmax: r2 + 2, ymin: -6, ymax: 6, u: 26 }, (X, Y) => {
    const pts = []; for (let x = r1 - 1; x <= r2 + 1.0001; x += .05) pts.push(`${X(+x.toFixed(2))},${Y(f(x))}`);
    const tg = x => f(a) + sl * (x - a), x1 = gauche ? a - .15 : a - 1.8, x2 = gauche ? a + 1.8 : a + .15;
    return `<polyline class="g-courbe" points="${pts.filter(p => +p.split(",")[1] >= Y(6) && +p.split(",")[1] <= Y(-6)).join(" ")}"/><line class="g-tangente" x1="${X(x1)}" y1="${Y(tg(x1))}" x2="${X(x2)}" y2="${Y(tg(x2))}"/><line class="g-tangente" x1="${X(al - 1.5)}" y1="${Y(4)}" x2="${X(al + 1.5)}" y2="${Y(4)}"/>` + ptsDonnes([["A", a, f(a)], ["B", al, 4], ["C", Cx, Cy]])(X, Y);
  }, "Courbe de f, tangente en A passant par C, tangente horizontale en B");
  return {
    contexte: T`On a tracé la courbe d'une fonction $f$ définie sur $[${r1 - 1}\,;${r2 + 1}]$, la tangente $(d)$ à la courbe en $A$, qui passe par $C$, et la tangente en $B$, qui est horizontale.` + fig,
    aide: "",
    questions: [
      { consigne: T`<strong>Partie A : lectures graphiques.</strong> Lis $f'(${a})$.`, cap: "tangente", attendu: N(String(sl), "fini", [er(String(f(a)), T`Ça, c'est $f(${a})$ : $f'(${a})$ est la pente de la tangente en $A$.`), er(String(-sl), "Vérifie le sens : la tangente monte-t-elle ou descend-elle ?")]),
        indices: [T`Pente de $(AC)$ : $\frac{y_C-y_A}{x_C-x_A}$.`], correction: T`$f'(${a})=\frac{${Cy}-(${f(a)})}{${Cx}-(${a})}=${sl}$` },
      { consigne: T`Lis $f'(${al})$.`, cap: "tangente", attendu: N("0", "fini", [er("4", T`Ça, c'est $f(${al})$.`)]), indices: ["La tangente en B est horizontale."], correction: T`Tangente horizontale en $B$ : $f'(${al})=0$.` },
      { consigne: T`Résous graphiquement $f(x)=0$.`, cap: "degre2-factorise", attendu: SOL(`${r1};${r2}`), indices: ["Abscisses des points de la courbe sur l'axe des abscisses."], correction: T`La courbe coupe l'axe des abscisses en $${r1}$ et $${r2}$.` },
      { consigne: T`<strong>Partie B : calculs.</strong> On admet que $f(x)=${dev}$. Calcule $f'(x)$.`, cap: "derivee-polynome", attendu: FN(texPoly({ 1: -2, 0: r1 + r2 }), [er(texPoly({ 1: -1, 0: r1 + r2 }), T`La dérivée de $x^2$ est $2x$.`)], { prefixe: "f'(x)=" }), indices: [T`$(x^2)'=2x$, $(ax)'=a$, constante → 0.`], correction: T`$f'(x)=${texPoly({ 1: -2, 0: r1 + r2 })}$ ; on retrouve $f'(${a})=${sl}$ et $f'(${al})=0$.` },
      { consigne: T`On a aussi $f(x)=-${r1 ? T`(x${plusT(-r1)})` : "x"}${r2 ? T`(x${plusT(-r2)})` : "x"}$. D'après le signe de $f'(x)$, sur quel intervalle $f$ est-elle croissante ?`, cap: "derivee-polynome",
        attendu: { type: "intervalle", valeur: I(r1 - 1, al, false, false), erreurs: [{ valeur: I(al, r2 + 1, false, false), msg: T`Sur cet intervalle, $f'(x)\leqslant0$ : $f$ y est décroissante.` }] },
        indices: [T`$f'(x)\geqslant0\iff ${texPoly({ 1: -2, 0: r1 + r2 })}\geqslant0\iff x\leqslant${al}$`], correction: T`$f'(x)\geqslant0$ pour $x\leqslant${al}$ : $f$ est croissante sur $[${r1 - 1}\,;${al}]$ puis décroissante sur $[${al}\,;${r2 + 1}]$, maximum $f(${al})=4$.` }
    ]
  };
}, 5);

/* 24. Techno et maths spécifiques : quatre affirmations sur un tableau croisé */
probleme("vrai-faux-tableau", "Quatre affirmations sur une enquête", ["techno", "spec"], "Tableau croisé, proportions, probabilités", ["croises", "proportions", "proba-cond"], r => {
  const N0 = 400, eO = r.choix([60, 80, 90, 100]), oO = r.choix([200, 240, 260, 280]), both = 10 * r.ent(2, Math.min(eO, oO) / 10 - 1);
  const eN = eO - both, oN = oO - both, rien = N0 - eO - oN;
  if (rien <= 0) return PROBLEMES.find(p => p.id === "vrai-faux-tableau").gen(r);
  const tab = tableau(["Ordinateur personnel", "Pas d'ordinateur", "Total"], ["Adresse mail", "Pas d'adresse mail", "Total"], [[both, oN, oO], [eN, rien, N0 - oO], [eO, N0 - eO, N0]]);
  const pc1 = r.choix([10, 20, 25, 50]), a1 = both * 100 / N0 >= pc1;
  const a2 = (N0 - eO) * 2 >= N0, pr = r.choix([Q(1, 4), Q(1, 5), Q(rien, N0)]), a3 = qEq(pr, Q(rien, N0)), fr = r.choix([Q(1, 5), Q(1, 4), Q(1, 3)]), a4 = qVal(Q(both, oO)) >= qVal(fr);
  return {
    contexte: `Un collège interroge ses ${N0} élèves : ont-ils un ordinateur personnel ? une adresse mail ? Pour chaque affirmation, dis si elle est vraie ou fausse, en justifiant.${tab}`,
    aide: "",
    questions: [
      { consigne: `<strong>Affirmation 1.</strong> Au moins ${pc1} % des élèves ont à la fois une adresse mail et un ordinateur personnel.`, cap: "proportions", attendu: vraiFaux(a1, T`$\frac{${both}}{${N0}}=${texDec(Q(both * 100, N0))}\,\%$.`), indices: [`${both} élèves sur ${N0}.`], correction: T`$\frac{${both}}{${N0}}=${texDec(Q(both * 100, N0))}\,\%$ : ${a1 ? "vrai" : "faux"}.` },
      { consigne: "<strong>Affirmation 2.</strong> Au moins la moitié des élèves n'ont pas d'adresse mail.", cap: "proportions", attendu: vraiFaux(a2, T`$${N0 - eO}$ élèves sur $${N0}$ n'ont pas d'adresse mail.`), indices: ["Colonne « Pas d'adresse mail », ligne Total."], correction: T`$${N0 - eO}$ sur $${N0}$, soit $${texDec(Q((N0 - eO) * 100, N0))}\,\%$ : ${a2 ? "vrai" : "faux"}.` },
      { consigne: T`<strong>Affirmation 3.</strong> La probabilité qu'un élève choisi au hasard n'ait ni ordinateur ni adresse mail est $${texQ(pr)}$.`, cap: "croises", attendu: vraiFaux(a3, T`$\frac{${rien}}{${N0}}=${texQ(Q(rien, N0))}$.`), indices: ["Case « Pas d'ordinateur » et « Pas d'adresse mail »."], correction: T`$\frac{${rien}}{${N0}}=${texQ(Q(rien, N0))}$ : ${a3 ? "vrai" : "faux"}.` },
      { consigne: T`<strong>Affirmation 4.</strong> Au moins $${texQ(fr)}$ des élèves qui ont un ordinateur personnel ont aussi une adresse mail.`, cap: "proba-cond", attendu: vraiFaux(a4, T`On se restreint aux $${oO}$ élèves qui ont un ordinateur : $\frac{${both}}{${oO}}$.`), indices: [`Ligne « Ordinateur personnel » : ${oO} élèves.`], correction: T`$\frac{${both}}{${oO}}=${texQ(Q(both, oO))}${a4 ? T`\geqslant` : "<"}${texQ(fr)}$ : ${a4 ? "vrai" : "faux"}.` }
    ]
  };
}, 4);

Object.entries({ voiture: "suites", "fete-foraine": "probas", degre3: "fonctions", trajectoire: "fonctions", exponentielle: "fonctions", triangle: "geometrie", enquete: "probas", "deux-villes": "suites", "prix-indices": "evolutions", ajustement: "stats", depistage: "probas", benefice: "fonctions", "qcm-hasard": "probas",
  "vrai-faux-1re": "mixte", lac: "suites", "angle-vecteurs": "geometrie", "quotient-x": "fonctions", population: "suites", "trinome-exp": "fonctions", sportifs: "probas", abonnements: "suites", croissance: "fonctions", "lecture-calcul": "fonctions", "vrai-faux-tableau": "probas" })
  .forEach(([id, f]) => { const p = PROBLEMES.find(x => x.id === id); if (p) p.famille = f; });

/* Sujet de deuxième partie. Première : deux ou trois exercices dont les barèmes font 14 points (7 + 7, 5 + 5 + 4…),
   de familles différentes si possible. Terminale : nb exercices de familles différentes. */
function sujetProblemes(r, profil, nb = 2) {
  const l = r.melange(PROBLEMES.filter(p => p.profils.includes(profil)));
  if (["spe", "spec", "techno"].includes(profil) && nb === 2) {
    const combis = [];
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
      if (l[i].points + l[j].points === 14) combis.push([l[i], l[j]]);
      for (let k = j + 1; k < l.length; k++) if (l[i].points + l[j].points + l[k].points === 14) combis.push([l[i], l[j], l[k]]);
    }
    const distinctes = combis.filter(c => new Set(c.map(p => p.famille)).size === c.length);
    const choix = distinctes.length ? distinctes : combis, tailles = [...new Set(choix.map(c => c.length))];
    if (choix.length) { const t = r.choix(tailles); return r.choix(choix.filter(c => c.length === t)).sort((a, b) => b.points - a.points); }
  }
  if (!l.every(p => p.famille)) return l.slice(0, nb);
  const pris = [], fams = new Set();                    // d'abord une famille différente par exercice
  for (const p of l) if (pris.length < nb && !fams.has(p.famille)) { pris.push(p); fams.add(p.famille); }
  for (const p of l) if (pris.length < nb && !pris.includes(p)) pris.push(p);
  return pris;
}
