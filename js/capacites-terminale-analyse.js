"use strict";
/* Terminale, enseignement de spécialité (programme du BO du 2 avril 2026, en vigueur à la rentrée 2027) :
   suites, limites et continuité, dérivation et convexité, logarithme, fonctions trigonométriques (passées de la
   première à la terminale), primitives, équations différentielles, calcul intégral.
   Types de réponse du moteur : « limite » (+∞, −∞ ou un nombre), « fonction » (avec constante: true pour une primitive),
   « reel » (valeurs exactes avec ln, e, π, √), « solutions » (valeurs exactes non rationnelles acceptées). */

const LIM = (valeur, erreurs = [], extra = {}) => ({ type: "limite", valeur, erreurs, ...extra });
const infT = v => v > 0 ? T`+\infty` : T`-\infty`;
const lnT = k => T`\ln(${k})`;

DOMAINES.push(
  { id: "t-suites", niveau: "Terminale", titre: "Suites et récurrence", resume: "Raisonnement par récurrence, limites de suites, suites géométriques, convergence monotone.", capacites: ["recurrence", "limites-suites"] },
  { id: "t-fonctions", niveau: "Terminale", titre: "Limites, continuité, convexité", resume: "Limites et asymptotes, croissances comparées, théorème des valeurs intermédiaires, dérivée d'une composée, convexité.", capacites: ["limites-fonctions", "continuite-tvi", "derivee-composee", "convexite"] },
  { id: "t-log-trigo", niveau: "Terminale", titre: "Logarithme et fonctions trigonométriques", resume: "Fonction ln : propriétés, équations, dérivée ; fonctions cosinus et sinus : dérivées, équations.", capacites: ["logarithme", "trigo-fonctions"] },
  { id: "t-integrales", niveau: "Terminale", titre: "Primitives, équations différentielles, intégrales", resume: "Primitives usuelles, équations y′ = ay + b, calcul d'intégrales, valeur moyenne, intégration par parties.", capacites: ["primitives", "equations-diff", "integrales"] }
);

CAPACITES.push(
/* ===================================================================== 62. Récurrence */
{
  id: "recurrence", num: 62, titre: "Démontrer par récurrence", court: "Récurrence",
  bo: "Raisonnement par récurrence : initialisation, hérédité, conclusion. Démontrer une formule explicite, une inégalité, une propriété de suite.",
  prerequis: ["suites-calcul"],
  fiche: {
    essentiel: [
      T`Pour démontrer qu'une propriété $P(n)$ est vraie pour tout $n\geqslant n_0$ : <strong>initialisation</strong> (on vérifie $P(n_0)$), puis <strong>hérédité</strong> (on suppose $P(n)$ vraie pour un $n$ fixé et on démontre $P(n+1)$).`,
      "La conclusion découle du principe de récurrence : la propriété se transmet de proche en proche, comme une rangée de dominos.",
      T`Dans l'hérédité, on part de $u_{n+1}$ (ou du membre de gauche de $P(n+1)$) et on fait apparaître l'hypothèse de récurrence.`
    ],
    methode: [
      T`Écris clairement $P(n)$, puis $P(n+1)$ : c'est ce que tu dois obtenir.`,
      T`Hérédité : exprime $u_{n+1}$ avec la relation de récurrence, remplace $u_n$ par ce que donne l'hypothèse, puis simplifie.`,
      "N'oublie jamais l'initialisation : sans elle, rien n'est démontré."
    ],
    piege: T`Supposer $P(n)$ « pour tout $n$ » revient à supposer ce qu'on veut démontrer : on le suppose pour <em>un</em> entier $n$ fixé.`
  },
  exemple: {
    enonce: T`$u_0=0$, $u_{n+1}=u_n+2n+1$. Montrer que $u_n=n^2$ pour tout $n$.`,
    etapes: [T`Initialisation : $u_0=0=0^2$.`, T`Hérédité : si $u_n=n^2$, alors $u_{n+1}=n^2+2n+1=(n+1)^2$.`, T`Conclusion : $u_n=n^2$ pour tout entier naturel $n$.`]
  },
  guide(r) {
    const a = r.choix([1, 2, 3]), c = r.ent(-5, 5);
    return {
      enonce: T`$u_0=${c}$ et $u_{n+1}=u_n+${2 * a}n+${a}$. On veut montrer que $u_n=${polyN({ 2: a, 0: c })}$ pour tout $n$.`,
      etapes: [
        { consigne: T`Initialisation : que donne la formule pour $n=0$ ?`, attendu: N(String(c)), indice: T`Remplace $n$ par $0$ dans $${polyN({ 2: a, 0: c })}$.` },
        { consigne: T`Hérédité : on suppose $u_n=${polyN({ 2: a, 0: c })}$. Exprime $u_{n+1}$ en fonction de $n$, développé.`, attendu: EN(polyN({ 2: a, 1: 2 * a, 0: a + c }), "developpee"), indice: T`$u_{n+1}=${polyN({ 2: a, 0: c })}+${2 * a}n+${a}$` },
        { consigne: T`Ce résultat est-il égal à la formule au rang $n+1$, c'est-à-dire $${a === 1 ? "" : a}(n+1)^2${plusT(c)}$ ?`, attendu: ouiNon(true, T`$${a === 1 ? "" : a}(n+1)^2${plusT(c)}=${polyN({ 2: a, 1: 2 * a, 0: a + c })}$ : l'hérédité est démontrée.`), indice: T`Développe $${a === 1 ? "" : a}(n+1)^2${plusT(c)}$.` }
      ]
    };
  },
  exos: [
    function initialisation(r) {
      const a = r.nz(-3, 4), b = r.ent(-6, 6), n0 = r.choix([0, 1, 2]);
      return {
        enonce: T`On veut démontrer que $u_n=${polyN({ 2: a, 1: b })}$ pour tout $n\geqslant${n0}$. Pour l'initialisation, quelle valeur doit avoir $u_{${n0}}$ ?`,
        attendu: N(String(a * n0 * n0 + b * n0), "fini", n0 ? [er(String(a * (n0 + 1) ** 2 + b * (n0 + 1)), `L'initialisation se fait au premier rang, n = ${n0}.`)] : []),
        indices: [T`Remplace $n$ par $${n0}$.`],
        correction: T`Au rang $${n0}$ : $${a === 1 ? "" : a === -1 ? "-" : a + T`\times`}${n0}^2${b ? (b < 0 ? "-" : "+") + Math.abs(b) + T`\times${n0}` : ""}=${a * n0 * n0 + b * n0}$.`
      };
    },
    function heredite(r) {
      const q = r.choix([2, 3]), k = r.ent(1, 4);
      return {
        enonce: T`$u_{n+1}=${q}u_n-${k * (q - 1)}$. On suppose (hypothèse de récurrence) que $u_n=${q}^n+${k}$. Exprime $u_{n+1}$ à l'aide de $${q}^{n+1}$.`,
        attendu: FN(T`${q}^{n+1}+${k}`, [er(T`${q}^{n+1}+${q * k}`, "Il faut encore retrancher le terme constant de la relation."), er(T`${q}^{n}+${k}`, T`$${q}\times${q}^n=${q}^{n+1}$ : multiplie bien tout.`)], { lettre: "n", points: [0, 1, 2, 3, 4, 5] }),
        indices: [T`$u_{n+1}=${q}\left(${q}^n+${k}\right)-${k * (q - 1)}$`, T`$${q}\times${q}^n=${q}^{n+1}$`],
        correction: T`$u_{n+1}=${q}\times${q}^n+${q * k}-${k * (q - 1)}=${q}^{n+1}+${k}$ : la propriété est héréditaire.`
      };
    },
    function etapes(r) {
      const cas = r.ent(0, 2), lib = ["L'initialisation", "L'hérédité", "La conclusion"], txt = [T`On vérifie que $P(0)$ est vraie.`, T`On suppose $P(n)$ vraie pour un entier $n$ et on démontre $P(n+1)$.`, T`On en déduit que $P(n)$ est vraie pour tout entier $n$.`];
      return {
        enonce: `Dans un raisonnement par récurrence, comment s'appelle l'étape suivante ? « ${txt[cas]} »`,
        attendu: qcm(r, lib[cas], lib.filter((_, i) => i !== cas).map(l => [l, "Initialisation : le premier rang ; hérédité : de n à n + 1 ; conclusion : pour tout n."])),
        indices: ["Pense aux dominos : le premier tombe, chacun fait tomber le suivant, donc tous tombent."],
        correction: `${lib[cas]}.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 63. Limites de suites */
{
  id: "limites-suites", num: 63, titre: "Limites de suites", court: "Limites de suites",
  bo: "Limite finie ou infinie d'une suite. Limites des suites géométriques. Opérations sur les limites, comparaison, théorème des gendarmes. En spécialité : toute suite croissante majorée converge.",
  prerequis: ["suites-geo", "suites-sens"],
  fiche: {
    essentiel: [
      T`Si $q>1$, $q^n\to+\infty$ ; si $-1<q<1$, $q^n\to0$ ; si $q=1$, $q^n=1$.`,
      T`Pour un quotient de polynômes en $n$, on factorise par le terme de plus haut degré : $\frac{3n^2+1}{2n^2-n}\to\frac32$.`,
      T`<strong>Comparaison</strong> : si $u_n\geqslant v_n$ et $v_n\to+\infty$, alors $u_n\to+\infty$. <strong>Gendarmes</strong> : si $v_n\leqslant u_n\leqslant w_n$ et $v_n$, $w_n$ ont la même limite $\ell$, alors $u_n\to\ell$.`,
      "En spécialité : une suite croissante et majorée converge ; une suite décroissante et minorée converge."
    ],
    methode: ["Repère la forme : géométrique, quotient, somme.", "Forme indéterminée (∞ − ∞, ∞/∞, 0 × ∞) : factorise par le terme dominant.", T`Avec $(-1)^n$ ou $\cos n$, pense aux gendarmes.`],
    piege: T`$(-2)^n$ n'a pas de limite : elle change de signe et sa valeur absolue grandit. Il faut $-1<q<1$ pour que $q^n\to0$.`
  },
  exemple: {
    enonce: T`Limite de $u_n=\frac{2n^2-3}{5n^2+n}$.`,
    etapes: [T`On factorise par $n^2$ : $u_n=\frac{2-\frac{3}{n^2}}{5+\frac{1}{n}}$.`, T`$\frac{3}{n^2}\to0$ et $\frac{1}{n}\to0$.`, T`$u_n\to\frac25$.`]
  },
  guide(r) {
    const a = r.nz(-5, 6), b = r.ent(1, 6), c = r.nz(-5, 5), d = r.ent(1, 7);
    return {
      enonce: T`On cherche la limite de $u_n=\frac{${polyN({ 2: a, 0: c })}}{${polyN({ 2: b, 1: d })}}$.`,
      etapes: [
        { consigne: "Par quelle puissance de n faut-il factoriser numérateur et dénominateur ?", attendu: qcm(r, T`$n^2$`, [[T`$n$`, "On factorise par le terme de plus haut degré."], [T`$n^3$`, "Le plus haut degré est 2."]]), indice: "Le terme dominant." },
        { consigne: T`Quelle est la limite de $\frac{${Math.abs(c)}}{n^2}$ ?`, attendu: LIM("0"), indice: T`$n^2\to+\infty$.` },
        { consigne: T`Donne la limite de $u_n$.`, attendu: LIM(texQ(Q(a, b)), [er(texQ(Q(c, d)), "Ce sont les termes de plus haut degré qui comptent.")]), indice: T`Quotient des coefficients de $n^2$ : $${a}$ et $${b}$.` }
      ]
    };
  },
  exos: [
    function geometrique(r) {
      const [qt, qv] = r.choix([["2", 2], ["3", 3], [T`\frac12`, .5], [T`0{,}9`, .9], [T`1{,}05`, 1.05], [T`\frac23`, 2 / 3], [T`-\frac13`, -1 / 3], [T`0{,}2`, .2]]), k = r.choix([1, 3, 5, -2]);
      const v = qv > 1 ? (k > 0 ? Infinity : -Infinity) : 0, p = qv > 1 && Number.isInteger(qv) ? qt : T`\left(${qt}\right)`;      // pas de parenthèses autour d'un entier
      return {
        enonce: T`Quelle est la limite de la suite $u_n=${k === 1 ? "" : p === qt ? k + T`\times ` : k}${p}^n$ ?`,
        attendu: LIM(isFinite(v) ? "0" : infT(v), [er(isFinite(v) ? T`+\infty` : "0", qv > 1 ? T`$${qt}>1$ : la puissance grandit sans limite.` : T`$-1<${qt}<1$ : la puissance tend vers 0.`)]),
        indices: [T`Compare $${qt}$ à $1$ (et à $-1$).`],
        correction: qv > 1 ? T`$${qt}>1$ donc $${p}^n\to+\infty$, et $u_n\to${infT(v)}$.` : T`$-1<${qt}<1$ donc $${p}^n\to0$, et $u_n\to0$.`
      };
    },
    function quotient(r) {
      const da = r.choix([1, 2, 2, 3]), db = r.choix([1, 2, 2]), a = r.nz(-6, 6), b = r.ent(1, 6), c = r.ent(-5, 5), d = r.nz(-5, 5);
      const v = da === db ? Q(a, b) : da < db ? Q(0) : null, s = a / b > 0 ? 1 : -1;
      return {
        enonce: T`Quelle est la limite de $u_n=\frac{${polyN({ [da]: a, 0: c })}}{${polyN({ [db]: b, 0: d })}}$ ?`,
        attendu: LIM(v ? texQ(v) : infT(s), [er(texQ(Q(c, d)), "Ce sont les termes de plus haut degré qui comptent, pas les constantes."), ...(v && v.n ? [er(T`+\infty`, "Même degré en haut et en bas : la limite est finie.")] : [])]),
        indices: [T`Factorise par la plus haute puissance de $n$ en haut et en bas.`],
        correction: da === db ? T`Même degré : $u_n\to${texQ(v)}$, quotient des coefficients dominants.` : da < db ? T`Le dénominateur l'emporte : $u_n\to0$.` : T`Le numérateur l'emporte : $u_n\to${infT(s)}$.`
      };
    },
    function comparaison(r, choix) {
      const cas = choix === undefined ? r.ent(0, 1) : choix;
      const [txt, bonne, msg] = [
        [T`Pour tout $n$, $u_n\geqslant n^2$.`, T`$u_n\to+\infty$`, T`$u_n$ est plus grande qu'une suite qui tend vers $+\infty$.`],
        [T`Pour tout $n\geqslant1$, $-\frac{1}{n}\leqslant u_n\leqslant\frac{1}{n}$.`, T`$u_n\to0$`, T`Théorème des gendarmes : les deux encadrants tendent vers $0$.`],
        [T`$(u_n)$ est croissante et majorée par $5$.`, T`$(u_n)$ converge vers une limite $\ell\leqslant5$`, "Une suite croissante et majorée converge, et sa limite est inférieure ou égale au majorant."]][cas];
      const toutes = [T`$u_n\to+\infty$`, T`$u_n\to0$`, T`$(u_n)$ converge vers une limite $\ell\leqslant5$`, T`On ne peut rien conclure`];
      return {
        enonce: `${txt} Que peut-on en déduire ?`,
        attendu: qcm(r, bonne, toutes.filter(t => t !== bonne).slice(0, 3).map(t => [t, msg])),
        indices: ["Comparaison, gendarmes ou convergence monotone ?"],
        correction: msg
      };
    },
    /* Au programme de spécialité seulement (voir exosPour dans app.js). */
    function convergenceMonotone(r) { return capParId("limites-suites").exos.find(g => g.name === "comparaison")(r, 2); }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 64. Limites de fonctions */
{
  id: "limites-fonctions", num: 64, papier: 5, titre: "Limites de fonctions, asymptotes", court: "Limites",
  bo: "Limite d'une fonction en un réel et à l'infini ; asymptotes horizontales et verticales. Opérations, limites d'un polynôme et d'un quotient. En spécialité : croissances comparées de exp, ln et des puissances.",
  prerequis: ["limites-suites", "exponentielle"],
  fiche: {
    essentiel: [
      T`En $\pm\infty$, un polynôme a la limite de son terme de plus haut degré ; un quotient de polynômes, celle du quotient des termes de plus haut degré.`,
      T`<strong>Limites à connaître</strong> : $e^x\to+\infty$ en $+\infty$ et $e^x\to0$ en $-\infty$ ; $\ln x\to+\infty$ en $+\infty$ et $\ln x\to-\infty$ en $0$ ; $\frac{1}{x}\to0$ en $\pm\infty$.`,
      T`En spécialité, <strong>croissances comparées</strong> : $\frac{e^x}{x^n}\to+\infty$ et $x^ne^{-x}\to0$ en $+\infty$ ; $\frac{\ln x}{x}\to0$ en $+\infty$ ; $x\ln x\to0$ en $0$. L'exponentielle l'emporte sur les puissances, qui l'emportent sur ln.`,
      T`Si $f(x)\to\ell$ en $\pm\infty$, la droite $y=\ell$ est <strong>asymptote horizontale</strong> ; si $f(x)\to\pm\infty$ quand $x\to a$, la droite $x=a$ est <strong>asymptote verticale</strong>.`
    ],
    methode: ["Remplace d'abord : si ce n'est pas une forme indéterminée, c'est fini.", "Forme indéterminée : factorise par le terme dominant, ou utilise les croissances comparées.", T`En $a$ où le dénominateur s'annule, étudie son signe à gauche et à droite.`],
    piege: T`$\frac{1}{x}$ tend vers $+\infty$ quand $x\to0$ par valeurs positives, mais vers $-\infty$ par valeurs négatives : le côté compte.`
  },
  exemple: {
    enonce: T`Limites de $f(x)=\frac{2x+1}{x-3}$ en $+\infty$, puis en $3$ par valeurs supérieures.`,
    etapes: [T`En $+\infty$ : termes dominants, $\frac{2x}{x}=2$, donc $f(x)\to2$. La droite $y=2$ est asymptote horizontale.`, T`Quand $x\to3$ avec $x>3$ : $2x+1\to7$ et $x-3\to0$ en restant positif.`, T`Donc $f(x)\to+\infty$ : la droite $x=3$ est asymptote verticale.`]
  },
  guide(r) {
    const a = r.nz(-4, 5), b = r.ent(1, 5), c = r.ent(-6, 6);
    return {
      enonce: T`On étudie $f(x)=\frac{${texPoly({ 1: a, 0: c })}}{${texPoly({ 1: b, 0: 1 })}}$ en $+\infty$.`,
      etapes: [
        { consigne: T`Quelle est la limite de $f$ en $+\infty$ ?`, attendu: LIM(texQ(Q(a, b))), indice: T`Termes dominants : $\frac{${texPoly({ 1: a })}}{${texPoly({ 1: b })}}$.` },
        { consigne: "La courbe a-t-elle une asymptote horizontale ? Donne son équation y = …", attendu: N(texQ(Q(a, b)), "irreductible", [], { prefixe: "y=" }), indice: "La limite finie en +∞ donne l'asymptote." }
      ]
    };
  },
  exos: [
    function polynome(r) {
      const deg = r.choix([2, 3, 3, 4]), a = r.nz(-4, 4), b = r.ent(-9, 9), cote = r.oui() ? 1 : -1;
      const v = a * (cote < 0 && deg % 2 ? -1 : 1) > 0 ? Infinity : -Infinity;
      return {
        enonce: T`Quelle est la limite de $f(x)=${texPoly({ [deg]: a, 1: b, 0: r.ent(-9, 9) })}$ en $${cote > 0 ? T`+\infty` : T`-\infty`}$ ?`,
        attendu: LIM(infT(v), [er(infT(-v), deg % 2 && cote < 0 ? T`Une puissance impaire d'un nombre négatif est négative : $x^${deg}\to-\infty$.` : T`Regarde le signe du coefficient $${a}$.`)]),
        indices: ["Un polynôme a la limite de son terme de plus haut degré."],
        correction: T`Terme dominant $${texPoly({ [deg]: a })}$ : $f(x)\to${infT(v)}$.`
      };
    },
    function rationnelle(r) {
      const a = r.nz(-5, 5), b = r.nz(-4, 5), c = r.ent(-6, 6), d = r.ent(-6, 6), da = r.choix([1, 2]), db = r.choix([1, 2]);
      const v = da === db ? Q(a, b) : da < db ? Q(0) : null, s = a / b > 0 ? 1 : -1;
      return {
        enonce: T`Quelle est la limite de $f(x)=\frac{${texPoly({ [da]: a, 0: c })}}{${texPoly({ [db]: b, 0: d })}}$ en $+\infty$ ?`,
        attendu: LIM(v ? texQ(v) : infT(s), [er(c && d ? texQ(Q(c, d)) : "17", "Ce sont les termes de plus haut degré qui comptent.")]),
        indices: ["Quotient des termes de plus haut degré."],
        correction: v ? T`$\frac{${texPoly({ [da]: a })}}{${texPoly({ [db]: b })}}\to${texQ(v)}$` : T`$\frac{${texPoly({ [da]: a })}}{${texPoly({ [db]: b })}}=${texPoly({ 1: Q(a, b) })}\to${infT(s)}$`
      };
    },
    function croissances(r) {
      const n = r.choix([2, 3, 5]), [f, v, msg] = r.choix([
        [T`\frac{e^x}{x^{${n}}}`, Infinity, "L'exponentielle l'emporte sur toute puissance de x."],
        [T`x^{${n}}e^{-x}`, 0, T`$x^${n}e^{-x}=\frac{x^${n}}{e^x}$ : l'exponentielle l'emporte.`],
        [T`\frac{\ln x}{x}`, 0, "La puissance de x l'emporte sur ln x."],
        [T`\frac{x}{\ln x}`, Infinity, "x l'emporte sur ln x, donc le quotient tend vers +∞."],
        [T`e^x-x^{${n}}`, Infinity, T`$e^x-x^${n}=e^x\left(1-\frac{x^${n}}{e^x}\right)$ et $\frac{x^${n}}{e^x}\to0$.`]]);
      return {
        enonce: T`Quelle est la limite de $${f}$ en $+\infty$ ?`,
        attendu: LIM(isFinite(v) ? "0" : T`+\infty`, [er(isFinite(v) ? T`+\infty` : "0", msg), er("1", "Ce n'est pas une forme qui tend vers 1 : compare les vitesses de croissance.")]),
        indices: ["Croissances comparées : exp ≫ puissances ≫ ln."],
        correction: `${msg} Limite : ${isFinite(v) ? "0" : "+∞"}.`
      };
    },
    function verticale(r) {
      const a = r.nz(-5, 5), k = r.nz(-6, 6), droite = r.oui(), v = (k > 0) === droite ? Infinity : -Infinity;
      return {
        enonce: T`Quelle est la limite de $f(x)=\frac{${k}}{${affine(1, -a)}}$ quand $x$ tend vers $${a}$ par valeurs ${droite ? "supérieures" : "inférieures"} ?`,
        attendu: LIM(infT(v), [er(infT(-v), T`Pour $x${droite ? ">" : "<"}${a}$, $${affine(1, -a)}$ est ${droite ? "positif" : "négatif"} : étudie le signe du quotient.`), er("0", "Le dénominateur tend vers 0 : le quotient devient très grand en valeur absolue.")]),
        indices: [T`Le dénominateur tend vers $0^{${droite ? "+" : "-"}}$.`],
        correction: T`$${affine(1, -a)}\to0^{${droite ? "+" : "-"}}$ et le numérateur vaut $${k}$ : $f(x)\to${infT(v)}$. La droite $x=${a}$ est asymptote verticale.`
      };
    },
    function reference(r) {
      const a = r.nz(-5, 5), k = r.ent(2, 6), pa = `${a < 0 ? "-" : "+"}${Math.abs(a)}`;
      const [f, ou, v, faux, msg, cor] = r.choix([
        [T`${k}e^{x}${pa}`, T`-\infty`, String(a), T`-\infty`, T`$e^x$ tend vers $0$ en $-\infty$, pas vers $-\infty$.`, T`$e^x\to0$ en $-\infty$, donc ${"$"}${k}e^x${pa}\to${a}$.`],
        [T`${k}e^{-x}${pa}`, T`+\infty`, String(a), T`+\infty`, T`$e^{-x}=\frac{1}{e^x}$ tend vers $0$ en $+\infty$.`, T`$e^{-x}=\frac{1}{e^x}\to0$ en $+\infty$, donc ${"$"}${k}e^{-x}${pa}\to${a}$.`],
        [T`${k}\ln(x)${pa}`, "0", T`-\infty`, String(a), T`$\ln x$ n'est pas défini en $0$ : quand $x\to0$, $\ln x\to-\infty$.`, T`$\ln x\to-\infty$ quand $x\to0$, donc ${"$"}${k}\ln(x)${pa}\to-\infty$.`],
        [T`${k}\ln(x)${pa}`, T`+\infty`, T`+\infty`, "0", T`$\ln x$ croît lentement, mais sans limite : $\ln x\to+\infty$.`, T`$\ln x\to+\infty$ en $+\infty$, donc ${"$"}${k}\ln(x)${pa}\to+\infty$.`],
        [T`\frac{${k}}{x}${pa}`, T`-\infty`, String(a), T`-\infty`, T`$\frac{1}{x}$ tend vers $0$ en $-\infty$.`, T`$\frac{${k}}{x}\to0$ en $-\infty$, donc $f(x)\to${a}$.`],
        [T`${k}\sqrt{x}${pa}`, T`+\infty`, T`+\infty`, String(a), T`$\sqrt{x}\to+\infty$ quand $x\to+\infty$.`, T`$\sqrt{x}\to+\infty$ en $+\infty$, donc $f(x)\to+\infty$.`]]);
      return {
        enonce: T`Quelle est la limite de $f(x)=${f}$ ${ou === "0" ? T`quand $x$ tend vers $0$ (avec $x>0$)` : T`en $${ou}$`} ?`,
        attendu: LIM(v, [er(faux, msg)]),
        indices: ["Pense à la courbe de la fonction de référence.", "Cherche la limite de la fonction de référence, puis multiplie et ajoute."], correction: cor
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 65. Continuité, TVI */
{
  id: "continuite-tvi", num: 65, titre: "Continuité, théorème des valeurs intermédiaires", court: "Valeurs intermédiaires",
  bo: "Fonction continue sur un intervalle. Théorème des valeurs intermédiaires ; cas d'une fonction continue strictement monotone. Encadrer une solution par balayage ou dichotomie.",
  prerequis: ["variations-derivee", "limites-fonctions"],
  fiche: {
    essentiel: [
      T`Si $f$ est <strong>continue</strong> sur $[a\,;b]$, tout réel $k$ compris entre $f(a)$ et $f(b)$ admet au moins un antécédent dans $[a\,;b]$.`,
      T`Si de plus $f$ est <strong>strictement monotone</strong>, cet antécédent est unique : l'équation $f(x)=k$ a une solution et une seule.`,
      "Une fonction dérivable est continue. Les fonctions usuelles sont continues sur leur ensemble de définition."
    ],
    methode: ["Dans un tableau de variations, compte combien de flèches « traversent » la valeur k.", T`Pour encadrer la solution, calcule $f$ en des valeurs régulières et repère le changement de position par rapport à $k$.`, "Rédige : continuité, stricte monotonie, k compris entre les images, donc une unique solution."],
    piege: "Sans stricte monotonie, il peut y avoir plusieurs solutions ; sans continuité, il peut n'y en avoir aucune."
  },
  exemple: {
    enonce: T`Montrer que $x^3+x-1=0$ a une unique solution sur $[0\,;1]$.`,
    etapes: [T`$f(x)=x^3+x-1$ est continue et strictement croissante ($f'(x)=3x^2+1>0$).`, T`$f(0)=-1<0$ et $f(1)=1>0$.`, T`Une unique solution $\alpha$, et $f(0{,}6)<0<f(0{,}7)$ donne $0{,}6<\alpha<0{,}7$.`]
  },
  guide(r) {
    const k = r.ent(2, 9), a = r.ent(1, 3), vals = [0, 1, 2, 3, 4].map(x => x ** 3 + a * x);
    if (vals.includes(k * 3)) return this.guide(r);         // solution entière : rien à encadrer
    const i = vals.findIndex(v => v > k * 3), lo = i - 1;
    return {
      enonce: T`On cherche à encadrer la solution de $${texPoly({ 3: 1, 1: a })}=${k * 3}$, avec $f(x)=${texPoly({ 3: 1, 1: a })}$ continue et strictement croissante.` + tab2("$x$", [0, 1, 2, 3, 4], "$f(x)$", vals),
      etapes: [
        { consigne: T`Entre quels entiers consécutifs la solution se trouve-t-elle ? Donne le plus petit.`, attendu: N(String(lo)), indice: T`Cherche où $f(x)$ passe au-dessus de $${k * 3}$.` },
        { consigne: "Combien l'équation a-t-elle de solutions sur [0 ; 4] ?", attendu: N("1", "fini", [er("2", "f est strictement croissante : elle ne prend chaque valeur qu'une fois.")]), indice: "Continue et strictement monotone." }
      ]
    };
  },
  exos: [
    function nombreSolutions(r) {
      const m = r.ent(-3, 1), M = r.ent(4, 8), fin = r.ent(m + 1, M - 1), debut = r.ent(m + 1, M - 1), k = r.ent(m + 1, M - 1);
      const n = (k > Math.min(debut, M) && k < Math.max(debut, M) ? 1 : 0) + (k > Math.min(M, fin) && k < Math.max(M, fin) ? 1 : 0);
      if ([debut, fin].includes(k)) return nombreSolutions(r);
      return {
        enonce: T`Une fonction continue $f$ est strictement croissante sur $[-2\,;1]$, de $f(-2)=${debut}$ à $f(1)=${M}$, puis strictement décroissante sur $[1\,;5]$, jusqu'à $f(5)=${fin}$. Combien l'équation $f(x)=${k}$ a-t-elle de solutions sur $[-2\,;5]$ ?`,
        attendu: N(String(n), "fini", [er(String(n === 2 ? 1 : 2), "Regarde chaque intervalle de monotonie séparément : k est-il entre les images des bornes ?")]),
        indices: [T`Sur $[-2\,;1]$ : $${k}$ est-il entre $${debut}$ et $${M}$ ?`, T`Sur $[1\,;5]$ : $${k}$ est-il entre $${M}$ et $${fin}$ ?`],
        correction: `Sur chaque intervalle où f est strictement monotone, il y a une solution si ${k} est entre les images des bornes : ${n} solution${n > 1 ? "s" : ""} au total.`
      };
    },
    function encadrement(r) {
      const a = r.ent(1, 4), c = r.ent(2, 40), xs = [0, 1, 2, 3, 4, 5], vals = xs.map(x => x ** 3 + a * x);
      if (c >= vals[5] || vals.includes(c) || c <= 0) return encadrement(r);
      const lo = vals.findIndex(v => v > c) - 1;
      return {
        enonce: T`$f(x)=${texPoly({ 3: 1, 1: a })}$ est continue et strictement croissante. Voici quelques valeurs. La solution $\alpha$ de $f(x)=${c}$ vérifie $n<\alpha<n+1$ : que vaut l'entier $n$ ?` + tab2("$x$", xs, "$f(x)$", vals),
        attendu: N(String(lo), "fini", [er(String(lo + 1), `f(${lo + 1}) = ${vals[lo + 1]} est déjà plus grand que ${c} : la solution est avant.`)], { prefixe: "n=" }),
        indices: [T`Repère deux valeurs consécutives qui encadrent $${c}$.`],
        correction: T`$f(${lo})=${vals[lo]}<${c}<${vals[lo + 1]}=f(${lo + 1})$, donc $${lo}<\alpha<${lo + 1}$.`
      };
    },
    function hypotheses(r) {
      return {
        enonce: T`Pour affirmer que $f(x)=k$ a une <em>unique</em> solution sur $[a\,;b]$ grâce au théorème des valeurs intermédiaires, que faut-il en plus de « $k$ est compris entre $f(a)$ et $f(b)$ » ?`,
        attendu: qcm(r, "f continue et strictement monotone sur [a ; b]", [["f continue seulement", "Continue donne au moins une solution ; il faut la stricte monotonie pour l'unicité."], ["f strictement monotone seulement", "Sans continuité, la courbe peut « sauter » la valeur k."], ["f(a) et f(b) de même signe", "Ce n'est pas une hypothèse du théorème."]]),
        indices: ["Existence : continuité ; unicité : stricte monotonie."],
        correction: "Il faut que f soit continue (existence) et strictement monotone (unicité) sur [a ; b]."
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 66. Dérivée d'une composée */
{
  id: "derivee-composee", num: 66, titre: "Dériver une fonction composée", court: "Composées",
  bo: "Dérivée de x ↦ g(f(x)) ; cas de √u, uⁿ, eᵘ et ln u.",
  prerequis: ["derivees"],
  fiche: {
    essentiel: [
      T`$\big(g(u(x))\big)'=u'(x)\times g'(u(x))$.`,
      T`$(u^n)'=n\,u'\,u^{n-1}$ ; $(e^u)'=u'e^u$ ; et, si $u>0$ : $(\sqrt u)'=\frac{u'}{2\sqrt u}$, $(\ln u)'=\frac{u'}{u}$.`
    ],
    methode: ["Repère la fonction « intérieure » u et la fonction « extérieure » g.", "Calcule u', puis applique la formule ; n'oublie pas le facteur u'.", "Simplifie à la fin, sans développer inutilement."],
    piege: T`$\big(e^{x^2}\big)'=2xe^{x^2}$, pas $e^{x^2}$ ni $x^2e^{x^2-1}$ : on multiplie par la dérivée de l'exposant.`
  },
  exemple: { enonce: T`Dériver $f(x)=\sqrt{x^2+1}$.`, etapes: [T`$u=x^2+1$, $u'=2x$.`, T`$f'(x)=\frac{2x}{2\sqrt{x^2+1}}$.`, T`$f'(x)=\frac{x}{\sqrt{x^2+1}}$.`] },
  guide(r) {
    const a = r.nz(-3, 3), b = r.nz(-4, 4), n = r.choix([3, 4, 5]);
    return {
      enonce: T`On dérive $f(x)=(${affine(a, b)})^{${n}}$.`,
      etapes: [
        { consigne: T`Avec $u(x)=${affine(a, b)}$, donne $u'(x)$.`, attendu: N(String(a), "fini", [], { prefixe: "u'(x)=" }), indice: "La dérivée de ax + b est a." },
        { consigne: T`Donne $f'(x)=n\,u'\,u^{n-1}$.`, attendu: FN(T`${n * a}(${affine(a, b)})^{${n - 1}}`, [er(T`${n}(${affine(a, b)})^{${n - 1}}`, T`Il manque le facteur $u'=${a}$.`)], { prefixe: "f'(x)=" }), indice: T`$${n}\times${par(a)}\times(${affine(a, b)})^{${n - 1}}$` }
      ]
    };
  },
  exos: [
    function puissance(r) {
      const a = r.hors(-4, 4, [0, 1]), b = r.nz(-5, 5), n = r.choix([3, 4, 5]);
      return {
        enonce: T`Calcule la dérivée de $f(x)=(${affine(a, b)})^{${n}}$.`,
        attendu: FN(T`${n * a}(${affine(a, b)})^{${n - 1}}`, [er(T`${n}(${affine(a, b)})^{${n - 1}}`, T`$(u^n)'=n\,u'\,u^{n-1}$ : il manque $u'=${a}$.`)], { prefixe: "f'(x)=" }),
        indices: [T`$(u^n)'=n\,u'\,u^{n-1}$ avec $u=${affine(a, b)}$.`],
        correction: T`$f'(x)=${n}\times${par(a)}(${affine(a, b)})^{${n - 1}}=${n * a}(${affine(a, b)})^{${n - 1}}$`
      };
    },
    function racine(r) {
      const a = r.choix([1, 2, 3]), c = r.ent(1, 9);
      return {
        enonce: T`Calcule la dérivée de $f(x)=\sqrt{${texPoly({ 2: a, 0: c })}}$.`,
        attendu: FN(T`\frac{${2 * a}x}{2\sqrt{${texPoly({ 2: a, 0: c })}}}`, [er(T`\frac{1}{2\sqrt{${texPoly({ 2: a, 0: c })}}}`, T`$(\sqrt u)'=\frac{u'}{2\sqrt u}$ : il manque $u'=${2 * a}x$.`)], { prefixe: "f'(x)=" }),
        indices: [T`$u=${texPoly({ 2: a, 0: c })}$, $u'=${texPoly({ 1: 2 * a })}$.`],
        correction: T`$f'(x)=\frac{${texPoly({ 1: 2 * a })}}{2\sqrt{${texPoly({ 2: a, 0: c })}}}=\frac{${texPoly({ 1: a })}}{\sqrt{${texPoly({ 2: a, 0: c })}}}$`
      };
    },
    function exponentielleU(r) {
      const a = r.nz(-3, 3), b = r.ent(-4, 4);
      return {
        enonce: T`Calcule la dérivée de $f(x)=e^{${texPoly({ 2: a, 1: b })}}$.`,
        attendu: FN(T`(${texPoly({ 1: 2 * a, 0: b })})e^{${texPoly({ 2: a, 1: b })}}`, [er(T`e^{${texPoly({ 2: a, 1: b })}}`, T`$(e^u)'=u'e^u$ : il manque $u'$.`)], { prefixe: "f'(x)=" }),
        indices: [T`$u=${texPoly({ 2: a, 1: b })}$, $u'=${texPoly({ 1: 2 * a, 0: b })}$.`],
        correction: T`$f'(x)=(${texPoly({ 1: 2 * a, 0: b })})e^{${texPoly({ 2: a, 1: b })}}$`
      };
    },
    function logU(r) {
      const a = r.choix([1, 2, 3]), c = r.ent(1, 9);
      return {
        enonce: T`Calcule la dérivée de $f(x)=\ln(${texPoly({ 2: a, 0: c })})$.`,
        attendu: FN(T`\frac{${2 * a}x}{${texPoly({ 2: a, 0: c })}}`, [er(T`\frac{1}{${texPoly({ 2: a, 0: c })}}`, T`$(\ln u)'=\frac{u'}{u}$ : il manque $u'$ au numérateur.`)], { prefixe: "f'(x)=" }),
        indices: [T`$(\ln u)'=\frac{u'}{u}$`],
        correction: T`$f'(x)=\frac{${texPoly({ 1: 2 * a })}}{${texPoly({ 2: a, 0: c })}}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 67. Convexité */
{
  id: "convexite", num: 67, titre: "Dérivée seconde et convexité", court: "Convexité",
  bo: "Fonction convexe, concave ; position par rapport aux tangentes et aux cordes. Lien avec le signe de la dérivée seconde. Point d'inflexion.",
  prerequis: ["derivee-polynome", "derivee-composee"],
  fiche: {
    essentiel: [
      T`$f$ est <strong>convexe</strong> sur un intervalle si sa courbe y est au-dessus de toutes ses tangentes (et en dessous de ses cordes), <strong>concave</strong> si elle est en dessous de ses tangentes (et au-dessus de ses cordes). Une fonction peut n'être ni l'une ni l'autre.`,
      T`Si $f''(x)\geqslant0$ sur $I$, $f$ est convexe sur $I$ ; si $f''(x)\leqslant0$, concave. Autrement dit, $f$ est convexe quand $f'$ est croissante.`,
      T`Un <strong>point d'inflexion</strong> est un point où la courbe traverse sa tangente : $f''$ s'y annule en changeant de signe.`
    ],
    methode: ["Calcule f', puis f''.", "Étudie le signe de f'' : convexe là où il est positif.", "Point d'inflexion : abscisse où f'' change de signe."],
    piege: T`$f''(a)=0$ ne suffit pas : pour $x\mapsto x^4$, $f''(0)=0$ mais la fonction reste convexe, sans point d'inflexion.`
  },
  exemple: { enonce: T`Convexité de $f(x)=x^3-6x^2+1$.`, etapes: [T`$f'(x)=3x^2-12x$, $f''(x)=6x-12$.`, T`$f''(x)\geqslant0\iff x\geqslant2$.`, T`Concave sur $]-\infty\,;2]$, convexe sur $[2\,;+\infty[$, point d'inflexion d'abscisse $2$.`] },
  guide(r) {
    const k = r.nz(-3, 3), d = r.ent(-5, 5);
    return {
      enonce: T`On étudie la convexité de $f(x)=${texPoly({ 3: 1, 2: -3 * k, 1: d })}$.`,
      etapes: [
        { consigne: "Calcule f'(x).", attendu: E(texPoly({ 2: 3, 1: -6 * k, 0: d }), "developpee", [], { prefixe: "f'(x)=" }), indice: T`$(x^3)'=3x^2$` },
        { consigne: "Calcule f''(x).", attendu: E(texPoly({ 1: 6, 0: -6 * k }), "developpee", [], { prefixe: "f''(x)=" }), indice: "On dérive f'." },
        { consigne: "Abscisse du point d'inflexion ?", attendu: N(String(k), "fini", [er(String(-k), "Résous f''(x) = 0 : attention au signe.")], { prefixe: "x=" }), indice: "f'' s'annule en changeant de signe." }
      ]
    };
  },
  exos: [
    function deriveeSeconde(r) {
      const a = r.nz(-3, 3), b = r.ent(-6, 6), c = r.ent(-9, 9), d = r.ent(-9, 9);
      return {
        enonce: T`Calcule la dérivée seconde de $f(x)=${texPoly({ 3: a, 2: b, 1: c, 0: d })}$.`,
        attendu: E(texPoly({ 1: 6 * a, 0: 2 * b }), "developpee", [er(texPoly({ 2: 3 * a, 1: 2 * b, 0: c }), "Ça, c'est f' : il faut dériver une deuxième fois.")], { prefixe: "f''(x)=" }),
        indices: [T`$f'(x)=${texPoly({ 2: 3 * a, 1: 2 * b, 0: c })}$`],
        correction: T`$f'(x)=${texPoly({ 2: 3 * a, 1: 2 * b, 0: c })}$ puis $f''(x)=${texPoly({ 1: 6 * a, 0: 2 * b })}$.`
      };
    },
    function intervalleConvexe(r) {
      const a = r.nz(-3, 3), x0 = r.ent(-4, 4), b = -3 * a * x0, convexe = r.oui();
      const V = (a > 0) === convexe ? I(x0, Infinity, false, true) : I(-Infinity, x0, true, false), F = (a > 0) === convexe ? I(-Infinity, x0, true, false) : I(x0, Infinity, false, true);
      return {
        enonce: T`Sur quel intervalle $f(x)=${texPoly({ 3: a, 2: b, 0: r.ent(-5, 5) })}$ est-elle ${convexe ? "convexe" : "concave"} ?`,
        attendu: INT(V, [{ valeur: { ...V, ao: true, bo: true }, etat: "juste", msg: "" }, { valeur: F, msg: T`$f''(x)=${texPoly({ 1: 6 * a, 0: 2 * b })}$ : ${convexe ? "convexe" : "concave"} là où il est ${convexe ? "positif" : "négatif"}.` }]),
        indices: [T`$f''(x)=${texPoly({ 1: 6 * a, 0: 2 * b })}$`],
        correction: T`$f''(x)=${texPoly({ 1: 6 * a, 0: 2 * b })}$ s'annule en $${x0}$ : $f$ est ${convexe ? "convexe" : "concave"} sur $${texIntervalle(V)}$.`
      };
    },
    function inflexion(r) {
      const x0 = r.nz(-4, 4), a = r.choix([1, -1, 2]), b = -3 * a * x0;
      return {
        enonce: T`Quelle est l'abscisse du point d'inflexion de la courbe de $f(x)=${texPoly({ 3: a, 2: b, 1: r.ent(-5, 5) })}$ ?`,
        attendu: N(String(x0), "fini", [er(String(-x0), "Résous f''(x) = 0 avec soin."), er("0", "f'' ne s'annule pas en 0 ici.")], { prefixe: "x=" }),
        indices: [T`$f''(x)=${texPoly({ 1: 6 * a, 0: 2 * b })}$`],
        correction: T`$f''(x)=${texPoly({ 1: 6 * a, 0: 2 * b })}$ s'annule en changeant de signe en $x=${x0}$.`
      };
    },
    function exponentielleConvexe(r) {
      const bonne = r.choix(["Convexe sur ℝ", "Concave sur ]0 ; +∞["]), f = bonne === "Convexe sur ℝ" ? r.choix([T`e^x`, T`x^2+e^x`, T`e^{-x}`]) : r.choix([T`\ln x`, T`\sqrt{x}`]);
      return {
        enonce: T`Quelle est la convexité de $f(x)=${f}$ ?`,
        attendu: qcm(r, bonne, [[bonne === "Convexe sur ℝ" ? "Concave sur ]0 ; +∞[" : "Convexe sur ℝ", "Calcule f'' et regarde son signe."], ["Ni convexe ni concave", "f'' garde un signe constant ici."]]),
        indices: ["Calcule f''."],
        correction: bonne === "Convexe sur ℝ" ? T`$f''(x)>0$ pour tout réel $x$ : $f$ est convexe sur $\mathbb{R}$.` : T`$f''(x)<0$ sur $]0\,;+\infty[$ : $f$ est concave.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 68. Logarithme */
{
  id: "logarithme", num: 68, titre: "Fonction logarithme népérien", court: "Logarithme",
  bo: "Fonction ln, réciproque de exp : ln(exp x) = x et exp(ln x) = x. Propriétés algébriques. Dérivée, variations, limites. Résoudre des équations et inéquations avec ln et exp.",
  prerequis: ["exponentielle"],
  fiche: {
    essentiel: [
      T`Pour $x>0$, $\ln x$ est l'unique réel $y$ tel que $e^y=x$. Ainsi $e^a=b\iff a=\ln b$ (pour $b>0$), $\ln 1=0$, $\ln e=1$.`,
      T`$\ln(ab)=\ln a+\ln b$ ; $\ln\frac ab=\ln a-\ln b$ ; $\ln(a^n)=n\ln a$ ; $\ln\sqrt a=\frac12\ln a$.`,
      T`$(\ln x)'=\frac{1}{x}$ : ln est strictement croissante sur $]0\,;+\infty[$, avec $\ln x\to-\infty$ en $0$ et $\ln x\to+\infty$ en $+\infty$.`
    ],
    methode: [T`$e^x=k$ (avec $k>0$) : $x=\ln k$.`, T`$\ln x=k$ : $x=e^k$.`, "Pour regrouper, transforme sommes et différences de logarithmes en produits et quotients."],
    piege: T`$\ln(a+b)$ n'est pas $\ln a+\ln b$ ; et $\ln x$ n'existe que pour $x>0$.`
  },
  exemple: { enonce: T`Résoudre $e^{2x}=5$.`, etapes: [T`$2x=\ln 5$.`, T`$x=\frac{\ln 5}{2}$.`, T`$S=\left\{\frac{\ln5}{2}\right\}$.`] },
  guide(r) {
    const a = r.choix([2, 3, 5, 7]), b = r.choix([2, 3, 4]);
    return {
      enonce: T`On écrit $\ln ${a * b}-\ln ${b}+${b}\ln ${a}$ sous la forme $\ln k$.`,
      etapes: [
        { consigne: T`Écris $\ln ${a * b}-\ln ${b}$ avec un seul logarithme.`, attendu: RE(lnT(a), [], { forme: "un-ln" }), indice: T`$\ln a-\ln b=\ln\frac ab$` },
        { consigne: T`Écris $${b}\ln ${a}$ avec un seul logarithme.`, attendu: RE(lnT(a ** b), [er(lnT(a * b), T`$n\ln a=\ln(a^n)$, pas $\ln(na)$.`)], { forme: "un-ln" }), indice: T`$n\ln a=\ln(a^n)$` },
        { consigne: "Donne le résultat sous la forme ln k.", attendu: RE(lnT(a ** (b + 1)), [], { forme: "un-ln" }), indice: T`$\ln a+\ln b=\ln(ab)$` }
      ]
    };
  },
  exos: [
    function proprietes(r) {
      const cas = r.ent(0, 2), a = r.choix([2, 3, 5]), b = r.choix([2, 3, 4, 6].filter(x => x !== a));
      const [txt, v, err] = [[T`\ln ${a}+\ln ${b}`, a * b, a + b], [T`\ln ${a * b}-\ln ${a}`, b, a * b - a], [T`${b}\ln ${a}`, a ** b, a * b]][cas];
      return {
        enonce: T`Écris $${txt}$ sous la forme $\ln k$.`,
        attendu: RE(lnT(v), [er(lnT(err), cas === 2 ? T`$n\ln a=\ln(a^n)$.` : cas === 0 ? T`$\ln a+\ln b=\ln(ab)$, pas $\ln(a+b)$.` : T`$\ln a-\ln b=\ln\frac ab$.`)], { forme: "un-ln" }),
        indices: [T`$\ln(ab)=\ln a+\ln b$, $\ln\frac ab=\ln a-\ln b$, $\ln(a^n)=n\ln a$.`],
        correction: T`$${txt}=\ln ${v}$`
      };
    },
    function equationExp(r) {
      const a = r.choix([1, 2, 3]), k = r.choix([2, 3, 5, 7, 10]), b = r.ent(-3, 3);
      const val = a === 1 ? (b ? T`\ln(${k})${plusT(-b)}` : lnT(k)) : (b ? T`\frac{\ln(${k})${plusT(-b)}}{${a}}` : T`\frac{\ln(${k})}{${a}}`);
      return {
        enonce: T`Résous $e^{${affine(a, b)}}=${k}$.`,
        attendu: SOL(val, [...(b ? [er(a === 1 ? T`\ln(${k})${plusT(b)}` : T`\frac{\ln(${k})${plusT(b)}}{${a}}`, "Fais passer la constante de l'autre côté : elle change de signe.")] : []), er(T`e^{${k}}`, T`$e^X=k\iff X=\ln k$, pas $e^k$.`)]),
        indices: [T`$e^X=${k}\iff X=\ln ${k}$`, T`$${affine(a, b)}=\ln ${k}$`],
        correction: T`$${affine(a, b)}=\ln ${k}\iff x=${val}$`
      };
    },
    function equationLn(r) {
      const cas = r.oui(), a = r.nz(-4, 4), b = r.nz(-6, 6);
      if (cas) {
        const k = r.choix([1, 2, 3, -1]);
        return {
          enonce: T`Résous $\ln x=${k}$ sur $]0\,;+\infty[$.`,
          attendu: SOL(k === 1 ? "e" : T`e^{${k}}`, [er(lnT(k > 0 ? k : 2), T`$\ln x=k\iff x=e^k$.`)]),
          indices: [T`$\ln x=k\iff x=e^k$`], correction: T`$x=${k === 1 ? "e" : T`e^{${k}}`}$`
        };
      }
      const s = Q(1 - b, a);
      if (qVal(s) * a + b <= 0) return equationLn(r);
      return {
        enonce: T`Résous $\ln(${affine(a, b)})=0$.`,
        attendu: SOL(texQ(s), [er(texQ(Q(-b, a)), T`$\ln X=0\iff X=1$, pas $X=0$.`)]),
        indices: [T`$\ln X=0\iff X=1$`], correction: T`$${affine(a, b)}=1\iff x=${texQ(s)}$`
      };
    },
    function deriveeLn(r) {
      const a = r.nz(-4, 4), b = r.choix([1, 2, 3]);
      return {
        enonce: T`Calcule la dérivée de $f(x)=${texPoly({ 1: a })}+${coefT(b)}\ln x$ sur $]0\,;+\infty[$.`,
        attendu: FN(T`${a}+\frac{${b}}{x}`, [er(T`${a}+${b}x`, T`$(\ln x)'=\frac{1}{x}$.`)], { prefixe: "f'(x)=" }),
        indices: [T`$(\ln x)'=\frac{1}{x}$`], correction: T`$f'(x)=${a}+\frac{${b}}{x}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 69. Fonctions trigonométriques */
{
  id: "trigo-fonctions", num: 69, titre: "Fonctions cosinus et sinus", court: "cos et sin",
  bo: "Fonctions cosinus et sinus : parité, périodicité, dérivées, variations sur une période. Résoudre cos x = a et sin x = a sur un intervalle.",
  prerequis: ["trigonometrie", "derivee-composee"],
  fiche: {
    essentiel: [
      T`$\cos$ et $\sin$ sont $2\pi$-périodiques ; $\cos$ est paire ($\cos(-x)=\cos x$), $\sin$ est impaire.`,
      T`$(\cos x)'=-\sin x$ et $(\sin x)'=\cos x$ ; plus généralement $\big(\cos(ax+b)\big)'=-a\sin(ax+b)$.`,
      T`Sur $[0\,;2\pi[$, $\cos x=\frac12$ a deux solutions, $\frac\pi3$ et $\frac{5\pi}3$ : on les lit sur le cercle trigonométrique.`
    ],
    methode: ["Dérivée : repère u = ax + b et multiplie par a.", T`Équation $\cos x=a$ : trouve une solution remarquable $\alpha$, puis l'autre : $-\alpha$ (ou $2\pi-\alpha$). Pour $\sin x=a$ : $\alpha$ et $\pi-\alpha$.`, "Vérifie que les solutions sont dans l'intervalle demandé."],
    piege: T`$(\cos x)'=-\sin x$ : le signe moins est sur la dérivée du cosinus, pas sur celle du sinus.`
  },
  exemple: { enonce: T`Résoudre $\sin x=\frac{\sqrt2}{2}$ sur $[0\,;2\pi[$.`, etapes: [T`$\sin\frac\pi4=\frac{\sqrt2}2$.`, T`L'autre solution est $\pi-\frac\pi4=\frac{3\pi}4$.`, T`$S=\left\{\frac\pi4\,;\frac{3\pi}4\right\}$.`] },
  guide(r) {
    const a = r.choix([2, 3, 4]), b = r.choix([2, 3, 5]);
    return {
      enonce: T`On dérive $f(x)=${coefT(b)}\cos(${a}x)$.`,
      etapes: [
        { consigne: T`Quelle est la dérivée de $\cos(${a}x)$ ?`, attendu: FN(T`-${a}\sin(${a}x)`, [er(T`-\sin(${a}x)`, T`Il manque le facteur $${a}$, dérivée de $${a}x$.`), er(T`${a}\sin(${a}x)`, T`$(\cos)'=-\sin$ : attention au signe.`)]), indice: T`$\big(\cos(ax)\big)'=-a\sin(ax)$` },
        { consigne: "Donne f'(x).", attendu: FN(T`-${a * b}\sin(${a}x)`, [], { prefixe: "f'(x)=" }), indice: T`Multiplie par $${b}$.` }
      ]
    };
  },
  exos: [
    function deriver(r) {
      const a = r.choix([1, 2, 3, 5]), k = r.nz(-4, 4), cosin = r.oui(), ax = a === 1 ? "x" : `${a}x`;
      const val = cosin ? T`${coefT(-k * a)}\sin(${ax})` : T`${coefT(k * a)}\cos(${ax})`;
      return {
        enonce: T`Calcule la dérivée de $f(x)=${coefT(k)}${cosin ? "\\cos" : "\\sin"}(${ax})$.`,
        attendu: FN(val, [er(cosin ? T`${coefT(k * a)}\sin(${ax})` : T`${coefT(-k * a)}\cos(${ax})`, cosin ? T`$(\cos u)'=-u'\sin u$ : attention au signe.` : T`$(\sin u)'=u'\cos u$, sans signe moins.`), ...(a > 1 ? [er(cosin ? T`${coefT(-k)}\sin(${ax})` : T`${coefT(k)}\cos(${ax})`, T`Il manque le facteur $${a}$.`)] : [])], { prefixe: "f'(x)=" }),
        indices: [cosin ? T`$\big(\cos(ax)\big)'=-a\sin(ax)$` : T`$\big(\sin(ax)\big)'=a\cos(ax)$`],
        correction: T`$f'(x)=${val}$`
      };
    },
    function equation(r) {
      const [f, aT, sols, fausse] = r.choix([
        ["cos", T`\frac12`, [[1, 3], [5, 3]], [[1, 6], [5, 6]]], ["cos", T`\frac{\sqrt2}{2}`, [[1, 4], [7, 4]], [[1, 4], [3, 4]]], ["cos", T`-\frac12`, [[2, 3], [4, 3]], [[7, 6], [11, 6]]],
        ["sin", T`\frac12`, [[1, 6], [5, 6]], [[1, 3], [5, 3]]], ["sin", T`\frac{\sqrt3}{2}`, [[1, 3], [2, 3]], [[1, 6], [11, 6]]], ["sin", T`\frac{\sqrt2}{2}`, [[1, 4], [3, 4]], [[1, 4], [7, 4]]], ["cos", "0", [[1, 2], [3, 2]], [[0, 1], [1, 1]]]]);
      const ens = l => l.map(([k, d]) => angT(k, d)).join(";");
      return {
        enonce: T`Résous $${f === "cos" ? "\\cos" : "\\sin"} x=${aT}$ sur $[0\,;2\pi[$.`,
        attendu: SOL(ens(sols), [er(ens(fausse), f === "cos" ? "Ça, c'est pour le sinus : le cosinus se lit sur l'axe horizontal." : "Ça, c'est pour le cosinus : le sinus se lit sur l'axe vertical.")]),
        indices: ["Place la valeur sur le bon axe du cercle trigonométrique : deux points conviennent.", f === "cos" ? T`Solutions $\alpha$ et $2\pi-\alpha$.` : T`Solutions $\alpha$ et $\pi-\alpha$.`],
        correction: T`$S=\left\{${sols.map(([k, d]) => angT(k, d)).join("\\,;")}\right\}$`
      };
    },
    function proprietes(r) {
      const [q, bonne, fausses] = r.choix([
        [T`Pour tout réel $x$, $\cos(-x)=$`, T`$\cos x$`, [[T`$-\cos x$`, "Le cosinus est pair."], [T`$\sin x$`, "Symétrie par rapport à l'axe des abscisses : l'abscisse ne change pas."]]],
        [T`Pour tout réel $x$, $\sin(-x)=$`, T`$-\sin x$`, [[T`$\sin x$`, "Le sinus est impair."], [T`$\cos x$`, "L'ordonnée change de signe."]]],
        [T`Pour tout réel $x$, $\cos(x+2\pi)=$`, T`$\cos x$`, [[T`$-\cos x$`, "Un tour complet ramène au même point."], [T`$\cos x+2\pi$`, "Le cosinus reste entre −1 et 1."]]],
        [T`La période de la fonction $x\mapsto\sin x$ est`, T`$2\pi$`, [[T`$\pi$`, T`$\sin(x+\pi)=-\sin x$.`], [T`$\frac{\pi}{2}$`, "Il faut un tour complet."]]]]);
      return {
        enonce: q, attendu: qcm(r, bonne, fausses),
        indices: ["Raisonne sur le cercle trigonométrique."], correction: T`${q.replace(/=$/, "")} ${bonne}.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 70. Primitives */
{
  id: "primitives", num: 70, titre: "Calculer une primitive", court: "Primitives",
  bo: "Primitive d'une fonction continue ; deux primitives diffèrent d'une constante. Primitives des fonctions usuelles et de u′uⁿ, u′eᵘ, u′/u. Primitive vérifiant une condition.",
  prerequis: ["derivee-composee", "logarithme"],
  fiche: {
    essentiel: [
      T`$F$ est une <strong>primitive</strong> de $f$ si $F'=f$. Les primitives de $f$ sont les $F+C$, avec $C$ réel.`,
      T`Primitives : $x^n\to\frac{x^{n+1}}{n+1}$ (si $n\neq-1$) ; $\frac{1}{x}\to\ln x$ (sur $]0\,;+\infty[$) ; $e^{ax}\to\frac{1}{a}e^{ax}$ ; $\cos x\to\sin x$ ; $\sin x\to-\cos x$.`,
      T`$u'e^u\to e^u$ ; $u'u^n\to\frac{u^{n+1}}{n+1}$ (si $n\neq-1$) ; $\frac{u'}{u}\to\ln u$ (si $u>0$).`
    ],
    methode: ["Repère une forme usuelle, au besoin en ajustant un coefficient.", "Vérifie toujours en dérivant ta primitive.", "Avec une condition F(a) = b : écris F(x) + C, puis trouve C."],
    piege: T`Une primitive de $x^2$ est $\frac{x^3}{3}$, pas $2x$ : on « remonte » la dérivation, on ne dérive pas.`
  },
  exemple: { enonce: T`Primitive de $f(x)=3x^2-4x+1$ telle que $F(1)=5$.`, etapes: [T`$F(x)=x^3-2x^2+x+C$.`, T`$F(1)=0+C=5$, donc $C=5$.`, T`$F(x)=x^3-2x^2+x+5$.`] },
  guide(r) {
    const a = r.nz(-3, 3) * 3, b = r.nz(-4, 4) * 2, y0 = r.ent(-5, 5);
    return {
      enonce: T`On cherche la primitive $F$ de $f(x)=${texPoly({ 2: a, 1: b })}$ telle que $F(0)=${y0}$.`,
      etapes: [
        { consigne: "Donne une primitive de f (sans constante).", attendu: FN(texPoly({ 3: a / 3, 2: b / 2 }), [er(texPoly({ 1: 2 * a, 0: b }), "Ça, c'est la dérivée de f : on cherche une fonction dont la dérivée est f.")], { constante: true }), indice: T`$x^n\to\frac{x^{n+1}}{n+1}$` },
        { consigne: T`Avec $F(x)=${texPoly({ 3: a / 3, 2: b / 2 })}+C$, que vaut $C$ ?`, attendu: N(String(y0)), indice: T`$F(0)=C$` }
      ]
    };
  },
  exos: [
    function polynome(r) {
      const a = r.nz(-3, 3) * 3, b = r.nz(-4, 4) * 2, c = r.ent(-6, 6);
      return {
        enonce: T`Donne une primitive de $f(x)=${texPoly({ 2: a, 1: b, 0: c })}$.`,
        attendu: FN(texPoly({ 3: a / 3, 2: b / 2, 1: c }), [er(texPoly({ 1: 2 * a, 0: b }), "Ça, c'est la dérivée de f, pas une primitive."), er(texPoly({ 3: a, 2: b, 1: c }), T`$x^2\to\frac{x^3}{3}$ : on divise par le nouvel exposant.`)], { constante: true }),
        indices: [T`$x^n\to\frac{x^{n+1}}{n+1}$`], correction: T`$F(x)=${texPoly({ 3: a / 3, 2: b / 2, 1: c })}$ (à une constante près).`
      };
    },
    function usuelles(r) {
      const cas = r.ent(0, 3), k = r.choix([2, 3, -2, 4]);
      const [f, F, mauvais, msg] = [
        [T`e^{${k}x}`, T`${texQ(Q(1, k))}e^{${k}x}`, T`${k}e^{${k}x}`, T`$e^{ax}\to\frac{1}{a}e^{ax}$ : on divise par $a$.`],
        [T`\frac{${k}}{x}`, T`${k}\ln(x)`, T`-\frac{${k}}{x^2}`, T`Une primitive de $\frac{1}{x}$ est $\ln x$.`],
        [T`\cos(x)`, T`\sin(x)`, T`-\sin(x)`, T`Une primitive de $\cos$ est $\sin$ (on dérive $\sin$ pour vérifier).`],
        [T`2xe^{x^2}`, T`e^{x^2}`, T`x^2e^{x^2}`, T`Forme $u'e^u$ avec $u=x^2$ : primitive $e^u$.`]][cas];
      return {
        enonce: T`Donne une primitive de $f(x)=${f}$${cas === 1 ? T` sur $]0\,;+\infty[$` : ""}.`,
        attendu: FN(F, [er(mauvais, msg)], { constante: true, points: cas === 1 ? [0.4, 1.1, 1.9, 2.7, 3.3] : undefined }),
        indices: [msg], correction: T`$F(x)=${F}$`
      };
    },
    function condition(r) {
      const a = r.nz(-3, 3) * 2, y0 = r.ent(-5, 5), x0 = r.choix([0, 1]);
      const C = y0 - (a / 2) * x0 * x0;
      return {
        enonce: T`Donne la primitive $F$ de $f(x)=${texPoly({ 1: a })}$ telle que $F(${x0})=${y0}$.`,
        attendu: FN(texPoly({ 2: a / 2, 0: C }), x0 === 0 ? [] : [er(texPoly({ 2: a / 2, 0: y0 }), T`$F(${x0})=${a / 2}\times${x0}^2+C$ : calcule bien $C$.`)], { prefixe: "F(x)=" }),
        indices: [T`$F(x)=${texPoly({ 2: a / 2 })}+C$, puis $F(${x0})=${y0}$.`], correction: T`$F(x)=${texPoly({ 2: a / 2, 0: C })}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 71. Équations différentielles */
{
  id: "equations-diff", num: 71, titre: "Équations différentielles y′ = ay + b", court: "Équations différentielles",
  bo: "Équation différentielle y′ = f. Équations y′ = ay et y′ = ay + b : solutions générales, solution vérifiant une condition initiale.",
  prerequis: ["primitives", "exponentielle"],
  fiche: {
    essentiel: [
      T`Les solutions de $y'=ay$ sont les fonctions $x\mapsto Ce^{ax}$, $C$ réel.`,
      T`Les solutions de $y'=ay+b$ ($a\neq0$) sont les fonctions $x\mapsto Ce^{ax}-\frac ba$ : la constante $-\frac ba$ est la solution constante.`,
      "Une condition initiale y(x₀) = y₀ fixe la constante C : il y a une seule solution qui la vérifie."
    ],
    methode: [T`Identifie $a$ et $b$ en écrivant l'équation sous la forme $y'=ay+b$.`, T`Écris $y(x)=Ce^{ax}-\frac ba$.`, T`Remplace $x$ par $x_0$ pour trouver $C$.`],
    piege: T`Pour $y'=2y-6$, la solution constante est $3$ et non $-3$ : $-\frac ba=-\frac{-6}{2}=3$.`
  },
  exemple: { enonce: T`Résoudre $y'=-2y+4$ avec $y(0)=5$.`, etapes: [T`$y(x)=Ce^{-2x}+2$.`, T`$y(0)=C+2=5$ donc $C=3$.`, T`$y(x)=3e^{-2x}+2$.`] },
  guide(r) {
    const a = r.choix([2, -1, 3, -2]), k = r.nz(-4, 4), b = -a * k, y0 = k + r.nz(-4, 4);
    return {
      enonce: T`On résout $y'=${coefT(a)}y${plusT(b)}$ avec $y(0)=${y0}$.`,
      etapes: [
        { consigne: T`Quelle est la solution constante $-\frac ba$ ?`, attendu: N(String(k), "fini", [er(String(-k), T`$-\frac ba=-\frac{${b}}{${a}}$ : attention aux deux signes.`)]), indice: T`$-\frac{${b}}{${a}}$` },
        { consigne: T`Avec $y(x)=Ce^{${affine(a, 0)}}${plusT(k)}$, que vaut $C$ ?`, attendu: N(String(y0 - k)), indice: T`$y(0)=C${plusT(k)}=${y0}$` },
        { consigne: "Donne y(x).", attendu: FN(T`${coefT(y0 - k)}e^{${affine(a, 0)}}${plusT(k)}`, [], { prefixe: "y(x)=" }), indice: "Remplace C." }
      ]
    };
  },
  exos: [
    function homogene(r) {
      const a = r.choix([2, 3, -1, -4, 5]), y0 = r.nz(-5, 5);
      return {
        enonce: T`Donne la solution de $y'=${coefT(a)}y$ telle que $y(0)=${y0}$.`,
        attendu: FN(T`${coefT(y0)}e^{${affine(a, 0)}}`, [er(T`${coefT(y0)}e^{${affine(-a, 0)}}`, T`Les solutions de $y'=ay$ sont $Ce^{ax}$, avec le même signe que $a$.`), er(T`${coefT(a)}e^{${affine(y0, 0)}}`, "C est la valeur en 0 ; le coefficient a va dans l'exponentielle.")], { prefixe: "y(x)=" }),
        indices: [T`$y(x)=Ce^{${affine(a, 0)}}$ et $y(0)=C$.`], correction: T`$y(x)=${coefT(y0)}e^{${affine(a, 0)}}$`
      };
    },
    function affineB(r) {
      const a = r.choix([2, -1, 3, -2, -3]), k = r.nz(-4, 4), b = -a * k, y0 = k + r.nz(-5, 5);
      return {
        enonce: T`Donne la solution de $y'=${coefT(a)}y${plusT(b)}$ telle que $y(0)=${y0}$.`,
        attendu: FN(T`${coefT(y0 - k)}e^{${affine(a, 0)}}${plusT(k)}`, [er(T`${coefT(y0 + k)}e^{${affine(a, 0)}}${plusT(-k)}`, T`La solution constante est $-\frac ba=${k}$.`), er(T`${coefT(y0)}e^{${affine(a, 0)}}${plusT(k)}`, T`$y(0)=C${plusT(k)}$ : $C$ n'est pas $${y0}$.`)], { prefixe: "y(x)=" }),
        indices: [T`$y(x)=Ce^{${affine(a, 0)}}-\frac{${b}}{${a}}=Ce^{${affine(a, 0)}}${plusT(k)}$`, T`$y(0)=C${plusT(k)}=${y0}$`],
        correction: T`$y(x)=${coefT(y0 - k)}e^{${affine(a, 0)}}${plusT(k)}$`
      };
    },
    function constante(r) {
      const a = r.nz(-5, 5), k = r.nz(-6, 6), b = -a * k;
      return {
        enonce: T`Quelle est la solution constante de l'équation $y'=${coefT(a)}y${plusT(b)}$ ?`,
        attendu: N(String(k), "fini", [er(String(-k), T`Une constante a une dérivée nulle : $0=${coefT(a)}y${plusT(b)}$.`)], { prefixe: "y=" }),
        indices: ["Si y est constante, y' = 0."], correction: T`$0=${coefT(a)}y${plusT(b)}\iff y=${k}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 72. Intégrales */
{
  id: "integrales", num: 72, titre: "Calculer une intégrale", court: "Intégrales",
  bo: "Intégrale d'une fonction continue positive (aire sous la courbe), puis de signe quelconque. ∫ₐᵇ f = F(b) − F(a). Linéarité, relation de Chasles, positivité. Valeur moyenne. En spécialité : intégration par parties.",
  prerequis: ["primitives"],
  fiche: {
    essentiel: [
      T`Si $F$ est une primitive de $f$ : $\displaystyle\int_a^b f(x)\,dx=F(b)-F(a)$.`,
      T`Pour $f$ continue et positive sur $[a\,;b]$, c'est l'aire, en unités d'aire, entre la courbe, l'axe des abscisses et les droites $x=a$, $x=b$.`,
      T`<strong>Valeur moyenne</strong> : $\frac{1}{b-a}\int_a^b f(x)\,dx$.`,
      T`<strong>Intégration par parties</strong> (spécialité seulement), si $u$ et $v$ sont dérivables à dérivées continues sur $[a\,;b]$ : $\int_a^b u v'=[uv]_a^b-\int_a^b u'v$.`
    ],
    methode: ["Trouve une primitive, puis calcule F(b) − F(a) avec des parenthèses.", "Pour une aire entre deux courbes, intègre la différence (haute moins basse).", T`Par parties (spécialité), pour $\int xe^x$ : $u=x$, $v'=e^x$.`],
    piege: T`C'est $F(b)-F(a)$, dans cet ordre : $\int_0^2 x\,dx=2-0=2$, et non $-2$.`
  },
  exemple: { enonce: T`Calculer $\int_1^3 (2x+1)\,dx$.`, etapes: [T`Primitive : $F(x)=x^2+x$.`, T`$F(3)-F(1)=12-2$.`, T`L'intégrale vaut $10$.`] },
  guide(r) {
    const a = r.ent(0, 2), b = a + r.ent(1, 3), c = r.nz(-3, 3) * 3;
    const F = x => c / 3 * x ** 3;
    return {
      enonce: T`On calcule $\int_{${a}}^{${b}} ${c < 0 ? T`\left(${texPoly({ 2: c })}\right)dx` : T`${texPoly({ 2: c })}\,dx`}$.`,
      etapes: [
        { consigne: "Donne une primitive F de la fonction.", attendu: FN(texPoly({ 3: c / 3 }), [], { constante: true }), indice: T`$x^2\to\frac{x^3}{3}$` },
        { consigne: T`Calcule $F(${b})-F(${a})$.`, attendu: N(String(F(b) - F(a)), "fini", [er(String(F(a) - F(b)), "C'est F(b) − F(a), dans cet ordre.")]), indice: T`$F(${b})=${F(b)}$` }
      ]
    };
  },
  exos: [
    function polynome(r) {
      const a = r.ent(-2, 1), b = a + r.ent(1, 3), p = r.nz(-2, 2) * 3, q = r.nz(-3, 3) * 2, c = r.ent(-4, 4);
      const F = x => p / 3 * x ** 3 + q / 2 * x * x + c * x, v = F(b) - F(a);
      return {
        enonce: T`Calcule $\displaystyle\int_{${a}}^{${b}}\left(${texPoly({ 2: p, 1: q, 0: c })}\right)dx$.`,
        attendu: N(String(v), "fini", [er(String(-v), "C'est F(b) − F(a), dans cet ordre.")]),
        indices: [T`$F(x)=${texPoly({ 3: p / 3, 2: q / 2, 1: c })}$`], correction: T`$F(${b})-F(${a})=${F(b)}-${par(F(a))}=${v}$`
      };
    },
    function exponentielleI(r) {
      const k = r.choix([1, 2, 3]), b = r.choix([1, 2]), prim = k === 1 ? T`e^{x}` : T`\frac{1}{${k}}e^{${k}x}`;
      const val = k === 1 ? (b === 1 ? T`e-1` : T`e^{${b}}-1`) : T`\frac{e^{${k * b}}-1}{${k}}`;
      return {
        enonce: T`Calcule $\displaystyle\int_0^{${b}} e^{${k === 1 ? "" : k}x}\,dx$ (valeur exacte).`,
        attendu: RE(val, [er(T`e^{${k * b}}-1`, T`Une primitive de $e^{${affine(k, 0)}}$ est $${prim}$.`), er(T`e^{${k * b}}`, T`N'oublie pas de retirer $F(0)$, et $e^0=1$.`)].filter(e => e.valeur !== val)),
        indices: [T`Primitive : $${prim}$.`, T`$e^0=1$`], correction: T`$\left[${prim}\right]_0^{${b}}=${val}$`
      };
    },
    function moyenne(r) {
      const a = 0, b = r.choix([2, 3, 4, 6]), p = r.nz(-2, 3) * 3, c = r.ent(-4, 4);
      const F = x => p / 3 * x ** 3 + c * x, m = Q(F(b) - F(a), b - a);
      if (F(b) === 0) return moyenne(r);
      return {
        enonce: T`Calcule la valeur moyenne de $f(x)=${texPoly({ 2: p, 0: c })}$ sur $[0\,;${b}]$.`,
        attendu: N(texQ(m), "irreductible", [er(String(F(b) - F(a)), T`Il faut diviser l'intégrale par la longueur de l'intervalle, $${b}$.`)]),
        indices: [T`$\mu=\frac{1}{${b}}\int_0^{${b}} f(x)\,dx$`], correction: T`$\int_0^{${b}} f=${F(b)}$, donc $\mu=\frac{${F(b)}}{${b}}=${texQ(m)}$`
      };
    },
    function parParties(r) {
      const b = r.choix([1, 2]);
      const val = b === 1 ? "1" : T`e^{2}+1`;
      return {
        enonce: T`Calcule $\displaystyle\int_0^{${b}} xe^x\,dx$ à l'aide d'une intégration par parties (valeur exacte).`,
        attendu: RE(val, [er(b === 1 ? "e" : T`2e^{2}`, T`Il reste à retirer $\int_0^{${b}} e^x\,dx$.`)]),
        indices: [T`$u=x$, $v'=e^x$ : $u'=1$, $v=e^x$.`, T`$\int_0^{${b}} xe^x\,dx=\left[xe^x\right]_0^{${b}}-\int_0^{${b}} e^x\,dx$`],
        correction: T`$\left[xe^x\right]_0^{${b}}-\left[e^x\right]_0^{${b}}=${b === 1 ? "e-(e-1)" : T`2e^2-(e^2-1)`}=${val}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
}
);
