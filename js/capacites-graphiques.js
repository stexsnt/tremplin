"use strict";
/* Exercices à saisie graphique : l'élève place un point ou trace une droite sur un repère (types « point » et
   « droite » du moteur). Ils s'ajoutent aux capacités existantes, après leurs exercices habituels : le test de
   positionnement (premier exercice) et les séries flash ne changent pas. */

const PT = (valeur, erreurs = [], extra = {}) => ({ type: "point", valeur, erreurs, ...extra });
const DR = (valeur, erreurs = [], extra = {}) => ({ type: "droite", valeur, erreurs, ...extra });
const dedans = ([x, y], L = 5) => Math.abs(x) <= L && Math.abs(y) <= L;
/* Points déjà placés sur la figure, en noir. */
const ptsDonnes = pts => (X, Y) => pts.map(([nom, x, y]) => `<g class="g-donne"><circle cx="${X(x)}" cy="${Y(y)}" r="4.5"/><text x="${X(x) + 8}" y="${Y(y) - 8}">${nom}</text></g>`).join("");
/* Deux points à coordonnées entières de la droite y = m x + p (m rationnel) dans [-5 ; 5]², les plus éloignés. */
function pointsEntiers(m, p) {
  const l = [];
  for (let x = -5; x <= 5; x++) { const y = qAdd(qMul(m, Q(x)), Q(p)); if (qEnt(y) && Math.abs(y.n) <= 5) l.push([x, y.n]); }
  return l.length >= 2 ? [l[0], l[l.length - 1]] : null;
}
const texDroite = (m, p) => T`y=${qEq(m, Q(1)) ? "" : qEq(m, Q(-1)) ? "-" : texQ(m)}x${p ? plusT(p) : ""}`;
function tirerDroite(r) {
  let m, p, pts;
  do { m = r.choix([Q(1), Q(2), Q(3), Q(-1), Q(-2), Q(-3), Q(1, 2), Q(-1, 2), Q(1, 3), Q(2, 3), Q(-2, 3), Q(3, 2)]); p = r.ent(-4, 4); pts = pointsEntiers(m, p); } while (!pts);
  return { m, p, pts };
}
const erreursDroite = (m, p) => {
  const l = [];
  const ech = qEnt(m) && m.n !== p && p !== 0 ? pointsEntiers(Q(p), m.n) : null;
  if (ech) l.push(er(ech.flat().join(";"), "Tu as échangé la pente et l'ordonnée à l'origine : p se lit sur l'axe des ordonnées, m donne la direction."));
  const opp = pointsEntiers(qNeg(m), p);
  if (opp) l.push(er(opp.flat().join(";"), "La droite passe au bon endroit sur l'axe des ordonnées, mais elle penche dans le mauvais sens : vérifie le signe de la pente."));
  if (p) { const sym = pointsEntiers(m, -p); if (sym) l.push(er(sym.flat().join(";"), T`La bonne pente, mais l'ordonnée à l'origine est $${p}$ : la droite coupe l'axe des ordonnées au point $(0\,;${p})$.`)); }
  return l;
};

capParId("vecteurs").exos.push(function placerTranslate(r) {
  let A, u, B;
  do { A = [r.ent(-4, 4), r.ent(-4, 4)]; u = [r.ent(-4, 4), r.ent(-4, 4)]; B = [A[0] + u[0], A[1] + u[1]]; } while (!u[0] || !u[1] || u[0] === u[1] || !dedans(B) || !dedans([A[0] - u[0], A[1] - u[1]]));
  return {
    enonce: T`Place le point $B$ tel que $\overrightarrow{AB}=\vec{u}$, avec $\vec{u}\begin{pmatrix}${u[0]}\\${u[1]}\end{pmatrix}$.`,
    attendu: PT(B.join(";"), [er(`${A[0] - u[0]};${A[1] - u[1]}`, "Tu es parti dans le mauvais sens : depuis A, on avance de x unités vers la droite si x est positif, et on monte si y est positif."),
      ...(dedans([A[0] + u[1], A[1] + u[0]]) ? [er(`${A[0] + u[1]};${A[1] + u[0]}`, "Tu as échangé les deux coordonnées du vecteur : la première se lit horizontalement, la seconde verticalement.")] : [])],
      { nom: "B", figure: ptsDonnes([["A", ...A]]) }),
    indices: [T`Depuis $A$, déplace-toi de $${u[0]}$ horizontalement et de $${u[1]}$ verticalement.`, T`$B(x_A+${par(u[0])}\,;y_A+${par(u[1])})$`],
    correction: T`$B(${A[0]}${plusT(u[0])}\,;${A[1]}${plusT(u[1])})=(${B[0]}\,;${B[1]})$`
  };
});

capParId("milieu-distance").exos.push(function placerParallelogramme(r) {
  let A, B, C, D;
  do { A = [r.ent(-4, 2), r.ent(-4, 2)]; B = [A[0] + r.ent(2, 5), A[1] + r.ent(-2, 2)]; C = [B[0] + r.ent(-2, 2), B[1] + r.ent(2, 5)]; D = [A[0] + C[0] - B[0], A[1] + C[1] - B[1]]; }
  while (![B, C, D].every(P => dedans(P)) || (C[0] - B[0]) * (B[1] - A[1]) === (C[1] - B[1]) * (B[0] - A[0]));
  const E1 = [B[0] + C[0] - A[0], B[1] + C[1] - A[1]], E2 = [A[0] + B[0] - C[0], A[1] + B[1] - C[1]];
  return {
    enonce: T`Place le point $D$ tel que $ABCD$ soit un parallélogramme.`,
    attendu: PT(D.join(";"), [
      ...(dedans(E1) ? [er(E1.join(";"), "Avec ce point, c'est ABDC le parallélogramme : dans ABCD, les sommets se suivent dans l'ordre, et D est l'opposé de B.")] : []),
      ...(dedans(E2) ? [er(E2.join(";"), "Avec ce point, c'est ADBC le parallélogramme : dans ABCD, D est relié à A et à C.")] : [])],
      { nom: "D", figure: ptsDonnes([["A", ...A], ["B", ...B], ["C", ...C]]) }),
    indices: [T`$ABCD$ est un parallélogramme si $\overrightarrow{AD}=\overrightarrow{BC}$.`, T`$\overrightarrow{BC}\begin{pmatrix}${C[0] - B[0]}\\${C[1] - B[1]}\end{pmatrix}$ : applique ce déplacement à partir de $A$.`],
    correction: T`$\overrightarrow{AD}=\overrightarrow{BC}$ donne $D(${A[0]}${plusT(C[0] - B[0])}\,;${A[1]}${plusT(C[1] - B[1])})=(${D[0]}\,;${D[1]})$.`
  };
}, function placerMilieu(r) {
  let A, B;
  do { A = [r.ent(-5, 5), r.ent(-5, 5)]; B = [A[0] + 2 * r.ent(-4, 4), A[1] + 2 * r.ent(-4, 4)]; } while (!dedans(B) || Math.abs(B[0] - A[0]) < 2 || A[1] === B[1]);
  const I = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  return {
    enonce: T`Place le milieu $I$ du segment $[AB]$.`,
    attendu: PT(I.join(";"), [], { nom: "I", figure: (X, Y) => `<line class="g-axe" x1="${X(A[0])}" y1="${Y(A[1])}" x2="${X(B[0])}" y2="${Y(B[1])}"/>` + ptsDonnes([["A", ...A], ["B", ...B]])(X, Y) }),
    indices: [T`$x_I=\frac{x_A+x_B}{2}$ et $y_I=\frac{y_A+y_B}{2}$.`],
    correction: T`$I\left(\frac{${A[0]}${plusT(B[0])}}{2}\,;\frac{${A[1]}${plusT(B[1])}}{2}\right)=(${I[0]}\,;${I[1]})$`
  };
});

capParId("droites").exos.push(function tracer(r) {
  const { m, p, pts } = tirerDroite(r);
  return {
    enonce: T`Trace la droite d'équation $${texDroite(m, p)}$.`,
    attendu: DR(pts.flat().join(";"), erreursDroite(m, p), { noms: ["P", "Q"] }),
    indices: [T`La droite coupe l'axe des ordonnées au point $(0\,;${p})$.`, qEnt(m) ? T`Pente $${m.n}$ : quand $x$ augmente de 1, $y$ ${m.n > 0 ? "augmente" : "diminue"} de $${Math.abs(m.n)}$.` : T`Pente $${texQ(m)}$ : quand $x$ augmente de $${m.d}$, $y$ ${m.n > 0 ? "augmente" : "diminue"} de $${Math.abs(m.n)}$.`],
    correction: T`Elle passe par $(${pts[0][0]}\,;${pts[0][1]})$ et $(${pts[1][0]}\,;${pts[1][1]})$ : on vérifie avec l'équation.`
  };
});

capParId("affines").exos.push(function representer(r) {
  const { m, p, pts } = tirerDroite(r);
  return {
    enonce: T`Trace la représentation graphique de la fonction affine $f$ définie par $f(x)=${texDroite(m, p).slice(2)}$.`,
    attendu: DR(pts.flat().join(";"), erreursDroite(m, p), { noms: ["P", "Q"] }),
    indices: [T`$f(0)=${p}$ : la droite passe par $(0\,;${p})$.`, T`Calcule une autre image, par exemple $f(${pts[1][0] || pts[0][0]})$.`],
    correction: T`$f(${pts[0][0]})=${pts[0][1]}$ et $f(${pts[1][0]})=${pts[1][1]}$ : la droite passe par $(${pts[0][0]}\,;${pts[0][1]})$ et $(${pts[1][0]}\,;${pts[1][1]})$.`
  };
});

/* Tangente à une parabole y = (x − h)² + k au point d'abscisse a. */
function tracerTangente(r) {
  let h, k, a, s, P, Qp;
  do { h = r.ent(-2, 2); k = r.ent(-4, 0); a = h + r.choix([-2, -1, 1, 2]); s = 2 * (a - h); P = [a, (a - h) ** 2 + k]; Qp = [a + (s > 0 ? -1 : 1), P[1] + (s > 0 ? -s : s)]; } while (!dedans(P) || !dedans(Qp));
  const f = x => (x - h) ** 2 + k, pts = [];
  for (let x = -5; x <= 5.001; x += .125) { const y = f(x); if (y <= 5.4) pts.push([+x.toFixed(3), y]); }
  const expr = texPoly({ 2: 1, 1: -2 * h, 0: h * h + k });
  return {
    enonce: T`La courbe représente $f(x)=${expr}$. Trace la tangente à la courbe au point $A$ d'abscisse $${a}$.`,
    attendu: DR([...P, ...Qp].join(";"), [er(`${P[0] - 1};${P[1]};${P[0] + 1};${P[1]}`, `Cette droite est horizontale : sa pente est 0. Or la pente de la tangente est le nombre dérivé f′(${a}).`)], {
      noms: ["P", "Q"], repere: { xmin: -5, xmax: 5, ymin: -5, ymax: 5 },
      figure: (X, Y) => {
        const seg = []; let cur = [];
        pts.forEach(([x, y]) => { if (y >= -5.4) cur.push(`${X(x)},${Y(Math.min(y, 5.4))}`); else if (cur.length) { seg.push(cur); cur = []; } }); if (cur.length) seg.push(cur);
        return `<clipPath id="cadre-t"><rect x="${X(-5)}" y="${Y(5)}" width="${X(5) - X(-5)}" height="${Y(-5) - Y(5)}"/></clipPath><g clip-path="url(#cadre-t)">${seg.map(c => `<polyline class="g-courbe" points="${c.join(" ")}"/>`).join("")}</g>` + ptsDonnes([["A", ...P]])(X, Y);
      }
    }),
    indices: [T`$f'(x)=${texPoly({ 1: 2, 0: -2 * h })}$, donc la pente de la tangente est $f'(${a})=${s}$.`, T`La tangente passe par $A(${P[0]}\,;${P[1]})$ : depuis $A$, quand $x$ augmente de 1, $y$ ${s > 0 ? "augmente" : "diminue"} de $${Math.abs(s)}$.`],
    correction: T`$f'(${a})=${s}$ : la tangente passe par $A(${P[0]}\,;${P[1]})$ avec la pente $${s}$, donc aussi par $(${Qp[0]}\,;${Qp[1]})$.`
  };
}
capParId("nombre-derive").exos.push(tracerTangente);
capParId("tangente").exos.push(tracerTangente);

/* ---------- Terminale ---------- */
/* Courbe de f dans le cadre [-5 ; 5]², coupée là où elle sort du cadre (asymptotes comprises). */
let nClip = 0;
function courbeCadre(f, X, Y, x0 = -5, x1 = 5) {
  const id = "cadre-g" + (++nClip), seg = []; let cur = [];
  for (let x = x0; x <= x1 + 1e-9; x += 1 / 32) {
    const y = f(x);
    if (isFinite(y) && Math.abs(y) <= 6) cur.push(`${X(+x.toFixed(4))},${Y(+y.toFixed(4))}`); else if (cur.length) { seg.push(cur); cur = []; }
  }
  if (cur.length) seg.push(cur);
  return `<clipPath id="${id}"><rect x="${X(-5)}" y="${Y(5)}" width="${X(5) - X(-5)}" height="${Y(-5) - Y(5)}"/></clipPath><g clip-path="url(#${id})">${seg.filter(c => c.length > 1).map(c => `<polyline class="g-courbe" points="${c.join(" ")}"/>`).join("")}</g>`;
}

capParId("complexes-algebrique").exos.push(function placerAffixe(r) {
  const a = r.nz(-4, 4), b = r.nz(-4, 4);
  return {
    enonce: T`Dans le plan complexe, place le point $M$ d'affixe $z=${cT(a, b)}$.`,
    attendu: PT(`${a};${b}`, [er(`${a};${-b}`, T`Tu as placé le conjugué $\bar z$ : la partie imaginaire $${b}$ se lit sur l'axe vertical, vers le ${b > 0 ? "haut" : "bas"}.`), er(`${-a};${-b}`, T`Tu as placé $-z$ : vérifie les signes.`)], { nom: "M" }),
    indices: [T`Le point d'affixe $a+ib$ a pour coordonnées $(a\,;b)$ : partie réelle en abscisse, partie imaginaire en ordonnée.`],
    correction: T`$M(${a}\,;${b})$ : partie réelle $${a}$, partie imaginaire $${b}$.`
  };
});

capParId("complexes-module").exos.push(function placerTransforme(r) {
  const a = r.nz(-4, 4), b = r.nz(-4, 4), [nom, P, txt, aide] = r.choix([
    [T`\bar z`, [a, -b], "le conjugué de $z$", "Le conjugué est le symétrique par rapport à l'axe réel."],
    [T`-z`, [-a, -b], "l'opposé de $z$", "L'opposé est le symétrique par rapport à l'origine."],
    [T`iz`, [-b, a], "l'image de $A$ par la rotation de centre $O$ et d'angle $\\frac{\\pi}{2}$", T`$i(a+ib)=-b+ia$ : multiplier par $i$, c'est tourner d'un quart de tour dans le sens direct.`]]);
  const autres = (nom === "iz" ? [[b, -a], [-a, -b]] : [[a, -b], [-a, -b]]).filter(([x, y]) => x !== P[0] || y !== P[1]);
  return {
    enonce: T`Le point $A$ a pour affixe $z=${cT(a, b)}$. Place le point $B$ d'affixe $${nom}$.`,
    attendu: PT(P.join(";"), [
      ...autres.slice(0, 2).map(Q2 => er(Q2.join(";"), Q2[0] === a && Q2[1] === -b ? "Ce point est le conjugué de z : symétrique par rapport à l'axe réel." : Q2[0] === -a && Q2[1] === -b ? "Ce point est l'opposé de z : symétrique par rapport à l'origine." : "Ce point correspond à une rotation d'un quart de tour, mais dans l'autre sens."))],
      { nom: "B", figure: ptsDonnes([["A", a, b]]) }),
    indices: [aide], correction: T`$${nom}=${cT(...P)}$, donc $B(${P[0]}\,;${P[1]})$ : c'est ${txt}.`
  };
});

capParId("limites-fonctions").exos.push(function tracerAsymptote(r) {
  let a, b, c;
  do { a = r.nz(-2, 2); c = r.choix([-2, -1, 1, 2]); b = r.ent(-4, 4); } while (a * c + b === 0 || Math.abs(a) === Math.abs(c));
  const f = x => (a * x + b) / (x - c), hor = r.oui();
  const H = `-4;${a};4;${a}`, Vt = `${c};-4;${c};4`;
  return {
    enonce: T`La courbe représente $f(x)=\dfrac{${affine(a, b)}}{x${plusT(-c)}}$. Trace son asymptote ${hor ? "horizontale" : "verticale"}.`,
    attendu: DR(hor ? H : Vt, [er(hor ? Vt : H, hor ? "Cette droite est l'asymptote verticale : on cherche celle qui donne la limite en l'infini." : "Cette droite est l'asymptote horizontale : on cherche la valeur interdite.")], {
      noms: ["P", "Q"], figure: (X, Y) => courbeCadre(f, X, Y)
    }),
    indices: [hor ? T`En $\pm\infty$, $f(x)$ se comporte comme $\frac{${a === 1 ? "" : a === -1 ? "-" : a}x}{x}$.` : T`La valeur interdite annule le dénominateur $x${plusT(-c)}$.`],
    correction: hor ? T`$\lim\limits_{x\to\pm\infty}f(x)=${a}$ : asymptote horizontale d'équation $y=${a}$.` : T`$x=${c}$ annule le dénominateur et pas le numérateur : asymptote verticale d'équation $x=${c}$.`
  };
});

capParId("convexite").exos.push(function placerInflexion(r) {
  const h = r.ent(-2, 2), v = r.ent(-1, 1), f = x => ((x - h) ** 3 - 3 * (x - h)) / 4 + v;
  const xh = h ? T`(x${plusT(-h)})` : "x";
  return {
    enonce: T`La courbe représente $f(x)=\frac{1}{4}${xh}^3-\frac{3}{4}${xh}${v ? plusT(v) : ""}$. Place son point d'inflexion $I$.`,
    attendu: PT(`${h};${v}`, [er(`${h};0`, T`La bonne abscisse, mais le point d'inflexion est sur la courbe : calcule $f(${h})$.`)].filter(() => v !== 0), {
      nom: "I", figure: (X, Y) => courbeCadre(f, X, Y)
    }),
    indices: [T`$f''(x)=\frac{3}{2}${xh}$ change de signe en $x=${h}$.`, T`Le point d'inflexion est sur la courbe : $I(${h}\,;f(${h}))$.`],
    correction: T`$f''$ s'annule et change de signe en $${h}$ ; $f(${h})=${v}$, donc $I(${h}\,;${v})$.`
  };
});

capParId("convexite").exos.push(function tangenteInflexion(r) {
  const h = r.ent(-1, 1), v = r.ent(-1, 1), f = x => ((x - h) ** 3 - 3 * (x - h)) / 2 + v;
  const xh = h ? T`(x${plusT(-h)})` : "x";
  return {
    enonce: T`La courbe représente $f(x)=\frac{1}{2}${xh}^3-\frac{3}{2}${xh}${v ? plusT(v) : ""}$, qui a un point d'inflexion $I(${h}\,;${v})$. Trace la tangente à la courbe en $I$.`,
    attendu: DR(`${h - 2};${v + 3};${h + 2};${v - 3}`, [er(`${h - 1};${v};${h + 1};${v}`, T`Cette droite est horizontale. La pente de la tangente est $f'(${h})$, qui n'est pas nulle.`)], {
      noms: ["P", "Q"], figure: (X, Y) => courbeCadre(f, X, Y) + ptsDonnes([["I", h, v]])(X, Y)
    }),
    indices: [T`$f'(x)=\frac{3}{2}${xh}^2-\frac{3}{2}$, donc $f'(${h})=-\frac{3}{2}$.`, T`Depuis $I$, quand $x$ augmente de 2, $y$ diminue de 3.`],
    correction: T`Pente $f'(${h})=-\frac{3}{2}$ : la tangente passe par $I(${h}\,;${v})$ et par $(${h + 2}\,;${v - 3})$. La courbe la traverse en $I$.`
  };
}, function convexeDepuisDerivee(r) {
  const h = r.ent(-2, 2), haut = r.oui(), s = haut ? 1 : -1, fp = x => s * ((x - h) ** 2 / 2 - 2);
  const I0 = haut ? I(h, Infinity, false, true) : I(-Infinity, h, true, false), I1 = haut ? I(-Infinity, h, true, false) : I(h, Infinity, false, true);
  return {
    enonce: T`La courbe ci-dessous est celle de la <strong>dérivée</strong> $f'$ d'une fonction $f$ définie sur $\mathbb{R}$. Sur quel intervalle $f$ est-elle convexe ?` +
      repere({ xmin: -5, xmax: 5, ymin: -5, ymax: 5 }, (X, Y) => courbeCadre(fp, X, Y) + `<text class="g-vec-txt" x="${X(-4.8)}" y="${Y(4.3)}">courbe de f′</text>`, "Courbe de la dérivée f′"),
    attendu: { type: "intervalle", valeur: I0, erreurs: [{ valeur: { ...I0, ao: true, bo: true }, etat: "juste", msg: "" }, { valeur: I1, msg: T`$f$ est convexe quand $f'$ est <strong>croissante</strong> : regarde le sens de variation de la courbe, pas son signe.` }, ...(!haut ? [{ valeur: I(h - 2, h + 2, false, false), msg: T`Sur cet intervalle, $f'$ est positive : $f$ est croissante. Pour la convexité, il faut que $f'$ soit croissante.` }] : [])] },
    indices: [T`$f$ est convexe sur un intervalle où $f'$ est croissante.`, T`La courbe de $f'$ change de sens de variation en $x=${h}$.`],
    correction: T`$f'$ est croissante sur $${texIntervalle(I0)}$ : $f$ y est convexe.`
  };
});

capParId("integrales").exos.push(function aireQuadrillage(r) {
  let xs, ys;
  do { const a = r.choix([-4, -3, -2]), n = r.choix([2, 3]); xs = Array.from({ length: n + 1 }, (_, i) => a + 2 * i); ys = xs.map(() => r.ent(r.oui(.25) ? -2 : 0, 4)); } while (ys.every(y => y === ys[0]) || xs[xs.length - 1] > 4);
  const a = xs[0], b = xs[xs.length - 1], val = ys.slice(1).reduce((t, y, i) => t + (y + ys[i]), 0);
  const neg = ys.some(y => y < 0), pts = (X, Y) => xs.map((x, i) => `${X(x)},${Y(ys[i])}`).join(" ");
  return {
    enonce: T`La fonction $f$ est représentée ci-dessous par une ligne brisée. En comptant les carreaux (un carreau a une aire de 1), calcule $\displaystyle\int_{${a}}^{${b}}f(x)\,dx$.` +
      repere({ xmin: -5, xmax: 5, ymin: -3, ymax: 5 }, (X, Y) => `<polygon class="g-aire" points="${X(a)},${Y(0)} ${pts(X, Y)} ${X(b)},${Y(0)}"/><polyline class="g-courbe" points="${pts(X, Y)}"/>` + xs.map((x, i) => `<circle class="g-point" cx="${X(x)}" cy="${Y(ys[i])}" r="3.5"/>`).join(""), "Courbe de f, ligne brisée"),
    attendu: N(String(val), "fini", neg ? [er(String(ys.slice(1).reduce((t, y, i) => t + Math.abs(y + ys[i]), 0)), "Sous l'axe des abscisses, l'aire compte négativement dans l'intégrale.")].filter(e => e.valeur !== String(val)) : []),
    indices: ["Découpe en trapèzes (ou en rectangles et triangles) de largeur 2.", ...(neg ? ["Les parties sous l'axe des abscisses comptent négativement."] : [])],
    correction: T`Somme des trapèzes de largeur 2 : $${ys.slice(1).map((y, i) => `\\frac{${par(ys[i])}+${par(y)}}{2}\\times2`).join("+")}=${val}$.`
  };
});
