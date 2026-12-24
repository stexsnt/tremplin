"use strict";
/* Exercices de bac sur l'espace (terminale) et la trigonométrie (terminale et première), ajoutés le 24 décembre 2026.
   Chargé après problemes-terminale.js. Les indices posent des questions : ils ne donnent pas la ligne à écrire. */

/* ax + by + cz en LaTeX, sans coefficient 1 ni terme nul. */
const eqPlan = n => { let s = ""; n.forEach((k, i) => { if (k) s += (k < 0 ? "-" : s ? "+" : "") + (Math.abs(k) === 1 ? "" : Math.abs(k)) + "xyz"[i]; }); return s; };
const ps3 = (u, v) => u.reduce((t, x, i) => t + x * v[i], 0);
const psT = (u, v) => u.map((x, i) => T`${i ? par(x) : x}\times${par(v[i])}`).join("+");
const sys3 = (P, u, t = "t") => T`\begin{cases}` + P.map((p, i) => `${"xyz"[i]}=${texPoly({ 1: u[i], 0: p }, t)}`).join("\\\\") + T`\end{cases}`;
const col3 = v => T`\begin{pmatrix}${v.join("\\\\")}\end{pmatrix}`;
/* √n en LaTeX, carré parfait sorti de la racine : √12 → 2\sqrt{3}. */
const rac = n => { let k = 1; for (let i = 2; i * i <= n; i++) while (n % (i * i) === 0) { n /= i * i; k *= i; } return n === 1 ? String(k) : (k === 1 ? "" : k) + T`\sqrt{${n}}`; };
const racE = n => rac(n) === T`\sqrt{${n}}` ? rac(n) : T`\sqrt{${n}}=${rac(n)}`;   // √12=2√3
const traits = (l, cls) => l.map(([[a, b], [c, d]]) => `<line class="${cls}" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`).join("");
const noms = o => Object.entries(o).map(([n, [x, y, dx, dy]]) => `<text class="g-nom" x="${x + dx}" y="${y + dy}" text-anchor="middle">${n}</text>`).join("");

/* E1. Pyramide régulière : produit scalaire, angle, plan, parallélisme, volume */
const FIG_PYRAMIDE = (() => {
  const A = [70, 182], B = [214, 196], C = [262, 140], D = [118, 126], O = [166, 161], S = [166, 26];
  return `<svg class="graphe" viewBox="0 0 320 222" width="320" role="img" aria-label="Pyramide SABCD de base carrée ABCD de centre O et de sommet S">${traits([[A, B], [B, C], [S, A], [S, B], [S, C]], "g-boite")}${traits([[A, D], [D, C], [S, D], [A, C], [B, D], [S, O]], "g-aide")}${noms({ A: [...A, -12, 6], B: [...B, 4, 17], C: [...C, 13, 5], D: [...D, 18, -6], O: [...O, 0, 17], S: [...S, 0, -8] })}</svg>`;
})();
pbT("t-pyramide", "Une pyramide à base carrée", ["tspe"], "Géométrie dans l'espace, angle, volume", ["plans-espace", "vecteurs-espace"], r => {
  const [a, h] = r.choix([[2, 1], [2, 3], [2, 5], [3, 2], [3, 4], [3, 5], [4, 3], [4, 5], [4, 6], [5, 4], [6, 5], [6, 4]]), c2 = a * a + h * h, cosQ = Q(h * h, c2);
  const deg = Math.acos(h * h / c2) * 180 / Math.PI, g = pgcdT(h, a), n = [h / g, h / g, a / g], d = -a * h / g, V = Q(2 * a * a * h, 3);
  return {
    contexte: T`$SABCD$ est une pyramide de sommet $S$ dont la base $ABCD$ est un carré de centre $O$. Dans un repère orthonormé d'origine $O$, on a $${pt3("A", a, 0, 0)}$, $${pt3("B", 0, a, 0)}$, $${pt3("C", -a, 0, 0)}$, $${pt3("D", 0, -a, 0)}$ et $${pt3("S", 0, 0, h)}$.` + FIG_PYRAMIDE,
    aide: "",
    questions: [
      { consigne: T`Calcule le produit scalaire $\overrightarrow{SA}\cdot\overrightarrow{SB}$.`, cap: "plans-espace",
        attendu: N(String(h * h), "fini", [er(String(-h * h), T`Les troisièmes coordonnées sont toutes les deux $-${h}$ : quel est le signe de leur produit ?`), er(String(a * a + h * h), T`Relis les deux premières coordonnées : dans chaque produit, l'un des deux facteurs est nul.`), er("0", T`Les triangles de face ne sont pas rectangles en $S$ : n'oublie pas la troisième coordonnée.`)]),
        indices: [T`Quelles sont les coordonnées de $\overrightarrow{SA}$ et de $\overrightarrow{SB}$ (arrivée moins départ) ?`, "Quels produits de coordonnées sont nuls ? Lequel reste ?"],
        correction: T`$\overrightarrow{SA}${col3([a, 0, -h])}$ et $\overrightarrow{SB}${col3([0, a, -h])}$, donc $\overrightarrow{SA}\cdot\overrightarrow{SB}=${a}\times0+0\times${a}+(-${h})\times(-${h})=${h * h}$.` },
      { consigne: T`Calcule la mesure de l'angle $\widehat{ASB}$, en degrés, arrondie au dixième.`, cap: "plans-espace",
        attendu: N(arr(deg, 1), "fini", [er(arr(90 - deg, 1), T`Tu as utilisé $\sin$ au lieu de $\cos$ : quelle formule relie le produit scalaire et l'angle ?`), er(arr(deg * Math.PI / 180, 1), "Ta calculatrice est en radians.")].filter(e => e.valeur !== arr(deg, 1)), { suffixe: T`\text{ °}` }),
        indices: [T`Quelle formule relie $\overrightarrow{SA}\cdot\overrightarrow{SB}$, les longueurs $SA$ et $SB$, et l'angle $\widehat{ASB}$ ?`, T`Que valent $SA$ et $SB$ ? Leur produit se simplifie-t-il ?`],
        correction: T`$SA=SB=\sqrt{${a * a}+${h * h}}=${rac(c2)}$, donc $\cos\widehat{ASB}=\frac{\overrightarrow{SA}\cdot\overrightarrow{SB}}{SA\times SB}=\frac{${h * h}}{${c2}}${qEq(cosQ, Q(h * h, c2)) && cosQ.d !== c2 ? "=" + texQ(cosQ) : ""}$ et $\widehat{ASB}\approx${arr(deg, 1)}°$.` },
      { consigne: T`On considère le vecteur $${vec3("n", ...n)}$. On vérifie que $\vec n\cdot\overrightarrow{SA}=0$ et $\vec n\cdot\overrightarrow{SB}=0$. Le plan $(SAB)$ a donc une équation $${eqPlan(n)}+d=0$. Que vaut $d$ ?`, cap: "plans-espace",
        attendu: N(String(d), "fini", [er(String(-d), "La somme doit être nulle quand on remplace x, y et z par les coordonnées d'un point du plan.")], { prefixe: "d=" }),
        indices: [T`$\vec n$ est orthogonal à deux vecteurs non colinéaires du plan $(SAB)$ : que représente-t-il pour ce plan ?`, "Quel point du plan rend le calcul le plus simple ?"],
        correction: T`$\vec n\cdot\overrightarrow{SA}=${n[0]}\times${a}+${n[2]}\times(-${h})=0$ et de même avec $\overrightarrow{SB}$ : $\vec n$ est normal à $(SAB)$. Le point $A$ est dans le plan : $${n[0]}\times${a}+d=0$, donc $d=${d}$.` },
      { consigne: T`Quelle est la position de la droite $(CD)$ par rapport au plan $(SAB)$ ?`, cap: "plans-espace",
        attendu: qcm(r, T`$(CD)$ est strictement parallèle à $(SAB)$`, [[T`$(CD)$ coupe $(SAB)$ en un point`, T`Calcule $\vec n\cdot\overrightarrow{CD}$ : que peut-on en déduire ?`], [T`$(CD)$ est contenue dans $(SAB)$`, T`Les coordonnées de $C$ vérifient-elles l'équation du plan ?`], [T`$(CD)$ est orthogonale à $(SAB)$`, T`Il faudrait que $\overrightarrow{CD}$ soit colinéaire à $\vec n$.`]]),
        indices: [T`Que vaut $\vec n\cdot\overrightarrow{CD}$ ? Qu'en déduit-on ?`, T`Le point $C$ est-il dans le plan $(SAB)$ ?`],
        correction: T`$\overrightarrow{CD}${col3([a, -a, 0])}$ et $\vec n\cdot\overrightarrow{CD}=${n[0]}\times${a}+${n[1]}\times(-${a})=0$ : $(CD)$ est parallèle au plan. De plus $${n[0]}\times(-${a})${plusT(d)}=${2 * d}\neq0$ : $C$ n'est pas dans le plan. La droite $(CD)$ est strictement parallèle à $(SAB)$.` },
      { consigne: T`Calcule le volume de la pyramide $SABCD$ (valeur exacte).`, cap: "vecteurs-espace",
        attendu: N(texQ(V), "fini", [er(texQ(Q(a * a * h, 3)), T`Attention à l'aire du carré : $${a}$ est la moitié de sa diagonale, pas son côté.`), er(texQ(Q(4 * a * a * h, 3)), T`$${2 * a}$ est la diagonale du carré, pas son côté.`), er(String(2 * a * a * h), "C'est le volume d'un pavé : la pyramide n'en occupe qu'une partie.")]),
        indices: [T`Que représentent les longueurs $AC$ et $BD$ pour le carré ? Comment obtenir son aire ?`, "Quelle fraction de « base × hauteur » donne le volume d'une pyramide ?"],
        correction: T`Les diagonales du carré mesurent $${2 * a}$ : son aire est $\frac{${2 * a}\times${2 * a}}{2}=${2 * a * a}$. La hauteur est $SO=${h}$, donc $V=\frac13\times${2 * a * a}\times${h}=${texQ(V)}$.` },
      { consigne: T`Pour quelle valeur de la hauteur $SO$ l'angle $\widehat{ASB}$ mesurerait-il 60° (sans changer la base) ?`, cap: "plans-espace",
        attendu: N(String(a), "fini", [er(texQ(Q(a, 2)), T`$\cos60°=\frac12$ : reprends l'équation avec la hauteur $h$ comme inconnue.`)]),
        indices: [T`Note $h$ la hauteur : que devient $\cos\widehat{ASB}$ en fonction de $h$ ?`, T`Que vaut $\cos60°$ ?`],
        correction: T`$\cos\widehat{ASB}=\frac{h^2}{${a * a}+h^2}=\frac12\iff2h^2=${a * a}+h^2\iff h^2=${a * a}$, donc $h=${a}$ : toutes les arêtes ont alors la même longueur, $${rac(2 * a * a)}$, et les quatre faces sont des triangles équilatéraux.` }
    ]
  };
});

/* E2. Deux drones : trajectoires sécantes, mais pas de collision ; distance minimale */
pbT("t-drones", "Deux drones se croisent", ["tspe"], "Géométrie dans l'espace, second degré", ["vecteurs-espace", "plans-espace"], r => {
  const dirs = [[2, 2, 1], [2, -2, 1], [-2, 2, 1], [1, 2, 2], [2, 1, 2], [-1, 2, 2], [2, -1, 2], [3, 4, 0], [4, -3, 0], [-3, 4, 0], [2, 2, 0], [2, -2, 0], [1, 3, 1], [3, -1, 1], [-1, 3, 1]];
  let u, v, t1, t2, K, tm, D2, w, ww;
  do {
    u = r.choix(dirs); v = r.choix(dirs); t1 = r.ent(2, 7); t2 = r.ent(2, 7); K = [r.ent(8, 20), r.ent(8, 20), r.ent(16, 24)];
    w = u.map((x, i) => x - v[i]); ww = ps3(w, w);
    const c = u.map((x, i) => t2 * v[i] - t1 * x);          // écart D₂D₁ à l'instant 0
    tm = ww ? -ps3(c, w) / ww : NaN; const m = c.map((x, i) => x + tm * w[i]); D2 = ps3(m, m);
  } while (t1 === t2 || !ww || !Number.isInteger(tm) || tm < 1 || tm > 8 || tm === t1 || tm === t2 || D2 < 2 || pgcdT(pgcdT(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2]), u[0] * v[1] - u[1] * v[0]) === 0);
  const A = K.map((k, i) => k - t1 * u[i]), B = K.map((k, i) => k - t2 * v[i]), c = A.map((x, i) => x - B[i]), cw = ps3(c, w), cc = ps3(c, c);
  const en = (P, d, t) => P.map((p, i) => p + t * d[i]), T1 = r.choix([1, 2, 3].filter(x => x !== t1)), poly = texPoly({ 2: ww, 1: 2 * cw, 0: cc }, "t"), nu = ps3(u, u);
  return {
    contexte: T`Deux drones volent en ligne droite, chacun à vitesse constante. Dans un repère orthonormé de l'espace (unité : le mètre), leurs positions à l'instant $t$, en secondes, $t\in[0\,;10]$, sont données par $D_1:\ ${sys3(A, u)}$ et $D_2:\ ${sys3(B, v)}$.`,
    aide: "",
    questions: [
      { consigne: T`Où se trouve le premier drone à l'instant $t=${T1}$ ?`, cap: "vecteurs-espace",
        attendu: NU(en(A, u, T1).join(";"), [er(en(B, v, T1).join(";"), "C'est la position de l'autre drone."), er(A.join(";"), T`C'est la position de départ, à $t=0$.`)]),
        indices: [T`Que devient chaque coordonnée quand $t$ vaut $${T1}$ ?`], correction: T`On remplace $t$ par $${T1}$ : $(${en(A, u, T1).join("\\,;")})$.` },
      { consigne: T`Quelle est la vitesse du premier drone, en mètres par seconde (valeur exacte) ?`, cap: "vecteurs-espace",
        attendu: RE(rac(nu), [er(String(nu), "C'est le carré de la distance parcourue en une seconde."), er(String(u.reduce((s, x) => s + x, 0)), "On n'ajoute pas les coordonnées : la vitesse est une longueur.")].filter(e => e.valeur !== rac(nu))),
        indices: ["De quel vecteur le drone se déplace-t-il en une seconde ? Quelle est sa longueur ?"],
        correction: T`En une seconde, le drone se déplace du vecteur $\vec u_1${col3(u)}$, de norme $\sqrt{${u.map(x => par(x) + "^2").join("+")}}=${racE(nu)}$ : sa vitesse est $${rac(nu)}$ m/s.` },
      { consigne: T`Les deux trajectoires se coupent en un point $K$. Donne ses coordonnées.`, cap: "vecteurs-espace",
        attendu: NU(K.join(";"), [], { prefixe: "K", msgFaux: "Ce point n'est pas sur les deux trajectoires. Vérifie-le dans les deux représentations." }),
        indices: ["Les deux drones passent-ils forcément en K au même instant ? Quelle lettre faut-il changer dans l'une des deux représentations ?", T`Écris l'égalité des coordonnées avec $t$ pour le premier drone et $t'$ pour le second : combien d'équations, combien d'inconnues ?`, "As-tu vérifié la solution dans la troisième équation ?"],
        correction: T`On cherche $t$ et $t'$ tels que $${texPoly({ 1: u[0], 0: A[0] }, "t")}=${texPoly({ 1: v[0], 0: B[0] }, "t'")}$, $${texPoly({ 1: u[1], 0: A[1] }, "t")}=${texPoly({ 1: v[1], 0: B[1] }, "t'")}$ et $${texPoly({ 1: u[2], 0: A[2] }, "t")}=${texPoly({ 1: v[2], 0: B[2] }, "t'")}$. On trouve $t=${t1}$ et $t'=${t2}$, qui vérifient les trois équations : $K(${K.join("\\,;")})$.` },
      { consigne: "Les deux drones entrent-ils en collision ?", cap: "vecteurs-espace",
        attendu: ouiNon(false, "Les trajectoires se coupent, mais à quel instant chaque drone passe-t-il au point K ?"),
        indices: ["À quel instant le premier drone passe-t-il en K ? Et le second ?"], correction: T`Le premier passe en $K$ à $t=${t1}$ s, le second à $t=${t2}$ s : les trajectoires sont sécantes, mais les drones ne se rencontrent pas.` },
      { consigne: T`On note $d(t)$ la distance entre les deux drones à l'instant $t$. Exprime $d(t)^2$ en fonction de $t$, sous forme développée.`, cap: "vecteurs-espace",
        attendu: FN(poly, [er(texPoly({ 2: ww, 1: cw, 0: cc }, "t"), "Le double produit est-il complet dans chaque carré ?"), er(texPoly({ 2: ww, 0: cc }, "t"), T`$(a+b)^2$ n'est pas $a^2+b^2$.`)], { lettre: "t", prefixe: "d(t)^2=", points: [0, 1, 2, 3, 4] }),
        indices: [T`Quelles sont les coordonnées du vecteur $\overrightarrow{D_2D_1}$ à l'instant $t$ ?`, "Comment calcule-t-on le carré d'une norme dans un repère orthonormé ?"],
        correction: T`$\overrightarrow{D_2D_1}${col3(c.map((x, i) => texPoly({ 1: w[i], 0: x }, "t")))}$, donc $d(t)^2=${c.map((x, i) => w[i] ? `(${texPoly({ 1: w[i], 0: x }, "t")})^2` : par(x) + "^2").join("+")}=${poly}$.` },
      { consigne: "Quelle est la plus petite distance entre les deux drones, en mètres (valeur exacte) ?", cap: "vecteurs-espace",
        attendu: RE(rac(D2), [er(String(D2), T`C'est la plus petite valeur de $d(t)^2$.`), er(String(tm), "C'est l'instant où les drones sont le plus proches.")].filter(e => e.valeur !== rac(D2))),
        indices: [T`$d(t)$ est minimale quand $d(t)^2$ l'est : où un trinôme du second degré atteint-il son minimum ?`, "Que vaut le trinôme à cet instant ? As-tu pensé à revenir à la distance ?"],
        correction: T`$d(t)^2$ est un trinôme de coefficient dominant $${ww}>0$ : il est minimal en $t=-\frac{${2 * cw}}{2\times${ww}}=${tm}$, où il vaut $${D2}$. La plus petite distance est $${racE(D2)}\approx${arr(Math.sqrt(D2), 1)}$ m, à l'instant $t=${tm}$ s.` }
    ]
  };
});

/* E3. Deux plans sécants, leur droite d'intersection, un troisième plan */
pbT("t-deux-plans", "Deux plans et leur intersection", ["tspe"], "Géométrie dans l'espace, systèmes", ["plans-espace", "vecteurs-espace"], r => {
  let a, b, x0, y0, m, t0;
  do { a = r.ent(-3, 3); b = r.ent(-3, 3); x0 = r.ent(-4, 4); y0 = r.ent(-4, 4); m = r.choix([[1, 2, 1], [2, 1, 1], [1, 1, 2], [2, -1, 1], [1, -2, 1], [1, 3, -1]]); t0 = r.nz(-3, 3); } while (a === b || a === -b || !a || !b && r.oui() || ps3(m, [a, b, 1]) === 0);
  if (r.oui()) b = r.oui() ? a : -a;                         // une fois sur deux, plans perpendiculaires
  if (ps3(m, [a, b, 1]) === 0) return PROBLEMES.find(p => p.id === "t-deux-plans").gen(r);
  const u = [a, b, 1], P0 = [x0, y0, 0], n1 = [1, 1, -(a + b)], n2 = [1, -1, -(a - b)], d1 = -(x0 + y0), d2 = -(x0 - y0), I = P0.map((p, i) => p + t0 * u[i]), dm = -ps3(m, I), pn = ps3(n1, n2), mu = ps3(m, u);
  const eq = (n, d) => eqPlan(n) + plusT(d) + "=0", X = texPoly({ 1: a, 0: x0 }, "t"), Y = texPoly({ 1: b, 0: y0 }, "t");
  const faux = [a === 1 && b === 1 ? [1, 1, 2] : [b, a, 1].join() === u.join() ? [-a, b, 1] : [b, a, 1], [1, 1, -(a + b)], [a, b, -1]].filter((w, i, l) => l.findIndex(z => z.join() === w.join()) === i);
  return {
    contexte: T`Dans un repère orthonormé de l'espace, on considère les plans $\mathcal{P}_1$ d'équation $${eq(n1, d1)}$ et $\mathcal{P}_2$ d'équation $${eq(n2, d2)}$.`,
    aide: "",
    questions: [
      { consigne: T`Comment justifier que $\mathcal{P}_1$ et $\mathcal{P}_2$ sont sécants ?`, cap: "plans-espace",
        attendu: qcm(r, "Leurs vecteurs normaux ne sont pas colinéaires", [["Leurs vecteurs normaux sont colinéaires", "Dans ce cas, les plans seraient parallèles."], ["Leurs équations sont différentes", "Deux plans parallèles ont aussi des équations différentes."]]),
        indices: ["Quel vecteur normal lit-on dans chaque équation ?", "Que peut-on dire de deux plans dont les vecteurs normaux sont colinéaires ?"],
        correction: T`$\vec{n_1}${col3(n1)}$ et $\vec{n_2}${col3(n2)}$ : les premières coordonnées sont égales, pas les deuxièmes. Les vecteurs ne sont pas colinéaires, donc les plans sont sécants suivant une droite $\Delta$.` },
      { consigne: T`Les plans $\mathcal{P}_1$ et $\mathcal{P}_2$ sont-ils perpendiculaires ?`, cap: "plans-espace",
        attendu: ouiNon(pn === 0, T`Que vaut $\vec{n_1}\cdot\vec{n_2}$ ?`),
        indices: [T`Que doit valoir $\vec{n_1}\cdot\vec{n_2}$ pour que les plans soient perpendiculaires ?`], correction: T`$\vec{n_1}\cdot\vec{n_2}=${psT(n1, n2)}=${pn}$ : ${pn === 0 ? "les plans sont perpendiculaires." : "les plans ne sont pas perpendiculaires."}` },
      { consigne: T`Un point $M(x\,;y\,;z)$ appartient aux deux plans. On pose $z=t$. Exprime $x$ en fonction de $t$.`, cap: "vecteurs-espace",
        attendu: FN(X, [er(texPoly({ 1: 2 * a, 0: 2 * x0 }, "t"), T`C'est $2x$ : termine le calcul.`), er(Y, T`C'est $y$ que tu as trouvé.`)].filter(e => e.valeur !== X), { lettre: "t", prefixe: "x=", points: [-2, -1, 0, 1, 2] }),
        indices: [T`Remplace $z$ par $t$ : quel système en $x$ et $y$ obtiens-tu ?`, T`Quelle opération sur les deux équations fait disparaître $y$ ?`],
        correction: T`En ajoutant les deux équations, $y$ disparaît : $2x${plusT(n1[2] + n2[2]) ? texPoly({ 1: n1[2] + n2[2] }, "t").replace(/^(?!-)/, "+") : ""}${plusT(d1 + d2)}=0$, donc $x=${X}$.` },
      { consigne: T`Exprime de même $y$ en fonction de $t$.`, cap: "vecteurs-espace",
        attendu: FN(Y, [er(texPoly({ 1: -b, 0: -y0 }, "t"), "Vérifie les signes dans la soustraction des deux équations.")].filter(e => e.valeur !== Y), { lettre: "t", prefixe: "y=", points: [-2, -1, 0, 1, 2] }),
        indices: [T`Et si tu soustrais les deux équations, que reste-t-il ?`], correction: T`En soustrayant la seconde équation à la première, $x$ disparaît : on trouve $y=${Y}$. La droite $\Delta$ a donc pour représentation paramétrique $${sys3(P0, u)}$, $t\in\mathbb{R}$.` },
      { consigne: T`Quel vecteur dirige la droite $\Delta$ ?`, cap: "vecteurs-espace",
        attendu: qcm(r, T`$${col3(u)}$`, faux.map((w, i) => [T`$${col3(w)}$`, w.join() === n1.join() ? T`C'est un vecteur normal à $\mathcal{P}_1$.` : T`Relis les coefficients de $t$ dans $x$, $y$ et $z$.`])),
        indices: [T`Quels sont les coefficients de $t$ dans $x$, dans $y$ et dans $z=t$ ?`], correction: T`Les coefficients de $t$ donnent $\vec u${col3(u)}$. On vérifie qu'il est orthogonal à $\vec{n_1}$ et à $\vec{n_2}$.` },
      { consigne: T`Le plan $\mathcal{P}_3$ a pour équation $${eq(m, dm)}$. Donne les coordonnées du point commun aux trois plans.`, cap: "plans-espace",
        attendu: NU(I.join(";"), [er(P0.join(";"), T`C'est le point de $\Delta$ de paramètre $0$ : vérifie-t-il l'équation de $\mathcal{P}_3$ ?`)], { msgFaux: "Ce point ne vérifie pas les trois équations." }),
        indices: [T`Un point commun aux trois plans est sur $\Delta$ : comment s'écrivent ses coordonnées ?`, T`Quelle équation d'inconnue $t$ obtient-on avec $\mathcal{P}_3$ ?`],
        correction: T`On remplace $x$, $y$, $z$ par $${X}$, $${Y}$, $t$ dans l'équation de $\mathcal{P}_3$ : $${texPoly({ 1: mu, 0: ps3(m, P0) + dm }, "t")}=0$, donc $t=${t0}$. Le point commun est $(${I.join("\\,;")})$.` }
    ]
  };
});

/* E4. L'ombre d'un mât sur un terrain en pente */
pbT("t-ombre", "L'ombre d'un mât", ["tspe"], "Géométrie dans l'espace, modélisation", ["vecteurs-espace", "plans-espace"], r => {
  /* Terrain : ax + by + cz = 0 (passe par O) ; rayon : S + t·u. t0 entier. */
  let n, u, h, t0, M;
  do { n = [r.choix([1, -1, 2, 0]), r.choix([1, 2, -1]), r.choix([4, 5, 6, 8, 10])]; u = [r.choix([1, 2, 3, -1, -2]), r.choix([1, 2, 3, -1]), r.choix([-1, -2, -3])]; h = r.choix([4, 5, 6, 8, 9, 10, 12]); t0 = -n[2] * h / ps3(n, u); M = [t0 * u[0], t0 * u[1], h + t0 * u[2]]; } while (ps3(n, u) >= 0 || !Number.isInteger(t0) || t0 < 2 || t0 > 6 || M[2] === 0 || Math.abs(M[2]) > h / 2);
  const L2 = ps3(M, M), un = ps3(u, u), cosA = -u[2] / Math.sqrt(un), deg = Math.acos(cosA) * 180 / Math.PI, k = ps3(n, u);
  return {
    contexte: T`Un mât vertical de $${h}$ m est planté en $O$ sur un terrain en pente. Dans un repère orthonormé d'origine $O$ (unité : le mètre), le terrain est modélisé par le plan $\mathcal{P}$ d'équation $${eqPlan(n)}=0$ et le sommet du mât est $${pt3("S", 0, 0, h)}$. Les rayons du soleil ont pour vecteur directeur $${vec3("u", ...u)}$. L'ombre du sommet est le point $M$ où le rayon qui passe par $S$ touche le terrain.`,
    aide: "",
    questions: [
      { consigne: T`Parmi ces représentations paramétriques, laquelle est celle du rayon qui passe par $S$ ?`, cap: "vecteurs-espace",
        attendu: qcm(r, T`$${sys3([0, 0, h], u)}$`, [[T`$${sys3(u, [0, 0, h])}$`, "Le point et le vecteur directeur sont échangés."], [T`$${sys3([0, 0, h], [u[0], u[1], -u[2]])}$`, T`Ce rayon monterait : relis la troisième coordonnée de $\vec u$.`]]),
        indices: [T`Où lit-on le point de départ ? Et le vecteur directeur ?`], correction: T`La droite passe par $S(0\,;0\,;${h})$ et est dirigée par $\vec u$ : $${sys3([0, 0, h], u)}$, $t\in\mathbb{R}$.` },
      { consigne: T`Les rayons du soleil sont-ils orthogonaux au terrain ?`, cap: "plans-espace",
        attendu: ouiNon(false, T`$\vec u$ est-il colinéaire au vecteur normal du plan ?`),
        indices: [T`Quel vecteur est normal au plan $\mathcal{P}$ ? Est-il colinéaire à $\vec u$ ?`], correction: T`$\vec n${col3(n)}$ est normal à $\mathcal{P}$. Ses coordonnées ne sont pas proportionnelles à celles de $\vec u${col3(u)}$ : les rayons ne sont pas orthogonaux au terrain.` },
      { consigne: T`Pour quelle valeur du paramètre $t$ le rayon qui passe par $S$ touche-t-il le terrain ?`, cap: "vecteurs-espace",
        attendu: N(String(t0), "fini", [er(texQ(Q(-h, u[2])), T`Tu as cherché où le rayon atteint l'altitude $0$ : le terrain est en pente.`), er(String(-t0), "Vérifie le signe en résolvant l'équation.")].filter(e => e.valeur !== String(t0)), { prefixe: "t=" }),
        indices: [T`Quelle équation les coordonnées du point $M$ doivent-elles vérifier ?`, T`Dans cette équation, par quoi peut-on remplacer $x$, $y$ et $z$ ?`],
        correction: T`On remplace dans l'équation du plan : $${texPoly({ 1: k, 0: n[2] * h }, "t")}=0$, donc $t=${t0}$.` },
      { consigne: T`Donne les coordonnées de $M$.`, cap: "vecteurs-espace",
        attendu: NU(M.join(";"), [er([M[0], M[1], 0].join(";"), T`Le terrain est en pente : $M$ n'est pas à l'altitude $0$.`)], { prefixe: "M" }),
        indices: ["Que deviennent les trois coordonnées pour la valeur de t que tu as trouvée ?"], correction: T`Pour $t=${t0}$ : $M(${M.join("\\,;")})$. Vérification : $${psT(n, M)}=0$.` },
      { consigne: T`Calcule la longueur $OM$ de l'ombre du mât, en mètres (valeur exacte).`, cap: "plans-espace",
        attendu: RE(rac(L2), [er(String(L2), T`C'est $OM^2$.`), er(rac(M[0] ** 2 + M[1] ** 2), T`Tu as oublié la troisième coordonnée de $M$.`)].filter(e => e.valeur !== rac(L2))),
        indices: ["Comment calcule-t-on la norme d'un vecteur dans un repère orthonormé ?"], correction: T`$OM=\sqrt{${M.map(x => par(x) + "^2").join("+")}}=${racE(L2)}\approx${arr(Math.sqrt(L2), 1)}$ m.` },
      { consigne: T`Quel angle les rayons du soleil font-ils avec le mât ? Donne la mesure en degrés, arrondie au dixième, entre 0° et 90°.`, cap: "plans-espace",
        attendu: N(arr(deg, 1), "fini", [er(arr(90 - deg, 1), "C'est l'angle des rayons avec l'horizontale."), er(arr(180 - deg, 1), "On demande l'angle entre 0° et 90° : regarde le sens des deux vecteurs.")], { suffixe: T`\text{ °}` }),
        indices: [T`Quel vecteur, de même sens que le rayon, dirige la verticale du mât ?`, "Quelle formule relie le produit scalaire de deux vecteurs et le cosinus de leur angle ?"],
        correction: T`Le vecteur $\vec v${col3([0, 0, -1])}$ est vertical, dirigé vers le bas. $\vec u\cdot\vec v=${-u[2]}$ et $\|\vec u\|=${rac(un)}$, donc $\cos\alpha=\frac{${-u[2]}}{${rac(un)}}$ et $\alpha\approx${arr(deg, 1)}°$.` }
    ]
  };
});

/* E5. Vrai ou faux dans l'espace */
pbT("t-espace-vf", "Vrai ou faux dans l'espace", ["tspe"], "Géométrie dans l'espace, vrai ou faux", ["plans-espace", "vecteurs-espace"], r => {
  let n, u, A, B, C, D, v1, v2, v3, v4;
  v1 = r.oui(); v2 = r.oui(); v3 = r.oui(); v4 = r.oui();
  const ok = () => {
    n = [r.nz(-3, 3), r.nz(-3, 3), r.nz(-3, 3)]; A = [r.ent(-3, 3), r.ent(-3, 3), r.ent(-3, 3)]; u = [r.nz(-3, 3), r.nz(-3, 3), r.nz(-3, 3)];
    if ((ps3(n, u) === 0) !== v2) return false;
    const k = r.choix([-2, -1, 2, 3]); B = A.map((x, i) => x + k * u[i]); if (!v1) B[2] += r.choix([1, -1]);
    if (v3) { const w = r.choix([[u[1], -u[0], 0], [0, u[2], -u[1]], [u[2], 0, -u[0]]]); C = A.map((x, i) => x + w[i]); } else C = A.map((x, i) => x + [1, 2, -1][i]);
    D = [r.ent(-3, 3), r.ent(-3, 3), r.ent(-3, 3)];
    const AB = B.map((x, i) => x - A[i]), AC = C.map((x, i) => x - A[i]), z = ps3(AB, AC) === 0;
    if (z !== v3) return false;
    const cr = [AB[1] * AC[2] - AB[2] * AC[1], AB[2] * AC[0] - AB[0] * AC[2], AB[0] * AC[1] - AB[1] * AC[0]]; if (cr.every(x => !x)) return false;
    return ps3(n, D) !== ps3(n, A);
  };
  let essais = 0; while (!ok()) if (++essais > 3000) { v3 = !v3; essais = 0; }
  const dP = -ps3(n, A) + r.choix([1, 2, 3, -1, -2]), kk = r.choix([2, -2, 3]), dQ = v4 ? -kk * ps3(n, D) : -kk * ps3(n, D) + kk, AB = B.map((x, i) => x - A[i]), AC = C.map((x, i) => x - A[i]), nk = n.map(x => kk * x), sB = B.map((x, i) => Q(x - A[i], u[i]));
  const aff = (k, txt, cap, vrai, faute, indices, corr) => ({ consigne: `<strong>Affirmation ${k}.</strong> ${txt}`, cap, attendu: vraiFaux(vrai, faute), indices, correction: `${vrai ? "Vrai" : "Faux"}. ${corr}` });
  return {
    contexte: T`Dans un repère orthonormé de l'espace, on considère les points $${pt3("A", ...A)}$, $${pt3("B", ...B)}$, $${pt3("C", ...C)}$ et $${pt3("D", ...D)}$, la droite $d$ de représentation paramétrique $${sys3(A, u)}$, $t\in\mathbb{R}$, et le plan $\mathcal{P}$ d'équation $${eqPlan(n)}${plusT(dP)}=0$. Pour chaque affirmation, dis si elle est vraie ou fausse. Sur une copie, chaque réponse doit être justifiée.`,
    aide: "",
    questions: [
      aff(1, T`Le point $B$ appartient à la droite $d$.`, "vecteurs-espace", v1, T`Cherche $t$ avec une équation, puis contrôle les deux autres.`, [T`La même valeur de $t$ convient-elle aux trois équations ?`],
        T`Les trois équations donnent $t=${texQ(sB[0])}$, $t=${texQ(sB[1])}$ et $t=${texQ(sB[2])}$ : ${v1 ? T`la même valeur, donc $B\in d$.` : T`les valeurs ne sont pas toutes égales, donc $B\notin d$.`}`),
      aff(2, T`La droite $d$ est parallèle au plan $\mathcal{P}$.`, "plans-espace", v2, T`Compare un vecteur directeur de $d$ et un vecteur normal à $\mathcal{P}$ : quel produit scalaire faut-il calculer ?`, [T`Quel vecteur dirige $d$ ? Quel vecteur est normal à $\mathcal{P}$ ? Comment sont-ils placés l'un par rapport à l'autre si $d$ est parallèle au plan ?`],
        T`$\vec u${col3(u)}$ dirige $d$ et $\vec n${col3(n)}$ est normal à $\mathcal{P}$ : $\vec n\cdot\vec u=${psT(n, u)}=${ps3(n, u)}$. ${v2 ? "Les deux vecteurs sont orthogonaux : la droite est parallèle au plan." : "Le produit scalaire n'est pas nul : la droite coupe le plan."}`),
      aff(3, T`Le triangle $ABC$ est rectangle en $A$.`, "plans-espace", v3, T`Que vaut $\overrightarrow{AB}\cdot\overrightarrow{AC}$ ?`, [T`Quels vecteurs partent du sommet $A$ ? Que doit valoir leur produit scalaire ?`],
        T`$\overrightarrow{AB}${col3(AB)}$ et $\overrightarrow{AC}${col3(AC)}$ : $\overrightarrow{AB}\cdot\overrightarrow{AC}=${psT(AB, AC)}=${ps3(AB, AC)}$. ${v3 ? T`Le triangle est rectangle en $A$.` : T`Le triangle n'est pas rectangle en $A$.`}`),
      aff(4, T`Le plan parallèle à $\mathcal{P}$ qui passe par $D$ a pour équation $${eqPlan(nk)}${plusT(dQ)}=0$.`, "plans-espace", v4, T`Les vecteurs normaux sont colinéaires : reste à vérifier que $D$ appartient au plan.`, ["Que peut-on dire des vecteurs normaux de deux plans parallèles ?", T`Les coordonnées de $D$ vérifient-elles l'équation proposée ?`],
        T`$${col3(nk)}=${kk}\,\vec n$ : ce plan est bien parallèle à $\mathcal{P}$. Avec $D$ : $${psT(nk, D)}${plusT(dQ)}=${ps3(nk, D) + dQ}$. ${v4 ? T`$D$ appartient au plan.` : T`$D$ n'appartient pas à ce plan.`}`)
    ]
  };
});

/* T1. Terminale : la gouttière (aire maximale) */
const FIG_GOUTTIERE = `<svg class="graphe" viewBox="0 0 320 150" width="320" role="img" aria-label="Coupe de la gouttière : un fond horizontal et deux bords de même longueur, inclinés d'un angle thêta par rapport à l'horizontale">${traits([[[110, 120], [210, 120]], [[210, 120], [260, 33]], [[110, 120], [60, 33]]], "g-courbe")}${traits([[[60, 33], [260, 33]], [[210, 120], [290, 120]]], "g-aide")}<path class="g-axe" fill="none" d="M236 120A26 26 0 0 0 223 97.5"/><text class="g-nom" x="247" y="106" text-anchor="middle">θ</text><text class="g-nom" x="160" y="138" text-anchor="middle">ℓ</text><text class="g-nom" x="72" y="86" text-anchor="middle">ℓ</text><text class="g-nom" x="226" y="70" text-anchor="middle">ℓ</text></svg>`;
pbT("t-gouttiere", "La meilleure gouttière", ["tspe"], "Fonctions trigonométriques, optimisation", ["trigo-fonctions", "derivee-composee"], r => {
  const l = r.choix([6, 8, 10, 12, 20]), S = l * l, L = r.choix([5, 8, 10]), maxT = radT(Q(3 * S, 4), 3), Am = 3 * Math.sqrt(3) / 4 * S;
  return {
    contexte: T`On fabrique une gouttière en pliant une bande de tôle de $${3 * l}$ cm de large. Le fond et les deux bords ont la même largeur $\ell=${l}$ cm. Chaque bord fait avec l'horizontale un angle $\theta$, en radians, avec $\theta\in\left[0\,;\frac{\pi}{2}\right]$. On note $A(\theta)$ l'aire, en cm², de la section de la gouttière.` + FIG_GOUTTIERE,
    aide: "",
    questions: [
      { consigne: T`Quelle est l'expression de $A(\theta)$ ?`, cap: "trigo-fonctions",
        attendu: qcm(r, T`$${S}\,(1+\cos\theta)\sin\theta$`, [[T`$${S}\,(1+\sin\theta)\cos\theta$`, T`La hauteur est le côté opposé à $\theta$ : est-ce un cosinus ou un sinus ?`], [T`$${S}\,(1+2\cos\theta)\sin\theta$`, T`$1+2\cos\theta$ donne la grande base ; dans l'aire du trapèze, on prend la moyenne des deux bases.`], [T`$${S}\,\cos\theta\sin\theta$`, "Il manque le rectangle du milieu."]]),
        indices: [T`Découpe la section en un rectangle et deux triangles rectangles : quelles sont leurs dimensions en fonction de $\theta$ ?`],
        correction: T`La hauteur est $${l}\sin\theta$. Le rectangle a pour aire $${l}\times${l}\sin\theta$ et chaque triangle $\frac12\times${l}\cos\theta\times${l}\sin\theta$. En tout : $A(\theta)=${S}\sin\theta+${S}\cos\theta\sin\theta=${S}(1+\cos\theta)\sin\theta$.` },
      { consigne: T`Quelle est l'aire de la section quand les bords sont verticaux ?`, cap: "trigo-fonctions",
        attendu: N(String(S), "fini", [er("0", T`Pour $\theta=0$, la tôle est à plat. Que vaut $\theta$ quand les bords sont verticaux ?`), er(String(2 * S), T`$\cos\frac{\pi}{2}$ vaut-il $1$ ?`)], { suffixe: T`\text{ cm}^2` }),
        indices: [T`À quelle valeur de $\theta$ correspondent des bords verticaux ?`], correction: T`$A\left(\frac{\pi}{2}\right)=${S}\times(1+0)\times1=${S}$ cm² : la section est un carré de côté $${l}$ cm.` },
      { consigne: T`On montre que $A'(\theta)=${S}\left(2\cos^2\theta+\cos\theta-1\right)$. Quelle égalité a servi à passer de $\cos^2\theta-\sin^2\theta$ à une expression en $\cos\theta$ seulement ?`, cap: "trigo-fonctions",
        attendu: qcm(r, T`$\sin^2\theta=1-\cos^2\theta$`, [[T`$\sin\theta=1-\cos\theta$`, T`Teste avec $\theta=\frac{\pi}{4}$.`], [T`$\sin^2\theta=\cos^2\theta-1$`, "Le membre de droite serait négatif ou nul."]]),
        indices: [T`Quelle relation relie $\cos^2\theta$ et $\sin^2\theta$ pour tout réel $\theta$ ?`], correction: T`$A'(\theta)=${S}\left(-\sin\theta\times\sin\theta+(1+\cos\theta)\cos\theta\right)=${S}\left(\cos\theta+\cos^2\theta-\sin^2\theta\right)$, et $\sin^2\theta=1-\cos^2\theta$ donne $A'(\theta)=${S}\left(2\cos^2\theta+\cos\theta-1\right)$.` },
      { consigne: T`Vérifie que $2\cos^2\theta+\cos\theta-1=(2\cos\theta-1)(\cos\theta+1)$, puis résous $A'(\theta)=0$ sur $\left[0\,;\frac{\pi}{2}\right]$.`, cap: "trigo-fonctions",
        attendu: SOL(T`\frac{\pi}{3}`, [er(T`\frac{\pi}{6}`, T`$\cos\frac{\pi}{6}=\frac{\sqrt3}{2}$ : quel angle a pour cosinus $\frac12$ ?`), er(T`\frac{\pi}{3};\pi`, T`$\pi$ est-il dans $\left[0\,;\frac{\pi}{2}\right]$ ?`)]),
        indices: ["Quand un produit est-il nul ?", T`Sur $\left[0\,;\frac{\pi}{2}\right]$, l'un des deux facteurs peut-il s'annuler ? Et l'autre ?`], correction: T`$\cos\theta+1>0$ sur $\left[0\,;\frac{\pi}{2}\right]$, donc $A'(\theta)=0\iff\cos\theta=\frac12\iff\theta=\frac{\pi}{3}$.` },
      { consigne: T`Donne la valeur exacte de l'aire maximale.`, cap: "trigo-fonctions",
        attendu: RE(maxT, [er(radT(Q(S, 4), 3), T`$1+\cos\frac{\pi}{3}=1+\frac12$ : as-tu gardé le $1$ ?`)]),
        indices: [T`Quel est le signe de $A'$ avant et après la valeur trouvée ? Qu'en déduit-on pour $A$ ?`, T`Que valent $\cos$ et $\sin$ pour cette valeur ?`], correction: T`$A'(\theta)>0$ avant $\frac{\pi}{3}$ et $A'(\theta)<0$ après : $A$ est maximale en $\frac{\pi}{3}$. $A\left(\frac{\pi}{3}\right)=${S}\times\frac32\times\frac{\sqrt3}{2}=${maxT}\approx${arr(Am, 1)}$ cm².` },
      { consigne: T`Par rapport à des bords verticaux, de quel pourcentage l'aire augmente-t-elle avec le meilleur angle ? Arrondis à l'unité.`, cap: "trigo-fonctions",
        attendu: N("30", "fini", [er("130", "C'est le rapport des deux aires, en pourcentage : quelle est l'augmentation ?"), er("23", "On rapporte l'augmentation à l'aire de départ, celle des bords verticaux.")], { suffixe: T`\,\%` }),
        indices: ["Quelle est l'aire de départ ? Comment calcule-t-on un taux d'évolution ?"], correction: T`$\frac{${arr(Am, 1)}-${S}}{${S}}\approx0{,}30$ : environ $30\,\%$ d'eau en plus avec la même tôle, simplement en choisissant l'angle.` }
    ]
  };
});

/* T2. Terminale : la marée */
pbT("t-maree", "L'heure de la marée", ["tspe"], "Fonctions trigonométriques, modélisation, valeur moyenne", ["trigo-fonctions", "integrales"], r => {
  const H = r.choix([5, 6, 7]), A = r.choix([2, 3, 4]), seuil = Q(2 * H + A, 2), pi6 = T`\frac{\pi}{6}t`, vT = angT(-A, 6);
  const [num, den] = A % 2 ? [3 * A, 2] : [3 * A / 2, 1], moyT = T`${H}+\frac{${num}\sqrt{3}}{${den === 1 ? "" : den}\pi}`, mv = H + 3 * Math.sqrt(3) * A / (2 * Math.PI);
  return {
    contexte: T`Dans un port, la hauteur d'eau, en mètres, $t$ heures après la pleine mer, est modélisée par la fonction $h$ définie sur $[0\,;12]$ par $h(t)=${H}+${A}\cos\left(${pi6}\right)$.`,
    aide: "",
    questions: [
      { consigne: "Quelle est la hauteur d'eau à marée basse ?", cap: "trigo-fonctions",
        attendu: N(String(H - A), "fini", [er(String(H + A), "C'est la hauteur à pleine mer."), er(String(H), T`Quelle est la plus petite valeur que prend un cosinus ?`)], { suffixe: T`\text{ m}` }),
        indices: ["Entre quelles valeurs un cosinus est-il toujours compris ?"], correction: T`$\cos\left(${pi6}\right)\geqslant-1$, donc $h(t)\geqslant${H}-${A}=${H - A}$. Cette valeur est atteinte pour $${pi6}=\pi$, soit $t=6$ : la mer est basse 6 heures après la pleine mer.` },
      { consigne: T`Calcule $h'(t)$.`, cap: "trigo-fonctions",
        attendu: FN(T`${vT}\sin\left(${pi6}\right)`, [er(T`${angT(A, 6)}\sin\left(${pi6}\right)`, T`Quelle est la dérivée de $\cos$ ? Attention au signe.`), er(T`-${A}\sin\left(${pi6}\right)`, T`Il manque un facteur : quelle est la dérivée de $${pi6}$ ?`)], { lettre: "t", prefixe: "h'(t)=" }),
        indices: [T`Quelle est la dérivée de $t\mapsto\cos(at)$ ? Que vaut $a$ ici ?`], correction: T`$h'(t)=${A}\times\left(-\frac{\pi}{6}\sin\left(${pi6}\right)\right)=${vT}\sin\left(${pi6}\right)$.` },
      { consigne: T`À quel instant $t$ de $[0\,;6]$ la mer descend-elle le plus vite ?`, cap: "trigo-fonctions",
        attendu: N("3", "fini", [er("6", T`À $t=6$, la mer est basse : elle ne descend plus.`), er("0", T`À $t=0$, la mer est haute : elle commence à peine à descendre.`)], { suffixe: T`\text{ h}` }),
        indices: [T`La vitesse de variation est $h'(t)$ : pour quelle valeur de $${pi6}$ le sinus est-il le plus grand ?`], correction: T`Sur $[0\,;6]$, $${pi6}$ varie de $0$ à $\pi$. $h'(t)$ est la plus négative quand $\sin\left(${pi6}\right)=1$, soit $${pi6}=\frac{\pi}{2}$ et $t=3$ : la mer descend alors de $${angT(A, 6)}\approx${arr(A * Math.PI / 6, 2)}$ m par heure.` },
      { consigne: T`Un bateau a besoin d'au moins $${texDec(seuil)}$ m d'eau pour sortir du port. Résous $h(t)=${texDec(seuil)}$ sur $[0\,;12]$.`, cap: "trigo-fonctions",
        attendu: SOL("2;10", [er("2", "Il y a une autre solution, quand la mer remonte."), er("1;11", T`Quel angle a pour cosinus $\frac12$ : $\frac{\pi}{6}$ ou $\frac{\pi}{3}$ ?`), er("4;8", T`Le cosinus cherché est positif : à quel endroit du cercle ?`)]),
        indices: [T`À quelle équation sur $\cos\left(${pi6}\right)$ se ramène-t-on ?`, T`Sur un tour complet, combien de points du cercle ont pour cosinus cette valeur ?`], correction: T`$h(t)=${texDec(seuil)}\iff\cos\left(${pi6}\right)=\frac12$. Comme $${pi6}\in[0\,;2\pi]$ : $${pi6}=\frac{\pi}{3}$ ou $${pi6}=\frac{5\pi}{3}$, soit $t=2$ ou $t=10$.` },
      { consigne: T`Pendant combien de temps, sur ces 12 heures, le bateau ne peut-il pas sortir ?`, cap: "trigo-fonctions",
        attendu: N("8", "fini", [er("4", "C'est la durée pendant laquelle il peut sortir."), er("10", "Le bateau est bloqué à partir de quel instant ?")], { suffixe: T`\text{ h}` }),
        indices: ["Entre les deux instants trouvés, la hauteur est-elle au-dessus ou au-dessous du seuil ?"], correction: T`Entre $t=2$ et $t=10$, $h(t)<${texDec(seuil)}$ : le bateau est bloqué pendant 8 heures, les deux tiers du temps, alors que le seuil est au-dessus de la hauteur moyenne $${H}$ m.` },
      { consigne: T`Calcule la hauteur moyenne de l'eau entre $t=0$ et $t=2$ (valeur exacte).`, cap: "integrales",
        attendu: RE(moyT, [er(T`${2 * H}+\frac{${3 * A}\sqrt{3}}{\pi}`, T`C'est l'intégrale : comment passe-t-on à la valeur moyenne ?`), er(texDec(Q(4 * H + 3 * A, 4)), T`Ce n'est pas la moyenne des deux hauteurs extrêmes : utilise une intégrale.`)]),
        indices: ["Quelle formule donne la valeur moyenne d'une fonction sur un intervalle ?", T`Quelle fonction a pour dérivée $\cos\left(${pi6}\right)$ ? Attention au coefficient.`], correction: T`Une primitive de $h$ est $${H}t+\frac{${6 * A}}{\pi}\sin\left(${pi6}\right)$. La valeur moyenne est $\frac12\left(${2 * H}+\frac{${6 * A}}{\pi}\sin\frac{\pi}{3}\right)=${moyT}\approx${arr(mv, 2)}$ m.` }
    ]
  };
});

/* T3. Terminale : une oscillation amortie */
pbT("t-amorti", "Une oscillation qui s'éteint", ["tspe"], "Fonctions trigonométriques, exponentielle, intégrale", ["trigo-fonctions", "limites-fonctions", "integrales"], r => {
  const a = r.choix([2, 4, 6, 8, 10]), S = r.oui(), f = S ? T`\sin` : T`\cos`, g = S ? T`\cos` : T`\sin`, x0 = S ? T`\frac{\pi}{4}` : T`\frac{3\pi}{4}`, x0n = S ? Math.PI / 4 : 3 * Math.PI / 4;
  const demi = a / 2 === 1 ? "" : String(a / 2), F = S ? T`-${demi}e^{-x}(\sin(x)+\cos(x))` : T`${demi}e^{-x}(\sin(x)-\cos(x))`, ext = T`${S ? "" : "-"}${demi}\sqrt{2}\,e^{-${x0}}`, extV = (S ? 1 : -1) * a / 2 * Math.SQRT2 * Math.exp(-x0n);
  const der = S ? T`${a}e^{-x}(\cos(x)-\sin(x))` : T`-${a}e^{-x}(\cos(x)+\sin(x))`, I = T`${demi || ""}${demi ? "\\left(1+e^{-\\pi}\\right)" : "1+e^{-\\pi}"}`;
  return {
    contexte: T`L'écart d'un ressort amorti par rapport à sa position d'équilibre, en centimètres, est modélisé en fonction du temps $x$, en secondes, par la fonction $f$ définie sur $[0\,;+\infty[$ par $f(x)=${a}e^{-x}${f}(x)$.`,
    aide: "",
    questions: [
      { consigne: T`Pour tout $x\geqslant0$, on a $-${a}e^{-x}\leqslant f(x)\leqslant${a}e^{-x}$. Quelle est la limite de $f$ en $+\infty$ ?`, cap: "limites-fonctions",
        attendu: LIM("0", [er(T`+\infty`, T`Quelle est la limite de $e^{-x}$ en $+\infty$ ?`)]),
        indices: [T`Que deviennent les deux bornes quand $x$ tend vers $+\infty$ ? Quel théorème s'applique ?`], correction: T`$-1\leqslant${f}(x)\leqslant1$ et $${a}e^{-x}>0$ donnent l'encadrement. Les deux bornes tendent vers $0$ : d'après le théorème des gendarmes, $f(x)\to0$. L'oscillation s'éteint.` },
      { consigne: T`Calcule $f'(x)$.`, cap: "trigo-fonctions",
        attendu: FN(der, [er(S ? T`-${a}e^{-x}\cos(x)` : T`${a}e^{-x}\sin(x)`, "La dérivée d'un produit n'est pas le produit des dérivées."), er(S ? T`${a}e^{-x}(\cos(x)+\sin(x))` : T`${a}e^{-x}(\cos(x)-\sin(x))`, T`Quelle est la dérivée de $e^{-x}$ ?`)], { prefixe: "f'(x)=" }),
        indices: ["Quelle est la dérivée d'un produit ?", T`Quelle est la dérivée de $e^{-x}$ ? Et celle de $${f}(x)$ ?`], correction: T`$f'(x)=-${a}e^{-x}${f}(x)${S ? "+" : "-"}${a}e^{-x}${g}(x)=${der}$` },
      { consigne: T`Résous $f'(x)=0$ sur $[0\,;\pi]$.`, cap: "trigo-fonctions",
        attendu: SOL(x0, [er(S ? T`\frac{3\pi}{4}` : T`\frac{\pi}{4}`, S ? T`En $\frac{3\pi}{4}$, le cosinus et le sinus sont opposés, pas égaux.` : T`En $\frac{\pi}{4}$, le cosinus et le sinus sont égaux, pas opposés.`), er(S ? T`\frac{\pi}{4};\frac{5\pi}{4}` : T`\frac{3\pi}{4};\frac{7\pi}{4}`, T`Les solutions sont-elles toutes dans $[0\,;\pi]$ ?`)]),
        indices: [T`$e^{-x}$ peut-il être nul ?`, S ? "En quels points du cercle trigonométrique l'abscisse et l'ordonnée sont-elles égales ?" : "En quels points du cercle trigonométrique l'abscisse et l'ordonnée sont-elles opposées ?"], correction: T`$e^{-x}\neq0$, donc $f'(x)=0\iff\cos(x)=${S ? "" : "-"}\sin(x)$. Sur $[0\,;\pi]$, cela n'arrive qu'en $x=${x0}$.` },
      { consigne: T`$f$ atteint son ${S ? "maximum" : "minimum"} sur $[0\,;\pi]$ en cette valeur. Donne la valeur exacte de ce ${S ? "maximum" : "minimum"}.`, cap: "trigo-fonctions",
        attendu: RE(ext, [er(T`${S ? "" : "-"}${demi}\sqrt{2}`, T`As-tu gardé le facteur exponentiel ?`)]),
        indices: [T`Que vaut $${f}\left(${x0}\right)$ ?`], correction: T`$f\left(${x0}\right)=${a}e^{-${x0}}\times${S ? "" : T`\left(-`}\frac{\sqrt2}{2}${S ? "" : T`\right)`}=${ext}\approx${arr(extV, 2)}$ cm.` },
      { consigne: T`Quelle fonction est une primitive de $f$ ?`, cap: "integrales",
        attendu: qcm(r, T`$${F}$`, [[T`$${S ? T`${a}e^{-x}\cos(x)` : T`-${a}e^{-x}\sin(x)`}$`, "Dérive cette fonction : c'est un produit."], [T`$${S ? T`-${demi}e^{-x}(\sin(x)-\cos(x))` : T`${demi}e^{-x}(\sin(x)+\cos(x))`}$`, T`Dérive : retrouves-tu $${f}(x)$ ou $${g}(x)$ ?`]]),
        indices: ["Comment vérifier qu'une fonction est une primitive d'une autre ?"], correction: T`On dérive $F(x)=${F}$ comme un produit : les termes en $${g}(x)$ s'annulent et il reste $${a}e^{-x}${f}(x)$.` },
      { consigne: T`Calcule la valeur exacte de $\displaystyle\int_0^{\pi}f(x)\,dx$.`, cap: "integrales",
        attendu: RE(T`${a / 2}(1+e^{-\pi})`, [er(T`${a / 2}(e^{-\pi}-1)`, T`Vérifie le signe de $F(0)$.`), er(T`${a / 2}(1-e^{-\pi})`, T`Que vaut $\cos\pi$ ?`)]),
        indices: [T`Que valent $\sin$ et $\cos$ en $0$ et en $\pi$ ?`], correction: T`$F(\pi)-F(0)=${a / 2 === 1 ? "" : a / 2}e^{-\pi}-\left(-${a / 2}\right)=${I}\approx${arr(a / 2 * (1 + Math.exp(-Math.PI)), 2)}$` }
    ]
  };
});

/* P1. Première : la grande roue (cercle trigonométrique, angles associés) */
const figRoue = (R, C) => `<svg class="graphe" viewBox="0 0 300 236" width="300" role="img" aria-label="Grande roue de centre O : la cabine M est repérée par l'angle x mesuré depuis l'horizontale">${traits([[[30, 218], [270, 218]]], "g-axe")}<circle class="g-boite" cx="140" cy="112" r="88"/>${traits([[[140, 112], [246, 112]], [[140, 112], [140, 218]]], "g-aide")}${traits([[[140, 112], [207.4, 55.4]]], "g-courbe")}<path class="g-axe" fill="none" d="M172 112A32 32 0 0 0 164.5 91.4"/><circle class="g-barre" cx="207.4" cy="55.4" r="6"/><circle class="g-barre" cx="228" cy="112" r="4"/><text class="g-nom" x="182" y="103" text-anchor="middle">x</text><text class="g-nom" x="220" y="48" text-anchor="middle">M</text><text class="g-nom" x="240" y="128" text-anchor="middle">A</text><text class="g-nom" x="128" y="108" text-anchor="middle">O</text><text x="146" y="170">${C} m</text><text x="152" y="72">${R} m</text></svg>`;
probleme("grande-roue", "Sur la grande roue", ["spe"], "Trigonométrie, modélisation", ["trigonometrie"], r => {
  const R = r.choix([20, 24, 30, 40]), C = R + r.choix([2, 3, 5]), D = r.choix([12, 24, 36]), haut = C + R / 2;
  return {
    contexte: T`Une grande roue de rayon $${R}$ m a son centre $O$ à $${C}$ m du sol. Elle fait un tour en $${D}$ minutes, à vitesse constante. La position d'une cabine $M$ est repérée par le réel $x$, mesure en radians de l'angle $\widehat{AOM}$ : au départ, la cabine est en $A$, à la hauteur du centre, et elle monte. Sa hauteur au-dessus du sol, en mètres, est $h(x)=${C}+${R}\sin x$.` + figRoue(R, C),
    aide: "",
    questions: [
      { consigne: T`Quelle est la valeur de $x$ après $${D / 12}$ minute${D > 12 ? "s" : ""} ?`, cap: "trigonometrie",
        attendu: RE(T`\frac{\pi}{6}`, [er("30", "C'est la mesure en degrés : on demande des radians."), er(T`\frac{\pi}{12}`, T`Un tour complet mesure-t-il $\pi$ ou $2\pi$ radians ?`)]),
        indices: [T`Quelle fraction de tour la cabine fait-elle en $${D / 12}$ min ?`, "Combien de radians mesure un tour complet ?"], correction: T`$${D / 12}$ min, c'est $\frac{1}{12}$ de tour : $x=\frac{2\pi}{12}=\frac{\pi}{6}$.` },
      { consigne: T`À quelle hauteur la cabine se trouve-t-elle alors ?`, cap: "trigonometrie",
        attendu: N(String(haut), "fini", [er(String(R / 2), "N'oublie pas la hauteur du centre de la roue."), er(String(C + R), T`C'est la hauteur maximale : que vaut $\sin\frac{\pi}{6}$ ?`)], { suffixe: T`\text{ m}` }),
        indices: [T`Que vaut $\sin\frac{\pi}{6}$ ?`], correction: T`$h\left(\frac{\pi}{6}\right)=${C}+${R}\times\frac12=${haut}$ m.` },
      { consigne: T`Quelle est la hauteur de la cabine pour $x=\frac{3\pi}{2}$ ?`, cap: "trigonometrie",
        attendu: N(String(C - R), "fini", [er(String(C), T`Tu as lu le cosinus : le sinus se lit sur l'axe vertical.`), er(String(C + R), T`Le point associé à $\frac{3\pi}{2}$ est-il en haut ou en bas du cercle ?`)], { suffixe: T`\text{ m}` }),
        indices: [T`Où se trouve sur le cercle le point associé à $\frac{3\pi}{2}$ ?`], correction: T`$\sin\frac{3\pi}{2}=-1$, donc $h=${C}-${R}=${C - R}$ m : la cabine est au plus bas.` },
      { consigne: T`En montant, la cabine est passée à $${haut}$ m pour $x=\frac{\pi}{6}$. En redescendant, elle repasse à la même hauteur. Pour quelle valeur de $x$ ?`, cap: "trigonometrie",
        attendu: RE(T`\frac{5\pi}{6}`, [er(T`-\frac{\pi}{6}`, T`Ce point est symétrique par rapport à l'axe horizontal : la hauteur change.`), er(T`\frac{7\pi}{6}`, "Ce point est diamétralement opposé : la cabine serait sous le centre."), er(T`\frac{11\pi}{6}`, "Ce point est sous le centre de la roue.")]),
        indices: ["Quel point du cercle a la même ordonnée ? Par quelle symétrie l'obtient-on ?", T`À quoi est égal $\sin(\pi-x)$ ?`], correction: T`$\sin(\pi-x)=\sin x$ : le point symétrique par rapport à l'axe vertical est associé à $\pi-\frac{\pi}{6}=\frac{5\pi}{6}$.` },
      { consigne: T`À chaque tour, pendant combien de minutes la cabine est-elle à $${haut}$ m ou plus ?`, cap: "trigonometrie",
        attendu: N(String(D / 3), "fini", [er(String(D / 2), T`La moitié du temps, la cabine est au-dessus du centre, à $${C}$ m, pas à $${haut}$ m.`), er(String(D / 4), T`La hauteur n'augmente pas régulièrement : raisonne sur l'angle parcouru entre $\frac{\pi}{6}$ et $\frac{5\pi}{6}$.`)], { suffixe: T`\text{ min}` }),
        indices: ["Quel angle la cabine parcourt-elle entre les deux positions trouvées ?", "Quelle fraction d'un tour cela représente-t-il ?"], correction: T`Entre $\frac{\pi}{6}$ et $\frac{5\pi}{6}$, la cabine parcourt $\frac{4\pi}{6}=\frac{2\pi}{3}$, soit $\frac13$ de tour : $${D / 3}$ minutes. Pourtant, cette zone ne représente qu'un quart de la hauteur de la roue.` }
    ]
  };
}, 5);

/* P2. Première : un cosinus inattendu (produit scalaire calculé de deux façons) */
const figCercle = (tM, tN) => { const O = [130, 112], R = 90, pt = t => [+(O[0] + R * Math.cos(t)).toFixed(1), +(O[1] - R * Math.sin(t)).toFixed(1)], M = pt(tM), N2 = pt(tN), et = (t, l) => { const x = O[0] + (R + 15) * Math.cos(t), y = O[1] - (R + 15) * Math.sin(t) + 4; return `<text class="g-nom" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle">${l}</text>`; };
  return `<svg class="graphe" viewBox="0 0 270 224" width="270" role="img" aria-label="Cercle trigonométrique de centre O avec les points M et N">${traits([[[22, 112], [246, 112]], [[130, 216], [130, 8]]], "g-axe")}<circle class="g-boite" cx="130" cy="112" r="90"/>${traits([[O, M], [O, N2]], "g-courbe")}<circle class="g-barre" cx="${M[0]}" cy="${M[1]}" r="4.5"/><circle class="g-barre" cx="${N2[0]}" cy="${N2[1]}" r="4.5"/>${et(tM, "M")}${et(tN, "N")}<text class="g-nom" x="121" y="126" text-anchor="middle">O</text></svg>`; };
probleme("cosinus-inattendu", "Un cosinus inattendu", ["spe"], "Trigonométrie, produit scalaire", ["trigonometrie", "produit-scalaire"], r => {
  /* [M, N, angle MON, OM·ON, MN²] ; les angles sont donnés en π/12 */
  const [m, n, psV, mn2, psAutre] = r.choix([[3, 4, T`\frac{\sqrt{2}+\sqrt{6}}{4}`, T`2-\frac{\sqrt{2}+\sqrt{6}}{2}`, T`\frac{\sqrt{6}-\sqrt{2}}{4}`], [2, 3, T`\frac{\sqrt{6}+\sqrt{2}}{4}`, T`2-\frac{\sqrt{6}+\sqrt{2}}{2}`, T`\frac{\sqrt{6}-\sqrt{2}}{4}`], [4, 9, T`\frac{\sqrt{6}-\sqrt{2}}{4}`, T`2-\frac{\sqrt{6}-\sqrt{2}}{2}`, T`\frac{\sqrt{6}+\sqrt{2}}{4}`], [3, 8, T`\frac{\sqrt{6}-\sqrt{2}}{4}`, T`2-\frac{\sqrt{6}-\sqrt{2}}{2}`, T`\frac{\sqrt{6}+\sqrt{2}}{4}`]]);
  const a = k => k * Math.PI / 12, aT = k => angT(k, 12), c = k => trigoT(Math.cos(a(k))), s = k => trigoT(Math.sin(a(k))), e = n - m, parT = t => t[0] === "-" ? T`\left(${t}\right)` : t;
  return {
    contexte: T`Sur le cercle trigonométrique de centre $O$, on place le point $M$ associé au réel $${aT(m)}$ et le point $N$ associé au réel $${aT(n)}$. On va en déduire la valeur exacte d'un cosinus qui n'est pas dans le tableau des valeurs remarquables.` + figCercle(a(m), a(n)),
    aide: "",
    questions: [
      { consigne: T`Donne les coordonnées exactes de $N$.`, cap: "trigonometrie",
        attendu: NU(`${c(n)};${s(n)}`, [er(`${s(n)};${c(n)}`, "L'abscisse est le cosinus, l'ordonnée est le sinus."), er(`${trigoT(-Math.cos(a(n)))};${s(n)}`, "Regarde la figure : quel est le signe de l'abscisse ?")].filter(x => x.valeur !== `${c(n)};${s(n)}`), { prefixe: "N" }),
        indices: [T`Quel nombre lit-on sur l'axe horizontal ? Et sur l'axe vertical ?`], correction: T`$N\left(\cos${aT(n)}\,;\sin${aT(n)}\right)$, soit $N\left(${c(n)}\,;${s(n)}\right)$. De même, $M\left(${c(m)}\,;${s(m)}\right)$.` },
      { consigne: T`Avec les coordonnées, calcule $\overrightarrow{OM}\cdot\overrightarrow{ON}$ (valeur exacte).`, cap: "produit-scalaire",
        attendu: RE(psV, [er(psAutre, "Vérifie les signes des coordonnées, puis de chaque produit.")]),
        indices: [T`Quelle formule donne le produit scalaire avec les coordonnées ?`, T`Comment écrit-on $\sqrt2\times\sqrt3$ avec une seule racine ?`], correction: T`$\overrightarrow{OM}\cdot\overrightarrow{ON}=${c(m)}\times${parT(c(n))}+${s(m)}\times${s(n)}=${psV}$.` },
      { consigne: T`Quelle est la mesure, en radians, de l'angle $\widehat{MON}$ ?`, cap: "trigonometrie",
        attendu: RE(aT(e), [er(aT(m + n), "On cherche l'écart entre les deux angles, pas leur somme.")]),
        indices: [T`De combien tourne-t-on pour aller de $M$ à $N$ ?`, "Avec quel dénominateur commun peut-on soustraire ?"], correction: T`$${aT(n)}-${aT(m)}=\frac{${n}\pi}{12}-\frac{${m}\pi}{12}=${aT(e)}$.` },
      { consigne: T`Déduis-en la valeur exacte de $\cos${aT(e)}$.`, cap: "produit-scalaire",
        attendu: RE(psV, [er("1", T`$OM\times ON=1$, mais il reste le cosinus de l'angle.`)]),
        indices: [T`Quelle autre formule du produit scalaire fait intervenir l'angle $\widehat{MON}$ ?`, T`Que valent $OM$ et $ON$ ?`], correction: T`$\overrightarrow{OM}\cdot\overrightarrow{ON}=OM\times ON\times\cos\widehat{MON}=1\times1\times\cos${aT(e)}$. Donc $\cos${aT(e)}=${psV}$.` },
      { consigne: T`Calcule $MN^2$ (valeur exacte).`, cap: "produit-scalaire",
        attendu: RE(mn2, [er("2", T`Le triangle $OMN$ n'est pas rectangle en $O$ : Pythagore ne s'applique pas.`), er(mn2.replace("2-", "2+"), "Vérifie le signe dans la formule d'Al-Kashi.")]),
        indices: [T`Quelle formule relie les trois côtés d'un triangle quelconque et l'un de ses angles ?`], correction: T`Formule d'Al-Kashi dans le triangle $OMN$ : $MN^2=OM^2+ON^2-2\times OM\times ON\times\cos\widehat{MON}=2-2\times${psV}=${mn2}$.` }
    ]
  };
}, 5);

/* P3. Première : un trinôme caché derrière un cosinus */
probleme("trinome-cache", "Un trinôme caché", ["spe"], "Second degré, trigonométrie", ["trigonometrie", "discriminant", "factorisation-trinome"], r => {
  /* 2X² + bX + c = 2(X − x1)(X − x2) ; x1 = ±1, x2 = ±1/2 */
  const x1 = r.choix([1, -1]), x2 = Q(r.choix([1, -1]), 2), b = -2 * x1 - 2 * qVal(x2), c = 2 * x1 * qVal(x2), D = b * b - 8 * c, P = x => 2 * x * x + b * x + c;
  const pol = texPoly({ 2: 2, 1: b, 0: c }, "X"), cosT = T`2\cos^2x${b < 0 ? "-" : "+"}${Math.abs(b) === 1 ? "" : Math.abs(b)}\cos x${plusT(c)}`;
  const bons = { 1: "0", "-1": T`\pi`, "0.5": T`\frac{\pi}{3}`, "-0.5": T`\frac{2\pi}{3}` }, bonA = bons[String(qVal(x2))], fact = (x, g = "X") => T`\left(${g}${qVal(x) < 0 ? "+" : "-"}${texQ(Q(Math.abs(x.n), x.d))}\right)`, a1 = x1 === 1 ? T`(X-1)` : T`(X+1)`;
  const autre = [[T`\frac{\pi}{6}`, Math.sqrt(3) / 2], [T`\frac{\pi}{2}`, 0], [qVal(x2) > 0 ? T`\frac{2\pi}{3}` : T`\frac{\pi}{3}`, -qVal(x2)]].filter(([, v]) => Math.abs(P(v)) > 1e-9);
  const [k, kv] = r.choix([[T`\frac{\pi}{2}`, 0], [qVal(x2) > 0 ? T`\frac{2\pi}{3}` : T`\frac{\pi}{3}`, -qVal(x2)], [x1 === 1 ? T`\pi` : "0", -x1]]), val = P(kv);
  return {
    contexte: T`On considère le trinôme $P(X)=${pol}$. Pour tout réel $x$, on pose $E(x)=${cosT}$.`,
    aide: "",
    questions: [
      { consigne: T`Calcule le discriminant de $P$.`, cap: "discriminant",
        attendu: N(String(D), "fini", [er(String(b * b + 8 * c), T`$\Delta=b^2-4ac$ : attention au signe de $c$.`), er(String(-b * b - 8 * c), T`Le carré de $b$ est positif.`)].filter(e => e.valeur !== String(D)), { prefixe: T`\Delta=` }),
        indices: [T`Que valent $a$, $b$ et $c$, avec leurs signes ?`], correction: T`$\Delta=${par(b)}^2-4\times2\times${par(c)}=${D}$.` },
      { consigne: T`Donne les racines de $P$.`, cap: "discriminant",
        attendu: SOL(`${x1};${texQ(x2)}`, [er(`${-x1};${texQ(qNeg(x2))}`, T`Tous les signes sont inversés : dans la formule, on part de $-b$.`), er(`${2 * x1};${texQ(qMul(Q(2), x2))}`, T`On divise par $2a$ : que vaut $2a$ ici ?`)]),
        indices: [T`Que vaut $\sqrt{\Delta}$ ? Par quoi divise-t-on ?`], correction: T`$\frac{${-b}-${Math.sqrt(D)}}{4}=${texQ(Q(-b - Math.sqrt(D), 4))}$ et $\frac{${-b}+${Math.sqrt(D)}}{4}=${texQ(Q(-b + Math.sqrt(D), 4))}$.` },
      { consigne: T`Quelle est la forme factorisée de $P(X)$ ?`, cap: "factorisation-trinome",
        attendu: qcm(r, T`$2${a1}${fact(x2)}$`, [[T`$${a1}${fact(x2)}$`, T`Quel serait alors le coefficient de $X^2$ ?`], [T`$2${x1 === 1 ? "(X+1)" : "(X-1)"}${fact(qNeg(x2))}$`, T`Remplace $X$ par une racine : trouves-tu $0$ ?`]]),
        indices: [T`Quelle est la forme factorisée de $aX^2+bX+c$ quand on connaît ses racines ?`], correction: T`$P(X)=a(X-X_1)(X-X_2)=2${a1}${fact(x2)}$.` },
      { consigne: T`Calcule $E\left(${k}\right)$.`, cap: "trigonometrie",
        attendu: N(texQ(Q(Math.round(val * 2), 2)), "fini", [], { msgFaux: T`Que vaut $\cos\left(${k}\right)$ ? Attention au signe et au carré.` }),
        indices: [T`Que vaut $\cos\left(${k}\right)$ ?`], correction: T`$\cos\left(${k}\right)=${trigoT(kv)}$, donc $E\left(${k}\right)=P\left(${trigoT(kv)}\right)=${texQ(Q(Math.round(val * 2), 2))}$.` },
      { consigne: T`Parmi ces réels, lequel vérifie $E(x)=0$ ?`, cap: "trigonometrie",
        attendu: qcm(r, T`$${bonA}$`, autre.map(([t, v]) => [T`$${t}$`, T`$\cos\left(${t}\right)=${trigoT(v)}$ : est-ce une racine de $P$ ?`])),
        indices: [T`Si $X=\cos x$, que doit valoir $\cos x$ pour que $E(x)=0$ ?`], correction: T`$E(x)=P(\cos x)$ : il faut que $\cos x$ soit une racine de $P$, donc $${x1}$ ou $${texQ(x2)}$. Or $\cos\left(${bonA}\right)=${texQ(x2)}$.` },
      { consigne: T`Combien de points du cercle trigonométrique sont associés aux réels $x$ tels que $E(x)=0$ ?`, cap: "trigonometrie",
        attendu: N("3", "fini", [er("2", T`Deux valeurs du cosinus, mais combien de points du cercle ont pour abscisse $${texQ(x2)}$ ?`), er("4", T`Combien de points du cercle ont pour abscisse $${x1}$ ?`)]),
        indices: ["Le cosinus est l'abscisse : trace les deux droites verticales. Combien de fois chacune touche-t-elle le cercle ?"], correction: T`L'abscisse $${x1}$ correspond à un seul point ; l'abscisse $${texQ(x2)}$ à deux points, symétriques par rapport à l'axe horizontal. En tout, 3 points.` }
    ]
  };
}, 4);

/* Familles, pour des sujets blancs équilibrés */
Object.entries({ "t-pyramide": "espace", "t-drones": "espace", "t-deux-plans": "espace", "t-ombre": "espace", "t-espace-vf": "espace", "t-gouttiere": "fonctions", "t-maree": "fonctions", "t-amorti": "fonctions", "grande-roue": "fonctions", "cosinus-inattendu": "geometrie", "trinome-cache": "fonctions" })
  .forEach(([id, f]) => { const p = PROBLEMES.find(x => x.id === id); if (p) p.famille = f; });
