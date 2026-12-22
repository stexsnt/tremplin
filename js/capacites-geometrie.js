"use strict";
/* Domaine « Vecteurs et géométrie repérée » (seconde, programme du BO du 2 avril 2026) :
   coordonnées de vecteurs, milieu et distance, colinéarité, équations de droites, intersection.
   Même format que capacites.js. Les réponses « coordonnées » utilisent le type couple (moteur.js). */

const vecT = n => (n.length === 1 ? T`\vec{${n}}` : T`\overrightarrow{${n}}`);
const ptT = (nom, x, y) => T`${nom}(${texQ(Q(x))}\,;${texQ(Q(y))})`;
const coupleT = (x, y) => T`(${typeof x === "number" ? x : texQ(x)}\,;${typeof y === "number" ? y : texQ(y)})`;
const cpl = (x, y) => `${typeof x === "number" ? x : texQ(x)};${typeof y === "number" ? y : texQ(y)}`;
const C = (valeur, erreurs = [], extra = {}) => ({ type: "couple", valeur, erreurs, ...extra });
const triplets = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5], [12, 5, 13], [0, 7, 7], [9, 12, 15]];
/* Un vecteur dessiné sur un quadrillage, de P à Q. */
function figVecteur(P, Qp, nom) {
  return repere({ xmin: -5, xmax: 5, ymin: -5, ymax: 5 }, (X, Y) => `<defs><marker id="flv" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="g-fleche-v"/></marker></defs>`
    + `<line class="g-vecteur" x1="${X(P[0])}" y1="${Y(P[1])}" x2="${X(Qp[0])}" y2="${Y(Qp[1])}" marker-end="url(#flv)"/><circle class="g-point" cx="${X(P[0])}" cy="${Y(P[1])}" r="3.5"/>`
    + `<text class="g-nom" x="${(X(P[0]) + X(Qp[0])) / 2 + 8}" y="${(Y(P[1]) + Y(Qp[1])) / 2 - 8}">${nom}</text>`, `Vecteur ${nom}`);
}

DOMAINES.splice(DOMAINES.findIndex(d => d.id === "statistiques"), 0, {
  id: "geometrie", niveau: "Seconde", titre: "Vecteurs et géométrie repérée",
  resume: "Coordonnées de vecteurs, milieu et distance, colinéarité, équations de droites et intersection : la géométrie qui se calcule.",
  capacites: ["vecteurs", "milieu-distance", "colinearite", "droites", "cartesiennes", "intersection"]
});   // avant les statistiques

CAPACITES.push(
/* ===================================================================== 27. Coordonnées de vecteurs */
{
  id: "vecteurs", num: 27, titre: "Coordonnées de vecteurs", court: "Vecteurs",
  bo: T`Lire et calculer les coordonnées d'un vecteur, de $\overrightarrow{AB}$, d'une somme de vecteurs, du produit d'un vecteur par un réel ; norme d'un vecteur.`,
  prerequis: [],
  fiche: {
    essentiel: [
      T`$\overrightarrow{AB}$ a pour coordonnées $(x_B-x_A\,;y_B-y_A)$ : <strong>arrivée moins départ</strong>.`,
      T`Si $\vec u(x\,;y)$ et $\vec v(x'\,;y')$ : $\vec u+\vec v\,(x+x'\,;y+y')$ et $k\vec u\,(kx\,;ky)$.`,
      T`Deux vecteurs sont égaux quand ils ont les mêmes coordonnées.`,
      T`Dans un repère orthonormé, la norme de $\vec u(x\,;y)$ est $\|\vec u\|=\sqrt{x^2+y^2}$.`
    ],
    methode: [
      "Sur un quadrillage, compte le déplacement horizontal (vers la droite : positif) puis vertical (vers le haut : positif).",
      "Pour une combinaison comme 2u − 3v, calcule chaque coordonnée séparément.",
      "Pour l'image d'un point C par la translation de vecteur AB, ajoute les coordonnées de AB à celles de C."
    ],
    piege: T`$\overrightarrow{AB}=(x_B-x_A\,;y_B-y_A)$ et non $(x_A-x_B\,;\ldots)$ : sinon on obtient $\overrightarrow{BA}$, le vecteur opposé.`
  },
  exemple: {
    enonce: T`On donne $A(1\,;-2)$, $B(4\,;3)$ et $\vec u(2\,;-1)$. Calculer les coordonnées de $\overrightarrow{AB}$, puis de $\overrightarrow{AB}+2\vec u$.`,
    etapes: [
      T`$\overrightarrow{AB}\,(4-1\,;3-(-2))$, soit $\overrightarrow{AB}\,(3\,;5)$.`,
      T`$2\vec u\,(4\,;-2)$.`,
      T`$\overrightarrow{AB}+2\vec u\,(3+4\,;5+(-2))$, soit $(7\,;3)$.`
    ]
  },
  guide(r) {
    const a = r.nz(-4, 4), b = r.nz(-4, 4), c = r.nz(-4, 4), d = r.nz(-4, 4), k = r.ent(2, 3), l = r.ent(2, 3);
    return {
      enonce: T`On donne $\vec u(${a}\,;${b})$ et $\vec v(${c}\,;${d})$. On veut les coordonnées de $\vec w=${k}\vec u+${l}\vec v$.`,
      etapes: [
        { consigne: T`Quelles sont les coordonnées de $${k}\vec u$ ?`, attendu: C(cpl(k * a, k * b), [er(cpl(k + a, k + b), "Multiplier un vecteur par un nombre, c'est multiplier chaque coordonnée.")], { prefixe: T`${k}\vec u` }), indice: T`$(${k}\times${par(a)}\,;${k}\times${par(b)})$` },
        { consigne: T`Et celles de $${l}\vec v$ ?`, attendu: C(cpl(l * c, l * d), [], { prefixe: T`${l}\vec v` }), indice: "Même chose avec v." },
        { consigne: T`Additionne : coordonnées de $\vec w$ ?`, attendu: C(cpl(k * a + l * c, k * b + l * d), [], { prefixe: T`\vec w` }), indice: "Ajoute les abscisses entre elles, puis les ordonnées entre elles." }
      ]
    };
  },
  exos: [
    function coordAB(r) {
      const xa = r.ent(-6, 6), ya = r.ent(-6, 6), xb = r.hors(-6, 6, [xa]), yb = r.ent(-6, 6);
      return {
        enonce: T`On donne $${ptT("A", xa, ya)}$ et $${ptT("B", xb, yb)}$. Calcule les coordonnées de $\overrightarrow{AB}$.`,
        attendu: C(cpl(xb - xa, yb - ya), [er(cpl(xa - xb, ya - yb), T`Ça, ce sont les coordonnées de $\overrightarrow{BA}$ : c'est arrivée moins départ.`), er(cpl(xa + xb, ya + yb), "On soustrait les coordonnées : arrivée moins départ.")], { prefixe: T`\overrightarrow{AB}` }),
        indices: ["Arrivée moins départ.", T`$x_B-x_A=${xb}-${par(xa)}$.`],
        correction: T`$\overrightarrow{AB}\,(${xb}-${par(xa)}\,;${yb}-${par(ya)})=${coupleT(xb - xa, yb - ya)}$`
      };
    },
    function lecture(r) {
      const P = [r.ent(-4, 1), r.ent(-4, 1)], dx = r.nz(-3, 4), dy = r.nz(-3, 4), Qp = [P[0] + dx, P[1] + dy];
      if (Qp[0] > 5 || Qp[1] > 5 || Qp[0] < -5 || Qp[1] < -5) return lecture(r);
      return {
        enonce: T`Lis les coordonnées du vecteur $\vec u$ tracé ci-dessous.` + figVecteur(P, Qp, "u"),
        attendu: C(cpl(dx, dy), [er(cpl(dy, dx), "D'abord le déplacement horizontal, puis le vertical."), er(cpl(Qp[0], Qp[1]), "Ce sont les coordonnées du point d'arrivée, pas celles du vecteur : compte le déplacement.")], { prefixe: T`\vec u` }),
        indices: ["Compte les carreaux de l'origine à l'extrémité de la flèche.", "Vers la droite ou vers le haut : positif ; vers la gauche ou vers le bas : négatif."],
        correction: T`De l'origine à l'extrémité : $${dx}$ horizontalement et $${dy}$ verticalement, donc $\vec u${coupleT(dx, dy)}$.`
      };
    },
    function combinaison(r) {
      const a = r.nz(-5, 5), b = r.nz(-5, 5), c = r.nz(-5, 5), d = r.nz(-5, 5), k = r.choix([2, 3, -2, -1]), l = r.choix([1, 2, -1, -3]);
      const ex = T`${k === -1 ? "-" : k}\vec u${l > 0 ? "+" : "-"}${Math.abs(l) === 1 ? "" : Math.abs(l)}\vec v`;
      return {
        enonce: T`On donne $\vec u(${a}\,;${b})$ et $\vec v(${c}\,;${d})$. Calcule les coordonnées de $\vec w=${ex}$.`,
        attendu: C(cpl(k * a + l * c, k * b + l * d), [er(cpl(k * a + c, k * b + d), T`Le coefficient de $\vec v$ multiplie ses deux coordonnées.`), er(cpl(a + l * c, b + l * d), T`Le coefficient de $\vec u$ multiplie ses deux coordonnées.`)], { prefixe: T`\vec w` }),
        indices: [T`Calcule d'abord $${k === -1 ? "-" : k}\vec u$ et $${l === -1 ? "-" : l}\vec v$.`, "Puis ajoute coordonnée par coordonnée."],
        correction: T`Abscisse : $${k}\times${par(a)}+${par(l)}\times${par(c)}=${k * a + l * c}$. Ordonnée : $${k}\times${par(b)}+${par(l)}\times${par(d)}=${k * b + l * d}$. Donc $\vec w\,${coupleT(k * a + l * c, k * b + l * d)}$.`
      };
    },
    function norme(r) {
      const [x, y, n] = r.choix(triplets), sx = r.signe(), sy = r.signe();
      return {
        enonce: T`Dans un repère orthonormé, calcule la norme du vecteur $\vec u(${sx * x}\,;${sy * y})$.`,
        attendu: N(String(n), "fini", [er(String(x + y), T`La norme n'est pas la somme des coordonnées : $\|\vec u\|=\sqrt{x^2+y^2}$.`), er(String(n * n), T`C'est le carré de la norme : il reste à prendre la racine.`)], { prefixe: T`\|\vec u\|=` }),
        indices: [T`$\|\vec u\|=\sqrt{x^2+y^2}$.`, T`$(${sx * x})^2+(${sy * y})^2=${n * n}$.`],
        correction: T`$\|\vec u\|=\sqrt{(${sx * x})^2+(${sy * y})^2}=\sqrt{${n * n}}=${n}$`
      };
    },
    function translation(r) {
      const xa = r.ent(-5, 5), ya = r.ent(-5, 5), xb = r.hors(-5, 5, [xa]), yb = r.ent(-5, 5), xc = r.ent(-5, 5), yc = r.ent(-5, 5);
      return {
        enonce: T`On donne $${ptT("A", xa, ya)}$, $${ptT("B", xb, yb)}$ et $${ptT("C", xc, yc)}$. Le point $D$ est l'image de $C$ par la translation de vecteur $\overrightarrow{AB}$. Calcule les coordonnées de $D$.`,
        attendu: C(cpl(xc + xb - xa, yc + yb - ya), [er(cpl(xc - xb + xa, yc - yb + ya), T`On ajoute les coordonnées de $\overrightarrow{AB}$, pas celles de $\overrightarrow{BA}$.`), er(cpl(xb - xa, yb - ya), T`Ça, c'est $\overrightarrow{AB}$. Il faut encore l'ajouter à $C$.`)], { prefixe: "D" }),
        indices: [T`$\overrightarrow{CD}=\overrightarrow{AB}$.`, T`$\overrightarrow{AB}\,${coupleT(xb - xa, yb - ya)}$ : ajoute-le à $C$.`],
        correction: T`$\overrightarrow{CD}=\overrightarrow{AB}${coupleT(xb - xa, yb - ya)}$, donc $D(${xc}+${par(xb - xa)}\,;${yc}+${par(yb - ya)})=D${coupleT(xc + xb - xa, yc + yb - ya)}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 4)](r); }
},
/* ===================================================================== 28. Milieu et distance */
{
  id: "milieu-distance", num: 28, titre: "Milieu, distance et parallélogramme", court: "Milieu, distance",
  bo: "Calculer la distance entre deux points ; calculer les coordonnées du milieu d'un segment ; caractérisation vectorielle du milieu et du parallélogramme.",
  prerequis: ["vecteurs", "racines"],
  fiche: {
    essentiel: [
      T`Le milieu $I$ de $[AB]$ a pour coordonnées $\left(\frac{x_A+x_B}{2}\,;\frac{y_A+y_B}{2}\right)$ : la <strong>moyenne</strong> des coordonnées.`,
      T`Dans un repère orthonormé : $AB=\sqrt{(x_B-x_A)^2+(y_B-y_A)^2}$.`,
      T`$ABCD$ est un parallélogramme si et seulement si $\overrightarrow{AB}=\overrightarrow{DC}$, ou encore si $[AC]$ et $[BD]$ ont le même milieu.`,
      T`$A'$ est le symétrique de $A$ par rapport à $I$ quand $I$ est le milieu de $[AA']$.`
    ],
    methode: [
      "Pour une distance : calcule les deux différences, élève-les au carré, additionne, prends la racine.",
      "Pour le quatrième sommet D d'un parallélogramme ABCD : écris l'égalité de vecteurs AB = DC et résous coordonnée par coordonnée.",
      "Fais un schéma rapide : l'ordre des lettres compte."
    ],
    piege: T`Le milieu, c'est la <strong>somme</strong> divisée par 2, pas la différence. Et $AB^2=25$ donne $AB=5$ : n'oublie pas la racine.`
  },
  exemple: {
    enonce: T`On donne $A(-1\,;2)$, $B(3\,;5)$, $C(4\,;1)$. Calculer $AB$, puis les coordonnées de $D$ tel que $ABCD$ soit un parallélogramme.`,
    etapes: [
      T`$AB=\sqrt{(3-(-1))^2+(5-2)^2}=\sqrt{16+9}=\sqrt{25}=5$.`,
      T`$ABCD$ parallélogramme : $\overrightarrow{AB}=\overrightarrow{DC}$, avec $\overrightarrow{AB}\,(4\,;3)$.`,
      T`$\overrightarrow{DC}\,(4-x_D\,;1-y_D)$ : $4-x_D=4$ et $1-y_D=3$, donc $D(0\,;-2)$.`
    ]
  },
  guide(r) {
    const [dx, dy, n] = r.choix(triplets.filter(t => t[0] && t[1])), xa = r.ent(-4, 4), ya = r.ent(-4, 4), sx = r.signe(), sy = r.signe(), xb = xa + sx * dx, yb = ya + sy * dy;
    return {
      enonce: T`Dans un repère orthonormé, on veut calculer la distance entre $${ptT("A", xa, ya)}$ et $${ptT("B", xb, yb)}$.`,
      etapes: [
        { consigne: T`Calcule $(x_B-x_A)^2$.`, attendu: N(String(dx * dx), "fini", [er(String(sx * dx), "Il faut encore élever au carré.")]), indice: T`$x_B-x_A=${xb}-${par(xa)}=${sx * dx}$.` },
        { consigne: T`Calcule $(y_B-y_A)^2$.`, attendu: N(String(dy * dy)), indice: T`$y_B-y_A=${yb}-${par(ya)}=${sy * dy}$.` },
        { consigne: T`Déduis-en $AB$.`, attendu: N(String(n), "fini", [er(String(n * n), "C'est AB² : prends la racine carrée."), er(String(dx + dy), "On additionne les carrés, puis on prend la racine.")], { prefixe: "AB=" }), indice: T`$AB=\sqrt{${dx * dx}+${dy * dy}}$.` }
      ]
    };
  },
  exos: [
    function milieu(r) {
      const xa = r.ent(-7, 7), ya = r.ent(-7, 7), xb = r.ent(-7, 7), yb = r.ent(-7, 7);
      if (xa === xb && ya === yb) return milieu(r);
      const mx = Q(xa + xb, 2), my = Q(ya + yb, 2);
      return {
        enonce: T`Calcule les coordonnées du milieu $I$ du segment $[AB]$, avec $${ptT("A", xa, ya)}$ et $${ptT("B", xb, yb)}$.`,
        attendu: C(cpl(mx, my), [er(cpl(Q(xb - xa, 2), Q(yb - ya, 2)), "Le milieu, c'est la moyenne : on ajoute les coordonnées, puis on divise par 2."), er(cpl(xa + xb, ya + yb), "Il faut encore diviser par 2.")], { prefixe: "I" }),
        indices: [T`$x_I=\frac{x_A+x_B}{2}$.`, T`$x_I=\frac{${xa}+${par(xb)}}{2}$.`],
        correction: T`$I\left(\frac{${xa}+${par(xb)}}{2}\,;\frac{${ya}+${par(yb)}}{2}\right)=I${coupleT(mx, my)}$`
      };
    },
    function distance(r) {
      const [dx, dy, n] = r.choix(triplets), xa = r.ent(-5, 5), ya = r.ent(-5, 5), xb = xa + r.signe() * dx, yb = ya + r.signe() * dy;
      return {
        enonce: T`Dans un repère orthonormé, calcule la distance $AB$ avec $${ptT("A", xa, ya)}$ et $${ptT("B", xb, yb)}$.`,
        attendu: N(String(n), "fini", [er(String(n * n), "C'est AB² : prends la racine carrée."), er(String(dx + dy), T`On n'additionne pas les écarts : $AB=\sqrt{(x_B-x_A)^2+(y_B-y_A)^2}$.`)], { prefixe: "AB=" }),
        indices: ["Calcule les écarts en abscisse et en ordonnée.", T`$AB^2=${dx * dx}+${dy * dy}$.`],
        correction: T`$AB=\sqrt{(${xb}-${par(xa)})^2+(${yb}-${par(ya)})^2}=\sqrt{${dx * dx}+${dy * dy}}=${n}$`
      };
    },
    function parallelogramme(r) {
      const A = [r.ent(-5, 2), r.ent(-5, 2)], B = [A[0] + r.ent(2, 5), A[1] + r.ent(-2, 3)], Cc = [B[0] + r.ent(-2, 2), B[1] + r.ent(2, 5)];
      const D = [A[0] + Cc[0] - B[0], A[1] + Cc[1] - B[1]];
      if ((B[0] - A[0]) * (Cc[1] - A[1]) === (B[1] - A[1]) * (Cc[0] - A[0])) return parallelogramme(r);     // points alignés
      return {
        enonce: T`On donne $${ptT("A", ...A)}$, $${ptT("B", ...B)}$ et $${ptT("C", ...Cc)}$. Calcule les coordonnées du point $D$ tel que $ABCD$ soit un parallélogramme.`,
        attendu: C(cpl(...D), [er(cpl(B[0] + Cc[0] - A[0], B[1] + Cc[1] - A[1]), "Avec ce point, c'est ABDC qui est un parallélogramme : l'ordre des sommets compte (AB = DC)."), er(cpl(A[0] + B[0] - Cc[0], A[1] + B[1] - Cc[1]), "Avec ce point, c'est ADBC : écris plutôt AB = DC.")], { prefixe: "D" }),
        indices: [T`$ABCD$ parallélogramme $\iff\overrightarrow{AB}=\overrightarrow{DC}$.`, T`$\overrightarrow{AB}\,${coupleT(B[0] - A[0], B[1] - A[1])}$ et $\overrightarrow{DC}\,(${Cc[0]}-x_D\,;${Cc[1]}-y_D)$.`],
        correction: T`$\overrightarrow{AB}=\overrightarrow{DC}$ : $${Cc[0]}-x_D=${B[0] - A[0]}$ et $${Cc[1]}-y_D=${B[1] - A[1]}$, donc $D${coupleT(...D)}$.`
      };
    },
    function symetrique(r) {
      const xa = r.ent(-6, 6), ya = r.ent(-6, 6), xi = r.ent(-4, 4), yi = r.ent(-4, 4);
      if (xa === xi && ya === yi) return symetrique(r);
      return {
        enonce: T`Calcule les coordonnées du point $A'$, symétrique de $${ptT("A", xa, ya)}$ par rapport à $${ptT("I", xi, yi)}$.`,
        attendu: C(cpl(2 * xi - xa, 2 * yi - ya), [er(cpl(Q(xa + xi, 2), Q(ya + yi, 2)), T`Ça, c'est le milieu de $[AI]$. Ici, $I$ est le milieu de $[AA']$ : $x_I=\frac{x_A+x_{A'}}{2}$.`), er(cpl(xi - xa, yi - ya), T`C'est $\overrightarrow{AI}$ : il faut l'ajouter à $I$.`)], { prefixe: "A'" }),
        indices: [T`$I$ est le milieu de $[AA']$ : $\frac{${xa}+x_{A'}}{2}=${xi}$.`, T`Ou : $\overrightarrow{IA'}=\overrightarrow{AI}$.`],
        correction: T`$x_{A'}=2x_I-x_A=${2 * xi - xa}$ et $y_{A'}=2y_I-y_A=${2 * yi - ya}$ : $A'${coupleT(2 * xi - xa, 2 * yi - ya)}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 29. Colinéarité */
{
  id: "colinearite", num: 29, titre: "Colinéarité, alignement, parallélisme", court: "Colinéarité",
  bo: "Déterminant de deux vecteurs dans une base orthonormée, critère de colinéarité ; application à l'alignement de trois points et au parallélisme de deux droites.",
  prerequis: ["vecteurs"],
  fiche: {
    essentiel: [
      T`Le <strong>déterminant</strong> de $\vec u(x\,;y)$ et $\vec v(x'\,;y')$ est $\det(\vec u,\vec v)=xy'-x'y$.`,
      T`$\vec u$ et $\vec v$ sont <strong>colinéaires</strong> si et seulement si $\det(\vec u,\vec v)=0$ (leurs coordonnées sont proportionnelles).`,
      T`$A$, $B$, $C$ sont alignés si et seulement si $\overrightarrow{AB}$ et $\overrightarrow{AC}$ sont colinéaires.`,
      T`$(AB)$ et $(CD)$ sont parallèles si et seulement si $\overrightarrow{AB}$ et $\overrightarrow{CD}$ sont colinéaires.`
    ],
    methode: [
      "Calcule les coordonnées des deux vecteurs.",
      T`Calcule le déterminant en croix : $x\times y'-x'\times y$.`,
      "Conclus : déterminant nul, colinéaires (alignés, parallèles) ; sinon, non."
    ],
    piege: T`$\det(\vec u,\vec v)=xy'-x'y$ : on multiplie <strong>en croix</strong>, pas $xx'-yy'$.`
  },
  exemple: {
    enonce: T`Les points $A(1\,;2)$, $B(3\,;5)$ et $C(7\,;11)$ sont-ils alignés ?`,
    etapes: [
      T`$\overrightarrow{AB}\,(2\,;3)$ et $\overrightarrow{AC}\,(6\,;9)$.`,
      T`$\det(\overrightarrow{AB},\overrightarrow{AC})=2\times9-6\times3=18-18=0$.`,
      "Les vecteurs sont colinéaires : A, B et C sont alignés."
    ]
  },
  guide(r) {
    const A = [r.ent(-4, 2), r.ent(-4, 2)], u = [r.nz(-3, 3), r.nz(-3, 3)], k = r.choix([2, 3, -1, -2]), aligne = r.oui();
    const B = [A[0] + u[0], A[1] + u[1]], Cc = [A[0] + k * u[0], A[1] + k * u[1] + (aligne ? 0 : r.choix([-1, 1]))];
    const ab = [B[0] - A[0], B[1] - A[1]], ac = [Cc[0] - A[0], Cc[1] - A[1]], det = ab[0] * ac[1] - ac[0] * ab[1];
    return {
      enonce: T`On veut savoir si $${ptT("A", ...A)}$, $${ptT("B", ...B)}$ et $${ptT("C", ...Cc)}$ sont alignés.`,
      etapes: [
        { consigne: T`Coordonnées de $\overrightarrow{AB}$ ?`, attendu: C(cpl(...ab), [er(cpl(-ab[0], -ab[1]), "Arrivée moins départ.")], { prefixe: T`\overrightarrow{AB}` }), indice: "Arrivée moins départ." },
        { consigne: T`Coordonnées de $\overrightarrow{AC}$ ?`, attendu: C(cpl(...ac), [er(cpl(-ac[0], -ac[1]), "Arrivée moins départ.")], { prefixe: T`\overrightarrow{AC}` }), indice: "Arrivée moins départ." },
        { consigne: T`Calcule $\det(\overrightarrow{AB},\overrightarrow{AC})$.`, attendu: N(String(det), "fini", [er(String(ab[0] * ac[0] - ab[1] * ac[1]), "On multiplie en croix : x × y' − x' × y.")]), indice: T`$${par(ab[0])}\times${par(ac[1])}-${par(ac[0])}\times${par(ab[1])}$` },
        { consigne: "Les points sont-ils alignés ?", attendu: ouiNon(det === 0, det === 0 ? "Le déterminant est nul : les vecteurs sont colinéaires." : "Le déterminant n'est pas nul : les vecteurs ne sont pas colinéaires."), indice: "Alignés si et seulement si le déterminant est nul." }
      ]
    };
  },
  exos: [
    function determinant(r) {
      const a = r.nz(-6, 6), b = r.nz(-6, 6), c = r.nz(-6, 6), d = r.nz(-6, 6);
      return {
        enonce: T`Calcule $\det(\vec u,\vec v)$ avec $\vec u(${a}\,;${b})$ et $\vec v(${c}\,;${d})$.`,
        attendu: N(String(a * d - c * b), "fini", a * c - b * d !== a * d - c * b ? [er(String(a * c - b * d), "On multiplie en croix : x × y' − x' × y."), er(String(a * d + c * b), "C'est une différence : x × y' MOINS x' × y.")] : []),
        indices: [T`$\det(\vec u,\vec v)=xy'-x'y$.`, T`$${par(a)}\times${par(d)}-${par(c)}\times${par(b)}$`],
        correction: T`$\det(\vec u,\vec v)=${par(a)}\times${par(d)}-${par(c)}\times${par(b)}=${a * d}-${par(c * b)}=${a * d - c * b}$`
      };
    },
    function colineaires(r) {
      const u = [r.nz(-5, 5), r.nz(-5, 5)], k = r.choix([2, 3, -2, Q(1, 2), Q(-3, 2)]), oui = r.oui(), K = typeof k === "number" ? Q(k) : k;
      let v = [qMul(K, Q(u[0])), qMul(K, Q(u[1]))];
      if (!qEnt(v[0]) || !qEnt(v[1])) return colineaires(r);
      v = v.map(q => q.n); if (!oui) v[1] += r.choix([-1, 1]);
      const det = u[0] * v[1] - v[0] * u[1];
      return {
        enonce: T`Les vecteurs $\vec u(${u[0]}\,;${u[1]})$ et $\vec v(${v[0]}\,;${v[1]})$ sont-ils colinéaires ?`,
        attendu: ouiNon(oui, oui ? T`$\det(\vec u,\vec v)=0$ : ils sont colinéaires ($\vec v=${texQ(K)}\vec u$).` : T`$\det(\vec u,\vec v)=${det}\neq0$ : ils ne sont pas colinéaires.`),
        indices: ["Calcule le déterminant.", T`$${par(u[0])}\times${par(v[1])}-${par(v[0])}\times${par(u[1])}$`],
        correction: T`$\det(\vec u,\vec v)=${par(u[0])}\times${par(v[1])}-${par(v[0])}\times${par(u[1])}=${det}$ : ${oui ? "colinéaires" : "non colinéaires"}.`
      };
    },
    function alignes(r) {
      const A = [r.ent(-4, 3), r.ent(-4, 3)], u = [r.nz(-3, 3), r.nz(-3, 3)], k = r.choix([2, 3, -1]), oui = r.oui();
      const B = [A[0] + u[0], A[1] + u[1]], Cc = [A[0] + k * u[0] + (oui ? 0 : 1), A[1] + k * u[1]];
      const ab = [u[0], u[1]], ac = [Cc[0] - A[0], Cc[1] - A[1]], det = ab[0] * ac[1] - ac[0] * ab[1];
      return {
        enonce: T`Les points $${ptT("A", ...A)}$, $${ptT("B", ...B)}$ et $${ptT("C", ...Cc)}$ sont-ils alignés ?`,
        attendu: ouiNon(det === 0, det === 0 ? T`$\det(\overrightarrow{AB},\overrightarrow{AC})=0$ : ils sont alignés.` : T`$\det(\overrightarrow{AB},\overrightarrow{AC})=${det}\neq0$ : ils ne sont pas alignés.`),
        indices: [T`Calcule $\overrightarrow{AB}$ et $\overrightarrow{AC}$.`, T`$\overrightarrow{AB}${coupleT(...ab)}$ et $\overrightarrow{AC}${coupleT(...ac)}$.`],
        correction: T`$\det(\overrightarrow{AB},\overrightarrow{AC})=${par(ab[0])}\times${par(ac[1])}-${par(ac[0])}\times${par(ab[1])}=${det}$ : ${det === 0 ? "alignés" : "non alignés"}.`
      };
    },
    function parametre(r) {
      const a = r.hors(-4, 4, [0, 1, -1]), b = r.nz(-6, 6), c = r.nz(-4, 4), m = Q(b * c, a);
      if (!qEnt(m)) return parametre(r);
      return {
        enonce: T`Pour quelle valeur de $m$ les vecteurs $\vec u(${a}\,;${b})$ et $\vec v(${c}\,;m)$ sont-ils colinéaires ?`,
        attendu: N(texQ(m), "fini", [er(texQ(Q(a * c, b)), T`Écris $\det(\vec u,\vec v)=${par(a)}\times m-${par(c)}\times${par(b)}=0$.`)], { prefixe: "m=" }),
        indices: [T`$\det(\vec u,\vec v)=${par(a)}m-${par(c)}\times${par(b)}$.`, T`Résous $${a}m=${c * b}$.`],
        correction: T`$${a}m-${par(c * b)}=0$ donc $m=\frac{${c * b}}{${a}}=${texQ(m)}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 30. Équations réduites de droites */
{
  id: "droites", num: 30, titre: "Équation réduite d'une droite", court: "Droites",
  bo: "Déterminer une équation de droite à partir de deux points ou d'un point et de la pente ; déterminer si deux droites sont parallèles.",
  prerequis: ["affines"],
  fiche: {
    essentiel: [
      T`Une droite non parallèle à l'axe des ordonnées a une équation réduite $y=mx+p$ : $m$ est la <strong>pente</strong> (coefficient directeur), $p$ l'ordonnée à l'origine.`,
      T`Par deux points : $m=\frac{y_B-y_A}{x_B-x_A}$, puis $p=y_A-m\,x_A$.`,
      T`Une droite parallèle à l'axe des ordonnées a une équation $x=c$.`,
      "Deux droites non parallèles à l'axe des ordonnées sont parallèles si et seulement si elles ont la même pente."
    ],
    methode: [
      "Calcule la pente avec les deux points (même ordre en haut et en bas).",
      "Remplace x et y par les coordonnées d'un point pour trouver p.",
      "Vérifie avec l'autre point."
    ],
    piege: T`La pente est $\frac{\Delta y}{\Delta x}$ (variation des ordonnées sur variation des abscisses), pas l'inverse.`
  },
  exemple: {
    enonce: T`Déterminer l'équation réduite de la droite $(AB)$ avec $A(1\,;3)$ et $B(3\,;7)$.`,
    etapes: [
      T`$m=\frac{7-3}{3-1}=\frac42=2$.`,
      T`$p=y_A-m\,x_A=3-2\times1=1$.`,
      T`$(AB)$ : $y=2x+1$. Vérification : $2\times3+1=7$.`
    ]
  },
  guide(r) {
    const m = r.nz(-3, 3), p = r.ent(-5, 5), xa = r.ent(-3, 1), xb = xa + r.ent(1, 3), ya = m * xa + p, yb = m * xb + p;
    return {
      enonce: T`On veut l'équation réduite de la droite $(AB)$ avec $${ptT("A", xa, ya)}$ et $${ptT("B", xb, yb)}$.`,
      etapes: [
        { consigne: "Calcule la pente m.", attendu: N(String(m), "fini", [er(texQ(Q(xb - xa, yb - ya)), "C'est l'inverse : variation des ordonnées sur variation des abscisses.")], { prefixe: "m=" }), indice: T`$m=\frac{${yb}-${par(ya)}}{${xb}-${par(xa)}}$` },
        { consigne: "Calcule l'ordonnée à l'origine p.", attendu: N(String(p), "fini", [er(String(ya + m * xa), T`$p=y_A-m\,x_A$ : on soustrait.`)], { prefixe: "p=" }), indice: T`$p=${ya}-${par(m)}\times${par(xa)}$` },
        { consigne: "Écris l'équation réduite.", attendu: E(affine(m, p), "developpee", [], { prefixe: "y=" }), indice: "y = mx + p" }
      ]
    };
  },
  exos: [
    function deuxPoints(r) {
      const m = r.choix([Q(2), Q(-1), Q(3), Q(-2), Q(1, 2), Q(-1, 2), Q(3, 2), Q(1)]), xa = r.choix([-4, -2, 0, 2]), dx = 2 * r.ent(1, 2), p = Q(r.ent(-5, 5));
      const ya = qAdd(qMul(m, Q(xa)), p), yb = qAdd(qMul(m, Q(xa + dx)), p);
      if (!qEnt(ya) || !qEnt(yb)) return deuxPoints(r);
      return {
        enonce: T`Détermine l'équation réduite de la droite $(AB)$ avec $${ptT("A", xa, ya.n)}$ et $${ptT("B", xa + dx, yb.n)}$.`,
        attendu: E(texPoly({ 1: m, 0: p }), "developpee", [er(texPoly({ 1: Q(m.d, m.n), 0: qSub(ya, qMul(Q(m.d, m.n), Q(xa))) }), "La pente est Δy / Δx, pas l'inverse."), er(texPoly({ 1: m, 0: qAdd(ya, qMul(m, Q(xa))) }), T`$p=y_A-m\,x_A$ : on soustrait.`)], { prefixe: "y=" }),
        indices: [T`$m=\frac{y_B-y_A}{x_B-x_A}$.`, T`$m=${texQ(m)}$ ; puis $p=y_A-m\,x_A$.`],
        correction: T`$m=\frac{${yb.n}-${par(ya.n)}}{${xa + dx}-${par(xa)}}=${texQ(m)}$, $p=${ya.n}-${par(m)}\times${par(xa)}=${texQ(p)}$ : $y=${texPoly({ 1: m, 0: p })}$.`
      };
    },
    function pente(r) {
      const xa = r.ent(-5, 4), xb = r.hors(-5, 5, [xa]), ya = r.ent(-6, 6), yb = r.ent(-6, 6), m = Q(yb - ya, xb - xa);
      return {
        enonce: T`Calcule la pente de la droite passant par $${ptT("A", xa, ya)}$ et $${ptT("B", xb, yb)}$.`,
        attendu: N(texQ(m), "fini", ya !== yb ? [er(texQ(Q(xb - xa, yb - ya)), "La pente est Δy / Δx, pas l'inverse.")] : [], { prefixe: "m=" }),
        indices: [T`$m=\frac{y_B-y_A}{x_B-x_A}$.`],
        correction: T`$m=\frac{${yb}-${par(ya)}}{${xb}-${par(xa)}}=${texQ(m)}$`
      };
    },
    function pointPente(r) {
      const m = r.nz(-4, 4), xa = r.nz(-4, 4), ya = r.ent(-6, 6), p = ya - m * xa;
      return {
        enonce: T`Détermine l'équation réduite de la droite de pente $${m}$ passant par $${ptT("A", xa, ya)}$.`,
        attendu: E(affine(m, p), "developpee", [er(affine(m, ya + m * xa), T`$p=y_A-m\,x_A$ : attention au signe.`), er(affine(m, ya), T`$${ya}$ est l'ordonnée de $A$, pas l'ordonnée à l'origine (sauf si $x_A=0$).`)], { prefixe: "y=" }),
        indices: [T`L'équation est $y=${texPoly({ 1: Q(m) })}+p$.`, T`$A$ est sur la droite : $${ya}=${m}\times${par(xa)}+p$.`],
        correction: T`$p=${ya}-${par(m)}\times${par(xa)}=${p}$ : $y=${affine(m, p)}$.`
      };
    },
    function parallele(r) {
      const m = r.nz(-4, 4), p0 = r.ent(-5, 5), xa = r.nz(-4, 4), ya = r.ent(-6, 6), p = ya - m * xa;
      if (p === p0) return parallele(r);
      return {
        enonce: T`Détermine l'équation réduite de la droite parallèle à $d : y=${affine(m, p0)}$ passant par $${ptT("A", xa, ya)}$.`,
        attendu: E(affine(m, p), "developpee", [er(affine(m, p0), T`C'est la droite $d$ elle-même : elle ne passe pas par $A$.`), er(texPoly({ 1: Q(-1, m), 0: qAdd(Q(ya), Q(xa, m)) }), "Des droites parallèles ont la même pente (pas des pentes « inverses »).")], { prefixe: "y=" }),
        indices: [T`Même pente que $d$ : $m=${m}$.`, T`$p=y_A-m\,x_A$.`],
        correction: T`Pente $${m}$, et $p=${ya}-${par(m)}\times${par(xa)}=${p}$ : $y=${affine(m, p)}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 31. Équations cartésiennes */
{
  id: "cartesiennes", num: 31, titre: "Équation cartésienne et vecteur directeur", court: "Équations cartésiennes",
  bo: "Vecteur directeur d'une droite ; équation cartésienne ; déterminer un vecteur directeur ou la pente d'une droite donnée par une équation ; établir que trois points sont alignés.",
  prerequis: ["colinearite", "droites"],
  fiche: {
    essentiel: [
      T`Toute droite a une équation <strong>cartésienne</strong> $ax+by+c=0$ (avec $a$ et $b$ non tous deux nuls).`,
      T`Le vecteur $\vec u(-b\,;a)$ est un <strong>vecteur directeur</strong> de cette droite ; tout vecteur colinéaire à $\vec u$ (non nul) aussi.`,
      T`Si $b\neq0$, on retrouve l'équation réduite : $y=-\frac{a}{b}x-\frac{c}{b}$, de pente $-\frac ab$.`,
      T`Un point $M(x\,;y)$ est sur la droite si et seulement si ses coordonnées vérifient l'équation.`
    ],
    methode: [
      T`Droite passant par $A$ et dirigée par $\vec u$ : $M(x\,;y)$ est sur la droite si et seulement si $\det(\overrightarrow{AM},\vec u)=0$.`,
      T`Ou plus vite : avec $\vec u(-b\,;a)$, l'équation est $ax+by+c=0$ ; on trouve $c$ en remplaçant par les coordonnées de $A$.`,
      "Pour tester un point, remplace x et y dans l'équation et regarde si on obtient 0."
    ],
    piege: T`Pour $2x-3y+1=0$, un vecteur directeur est $(3\,;2)$ et non $(2\,;-3)$ : c'est $(-b\,;a)$.`
  },
  exemple: {
    enonce: T`Déterminer une équation cartésienne de la droite passant par $A(1\,;2)$ et de vecteur directeur $\vec u(3\,;-1)$.`,
    etapes: [
      T`$\vec u(-b\,;a)=(3\,;-1)$ : on prend $a=-1$ et $b=-3$. L'équation est $-x-3y+c=0$.`,
      T`$A$ est sur la droite : $-1-3\times2+c=0$, donc $c=7$.`,
      T`Une équation est $-x-3y+7=0$ (ou $x+3y-7=0$).`
    ]
  },
  guide(r) {
    const a = r.nz(-4, 4), b = r.nz(-4, 4), xa = r.ent(-4, 4), ya = r.ent(-4, 4), c = -(a * xa + b * ya);
    return {
      enonce: T`On cherche une équation de la droite passant par $${ptT("A", xa, ya)}$ et de vecteur directeur $\vec u(${-b}\,;${a})$, sous la forme $${affine(a, 0)}${b > 0 ? "+" : ""}${texPoly({ 1: Q(b) }, "y")}+c=0$.`,
      etapes: [
        { consigne: T`On remplace $x$ et $y$ par les coordonnées de $A$. Que vaut $${a}\times${par(xa)}+${par(b)}\times${par(ya)}$ ?`, attendu: N(String(a * xa + b * ya)), indice: "Calcule chaque produit, puis additionne." },
        { consigne: "Déduis-en c.", attendu: N(String(c), "fini", c !== 0 ? [er(String(-c), T`On veut que le total fasse 0 : $c$ est l'opposé du nombre trouvé.`)] : [], { prefixe: "c=" }), indice: "Le total doit faire 0." }
      ]
    };
  },
  exos: [
    function vecteurDirecteur(r) {
      const a = r.nz(-5, 5), b = r.nz(-5, 5), c = r.ent(-6, 6), k = r.choix([1, 2, -1]);
      if (Math.abs(a) === Math.abs(b)) return vecteurDirecteur(r);
      const eq = T`${affine(a, 0)}${b > 0 ? "+" : ""}${texPoly({ 1: Q(b) }, "y")}${c ? (c > 0 ? "+" : "") + c : ""}=0`;
      const v = (x, y) => T`$(${x}\,;${y})$`, bon = v(-b * k, a * k);
      const pieges = [[a, b, "On ne lit pas directement (a ; b) dans l'équation : un vecteur directeur est (−b ; a)."], [b, a, "Attention au signe : c'est (−b ; a)."], [-a, b, "Le vecteur directeur est (−b ; a) : on échange les coefficients et on change le signe du premier."], [a, -b, "Le vecteur directeur est (−b ; a)."]]
        .filter(([x, y]) => x * a + y * b !== 0);       // on écarte les vecteurs colinéaires au bon
      const vus = new Set([bon]), faux = [];
      for (const [x, y, m] of pieges) { const t = v(x, y); if (!vus.has(t)) { vus.add(t); faux.push([t, m]); } }
      return {
        enonce: T`Lequel de ces vecteurs est un vecteur directeur de la droite d'équation $${eq}$ ?`,
        attendu: qcm(r, bon, faux.slice(0, 3)),
        indices: [T`Pour $ax+by+c=0$, $\vec u(-b\,;a)$ est directeur.`, T`Ici $a=${a}$ et $b=${b}$.`],
        correction: T`$\vec u(-b\,;a)=(${-b}\,;${a})$ est directeur${k !== 1 ? `, et ${bon} aussi : il lui est colinéaire` : ""}.`
      };
    },
    function versReduite(r) {
      const a = r.nz(-6, 6), b = r.choix([1, 2, 3, -1, -2]), c = r.ent(-8, 8);
      const eq = T`${affine(a, 0)}${b > 0 ? "+" : ""}${texPoly({ 1: Q(b) }, "y")}${c ? (c > 0 ? "+" : "") + c : ""}=0`;
      const V = texPoly({ 1: Q(-a, b), 0: Q(-c, b) });
      return {
        enonce: T`Écris l'équation réduite de la droite d'équation cartésienne $${eq}$.`,
        attendu: E(V, "developpee", [er(texPoly({ 1: Q(a, b), 0: Q(c, b) }), "En isolant y, les autres termes changent de signe."), er(texPoly({ 1: Q(-a), 0: Q(-c) }), T`Il faut encore diviser par $${b}$.`)], { prefixe: "y=" }),
        indices: [T`Isole $${texPoly({ 1: Q(b) }, "y")}$ : $${texPoly({ 1: Q(b) }, "y")}=${texPoly({ 1: Q(-a), 0: Q(-c) })}$.`, ...(b === 1 ? [] : [T`Divise par $${b}$.`])],
        correction: T`$${texPoly({ 1: Q(b) }, "y")}=${texPoly({ 1: Q(-a), 0: Q(-c) })}$${b === 1 ? "" : T`, donc $y=${V}$`}.`
      };
    },
    function appartient(r) {
      const a = r.nz(-5, 5), b = r.nz(-5, 5), x = r.ent(-4, 4), y = r.ent(-4, 4), oui = r.oui(), c = -(a * x + b * y) + (oui ? 0 : r.choix([-1, 1, 2]));
      const eq = T`${affine(a, 0)}${b > 0 ? "+" : ""}${texPoly({ 1: Q(b) }, "y")}${c ? (c > 0 ? "+" : "") + c : ""}=0`, v = a * x + b * y + c;
      return {
        enonce: T`Le point $${ptT("M", x, y)}$ appartient-il à la droite d'équation $${eq}$ ?`,
        attendu: ouiNon(oui, oui ? "En remplaçant x et y, on obtient bien 0." : T`En remplaçant, on obtient $${v}$ et non 0.`),
        indices: [T`Remplace $x$ par $${x}$ et $y$ par $${y}$.`],
        correction: T`$${a}\times${par(x)}+${par(b)}\times${par(y)}${c ? (c > 0 ? "+" : "") + c : ""}=${v}$ : ${oui ? "oui" : "non"}.`
      };
    },
    function trouverC(r) {
      const a = r.nz(-5, 5), b = r.nz(-5, 5), xa = r.ent(-5, 5), ya = r.ent(-5, 5), c = -(a * xa + b * ya);
      return {
        enonce: T`La droite d'équation $${affine(a, 0)}${b > 0 ? "+" : ""}${texPoly({ 1: Q(b) }, "y")}+c=0$ passe par $${ptT("A", xa, ya)}$. Calcule $c$.`,
        attendu: N(String(c), "fini", c !== 0 ? [er(String(-c), T`Le total doit faire 0 : $c$ est l'opposé de $ax_A+by_A$.`)] : [], { prefixe: "c=" }),
        indices: [T`$${a}\times${par(xa)}+${par(b)}\times${par(ya)}+c=0$.`],
        correction: T`$${a * xa}+${par(b * ya)}+c=0$, donc $c=${c}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 32. Intersection et systèmes */
{
  id: "intersection", num: 32, titre: "Droites sécantes, intersection, systèmes", court: "Intersection",
  bo: "Déterminer si deux droites sont parallèles ou sécantes ; déterminer le point d'intersection de deux droites sécantes ; résoudre un système de deux équations à deux inconnues.",
  prerequis: ["droites", "equations"],
  fiche: {
    essentiel: [
      T`Deux droites $y=mx+p$ et $y=m'x+p'$ sont <strong>parallèles</strong> si $m=m'$ (confondues si en plus $p=p'$), <strong>sécantes</strong> sinon.`,
      T`Le point d'intersection vérifie les deux équations : on résout $mx+p=m'x+p'$, puis on calcule $y$.`,
      "Un système de deux équations à deux inconnues se résout par substitution ou par combinaison.",
      "Sa solution est un couple (x ; y), qui vérifie les deux équations à la fois."
    ],
    methode: [
      "Substitution : isole une inconnue dans une équation et remplace-la dans l'autre.",
      "Combinaison : multiplie les équations pour qu'une inconnue disparaisse en les ajoutant ou en les soustrayant.",
      "Vérifie le couple trouvé dans les DEUX équations."
    ],
    piege: "Trouver x ne suffit pas : la solution d'un système (ou le point d'intersection) est un couple (x ; y)."
  },
  exemple: {
    enonce: T`Résoudre le système $\begin{cases}x+y=7\\ 2x-y=2\end{cases}$`,
    etapes: [
      T`En additionnant les deux équations, $y$ disparaît : $3x=9$, donc $x=3$.`,
      T`On remplace dans la première : $3+y=7$, donc $y=4$.`,
      T`Vérification : $2\times3-4=2$. La solution est $(3\,;4)$.`
    ]
  },
  guide(r) {
    const m = r.nz(-3, 3), mp = r.hors(-3, 3, [m, 0]), x = r.ent(-3, 3), y = r.ent(-5, 5), p = y - m * x, pp = y - mp * x;
    return {
      enonce: T`On cherche le point d'intersection des droites $d : y=${affine(m, p)}$ et $d' : y=${affine(mp, pp)}$.`,
      etapes: [
        { consigne: "Les droites sont-elles sécantes ?", attendu: ouiNon(true, "Les pentes sont différentes : les droites sont sécantes."), indice: "Compare les pentes." },
        { consigne: T`Résous $${affine(m, p)}=${affine(mp, pp)}$.`, attendu: N(String(x), "fini", [], { prefixe: "x=" }), indice: T`Regroupe les $x$ : $${affine(m - mp, 0)}=${pp - p}$.` },
        { consigne: "Donne les coordonnées du point d'intersection.", attendu: C(cpl(x, y), [], { prefixe: "I" }), indice: T`Calcule $y$ avec l'une des deux équations, pour $x=${x}$.` }
      ]
    };
  },
  exos: [
    function position(r) {
      const m = r.nz(-4, 4), p = r.ent(-5, 5), k = r.ent(0, 2), mp = k === 2 ? r.hors(-4, 4, [m, 0]) : m, pp = k === 0 ? r.hors(-5, 5, [p]) : k === 1 ? p : r.ent(-5, 5);
      const bonne = k === 0 ? "Parallèles (distinctes)" : k === 1 ? "Confondues" : "Sécantes";
      const eq2 = k === 1 ? T`2y=${affine(2 * m, 2 * p)}` : T`y=${affine(mp, pp)}`;
      return {
        enonce: T`Quelle est la position relative des droites $d : y=${affine(m, p)}$ et $d' : ${eq2}$ ?`,
        attendu: qcm(r, bonne, ["Parallèles (distinctes)", "Confondues", "Sécantes"].filter(c => c !== bonne).map(c => [c, k === 2 ? "Les pentes sont différentes : les droites sont sécantes." : k === 0 ? "Même pente mais ordonnées à l'origine différentes : parallèles distinctes." : "En isolant y dans d', on retrouve exactement l'équation de d."])),
        indices: ["Compare les pentes, puis les ordonnées à l'origine.", k === 1 ? "Divise par 2 l'équation de d'." : "Pentes égales : parallèles ; sinon sécantes."],
        correction: k === 2 ? T`$${m}\neq${mp}$ : sécantes.` : k === 0 ? T`Même pente $${m}$, $${p}\neq${pp}$ : parallèles distinctes.` : T`$d'$ s'écrit aussi $y=${affine(m, p)}$ : confondues.`
      };
    },
    function pointIntersection(r) {
      const m = r.nz(-4, 4), mp = r.hors(-4, 4, [m, 0]), x = r.ent(-4, 4), y = r.ent(-6, 6), p = y - m * x, pp = y - mp * x;
      return {
        enonce: T`Calcule les coordonnées du point d'intersection $I$ des droites $d : y=${affine(m, p)}$ et $d' : y=${affine(mp, pp)}$.`,
        attendu: C(cpl(x, y), [er(cpl(y, x), "L'abscisse d'abord, l'ordonnée ensuite.")], { prefixe: "I" }),
        indices: [T`Résous $${affine(m, p)}=${affine(mp, pp)}$.`, T`$x=${x}$ : calcule $y$.`],
        correction: T`$${affine(m - mp, 0)}=${pp - p}$ donne $x=${x}$, puis $y=${m}\times${par(x)}+${par(p)}=${y}$ : $I${coupleT(x, y)}$.`
      };
    },
    function systeme(r) {
      const x = r.ent(-5, 6), y = r.ent(-5, 6), a = r.nz(-3, 3), b = r.nz(-3, 3), c = r.nz(-3, 3), d = r.nz(-3, 3);
      if (a * d - b * c === 0) return systeme(r);
      const l = (u, v, w) => `${affine(u, 0)}${v > 0 ? "+" : ""}${texPoly({ 1: Q(v) }, "y")}=${w}`;
      return {
        enonce: T`Résous le système $\begin{cases}${l(a, b, a * x + b * y)}\\ ${l(c, d, c * x + d * y)}\end{cases}$`,
        attendu: C(cpl(x, y), [er(cpl(y, x), "Le couple s'écrit (x ; y) : x d'abord.")], { prefixe: T`(x\,;y)=` }),
        indices: ["Par combinaison : multiplie une équation pour faire disparaître x ou y.", "Vérifie ton couple dans les deux équations."],
        correction: T`On élimine $y$ : $${d}$ fois la première équation, moins $${b}$ fois la seconde. On obtient ${a * d - b * c === 1 ? "" : T`$${affine(a * d - b * c, 0)}=${(a * d - b * c) * x}$, donc `}$x=${x}$, et la première équation donne $y=${y}$. La solution est $${coupleT(x, y)}$ : $${a}\times${par(x)}+${par(b)}\times${par(y)}=${a * x + b * y}$ et $${c}\times${par(x)}+${par(d)}\times${par(y)}=${c * x + d * y}$.`
      };
    },
    function probleme(r) {
      const [s1, p1n, d1, s2, p2n, d2] = r.choix([["cahier", "cahiers", "d'un cahier", "stylo", "stylos", "d'un stylo"], ["place adulte", "places adultes", "d'une place adulte", "place enfant", "places enfants", "d'une place enfant"], ["croissant", "croissants", "d'un croissant", "pain au chocolat", "pains au chocolat", "d'un pain au chocolat"]]);
      const p1 = r.ent(2, 9) / 2, p2 = r.ent(1, 7) / 2, a = r.ent(2, 4), b = r.ent(1, 3), c = r.ent(1, 2), d = r.ent(2, 5);
      if (a * d - b * c === 0 || p1 === p2) return probleme(r);
      const f = v => String(v).replace(".", ","), fm = v => f(v).replace(",", "{,}"), nb = (n, sg, pl) => `${n} ${n > 1 ? pl : sg}`;
      return {
        enonce: `${nb(a, s1, p1n)} et ${nb(b, s2, p2n)} coûtent ${f(a * p1 + b * p2)} € ; ${nb(c, s1, p1n)} et ${nb(d, s2, p2n)} coûtent ${f(c * p1 + d * p2)} €. Donne le prix ${d1} (x) et celui ${d2} (y), en euros.`,
        attendu: C(`${fm(p1)};${fm(p2)}`, [er(`${fm(p2)};${fm(p1)}`, `Dans l'ordre : d'abord le prix ${d1}, puis celui ${d2}.`)], { prefixe: T`(x\,;y)=` }),
        indices: [T`$${texPoly({ 1: Q(a) })}+${texPoly({ 1: Q(b) }, "y")}=${fm(a * p1 + b * p2)}$.`, "Écris la seconde équation, puis résous le système."],
        correction: T`$\begin{cases}${texPoly({ 1: Q(a) })}+${texPoly({ 1: Q(b) }, "y")}=${fm(a * p1 + b * p2)}\\ ${texPoly({ 1: Q(c) })}+${texPoly({ 1: Q(d) }, "y")}=${fm(c * p1 + d * p2)}\end{cases}$ On élimine $y$ : ${d} fois la première équation, moins ${b} fois la seconde. On obtient ${a * d - b * c === 1 ? "" : T`$${affine(a * d - b * c, 0)}=${fm((a * d - b * c) * p1)}$, donc `}$x=${fm(p1)}$, et la première équation donne $y=${fm(p2)}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
}
);
