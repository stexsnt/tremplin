"use strict";
/* Première : mathématiques spécifiques (intégrées à l'enseignement scientifique, voie générale) et
   première technologique (STMG et autres séries, enseignement commun). Programmes du BO du 2 avril 2026.
   Une capacité peut appartenir à plusieurs niveaux : elle est alors partagée (même fiche, même progression).
   Certaines capacités reprennent des générateurs existants (reprise), choisis pour coller au programme. */

const reprise = (id, nom) => capParId(id).exos.find(g => g.name === nom);
const tab2 = (nx, xs, ny, ys) => `<table class="tab-enonce"><tbody><tr><th scope="row">${nx}</th>${xs.map(x => `<td>$${x}$</td>`).join("")}</tr><tr><th scope="row">${ny}</th>${ys.map(y => `<td>$${y}$</td>`).join("")}</tr></tbody></table>`;
const facteurs = (a, ks) => `${coefT(a)}${ks.map(facX).join("")}`;

DOMAINES.push(
  { id: "ms-info", niveau: "Première spécifique", titre: "Information chiffrée", resume: "Taux d'évolution, évolutions successives et réciproques, tableaux croisés, nuage de points et ajustement affine.", capacites: ["evolutions", "croises", "ajustement-affine"] },
  { id: "ms-alea", niveau: "Première spécifique", titre: "Phénomènes aléatoires", resume: "Probabilités conditionnelles, indépendance, répétition d'épreuves de Bernoulli identiques et indépendantes.", capacites: ["proba-cond", "bernoulli-repetition"] },
  { id: "ms-evolution", niveau: "Première spécifique", titre: "Phénomènes d'évolution", resume: "Croissance linéaire et exponentielle avec les suites, modèle quadratique sous forme factorisée, fonctions x ↦ aˣ et taux moyen.", capacites: ["suites-modeles", "degre2-factorise", "fonction-exp-ax"] },
  { id: "ms-variation", niveau: "Première spécifique", titre: "Variation instantanée, variation globale", resume: "Nombre dérivé et tangente, fonction dérivée d'un polynôme, sens de variation et extremums.", capacites: ["tangente", "derivee-polynome"] },
  { id: "tt-evolutions", niveau: "Première techno", titre: "Proportions, évolutions, indices", resume: "Proportions de proportions, coefficient multiplicateur, évolutions successives et réciproques, indices base 100.", capacites: ["proportions", "evolutions", "indices"] },
  { id: "tt-suites", niveau: "Première techno", titre: "Suites numériques", resume: "Calculer des termes, reconnaître une croissance linéaire ou exponentielle, raison, seuil.", capacites: ["suites-calcul", "suites-modeles"] },
  { id: "tt-fonctions", niveau: "Première techno", titre: "Fonctions polynômes", resume: "Second degré sous forme factorisée (racines, sommet, signe), degré 3 et racine cubique.", capacites: ["degre2-factorise", "degre3"] },
  { id: "tt-derivation", niveau: "Première techno", titre: "Dérivation", resume: "Nombre dérivé, tangente, dérivée d'un polynôme de degré 3 au plus, variations et extremums.", capacites: ["nombre-derive", "derivee-polynome"] },
  { id: "tt-stats", niveau: "Première techno", titre: "Statistiques à deux variables", resume: "Tableaux croisés et fréquences conditionnelles, nuage de points, point moyen, ajustement affine.", capacites: ["croises", "ajustement-affine"] },
  { id: "tt-probas", niveau: "Première techno", titre: "Probabilités", resume: "Probabilités conditionnelles, probabilités totales, épreuves indépendantes, variable aléatoire et espérance.", capacites: ["proba-cond", "probas-totales", "bernoulli-repetition", "va-techno"] }
);

CAPACITES.push(
/* ===================================================================== 52. Second degré factorisé */
{
  id: "degre2-factorise", num: 52, titre: "Second degré sous forme factorisée", court: "Forme factorisée",
  bo: "Fonctions polynômes de degré 2 : allure de la parabole, axe de symétrie, sommet, tableau de variations ; racines et signe d'une expression donnée sous forme factorisée a(x − x₁)(x − x₂). Le discriminant n'est pas au programme.",
  prerequis: ["produit-nul", "signes"],
  fiche: {
    essentiel: [
      T`Si $f(x)=a(x-x_1)(x-x_2)$, les <strong>racines</strong> de $f$ sont $x_1$ et $x_2$ : ce sont les abscisses des points où la parabole coupe l'axe des abscisses.`,
      T`La parabole a pour <strong>axe de symétrie</strong> la droite d'équation $x=\frac{x_1+x_2}{2}$ : l'abscisse du sommet est le milieu des racines.`,
      T`Si $a>0$, la parabole est tournée vers le haut (minimum au sommet) ; si $a<0$, vers le bas (maximum).`,
      T`$f(x)$ est du signe de $a$ à l'extérieur des racines, du signe contraire entre les racines.`
    ],
    methode: [
      "Racines : un produit est nul si l'un de ses facteurs est nul.",
      T`Sommet : calcule $\alpha=\frac{x_1+x_2}{2}$, puis $f(\alpha)$.`,
      "Signe : place les racines dans un tableau de signes, ou retiens « signe de a à l'extérieur »."
    ],
    piege: T`Dans $(x+3)$, la racine est $-3$ et non $3$ : on résout $x+3=0$.`
  },
  exemple: {
    enonce: T`$f(x)=2(x-1)(x-5)$. Racines, sommet et signe.`,
    etapes: [T`Racines : $1$ et $5$.`, T`Sommet : $\alpha=\frac{1+5}{2}=3$ et $f(3)=2\times2\times(-2)=-8$, donc $S(3\,;-8)$.`, T`$a=2>0$ : $f(x)<0$ sur $]1\,;5[$ et $f(x)>0$ à l'extérieur.`]
  },
  guide(r) {
    const a = r.choix([1, 2, -1, 3, -2]), x1 = r.ent(-6, 3), x2 = x1 + 2 * r.ent(1, 4), al = (x1 + x2) / 2, be = a * (al - x1) * (al - x2);
    return {
      enonce: T`On étudie $f(x)=${facteurs(a, [x1, x2])}$.`,
      etapes: [
        { consigne: "Donne les racines de f.", attendu: SOL(`${x1};${x2}`, x1 === -x2 ? [] : [er(`${-x1};${-x2}`, "On résout chaque facteur égal à 0 : attention au signe.")]), indice: "Un produit est nul si l'un des facteurs est nul." },
        { consigne: T`Donne l'abscisse $\alpha$ du sommet.`, attendu: N(String(al), "fini", al ? [er(String(x1 + x2), "C'est le milieu des racines : n'oublie pas de diviser par 2.")] : [], { prefixe: T`\alpha=` }), indice: T`$\alpha=\frac{x_1+x_2}{2}$` },
        { consigne: T`Calcule l'ordonnée du sommet, $f(${al})$.`, attendu: N(String(be)), indice: T`$f(${al})=${coefT(a) === "-" ? "-" : coefT(a) ? coefT(a) + T`\times` : ""}(${al}${plusT(-x1)})(${al}${plusT(-x2)})$` }
      ]
    };
  },
  exos: [
    function racines(r) {
      const a = r.choix([1, 2, -1, 3, -4, 5]), x1 = r.ent(-7, 4), x2 = r.ent(x1 + 1, 8);
      return {
        enonce: T`Quelles sont les racines de $f(x)=${facteurs(a, [x1, x2])}$ ?`,
        attendu: SOL(`${x1};${x2}`, [...(x1 === -x2 ? [] : [er(`${-x1};${-x2}`, T`Pour $(${affine(1, -x1)})$, on résout $${affine(1, -x1)}=0$ : attention au signe.`)]), ...(a !== 1 ? [er(`${a};${x1};${x2}`, `${a} n'est pas une racine : c'est un coefficient, il ne s'annule jamais.`)] : [])]),
        indices: ["Un produit est nul si l'un des facteurs est nul."],
        correction: T`$f(x)=0\iff ${affine(1, -x1)}=0$ ou $${affine(1, -x2)}=0$ : les racines sont $${x1}$ et $${x2}$.`
      };
    },
    function sommet(r) {
      const a = r.choix([1, 2, -1, 3, -2]), x1 = r.ent(-7, 4), x2 = r.ent(x1 + 1, 8), al = Q(x1 + x2, 2);
      return {
        enonce: T`La parabole d'équation $y=${facteurs(a, [x1, x2])}$ a un axe de symétrie vertical. Quelle est l'abscisse de son sommet ?`,
        attendu: N(texDec(al), "fini", al.n ? [er(String(x1 + x2), "C'est le milieu des deux racines : divise la somme par 2."), er(texDec(qNeg(al)), "Les racines sont les valeurs qui annulent chaque facteur : attention au signe.")] : [], { prefixe: T`\alpha=` }),
        indices: [T`Les racines sont $${x1}$ et $${x2}$.`, T`$\alpha=\frac{x_1+x_2}{2}$`],
        correction: T`$\alpha=\frac{${x1}+${par(x2)}}{2}=${texDec(al)}$`
      };
    },
    function signe(r) {
      const a = r.choix([1, 2, -1, -3, 4]), x1 = r.ent(-7, 4), x2 = r.ent(x1 + 1, 8), op = a > 0 ? r.choix(["<", "<="]) : r.choix([">", ">="]), ferme = op.length === 2, V = I(x1, x2, !ferme, !ferme);
      return {
        enonce: T`Résous l'inéquation $${facteurs(a, [x1, x2])}${opTex[op]}0$.`,
        attendu: INT(V, [{ valeur: I(-x2, -x1, !ferme, !ferme), msg: "Vérifie les racines : chaque facteur s'annule pour la valeur de signe contraire." }]),
        indices: [T`Les racines sont $${x1}$ et $${x2}$.`, T`$a=${a}$ : entre les racines, $f(x)$ est ${a > 0 ? "négatif" : "positif"}.`],
        correction: T`$a${a > 0 ? ">" : "<"}0$ : l'expression est ${a > 0 ? "négative" : "positive"} entre les racines, $S=${texIntervalle(V)}$.`
      };
    },
    function allure(r) {
      const a = r.choix([1, 2, -1, -3, 3, -2]), x1 = r.ent(-6, 3), x2 = r.ent(x1 + 1, 7);
      const bonne = a > 0 ? "Décroissante puis croissante" : "Croissante puis décroissante";
      return {
        enonce: T`Comment varie $f(x)=${facteurs(a, [x1, x2])}$ sur $\mathbb{R}$ ?`,
        attendu: qcm(r, bonne, [[a > 0 ? "Croissante puis décroissante" : "Décroissante puis croissante", T`Le signe de $a=${a}$ indique si la parabole est tournée vers le haut ou vers le bas.`], ["Toujours croissante", "Une parabole change toujours de sens de variation, au sommet."]]),
        indices: [T`Regarde le signe de $a$, le coefficient devant les parenthèses.`],
        correction: T`$a=${a}${a > 0 ? ">" : "<"}0$ : la parabole est tournée vers ${a > 0 ? "le haut, f admet un minimum" : "le bas, f admet un maximum"} en $x=${texDec(Q(x1 + x2, 2))}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 53. Degré 3 */
{
  id: "degre3", num: 53, titre: "Fonctions polynômes de degré 3", court: "Degré 3",
  bo: "Fonctions x ↦ ax³ et x ↦ ax³ + b. Racines et signe d'un polynôme donné sous la forme a(x − x₁)(x − x₂)(x − x₃). Équation x³ = c, racine cubique.",
  prerequis: ["degre2-factorise", "puissances"],
  fiche: {
    essentiel: [
      T`La courbe de $x\mapsto x^3$ « monte » sur tout $\mathbb{R}$ : la fonction cube est croissante. Celle de $x\mapsto ax^3$ aussi si $a>0$, elle descend si $a<0$.`,
      T`L'équation $x^3=c$ a <strong>une seule</strong> solution, la racine cubique $\sqrt[3]{c}$ : par exemple $x^3=-8\iff x=-2$.`,
      T`$a(x-x_1)(x-x_2)(x-x_3)$ s'annule en $x_1$, $x_2$ et $x_3$ ; son signe s'obtient avec un tableau de signes.`
    ],
    methode: [
      T`Pour $x^3=c$, cherche le nombre dont le cube vaut $c$ ($2^3=8$, $3^3=27$, $4^3=64$, $5^3=125$).`,
      "Pour le signe en un point, compte le nombre de facteurs négatifs, sans oublier le coefficient a.",
      T`$x^3$, c'est $x\times x\times x$, pas $3x$.`
    ],
    piege: T`$x^3=8$ n'a qu'une solution, $2$ : $(-2)^3=-8$. Contrairement à $x^2=4$, il n'y a pas de solution négative.`
  },
  exemple: {
    enonce: T`Résoudre $2x^3+54=0$.`,
    etapes: [T`$2x^3=-54$, donc $x^3=-27$.`, T`$(-3)^3=-27$.`, T`Une seule solution : $x=-3$.`]
  },
  guide(r) {
    const k = r.nz(-5, 5), a = r.choix([1, 2, 3, -2]), b = -a * (k ** 3);
    return {
      enonce: T`On résout $${texPoly({ 3: a, 0: b })}=0$.`,
      etapes: [
        { consigne: T`Isole $x^3$ : que vaut $x^3$ ?`, attendu: N(String(k ** 3), "fini", [er(String(-(k ** 3)), "Fais passer la constante de l'autre côté : elle change de signe.")], { prefixe: "x^3=" }), indice: T`$${texPoly({ 3: a })}=${-b}$${a === 1 ? "" : T`, puis divise par $${a}$`}.` },
        { consigne: "Donne la ou les solutions.", attendu: SOL(String(k), [er(`${k};${-k}`, T`$x^3=c$ n'a qu'une solution : le cube d'un nombre négatif est négatif.`)]), indice: `Quel nombre au cube donne ${k ** 3} ?` }
      ]
    };
  },
  exos: [
    function cube(r) {
      const k = r.nz(-5, 5), c = k ** 3;
      return {
        enonce: T`Résous l'équation $x^3=${c}$.`,
        attendu: SOL(String(k), [er(`${k};${-k}`, T`Une seule solution : $(${-k})^3=${-c}$, pas $${c}$.`), er(texQ(Q(c, 3)), T`$x^3$ n'est pas $3x$ : on cherche le nombre dont le cube vaut $${c}$.`)]),
        indices: [T`$2^3=8$, $3^3=27$, $4^3=64$, $5^3=125$.`],
        correction: T`$${par(k)}^3=${c}$, donc $S=\{${k}\}$.`
      };
    },
    function racines3(r) {
      const a = r.choix([1, 2, -1, 3, -2]), x1 = r.ent(-6, 0), x2 = r.ent(x1 + 1, 3), x3 = r.ent(x2 + 1, 6);
      return {
        enonce: T`Quelles sont les racines de $f(x)=${facteurs(a, [x1, x2, x3])}$ ?`,
        attendu: SOL(`${x1};${x2};${x3}`, [er(`${-x1};${-x2};${-x3}`, "Chaque facteur s'annule pour la valeur de signe contraire à celle écrite.")]),
        indices: ["Un produit est nul si l'un de ses facteurs est nul : il y a trois facteurs avec x."],
        correction: T`Les racines sont $${x1}$, $${x2}$ et $${x3}$.`
      };
    },
    function image3(r) {
      const a = r.choix([1, 2, -1, 3, -2, 4]), b = r.ent(-9, 9), k = r.nz(-4, 4), v = a * k ** 3 + b;
      return {
        enonce: T`Soit $f(x)=${texPoly({ 3: a, 0: b })}$. Calcule $f(${k})$.`,
        attendu: N(String(v), "fini", [er(String(a * 3 * k + b), T`$x^3$ n'est pas $3x$ : $${par(k)}^3=${k ** 3}$.`), er(String(a * k * k + b), T`Au cube, il y a trois facteurs : $${par(k)}^3=${k ** 3}$.`)]),
        indices: [T`$${par(k)}^3=${par(k)}\times${par(k)}\times${par(k)}$`],
        correction: T`$f(${k})=${a === 1 ? "" : a === -1 ? "-" : a + T`\times`}${par(k)}^3${plusT(b)}=${a * k ** 3}${plusT(b)}=${v}$`
      };
    },
    function signe3(r) {
      const a = r.choix([1, 2, -1, -3]), x1 = r.ent(-6, 0), x2 = r.ent(x1 + 1, 3), x3 = r.ent(x2 + 1, 6);
      let t; do t = r.ent(-8, 8); while ([x1, x2, x3].includes(t));
      const v = a * (t - x1) * (t - x2) * (t - x3), bonne = v > 0 ? "Positif" : "Négatif";
      return {
        enonce: T`Quel est le signe de $f(${t})$, avec $f(x)=${facteurs(a, [x1, x2, x3])}$ ?`,
        attendu: qcm(r, bonne, [[v > 0 ? "Négatif" : "Positif", T`Compte les facteurs négatifs pour $x=${t}$, sans oublier $a=${a}$.`], ["Nul", T`$${t}$ n'est pas une racine.`]]),
        indices: [T`Calcule le signe de chaque facteur pour $x=${t}$.`],
        correction: T`$f(${t})=${a === 1 ? "" : par(a) + T`\times`}${par(t - x1)}\times${par(t - x2)}\times${par(t - x3)}=${v}$ : ${bonne.toLowerCase()}.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 54. Dérivée d'un polynôme */
{
  id: "derivee-polynome", num: 54, titre: "Dériver un polynôme, en déduire ses variations", court: "Dérivée et variations",
  bo: "Fonction dérivée d'un polynôme de degré inférieur ou égal à 3 (somme, produit par un réel). Lien entre le signe de la dérivée et le sens de variation ; extremums ; tableau de variations.",
  prerequis: ["tangente", "signes"],
  fiche: {
    essentiel: [
      T`$(x^3)'=3x^2$, $(x^2)'=2x$, $(x)'=1$, et la dérivée d'une constante est $0$. On dérive terme à terme : $(5x^3-2x+7)'=15x^2-2$.`,
      T`Si $f'(x)>0$ sur un intervalle, $f$ y est croissante ; si $f'(x)<0$, décroissante.`,
      T`Si $f'$ s'annule en changeant de signe en $a$, $f$ admet un extremum en $a$.`
    ],
    methode: [
      "Dérive, puis étudie le signe de f'(x) (affine : une racine ; second degré : forme factorisée ou racines données).",
      "Dresse le tableau de variations : une flèche qui monte là où f' est positive.",
      "La valeur de l'extremum se calcule avec f, pas avec f'."
    ],
    piege: T`L'exposant descend en facteur <em>et</em> diminue de 1 : $(x^3)'=3x^2$, pas $3x^3$ ni $x^2$.`
  },
  exemple: {
    enonce: T`Variations de $f(x)=x^3-12x$.`,
    etapes: [T`$f'(x)=3x^2-12=3(x-2)(x+2)$.`, T`$f'$ est positive avant $-2$, négative entre $-2$ et $2$, positive après.`, T`Maximum local $f(-2)=16$, minimum local $f(2)=-16$.`]
  },
  guide(r) { return capParId("variations-derivee").guide(r); },
  exos: [reprise("derivees", "polynome"), reprise("variations-derivee", "croissanceTrinome"), reprise("variations-derivee", "extremum"),
    /* Le discriminant n'est pas au programme ici : la forme factorisée de f' est donnée. */
    function annulationFactorisee(r) {
      const r1 = r.ent(-4, 2), r2 = r1 + 2 * r.ent(1, 3), s = r1 + r2, d = r.ent(-5, 5), fac = T`3${facX(r1)}${facX(r2)}`, dev = texPoly({ 2: 3, 1: -3 * s, 0: 3 * r1 * r2 });
      return {
        enonce: T`On donne $f(x)=${texPoly({ 3: 1, 2: -3 * s / 2, 1: 3 * r1 * r2, 0: d })}$. On admet que $f'(x)=${dev}=${fac}$. Pour quelles valeurs de $x$ a-t-on $f'(x)=0$ ?`,
        attendu: SOL(`${r1};${r2}`, [er(`${-r1};${-r2}`, "Vérifie le signe des racines en les remplaçant dans f'(x).")]),
        indices: ["Utilise la forme factorisée : un produit est nul si, et seulement si, l'un de ses facteurs est nul.", r1 === 0 || r2 === 0 ? T`$x=0$ ou $${affine(1, -(r1 || r2))}=0$` : T`$${affine(1, -r1)}=0$ ou $${affine(1, -r2)}=0$`],
        correction: T`$f'(x)=${fac}$ : $f'$ s'annule en $${r1}$ et $${r2}$.`
      };
    }],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 55. Tangente (maths spécifiques) */
{
  id: "tangente", num: 55, titre: "Nombre dérivé et tangente", court: "Tangente",
  bo: "Variation instantanée : tangente à une courbe, nombre dérivé comme coefficient directeur de la tangente, interprétation dans un modèle.",
  prerequis: ["affines"],
  fiche: {
    essentiel: [
      T`La <strong>tangente</strong> en un point est la droite qui « épouse » la courbe en ce point.`,
      T`Le <strong>nombre dérivé</strong> $f'(a)$ est le coefficient directeur de la tangente au point d'abscisse $a$ : il mesure la vitesse de variation de $f$ à cet instant.`,
      T`Équation de la tangente : $y=f'(a)(x-a)+f(a)$.`
    ],
    methode: [
      "Lecture graphique : sur la tangente, avance d'une unité vers la droite et regarde de combien on monte (ou on descend).",
      T`Équation : remplace $a$, $f(a)$ et $f'(a)$ dans $y=f'(a)(x-a)+f(a)$, puis développe.`,
      "Tangente horizontale : f'(a) = 0."
    ],
    piege: T`$f(a)$ est la hauteur du point, $f'(a)$ l'inclinaison de la tangente : ce sont deux nombres différents.`
  },
  exemple: capParId("nombre-derive").exemple,
  guide(r) { return capParId("nombre-derive").guide(r); },
  exos: [reprise("nombre-derive", "lecture"), reprise("nombre-derive", "tangenteDonnees"), reprise("nombre-derive", "tangente")],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 56. Suites : modèles */
{
  id: "suites-modeles", num: 56, titre: "Croissance linéaire ou exponentielle : les suites", court: "Modèles",
  bo: "Suites arithmétiques (croissance linéaire) et géométriques à termes strictement positifs (croissance exponentielle) : relation de récurrence, raison, sens de variation, problème de seuil.",
  prerequis: ["evolutions", "suites-calcul"],
  fiche: {
    essentiel: [
      T`<strong>Croissance linéaire</strong> : on ajoute toujours le même nombre $r$, $u_{n+1}=u_n+r$ (suite arithmétique). Les points sont alignés.`,
      T`<strong>Croissance exponentielle</strong> : on multiplie toujours par le même nombre $q>0$, $u_{n+1}=q\times u_n$ (suite géométrique).`,
      T`Une hausse de $t\,\%$ par période multiplie par $1+\frac{t}{100}$ : c'est un modèle exponentiel.`,
      "Problème de seuil : on calcule les termes un par un (ou avec un algorithme) jusqu'à dépasser la valeur visée."
    ],
    methode: [
      "Pour reconnaître le modèle, calcule les différences entre termes consécutifs (constantes : arithmétique), puis les quotients (constants : géométrique).",
      T`Raison : $r=u_{n+1}-u_n$ pour une suite arithmétique, $q=\frac{u_{n+1}}{u_n}$ pour une suite géométrique.`,
      "Seuil : écris les termes dans un tableau jusqu'au premier qui dépasse."
    ],
    piege: "Une suite qui augmente toujours de 5 % n'est pas arithmétique : l'augmentation en valeur grandit à chaque fois."
  },
  exemple: {
    enonce: T`$u_0=200$ et la valeur augmente de $10\,\%$ par an. À partir de quelle année dépasse-t-elle 260 ?`,
    etapes: [T`$(u_n)$ est géométrique de raison $1{,}1$.`, T`$u_1=220$, $u_2=242$, $u_3=266{,}2$.`, T`Elle dépasse 260 à partir de $n=3$.`]
  },
  guide(r) {
    const u0 = r.choix([100, 200, 400, 500]), q = r.choix([2, 3]), S = u0 * q ** r.ent(2, 4) - r.ent(1, 9) * 10, t = [u0];
    while (t[t.length - 1] <= S) t.push(t[t.length - 1] * q);
    return {
      enonce: T`$u_0=${u0}$ et $u_{n+1}=${q}u_n$. On cherche le premier rang $n$ tel que $u_n>${S}$.`,
      etapes: [
        { consigne: "Quel est le modèle de cette suite ?", attendu: qcm(r, "Géométrique (croissance exponentielle)", [["Arithmétique (croissance linéaire)", "On multiplie par le même nombre à chaque étape : c'est géométrique."]]), indice: `On passe d'un terme au suivant en multipliant par ${q}.` },
        { consigne: T`Calcule $u_1$ et $u_2$ : donne $u_2$.`, attendu: N(String(u0 * q * q)), indice: T`$u_1=${u0 * q}$` },
        { consigne: T`Continue : quel est le premier rang $n$ tel que $u_n>${S}$ ?`, attendu: N(String(t.length - 1), "fini", [er(String(t.length - 2), `Le terme de ce rang vaut ${t[t.length - 2]}, il ne dépasse pas ${S}.`)], { prefixe: "n=" }), indice: `Termes : ${t.join(" ; ")}` }
      ]
    };
  },
  exos: [
    function modele(r) {
      const cas = r.ent(0, 2), u0 = r.ent(2, 9) * (cas === 1 ? 1 : 5);
      let t;
      if (cas === 0) { const rr = r.ent(1, 9); t = [0, 1, 2, 3, 4].map(k => u0 + k * rr); }
      else if (cas === 1) { const q = r.choix([2, 3]); t = [0, 1, 2, 3, 4].map(k => u0 * q ** k); }
      else { t = [0, 1, 2, 3, 4].map(k => u0 + k * k + k); }
      const lib = ["Arithmétique : croissance linéaire", "Géométrique : croissance exponentielle", "Ni arithmétique ni géométrique"];
      return {
        enonce: "Voici les premiers termes d'une suite. Quel modèle convient ?" + tab2("$n$", [0, 1, 2, 3, 4], "$u_n$", t),
        attendu: qcm(r, lib[cas], lib.filter((_, i) => i !== cas).map(l => [l, cas === 0 ? "Les différences entre termes consécutifs sont toutes égales." : cas === 1 ? "Les quotients entre termes consécutifs sont tous égaux." : "Ni les différences ni les quotients ne sont constants."])),
        indices: ["Calcule les différences u(n+1) − u(n) : sont-elles égales ?", "Sinon, calcule les quotients u(n+1) ÷ u(n)."],
        correction: cas === 0 ? `Les différences valent toutes ${t[1] - t[0]} : suite arithmétique.` : cas === 1 ? `Les quotients valent tous ${t[1] / t[0]} : suite géométrique.` : `Différences : ${t.slice(1).map((v, i) => v - t[i]).join(" ; ")}, pas constantes ; quotients non constants non plus.`
      };
    },
    /* Au programme ici : seulement les suites arithmétiques, et géométriques à termes strictement positifs. */
    function recurrenceModele(r) {
      const geo = r.oui(), u0 = r.ent(1, 9), k = geo ? r.choix([2, 3]) : r.nz(-6, 9), t = [u0];
      for (let i = 0; i < 3; i++) t.push(geo ? k * t[i] : t[i] + k);
      return {
        enonce: T`On donne $u_0=${u0}$ et, pour tout entier $n$, $u_{n+1}=${geo ? T`${k}\times u_n` : T`u_n${plusT(k)}`}$. Calcule $u_3$.`,
        attendu: N(String(t[3]), "fini", [er(String(t[2]), T`Ça, c'est $u_2$ : compte bien les étapes depuis $u_0$.`), er(String(geo ? k * 3 : 3 + k), "La relation s'applique au terme précédent, pas au rang n.")]),
        indices: [T`Calcule $u_1$, puis $u_2$, puis $u_3$, chacun à partir du précédent.`, T`$u_1=${t[1]}$ et $u_2=${t[2]}$.`],
        correction: T`$u_1=${t[1]}$, $u_2=${t[2]}$, $u_3=${t[3]}$.`
      };
    },
    function raisonModele(r) {
      const geo = r.oui(), a = r.ent(2, 9) * 10;
      if (geo) {
        const q = r.choix([Q(2), Q(3), Q(1, 2), Q(6, 5), Q(3, 2)]), b = qMul(Q(a), q);
        if (!qEstDecimal(b)) return raisonModele(r);
        return {
          enonce: T`$(u_n)$ est géométrique, $u_4=${a}$ et $u_5=${texDec(b)}$. Quelle est sa raison ?`,
          attendu: N(texDec(q), "fini", [er(texDec(qSub(b, Q(a))), "C'est une différence : pour une suite géométrique, la raison est un quotient.")], { prefixe: "q=" }),
          indices: [T`$q=\frac{u_5}{u_4}$`], correction: T`$q=\frac{${texDec(b)}}{${a}}=${texDec(q)}$`
        };
      }
      const rr = r.nz(-9, 15), b = a + rr;
      return {
        enonce: T`$(u_n)$ est arithmétique, $u_4=${a}$ et $u_5=${b}$. Quelle est sa raison ?`,
        attendu: N(String(rr), "fini", [er(texDec(Q(b, a)), "C'est un quotient : pour une suite arithmétique, la raison est une différence."), er(String(-rr), "C'est u₅ − u₄, dans cet ordre.")], { prefixe: "r=" }),
        indices: [T`$r=u_5-u_4$`], correction: T`$r=${b}-${a}=${rr}$`
      };
    },
    reprise("suites-geo", "evolution"),
    function seuil(r) {
      const geo = r.oui();
      if (geo) {
        const u0 = r.choix([100, 1000, 500]), t = r.choix([10, 20, 50]), q = Q(100 + t, 100), S = Math.round(u0 * (1 + t / 100) ** r.ent(2, 4) - u0 * .05);
        const termes = [Q(u0)]; while (qVal(termes[termes.length - 1]) <= S) termes.push(qMul(termes[termes.length - 1], q));
        return {
          enonce: T`Une quantité vaut $${u0}$ au départ et augmente de $${t}\,\%$ par an. Après combien d'années dépasse-t-elle $${S}$ ?`,
          attendu: N(String(termes.length - 1), "fini", [er(String(termes.length - 2), `Après ${termes.length - 2} an${termes.length > 3 ? "s" : ""}, elle vaut ${txtDec(termes[termes.length - 2])} : pas encore plus de ${S}.`)], { suffixe: T`\text{ ans}` }),
          indices: [T`Chaque année on multiplie par $${texDec(q)}$.`, `Valeurs : ${termes.map(txtDec).join(" ; ")}`],
          correction: T`Valeurs successives : ${termes.map(v => `$${texDec(v)}$`).join(", ")}. Elle dépasse $${S}$ au bout de ${termes.length - 1} ans.`
        };
      }
      const u0 = r.ent(10, 60), rr = r.ent(3, 12), S = u0 + rr * r.ent(4, 12) + r.ent(0, rr - 1), n = Math.floor((S - u0) / rr) + 1;
      return {
        enonce: T`$u_0=${u0}$ et $u_{n+1}=u_n+${rr}$. Quel est le premier rang $n$ tel que $u_n>${S}$ ?`,
        attendu: N(String(n), "fini", [er(String(n - 1), T`$u_{${n - 1}}=${u0 + (n - 1) * rr}$ ne dépasse pas $${S}$.`)], { prefixe: "n=" }),
        indices: [`On ajoute ${rr} à chaque rang : combien de fois faut-il l'ajouter à ${u0} pour dépasser ${S} ?`],
        correction: T`$u_{${n - 1}}=${u0 + (n - 1) * rr}\leqslant${S}$ et $u_{${n}}=${u0 + n * rr}>${S}$ : le rang cherché est $${n}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 4)](r); }
},
/* ===================================================================== 57. Fonctions x ↦ a^x */
{
  id: "fonction-exp-ax", num: 57, titre: "Fonctions x ↦ aˣ et taux moyen", court: "Fonctions aˣ",
  bo: "Fonctions x ↦ aˣ (a > 0) : propriétés algébriques admises, sens de variation. Taux d'évolution moyen, problèmes de seuil.",
  prerequis: ["puissances", "evolutions"],
  fiche: {
    essentiel: [
      T`Pour $a>0$, la fonction $x\mapsto a^x$ prolonge les puissances entières à tous les réels : $a^0=1$, $a^1=a$, $a^{-1}=\frac{1}{a}$.`,
      T`Mêmes règles que les puissances : $a^x\times a^y=a^{x+y}$, $\frac{a^x}{a^y}=a^{x-y}$, $(a^x)^y=a^{xy}$.`,
      T`Si $a>1$, la fonction est croissante ; si $0<a<1$, décroissante ; si $a=1$, constante.`,
      T`Un coefficient multiplicateur global $C$ sur $n$ périodes correspond à un coefficient moyen $C^{\frac{1}{n}}$ par période.`
    ],
    methode: [
      "Pour regrouper, additionne (produit) ou soustrais (quotient) les exposants.",
      T`Taux moyen : passe au coefficient global $C$, calcule $C^{\frac{1}{n}}$, puis enlève 1.`,
      "Croissance : compare a à 1."
    ],
    piege: T`Deux hausses de $10\,\%$ ne font pas $20\,\%$ mais $21\,\%$ ($1{,}1^2=1{,}21$) ; à l'inverse, $+21\,\%$ en deux ans correspond à $+10\,\%$ par an en moyenne.`
  },
  exemple: {
    enonce: T`Un prix augmente de $44\,\%$ en deux ans. Taux annuel moyen ?`,
    etapes: [T`Coefficient global : $1{,}44$.`, T`Coefficient moyen : $1{,}44^{\frac12}=1{,}2$.`, T`Taux annuel moyen : $+20\,\%$.`]
  },
  guide(r) {
    const [t, n] = r.choix([[10, 2], [20, 2], [5, 2], [30, 2], [10, 3], [20, 3]]), cm = Q(100 + t, 100), C = qPow(cm, n);
    return {
      enonce: T`Une grandeur est multipliée par $${texDec(C)}$ en ${n} ans. On cherche le taux annuel moyen.`,
      etapes: [
        { consigne: T`Le coefficient moyen $c$ vérifie $c^{${n}}=${texDec(C)}$. Que vaut $c$ ?`, attendu: N(texDec(cm), "fini", [er(texDec(qDiv(C, Q(n))), T`Ce n'est pas une division par ${n} : on cherche $c$ tel que $c^{${n}}=${texDec(C)}$.`)], { prefixe: "c=" }), indice: T`Essaie $1{,}1$, $1{,}2$… et calcule leur ${n === 2 ? "carré" : "cube"}.` },
        { consigne: "Quel est le taux annuel moyen, en pourcentage ?", attendu: N(String(t), "fini", [], { suffixe: T`\,\%`, pourcent: true }), indice: T`$c=1+\frac{t}{100}$` }
      ]
    };
  },
  exos: [
    function regrouper(r) {
      const a = r.choix([2, 3, 5, 10]), p = r.nz(-4, 5), q = r.hors(-4, 5, [0, -p]), quot = r.oui();
      const v = quot ? p - q : p + q;
      return {
        enonce: quot ? T`Écris $\frac{${a}^{${affine(p, 0)}}}{${a}^{${affine(q, 0)}}}$ sous la forme d'une seule puissance de ${a}.` : T`Écris $${a}^{${affine(p, 0)}}\times${a}^{${affine(q, 0)}}$ sous la forme d'une seule puissance de ${a}.`,
        attendu: FN(T`${a}^{${affine(v, 0)}}`, [er(T`${a}^{${texPoly({ 2: p * q })}}`, quot ? "On soustrait les exposants." : "On additionne les exposants, on ne les multiplie pas."), er(T`${a}^{${affine(quot ? p + q : p - q, 0)}}`, quot ? "Pour un quotient, on soustrait les exposants." : "Pour un produit, on additionne les exposants.")], { forme: "une-puissance", base: a }),
        indices: [quot ? T`$\frac{a^x}{a^y}=a^{x-y}$` : T`$a^x\times a^y=a^{x+y}$`],
        correction: T`$${a}^{${affine(p, 0)}${quot ? "-" : "+"}${q < 0 ? "(" + affine(q, 0) + ")" : affine(q, 0)}}=${a}^{${affine(v, 0)}}$`
      };
    },
    function sens(r) {
      const [a, ta] = r.choix([[Q(3), "3"], [Q(1, 2), T`0{,}5`], [Q(12, 10), T`1{,}2`], [Q(9, 10), T`0{,}9`], [Q(5, 4), T`1{,}25`], [Q(3, 4), T`0{,}75`]]);
      const bonne = qVal(a) > 1 ? "Croissante" : "Décroissante";
      return {
        enonce: T`Quel est le sens de variation de la fonction $f(x)=${ta}^x$ sur $\mathbb{R}$ ?`,
        attendu: qcm(r, bonne, [[bonne === "Croissante" ? "Décroissante" : "Croissante", T`Compare $${ta}$ à $1$.`], ["Croissante puis décroissante", T`$x\mapsto a^x$ est toujours monotone.`]]),
        indices: [T`$a>1$ : croissante ; $0<a<1$ : décroissante.`],
        correction: T`$${ta}${qVal(a) > 1 ? ">" : "<"}1$ : $f$ est ${bonne.toLowerCase()} sur $\mathbb{R}$.`
      };
    },
    function tauxMoyen(r) {
      const [t, n] = r.choix([[10, 2], [20, 2], [5, 2], [30, 2], [10, 3], [20, 3], [50, 2]]), C = qPow(Q(100 + t, 100), n), g = qMul(qSub(C, Q(1)), Q(100));
      return {
        enonce: T`Un prix augmente de $${texDec(g)}\,\%$ en ${n} ans. Quel est le taux d'évolution annuel moyen ?`,
        attendu: N(String(t), "fini", [er(texDec(qDiv(g, Q(n))), `Les hausses se multiplient, elles ne s'ajoutent pas : on ne divise pas ${txtDec(g)} % par ${n}.`)], { suffixe: T`\,\%`, pourcent: true }),
        indices: [T`Coefficient global : $${texDec(C)}$.`, T`Cherche $c$ tel que $c^{${n}}=${texDec(C)}$.`],
        correction: T`$${texDec(C)}^{\frac{1}{${n}}}=${texDec(Q(100 + t, 100))}$ : le taux annuel moyen est de $${t}\,\%$.`
      };
    },
    function valeur(r) {
      const a = r.choix([2, 3, 4, 5, 10]), x = r.ent(-3, 4), v = qPow(Q(a), x);
      return {
        enonce: T`Calcule $f(${x})$ pour $f(x)=${a}^x$ (valeur exacte).`,
        attendu: N(texQ(v), "irreductible", [er(String(a * x), T`$${a}^{${x}}$ n'est pas $${a}\times${par(x)}$.`), ...(x < 0 ? [er(texQ(qNeg(qPow(Q(a), -x))), T`Un exposant négatif donne un inverse, pas un nombre négatif.`)] : [])]),
        indices: [x === 0 ? T`$a^0=1$` : x < 0 ? T`$a^{-n}=\frac{1}{a^n}$` : T`$${a}^{${x}}$ est le produit de ${x} facteur${x > 1 ? "s" : ""}${x > 1 ? " égaux" : " égal"} à $${a}$.`],
        correction: T`$${a}^{${x}}=${texQ(v)}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 58. Ajustement affine */
{
  id: "ajustement-affine", num: 58, titre: "Nuage de points et ajustement affine", court: "Ajustement",
  bo: "Série statistique à deux variables quantitatives : nuage de points, point moyen, ajustement affine ; interpoler, extrapoler avec esprit critique.",
  prerequis: ["indicateurs", "affines"],
  fiche: {
    essentiel: [
      T`Le <strong>point moyen</strong> du nuage a pour coordonnées $(\overline{x}\,;\overline{y})$, les moyennes des deux séries.`,
      T`Un <strong>ajustement affine</strong> est une droite $y=ax+b$ proche des points du nuage ; elle passe en général par le point moyen.`,
      "Interpoler, c'est estimer à l'intérieur de la plage des données ; extrapoler, c'est prévoir en dehors, avec plus de prudence."
    ],
    methode: [
      "Point moyen : additionne chaque ligne du tableau et divise par le nombre de valeurs.",
      "Estimer y pour un x donné : remplace x dans l'équation de la droite.",
      "Estimer x pour un y donné : résous ax + b = y."
    ],
    piege: "Une extrapolation lointaine n'a rien de sûr : le phénomène peut changer d'allure hors des données observées."
  },
  exemple: {
    enonce: T`Ajustement $y=2{,}5x+40$, où $x$ est le rang de l'année. Estimer $y$ pour $x=12$.`,
    etapes: [T`$y=2{,}5\times12+40$.`, T`$y=70$.`, "Si les données vont de x = 1 à x = 8, c'est une extrapolation : à prendre avec prudence."]
  },
  guide(r) {
    const xs = [1, 2, 3, 4], p = r.ent(3, 6), ys = xs.map(x => 10 + p * x + r.ent(-2, 2)), mx = Q(10, 4), my = Q(ys.reduce((s, y) => s + y, 0), 4);
    return {
      enonce: "On cherche le point moyen du nuage." + tab2("$x_i$", xs, "$y_i$", ys),
      etapes: [
        { consigne: T`Calcule $\overline{x}$.`, attendu: N(texDec(mx)), indice: T`$\frac{1+2+3+4}{4}$` },
        { consigne: T`Calcule $\overline{y}$.`, attendu: N(texDec(my)), indice: T`$\frac{${ys.join("+")}}{4}$` },
        { consigne: "Donne le point moyen G.", attendu: C(`${texDec(mx)};${texDec(my)}`, [er(`${texDec(my)};${texDec(mx)}`, "L'abscisse d'abord, l'ordonnée ensuite.")], { prefixe: "G" }), indice: T`$G(\overline{x}\,;\overline{y})$` }
      ]
    };
  },
  exos: [
    function pointMoyen(r) {
      const n = r.choix([4, 5]), x0 = r.ent(0, 3), pas = r.choix([1, 2]), xs = Array.from({ length: n }, (_, i) => x0 + i * pas), p = r.ent(2, 6), ys = xs.map(x => 12 + p * x + r.ent(-2, 2));
      const mx = Q(xs.reduce((s, v) => s + v, 0), n), my = Q(ys.reduce((s, v) => s + v, 0), n);
      if (!qEstDecimal(mx) || !qEstDecimal(my)) return pointMoyen(r);
      return {
        enonce: "Donne les coordonnées du point moyen G du nuage." + tab2("$x_i$", xs, "$y_i$", ys),
        attendu: C(`${texDec(mx)};${texDec(my)}`, [er(`${texDec(my)};${texDec(mx)}`, "L'abscisse (moyenne des x) s'écrit en premier.")], { prefixe: "G" }),
        indices: [T`$\overline{x}=\frac{${xs.join("+")}}{${n}}$`, T`$\overline{y}=\frac{${ys.join("+")}}{${n}}$`],
        correction: T`$\overline{x}=${texDec(mx)}$ et $\overline{y}=${texDec(my)}$ : $G(${texDec(mx)}\,;${texDec(my)})$.`
      };
    },
    function estimerY(r) {
      const a = Q(r.ent(5, 40), 10), b = r.ent(10, 80), x = r.ent(9, 20), y = qAdd(qMul(a, Q(x)), Q(b));
      return {
        enonce: T`L'ajustement affine d'une série est $y=${qEq(a, Q(1)) ? "" : texDec(a)}x+${b}$. Estime $y$ pour $x=${x}$.`,
        attendu: N(texDec(y), "fini", [er(texDec(qAdd(a, Q(b * x))), "On multiplie x par le coefficient directeur, puis on ajoute l'ordonnée à l'origine.")]),
        indices: [T`Remplace $x$ par $${x}$ dans l'équation de la droite.`],
        correction: T`$y=${texDec(a)}\times${x}+${b}=${texDec(y)}$`
      };
    },
    function estimerX(r) {
      const a = r.choix([2, 4, 5, Q(5, 2), Q(3, 2)]), aq = typeof a === "number" ? Q(a) : a, b = r.ent(10, 60), x = r.ent(6, 20), y = qAdd(qMul(aq, Q(x)), Q(b));
      return {
        enonce: T`L'ajustement affine est $y=${texDec(aq)}x+${b}$. Pour quelle valeur de $x$ estime-t-on que $y=${texDec(y)}$ ?`,
        attendu: N(String(x), "fini", [er(texDec(qDiv(Q(qVal(y) + b), aq)), "On retire d'abord l'ordonnée à l'origine, puis on divise.")], { prefixe: "x=" }),
        indices: [T`Résous $${texDec(aq)}x+${b}=${texDec(y)}$.`],
        correction: T`$${texDec(aq)}x=${texDec(qSub(y, Q(b)))}$, donc $x=${x}$.`
      };
    },
    function interExtra(r) {
      const x1 = r.ent(1, 4), x2 = x1 + r.ent(5, 9), dedans = r.oui(), x = dedans ? r.ent(x1 + 1, x2 - 1) : x2 + r.ent(2, 10);
      const bonne = dedans ? "Une interpolation" : "Une extrapolation";
      return {
        enonce: `Les données observées vont de x = ${x1} à x = ${x2}. On utilise l'ajustement affine pour estimer y quand x = ${x}. Est-ce :`,
        attendu: qcm(r, bonne, [[dedans ? "Une extrapolation" : "Une interpolation", dedans ? `${x} est entre ${x1} et ${x2} : on reste dans la plage des données.` : `${x} est en dehors de la plage observée.`], ["Un calcul exact", "Un ajustement donne une estimation, jamais une valeur exacte."]]),
        indices: ["Interpoler : à l'intérieur des données ; extrapoler : au-delà."],
        correction: dedans ? `${x} est entre ${x1} et ${x2} : c'est une interpolation.` : `${x} est au-delà de ${x2} : c'est une extrapolation, à interpréter avec prudence.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 59. Épreuves indépendantes */
{
  id: "bernoulli-repetition", num: 59, titre: "Épreuves indépendantes, répétition de Bernoulli", court: "Bernoulli",
  bo: "Indépendance de deux événements. Répétition de n épreuves de Bernoulli identiques et indépendantes (arbre pour n ≤ 4).",
  prerequis: ["proba-cond"],
  fiche: {
    essentiel: [
      T`Une <strong>épreuve de Bernoulli</strong> a deux issues : succès (probabilité $p$) et échec (probabilité $1-p$).`,
      T`Quand on répète des épreuves <strong>identiques et indépendantes</strong>, on multiplie les probabilités le long d'un chemin : $P(\text{trois succès})=p^3$.`,
      T`Deux événements $A$ et $B$ sont indépendants si $P(A\cap B)=P(A)\times P(B)$.`
    ],
    methode: [
      "Dessine l'arbre (2 issues par nœud) et repère les chemins qui conviennent.",
      "Probabilité d'un chemin : produit des probabilités des branches.",
      T`« Exactement un succès » sur 2 épreuves : deux chemins, $p(1-p)+(1-p)p$.`
    ],
    piege: T`« Au moins un succès », c'est le contraire de « aucun succès » : $1-(1-p)^n$.`
  },
  exemple: {
    enonce: T`On tire trois fois, avec remise, dans une urne avec $30\,\%$ de boules rouges. Probabilité de n'avoir aucune rouge ?`,
    etapes: [T`Échec à chaque tirage : $0{,}7$.`, T`Tirages indépendants : $0{,}7^3$.`, T`$0{,}7^3=0{,}343$.`]
  },
  guide(r) {
    const p = Q(r.ent(1, 9), 10), q = qSub(Q(1), p);
    return {
      enonce: T`On répète deux fois, de façon indépendante, une épreuve de Bernoulli de paramètre $p=${texDec(p)}$.`,
      etapes: [
        { consigne: "Quelle est la probabilité d'un échec ?", attendu: N(texDec(q)), indice: T`$1-p$` },
        { consigne: "Probabilité de deux succès ?", attendu: N(texDec(qMul(p, p)), "fini", [er(texDec(qAdd(p, p)), "Le long d'un chemin, on multiplie.")]), indice: T`$p\times p$` },
        { consigne: "Probabilité d'exactement un succès ?", attendu: N(texDec(qMul(Q(2), qMul(p, q))), "fini", [er(texDec(qMul(p, q)), "Il y a deux chemins : succès puis échec, et échec puis succès.")]), indice: T`$p(1-p)+(1-p)p$` }
      ]
    };
  },
  exos: [
    function tousSucces(r) {
      const p = Q(r.ent(1, 9), 10), n = r.ent(2, 4), aucun = r.oui(), base = aucun ? qSub(Q(1), p) : p, v = qPow(base, n);
      return {
        enonce: T`On répète ${n} fois, de façon indépendante, une épreuve dont la probabilité de succès est $${texDec(p)}$. Quelle est la probabilité ${aucun ? "de n'avoir aucun succès" : "d'avoir uniquement des succès"} ?`,
        attendu: N(texDec(v), "fini", [er(texDec(qMul(base, Q(n))), T`On calcule $${texDec(base)}^{${n}}$ (un produit de ${n} facteurs égaux), pas $${n}\times${texDec(base)}$.`), ...(aucun ? [er(texDec(qPow(p, n)), "Aucun succès, c'est un échec à chaque fois : probabilité 1 − p.")] : [])]),
        indices: [aucun ? T`Un échec a pour probabilité $${texDec(base)}$.` : "Un seul chemin : succès à chaque épreuve.", T`$${texDec(base)}^{${n}}$`],
        correction: T`$${texDec(base)}^{${n}}=${texDec(v)}$`
      };
    },
    function exactementUn(r) {
      const p = Q(r.ent(1, 9), 10), q = qSub(Q(1), p), n = r.choix([2, 3]), v = qMul(Q(n), qMul(p, qPow(q, n - 1)));
      return {
        enonce: T`On répète ${n} fois, de façon indépendante, une épreuve de succès $p=${texDec(p)}$. Probabilité d'obtenir exactement un succès ?`,
        attendu: N(texDec(v), "fini", [er(texDec(qMul(p, qPow(q, n - 1))), `Il y a ${n} chemins avec un seul succès : le succès peut arriver à chacune des ${n} épreuves.`)]),
        indices: [`Combien de chemins comportent un seul succès ?`, T`Chaque chemin a pour probabilité $${texDec(p)}\times${texDec(q)}${n === 3 ? T`^2` : ""}$.`],
        correction: T`${n} chemins de probabilité $${texDec(qMul(p, qPow(q, n - 1)))}$ : $${n}\times${texDec(qMul(p, qPow(q, n - 1)))}=${texDec(v)}$.`
      };
    },
    reprise("probas-totales", "independance"),
    function auMoinsUn(r) {
      const p = Q(r.ent(1, 9), 10), n = r.ent(2, 3), v = qSub(Q(1), qPow(qSub(Q(1), p), n));
      return {
        enonce: T`On répète ${n} fois, de façon indépendante, une épreuve de succès $p=${texDec(p)}$. Probabilité d'au moins un succès ?`,
        attendu: N(texDec(v), "fini", [er(texDec(qPow(qSub(Q(1), p), n)), "Ça, c'est la probabilité de n'avoir aucun succès : prends le contraire."), er(texDec(qMul(p, Q(n))), "Les probabilités ne s'additionnent pas ainsi : passe par l'événement contraire.")]),
        indices: ["Le contraire de « au moins un succès » est « aucun succès »."],
        correction: T`$1-${texDec(qSub(Q(1), p))}^{${n}}=${texDec(v)}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 60. Variable aléatoire (techno) */
{
  id: "va-techno", num: 60, titre: "Variable aléatoire, espérance, loi de Bernoulli", court: "Espérance",
  bo: "Variable aléatoire discrète : loi de probabilité, espérance. Loi de Bernoulli de paramètre p.",
  prerequis: ["proba-cond", "indicateurs"],
  fiche: {
    essentiel: [
      T`La <strong>loi</strong> d'une variable aléatoire $X$ donne chaque valeur possible et sa probabilité ; la somme des probabilités vaut 1.`,
      T`<strong>Espérance</strong> : $E(X)=p_1\times x_1+p_2\times x_2+\dots$, la valeur moyenne de $X$ si on répète l'expérience un grand nombre de fois.`,
      T`Une variable qui vaut 1 (succès) avec la probabilité $p$ et 0 sinon suit la <strong>loi de Bernoulli</strong> de paramètre $p$ ; son espérance est $p$.`
    ],
    methode: ["Probabilité manquante : 1 moins la somme des autres.", "Espérance : multiplie chaque valeur par sa probabilité, puis additionne.", "Un jeu est équitable si l'espérance du gain vaut 0."],
    piege: "L'espérance n'est pas la moyenne des valeurs : chaque valeur compte selon sa probabilité."
  },
  exemple: capParId("variables-aleatoires").exemple,
  guide(r) { return capParId("variables-aleatoires").guide(r); },
  exos: [
    reprise("variables-aleatoires", "esperance"),
    reprise("variables-aleatoires", "manquante"),
    function bernoulli(r) {
      const [txt, p] = r.choix([["On lance un dé équilibré. X vaut 1 si on obtient 6, et 0 sinon.", Q(1, 6)], ["On lance une pièce équilibrée. X vaut 1 si on obtient pile, et 0 sinon.", Q(1, 2)], ["On tire une carte dans un jeu de 32 cartes. X vaut 1 si c'est un cœur, et 0 sinon.", Q(1, 4)], ["On tire une boule dans une urne de 3 rouges et 7 noires. X vaut 1 si elle est rouge, et 0 sinon.", Q(3, 10)], ["On lance un dé équilibré. X vaut 1 si le résultat est pair, et 0 sinon.", Q(1, 2)], ["On tire une boule dans une urne de 5 vertes et 3 blanches. X vaut 1 si elle est blanche, et 0 sinon.", Q(3, 8)]]);
      return {
        enonce: `${txt} X suit une loi de Bernoulli : quel est son paramètre p ?`,
        attendu: N(texQ(p), "fini", qEq(p, Q(1, 2)) ? [] : [er(texQ(qSub(Q(1), p)), "Le paramètre est la probabilité du succès (X = 1), pas celle de l'échec.")], { prefixe: "p=" }),
        indices: ["p = P(X = 1) : la probabilité du succès."],
        correction: T`$p=P(X=1)=${texQ(p)}$, et $E(X)=p=${texQ(p)}$.`
      };
    },
    reprise("variables-aleatoires", "jeu")
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 61. Indices */
{
  id: "indices", num: 61, titre: "Indices base 100", court: "Indices",
  bo: "Indices base 100 ; passer d'un indice à un taux d'évolution et inversement ; taux d'évolution successifs et réciproque.",
  prerequis: ["evolutions"],
  fiche: {
    essentiel: [
      T`L'<strong>indice</strong> d'une valeur $V$ par rapport à une valeur de référence $V_0$ (indice 100) est $I=100\times\frac{V}{V_0}$.`,
      T`Un indice de $112{,}5$ signifie une hausse de $12{,}5\,\%$ depuis la date de référence ; un indice de $94$, une baisse de $6\,\%$.`,
      "Les indices permettent de comparer des évolutions de grandeurs très différentes (prix, populations…)."
    ],
    methode: [T`Indice : $100\times\frac{V}{V_0}$.`, "Taux depuis la référence : indice − 100, en pourcentage.", T`Valeur à partir de l'indice : $V=V_0\times\frac{I}{100}$.`],
    piege: "Entre deux années qui ne sont pas l'année de référence, la différence des indices n'est pas un pourcentage : il faut faire le quotient."
  },
  exemple: {
    enonce: T`Un loyer passe de 600 € (indice 100 en 2020) à 642 € en 2025. Indice en 2025 ?`,
    etapes: [T`$I=100\times\frac{642}{600}$.`, T`$I=107$.`, T`Le loyer a augmenté de $7\,\%$.`]
  },
  guide(r) {
    const v0 = r.choix([200, 400, 500, 800, 1000]), t = r.choix([5, 8, 12, 15, 20, -4, -10]), v = v0 * (100 + t) / 100;
    return {
      enonce: `Une grandeur vaut ${v0} en 2020 (indice 100) et ${v} en 2025.`,
      etapes: [
        { consigne: "Calcule l'indice en 2025.", attendu: N(String(100 + t), "fini", [er(String(t), "L'indice de la référence vaut 100 : l'indice est 100 + le taux.")]), indice: T`$100\times\frac{${v}}{${v0}}$` },
        { consigne: "Quel est le taux d'évolution entre 2020 et 2025, en pourcentage ?", attendu: N(String(t), "fini", [], { suffixe: T`\,\%`, pourcent: true }), indice: "Indice − 100." }
      ]
    };
  },
  exos: [
    function calculIndice(r) {
      const v0 = r.choix([40, 80, 200, 250, 400, 500, 1200]), t = r.choix([2, 5, 8, 12, 15, 25, -5, -8, -20]), v = Q(v0 * (100 + t), 100);
      return {
        enonce: T`Un prix vaut $${v0}$ € en 2022 (indice 100) et $${texDec(v)}$ € en 2026. Calcule l'indice du prix en 2026.`,
        attendu: N(String(100 + t), "fini", [er(String(t), "Le taux d'évolution n'est pas l'indice : l'indice vaut 100 + taux."), er(texDec(qDiv(Q(100 * v0), v)), "C'est la valeur de 2026 divisée par celle de 2022, pas l'inverse.")]),
        indices: [T`$I=100\times\frac{V}{V_0}$`],
        correction: T`$I=100\times\frac{${texDec(v)}}{${v0}}=${100 + t}$`
      };
    },
    function tauxDepuisIndice(r) {
      const I0 = Q(r.ent(800, 1300), 10);
      if (qEq(I0, Q(100))) return tauxDepuisIndice(r);
      const t = qSub(I0, Q(100));
      return {
        enonce: T`L'indice du prix de l'électricité est $${texDec(I0)}$ (base 100 en 2020). Quel est le taux d'évolution depuis 2020, en pourcentage ?`,
        attendu: N(texDec(t), "fini", [er(texDec(I0), "L'indice n'est pas le taux : retranche 100."), er(texDec(qNeg(t)), qVal(t) > 0 ? "Un indice supérieur à 100 correspond à une hausse." : "Un indice inférieur à 100 correspond à une baisse.")], { suffixe: T`\,\%`, pourcent: true }),
        indices: ["Taux = indice − 100."],
        correction: T`$${texDec(I0)}-100=${texDec(t)}$ : ${qVal(t) > 0 ? "hausse" : "baisse"} de $${texDec(Q(Math.abs(t.n), t.d))}\,\%$.`
      };
    },
    function valeurDepuisIndice(r) {
      const v0 = r.choix([50, 120, 200, 300, 450, 1000]), I = r.choix([104, 106, 110, 115, 120, 92, 95, 125]), v = Q(v0 * I, 100);
      return {
        enonce: T`Une grandeur vaut $${v0}$ à la date de référence (indice 100). Son indice est maintenant $${I}$. Que vaut-elle ?`,
        attendu: N(texDec(v), "fini", [er(String(v0 + I), T`On multiplie par $\frac{${I}}{100}$, on n'ajoute pas l'indice.`)]),
        indices: [T`$V=V_0\times\frac{I}{100}$`],
        correction: T`$${v0}\times\frac{${I}}{100}=${texDec(v)}$`
      };
    },
    function entreDeuxIndices(r) {
      const [I1, I2] = r.choix([[110, 121], [120, 132], [125, 150], [80, 100], [150, 120], [200, 250], [120, 126]]), t = qMul(qSub(qDiv(Q(I2), Q(I1)), Q(1)), Q(100));
      return {
        enonce: T`L'indice d'un prix passe de $${I1}$ en 2024 à $${I2}$ en 2026 (base 100 en 2020). Quel est le taux d'évolution entre 2024 et 2026, en pourcentage ?`,
        attendu: N(texDec(t), "fini", [er(String(I2 - I1), "La différence des indices n'est un pourcentage que depuis l'année de référence : fais le quotient.")], { suffixe: T`\,\%`, pourcent: true }),
        indices: [T`Coefficient multiplicateur : $\frac{${I2}}{${I1}}$.`],
        correction: T`$\frac{${I2}}{${I1}}=${texDec(qDiv(Q(I2), Q(I1)))}$ : évolution de $${texDec(t)}\,\%$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
}
);
