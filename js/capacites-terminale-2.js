"use strict";
/* Terminale : géométrie dans l'espace et probabilités (spécialité), maths expertes (complexes, arithmétique,
   graphes et matrices), maths complémentaires (lois à densité, ajustement exponentiel). Le programme de maths
   expertes n'a pas été réécrit en 2026 : celui de 2020 reste en vigueur. */

const NU = (valeur, erreurs = [], extra = {}) => ({ type: "nuplet", valeur, erreurs, ...extra });
const CX = (valeur, erreurs = [], extra = {}) => ({ type: "complexe", valeur, erreurs, ...extra });
const vec3 = (nom, x, y, z) => T`\vec{${nom}}\begin{pmatrix}${x}\\${y}\\${z}\end{pmatrix}`;
const pt3 = (nom, x, y, z) => T`${nom}(${x}\,;${y}\,;${z})`;
const trip = (x, y, z) => `${x};${y};${z}`;
/* a + bi en LaTeX */
const cT = (a, b) => { if (!b) return String(a); const im = b === 1 ? "i" : b === -1 ? "-i" : `${b}i`; return a ? `${a}${b > 0 ? "+" : ""}${im}` : im; };
const matT = (m, c = 2) => texMatrice(m.join(";"), c);
const mulM = (A, B) => [A[0] * B[0] + A[1] * B[2], A[0] * B[1] + A[1] * B[3], A[2] * B[0] + A[3] * B[2], A[2] * B[1] + A[3] * B[3]];
const pgcdT = (a, b) => b ? pgcdT(b, a % b) : Math.abs(a);
/* i·θ dans un exposant, θ en LaTeX : « i\frac{\pi}{4} », « -i\frac{\pi}{4} » (et non « i-\frac{\pi}{4} »). */
/* « papier » : nombre d'exercices de la fiche dans les livrets (4 par défaut). */
/* Plan de vecteur normal n (norme entière), point A hors du plan, projeté orthogonal H = A + t n ; M : point courant de la droite (AH). */
function planEtProjete(r) {
  const [a, b, c] = r.choix([[1, 2, 2], [2, 1, 2], [2, 2, 1], [2, 3, 6], [3, 2, 6]]), n = [a, b * r.choix([1, -1]), c * r.choix([1, -1])], nn = a * a + b * b + c * c, t = nn > 9 ? r.choix([1, -1]) : r.nz(-2, 2);
  let H, A; do { H = [r.ent(-3, 3), r.ent(-3, 3), r.ent(-3, 3)]; A = H.map((h, i) => h - t * n[i]); } while (A.some(x => !x) || H.every(x => !x));
  const d = -n.reduce((x, k, i) => x + k * H[i], 0), m = (k, l) => `${k < 0 ? "-" : "+"}${Math.abs(k) === 1 ? "" : Math.abs(k)}${l}`;
  return { n, nn, t, H, A, eq: (m(n[0], "x") + m(n[1], "y") + m(n[2], "z")).slice(1) + (d ? (d < 0 ? d : "+" + d) : ""), M: A.map((x, i) => x + m(n[i], "t")).join("\\,;") };
}
/* Situations de loi géométrique : un texte et la probabilité de succès. */
const tirageGeo = r => r.choix([
  ["On lance un dé équilibré à six faces ; obtenir un six est un succès.", Q(1, 6)],
  ["Dans une loterie, un ticket sur cinq est gagnant ; on achète des tickets un par un, et un ticket gagnant est un succès.", Q(1, 5)],
  ["Une joueuse réussit un tir avec la probabilité $0{,}4$, les tirs étant indépendants ; un tir réussi est un succès.", Q(2, 5)],
  ["On tire une boule dans une urne qui contient 1 boule rouge et 3 boules noires, puis on la remet ; tirer la rouge est un succès.", Q(1, 4)],
  ["Un standard téléphonique répond à un appel avec la probabilité $0{,}2$, les appels étant indépendants ; une réponse est un succès.", Q(1, 5)],
  ["On lance deux pièces équilibrées ; obtenir deux « pile » est un succès.", Q(1, 4)]]);
const iTh = th => th[0] === "-" ? "-i" + th.slice(1) : "i" + th;
/* Divisions successives de l'algorithme d'Euclide, en toutes lettres. */
const euclide = (x, y) => { const l = []; while (y) { l.push(T`$${x}=${y}\times${Math.floor(x / y)}+${x % y}$`); [x, y] = [y, x % y]; } return l.join(", "); };
const modP = (a, m) => ((a % m) + m) % m;

/* Exercices de capacités partagées qui sortent du programme de maths complémentaires (annexe du BO n° 14 du 2 avril 2026) :
   ni intégration par parties, ni convergence monotone, ni croissances comparées. Lu par app.js (exosPour) et tools/livrets.js. */
const HORS_COMPLEMENTAIRES = { "integrales": ["parParties"], "limites-suites": ["convergenceMonotone"], "limites-fonctions": ["croissances"] };
DOMAINES.push(
  { id: "t-espace", niveau: "Terminale", titre: "Géométrie dans l'espace", resume: "Vecteurs, droites et plans de l'espace, représentation paramétrique, produit scalaire, équation cartésienne d'un plan.", capacites: ["vecteurs-espace", "plans-espace"] },
  { id: "t-probas", niveau: "Terminale", titre: "Dénombrement et probabilités", resume: "Dénombrer listes et combinaisons, loi binomiale, somme de variables aléatoires, inégalité de Bienaymé-Tchebychev.", capacites: ["denombrement", "loi-binomiale", "somme-va"] },
  { id: "x-complexes", niveau: "Maths expertes", titre: "Nombres complexes", resume: "Forme algébrique, conjugué, module et argument, forme exponentielle, équations du second degré.", capacites: ["complexes-algebrique", "complexes-module", "complexes-equations"] },
  { id: "x-arithmetique", niveau: "Maths expertes", titre: "Arithmétique", resume: "Division euclidienne et congruences, PGCD et Bézout, nombres premiers, petit théorème de Fermat.", capacites: ["congruences", "pgcd-bezout", "premiers"] },
  { id: "x-graphes", niveau: "Maths expertes", titre: "Graphes et matrices", resume: "Calcul matriciel, matrice d'adjacence et nombre de chemins, chaînes de Markov et état stable.", capacites: ["matrices", "graphes", "markov"] },
  { id: "c-suites", niveau: "Maths complémentaires", titre: "Suites et modèles", resume: "Croissance linéaire et exponentielle, limites de suites.", capacites: ["suites-modeles", "limites-suites"] },
  { id: "c-fonctions", niveau: "Maths complémentaires", titre: "Fonctions : limites, logarithme, convexité", resume: "Limites et asymptotes, valeurs intermédiaires, logarithme, dérivée d'une composée, convexité.", capacites: ["limites-fonctions", "continuite-tvi", "logarithme", "derivee-composee", "convexite"] },
  { id: "c-integrales", niveau: "Maths complémentaires", titre: "Intégration et équations différentielles", resume: "Primitives, équations y′ = ay + b, intégrales et valeur moyenne.", capacites: ["primitives", "equations-diff", "integrales"] },
  { id: "c-probas", niveau: "Maths complémentaires", titre: "Lois de probabilité", resume: "Loi binomiale, loi uniforme discrète, loi géométrique, lois à densité : uniforme et exponentielle.", capacites: ["loi-binomiale", "lois-discretes", "lois-densite"] },
  { id: "c-stats", niveau: "Maths complémentaires", titre: "Statistique à deux variables", resume: "Ajustement affine, ajustement exponentiel par changement de variable.", capacites: ["ajustement-affine", "ajustement-exponentiel"] }
);

CAPACITES.push(
/* ===================================================================== 73. Vecteurs de l'espace */
{
  id: "vecteurs-espace", num: 73, papier: 5, titre: "Vecteurs, droites et plans de l'espace", court: "Vecteurs de l'espace",
  bo: "Vecteurs de l'espace, combinaisons linéaires, colinéarité, coplanarité. Repère de l'espace, coordonnées. Représentation paramétrique d'une droite.",
  prerequis: ["vecteurs", "colinearite"],
  fiche: {
    essentiel: [
      T`Dans un repère de l'espace, $\overrightarrow{AB}\begin{pmatrix}x_B-x_A\\y_B-y_A\\z_B-z_A\end{pmatrix}$ et le milieu de $[AB]$ a pour coordonnées les moyennes de celles de $A$ et $B$.`,
      T`Deux vecteurs non nuls $\vec u$ et $\vec v$ sont colinéaires s'il existe un réel $k$ tel que $\vec v=k\vec u$ : leurs coordonnées sont proportionnelles.`,
      T`Trois vecteurs sont <strong>coplanaires</strong> si l'un d'eux est combinaison linéaire des deux autres, par exemple $\vec w=a\vec u+b\vec v$.`,
      T`La droite passant par $A$ et dirigée par $\vec u$ a pour <strong>représentation paramétrique</strong> $x=x_A+ta$, $y=y_A+tb$, $z=z_A+tc$, $t\in\mathbb{R}$.`
    ],
    methode: ["Toujours « arrivée moins départ » pour les coordonnées d'un vecteur.", "Colinéarité : calcule le rapport sur une coordonnée non nulle, puis vérifie les deux autres.", "Point d'une droite paramétrée : remplace t par sa valeur ; appartenance : cherche t avec une équation, vérifie les deux autres."],
    piege: "Deux coordonnées proportionnelles ne suffisent pas : il faut que les trois le soient avec le même coefficient."
  },
  exemple: { enonce: T`$A(1\,;0\,;2)$, $B(3\,;-1\,;5)$. Représentation paramétrique de $(AB)$.`, etapes: [T`$\overrightarrow{AB}\begin{pmatrix}2\\-1\\3\end{pmatrix}$.`, T`$x=1+2t$, $y=-t$, $z=2+3t$.`, T`$t=1$ redonne bien $B$.`] },
  guide(r) {
    const A = [r.ent(-4, 4), r.ent(-4, 4), r.ent(-4, 4)], u = [r.nz(-3, 3), r.ent(-3, 3), r.nz(-3, 3)], t = r.nz(-3, 3), B = A.map((a, i) => a + u[i]);
    return {
      enonce: T`On donne $${pt3("A", ...A)}$ et $${pt3("B", ...B)}$.`,
      etapes: [
        { consigne: T`Coordonnées de $\overrightarrow{AB}$ ?`, attendu: NU(trip(...u), [er(trip(...u.map(x => -x)), "C'est B moins A : arrivée moins départ.")]), indice: T`$x_B-x_A$, $y_B-y_A$, $z_B-z_A$` },
        { consigne: T`Avec la représentation $x=${affine(u[0], A[0], "t")}$, $y=${affine(u[1], A[1], "t")}$, $z=${affine(u[2], A[2], "t")}$, quel point obtient-on pour $t=${t}$ ?`, attendu: NU(trip(...A.map((a, i) => a + t * u[i]))), indice: T`Remplace $t$ par $${t}$.` }
      ]
    };
  },
  exos: [
    function coordonnees(r) {
      const A = [r.ent(-6, 6), r.ent(-6, 6), r.ent(-6, 6)], B = [r.ent(-6, 6), r.ent(-6, 6), r.ent(-6, 6)];
      return {
        enonce: T`Donne les coordonnées de $\overrightarrow{AB}$ avec $${pt3("A", ...A)}$ et $${pt3("B", ...B)}$.`,
        attendu: NU(trip(...B.map((b, i) => b - A[i])), [er(trip(...A.map((a, i) => a - B[i])), "C'est B moins A, pas A moins B.")], { prefixe: T`\overrightarrow{AB}` }),
        indices: ["Arrivée moins départ, coordonnée par coordonnée."], correction: T`$\overrightarrow{AB}\begin{pmatrix}${B[0] - A[0]}\\${B[1] - A[1]}\\${B[2] - A[2]}\end{pmatrix}$`
      };
    },
    function milieu(r) {
      const A = [r.ent(-6, 6), r.ent(-6, 6), r.ent(-6, 6)], B = A.map(a => a + 2 * r.ent(-3, 3)), M = A.map((a, i) => (a + B[i]) / 2);
      return {
        enonce: T`Donne les coordonnées du milieu $I$ de $[AB]$, avec $${pt3("A", ...A)}$ et $${pt3("B", ...B)}$.`,
        attendu: NU(trip(...M), [er(trip(...B.map((b, i) => b - A[i])), "Ça, ce sont les coordonnées du vecteur : le milieu est la moyenne.")], { prefixe: "I" }),
        indices: [T`$x_I=\frac{x_A+x_B}{2}$, de même pour $y$ et $z$.`], correction: T`$I(${M[0]}\,;${M[1]}\,;${M[2]})$`
      };
    },
    function colineaires(r) {
      const u = [r.nz(-3, 3), r.nz(-3, 3), r.nz(-3, 3)], k = r.choix([2, -2, 3, -1]), oui = r.oui(), v = u.map(x => x * k);
      if (!oui) v[r.ent(0, 2)] += r.choix([1, -1]);
      return {
        enonce: T`Les vecteurs $${vec3("u", ...u)}$ et $${vec3("v", ...v)}$ sont-ils colinéaires ?`,
        attendu: ouiNon(oui, oui ? T`$\vec v=${k}\vec u$ : les trois coordonnées sont proportionnelles.` : "Le rapport n'est pas le même pour les trois coordonnées."),
        indices: ["Calcule le rapport v ÷ u pour chaque coordonnée."], correction: oui ? T`$\vec v=${k}\vec u$ : colinéaires.` : "Les rapports diffèrent : pas colinéaires."
      };
    },
    function parametrique(r) {
      const A = [r.ent(-4, 4), r.ent(-4, 4), r.ent(-4, 4)], u = [r.nz(-3, 3), r.nz(-3, 3), r.ent(-3, 3)], t = r.nz(-3, 3);
      const ligne = (a, b, l) => T`${l}=${a || ""}${b < 0 ? "-" : a ? "+" : ""}${Math.abs(b) === 1 ? "" : Math.abs(b)}t`;
      return {
        enonce: T`La droite $d$ a pour représentation paramétrique $${ligne(A[0], u[0], "x")}$, $${u[1] ? ligne(A[1], u[1], "y") : T`y=${A[1]}`}$, $${u[2] ? ligne(A[2], u[2], "z") : T`z=${A[2]}`}$. Donne le point de $d$ obtenu pour $t=${t}$.`,
        attendu: NU(trip(...A.map((a, i) => a + t * u[i]))),
        indices: [T`Remplace $t$ par $${t}$ dans les trois lignes.`], correction: T`$(${A.map((a, i) => a + t * u[i]).join("\\,;")})$`
      };
    },
    function coplanaires(r) {
      const p = r.nz(-3, 3), q = r.nz(-3, 3), a = r.nz(-3, 3); let b; do b = r.nz(-3, 3); while (b === a);
      const u = [1, 0, p], v = [0, 1, q], w = [a, b, a * p + b * q];
      return {
        enonce: T`On donne $${vec3("u", ...u)}$, $${vec3("v", ...v)}$ et $${vec3("w", ...w)}$. Trouve les réels $a$ et $b$ tels que $\vec w=a\vec u+b\vec v$ (donne $a$ puis $b$).`,
        attendu: NU(`${a};${b}`, [er(`${b};${a}`, T`Donne $a$, le coefficient de $\vec u$, puis $b$, celui de $\vec v$.`)]),
        indices: [T`Les deux premières coordonnées donnent $a$ et $b$ ; vérifie avec la troisième.`],
        correction: T`Première coordonnée : $a=${a}$. Deuxième : $b=${b}$. Troisième, pour vérifier : $${a}\times${par(p)}+${par(b)}\times${par(q)}=${w[2]}$. $\vec w$ est combinaison linéaire de $\vec u$ et $\vec v$ : les trois vecteurs sont coplanaires.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 74. Plans de l'espace */
{
  id: "plans-espace", num: 74, papier: 6, titre: "Produit scalaire et plans de l'espace", court: "Plans",
  bo: "Produit scalaire dans l'espace, orthogonalité. Vecteur normal à un plan ; équation cartésienne ax + by + cz + d = 0. Projeté orthogonal, distance d'un point à un plan.",
  prerequis: ["vecteurs-espace", "produit-scalaire"],
  fiche: {
    essentiel: [
      T`En repère orthonormé : $\vec u\cdot\vec v=xx'+yy'+zz'$ et $\|\vec u\|=\sqrt{x^2+y^2+z^2}$.`,
      T`Un plan de vecteur normal $\vec n\begin{pmatrix}a\\b\\c\end{pmatrix}$ a une équation $ax+by+cz+d=0$ ; on trouve $d$ avec un point du plan.`,
      "Une droite est orthogonale à un plan si son vecteur directeur est colinéaire à un vecteur normal du plan.",
      T`Le <strong>projeté orthogonal</strong> $H$ de $A$ sur un plan est le point où la droite passant par $A$ et dirigée par $\vec n$ coupe ce plan. La <strong>distance</strong> de $A$ au plan est $AH$.`
    ],
    methode: ["Produit scalaire nul ⟺ vecteurs orthogonaux.", "Équation de plan : écris ax + by + cz + d = 0 avec n, puis remplace par le point.", "Appartenance : remplace les coordonnées du point dans l'équation."],
    piege: T`$\|\vec u\|=\sqrt{x^2+y^2+z^2}$, pas $x+y+z$ ni $\sqrt{x+y+z}$.`
  },
  exemple: { enonce: T`Plan passant par $A(1\,;2\,;-1)$, de vecteur normal $\vec n(2\,;-1\,;3)$.`, etapes: [T`$2x-y+3z+d=0$.`, T`$2-2-3+d=0$ donc $d=3$.`, T`$2x-y+3z+3=0$.`] },
  guide(r) {
    const n = [r.nz(-3, 3), r.nz(-3, 3), r.nz(-3, 3)], A = [r.ent(-4, 4), r.ent(-4, 4), r.ent(-4, 4)], s = n.reduce((t, c, i) => t + c * A[i], 0);
    return {
      enonce: T`On cherche l'équation du plan passant par $${pt3("A", ...A)}$ de vecteur normal $${vec3("n", ...n)}$, sous la forme $ax+by+cz+d=0$.`,
      etapes: [
        { consigne: T`Calcule $${n[0]}\times x_A+${par(n[1])}\times y_A+${par(n[2])}\times z_A$.`, attendu: N(String(s)), indice: T`$${n[0]}\times${par(A[0])}+${par(n[1])}\times${par(A[1])}+${par(n[2])}\times${par(A[2])}$` },
        { consigne: "Que vaut d ?", attendu: N(String(-s), "fini", s ? [er(String(s), "La somme doit être nulle : d est l'opposé.")] : [], { prefixe: "d=" }), indice: T`$${s}+d=0$` }
      ]
    };
  },
  exos: [
    function produitScalaire(r) {
      const u = [r.ent(-5, 5), r.ent(-5, 5), r.ent(-5, 5)], v = [r.ent(-5, 5), r.ent(-5, 5), r.ent(-5, 5)], ps = u.reduce((t, c, i) => t + c * v[i], 0);
      return {
        enonce: T`Calcule $\vec u\cdot\vec v$ avec $${vec3("u", ...u)}$ et $${vec3("v", ...v)}$ (repère orthonormé).`,
        attendu: N(String(ps), "fini", [er(String(u[0] * v[0] + u[1] * v[1]), "Il y a trois coordonnées : n'oublie pas zz'.")].filter(e => e.valeur !== String(ps))),
        indices: [T`$xx'+yy'+zz'$`], correction: T`$${u.map((c, i) => `${par(c)}\\times${par(v[i])}`).join("+")}=${ps}$`
      };
    },
    function norme(r) {
      const [a, b, c, d] = r.choix([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11], [4, 4, 7, 9], [0, 3, 4, 5]]), sg = () => r.choix([1, -1]), u = [a * sg(), b * sg(), c * sg()];
      return {
        enonce: T`Calcule la norme de $${vec3("u", ...u)}$ (repère orthonormé).`,
        attendu: RE(String(d), [er(String(d * d), T`Ça, c'est $\|\vec u\|^2$ : prends la racine carrée.`)]),
        indices: [T`$\|\vec u\|=\sqrt{x^2+y^2+z^2}$`], correction: T`$\sqrt{${a * a}+${b * b}+${c * c}}=\sqrt{${d * d}}=${d}$`
      };
    },
    function equationPlan(r) {
      const n = [r.nz(-4, 4), r.nz(-4, 4), r.nz(-4, 4)], A = [r.ent(-4, 4), r.ent(-4, 4), r.ent(-4, 4)], s = n.reduce((t, c, i) => t + c * A[i], 0);
      return {
        enonce: T`Le plan $\mathcal{P}$ passe par $${pt3("A", ...A)}$ et a pour vecteur normal $${vec3("n", ...n)}$. Il a une équation $${texPoly({ 1: n[0] })}${n[1] < 0 ? "-" : "+"}${Math.abs(n[1]) === 1 ? "" : Math.abs(n[1])}y${n[2] < 0 ? "-" : "+"}${Math.abs(n[2]) === 1 ? "" : Math.abs(n[2])}z+d=0$ : que vaut $d$ ?`,
        attendu: N(String(-s), "fini", s ? [er(String(s), "d est l'opposé de la somme obtenue avec A.")] : [], { prefixe: "d=" }),
        indices: ["Remplace x, y et z par les coordonnées de A."], correction: T`$${s}+d=0$ donc $d=${-s}$.`
      };
    },
    function orthogonaux(r) {
      const u = [r.nz(-4, 4), r.nz(-4, 4), r.nz(-4, 4)], oui = r.oui();
      const v = [u[1], -u[0], 0]; if (!oui) v[2] = r.nz(-3, 3), v[0] += 1;
      const ps = u.reduce((t, c, i) => t + c * v[i], 0);
      if (!oui && ps === 0) return orthogonaux(r);
      return {
        enonce: T`Les vecteurs $${vec3("u", ...u)}$ et $${vec3("v", ...v)}$ sont-ils orthogonaux ?`,
        attendu: ouiNon(oui, T`$\vec u\cdot\vec v=${ps}$.`), indices: ["Orthogonaux ⟺ produit scalaire nul."], correction: T`$\vec u\cdot\vec v=${ps}$ : ${oui ? "orthogonaux" : "pas orthogonaux"}.`
      };
    },
    function projete(r) {
      const { n, A, H, t, nn, eq, M } = planEtProjete(r);
      return {
        enonce: T`Le plan $\mathcal{P}$ a pour équation $${eq}=0$. La droite passant par $${pt3("A", ...A)}$ et orthogonale à $\mathcal{P}$ coupe $\mathcal{P}$ au point $H$, projeté orthogonal de $A$. Donne les coordonnées de $H$.`,
        attendu: NU(H.join(";"), [er(A.map((a, i) => a - t * n[i]).join(";"), T`Vérifie le signe de $t$ : $H$ doit appartenir au plan.`)], { prefixe: "H" }),
        indices: [T`Un vecteur normal au plan dirige cette droite : ses points sont $M(${M})$.`, T`Remplace ces coordonnées dans l'équation du plan : tu trouves $t$.`],
        correction: T`Les points de la droite sont $M(${M})$. En remplaçant dans l'équation du plan : $${nn}t${t > 0 ? "-" : "+"}${Math.abs(nn * t)}=0$, donc $t=${t}$ et $H(${H.join("\\,;")})$.`
      };
    },
    function distancePlan(r) {
      const { A, H, t, nn, eq } = planEtProjete(r), D = Math.abs(t) * Math.sqrt(nn), AH = H.map((h, i) => h - A[i]);
      return {
        enonce: T`Le projeté orthogonal de $${pt3("A", ...A)}$ sur le plan $\mathcal{P}$ d'équation $${eq}=0$ est $${pt3("H", ...H)}$. Calcule la distance du point $A$ au plan $\mathcal{P}$ (repère orthonormé).`,
        attendu: RE(String(D), [er(String(D * D), T`Ça, c'est $AH^2$ : prends la racine carrée.`)]),
        indices: [T`La distance de $A$ au plan est la longueur $AH$.`],
        correction: T`$\overrightarrow{AH}\begin{pmatrix}${AH.join("\\\\")}\end{pmatrix}$, donc $AH=\sqrt{${AH.map(c => par(c) + "^2").join("+")}}=\sqrt{${D * D}}=${D}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 75. Dénombrement */
{
  id: "denombrement", num: 75, titre: "Dénombrer : listes, arrangements, combinaisons", court: "Dénombrement",
  bo: "Principe additif et multiplicatif. k-uplets (n^k), k-uplets d'éléments distincts, permutations (n!). Combinaisons, coefficient binomial (k parmi n), triangle de Pascal. Nombre de parties d'un ensemble.",
  prerequis: ["puissances"],
  fiche: {
    essentiel: [
      T`Nombre de <strong>k-uplets</strong> (listes ordonnées, répétitions permises) d'un ensemble à $n$ éléments : $n^k$.`,
      T`Nombre de k-uplets d'éléments <strong>distincts</strong> : $n(n-1)\cdots(n-k+1)=\frac{n!}{(n-k)!}$ ; permutations : $n!$.`,
      T`Nombre de <strong>combinaisons</strong> (parties à $k$ éléments, sans ordre) : $\binom nk=\frac{n!}{k!(n-k)!}$. Un ensemble à $n$ éléments a $2^n$ parties.`
    ],
    methode: ["L'ordre compte-t-il ? Les répétitions sont-elles possibles ? Ces deux questions donnent la formule.", T`Au clavier, $\binom{n}{k}$ et $n!$ sont dans l'onglet « e, ln, √, ∞ » ; tu peux aussi donner le nombre.`, T`$\binom n k=\binom n{n-k}$ et $\binom{n}{1}=n$.`],
    piege: "Un tirage simultané (une poignée) ne tient pas compte de l'ordre : ce sont des combinaisons."
  },
  exemple: { enonce: "Nombre de façons de choisir 3 délégués parmi 10 élèves.", etapes: ["L'ordre ne compte pas, pas de répétition : combinaisons.", T`$\binom{10}{3}=\frac{10\times9\times8}{3\times2\times1}$.`, T`$=120$.`] },
  guide(r) {
    const n = r.ent(6, 10), k = r.choix([2, 3]);
    return {
      enonce: `On choisit ${k} élèves parmi ${n} pour former un groupe (sans ordre).`,
      etapes: [
        { consigne: "L'ordre compte-t-il ?", attendu: ouiNon(false, "Un groupe ne dépend pas de l'ordre de choix."), indice: "Former un groupe ou établir un classement ?" },
        { consigne: "Combien de groupes possibles ?", attendu: N(String(binom(n, k)), "fini", [er(String(fact(n) / fact(n - k)), `Ça compte les choix ordonnés : divise par ${k}!.`)]), indice: T`$\binom{${n}}{${k}}$` }
      ]
    };
  },
  exos: [
    function listes(r) {
      const [txt, n, k] = r.choix([["Combien de codes à 4 chiffres (de 0 à 9) peut-on former ?", 10, 4], ["Combien de mots de 3 lettres (de A à Z, avec ou sans sens) peut-on écrire ?", 26, 3], ["On lance 5 fois une pièce. Combien de suites de résultats (pile ou face) sont possibles ?", 2, 5], ["On lance 3 dés à six faces, discernables. Combien de résultats possibles ?", 6, 3]]);
      return {
        enonce: txt, attendu: N(String(n ** k), "fini", [er(String(n * k), `Il y a ${k} positions avec ${n} choix chacune : on multiplie, ${n}^${k}.`), er(String(fact(n) / fact(n - k)), "Les répétitions sont permises ici.")].filter(e => e.valeur !== String(n ** k))),
        indices: ["Ordre important, répétitions permises : n^k."], correction: T`$${n}^{${k}}=${n ** k}$`
      };
    },
    function arrangements(r) {
      const [txt, n, k] = r.choix([["Une course compte 8 coureurs. Combien de podiums (or, argent, bronze) sont possibles ?", 8, 3], ["De combien de façons peut-on asseoir 5 personnes sur 5 chaises en ligne ?", 5, 5], ["On élit un président et un trésorier parmi 12 membres (deux personnes différentes). Combien de possibilités ?", 12, 2], ["Combien de codes à 4 chiffres tous différents peut-on former avec les chiffres de 1 à 9 ?", 9, 4]]);
      const v = fact(n) / fact(n - k);
      return {
        enonce: txt, attendu: N(String(v), "fini", [er(String(n ** k), "Les éléments choisis sont tous différents : pas de répétition."), ...(k < n ? [er(String(binom(n, k)), "L'ordre compte ici : ce ne sont pas des combinaisons.")] : [])]),
        indices: [T`Ordre important, sans répétition : $n(n-1)\cdots$, avec ${k} facteurs.`], correction: T`$${Array.from({ length: k }, (_, i) => n - i).join("\\times")}=${v}$`
      };
    },
    function combinaisons(r) {
      const n = r.ent(5, 12), k = r.ent(2, Math.min(4, n - 1));
      return {
        enonce: T`Calcule $\binom{${n}}{${k}}$.`,
        attendu: N(String(binom(n, k)), "fini", [er(String(fact(n) / fact(n - k)), `Il faut encore diviser par ${k}! = ${fact(k)}.`)]),
        indices: [T`$\binom nk=\frac{n(n-1)\cdots(n-k+1)}{k!}$`], correction: T`$\binom{${n}}{${k}}=\frac{${Array.from({ length: k }, (_, i) => n - i).join("\\times")}}{${fact(k)}}=${binom(n, k)}$`
      };
    },
    function parties(r) {
      const n = r.ent(3, 10);
      return {
        enonce: `Combien de sous-ensembles (parties) possède un ensemble à ${n} éléments, en comptant l'ensemble vide et l'ensemble lui-même ?`,
        attendu: N(String(2 ** n), "fini", [er(String(n * n), `Chaque élément est dedans ou dehors : 2 × 2 × … , ${n} fois.`), er(String(2 ** n - 1), "N'oublie pas l'ensemble vide.")].filter(e => e.valeur !== String(2 ** n))),
        indices: ["Pour chaque élément : il est dans la partie, ou pas."], correction: T`$2^{${n}}=${2 ** n}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 76. Loi binomiale */
{
  id: "loi-binomiale", num: 76, titre: "Loi binomiale", court: "Binomiale",
  bo: "Schéma de Bernoulli, loi binomiale B(n, p) : P(X = k), espérance np, variance np(1 − p). Calculs de probabilités avec la calculatrice.",
  prerequis: ["bernoulli-repetition", "denombrement"],
  fiche: {
    essentiel: [
      T`On répète $n$ fois, de façon indépendante, une épreuve de Bernoulli de paramètre $p$. Le nombre $X$ de succès suit la <strong>loi binomiale</strong> $\mathcal{B}(n,p)$.`,
      T`$P(X=k)=\binom nk p^k(1-p)^{n-k}$.`,
      T`$E(X)=np$, $V(X)=np(1-p)$, $\sigma(X)=\sqrt{np(1-p)}$.`
    ],
    methode: ["Justifie le modèle : répétitions identiques, indépendantes, deux issues ; donne n et p.", T`$P(X=0)=(1-p)^n$ ; « au moins un » : $1-(1-p)^n$.`, T`$P(X\leqslant k)$ ou $P(X\geqslant k)$ : à la calculatrice, ou par somme de quelques termes.`],
    piege: T`N'oublie pas le coefficient $\binom nk$ : il compte les chemins qui donnent $k$ succès.`
  },
  exemple: { enonce: T`$X\sim\mathcal{B}(4\,;0{,}5)$. Calculer $P(X=2)$.`, etapes: [T`$\binom42=6$.`, T`$P(X=2)=6\times0{,}5^2\times0{,}5^2$.`, T`$=\frac{6}{16}=0{,}375$.`] },
  guide(r) {
    const n = r.ent(3, 6), k = r.ent(1, n - 1);
    return {
      enonce: T`$X$ suit la loi $\mathcal{B}(${n}\,;0{,}5)$. On cherche $P(X=${k})$.`,
      etapes: [
        { consigne: T`Calcule $\binom{${n}}{${k}}$.`, attendu: N(String(binom(n, k))), indice: "Nombre de chemins avec exactement k succès." },
        { consigne: T`Calcule $0{,}5^{${n}}$ (en fraction ou en décimal).`, attendu: N(texQ(Q(1, 2 ** n)), "fini"), indice: T`$0{,}5^{${n}}=\frac{1}{${2 ** n}}$` },
        { consigne: T`Donne $P(X=${k})$.`, attendu: N(texQ(Q(binom(n, k), 2 ** n)), "fini", [er(texQ(Q(1, 2 ** n)), "Il faut multiplier par le nombre de chemins.")]), indice: "Produit des deux résultats." }
      ]
    };
  },
  exos: [
    function probaK(r) {
      const n = r.ent(3, 6), k = r.ent(0, n), v = Q(binom(n, k), 2 ** n);
      return {
        enonce: T`$X$ suit la loi binomiale $\mathcal{B}(${n}\,;0{,}5)$. Calcule $P(X=${k})$ (fraction ou décimal).`,
        attendu: N(texQ(v), "fini", binom(n, k) > 1 ? [er(texQ(Q(1, 2 ** n)), T`Il manque le coefficient $\binom{${n}}{${k}}=${binom(n, k)}$.`)] : []),
        indices: [T`$P(X=k)=\binom nk p^k(1-p)^{n-k}$`], correction: T`$\binom{${n}}{${k}}\times0{,}5^{${n}}=\frac{${binom(n, k)}}{${2 ** n}}${binom(n, k) % 2 ? "" : "=" + texQ(v)}$`
      };
    },
    function esperanceVariance(r) {
      const n = r.choix([10, 20, 25, 40, 50, 100]), p = Q(r.choix([1, 2, 3, 4, 5]), 10), esp = r.oui(), v = esp ? qMul(Q(n), p) : qMul(Q(n), qMul(p, qSub(Q(1), p)));
      return {
        enonce: T`$X$ suit la loi $\mathcal{B}(${n}\,;${texDec(p)})$. Calcule ${esp ? T`$E(X)$` : T`$V(X)$`}.`,
        attendu: N(texDec(v), "fini", esp ? [] : [er(texDec(qMul(Q(n), p)), T`Ça, c'est $E(X)$ ; $V(X)=np(1-p)$.`)]),
        indices: [esp ? T`$E(X)=np$` : T`$V(X)=np(1-p)$`], correction: esp ? T`$E(X)=${n}\times${texDec(p)}=${texDec(v)}$` : T`$V(X)=${n}\times${texDec(p)}\times${texDec(qSub(Q(1), p))}=${texDec(v)}$`
      };
    },
    function aucun(r) {
      const n = r.ent(2, 4), p = Q(r.ent(1, 9), 10), au = r.oui(), v = au ? qSub(Q(1), qPow(qSub(Q(1), p), n)) : qPow(qSub(Q(1), p), n);
      return {
        enonce: T`$X\sim\mathcal{B}(${n}\,;${texDec(p)})$. Calcule $P(X${au ? T`\geqslant 1` : "=0"})$.`,
        attendu: N(texDec(v), "fini", [er(texDec(au ? qPow(qSub(Q(1), p), n) : qPow(p, n)), au ? "Ça, c'est P(X = 0) : prends le contraire." : "X = 0 : aucun succès, donc un échec à chaque fois.")].filter(e => e.valeur !== texDec(v))),
        indices: [T`$P(X=0)=(1-p)^n$`], correction: au ? T`$1-${texDec(qSub(Q(1), p))}^{${n}}=${texDec(v)}$` : T`$${texDec(qSub(Q(1), p))}^{${n}}=${texDec(v)}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 77. Sommes de variables aléatoires */
{
  id: "somme-va", num: 77, titre: "Sommes de variables aléatoires, concentration", court: "Concentration",
  bo: "Linéarité de l'espérance ; variance de aX + b ; variance d'une somme de variables indépendantes. Échantillon, moyenne empirique. Inégalité de Bienaymé-Tchebychev, inégalité de concentration, loi des grands nombres.",
  prerequis: ["variables-aleatoires", "loi-binomiale"],
  fiche: {
    essentiel: [
      T`$E(X+Y)=E(X)+E(Y)$ et $E(aX+b)=aE(X)+b$ ; $V(aX+b)=a^2V(X)$ ; si $X$ et $Y$ sont indépendantes, $V(X+Y)=V(X)+V(Y)$.`,
      T`Pour un échantillon de taille $n$ ($n$ variables <strong>indépendantes</strong> et de même loi, d'espérance $\mu$ et de variance $\sigma^2$), la moyenne $M_n$ vérifie $E(M_n)=\mu$ et $V(M_n)=\frac{\sigma^2}{n}$.`,
      T`<strong>Bienaymé-Tchebychev</strong> : $P(|X-E(X)|\geqslant\delta)\leqslant\frac{V(X)}{\delta^2}$.`
    ],
    methode: ["Espérance : toujours linéaire. Variance : le coefficient passe au carré, la constante disparaît.", T`Concentration : $P(|M_n-\mu|\geqslant\delta)\leqslant\frac{\sigma^2}{n\delta^2}$.`, "Loi des grands nombres : la moyenne d'un grand échantillon se rapproche de l'espérance."],
    piege: T`$V(-2X)=4V(X)$, pas $-2V(X)$ : une variance est toujours positive.`
  },
  exemple: { enonce: T`$E(X)=3$, $V(X)=2$. Calculer $E(5X-1)$ et $V(5X-1)$.`, etapes: [T`$E(5X-1)=5\times3-1=14$.`, T`$V(5X-1)=5^2\times2$.`, T`$=50$.`] },
  guide(r) {
    const v = r.choix([4, 9, 16, 25]), d = r.choix([4, 5, 10]);
    if (v >= d * d) return this.guide(r);
    return {
      enonce: T`$X$ a une espérance de $50$ et une variance de $${v}$. On majore $P(|X-50|\geqslant${d})$.`,
      etapes: [
        { consigne: "Quelle inégalité utilise-t-on ?", attendu: qcm(r, "Bienaymé-Tchebychev", [["Loi binomiale", "On ne connaît pas la loi de X, seulement sa variance."], ["Théorème des valeurs intermédiaires", "C'est un théorème sur les fonctions continues."]]), indice: "Elle n'utilise que l'espérance et la variance." },
        { consigne: "Donne le majorant.", attendu: N(texQ(Q(v, d * d)), "fini", [er(texQ(Q(v, d)), T`Le dénominateur est $\delta^2=${d * d}$.`)]), indice: T`$\frac{V(X)}{\delta^2}$` }
      ]
    };
  },
  exos: [
    function lineaire(r) {
      const e = r.ent(-5, 10), v = r.ent(1, 9), a = r.hors(-5, 5, [0, 1]), b = r.ent(-9, 9), esp = r.oui();
      const val = esp ? a * e + b : a * a * v;
      return {
        enonce: T`$E(X)=${e}$ et $V(X)=${v}$. Calcule ${esp ? "E" : "V"}$\left(${a === -1 ? "-" : a}X${plusT(b)}\right)$.`,
        attendu: N(String(val), "fini", esp ? [er(String(a * e), "N'oublie pas d'ajouter la constante.")].filter(x => x.valeur !== String(val)) : [er(String(a * v), T`Le coefficient passe au carré : $${par(a)}^2=${a * a}$.`), er(String(a * a * v + b), "La constante ne change pas la variance.")].filter(x => x.valeur !== String(val))),
        indices: [esp ? T`$E(aX+b)=aE(X)+b$` : T`$V(aX+b)=a^2V(X)$`], correction: esp ? T`$${a}\times${par(e)}${plusT(b)}=${val}$` : T`$${par(a)}^2\times${v}=${val}$`
      };
    },
    function somme(r) {
      const e1 = r.ent(1, 9), e2 = r.ent(1, 9), v1 = r.ent(1, 6), v2 = r.ent(1, 6), esp = r.oui();
      return {
        enonce: T`$X$ et $Y$ sont indépendantes, $E(X)=${e1}$, $V(X)=${v1}$, $E(Y)=${e2}$, $V(Y)=${v2}$. Calcule ${esp ? "E" : "V"}$(X+Y)$.`,
        attendu: N(String(esp ? e1 + e2 : v1 + v2), "fini", esp ? [] : [er(String(v1 * v2), "Pour des variables indépendantes, les variances s'additionnent.")].filter(e => v1 * v2 !== v1 + v2)),
        indices: [esp ? "L'espérance d'une somme est la somme des espérances." : "Variables indépendantes : V(X + Y) = V(X) + V(Y)."], correction: T`${esp ? `${e1}+${e2}=${e1 + e2}` : `${v1}+${v2}=${v1 + v2}`}`
      };
    },
    function moyenneEchantillon(r) {
      const s2 = r.choix([4, 9, 16, 25, 36]), n = r.choix([4, 9, 16, 25, 100]);
      return {
        enonce: T`On prélève un échantillon de taille $${n}$ d'une loi de variance $${s2}$. Quelle est la variance de la moyenne $M_{${n}}$ ?`,
        attendu: N(texQ(Q(s2, n)), "fini", [er(String(s2), "La moyenne d'un échantillon varie moins : on divise par n."), er(texQ(Q(s2, n * n)), "On divise par n, pas par n².")]),
        indices: [T`$V(M_n)=\frac{\sigma^2}{n}$`], correction: T`$V(M_{${n}})=\frac{${s2}}{${n}}${pgcdT(s2, n) > 1 ? "=" + texQ(Q(s2, n)) : ""}$`
      };
    },
    function bienayme(r) {
      const v = r.choix([2, 3, 4, 5, 6, 8]), d = r.choix([2, 4, 5, 10]);
      if (v >= d * d) return bienayme(r);                   // un majorant supérieur à 1 n'apprend rien
      return {
        enonce: T`$V(X)=${v}$. Donne le majorant de $P\big(|X-E(X)|\geqslant ${d}\big)$ fourni par l'inégalité de Bienaymé-Tchebychev.`,
        attendu: N(texQ(Q(v, d * d)), "fini", [er(texQ(Q(v, d)), T`Le dénominateur est $\delta^2$.`), er(texQ(Q(d * d, v)), T`C'est $\frac{V(X)}{\delta^2}$, pas l'inverse.`)].filter(e => e.valeur !== texQ(Q(v, d * d)))),
        indices: [T`$P(|X-E(X)|\geqslant\delta)\leqslant\frac{V(X)}{\delta^2}$`], correction: T`$\frac{${v}}{${d * d}}${pgcdT(v, d * d) > 1 ? "=" + texQ(Q(v, d * d)) : ""}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 78. Complexes : forme algébrique */
{
  id: "complexes-algebrique", num: 78, titre: "Calculer avec les nombres complexes", court: "Forme algébrique",
  bo: "Ensemble ℂ, forme algébrique z = a + ib, partie réelle et imaginaire. Somme, produit, quotient. Conjugué et ses propriétés. Formule du binôme dans ℂ.",
  prerequis: ["identites", "fractions"],
  fiche: {
    essentiel: [
      T`Tout complexe s'écrit de façon unique $z=a+ib$ avec $a,b$ réels et $i^2=-1$ : $a=\mathrm{Re}(z)$, $b=\mathrm{Im}(z)$.`,
      T`On calcule comme avec des polynômes en $i$, en remplaçant $i^2$ par $-1$.`,
      T`Le <strong>conjugué</strong> de $z=a+ib$ est $\bar z=a-ib$, et $z\bar z=a^2+b^2$. Pour un quotient, on multiplie en haut et en bas par le conjugué du dénominateur.`
    ],
    methode: ["Développe, remplace i² par −1, regroupe parties réelles et imaginaires.", T`Quotient : $\frac{z}{w}=\frac{z\bar w}{w\bar w}$, le dénominateur devient réel.`, "Au clavier, la lettre i est dans l'onglet « e, ln, √, ∞ »."],
    piege: T`$(1+i)^2=1+2i+i^2=2i$ : n'oublie pas que $i^2=-1$.`
  },
  exemple: { enonce: T`Forme algébrique de $\frac{3+i}{1-i}$.`, etapes: [T`On multiplie par $1+i$ : $\frac{(3+i)(1+i)}{(1-i)(1+i)}$.`, T`$=\frac{3+3i+i+i^2}{2}=\frac{2+4i}{2}$.`, T`$=1+2i$.`] },
  guide(r) {
    const a = r.nz(-4, 4), b = r.nz(-4, 4), c = r.nz(-3, 3), d = r.nz(-3, 3);
    return {
      enonce: T`On calcule $z=(${cT(a, b)})(${cT(c, d)})$.`,
      etapes: [
        { consigne: "Partie réelle de z ?", attendu: N(String(a * c - b * d), "fini", [er(String(a * c + b * d), T`$i^2=-1$ : le produit des parties imaginaires change de signe.`)]), indice: T`$ac+bd\,i^2=ac-bd$` },
        { consigne: "Écris z sous forme algébrique.", attendu: CX(cT(a * c - b * d, a * d + b * c), [], { forme: "algebrique" }), indice: T`Partie imaginaire : $ad+bc$.` }
      ]
    };
  },
  exos: [
    function produit(r) {
      const a = r.ent(-5, 5), b = r.nz(-5, 5), c = r.ent(-4, 4), d = r.nz(-4, 4);
      return {
        enonce: T`Écris $(${cT(a, b)})(${cT(c, d)})$ sous forme algébrique.`,
        attendu: CX(cT(a * c - b * d, a * d + b * c), [er(cT(a * c + b * d, a * d + b * c), T`$i^2=-1$ : attention au signe de la partie réelle.`)].filter(e => e.valeur !== cT(a * c - b * d, a * d + b * c)), { forme: "algebrique" }),
        indices: ["Développe, puis remplace i² par −1."], correction: T`$${cT(a * c, a * d + b * c)}${b * d > 0 ? "+" : ""}${coefT(b * d)}i^2=${cT(a * c - b * d, a * d + b * c)}$`
      };
    },
    function quotient(r) {
      const p = r.ent(-4, 4), q = r.nz(-4, 4), c = r.nz(-3, 3), d = r.nz(-3, 3), z = [p * c - q * d, p * d + q * c];
      return {
        enonce: T`Écris $\frac{${cT(...z)}}{${cT(c, d)}}$ sous forme algébrique.`,
        attendu: CX(cT(p, q), [], { forme: "algebrique" }),
        indices: [T`Multiplie en haut et en bas par $${cT(c, -d)}$.`, T`$(${cT(c, d)})(${cT(c, -d)})=${c * c + d * d}$`], correction: T`$\frac{(${cT(...z)})(${cT(c, -d)})}{${c * c + d * d}}=\frac{${cT(p * (c * c + d * d), q * (c * c + d * d))}}{${c * c + d * d}}=${cT(p, q)}$`
      };
    },
    function conjugue(r) {
      const a = r.ent(-6, 6), b = r.nz(-6, 6), prod = r.oui();
      return prod ? {
        enonce: T`Soit $z=${cT(a, b)}$. Calcule $z\bar z$.`,
        attendu: N(String(a * a + b * b), "fini", [er(String(a * a - b * b), T`$z\bar z=a^2+b^2$ : c'est une somme.`)].filter(e => e.valeur !== String(a * a + b * b))),
        indices: [T`$z\bar z=a^2+b^2$`], correction: T`$${a * a}+${b * b}=${a * a + b * b}$`
      } : {
        enonce: T`Quel est le conjugué de $z=${cT(a, b)}$ ?`,
        attendu: CX(cT(a, -b), [er(cT(-a, b), "On change le signe de la partie imaginaire seulement.")].filter(e => a !== 0)),
        indices: [T`$\overline{a+ib}=a-ib$`], correction: T`$\bar z=${cT(a, -b)}$`
      };
    },
    function puissanceI(r) {
      const n = r.ent(2, 15), v = [[1, 0], [0, 1], [-1, 0], [0, -1]][n % 4];
      return {
        enonce: T`Calcule $i^{${n}}$.`,
        attendu: CX(cT(...v), [er(cT(-v[0], -v[1]), T`Les puissances de $i$ reviennent tous les 4 : $i^4=1$.`)]),
        indices: [T`$i^2=-1$, $i^3=-i$, $i^4=1$.`], correction: T`$${n}=4\times${Math.floor(n / 4)}+${n % 4}$ donc $i^{${n}}=i^{${n % 4}}=${cT(...v)}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 79. Module et argument */
{
  id: "complexes-module", num: 79, papier: 6, titre: "Module, argument, forme exponentielle", court: "Module et argument",
  bo: "Plan complexe, affixe. Module, argument. Forme trigonométrique, forme exponentielle, formules de Moivre et d'Euler. Interprétation géométrique.",
  prerequis: ["complexes-algebrique", "trigonometrie"],
  fiche: {
    essentiel: [
      T`Le <strong>module</strong> de $z=a+ib$ est $|z|=\sqrt{a^2+b^2}$, la distance de l'origine au point d'affixe $z$.`,
      T`Un <strong>argument</strong> $\theta$ de $z\neq0$ vérifie $\cos\theta=\frac{a}{|z|}$ et $\sin\theta=\frac{b}{|z|}$ ; alors $z=|z|e^{i\theta}$ (forme exponentielle).`,
      T`$e^{i\theta}e^{i\theta'}=e^{i(\theta+\theta')}$ : les arguments s'ajoutent quand on multiplie, les modules se multiplient.`,
      T`<strong>Moivre</strong> : $(\cos\theta+i\sin\theta)^n=\cos(n\theta)+i\sin(n\theta)$. <strong>Euler</strong> : $\cos\theta=\frac{e^{i\theta}+e^{-i\theta}}{2}$ et $\sin\theta=\frac{e^{i\theta}-e^{-i\theta}}{2i}$.`
    ],
    methode: ["Module : racine de la somme des carrés.", "Argument : calcule cos θ et sin θ, puis reconnais un angle remarquable.", T`Forme exponentielle : $z=re^{i\theta}$ ; au clavier, $e^{i\frac{\pi}{3}}$ s'écrit avec la touche $e^{\square}$.`],
    piege: T`L'argument de $-1-i$ n'est pas $\frac\pi4$ : le point est dans le troisième quadrant, $\theta=-\frac{3\pi}{4}$.`
  },
  exemple: { enonce: T`Forme exponentielle de $z=1+i\sqrt3$.`, etapes: [T`$|z|=\sqrt{1+3}=2$.`, T`$\cos\theta=\frac12$, $\sin\theta=\frac{\sqrt3}2$, donc $\theta=\frac\pi3$.`, T`$z=2e^{i\frac\pi3}$.`] },
  guide(r) {
    const [a, b, m, th] = r.choix([[1, 1, T`\sqrt{2}`, T`\frac{\pi}{4}`], [1, -1, T`\sqrt{2}`, T`-\frac{\pi}{4}`], [-1, 1, T`\sqrt{2}`, T`\frac{3\pi}{4}`], [0, 2, "2", T`\frac{\pi}{2}`], [-3, 0, "3", T`\pi`]]);
    return {
      enonce: T`On écrit $z=${cT(a, b)}$ sous forme exponentielle.`,
      etapes: [
        { consigne: "Module de z ?", attendu: RE(m), indice: T`$\sqrt{a^2+b^2}$` },
        { consigne: T`Argument de $z$ dans $]-\pi\,;\pi]$ ?`, attendu: RE(th), indice: "Place le point dans le plan." },
        { consigne: "Forme exponentielle ?", attendu: CX(T`${m}e^{${iTh(th)}}`, [], { forme: "exponentielle" }), indice: T`$z=|z|e^{i\theta}$` }
      ]
    };
  },
  exos: [
    function module(r) {
      const [a, b, m] = r.choix([[3, 4, "5"], [5, 12, "13"], [1, 1, T`\sqrt{2}`], [1, 2, T`\sqrt{5}`], [2, 2, T`2\sqrt{2}`], [6, 8, "10"], [1, 3, T`\sqrt{10}`]]), s1 = r.choix([1, -1]), s2 = r.choix([1, -1]);
      return {
        enonce: T`Calcule le module de $z=${cT(s1 * a, s2 * b)}$.`,
        attendu: RE(m, [er(String(a * a + b * b), T`Ça, c'est $|z|^2$ : prends la racine carrée.`), er(String(a + b), T`$|z|=\sqrt{a^2+b^2}$, pas $a+b$.`)]),
        indices: [T`$|a+ib|=\sqrt{a^2+b^2}$`], correction: T`$|z|=\sqrt{${a * a}+${b * b}}=${m}$`
      };
    },
    function argument(r) {
      const [z, th, fausse] = r.choix([[T`1+i`, T`\frac{\pi}{4}`, T`-\frac{\pi}{4}`], [T`-1+i`, T`\frac{3\pi}{4}`, T`\frac{\pi}{4}`], [T`-1-i`, T`-\frac{3\pi}{4}`, T`\frac{\pi}{4}`], [T`1-i`, T`-\frac{\pi}{4}`, T`\frac{\pi}{4}`], [T`2i`, T`\frac{\pi}{2}`, "2"], [T`-5`, T`\pi`, "0"], [T`1+i\sqrt{3}`, T`\frac{\pi}{3}`, T`\frac{\pi}{6}`], [T`\sqrt{3}+i`, T`\frac{\pi}{6}`, T`\frac{\pi}{3}`]]);
      return {
        enonce: T`Donne l'argument de $z=${z}$ dans $]-\pi\,;\pi]$.`,
        attendu: RE(th, [er(fausse, "Place le point dans le plan complexe : dans quel quadrant est-il ?")]),
        indices: [T`$\cos\theta=\frac{a}{|z|}$, $\sin\theta=\frac{b}{|z|}$`], correction: T`$\arg z=${th}$`
      };
    },
    function exponentielle(r) {
      const [z, th, alg] = r.choix([
        ["2", T`\frac{\pi}{2}`, "2i"], ["3", T`\pi`, "-3"], ["", T`-\frac{\pi}{2}`, "-i"], ["4", T`-\frac{\pi}{2}`, "-4i"],
        ["2", T`\frac{\pi}{3}`, T`1+i\sqrt{3}`], ["4", T`\frac{\pi}{3}`, T`2+2i\sqrt{3}`], ["2", T`\frac{\pi}{6}`, T`\sqrt{3}+i`],
        ["2", T`\frac{\pi}{4}`, T`\sqrt{2}+i\sqrt{2}`], ["2", T`-\frac{\pi}{3}`, T`1-i\sqrt{3}`], ["2", T`\frac{2\pi}{3}`, T`-1+i\sqrt{3}`]]);
      return {
        enonce: T`Écris $z=${z}e^{${iTh(th)}}$ sous forme algébrique.`,
        attendu: CX(alg, [], { forme: "algebrique", msgFaux: T`Utilise $e^{i\theta}=\cos\theta+i\sin\theta$.` }),
        indices: [T`$e^{i\theta}=\cos\theta+i\sin\theta$`], correction: T`$z=${z}\left(\cos\left(${th}\right)+i\sin\left(${th}\right)\right)=${alg}$`
      };
    },
    function produitExp(r) {
      const r1 = r.ent(1, 4), r2 = r.ent(1, 4), [k1, k2, d] = r.choix([[1, 1, 6], [1, 1, 4], [1, 2, 6], [1, 1, 3], [2, 1, 3]]);
      const s = Q(k1 * (12 / d) + k2 * (12 / d), 12), th = angT(s.n, s.d);
      return {
        enonce: T`Écris sous forme exponentielle $${r1 === 1 ? "" : r1}e^{i${angT(k1, d)}}\times ${r2 === 1 ? "" : r2}e^{i${angT(k2, d)}}$.`,
        attendu: CX(T`${coefT(r1 * r2)}e^{i${th}}`, [er(T`${r1 + r2}e^{i${th}}`, "Les modules se multiplient.")].filter(e => r1 * r2 !== r1 + r2), { forme: "exponentielle" }),
        indices: [T`$e^{ia}e^{ib}=e^{i(a+b)}$`], correction: T`$${coefT(r1 * r2)}e^{i${th}}$`
      };
    },
    function moivre(r) {
      const [q, n, th, alg] = r.choix([[8, 4, T`\frac{\pi}{2}`, "i"], [5, 5, T`\pi`, "-1"], [7, 7, T`\pi`, "-1"], [12, 6, T`\frac{\pi}{2}`, "i"], [9, 3, T`\frac{\pi}{3}`, T`\frac{1}{2}+\frac{\sqrt{3}}{2}i`], [18, 3, T`\frac{\pi}{6}`, T`\frac{\sqrt{3}}{2}+\frac{1}{2}i`], [12, 3, T`\frac{\pi}{4}`, T`\frac{\sqrt{2}}{2}+\frac{\sqrt{2}}{2}i`], [15, 10, T`\frac{2\pi}{3}`, T`-\frac{1}{2}+\frac{\sqrt{3}}{2}i`]]);
      return {
        enonce: T`Écris sous forme algébrique $\left(\cos\frac{\pi}{${q}}+i\sin\frac{\pi}{${q}}\right)^{${n}}$.`,
        attendu: CX(alg, [], { forme: "algebrique", msgFaux: T`Formule de Moivre : $(\cos\theta+i\sin\theta)^n=\cos(n\theta)+i\sin(n\theta)$.` }),
        indices: [T`Formule de Moivre : l'angle est multiplié par $${n}$.`],
        correction: T`$${n}\times\frac{\pi}{${q}}=${th}$. D'après la formule de Moivre, le résultat est $\cos\left(${th}\right)+i\sin\left(${th}\right)=${alg}$.`
      };
    },
    function euler(r) {
      const [th, c2, c, s2, s] = r.choix([[T`\frac{\pi}{3}`, "1", T`\frac{1}{2}`, T`i\sqrt{3}`, T`\frac{\sqrt{3}}{2}`], [T`\frac{\pi}{6}`, T`\sqrt{3}`, T`\frac{\sqrt{3}}{2}`, "i", T`\frac{1}{2}`], [T`\frac{\pi}{4}`, T`\sqrt{2}`, T`\frac{\sqrt{2}}{2}`, T`i\sqrt{2}`, T`\frac{\sqrt{2}}{2}`], [T`\frac{2\pi}{3}`, "-1", T`\left(-\frac{1}{2}\right)`, T`i\sqrt{3}`, T`\frac{\sqrt{3}}{2}`]]), somme = r.oui();
      return {
        enonce: T`Calcule $e^{i${th}}${somme ? "+" : "-"}e^{-i${th}}$ (valeur exacte).`,
        attendu: CX(somme ? c2 : s2, [er(somme ? s2 : c2, somme ? T`La somme donne $2\cos\theta$ ; c'est la différence qui donne $2i\sin\theta$.` : T`La différence donne $2i\sin\theta$ ; c'est la somme qui donne $2\cos\theta$.`)], { forme: "algebrique" }),
        indices: [T`Formules d'Euler : $e^{i\theta}+e^{-i\theta}=2\cos\theta$ et $e^{i\theta}-e^{-i\theta}=2i\sin\theta$.`],
        correction: somme ? T`D'après la formule d'Euler, c'est $2\cos\left(${th}\right)=2\times${c}=${c2}$.` : T`D'après la formule d'Euler, c'est $2i\sin\left(${th}\right)=2i\times${s}=${s2}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 80. Équations dans ℂ */
{
  id: "complexes-equations", num: 80, titre: "Équations du second degré dans ℂ", court: "Équations dans ℂ",
  bo: "Résolution dans ℂ des équations du second degré à coefficients réels. Factorisation d'un polynôme par z − a. Racines n-ièmes de l'unité.",
  prerequis: ["discriminant", "complexes-algebrique"],
  fiche: {
    essentiel: [
      T`Pour $az^2+bz+c=0$ à coefficients réels avec $\Delta<0$ : deux solutions complexes conjuguées $z=\frac{-b\pm i\sqrt{-\Delta}}{2a}$.`,
      T`Si $P(a)=0$, le polynôme $P$ se factorise par $(z-a)$.`,
      T`Les <strong>racines n-ièmes de l'unité</strong> sont les $e^{\frac{2ik\pi}{n}}$, pour $k=0,\dots,n-1$.`
    ],
    methode: [T`Calcule $\Delta$ ; s'il est négatif, remplace $\sqrt{\Delta}$ par $i\sqrt{-\Delta}$.`, "Vérifie que les deux solutions sont conjuguées.", "Sépare les solutions par un point-virgule."],
    piege: T`Avec $\Delta=-16$, on écrit $i\sqrt{16}=4i$, et non $\sqrt{-16}$ qui n'a pas de sens.`
  },
  exemple: { enonce: T`Résoudre $z^2-2z+5=0$.`, etapes: [T`$\Delta=4-20=-16$.`, T`$z=\frac{2\pm4i}{2}$.`, T`$S=\{1+2i\,;1-2i\}$.`] },
  guide(r) {
    const p = r.ent(-3, 3), q = r.ent(1, 4), b = -2 * p, c = p * p + q * q, D = b * b - 4 * c;
    return {
      enonce: T`On résout $${texPoly({ 2: 1, 1: b, 0: c }, "z")}=0$.`,
      etapes: [
        { consigne: T`Calcule $\Delta$.`, attendu: N(String(D)), indice: T`$b^2-4ac$` },
        { consigne: "Donne les deux solutions (séparées par ;).", attendu: CX(`${cT(p, q)};${cT(p, -q)}`), indice: T`$z=\frac{${-b}\pm i\sqrt{${-D}}}{2}$` }
      ]
    };
  },
  exos: [
    function second(r) {
      const p = r.ent(-4, 4), q = r.ent(1, 5), b = -2 * p, c = p * p + q * q;
      return {
        enonce: T`Résous dans $\mathbb{C}$ l'équation $${texPoly({ 2: 1, 1: b, 0: c }, "z")}=0$ (sépare les solutions par ;).`,
        attendu: CX(`${cT(p, q)};${cT(p, -q)}`, [er(`${cT(-p, q)};${cT(-p, -q)}`, T`La partie réelle est $-\frac{b}{2a}$ : attention au signe.`)].filter(e => p !== 0)),
        indices: [T`$\Delta=${b * b - 4 * c}<0$`, T`$z=\frac{-b\pm i\sqrt{-\Delta}}{2a}$`], correction: T`$S=\{${cT(p, q)}\,;${cT(p, -q)}\}$`
      };
    },
    function racineEvidente(r) {
      const a = r.nz(-3, 3), p = r.ent(-2, 2), q = r.ent(1, 3);
      return {
        enonce: T`Le polynôme $P(z)=(z${plusT(-a)})(${texPoly({ 2: 1, 1: -2 * p, 0: p * p + q * q }, "z")})$ s'annule pour combien de valeurs complexes ? Donne-les toutes, séparées par ;.`,
        attendu: CX(`${a};${cT(p, q)};${cT(p, -q)}`),
        indices: [T`Un produit est nul si un facteur l'est : $z=${a}$, ou le trinôme est nul.`], correction: T`$S=\{${a}\,;${cT(p, q)}\,;${cT(p, -q)}\}$`
      };
    },
    function unite(r) {
      const n = r.choix([3, 4, 6]);
      return {
        enonce: `Combien l'équation z${["⁰", "¹", "²", "³", "⁴", "⁵", "⁶"][n]} = 1 a-t-elle de solutions dans ℂ ?`,
        attendu: N(String(n), "fini", [er(n % 2 ? "1" : "2", "Dans ℂ, il y a autant de racines n-ièmes de l'unité que n.")]),
        indices: [T`Les solutions sont les $e^{\frac{2ik\pi}{${n}}}$, $k=0,\dots,${n - 1}$.`], correction: `${n} solutions, régulièrement réparties sur le cercle unité.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 81. Congruences */
{
  id: "congruences", num: 81, titre: "Division euclidienne et congruences", court: "Congruences",
  bo: "Divisibilité dans ℤ, division euclidienne. Congruences modulo n : propriétés, compatibilité avec la somme, le produit et les puissances.",
  prerequis: ["multiples"],
  fiche: {
    essentiel: [
      T`<strong>Division euclidienne</strong> de $a$ par $b>0$ : $a=bq+r$ avec $0\leqslant r<b$ ; le reste est toujours positif, même si $a<0$.`,
      T`$a\equiv b\ [n]$ signifie que $a$ et $b$ ont le même reste dans la division par $n$, ou que $n$ divise $a-b$.`,
      T`On peut additionner, multiplier et élever à une puissance des congruences de même modulo : si $a\equiv b\ [n]$, alors $a^k\equiv b^k\ [n]$.`
    ],
    methode: ["Pour le reste de a^k : cherche une petite puissance congrue à 1 (ou à −1), puis utilise la division de k.", "Remplace un grand nombre par son reste avant de calculer.", "Reste d'un négatif : ajoute des multiples de n jusqu'à être entre 0 et n − 1."],
    piege: T`Le reste de $-17$ par $5$ est $3$ (car $-17=5\times(-4)+3$), et non $-2$.`
  },
  exemple: { enonce: T`Reste de $2^{100}$ dans la division par $7$.`, etapes: [T`$2^3=8\equiv1\ [7]$.`, T`$2^{100}=(2^3)^{33}\times2\equiv1\times2\ [7]$.`, "Le reste est 2."] },
  guide(r) {
    const m = r.choix([5, 7, 9, 11]), a = r.ent(2, 4), per = (() => { let k = 1, v = a % m; while (v !== 1 && k < 12) { v = (v * a) % m; k++; } return v === 1 ? k : null; })();
    if (!per) return this.guide(r);
    const n = per * r.ent(5, 20) + r.ent(1, per - 1 || 1);
    return {
      enonce: T`On cherche le reste de $${a}^{${n}}$ dans la division par $${m}$.`,
      etapes: [
        { consigne: T`Quel est le plus petit exposant $k\geqslant1$ tel que $${a}^k\equiv1\ [${m}]$ ?`, attendu: N(String(per)), indice: `Calcule les restes de ${a}, ${a}², ${a}³… par ${m}.` },
        { consigne: T`Reste de la division de $${n}$ par $${per}$ ?`, attendu: N(String(n % per)), indice: "Division euclidienne." },
        { consigne: "Reste cherché ?", attendu: N(String(modP(a ** (n % per), m))), indice: T`$${a}^{${n}}\equiv${a}^{${n % per}}\ [${m}]$` }
      ]
    };
  },
  exos: [
    function reste(r) {
      const b = r.ent(3, 12), a = r.ent(-90, 200);
      return {
        enonce: T`Quel est le reste de la division euclidienne de $${a}$ par $${b}$ ?`,
        attendu: N(String(modP(a, b)), "fini", a < 0 && a % b ? [er(String(a % b), "Le reste est toujours positif ou nul, et plus petit que le diviseur.")] : []),
        indices: [T`$a=bq+r$ avec $0\leqslant r<${b}$.`], correction: T`$${a}=${b}\times${par(Math.floor(a / b))}+${modP(a, b)}$`
      };
    },
    function puissance(r) {
      const m = r.choix([3, 4, 5, 7, 9, 10]), a = r.ent(2, 9), n = r.ent(20, 300);
      let v = 1; for (let k = 0; k < n; k++) v = (v * a) % m;
      // Restes successifs de a¹, a²… jusqu'à la première répétition ; j : petit exposant de même reste que n.
      const R = [a % m]; let i; while ((i = R.indexOf(R[R.length - 1] * a % m)) < 0) R.push(R[R.length - 1] * a % m);
      const per = R.length - i, j = i + 1 + ((n - i - 1) % per);
      return {
        enonce: T`Quel est le reste de $${a}^{${n}}$ dans la division par $${m}$ ?`,
        attendu: N(String(v)),
        indices: [`Calcule les restes des premières puissances de ${a} modulo ${m} : ils se répètent.`], correction: T`Les restes de $${a}^1$, $${a}^2$… modulo $${m}$ sont ${R.join(" ; ")}, puis ils ${per === 1 ? "ne changent plus" : `se répètent tous les ${per} rangs`}. Donc $${a}^{${n}}\equiv${a}^{${j}}\equiv${v}\ [${m}]$.`
      };
    },
    function somme(r) {
      const m = r.choix([5, 7, 9]), a = r.ent(20, 99), b = r.ent(20, 99), prod = r.oui();
      return {
        enonce: T`Sans calculer ${prod ? "le produit" : "la somme"}, donne le reste de $${a}${prod ? T`\times` : "+"}${b}$ dans la division par $${m}$.`,
        attendu: N(String(prod ? (a * b) % m : (a + b) % m)),
        indices: [T`$${a}\equiv${a % m}\ [${m}]$ et $${b}\equiv${b % m}\ [${m}]$.`], correction: T`$${a % m}${prod ? T`\times` : "+"}${b % m}=${prod ? (a % m) * (b % m) : (a % m) + (b % m)}\equiv${prod ? (a * b) % m : (a + b) % m}\ [${m}]$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 82. PGCD et Bézout */
{
  id: "pgcd-bezout", num: 82, titre: "PGCD, théorèmes de Bézout et de Gauss", court: "PGCD, Bézout",
  bo: "PGCD de deux entiers, algorithme d'Euclide. Nombres premiers entre eux. Théorème de Bézout, théorème de Gauss. Équations ax + by = c.",
  prerequis: ["congruences"],
  fiche: {
    essentiel: [
      T`<strong>Algorithme d'Euclide</strong> : $\mathrm{PGCD}(a\,;b)=\mathrm{PGCD}(b\,;r)$ où $r$ est le reste de $a$ par $b$ ; le dernier reste non nul est le PGCD.`,
      T`<strong>Bézout</strong> : $a$ et $b$ sont premiers entre eux si et seulement s'il existe des entiers $u$, $v$ tels que $au+bv=1$.`,
      T`<strong>Gauss</strong> : si $a$ divise $bc$ et que $a$ est premier avec $b$, alors $a$ divise $c$.`
    ],
    methode: ["Euclide : divise, remplace (a ; b) par (b ; r), recommence jusqu'au reste nul.", "Pour u et v : remonte l'algorithme d'Euclide, ou cherche à la main pour de petits nombres.", T`$ax+by=c$ a des solutions entières si et seulement si $\mathrm{PGCD}(a\,;b)$ divise $c$.`],
    piege: "Le couple (u ; v) de Bézout n'est pas unique : tout couple qui vérifie l'égalité est juste."
  },
  exemple: { enonce: T`PGCD de $84$ et $30$.`, etapes: [T`$84=30\times2+24$, $30=24\times1+6$.`, T`$24=6\times4+0$.`, "Le PGCD est 6."] },
  guide(r) {
    const d = r.choix([2, 3, 4, 6]), a = d * r.choix([7, 11, 13]), b = d * r.choix([3, 4, 5]);
    return {
      enonce: T`On cherche $\mathrm{PGCD}(${a}\,;${b})$ par l'algorithme d'Euclide.`,
      etapes: [
        { consigne: T`Reste de $${a}$ par $${b}$ ?`, attendu: N(String(a % b)), indice: "Division euclidienne." },
        { consigne: "Continue : quel est le PGCD ?", attendu: N(String(pgcdT(a, b))), indice: "Le dernier reste non nul." }
      ]
    };
  },
  exos: [
    function pgcd(r) {
      const d = r.choix([1, 2, 3, 4, 5, 6, 7, 8, 9, 12]), x = r.ent(3, 25), y = r.ent(3, 25);
      if (pgcdT(x, y) !== 1 || x === y) return pgcd(r);
      return {
        enonce: T`Calcule $\mathrm{PGCD}(${d * x}\,;${d * y})$.`,
        attendu: N(String(d)),
        indices: ["Algorithme d'Euclide : divisions successives."], correction: T`${euclide(Math.max(d * x, d * y), Math.min(d * x, d * y))} : le dernier reste non nul est $${d}$.`
      };
    },
    function bezout(r) {
      const a = r.ent(3, 15), b = r.ent(3, 15);
      if (pgcdT(a, b) !== 1 || a === b) return bezout(r);
      let u = 0; while ((a * u - 1) % b !== 0) u++;
      const v = (1 - a * u) / b;
      return {
        enonce: T`$${a}$ et $${b}$ sont premiers entre eux. Trouve des entiers $u$ et $v$ tels que $${a}u+${b}v=1$.`,
        attendu: { type: "bezout", a, b, d: 1, valeur: `${u};${v}`, erreurs: [] },
        indices: [`Essaie u = 1, 2, 3… jusqu'à ce que ${a}u − 1 soit un multiple de ${b}.`, "Ou remonte l'algorithme d'Euclide."], correction: T`Par exemple $u=${u}$, $v=${v}$ : $${a}\times${par(u)}+${b}\times${par(v)}=1$.`
      };
    },
    function solutionsExistent(r) {
      const a = r.choix([4, 6, 9, 10, 12, 15]), b = r.choix([6, 8, 14, 21, 25]), c = r.ent(5, 40), d = pgcdT(a, b), oui = c % d === 0;
      return {
        enonce: T`L'équation $${a}x+${b}y=${c}$ a-t-elle des solutions entières ?`,
        attendu: ouiNon(oui, T`$\mathrm{PGCD}(${a}\,;${b})=${d}$, qui ${oui ? "" : "ne "}divise ${oui ? "" : "pas "}$${c}$.`),
        indices: ["Il y a des solutions si et seulement si le PGCD de a et b divise c."], correction: T`$\mathrm{PGCD}=${d}$ ${oui ? "divise" : "ne divise pas"} $${c}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 83. Nombres premiers */
{
  id: "premiers", num: 83, titre: "Nombres premiers, petit théorème de Fermat", court: "Nombres premiers",
  bo: "Nombres premiers, infinité. Décomposition en produit de facteurs premiers. Petit théorème de Fermat.",
  prerequis: ["pgcd-bezout"],
  fiche: {
    essentiel: [
      T`Un nombre <strong>premier</strong> a exactement deux diviseurs : 1 et lui-même. Il y en a une infinité.`,
      T`Tout entier $n\geqslant2$ se décompose de façon unique en produit de nombres premiers, par exemple $360=2^3\times3^2\times5$.`,
      T`<strong>Petit théorème de Fermat</strong> : si $p$ est premier et ne divise pas $a$, alors $a^{p-1}\equiv1\ [p]$.`
    ],
    methode: [T`Pour tester si $n$ est premier, cherche un diviseur premier jusqu'à $\sqrt n$.`, "Décomposition : divise par 2 tant que possible, puis 3, 5, 7…", "Fermat : réduis l'exposant modulo p − 1."],
    piege: "1 n'est pas premier, et 2 est le seul nombre premier pair."
  },
  exemple: { enonce: T`Reste de $3^{100}$ par $7$.`, etapes: [T`$7$ est premier et ne divise pas $3$ : $3^6\equiv1\ [7]$.`, T`$100=6\times16+4$, donc $3^{100}\equiv3^4=81\ [7]$.`, "81 = 7 × 11 + 4 : le reste est 4."] },
  guide(r) {
    const e = [r.ent(1, 3), r.ent(0, 2), r.ent(0, 1)], p = r.choix([1, 7, 11]), n = 2 ** e[0] * 3 ** e[1] * 5 ** e[2] * p;
    if (n < 12) return this.guide(r);
    const tex = [[2, e[0]], [3, e[1]], [5, e[2]], [p, p > 1 ? 1 : 0]].filter(f => f[1]).map(([b, k]) => k === 1 ? `${b}` : `${b}^{${k}}`).join(T`\times`);
    return {
      enonce: T`On décompose $${n}$ en facteurs premiers.`,
      etapes: [
        { consigne: T`Combien de fois peut-on diviser $${n}$ par $2$ ?`, attendu: N(String(e[0])), indice: "Divise tant que le résultat est pair." },
        { consigne: "Écris la décomposition complète.", attendu: E(tex, "premiers"), indice: "Puis 3, 5, 7…" }
      ]
    };
  },
  exos: [
    function decomposer(r) {
      const fs = [[2, r.ent(1, 4)], [3, r.ent(0, 2)], [5, r.ent(0, 2)], [7, r.ent(0, 1)]].filter(f => f[1]), n = fs.reduce((p, [b, e]) => p * b ** e, 1);
      if (n < 12) return decomposer(r);
      const tex = fs.map(([b, e]) => e === 1 ? `${b}` : `${b}^{${e}}`).join(T`\times`);
      return {
        enonce: T`Décompose $${n}$ en produit de facteurs premiers.`,
        attendu: E(tex, "premiers"),
        indices: ["Divise par 2, puis par 3, 5, 7…"], correction: T`$${n}=${tex}$`
      };
    },
    function estPremierQ(r) {
      const n = r.choix([91, 97, 101, 111, 113, 119, 127, 133, 137, 143, 149, 161, 169, 173, 187, 191, 197, 203, 211, 221]);
      const oui = estPremier(n), d = [3, 7, 11, 13, 17].find(p => n % p === 0);
      return {
        enonce: T`$${n}$ est-il un nombre premier ?`,
        attendu: ouiNon(oui, oui ? T`Aucun nombre premier jusqu'à $\sqrt{${n}}$ ne le divise.` : T`$${n}=${d}\times${n / d}$.`),
        indices: [T`Teste les nombres premiers jusqu'à $\sqrt{${n}}\approx${texDec(Q(Math.round(Math.sqrt(n) * 100), 100))}$ : ${[2, 3, 5, 7, 11, 13].filter(p => p * p <= n).join(", ")}.`], correction: oui ? `${n} est premier.` : T`$${n}=${d}\times${n / d}$ : il n'est pas premier.`
      };
    },
    function fermat(r) {
      const p = r.choix([5, 7, 11, 13]), a = r.hors(2, 12, [p, 2 * p]), n = (p - 1) * r.ent(5, 30) + r.ent(0, p - 2);
      let v = 1; for (let k = 0; k < n % (p - 1); k++) v = (v * a) % p;
      return {
        enonce: T`À l'aide du petit théorème de Fermat, donne le reste de $${a}^{${n}}$ dans la division par $${p}$.`,
        attendu: N(String(v)),
        indices: [T`$${a}^{${p - 1}}\equiv1\ [${p}]$`, T`$${n}=${p - 1}\times${Math.floor(n / (p - 1))}+${n % (p - 1)}$`], correction: T`$${a}^{${n}}\equiv${a}^{${n % (p - 1)}}\equiv${v}\ [${p}]$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 84. Matrices */
{
  id: "matrices", num: 84, titre: "Calculer avec des matrices", court: "Matrices",
  bo: "Matrices, opérations : somme, produit par un réel, produit. Matrice identité, matrice inverse d'une matrice carrée d'ordre 2. Écriture matricielle d'un système linéaire.",
  prerequis: ["equations"],
  fiche: {
    essentiel: [
      T`Le coefficient ligne $i$, colonne $j$ de $AB$ est le produit de la ligne $i$ de $A$ par la colonne $j$ de $B$ : on multiplie terme à terme et on additionne.`,
      T`En général $AB\neq BA$. La matrice identité $I_2=\begin{pmatrix}1&0\\0&1\end{pmatrix}$ vérifie $AI_2=I_2A=A$.`,
      T`$A=\begin{pmatrix}a&b\\c&d\end{pmatrix}$ est inversible si $ad-bc\neq0$, et $A^{-1}=\frac{1}{ad-bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}$.`
    ],
    methode: ["Produit : ligne par colonne, case par case.", T`Système $AX=B$ : si $A$ est inversible, $X=A^{-1}B$.`, "Remplis la matrice ligne par ligne."],
    piege: "On ne multiplie pas les matrices case par case : le produit se fait ligne × colonne."
  },
  exemple: { enonce: T`Calculer $\begin{pmatrix}1&2\\0&3\end{pmatrix}\begin{pmatrix}4&1\\2&5\end{pmatrix}$.`, etapes: [T`Ligne 1 : $1\times4+2\times2=8$ et $1\times1+2\times5=11$.`, T`Ligne 2 : $0\times4+3\times2=6$ et $0\times1+3\times5=15$.`, T`$\begin{pmatrix}8&11\\6&15\end{pmatrix}$.`] },
  guide(r) {
    const A = [r.ent(-3, 3), r.ent(-3, 3), r.ent(-3, 3), r.ent(-3, 3)], B = [r.ent(-3, 3), r.ent(-3, 3), r.ent(-3, 3), r.ent(-3, 3)], P = mulM(A, B);
    return {
      enonce: T`On calcule $AB$ avec $A=${matT(A)}$ et $B=${matT(B)}$.`,
      etapes: [
        { consigne: "Coefficient ligne 1, colonne 1 ?", attendu: N(String(P[0])), indice: T`$${A[0]}\times${par(B[0])}+${par(A[1])}\times${par(B[2])}$` },
        { consigne: "Donne la matrice AB.", attendu: NU(P.join(";"), [er(A.map((a, i) => a * B[i]).join(";"), "Le produit ne se fait pas case par case.")], { matrice: 2, prefixe: "AB=" }), indice: "Ligne × colonne pour chaque case." }
      ]
    };
  },
  exos: [
    function produit(r) {
      const A = [r.ent(-3, 4), r.ent(-3, 4), r.ent(-3, 4), r.ent(-3, 4)], B = [r.ent(-3, 4), r.ent(-3, 4), r.ent(-3, 4), r.ent(-3, 4)], P = mulM(A, B);
      return {
        enonce: T`Calcule $AB$ avec $A=${matT(A)}$ et $B=${matT(B)}$.`,
        attendu: NU(P.join(";"), [er(A.map((a, i) => a * B[i]).join(";"), "Le produit se fait ligne × colonne, pas case par case."), er(mulM(B, A).join(";"), "Ça, c'est BA : en général AB ≠ BA.")].filter(e => e.valeur !== P.join(";")), { matrice: 2, prefixe: "AB=" }),
        indices: ["Ligne i de A, colonne j de B : produits terme à terme, puis somme."], correction: T`$AB=${matT(P)}$`
      };
    },
    function determinant(r) {
      const A = [r.nz(-3, 3), r.nz(-3, 3), r.ent(-5, 5), r.ent(-5, 5)];
      if (r.oui(.4)) { const k = r.choix([-2, -1, 2]); A[2] = k * A[0]; A[3] = k * A[1]; }      // lignes proportionnelles : non inversible
      const det = A[0] * A[3] - A[1] * A[2];
      return {
        enonce: T`La matrice $A=${matT(A)}$ est-elle inversible ?`,
        attendu: ouiNon(det !== 0, T`$ad-bc=${det}$.`),
        indices: [T`Calcule $ad-bc$.`], correction: T`$ad-bc=${A[0]}\times${par(A[3])}-${par(A[1])}\times${par(A[2])}=${det}$ : ${det ? "inversible" : "non inversible"}.`
      };
    },
    function inverse(r) {
      const [a, b, c, d] = r.choix([[2, 1, 1, 1], [3, 2, 1, 1], [1, 2, 1, 3], [2, 3, 1, 2], [5, 2, 2, 1], [1, 1, 1, 2], [4, 3, 1, 1]]);
      return {
        enonce: T`Donne l'inverse de $A=${matT([a, b, c, d])}$ (son déterminant vaut 1).`,
        attendu: NU([d, -b, -c, a].join(";"), [er([d, b, c, a].join(";"), "On échange a et d, et on change le signe de b et de c.")], { matrice: 2, prefixe: T`A^{-1}=` }),
        indices: [T`$A^{-1}=\frac{1}{ad-bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}$`], correction: T`$A^{-1}=${matT([d, -b, -c, a])}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 85. Graphes */
{
  id: "graphes", num: 85, titre: "Graphes et matrice d'adjacence", court: "Graphes",
  bo: "Graphe orienté ou non, sommets, arêtes, degré, chaîne, cycle. Matrice d'adjacence ; le coefficient (i, j) de Aⁿ compte les chaînes de longueur n de i à j.",
  prerequis: ["matrices"],
  fiche: {
    essentiel: [
      T`La <strong>matrice d'adjacence</strong> $A$ d'un graphe à $n$ sommets a un 1 en ligne $i$, colonne $j$ s'il y a une arête de $i$ vers $j$, et 0 sinon.`,
      T`Le coefficient ligne $i$, colonne $j$ de $A^k$ est le <strong>nombre de chaînes de longueur $k$</strong> de $i$ à $j$.`,
      "Dans un graphe non orienté, la somme des degrés vaut le double du nombre d'arêtes."
    ],
    methode: ["Pour écrire A, parcours les sommets dans l'ordre et note leurs voisins.", "Pour compter les chemins de longueur 2 de i à j : compte les sommets k avec i → k → j.", "Le degré d'un sommet est le nombre d'arêtes qui en partent."],
    piege: "Une chaîne de longueur 2 compte 2 arêtes, donc passe par 3 sommets (pas forcément distincts)."
  },
  exemple: { enonce: "Graphe A–B, B–C, A–C, C–D. Combien de chaînes de longueur 2 de A à D ?", etapes: ["A → ? → D : le sommet du milieu doit être voisin de A et de D.", "Seul C convient.", "Une chaîne : A–C–D."] },
  guide(r) {
    const A = [0, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0], deg = [2, 3, 3, 2];
    const k = r.ent(0, 3);
    return {
      enonce: T`Le graphe non orienté a pour matrice d'adjacence $${texMatrice(A.join(";"), 4)}$ (sommets 1 à 4).`,
      etapes: [
        { consigne: `Degré du sommet ${k + 1} ?`, attendu: N(String(deg[k])), indice: `Somme de la ligne ${k + 1}.` },
        { consigne: "Nombre d'arêtes du graphe ?", attendu: N("5", "fini", [er("10", "La somme des degrés compte chaque arête deux fois.")]), indice: "Somme des degrés ÷ 2." }
      ]
    };
  },
  exos: [
    function chemins2(r) {
      const n = 4, A = Array(16).fill(0);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (r.oui(.6)) A[i * 4 + j] = A[j * 4 + i] = 1;
      const i = r.ent(0, 3), j = r.ent(0, 3); let c = 0; for (let k = 0; k < 4; k++) c += A[i * 4 + k] * A[k * 4 + j];
      return {
        enonce: T`Un graphe a pour matrice d'adjacence $M=${texMatrice(A.join(";"), 4)}$. Combien de chaînes de longueur 2 vont du sommet ${i + 1} au sommet ${j + 1} ?`,
        attendu: N(String(c), "fini", [er(String(A[i * 4 + j]), "Ça, ce sont les chaînes de longueur 1 : il faut M².")].filter(e => e.valeur !== String(c))),
        indices: [T`C'est le coefficient ligne ${i + 1}, colonne ${j + 1} de $M^2$.`, `Produit de la ligne ${i + 1} par la colonne ${j + 1}.`], correction: `Produit de la ligne ${i + 1} par la colonne ${j + 1} : ${c} chaîne${c > 1 ? "s" : ""}.`
      };
    },
    function degres(r) {
      // On tire un vrai graphe simple : les degrés annoncés sont donc réalisables.
      const nS = r.ent(4, 6), deg = Array(nS).fill(0);
      for (let i = 0; i < nS; i++) for (let j = i + 1; j < nS; j++) if (r.oui(.5)) { deg[i]++; deg[j]++; }
      if (deg.includes(0)) return degres(r);
      const s = deg.reduce((t, d) => t + d, 0);
      return {
        enonce: `Un graphe non orienté a ${deg.length} sommets de degrés ${deg.join(", ")}. Combien a-t-il d'arêtes ?`,
        attendu: N(String(s / 2), "fini", [er(String(s), "Chaque arête est comptée deux fois dans la somme des degrés.")]),
        indices: ["Somme des degrés = 2 × nombre d'arêtes."], correction: `${s} ÷ 2 = ${s / 2} arêtes.`
      };
    },
    function adjacence(r) {
      const i = r.ent(1, 4), j = r.hors(1, 4, [i]), arete = r.oui();
      return {
        enonce: `Dans la matrice d'adjacence d'un graphe orienté, le coefficient ligne ${i}, colonne ${j} vaut ${arete ? 1 : 0}. Qu'est-ce que cela signifie ?`,
        attendu: qcm(r, arete ? `Il y a un arc du sommet ${i} vers le sommet ${j}` : `Il n'y a pas d'arc du sommet ${i} vers le sommet ${j}`, [[arete ? `Il y a un arc du sommet ${j} vers le sommet ${i}` : `Il n'y a pas d'arc du sommet ${j} vers le sommet ${i}`, "La ligne donne le départ, la colonne l'arrivée."], [`Le sommet ${i} est de degré ${arete ? 1 : 0}`, "Un coefficient décrit un seul arc, pas un degré."]]),
        indices: ["Ligne = départ, colonne = arrivée."], correction: arete ? `Un arc va de ${i} vers ${j}.` : `Aucun arc ne va de ${i} vers ${j}.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 86. Chaînes de Markov */
{
  id: "markov", num: 86, titre: "Chaînes de Markov à deux états", court: "Markov",
  bo: "Chaîne de Markov, graphe et matrice de transition. Distribution après n étapes : on multiplie la distribution par P. Distribution invariante (état stable).",
  prerequis: ["graphes", "proba-cond"],
  fiche: {
    essentiel: [
      T`Une chaîne de Markov à deux états A et B est décrite par sa <strong>matrice de transition</strong> $P=\begin{pmatrix}1-a&a\\b&1-b\end{pmatrix}$ : la ligne 1 donne les probabilités de passer de A vers A et vers B.`,
      T`Si $\pi_n=(p_n\;\;q_n)$ est la distribution à l'étape $n$, alors $\pi_{n+1}=\pi_nP$.`,
      T`La distribution <strong>invariante</strong> $\pi$ vérifie $\pi=\pi P$ et $p+q=1$ ; ici $\pi=\left(\frac{b}{a+b}\;\;\frac{a}{a+b}\right)$.`
    ],
    methode: ["Chaque ligne de P a pour somme 1.", T`Étape suivante : $p_{n+1}=p_n(1-a)+q_nb$.`, T`État stable : résous $p=p(1-a)+(1-p)b$.`],
    piege: "On multiplie la distribution (ligne) à gauche de la matrice : πP, pas Pπ."
  },
  exemple: { enonce: T`$a=0{,}2$, $b=0{,}3$. État stable ?`, etapes: [T`$p=0{,}8p+0{,}3(1-p)$.`, T`$0{,}5p=0{,}3$, donc $p=0{,}6$.`, T`$\pi=(0{,}6\;\;0{,}4)$.`] },
  guide(r) {
    const a = Q(r.ent(1, 5), 10), b = Q(r.ent(1, 5), 10), p = qDiv(b, qAdd(a, b));
    return {
      enonce: T`Un client change de magasin : de A vers B avec la probabilité $${texDec(a)}$, de B vers A avec la probabilité $${texDec(b)}$.`,
      etapes: [
        { consigne: "Probabilité de rester en A ?", attendu: N(texDec(qSub(Q(1), a))), indice: "La ligne A a pour somme 1." },
        { consigne: "Proportion de clients en A à l'état stable (fraction ou décimal) ?", attendu: N(texQ(p), "fini"), indice: T`$p=\frac{b}{a+b}$` }
      ]
    };
  },
  exos: [
    function etapeSuivante(r) {
      const a = Q(r.ent(1, 5), 10), b = Q(r.ent(1, 5), 10), p0 = Q(r.ent(0, 10), 10), p1 = qAdd(qMul(p0, qSub(Q(1), a)), qMul(qSub(Q(1), p0), b));
      return {
        enonce: T`Matrice de transition $P=${texMatrice([texDec(qSub(Q(1), a)), texDec(a), texDec(b), texDec(qSub(Q(1), b))].join(";"), 2)}$ et $\pi_0=(${texDec(p0)}\;\;${texDec(qSub(Q(1), p0))})$. Calcule la probabilité d'être dans l'état A à l'étape 1.`,
        attendu: N(texDec(p1)),
        indices: [T`$p_1=p_0(1-a)+q_0\,b$`], correction: T`$p_1=${texDec(p0)}\times${texDec(qSub(Q(1), a))}+${texDec(qSub(Q(1), p0))}\times${texDec(b)}=${texDec(p1)}$`
      };
    },
    function stable(r) {
      const a = Q(r.ent(1, 6), 10), b = Q(r.ent(1, 6), 10), p = qDiv(b, qAdd(a, b));
      return {
        enonce: T`Matrice de transition $P=${texMatrice([texDec(qSub(Q(1), a)), texDec(a), texDec(b), texDec(qSub(Q(1), b))].join(";"), 2)}$. Donne la distribution invariante $(p\;;q)$.`,
        attendu: NU(`${texQ(p)};${texQ(qSub(Q(1), p))}`, [er(`${texQ(qSub(Q(1), p))};${texQ(p)}`, T`On résout $p=p(1-a)+(1-p)b$ : vérifie l'ordre.`)].filter(e => !qEq(p, Q(1, 2)))),
        indices: [T`$p=\frac{b}{a+b}$ avec $a=${texDec(a)}$, $b=${texDec(b)}$.`], correction: T`$p=\frac{${texDec(b)}}{${texDec(qAdd(a, b))}}=${texQ(p)}$ et $q=${texQ(qSub(Q(1), p))}$.`
      };
    },
    function sommeLigne(r) {
      const a = Q(r.ent(1, 9), 10);
      return {
        enonce: T`Dans une chaîne de Markov à deux états, la probabilité de passer de A à B est $${texDec(a)}$. Quelle est la probabilité de rester en A ?`,
        attendu: N(texDec(qSub(Q(1), a)), "fini", [er(texDec(a), "Chaque ligne de la matrice de transition a pour somme 1.")].filter(e => !qEq(a, Q(1, 2)))),
        indices: ["La somme des probabilités qui partent d'un état vaut 1."], correction: T`$1-${texDec(a)}=${texDec(qSub(Q(1), a))}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 87. Lois à densité */
{
  id: "lois-densite", num: 87, titre: "Lois à densité : uniforme et exponentielle", court: "Lois à densité",
  bo: "Loi à densité sur un intervalle. Loi uniforme sur [a ; b], loi exponentielle de paramètre λ : probabilités, espérance. Absence de mémoire.",
  prerequis: ["integrales"],
  fiche: {
    essentiel: [
      T`Pour une loi à densité $f$, $P(c\leqslant X\leqslant d)=\int_c^d f(x)\,dx$ ; $P(X=c)=0$.`,
      T`<strong>Loi uniforme</strong> sur $[a\,;b]$ : $P(c\leqslant X\leqslant d)=\frac{d-c}{b-a}$ et $E(X)=\frac{a+b}{2}$.`,
      T`<strong>Loi exponentielle</strong> de paramètre $\lambda>0$, de densité $\lambda e^{-\lambda x}$ sur $[0\,;+\infty[$ : pour $t\geqslant0$, $P(X\leqslant t)=1-e^{-\lambda t}$, $P(X>t)=e^{-\lambda t}$ et $E(X)=\frac{1}{\lambda}$.`,
      T`La loi exponentielle est <strong>sans mémoire</strong> : $P_{X>s}(X>s+t)=P(X>t)$. Avoir déjà attendu ne change rien à la suite.`
    ],
    methode: ["Uniforme : proportion de longueur.", T`Exponentielle : passe par $P(X>t)=e^{-\lambda t}$ ; pour $P(s\leqslant X\leqslant t)=e^{-\lambda s}-e^{-\lambda t}$.`, "Durée de vie sans vieillissement : modèle exponentiel."],
    piege: T`Pour une loi à densité, $P(X\leqslant t)=P(X<t)$ : l'inégalité large ou stricte ne change rien.`
  },
  exemple: { enonce: T`$X$ suit la loi exponentielle de paramètre $0{,}5$. Calculer $P(X>2)$.`, etapes: [T`$P(X>t)=e^{-\lambda t}$.`, T`$P(X>2)=e^{-0{,}5\times2}$.`, T`$=e^{-1}\approx0{,}368$.`] },
  guide(r) {
    const a = r.ent(0, 5), b = a + r.choix([10, 20, 5]), c = r.ent(a, b - 2), d = r.ent(c + 1, b);
    return {
      enonce: T`$X$ suit la loi uniforme sur $[${a}\,;${b}]$.`,
      etapes: [
        { consigne: T`Calcule $P(${c}\leqslant X\leqslant${d})$ (fraction ou décimal).`, attendu: N(texQ(Q(d - c, b - a)), "fini"), indice: T`$\frac{d-c}{b-a}$` },
        { consigne: "Espérance de X ?", attendu: N(texDec(Q(a + b, 2))), indice: "Le milieu de l'intervalle." }
      ]
    };
  },
  exos: [
    function uniforme(r) {
      const a = r.ent(0, 10), L = r.choix([10, 20, 30, 60]), b = a + L, c = r.ent(a, b - 2), d = r.ent(c + 1, b);
      return {
        enonce: T`$X$ suit la loi uniforme sur $[${a}\,;${b}]$. Calcule $P(${c}\leqslant X\leqslant${d})$.`,
        attendu: N(texQ(Q(d - c, L)), "fini", [er(texQ(Q(d - c, b)), T`On divise par la longueur de l'intervalle, $${b}-${a}=${L}$.`)].filter(e => a !== 0)),
        indices: [T`$P=\frac{d-c}{b-a}$`], correction: T`$\frac{${d}-${c}}{${L}}=${texQ(Q(d - c, L))}$`
      };
    },
    function exponentielleP(r) {
      const lam = r.choix([[T`0{,}5`, 2, 1], [T`0{,}1`, 10, 1], [T`2`, 1, 2], [T`0{,}2`, 5, 1], [T`0{,}25`, 4, 1]]), sup = r.oui();
      const [lt, t, prod] = lam;
      return {
        enonce: T`$X$ suit la loi exponentielle de paramètre $\lambda=${lt}$. Calcule $P(X${sup ? ">" : T`\leqslant`}${t})$ (valeur exacte).`,
        attendu: RE(sup ? T`e^{-${prod}}` : T`1-e^{-${prod}}`, [er(sup ? T`1-e^{-${prod}}` : T`e^{-${prod}}`, sup ? T`$P(X>t)=e^{-\lambda t}$ : c'est le complément de $P(X\leqslant t)$.` : T`$P(X\leqslant t)=1-e^{-\lambda t}$.`)]),
        indices: [T`$P(X\leqslant t)=1-e^{-\lambda t}$`, T`$\lambda t=${prod}$`], correction: sup ? T`$e^{-${lt}\times${t}}=e^{-${prod}}$` : T`$1-e^{-${lt}\times${t}}=1-e^{-${prod}}$`
      };
    },
    function esperanceExp(r) {
      const [lt, e] = r.choix([[T`0{,}5`, "2"], [T`0{,}1`, "10"], [T`0{,}02`, "50"], [T`0{,}25`, "4"], ["2", T`0{,}5`], [T`0{,}001`, "1000"]]);
      return {
        enonce: T`La durée de vie (en années) d'un composant suit la loi exponentielle de paramètre $${lt}$. Quelle est sa durée de vie moyenne ?`,
        attendu: N(e, "fini", [er(lt, T`L'espérance est $\frac{1}{\lambda}$, pas $\lambda$.`)]),
        indices: [T`$E(X)=\frac{1}{\lambda}$`], correction: T`$E(X)=\frac{1}{${lt}}=${e}$ ${e === T`0{,}5` ? "an" : "ans"}.`
      };
    },
    function sansMemoire(r) {
      const [lt, t, k] = r.choix([[T`0{,}5`, 2, 1], [T`0{,}1`, 10, 1], [T`0{,}2`, 10, 2], [T`0{,}25`, 4, 1], [T`0{,}1`, 20, 2]]), m = r.choix([1, 2]), s = m * t;
      return {
        enonce: T`La durée de vie $X$ d'un appareil, en années, suit la loi exponentielle de paramètre $${lt}$. L'appareil fonctionne déjà depuis $${s}$ ans. Quelle est la probabilité qu'il fonctionne encore plus de $${t}$ ans à partir de maintenant ? (valeur exacte)`,
        attendu: RE(`e^{-${k}}`, [er(`e^{-${(m + 1) * k}}`, T`Ça, c'est $P(X>${s + t})$ : tu ne tiens pas compte du fait que l'appareil fonctionne déjà depuis $${s}$ ans.`), er(`1-e^{-${k}}`, T`Ça, c'est la probabilité du contraire : $P(X>t)=e^{-\lambda t}$.`)]),
        indices: [T`Loi sans mémoire : $P_{X>${s}}(X>${s + t})=P(X>${t})$.`],
        correction: T`La loi exponentielle est sans mémoire : $P_{X>${s}}(X>${s + t})=P(X>${t})=e^{-${lt}\times${t}}=e^{-${k}}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 89. Lois discrètes : uniforme et géométrique */
{
  id: "lois-discretes", num: 89, papier: 6, titre: "Lois discrètes : uniforme et géométrique", court: "Lois discrètes",
  bo: "Loi uniforme sur les entiers de 1 à n : espérance. Loi géométrique : définition, expression, espérance, représentation graphique, absence de mémoire. Reconnaître les situations qui relèvent de ces lois.",
  prerequis: ["bernoulli-repetition"],
  fiche: {
    essentiel: [
      T`<strong>Loi uniforme</strong> sur $\{1\,;2\,;\dots\,;n\}$ : les $n$ valeurs ont la même probabilité $\frac{1}{n}$, et $E(X)=\frac{n+1}{2}$.`,
      T`<strong>Loi géométrique</strong> de paramètre $p$ : on répète une épreuve de Bernoulli, de façon indépendante, et $X$ est le rang du <strong>premier succès</strong>. $P(X=k)=(1-p)^{k-1}p$ pour $k\geqslant1$, et $E(X)=\frac{1}{p}$.`,
      T`$P(X>k)=(1-p)^k$ : les $k$ premiers essais sont des échecs.`,
      T`La loi géométrique est <strong>sans mémoire</strong> : $P_{X>s}(X>s+t)=P(X>t)$. Les échecs passés ne changent rien à la suite.`
    ],
    methode: ["« Rang du premier succès », « nombre d'essais jusqu'à… » : loi géométrique.", "« Nombre de succès en n essais » : loi binomiale.", T`Pour $P(X=k)$ : $k-1$ échecs, puis un succès.`],
    piege: T`Dans $P(X=k)$, l'exposant est $k-1$, pas $k$ : le dernier essai est le succès.`
  },
  exemple: {
    enonce: T`On lance un dé équilibré jusqu'à obtenir un six. Quelle est la probabilité que le premier six arrive au troisième lancer ?`,
    etapes: [T`Le rang $X$ du premier six suit la loi géométrique de paramètre $p=\frac{1}{6}$.`, T`Il faut deux échecs, puis un succès : $P(X=3)=\left(\frac{5}{6}\right)^2\times\frac{1}{6}$.`, T`$P(X=3)=\frac{25}{216}\approx0{,}116$. En moyenne, il faut $E(X)=6$ lancers.`]
  },
  guide(r) {
    const [ctx, p] = tirageGeo(r), q = qSub(Q(1), p), k = r.ent(2, 3), v = qMul(k === 2 ? q : qMul(q, q), p);
    return {
      enonce: T`${ctx} On note $X$ le rang du premier succès.`,
      etapes: [
        { consigne: "Quelle est la probabilité d'un échec à un essai ?", attendu: N(texQ(q), "fini", [er(texQ(p), "Ça, c'est la probabilité d'un succès.")].filter(e => e.valeur !== texQ(q))), indice: T`$1-p=1-${texQ(p)}$` },
        { consigne: T`Combien d'échecs faut-il avant un premier succès au rang ${k} ?`, attendu: N(String(k - 1), "fini", [er(String(k), "Le dernier essai est le succès.")]), indice: T`Les essais ${k === 2 ? "avant le deuxième" : "avant le troisième"}.` },
        { consigne: T`Calcule $P(X=${k})$ (fraction ou décimal).`, attendu: N(texQ(v), "fini"), indice: T`$(1-p)^{${k - 1}}\times p$` }
      ]
    };
  },
  exos: [
    function geometrique(r) {
      const [ctx, p] = tirageGeo(r), q = qSub(Q(1), p), k = r.ent(2, 3), qk = k === 2 ? q : qMul(q, q), v = qMul(qk, p), exp = k === 2 ? "" : "^2";
      return {
        enonce: T`${ctx} On note $X$ le rang du premier succès. Calcule $P(X=${k})$ (fraction ou décimal).`,
        attendu: N(texQ(v), "fini", [er(texQ(qMul(qMul(qk, q), p)), T`L'exposant est $k-1$ : il y a ${k - 1} échec${k > 2 ? "s" : ""} avant le succès.`), er(texQ(qMul(Q(k), v)), T`Un seul chemin convient : le succès est au rang ${k}, pas ailleurs.`)]),
        indices: [T`Il faut ${k - 1} échec${k > 2 ? "s" : ""}, puis un succès.`], correction: T`$X$ suit la loi géométrique de paramètre $${texQ(p)}$. ${k - 1} échec${k > 2 ? "s" : ""}, puis un succès : $P(X=${k})=${k === 2 ? texQ(q) : T`\left(${texQ(q)}\right)`}${exp}\times${texQ(p)}=${texQ(v)}$.`
      };
    },
    function esperanceGeo(r) {
      const [ctx, p] = tirageGeo(r);
      return {
        enonce: T`${ctx} En moyenne, combien d'essais faut-il pour obtenir le premier succès ?`,
        attendu: N(texQ(qDiv(Q(1), p)), "fini", [er(texQ(p), T`Ça, c'est $p$ : l'espérance de la loi géométrique est $\frac{1}{p}$.`)]),
        indices: [T`Loi géométrique : $E(X)=\frac{1}{p}$.`], correction: T`Le rang du premier succès suit la loi géométrique de paramètre $p=${texQ(p)}$ : $E(X)=\frac{1}{p}=${texQ(qDiv(Q(1), p))}$ essais en moyenne.`
      };
    },
    function auDela(r) {
      const [ctx, p] = tirageGeo(r), q = qSub(Q(1), p), v = qMul(q, q);
      return {
        enonce: T`${ctx} On note $X$ le rang du premier succès. Calcule $P(X>2)$ (fraction ou décimal).`,
        attendu: N(texQ(v), "fini", [er(texQ(qSub(Q(1), v)), T`Ça, c'est $P(X\leqslant2)$, l'événement contraire.`), er(texQ(qMul(q, p)), T`Ça, c'est $P(X=2)$.`)].filter((e, i, l) => e.valeur !== texQ(v) && l.findIndex(x => x.valeur === e.valeur) === i)),
        indices: [T`$X>2$ signifie que les deux premiers essais sont des échecs.`], correction: T`Les deux premiers essais sont des échecs : $P(X>2)=(1-p)^2=\left(${texQ(q)}\right)^2=${texQ(v)}$.`
      };
    },
    function uniformeDiscrete(r) {
      const n = r.choix([6, 8, 10, 12, 20]), k = r.ent(2, n - 2), esp = r.oui();
      return {
        enonce: T`On fait tourner une roue partagée en ${n} secteurs égaux, numérotés de 1 à ${n}. On note $X$ le numéro obtenu. ${esp ? T`Calcule l'espérance $E(X)$.` : T`Calcule $P(X\leqslant${k})$ (fraction ou décimal).`}`,
        attendu: esp ? N(texDec(Q(n + 1, 2)), "fini", [er(texDec(Q(n, 2)), T`$E(X)=\frac{n+1}{2}$ : la moyenne de $1$ et de $${n}$.`)]) : N(texQ(Q(k, n)), "fini", [er(texQ(Q(k - 1, n)), T`$X\leqslant${k}$ : le numéro ${k} compte aussi.`)]),
        indices: [esp ? T`Loi uniforme sur $\{1\,;\dots\,;n\}$ : $E(X)=\frac{n+1}{2}$.` : T`Chaque numéro a la probabilité $\frac{1}{${n}}$.`],
        correction: esp ? T`$X$ suit la loi uniforme sur $\{1\,;\dots\,;${n}\}$ : $E(X)=\frac{${n}+1}{2}=${texDec(Q(n + 1, 2))}$.` : T`Les ${k} numéros de 1 à ${k} conviennent : $P(X\leqslant${k})=${k}\times\frac{1}{${n}}=${texQ(Q(k, n))}$.`
      };
    },
    function memoireGeo(r) {
      const [ctx, p] = tirageGeo(r), q = qSub(Q(1), p), s = r.ent(3, 8), v = qMul(q, q);
      return {
        enonce: T`${ctx} Les ${s} premiers essais ont été des échecs. Quelle est la probabilité que les deux suivants le soient aussi ? (fraction ou décimal)`,
        attendu: N(texQ(v), "fini", [er(texQ(q), "Ça, c'est la probabilité d'un seul échec de plus."), er(texQ(qSub(Q(1), v)), "Ça, c'est la probabilité d'avoir au moins un succès aux deux essais suivants.")].filter((e, i, l) => e.valeur !== texQ(v) && l.findIndex(x => x.valeur === e.valeur) === i)),
        indices: ["La loi géométrique est sans mémoire : les échecs passés ne changent rien."], correction: T`La loi géométrique est sans mémoire : $P_{X>${s}}(X>${s + 2})=P(X>2)=\left(${texQ(q)}\right)^2=${texQ(v)}$.`
      };
    },
    function reconnaitreLoi(r) {
      const n = r.choix([10, 20, 30]), lois = { g: "la loi géométrique", b: "la loi binomiale", u: "la loi uniforme" };
      const [txt, bon, msg] = r.choix([
        ["On appelle au hasard des numéros de téléphone jusqu'à ce que quelqu'un décroche. X est le nombre d'appels passés.", "g", { b: "Le nombre d'essais n'est pas fixé d'avance : on s'arrête au premier succès.", u: "Les valeurs de X n'ont pas toutes la même probabilité." }],
        [`On interroge ${n} clients, de façon indépendante ; chacun est satisfait avec la même probabilité. X est le nombre de clients satisfaits.`, "b", { g: `On ne cherche pas le premier client satisfait : on compte les succès parmi ${n} essais.`, u: "Les valeurs de X n'ont pas toutes la même probabilité." }],
        [`On tire au hasard un jeton parmi ${n} jetons numérotés de 1 à ${n}. X est le numéro du jeton.`, "u", { g: "Il n'y a qu'un tirage : on ne répète pas une épreuve.", b: "On ne compte pas des succès : X est un numéro." }],
        ["On lance une pièce équilibrée. X est le rang du premier « pile ».", "g", { b: "X est un rang, pas un nombre de succès.", u: T`$P(X=1)=\frac12$ et $P(X=2)=\frac14$ : les probabilités sont différentes.` }],
        [`Un tireur réussit chaque tir avec la même probabilité, de façon indépendante. X est le nombre de cibles touchées en ${n} tirs.`, "b", { g: T`Le nombre de tirs est fixé à $${n}$ : on compte les succès.`, u: "Les valeurs de X n'ont pas toutes la même probabilité." }]]);
      return {
        enonce: `${txt.replace(/\bX\b/g, "$X$")} Quelle loi suit $X$ ?`,
        attendu: qcm(r, lois[bon], Object.entries(msg).map(([k, m]) => [lois[k], m.replace(/(^|[^$\w(])X\b/g, "$1$$X$$")])),
        indices: ["Rang du premier succès, nombre de succès, ou valeurs toutes aussi probables ?"], correction: { g: T`$X$ est le rang du premier succès dans une répétition d'épreuves indépendantes : loi géométrique.`, b: T`$X$ compte les succès dans un nombre fixé d'épreuves identiques et indépendantes : loi binomiale.`, u: T`Toutes les valeurs de $X$ ont la même probabilité : loi uniforme.` }[bon]
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 88. Ajustement exponentiel */
{
  id: "ajustement-exponentiel", num: 88, titre: "Ajustement exponentiel par changement de variable", court: "Ajustement exponentiel",
  bo: "Série statistique à deux variables ; changement de variable z = ln y pour se ramener à un ajustement affine ; estimation.",
  prerequis: ["ajustement-affine", "logarithme"],
  fiche: {
    essentiel: [
      T`Quand $y$ croît de façon exponentielle, les points $(x\,;\ln y)$ sont presque alignés : on pose $z=\ln y$ et on ajuste $z=ax+b$.`,
      T`De $\ln y=ax+b$ on revient à $y=e^{ax+b}=e^b\times(e^a)^x$ : un modèle de la forme $y=k\,q^x$.`,
      T`Le coefficient multiplicateur par unité de $x$ est $q=e^a$ ; le taux d'évolution associé est $e^a-1$.`
    ],
    methode: ["Repère le changement de variable proposé (souvent z = ln y).", "Fais l'ajustement affine sur (x ; z), puis reviens à y avec l'exponentielle.", "Pour estimer, calcule z puis y = e^z."],
    piege: T`Si $z=0{,}2x+3$, alors $y=e^{0{,}2x+3}$, et non $0{,}2x+3$ : il faut revenir à $y$.`
  },
  exemple: { enonce: T`On a ajusté $z=\ln y$ par $z=0{,}1x+2$. Exprimer $y$ et estimer $y$ pour $x=10$.`, etapes: [T`$y=e^{0{,}1x+2}$.`, T`Pour $x=10$ : $y=e^{3}$.`, T`$y\approx20{,}1$.`] },
  guide(r) {
    const a = r.choix([1, 2, 3]), b = r.ent(1, 4), x = r.ent(1, 3);
    return {
      enonce: T`On a posé $z=\ln y$ et obtenu l'ajustement $z=${a === 1 ? "" : a}x+${b}$.`,
      etapes: [
        { consigne: T`Exprime $y$ en fonction de $x$.`, attendu: FN(T`e^{${texPoly({ 1: a, 0: b })}}`, [er(texPoly({ 1: a, 0: b }), "Ça, c'est z : on revient à y avec l'exponentielle.")], { prefixe: "y=" }), indice: T`$y=e^z$` },
        { consigne: T`Estime $y$ pour $x=${x}$ (valeur exacte).`, attendu: RE(T`e^{${a * x + b}}`), indice: T`$z=${a * x + b}$` }
      ]
    };
  },
  exos: [
    function retour(r) {
      const a = r.choix([Q(1, 10), Q(2, 10), Q(5, 100), Q(3, 10)]), b = r.ent(1, 5);
      return {
        enonce: T`On a posé $z=\ln y$ et obtenu $z=${texDec(a)}x+${b}$. Exprime $y$ en fonction de $x$.`,
        attendu: FN(T`e^{${texDec(a)}x+${b}}`, [er(T`${texDec(a)}x+${b}`, "Ça, c'est z = ln y : reviens à y avec l'exponentielle.")], { prefixe: "y=" }),
        indices: [T`$\ln y=z\iff y=e^z$`], correction: T`$y=e^{${texDec(a)}x+${b}}$`
      };
    },
    function estimer(r) {
      const a = r.choix([Q(1, 10), Q(2, 10), Q(1, 2)]), b = r.ent(1, 4), x = r.choix([10, 20, 2, 4]), z = qAdd(qMul(a, Q(x)), Q(b));
      if (!qEnt(z)) return estimer(r);
      return {
        enonce: T`L'ajustement est $\ln y=${texDec(a)}x+${b}$. Estime $y$ pour $x=${x}$ (valeur exacte).`,
        attendu: RE(T`e^{${texQ(z)}}`, [er(texQ(z), "Ça, c'est ln y : il faut encore prendre l'exponentielle.")]),
        indices: [T`$\ln y=${texQ(z)}$`], correction: T`$\ln y=${texQ(z)}$ donc $y=e^{${texQ(z)}}$.`
      };
    },
    function taux(r) {
      const [aT, q, t] = r.choix([[T`\ln(1{,}05)`, T`1{,}05`, 5], [T`\ln(1{,}2)`, T`1{,}2`, 20], [T`\ln(1{,}1)`, T`1{,}1`, 10], [T`\ln(0{,}9)`, T`0{,}9`, -10]]);
      return {
        enonce: T`Un ajustement donne $\ln y=${aT}\,x+3$. Quel est le taux d'évolution de $y$ par unité de $x$, en pourcentage ?`,
        attendu: N(String(t), "fini", [], { suffixe: T`\,\%`, pourcent: true }),
        indices: [T`$y=e^3\times\left(e^{${aT}}\right)^x=e^3\times${q}^x$`], correction: T`Coefficient multiplicateur $${q}$ : ${t > 0 ? "hausse" : "baisse"} de $${Math.abs(t)}\,\%$ par unité.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
}
);
