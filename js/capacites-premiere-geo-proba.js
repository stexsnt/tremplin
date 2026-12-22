"use strict";
/* Première spécialité : « Produit scalaire et géométrie repérée », « Probabilités conditionnelles et variables aléatoires ».
   Même format que capacites.js. */

/* q·√rad en LaTeX (rad = 1, 2 ou 3) : 3\sqrt{2}, -\frac{\sqrt{3}}{2}, \frac{5}{2}. */
function radT(q, rad) {
  if (rad === 1 || q.n === 0) return texQ(q);
  const s = q.n < 0 ? "-" : "", n = Math.abs(q.n), num = n === 1 ? T`\sqrt{${rad}}` : T`${n}\sqrt{${rad}}`;
  return q.d === 1 ? s + num : T`${s}\frac{${num}}{${q.d}}`;
}
/* Angles usuels : [angle, cosinus = q·√rad] */
const ANGLES_PS = [[T`\frac{\pi}{3}`, Q(1, 2), 1], [T`\frac{\pi}{4}`, Q(1, 2), 2], [T`\frac{\pi}{6}`, Q(1, 2), 3], [T`\frac{2\pi}{3}`, Q(-1, 2), 1], [T`\frac{3\pi}{4}`, Q(-1, 2), 2], [T`\frac{5\pi}{6}`, Q(-1, 2), 3], [T`\frac{\pi}{2}`, Q(0), 1], [T`\pi`, Q(-1), 1]];
const vecC = (nom, x, y) => T`\vec{${nom}}\begin{pmatrix}${x}\\${y}\end{pmatrix}`;
/* (x − a)² en LaTeX, ou x² si a = 0 */
const carreT = (v, a) => a === 0 ? T`${v}^2` : T`(${v}${plusT(-a)})^2`;
/* Loi d'une variable aléatoire en tableau */
const loiT = (xs, ps, nom = "X") => `<table class="tab-enonce"><tbody><tr><th scope="row">$x_i$</th>${xs.map(x => `<td>$${x}$</td>`).join("")}</tr><tr><th scope="row">$P(${nom}=x_i)$</th>${ps.map(p => `<td>${p === null ? "?" : `$${texDec(p)}$`}</td>`).join("")}</tr></tbody></table>`;
const parD = q => q.n < 0 ? T`\left(${texDec(q)}\right)` : texDec(q);
const dixiemes = (r, a, b) => Q(r.ent(a, b), 10);

DOMAINES.push({
  id: "geometrie-1", niveau: "Première", titre: "Produit scalaire et géométrie repérée",
  resume: "Produit scalaire par les coordonnées, les normes ou le projeté, Al-Kashi, vecteur normal à une droite, équation de cercle.",
  capacites: ["produit-scalaire", "vecteur-normal", "cercles"]
}, {
  id: "probas", niveau: "Première", titre: "Probabilités et variables aléatoires",
  resume: "Arbres pondérés, probabilités totales, indépendance ; loi d'une variable aléatoire, espérance, variance.",
  capacites: ["probas-totales", "variables-aleatoires"]
});

CAPACITES.push(
/* ===================================================================== 47. Produit scalaire */
{
  id: "produit-scalaire", num: 47, titre: "Calculer un produit scalaire", court: "Produit scalaire",
  bo: "Produit scalaire : expression avec le cosinus, avec le projeté orthogonal, en repère orthonormé. Orthogonalité. Formule d'Al-Kashi.",
  prerequis: ["vecteurs", "milieu-distance", "trigonometrie"],
  fiche: {
    essentiel: [
      T`En repère orthonormé, si $\vec u\begin{pmatrix}x\\y\end{pmatrix}$ et $\vec v\begin{pmatrix}x'\\y'\end{pmatrix}$, alors $\vec u\cdot\vec v=xx'+yy'$.`,
      T`$\vec u\cdot\vec v=\|\vec u\|\times\|\vec v\|\times\cos(\vec u,\vec v)$.`,
      T`Si $H$ est le projeté orthogonal de $C$ sur $(AB)$ : $\overrightarrow{AB}\cdot\overrightarrow{AC}=\overrightarrow{AB}\cdot\overrightarrow{AH}$, qui vaut $AB\times AH$ si $H$ est du côté de $B$, et $-AB\times AH$ sinon.`,
      T`$\vec u\perp\vec v\iff\vec u\cdot\vec v=0$. <strong>Al-Kashi</strong> : $BC^2=AB^2+AC^2-2\,AB\times AC\times\cos\widehat{A}$.`
    ],
    methode: [
      "Choisis la formule selon les données : coordonnées, longueurs et angle, ou projeté orthogonal.",
      "Pour tester l'orthogonalité, calcule le produit scalaire et compare-le à 0.",
      "Le produit scalaire est un nombre, pas un vecteur."
    ],
    piege: T`$xx'+yy'$, et non $xy+x'y'$ : on multiplie les abscisses entre elles et les ordonnées entre elles.`
  },
  exemple: {
    enonce: T`$\|\vec u\|=4$, $\|\vec v\|=3$ et $(\vec u,\vec v)=\frac{\pi}{3}$. Calculer $\vec u\cdot\vec v$.`,
    etapes: [T`$\vec u\cdot\vec v=4\times3\times\cos\frac{\pi}{3}$.`, T`$\cos\frac{\pi}{3}=\frac12$.`, T`$\vec u\cdot\vec v=6$.`]
  },
  guide(r) {
    const A = [r.ent(-4, 4), r.ent(-4, 4)], u = [r.nz(-4, 4), r.nz(-4, 4)], k = r.choix([1, 2, -1]), droit = r.oui();
    const v = droit ? [-u[1] * k, u[0] * k] : [-u[1] * k + r.choix([1, -1]), u[0] * k];
    const B = [A[0] + u[0], A[1] + u[1]], C2 = [A[0] + v[0], A[1] + v[1]], ps = u[0] * v[0] + u[1] * v[1];
    return {
      enonce: T`On donne $${ptT("A", ...A)}$, $${ptT("B", ...B)}$ et $${ptT("C", ...C2)}$. Le triangle ABC est-il rectangle en A ?`,
      etapes: [
        { consigne: T`Donne les coordonnées de $\overrightarrow{AB}$.`, attendu: C(cpl(...u), [er(cpl(-u[0], -u[1]), "C'est B moins A : arrivée moins départ.")]), indice: T`$x_B-x_A$ et $y_B-y_A$` },
        { consigne: T`Donne les coordonnées de $\overrightarrow{AC}$.`, attendu: C(cpl(...v)), indice: T`$x_C-x_A$ et $y_C-y_A$` },
        { consigne: T`Calcule $\overrightarrow{AB}\cdot\overrightarrow{AC}$.`, attendu: N(String(ps), "fini", u[0] * u[1] + v[0] * v[1] === ps ? [] : [er(String(u[0] * u[1] + v[0] * v[1]), T`C'est $xx'+yy'$ : abscisse × abscisse, ordonnée × ordonnée.`)]), indice: T`$${par(u[0])}\times${par(v[0])}+${par(u[1])}\times${par(v[1])}$` },
        { consigne: "Conclus.", attendu: ouiNon(droit, droit ? "Le produit scalaire est nul : les vecteurs sont orthogonaux." : "Le produit scalaire n'est pas nul : l'angle en A n'est pas droit."), indice: "Rectangle en A ⟺ produit scalaire nul." }
      ]
    };
  },
  exos: [
    function coordonnees(r) {
      const a = r.ent(-6, 6), b = r.ent(-6, 6), c = r.ent(-6, 6), d = r.ent(-6, 6);
      if (!a && !b || !c && !d) return coordonnees(r);
      return {
        enonce: T`Dans un repère orthonormé, $${vecC("u", a, b)}$ et $${vecC("v", c, d)}$. Calcule $\vec u\cdot\vec v$.`,
        attendu: N(String(a * c + b * d), "fini", [er(String(a * b + c * d), T`C'est $xx'+yy'$, et non $xy+x'y'$.`), er(String(a * c - b * d), "On additionne les deux produits.")].filter(e => e.valeur !== String(a * c + b * d))),
        indices: [T`$\vec u\cdot\vec v=xx'+yy'$`],
        correction: T`$\vec u\cdot\vec v=${par(a)}\times${par(c)}+${par(b)}\times${par(d)}=${a * c + b * d}$`
      };
    },
    function normesAngle(r) {
      const [ang, cq, rad] = r.choix(ANGLES_PS), a = r.ent(2, 8), b = r.ent(2, 8), v = qMul(Q(a * b), cq);
      const err = [er(String(a * b), T`N'oublie pas de multiplier par $\cos(\vec u,\vec v)$.`)];
      if (rad > 1) err.push(er(texQ(v), T`$\cos ${ang}$ contient une racine carrée.`));
      return {
        enonce: T`$\|\vec u\|=${a}$, $\|\vec v\|=${b}$ et $(\vec u,\vec v)=${ang}$. Calcule $\vec u\cdot\vec v$ (valeur exacte).`,
        attendu: RE(radT(v, rad), err),
        indices: [T`$\vec u\cdot\vec v=\|\vec u\|\times\|\vec v\|\times\cos(\vec u,\vec v)$`, T`$\cos ${ang}=${radT(cq, rad)}$`],
        correction: T`$\vec u\cdot\vec v=${a}\times${b}\times\cos ${ang}=${a * b}\times${rad > 1 || cq.d > 1 || cq.n < 0 ? T`\left(${radT(cq, rad)}\right)` : radT(cq, rad)}=${radT(v, rad)}$`
      };
    },
    function orthogonal(r) {
      const a = r.nz(-6, 6), b = r.nz(-6, 6), c = r.nz(-6, 6), m = Q(-a * c, b);
      return {
        enonce: T`Dans un repère orthonormé, $${vecC("u", a, b)}$ et $${vecC("v", c, "m")}$. Pour quelle valeur de $m$ les vecteurs sont-ils orthogonaux ?`,
        attendu: N(texQ(m), "irreductible", [er(texQ(qNeg(m)), "Vérifie le signe en remplaçant dans xx' + yy'."), er(texQ(Q(-b * c, a)), T`Le produit scalaire est $${a}\times${par(c)}+${par(b)}\times m$.`)], { prefixe: "m=" }),
        indices: [T`$\vec u\perp\vec v\iff xx'+yy'=0$`, T`$${a * c}${b < 0 ? "-" : "+"}${Math.abs(b) === 1 ? "" : Math.abs(b)}m=0$`],
        correction: T`$${a}\times${par(c)}+${par(b)}\times m=0\iff ${b === 1 ? "" : coefT(b) + T`m=${-a * c}\iff `}m=${texQ(m)}$`
      };
    },
    function projete(r) {
      const ab = r.ent(3, 10), ah = r.ent(1, 7), meme = r.oui(.7), v = meme ? ab * ah : -ab * ah;
      return {
        enonce: `Dans un triangle ABC, H est le projeté orthogonal de C sur la droite (AB). On sait que AB = ${ab}, AH = ${ah}, et que H est ${meme ? "sur la demi-droite [AB)" : "à l'opposé de B par rapport à A"}. Calcule ` + T`$\overrightarrow{AB}\cdot\overrightarrow{AC}$.`,
        attendu: N(String(v), "fini", [er(String(-v), meme ? "H est du même côté que B : le produit scalaire est positif." : "H est de l'autre côté de A : les vecteurs AB et AH sont de sens contraires, le produit est négatif.")]),
        indices: [T`$\overrightarrow{AB}\cdot\overrightarrow{AC}=\overrightarrow{AB}\cdot\overrightarrow{AH}$`, meme ? "Même sens : AB × AH." : "Sens contraires : −AB × AH."],
        correction: T`$\overrightarrow{AB}\cdot\overrightarrow{AC}=\overrightarrow{AB}\cdot\overrightarrow{AH}=${meme ? "" : "-"}${ab}\times${ah}=${v}$`
      };
    },
    function alKashi(r) {
      const b = r.ent(2, 9), c = r.ent(2, 9), [ang, cq] = r.choix([[T`\frac{\pi}{3}`, Q(1, 2)], [T`\frac{2\pi}{3}`, Q(-1, 2)], [T`\frac{\pi}{2}`, Q(0)], [T`60°`, Q(1, 2)], [T`120°`, Q(-1, 2)]]);
      const v = b * b + c * c - 2 * b * c * qVal(cq);
      return {
        enonce: T`Dans le triangle ABC, $AB=${c}$, $AC=${b}$ et $\widehat{BAC}=${ang}$. Calcule $BC^2$.`,
        attendu: N(String(v), "fini", cq.n ? [er(String(b * b + c * c + 2 * b * c * qVal(cq)), T`Al-Kashi : $BC^2=AB^2+AC^2-2\,AB\times AC\times\cos\widehat{A}$, avec un moins.`), er(String(b * b + c * c), "Le triangle n'est pas rectangle en A : il faut le terme avec le cosinus.")] : [er(String((b + c) ** 2), "On additionne les carrés : AB² + AC², pas (AB + AC)².")]),
        indices: [T`$BC^2=AB^2+AC^2-2\,AB\times AC\times\cos\widehat{A}$`, T`$\cos ${ang}=${texQ(cq)}$`],
        correction: T`$BC^2=${c * c}+${b * b}-2\times${c}\times${b}\times${cq.n < 0 || cq.d > 1 ? T`\left(${texQ(cq)}\right)` : texQ(cq)}=${v}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 4)](r); }
},
/* ===================================================================== 48. Vecteur normal */
{
  id: "vecteur-normal", num: 48, titre: "Vecteur normal et équation de droite", court: "Vecteur normal",
  bo: "Vecteur normal à une droite. Une droite de vecteur normal n(a ; b) a une équation de la forme ax + by + c = 0. Droites perpendiculaires.",
  prerequis: ["produit-scalaire", "cartesiennes"],
  fiche: {
    essentiel: [
      T`Un <strong>vecteur normal</strong> à une droite est un vecteur non nul orthogonal à un vecteur directeur de cette droite.`,
      T`La droite d'équation $ax+by+c=0$ admet $\vec n\begin{pmatrix}a\\b\end{pmatrix}$ comme vecteur normal (et $\vec u\begin{pmatrix}-b\\a\end{pmatrix}$ comme vecteur directeur).`,
      "Deux droites sont perpendiculaires si et seulement si leurs vecteurs normaux sont orthogonaux."
    ],
    methode: [
      T`Avec $\vec n\begin{pmatrix}a\\b\end{pmatrix}$ et un point $A$ : écris $ax+by+c=0$, puis remplace $x$ et $y$ par les coordonnées de $A$ pour trouver $c$.`,
      T`Ou bien : $M(x\,;y)\in d\iff\overrightarrow{AM}\cdot\vec n=0$.`,
      "Un vecteur directeur de d est normal à toute perpendiculaire à d."
    ],
    piege: T`Pour $2x-3y+1=0$, le vecteur normal est $\begin{pmatrix}2\\-3\end{pmatrix}$ ; $\begin{pmatrix}3\\2\end{pmatrix}$ est un vecteur <em>directeur</em>.`
  },
  exemple: {
    enonce: T`Équation de la droite passant par $A(1\,;-2)$ et de vecteur normal $\vec n\begin{pmatrix}3\\4\end{pmatrix}$.`,
    etapes: [T`$d : 3x+4y+c=0$.`, T`$A\in d$ : $3\times1+4\times(-2)+c=0$, donc $c=5$.`, T`$d : 3x+4y+5=0$.`]
  },
  guide(r) {
    const a = r.nz(-5, 5), b = r.nz(-5, 5), x0 = r.ent(-5, 5), y0 = r.ent(-5, 5), c = -(a * x0 + b * y0);
    return {
      enonce: T`On cherche une équation de la droite $d$ passant par $${ptT("A", x0, y0)}$ et de vecteur normal $${vecC("n", a, b)}$.`,
      etapes: [
        { consigne: T`$d$ a une équation de la forme $${a === 1 ? "" : a === -1 ? "-" : a}x${b < 0 ? "-" : "+"}${Math.abs(b) === 1 ? "" : Math.abs(b)}y+c=0$. Remplace $x$ et $y$ par les coordonnées de A : que vaut $${a === 1 ? "" : a === -1 ? "-" : a}x_A${b < 0 ? "-" : "+"}${Math.abs(b) === 1 ? "" : Math.abs(b)}y_A$ ?`, attendu: N(String(-c)), indice: T`$${a}\times${par(x0)}+${par(b)}\times${par(y0)}$` },
        { consigne: "Déduis-en c.", attendu: N(String(c), "fini", [er(String(-c), "La somme doit être nulle : c est l'opposé du nombre trouvé.")], { prefixe: "c=" }), indice: T`$${-c}+c=0$` }
      ]
    };
  },
  exos: [
    function lireNormal(r) {
      const a = r.nz(-6, 6), b = r.nz(-6, 6), c = r.ent(-9, 9);
      if (Math.abs(a) === Math.abs(b) || c === a || c === b) return lireNormal(r);   // sinon un « mauvais » choix serait juste, ou en double
      const eq = T`${texPoly({ 1: a })}${b < 0 ? "-" : "+"}${Math.abs(b) === 1 ? "" : Math.abs(b)}y${plusT(c)}=0`;
      return {
        enonce: T`Quel vecteur est normal à la droite $d : ${eq}$ ?`,
        attendu: qcm(r, `$${vecC("n", a, b)}$`, [[`$${vecC("n", -b, a)}$`, "Ce vecteur est un vecteur directeur de d, pas un vecteur normal."], [`$${vecC("n", b, a)}$`, "On lit les coefficients de x et de y, dans cet ordre."], [`$${vecC("n", a, c)}$`, "Le coefficient c ne fait pas partie du vecteur normal."]].filter(([t]) => t !== `$${vecC("n", a, b)}$`)),
        indices: [T`Pour $ax+by+c=0$, $\vec n\begin{pmatrix}a\\b\end{pmatrix}$ est normal.`],
        correction: T`Les coefficients de $x$ et $y$ donnent $${vecC("n", a, b)}$.`
      };
    },
    function constante(r) {
      const a = r.nz(-6, 6), b = r.nz(-6, 6), x0 = r.ent(-6, 6), y0 = r.ent(-6, 6), c = -(a * x0 + b * y0);
      return {
        enonce: T`La droite $d$ passe par $${ptT("A", x0, y0)}$ et admet $${vecC("n", a, b)}$ comme vecteur normal. Elle a une équation $${texPoly({ 1: a })}${b < 0 ? "-" : "+"}${Math.abs(b) === 1 ? "" : Math.abs(b)}y+c=0$ : que vaut $c$ ?`,
        attendu: N(String(c), "fini", [er(String(-c), T`$${a}\times x_A+${par(b)}\times y_A+c=0$ : c est l'opposé.`)], { prefixe: "c=" }),
        indices: [T`$A\in d$ : remplace $x$ par $${x0}$ et $y$ par $${y0}$.`],
        correction: T`$${a}\times${par(x0)}+${par(b)}\times${par(y0)}+c=0\iff c=${c}$`
      };
    },
    function reduite(r) {
      const b = r.choix([1, -1, 2, -2]), a = r.nz(-6, 6), x0 = r.ent(-4, 4), y0 = r.ent(-4, 4), c = -(a * x0 + b * y0), m = Q(-a, b), p = Q(-c, b);
      return {
        enonce: T`Donne l'équation réduite de la droite passant par $${ptT("A", x0, y0)}$ et de vecteur normal $${vecC("n", a, b)}$.`,
        attendu: E(texPoly({ 1: m, 0: p }), texPoly({ 1: m, 0: p }) === "0" ? "" : "developpee", [er(texPoly({ 1: Q(b, a), 0: qAdd(Q(y0), qMul(Q(-b, a), Q(x0))) }), T`Le vecteur normal n'est pas un vecteur directeur : la pente est $-\frac{a}{b}$.`)], { prefixe: "y=" }),
        indices: [T`Équation cartésienne : $${texPoly({ 1: a })}${b < 0 ? "-" : "+"}${Math.abs(b) === 1 ? "" : Math.abs(b)}y${plusT(c)}=0$.`, "Isole y."],
        correction: T`$${texPoly({ 1: a })}${b < 0 ? "-" : "+"}${Math.abs(b) === 1 ? "" : Math.abs(b)}y${plusT(c)}=0\iff y=${texPoly({ 1: m, 0: p })}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 49. Cercles */
{
  id: "cercles", num: 49, titre: "Équation d'un cercle", court: "Cercles",
  bo: "Équation de cercle : (x − a)² + (y − b)² = r². Déterminer le centre et le rayon d'un cercle donné par une équation développée.",
  prerequis: ["milieu-distance", "identites", "forme-canonique"],
  fiche: {
    essentiel: [
      T`Le cercle de centre $\Omega(a\,;b)$ et de rayon $r$ a pour équation $(x-a)^2+(y-b)^2=r^2$.`,
      T`$M$ est sur le cercle de diamètre $[AB]$ si et seulement si $\overrightarrow{MA}\cdot\overrightarrow{MB}=0$.`,
      T`Pour une équation développée $x^2+y^2-6x+4y-3=0$ : regroupe et complète les carrés, $(x-3)^2-9+(y+2)^2-4-3=0$.`
    ],
    methode: [
      T`Lecture : $(x+2)^2$ correspond à $a=-2$ (signe contraire).`,
      T`Le membre de droite est $r^2$ : le rayon est sa racine carrée.`,
      T`$x^2-2ax=(x-a)^2-a^2$ : c'est la clé pour retrouver le centre.`
    ],
    piege: T`Dans $(x-1)^2+(y+3)^2=16$, le rayon est $4$, pas $16$ ; et le centre est $(1\,;-3)$.`
  },
  exemple: {
    enonce: T`Centre et rayon du cercle $x^2+y^2-4x+6y-12=0$.`,
    etapes: [T`$x^2-4x=(x-2)^2-4$ et $y^2+6y=(y+3)^2-9$.`, T`$(x-2)^2+(y+3)^2=4+9+12=25$.`, T`Centre $\Omega(2\,;-3)$, rayon $5$.`]
  },
  guide(r) {
    const a = r.nz(-5, 5), b = r.nz(-5, 5), R = r.ent(1, 6), c = a * a + b * b - R * R;
    return {
      enonce: T`On cherche le centre et le rayon du cercle $x^2+y^2${plusT(-2 * a)}x${plusT(-2 * b)}y${plusT(c)}=0$.`,
      etapes: [
        { consigne: T`$x^2${plusT(-2 * a)}x=(x-a)^2-a^2$ : que vaut $a$ ?`, attendu: N(String(a), "fini", [er(String(-a), T`$(x-a)^2=x^2-2ax+a^2$ : $-2a=${-2 * a}$.`)], { prefixe: "a=" }), indice: T`$-2a=${-2 * a}$` },
        { consigne: T`De même avec $y^2${plusT(-2 * b)}y=(y-b)^2-b^2$ : donne le centre $\Omega$.`, attendu: C(cpl(a, b), [er(cpl(-a, -b), "Signe contraire dans les parenthèses : attention.")], { prefixe: T`\Omega` }), indice: T`$-2b=${-2 * b}$` },
        { consigne: "Donne le rayon.", attendu: RE(String(R), [er(String(R * R), "Ça, c'est le carré du rayon.")]), indice: T`$(x${plusT(-a)})^2+(y${plusT(-b)})^2=${a * a}+${b * b}${plusT(-c)}$` }
      ]
    };
  },
  exos: [
    function centre(r) {
      const a = r.ent(-6, 6), b = r.ent(-6, 6), R2 = r.choix([1, 4, 9, 16, 25, 2, 5, 10, 13]);
      if (!a && !b) return centre(r);
      return {
        enonce: T`Donne le centre du cercle d'équation $${carreT("x", a)}+${carreT("y", b)}=${R2}$.`,
        attendu: C(cpl(a, b), [er(cpl(-a, -b), T`$(x-a)^2$ : on lit $a$ avec le signe contraire de celui écrit.`)], { prefixe: T`\Omega` }),
        indices: [T`L'équation est de la forme $(x-a)^2+(y-b)^2=r^2$, centre $(a\,;b)$.`],
        correction: T`Centre $\Omega(${a}\,;${b})$.`
      };
    },
    function rayon(r) {
      const a = r.ent(-6, 6), b = r.ent(-6, 6), [R2, rt] = r.choix([[4, "2"], [9, "3"], [16, "4"], [25, "5"], [49, "7"], [2, T`\sqrt{2}`], [8, T`2\sqrt{2}`], [12, T`2\sqrt{3}`], [5, T`\sqrt{5}`], [18, T`3\sqrt{2}`]]);
      return {
        enonce: T`Quel est le rayon du cercle d'équation $${carreT("x", a)}+${carreT("y", b)}=${R2}$ ? (valeur exacte)`,
        attendu: RE(rt, [er(String(R2), "Le membre de droite est le carré du rayon."), er(String(R2 / 2), "Le rayon est la racine carrée, pas la moitié.")]),
        indices: [T`$r^2=${R2}$`],
        correction: T`$r^2=${R2}$, donc $r=${rt}$.`
      };
    },
    function developpee(r) {
      const a = r.nz(-5, 5), b = r.nz(-5, 5), R = r.ent(1, 6), c = a * a + b * b - R * R, quoi = r.oui();
      const eq = T`x^2+y^2${plusT(-2 * a)}x${plusT(-2 * b)}y${plusT(c)}=0`;
      return quoi ? {
        enonce: T`Donne le centre du cercle d'équation $${eq}$.`,
        attendu: C(cpl(a, b), [er(cpl(-a, -b), T`$x^2-2ax=(x-a)^2-a^2$ : ici $-2a=${-2 * a}$.`), er(cpl(-2 * a, -2 * b), "Il faut diviser par −2 les coefficients de x et de y.")], { prefixe: T`\Omega` }),
        indices: [T`$x^2${plusT(-2 * a)}x=(x${plusT(-a)})^2-${a * a}$`, T`$y^2${plusT(-2 * b)}y=(y${plusT(-b)})^2-${b * b}$`],
        correction: T`$(x${plusT(-a)})^2+(y${plusT(-b)})^2=${R * R}$ : centre $\Omega(${a}\,;${b})$.`
      } : {
        enonce: T`Donne le rayon du cercle d'équation $${eq}$.`,
        attendu: RE(String(R), [er(String(R * R), "Ça, c'est le carré du rayon."), er(String(-c), "Complète les carrés : il faut ajouter a² et b².")]),
        indices: [T`$x^2${plusT(-2 * a)}x=(x${plusT(-a)})^2-${a * a}$ et $y^2${plusT(-2 * b)}y=(y${plusT(-b)})^2-${b * b}$`],
        correction: T`$(x${plusT(-a)})^2+(y${plusT(-b)})^2=${a * a}+${b * b}${plusT(-c)}=${R * R}$, donc $r=${R}$.`
      };
    },
    function appartient(r) {
      const a = r.ent(-4, 4), b = r.ent(-4, 4), [dx, dy, R] = r.choix(triplets.filter(t => t[2] <= 10)), oui = r.oui();
      const M = oui ? [a + dx, b + dy] : [a + dx + r.choix([1, -1]), b + dy], d2 = (M[0] - a) ** 2 + (M[1] - b) ** 2;
      return {
        enonce: T`Le point $${ptT("M", ...M)}$ est-il sur le cercle d'équation $${carreT("x", a)}+${carreT("y", b)}=${R * R}$ ?`,
        attendu: ouiNon(oui, oui ? T`$${carreT(par(M[0]), a)}+${carreT(par(M[1]), b)}=${R * R}$ : l'équation est vérifiée.` : T`$${carreT(par(M[0]), a)}+${carreT(par(M[1]), b)}=${d2}\neq${R * R}$.`),
        indices: ["Remplace x et y par les coordonnées de M."],
        correction: T`$${carreT(par(M[0]), a)}+${carreT(par(M[1]), b)}=${d2}$ : ${oui ? "M est sur le cercle" : T`$${d2}\neq${R * R}$, M n'est pas sur le cercle`}.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 50. Probabilités totales */
{
  id: "probas-totales", num: 50, titre: "Arbres, probabilités totales, indépendance", court: "Probas totales",
  bo: "Probabilité conditionnelle, arbre pondéré, formule des probabilités totales (partition en deux événements). Indépendance de deux événements.",
  prerequis: ["proba-cond", "fractions"],
  fiche: {
    essentiel: [
      T`$P_A(B)=\frac{P(A\cap B)}{P(A)}$, donc $P(A\cap B)=P(A)\times P_A(B)$ : on multiplie le long d'une branche.`,
      T`<strong>Probabilités totales</strong> : $P(B)=P(A\cap B)+P(\overline{A}\cap B)$ (somme des chemins qui mènent à $B$).`,
      T`$A$ et $B$ sont <strong>indépendants</strong> si $P(A\cap B)=P(A)\times P(B)$, autrement dit si $P_A(B)=P(B)$.`
    ],
    methode: [
      "Sur un arbre, la somme des probabilités issues d'un même nœud vaut 1.",
      T`Pour « inverser » un conditionnement, calcule $P_B(A)=\frac{P(A\cap B)}{P(B)}$ avec les probabilités totales.`,
      "Pour l'indépendance, compare P(A ∩ B) au produit P(A) × P(B)."
    ],
    piege: T`$P_A(B)$ et $P_B(A)$ sont différentes en général : « malade sachant test positif » n'est pas « test positif sachant malade ».`
  },
  exemple: {
    enonce: T`$P(A)=0{,}3$, $P_A(B)=0{,}8$, $P_{\overline A}(B)=0{,}1$. Calculer $P(B)$ puis $P_B(A)$.`,
    etapes: [T`$P(A\cap B)=0{,}3\times0{,}8=0{,}24$ et $P(\overline A\cap B)=0{,}7\times0{,}1=0{,}07$.`, T`$P(B)=0{,}24+0{,}07=0{,}31$.`, T`$P_B(A)=\frac{0{,}24}{0{,}31}=\frac{24}{31}$.`]
  },
  guide(r) {
    const pA = dixiemes(r, 2, 8), pBA = dixiemes(r, 1, 9), pBnA = dixiemes(r, 1, 9), i1 = qMul(pA, pBA), i2 = qMul(qSub(Q(1), pA), pBnA);
    return {
      enonce: "On utilise l'arbre pondéré ci-dessous." + arbre(pA, pBA, pBnA),
      etapes: [
        { consigne: T`Calcule $P(A\cap B)$.`, attendu: N(texDec(i1), "fini", [er(texDec(qAdd(pA, pBA)), "Le long d'une branche, on multiplie.")]), indice: T`$P(A)\times P_A(B)$` },
        { consigne: T`Calcule $P(\overline{A}\cap B)$.`, attendu: N(texDec(i2)), indice: T`$P(\overline A)=${texDec(qSub(Q(1), pA))}$` },
        { consigne: T`Déduis-en $P(B)$.`, attendu: N(texDec(qAdd(i1, i2))), indice: "On additionne les deux chemins qui mènent à B." }
      ]
    };
  },
  exos: [
    function intersection(r) {
      const pA = dixiemes(r, 1, 9), pBA = dixiemes(r, 1, 9), pBnA = dixiemes(r, 1, 9), barreA = r.oui(.4);
      const v = barreA ? qMul(qSub(Q(1), pA), qSub(Q(1), pBnA)) : qMul(pA, pBA);
      return {
        enonce: (barreA ? T`À l'aide de l'arbre, calcule $P(\overline{A}\cap\overline{B})$.` : T`À l'aide de l'arbre, calcule $P(A\cap B)$.`) + arbre(pA, pBA, pBnA),
        attendu: N(texDec(v), "fini", [er(texDec(barreA ? qSub(Q(1), pBnA) : pBA), "Ça, c'est une probabilité conditionnelle : il faut multiplier par la probabilité de la première branche.")]),
        indices: ["On multiplie les probabilités le long du chemin."],
        correction: barreA ? T`$P(\overline A\cap\overline B)=${texDec(qSub(Q(1), pA))}\times${texDec(qSub(Q(1), pBnA))}=${texDec(v)}$` : T`$P(A\cap B)=${texDec(pA)}\times${texDec(pBA)}=${texDec(v)}$`
      };
    },
    function totales(r) {
      const pA = dixiemes(r, 1, 9), pBA = dixiemes(r, 1, 9), pBnA = dixiemes(r, 1, 9), i1 = qMul(pA, pBA), i2 = qMul(qSub(Q(1), pA), pBnA), v = qAdd(i1, i2);
      return {
        enonce: T`À l'aide de l'arbre, calcule $P(B)$.` + arbre(pA, pBA, pBnA),
        attendu: N(texDec(v), "fini", [er(texDec(i1), T`Ça, c'est seulement $P(A\cap B)$ : un autre chemin mène à $B$.`), er(texDec(qAdd(pBA, pBnA)), "Il faut multiplier chaque branche par la probabilité de la première branche.")]),
        indices: [T`$P(B)=P(A\cap B)+P(\overline A\cap B)$`, T`$P(A\cap B)=${texDec(i1)}$`],
        correction: T`$P(B)=${texDec(pA)}\times${texDec(pBA)}+${texDec(qSub(Q(1), pA))}\times${texDec(pBnA)}=${texDec(i1)}+${texDec(i2)}=${texDec(v)}$`
      };
    },
    function inverser(r) {
      const pA = dixiemes(r, 1, 9), pBA = dixiemes(r, 1, 9), pBnA = dixiemes(r, 1, 9), i1 = qMul(pA, pBA), pB = qAdd(i1, qMul(qSub(Q(1), pA), pBnA)), v = qDiv(i1, pB);
      return {
        enonce: T`À l'aide de l'arbre, calcule $P_B(A)$ (valeur exacte : fraction ou décimal).` + arbre(pA, pBA, pBnA),
        attendu: N(texQ(v), "fini", [er(texDec(pBA), T`Ça, c'est $P_A(B)$ : ici on cherche « A sachant B ».`), er(texDec(i1), T`Il faut diviser $P(A\cap B)$ par $P(B)$.`)]),
        indices: [T`$P_B(A)=\frac{P(A\cap B)}{P(B)}$`, T`$P(A\cap B)=${texDec(i1)}$ et $P(B)=${texDec(pB)}$.`],
        correction: T`$P_B(A)=\frac{${texDec(i1)}}{${texDec(pB)}}=${texQ(v)}$`
      };
    },
    function independance(r) {
      const pA = dixiemes(r, 1, 9), pB = dixiemes(r, 1, 9), oui = r.oui(), pAB = oui ? qMul(pA, pB) : qAdd(qMul(pA, pB), Q(r.choix([1, -1, 2]), 100));
      if (qVal(pAB) <= 0 || qVal(pAB) >= Math.min(qVal(pA), qVal(pB))) return independance(r);
      return {
        enonce: T`On sait que $P(A)=${texDec(pA)}$, $P(B)=${texDec(pB)}$ et $P(A\cap B)=${texDec(pAB)}$. Les événements A et B sont-ils indépendants ?`,
        attendu: ouiNon(oui, oui ? T`$P(A)\times P(B)=${texDec(qMul(pA, pB))}=P(A\cap B)$ : ils sont indépendants.` : T`$P(A)\times P(B)=${texDec(qMul(pA, pB))}\neq${texDec(pAB)}$ : ils ne sont pas indépendants.`),
        indices: [T`Calcule $P(A)\times P(B)$ et compare à $P(A\cap B)$.`],
        correction: oui ? T`$P(A)\times P(B)=${texDec(pA)}\times${texDec(pB)}=${texDec(qMul(pA, pB))}=P(A\cap B)$ : A et B sont indépendants.` : T`$P(A)\times P(B)=${texDec(pA)}\times${texDec(pB)}=${texDec(qMul(pA, pB))}\neq${texDec(pAB)}$ : A et B ne sont pas indépendants.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 51. Variables aléatoires */
{
  id: "variables-aleatoires", num: 51, titre: "Variable aléatoire : loi, espérance, variance", court: "Variables aléatoires",
  bo: "Variable aléatoire réelle, loi de probabilité. Espérance, variance, écart type. Interpréter l'espérance comme une moyenne (gain moyen, jeu équitable).",
  prerequis: ["indicateurs", "proba-cond"],
  fiche: {
    essentiel: [
      T`La <strong>loi</strong> de $X$ donne les valeurs $x_i$ et les probabilités $p_i=P(X=x_i)$ ; leur somme vaut 1.`,
      T`<strong>Espérance</strong> : $E(X)=\sum p_i\,x_i$, la valeur moyenne de $X$ sur un grand nombre de répétitions.`,
      T`<strong>Variance</strong> : $V(X)=\sum p_i\,(x_i-E(X))^2$, ou encore $V(X)=E(X^2)-E(X)^2$ ; <strong>écart type</strong> $\sigma(X)=\sqrt{V(X)}$.`,
      "Un jeu est équitable quand l'espérance du gain vaut 0."
    ],
    methode: [
      "Probabilité manquante : 1 moins la somme des autres.",
      "Espérance : multiplie chaque valeur par sa probabilité, puis additionne.",
      T`$P(X\geqslant k)$ : additionne les probabilités des valeurs supérieures ou égales à $k$.`
    ],
    piege: "L'espérance n'est pas la moyenne des valeurs : chaque valeur est pondérée par sa probabilité."
  },
  exemple: {
    enonce: T`$X$ prend les valeurs $-2$, $1$ et $5$ avec les probabilités $0{,}5$, $0{,}3$ et $0{,}2$. Calculer $E(X)$.`,
    etapes: [T`$E(X)=0{,}5\times(-2)+0{,}3\times1+0{,}2\times5$.`, T`$E(X)=-1+0{,}3+1=0{,}3$.`, "En moyenne, X vaut 0,3."]
  },
  guide(r) {
    const xs = [r.ent(-5, -1), r.ent(0, 3), r.ent(4, 10)], p1 = r.ent(2, 5), p2 = r.ent(1, 9 - p1), ps = [Q(p1, 10), Q(p2, 10), Q(10 - p1 - p2, 10)];
    const e = ps.reduce((s, p, i) => qAdd(s, qMul(p, Q(xs[i]))), Q(0));
    return {
      enonce: "On donne la loi de X (une probabilité est inconnue)." + loiT(xs, [ps[0], ps[1], null]),
      etapes: [
        { consigne: "Calcule la probabilité manquante.", attendu: N(texDec(ps[2])), indice: "La somme des probabilités vaut 1." },
        { consigne: "Calcule E(X).", attendu: N(texDec(e), "fini", [er(texDec(Q(xs[0] + xs[1] + xs[2], 3)), "L'espérance pondère chaque valeur par sa probabilité.")], { prefixe: "E(X)=" }), indice: T`$E(X)=${texDec(ps[0])}\times${par(xs[0])}+${texDec(ps[1])}\times${par(xs[1])}+${texDec(ps[2])}\times${par(xs[2])}$` }
      ]
    };
  },
  exos: [
    function manquante(r) {
      const n = r.ent(3, 4), xs = [...new Set(Array.from({ length: 8 }, () => r.ent(-5, 10)))].slice(0, n).sort((a, b) => a - b);
      if (xs.length < 3) return manquante(r);
      let reste = 20; const ps = xs.map((_, i) => { if (i === xs.length - 1) return Q(reste, 20); const p = r.ent(1, reste - (xs.length - 1 - i)); reste -= p; return Q(p, 20); });
      const k = r.ent(0, xs.length - 1), aff = ps.map((p, i) => i === k ? null : p);
      return {
        enonce: "Voici la loi de probabilité d'une variable aléatoire X. Complète la case manquante." + loiT(xs, aff),
        attendu: N(texDec(ps[k])),
        indices: ["La somme des probabilités vaut 1."],
        correction: T`$1-(${ps.filter((_, i) => i !== k).map(texDec).join("+")})=${texDec(ps[k])}$`
      };
    },
    function esperance(r) {
      const xs = [...new Set(Array.from({ length: 8 }, () => r.ent(-6, 12)))].slice(0, 3).sort((a, b) => a - b);
      if (xs.length < 3) return esperance(r);
      const p1 = r.ent(1, 7), p2 = r.ent(1, 9 - p1), ps = [Q(p1, 10), Q(p2, 10), Q(10 - p1 - p2, 10)], e = ps.reduce((s, p, i) => qAdd(s, qMul(p, Q(xs[i]))), Q(0));
      return {
        enonce: "Calcule l'espérance de la variable aléatoire X dont voici la loi." + loiT(xs, ps),
        attendu: N(texDec(e), "fini", [er(texDec(Q(xs[0] + xs[1] + xs[2], 3)), "Ça, c'est la moyenne des valeurs sans tenir compte des probabilités.")], { prefixe: "E(X)=" }),
        indices: [T`$E(X)=p_1\times x_1+p_2\times x_2+\dots$ : multiplie chaque valeur par sa probabilité, puis additionne.`],
        correction: T`$E(X)=${ps.map((p, i) => T`${texDec(p)}\times${par(xs[i])}`).join("+")}=${texDec(e)}$`
      };
    },
    function variance(r) {
      const x1 = r.ent(-4, 2), x2 = x1 + r.choix([2, 4, 6]), p = r.choix([Q(1, 2), Q(1, 4), Q(3, 4), Q(1, 5), Q(2, 5)]), q = qSub(Q(1), p);
      const e = qAdd(qMul(p, Q(x1)), qMul(q, Q(x2))), v = qAdd(qMul(p, qPow(qSub(Q(x1), e), 2)), qMul(q, qPow(qSub(Q(x2), e), 2)));
      return {
        enonce: "Calcule la variance de X dont voici la loi." + loiT([x1, x2], [p, q]),
        attendu: N(texDec(v), "fini", [er(texDec(qAdd(qMul(p, Q(x1 * x1)), qMul(q, Q(x2 * x2)))), T`Ça, c'est $E(X^2)$ : il faut lui retirer $E(X)^2$.`)], { prefixe: "V(X)=" }),
        indices: [T`$E(X)=${texDec(e)}$`, T`$V(X)=\sum p_i\,(x_i-E(X))^2$`],
        correction: T`$E(X)=${texDec(e)}$ et $V(X)=${texDec(p)}\times${parD(qSub(Q(x1), e))}^2+${texDec(q)}\times${parD(qSub(Q(x2), e))}^2=${texDec(v)}$`
      };
    },
    function jeu(r) {
      const mise = r.choix([1, 2, 3, 5]), gain = r.choix([4, 5, 6, 10, 12, 20]), n = r.choix([4, 5, 6, 8, 10]), k = r.ent(1, 2);
      const pG = Q(k, n), e = qSub(qMul(pG, Q(gain)), Q(mise));
      return {
        enonce: `On mise ${mise} € pour jouer. On reçoit ${gain} € avec une probabilité de ` + T`$${texQ(pG)}$` + `, et rien sinon. Quelle est l'espérance du gain algébrique G (gain moins mise), en euros ?`,
        attendu: N(texQ(e), "fini", [er(texQ(qMul(pG, Q(gain))), "N'oublie pas de retirer la mise, qui est payée à chaque partie."), er(texQ(qSub(qMul(pG, Q(gain)), qMul(qSub(Q(1), pG), Q(mise)))), `La mise est payée aussi quand on gagne : dans ce cas G vaut ${gain} − ${mise}.`)], { prefixe: "E(G)=" }),
        indices: [T`G vaut $${gain - mise}$ avec la probabilité $${texQ(pG)}$, et $-${mise}$ sinon.`],
        correction: T`$E(G)=${texQ(pG)}\times${gain - mise}+${texQ(qSub(Q(1), pG))}\times(-${mise})=${texQ(e)}$ : ${qVal(e) > 0 ? "le jeu est favorable au joueur" : qVal(e) < 0 ? "le jeu est défavorable au joueur" : "le jeu est équitable"}.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
}
);
