"use strict";
/* Première spécialité : « Dérivation, exponentielle, trigonométrie ». Même format que capacites.js.
   Les dérivées avec exponentielle, racine ou quotient sont vérifiées par le type « fonction » (comparaison en plusieurs points),
   les valeurs exactes avec π ou √ par le type « reel ». */

/* Angle k·π/d en LaTeX : \frac{2\pi}{3}, -\frac{\pi}{4}, \pi, 0. */
function angT(k, d) {
  const q = Q(k, d); if (q.n === 0) return "0";
  const s = q.n < 0 ? "-" : "", n = Math.abs(q.n), num = n === 1 ? T`\pi` : T`${n}\pi`;
  return q.d === 1 ? s + num : T`${s}\frac{${num}}{${q.d}}`;
}
/* Valeur exacte d'un cosinus ou d'un sinus remarquable, à partir de sa valeur numérique. */
const VALEURS_TRIGO = [[0, "0"], [0.5, T`\frac{1}{2}`], [Math.SQRT2 / 2, T`\frac{\sqrt{2}}{2}`], [Math.sqrt(3) / 2, T`\frac{\sqrt{3}}{2}`], [1, "1"]];
function trigoT(v) {
  for (const [x, t] of VALEURS_TRIGO) { if (Math.abs(v - x) < 1e-9) return t; if (Math.abs(v + x) < 1e-9) return "-" + t; }
  return null;
}
/* Courbe d'une fonction et sa tangente au point d'abscisse a (pente m). */
function figTangente(f, a, m, cadre) {
  return repere(cadre, (X, Y) => {
    const pts = []; for (let x = cadre.xmin; x <= cadre.xmax + 1e-9; x += 0.1) { const y = f(x); if (y >= cadre.ymin - 0.2 && y <= cadre.ymax + 0.2) pts.push([x, y]); }
    const b = f(a), xs = [a - 3, a + 3].map(x => Math.max(cadre.xmin, Math.min(cadre.xmax, x)));
    const seg = xs.map(x => [x, b + m * (x - a)]).map(([x, y]) => y > cadre.ymax ? [a + (cadre.ymax - b) / m, cadre.ymax] : y < cadre.ymin ? [a + (cadre.ymin - b) / m, cadre.ymin] : [x, y]);
    return `<polyline class="g-courbe" points="${pts.map(([x, y]) => X(x) + "," + Y(y)).join(" ")}"/><line class="g-tangente" x1="${X(seg[0][0])}" y1="${Y(seg[0][1])}" x2="${X(seg[1][0])}" y2="${Y(seg[1][1])}"/><circle class="g-point" cx="${X(a)}" cy="${Y(b)}" r="4"/><text class="g-nom" x="${X(a) + 6}" y="${Y(b) - 8}">A</text>`;
  }, `Courbe d'une fonction f et sa tangente au point A d'abscisse ${a}`);
}
/* « + 3 », « − 2 » : terme constant à la suite d'une expression */
const plusT = c => c ? (c < 0 ? "-" : "+") + Math.abs(c) : "";

DOMAINES.push({
  id: "analyse", niveau: "Première", titre: "Dérivation, exponentielle, trigonométrie",
  resume: "Nombre dérivé et tangente, calcul de dérivées, variations et extremums, fonction exponentielle, cosinus et sinus.",
  capacites: ["nombre-derive", "derivees", "variations-derivee", "exponentielle", "trigonometrie"]
});

CAPACITES.push(
/* ===================================================================== 42. Nombre dérivé */
{
  id: "nombre-derive", num: 42, titre: "Nombre dérivé et équation de tangente", court: "Tangente",
  bo: "Taux de variation, nombre dérivé, tangente à une courbe en un point. Lecture graphique d'un nombre dérivé. Équation réduite de la tangente.",
  prerequis: ["affines", "images"],
  fiche: {
    essentiel: [
      T`Le <strong>taux de variation</strong> de $f$ entre $a$ et $a+h$ est $\frac{f(a+h)-f(a)}{h}$ : c'est la pente de la sécante.`,
      T`Quand $h$ tend vers $0$, ce taux tend vers le <strong>nombre dérivé</strong> $f'(a)$ : c'est la pente de la tangente au point d'abscisse $a$.`,
      T`Équation de la <strong>tangente</strong> en $a$ : $y=f'(a)(x-a)+f(a)$.`
    ],
    methode: [
      "Lecture graphique : f'(a) est le coefficient directeur de la tangente. Choisis deux points de la tangente et calcule « déplacement vertical ÷ déplacement horizontal ».",
      T`Pour l'équation de la tangente, calcule $f(a)$ et $f'(a)$, remplace dans $y=f'(a)(x-a)+f(a)$, puis développe.`,
      "Une tangente horizontale correspond à f'(a) = 0."
    ],
    piege: T`$f'(a)$ est une pente, pas une ordonnée : ne pas confondre $f(a)$ (hauteur du point) et $f'(a)$ (inclinaison de la tangente).`
  },
  exemple: {
    enonce: T`$f(x)=x^2-3x$. Équation de la tangente au point d'abscisse $2$.`,
    etapes: [T`$f(2)=4-6=-2$.`, T`$f'(x)=2x-3$, donc $f'(2)=1$.`, T`$y=1\times(x-2)+(-2)$, soit $y=x-4$.`]
  },
  guide(r) {
    const a = r.choix([1, 1, 2, -1]), b = r.ent(-4, 4), c = r.ent(-5, 5), x0 = r.nz(-3, 3), f0 = a * x0 * x0 + b * x0 + c, m = 2 * a * x0 + b;
    return {
      enonce: T`On cherche la tangente à la courbe de $f(x)=${trinome(a, b, c)}$ au point d'abscisse $${x0}$.`,
      etapes: [
        { consigne: T`Calcule $f(${x0})$.`, attendu: N(String(f0)), indice: T`Remplace $x$ par $${par(x0)}$.` },
        { consigne: T`$f'(x)=${texPoly({ 1: 2 * a, 0: b })}$. Calcule $f'(${x0})$.`, attendu: N(String(m), "fini", [er(String(f0), T`Ça, c'est $f(${x0})$ : on calcule ici la dérivée.`)]), indice: T`Remplace $x$ par $${par(x0)}$ dans $f'(x)$.` },
        { consigne: T`Donne l'équation réduite de la tangente : $y=\dots$`, attendu: E(affine(m, f0 - m * x0), m || f0 - m * x0 ? "developpee" : "", [er(affine(m, f0), T`$y=f'(a)(x-a)+f(a)$ : n'oublie pas le $-a$ dans la parenthèse.`)], { prefixe: "y=" }), indice: T`$y=${m}(x${plusT(-x0)})${plusT(f0)}$` }
      ]
    };
  },
  exos: [
    function taux(r) {
      const k = r.choix([1, 2, 3, -1]), a = r.nz(-4, 4), c = r.ent(-5, 5);
      return {
        enonce: T`On donne $f(x)=${texPoly({ 2: k, 0: c })}$. Exprime le taux de variation $\frac{f(${a}+h)-f(${a})}{h}$ en fonction de $h$ (pour $h\neq0$).`,
        attendu: E(texPoly({ 1: k, 0: 2 * k * a }, "h"), "developpee", [er(texPoly({ 1: k, 0: k * a }, "h"), T`$(${a}+h)^2=${a * a}${plusT(2 * a)}h+h^2$ : attention au double produit.`)], { lettre: "h" }),
        indices: [T`$f(${a}+h)=${k === 1 ? "" : k === -1 ? "-" : k}(${a}+h)^2${plusT(c)}$`, T`$f(${a}+h)-f(${a})=${texPoly({ 2: k, 1: 2 * k * a }, "h")}$ : divise par $h$.`],
        correction: T`$f(${a}+h)-f(${a})=${texPoly({ 2: k, 1: 2 * k * a }, "h")}$, donc le taux vaut $${texPoly({ 1: k, 0: 2 * k * a }, "h")}$ (et $f'(${a})=${2 * k * a}$).`
      };
    },
    function lecture(r) {
      const a = r.ent(-2, 2), b = r.ent(-1, 3), m = r.choix([-2, -1, 0, 1, 2, Q(1, 2), Q(-1, 2)]), p = r.choix([0.5, -0.5, 0.25]);
      const mv = typeof m === "number" ? m : qVal(m), cadre = { xmin: -4, xmax: 5, ymin: -4, ymax: 6 };
      const f = x => p * (x - a) ** 2 + mv * (x - a) + b, mq = typeof m === "number" ? Q(m) : m;
      return {
        enonce: T`On a tracé la courbe d'une fonction $f$ et sa tangente au point A d'abscisse $${a}$. Lis $f'(${a})$.` + figTangente(f, a, mv, cadre),
        attendu: N(texQ(mq), "irreductible", [er(String(b), T`$${b}$ est l'ordonnée du point A, c'est-à-dire $f(${a})$. On cherche la pente de la tangente.`), ...(mq.n && Math.abs(mq.n) !== mq.d ? [er(texQ(Q(mq.d, mq.n)), "Pente = déplacement vertical ÷ déplacement horizontal, pas l'inverse.")] : [])], { prefixe: T`f'(${a})=` }),
        indices: ["f'(a) est le coefficient directeur de la tangente.", "Depuis A, avance de 1 (ou 2) carreaux vers la droite sur la tangente : de combien monte-t-on ou descend-on ?"],
        correction: mq.n === 0 ? T`La tangente en A est horizontale : $f'(${a})=0$.` : T`Sur la tangente, quand $x$ augmente de $${mq.d}$, $y$ ${mq.n > 0 ? "augmente" : "diminue"} de $${Math.abs(mq.n)}$ : $f'(${a})=${texQ(mq)}$.`
      };
    },
    function tangente(r) {
      const a = r.choix([1, 2, -1, 3, -2]), b = r.ent(-5, 5), c = r.ent(-6, 6), x0 = r.nz(-3, 3), f0 = a * x0 * x0 + b * x0 + c, m = 2 * a * x0 + b;
      return {
        enonce: T`Donne l'équation réduite de la tangente à la courbe de $f(x)=${trinome(a, b, c)}$ au point d'abscisse $${x0}$.`,
        attendu: E(affine(m, f0 - m * x0), m || f0 - m * x0 ? "developpee" : "", [er(affine(m, f0), T`$y=f'(a)(x-a)+f(a)$ : n'oublie pas le $(x-a)$.`), er(affine(f0, m), T`Le coefficient directeur est $f'(${x0})$, pas $f(${x0})$.`)], { prefixe: "y=" }),
        indices: [T`$f(${x0})=${f0}$ et $f'(x)=${texPoly({ 1: 2 * a, 0: b })}$.`, T`$f'(${x0})=${m}$ : $y=${m}(x${plusT(-x0)})${plusT(f0)}$.`],
        correction: T`$f(${x0})=${f0}$, $f'(${x0})=${m}$, donc $y=${m}(x${plusT(-x0)})${plusT(f0)}=${affine(m, f0 - m * x0)}$.`
      };
    },
    function tangenteDonnees(r) {
      const a = r.nz(-4, 4), fa = r.ent(-6, 6), m = r.nz(-5, 5);
      return {
        enonce: T`On sait que $f(${a})=${fa}$ et $f'(${a})=${m}$. Donne l'équation réduite de la tangente à la courbe de $f$ au point d'abscisse $${a}$.`,
        attendu: E(affine(m, fa - m * a), "developpee", [er(affine(m, fa + m * a), T`Dans $(x-a)$ avec $a=${a}$, on écrit $(${affine(1, -a)})$.`), er(affine(fa, m - fa * a), T`Le coefficient directeur est $f'(${a})$.`)], { prefixe: "y=" }),
        indices: [T`$y=f'(a)(x-a)+f(a)$`],
        correction: T`$y=${m}(x${plusT(-a)})${plusT(fa)}=${affine(m, fa - m * a)}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 43. Calcul de dérivées */
{
  id: "derivees", num: 43, titre: "Calculer une dérivée", court: "Dérivées",
  bo: "Fonctions dérivées des fonctions usuelles (puissances, inverse, racine carrée, exponentielle, cosinus, sinus). Dérivée d'une somme, d'un produit, d'un inverse, d'un quotient ; dérivée de x ↦ g(ax + b).",
  prerequis: ["nombre-derive", "developper"],
  fiche: {
    essentiel: [
      T`$(x^n)'=nx^{n-1}$ ; $\left(\frac{1}{x}\right)'=-\frac{1}{x^2}$ ; $(\sqrt{x})'=\frac{1}{2\sqrt{x}}$ ; $(e^x)'=e^x$ ; $(\cos x)'=-\sin x$ ; $(\sin x)'=\cos x$.`,
      T`$(u+v)'=u'+v'$ ; $(ku)'=ku'$ ; $(uv)'=u'v+uv'$.`,
      T`$\left(\frac{1}{v}\right)'=-\frac{v'}{v^2}$ ; $\left(\frac{u}{v}\right)'=\frac{u'v-uv'}{v^2}$.`,
      T`$\big(g(ax+b)\big)'=a\,g'(ax+b)$ : par exemple $(e^{3x+1})'=3e^{3x+1}$.`
    ],
    methode: [
      "Reconnais la forme : somme, produit, quotient, ou fonction de ax + b.",
      "Écris u, v, u' et v' à part avant d'appliquer la formule.",
      T`Au clavier, $e^x$ se tape avec la touche $e^{\square}$, et la racine avec $\sqrt{\square}$ : elles sont dans l'onglet « e, √, cos », avec cos et sin.`
    ],
    piege: T`$(uv)'\neq u'v'$ : la dérivée de $x\,e^x$ est $e^x+xe^x$, pas $e^x$.`
  },
  exemple: {
    enonce: T`Dériver $f(x)=(2x-1)e^x$.`,
    etapes: [T`$u=2x-1$, $u'=2$ ; $v=e^x$, $v'=e^x$.`, T`$f'(x)=2e^x+(2x-1)e^x$.`, T`$f'(x)=(2x+1)e^x$.`]
  },
  guide(r) {
    const a = r.nz(-3, 3), b = r.nz(-5, 5);
    return {
      enonce: T`On dérive $f(x)=(${affine(a, b)})e^{x}$, de la forme $uv$.`,
      etapes: [
        { consigne: T`Avec $u(x)=${affine(a, b)}$, donne $u'(x)$.`, attendu: N(String(a), "fini", [], { prefixe: "u'(x)=" }), indice: T`La dérivée de $ax+b$ est $a$.` },
        { consigne: T`Avec $v(x)=e^x$, donne $v'(x)$.`, attendu: FN("e^{x}", [er("xe^{x-1}", T`L'exponentielle n'est pas une puissance de $x$ : $(e^x)'=e^x$.`)], { prefixe: "v'(x)=" }), indice: "L'exponentielle est sa propre dérivée." },
        { consigne: T`Donne $f'(x)=u'v+uv'$, factorisée par $e^x$ si tu peux.`, attendu: FN(T`(${affine(a, a + b)})e^{x}`, [er(T`${a}e^{x}`, T`$(uv)'=u'v+uv'$, pas $u'v'$.`)], { prefixe: "f'(x)=" }), indice: T`$f'(x)=${a}e^x+(${affine(a, b)})e^x$` }
      ]
    };
  },
  exos: [
    function polynome(r) {
      const a = r.nz(-4, 4), b = r.ent(-6, 6), c = r.ent(-9, 9), d = r.ent(-9, 9);
      return {
        enonce: T`Calcule la dérivée de $f(x)=${texPoly({ 3: a, 2: b, 1: c, 0: d })}$.`,
        attendu: E(texPoly({ 2: 3 * a, 1: 2 * b, 0: c }), "developpee", [er(texPoly({ 2: 3 * a, 1: 2 * b, 0: c + d }), "La dérivée d'une constante est nulle."), er(texPoly({ 2: a, 1: b, 0: c }), T`$(x^n)'=nx^{n-1}$ : l'exposant descend en facteur.`), er(texPoly({ 3: 3 * a, 2: 2 * b, 1: c }), "L'exposant diminue de 1.")], { prefixe: "f'(x)=" }),
        indices: [T`$(x^3)'=3x^2$, $(x^2)'=2x$, $(x)'=1$, et une constante a pour dérivée $0$.`],
        correction: T`$f'(x)=${texPoly({ 2: 3 * a, 1: 2 * b, 0: c })}$`
      };
    },
    function usuelles(r) {
      const k = r.nz(-6, 6), c = r.ent(2, 5), cas = r.ent(0, 3);
      if (cas === 0) return {
        enonce: T`Calcule la dérivée de $f(x)=${k === 1 ? "" : k === -1 ? "-" : k}\frac{1}{x}$ sur $]0\,;+\infty[$.`,
        attendu: FN(T`${-k}\frac{1}{x^2}`.replace(/^1\\frac/, "\\frac").replace(/^-1\\frac/, "-\\frac"), [er(T`${k}\frac{1}{x^2}`, T`$\left(\frac{1}{x}\right)'=-\frac{1}{x^2}$ : attention au signe moins.`), er(T`${k}x`, T`$\frac{1}{x}$ n'est pas $x$ : sa dérivée est $-\frac{1}{x^2}$.`)], { prefixe: "f'(x)=" }),
        indices: [T`$\left(\frac{1}{x}\right)'=-\frac{1}{x^2}$`], correction: T`$f'(x)=${k === 1 ? "" : k === -1 ? "-" : k}\times\left(-\frac{1}{x^2}\right)=${-k < 0 ? "-" : ""}\frac{${Math.abs(k)}}{x^2}$`
      };
      if (cas === 1) return {
        enonce: T`Calcule la dérivée de $f(x)=${k === 1 ? "" : k === -1 ? "-" : k}\sqrt{x}${plusT(c)}x$ sur $]0\,;+\infty[$.`,
        attendu: FN(T`\frac{${k}}{2\sqrt{x}}+${c}`, [er(T`\frac{${k}}{\sqrt{x}}+${c}`, T`$(\sqrt{x})'=\frac{1}{2\sqrt{x}}$ : il y a un 2 au dénominateur.`), er(T`\frac{${k}}{2\sqrt{x}}`, T`La dérivée de $${c}x$ est $${c}$.`)], { prefixe: "f'(x)=" }),
        indices: [T`$(\sqrt{x})'=\frac{1}{2\sqrt{x}}$ et $(${c}x)'=${c}$.`], correction: T`$f'(x)=${k}\times\frac{1}{2\sqrt{x}}+${c}=\frac{${k}}{2\sqrt{x}}+${c}$`
      };
      const cosinus = cas === 2;
      return {
        enonce: T`Calcule la dérivée de $f(x)=${k === 1 ? "" : k === -1 ? "-" : k}${cosinus ? "\\cos " : "\\sin "}(x)${plusT(c)}x^2$.`,
        attendu: FN(cosinus ? T`${coefT(-k)}\sin(x)+${2 * c}x` : T`${coefT(k)}\cos(x)+${2 * c}x`, [er(cosinus ? T`${coefT(k)}\sin(x)+${2 * c}x` : T`${coefT(-k)}\cos(x)+${2 * c}x`, cosinus ? T`$(\cos x)'=-\sin x$ : attention au signe.` : T`$(\sin x)'=\cos x$, sans signe moins.`), er(cosinus ? T`${coefT(-k)}\sin(x)+${c}x` : T`${coefT(k)}\cos(x)+${c}x`, T`$(x^2)'=2x$.`)], { prefixe: "f'(x)=" }),
        indices: [cosinus ? T`$(\cos x)'=-\sin x$` : T`$(\sin x)'=\cos x$`, T`$(x^2)'=2x$`],
        correction: T`$f'(x)=${cosinus ? T`${k === 1 ? "-" : k === -1 ? "" : -k}\sin(x)` : T`${k === 1 ? "" : k === -1 ? "-" : k}\cos(x)`}+${2 * c}x$`
      };
    },
    function produit(r) {
      const a = r.nz(-3, 3), b = r.nz(-6, 6), carre = r.oui(.3);
      if (carre) return {
        enonce: T`Calcule la dérivée de $f(x)=x^2e^{x}$.`,
        attendu: FN("(x^2+2x)e^{x}", [er("2xe^{x}", T`$(uv)'=u'v+uv'$ : il manque un terme.`)], { prefixe: "f'(x)=" }),
        indices: [T`$u=x^2$, $u'=2x$, $v=v'=e^x$.`], correction: T`$f'(x)=2xe^x+x^2e^x=(x^2+2x)e^x$`
      };
      return {
        enonce: T`Calcule la dérivée de $f(x)=(${affine(a, b)})e^{x}$.`,
        attendu: FN(T`(${affine(a, a + b)})e^{x}`, [er(T`${a}e^{x}`, T`$(uv)'=u'v+uv'$, et non $u'v'$.`), er(T`(${affine(a, b)})e^{x}`, "Il manque la dérivée du premier facteur.")], { prefixe: "f'(x)=" }),
        indices: [T`$u=${affine(a, b)}$, $u'=${a}$ ; $v=e^x$, $v'=e^x$.`, T`$f'(x)=${a}e^x+(${affine(a, b)})e^x$`],
        correction: T`$f'(x)=${a}e^x+(${affine(a, b)})e^x=(${affine(a, a + b)})e^x$`
      };
    },
    function quotient(r) {
      const a = r.nz(-4, 4), b = r.ent(-5, 5), c = r.choix([1, 1, 2, -1]), d = r.nz(-5, 5), num = a * d - b * c;
      if (num === 0) return quotient(r);
      return {
        enonce: T`Calcule la dérivée de $f(x)=\frac{${affine(a, b)}}{${affine(c, d)}}$ (là où elle est définie).`,
        attendu: FN(T`\frac{${num}}{(${affine(c, d)})^2}`, [er(texQ(Q(a, c)), T`On ne dérive pas un quotient « en haut et en bas » : $\left(\frac{u}{v}\right)'=\frac{u'v-uv'}{v^2}$.`), er(T`\frac{${-num}}{(${affine(c, d)})^2}`, T`C'est $u'v-uv'$, dans cet ordre.`)], { prefixe: "f'(x)=" }),
        indices: [T`$u=${affine(a, b)}$, $u'=${a}$ ; $v=${affine(c, d)}$, $v'=${c}$.`, T`$u'v-uv'=${a}(${affine(c, d)})-${c === 1 ? "" : par(c)}(${affine(a, b)})=${num}$`],
        correction: T`$f'(x)=\frac{${a}(${affine(c, d)})-${c === 1 ? "" : par(c)}(${affine(a, b)})}{(${affine(c, d)})^2}=\frac{${num}}{(${affine(c, d)})^2}$`
      };
    },
    function composee(r) {
      const k = r.choix([2, 3, -1, -2, 4, 5]), m = r.ent(-4, 4), exp = r.oui(.6);
      if (exp) return {
        enonce: T`Calcule la dérivée de $f(x)=e^{${affine(k, m)}}$.`,
        attendu: FN(T`${coefT(k)}e^{${affine(k, m)}}`, [er(T`e^{${affine(k, m)}}`, T`$\big(e^{ax+b}\big)'=a\,e^{ax+b}$ : il manque le facteur $${k}$.`), er(T`(${affine(k, m)})e^{${affine(k - 1, m)}}`, "L'exponentielle n'est pas une puissance de x.")], { prefixe: "f'(x)=" }),
        indices: [T`$\big(e^{ax+b}\big)'=a\,e^{ax+b}$`], correction: T`$f'(x)=${coefT(k)}e^{${affine(k, m)}}$`
      };
      return {
        enonce: T`Calcule la dérivée de $f(x)=\cos(${affine(k, 0)})$.`,
        attendu: FN(T`${coefT(-k)}\sin(${affine(k, 0)})`, [er(T`-\sin(${affine(k, 0)})`, T`$\big(g(ax+b)\big)'=a\,g'(ax+b)$ : il manque le facteur $${k}$.`), er(T`${coefT(k)}\sin(${affine(k, 0)})`, T`$(\cos)'=-\sin$ : attention au signe.`)], { prefixe: "f'(x)=" }),
        indices: [T`$(\cos u)'$ avec $u=${affine(k, 0)}$ : $\big(\cos(ax)\big)'=-a\sin(ax)$.`], correction: T`$f'(x)=-${par(k)}\sin(${affine(k, 0)})=${coefT(-k)}\sin(${affine(k, 0)})$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 4)](r); }
},
/* ===================================================================== 44. Variations */
{
  id: "variations-derivee", num: 44, titre: "Signe de la dérivée, variations, extremums", court: "Variations",
  bo: "Lien entre le signe de la dérivée et le sens de variation. Tableau de variations. Extremum d'une fonction dérivable : la dérivée s'annule en changeant de signe.",
  prerequis: ["derivees", "signes"],
  fiche: {
    essentiel: [
      T`Si $f'(x)\geqslant0$ sur un intervalle, $f$ y est <strong>croissante</strong> ; si $f'(x)\leqslant0$, elle y est <strong>décroissante</strong>.`,
      T`Si $f'$ s'annule <strong>en changeant de signe</strong> en $a$, $f$ admet un extremum local en $a$ : un maximum si $f'$ passe de $+$ à $-$, un minimum de $-$ à $+$.`,
      T`$e^x>0$ pour tout $x$ : le signe de $(x-2)e^x$ est celui de $x-2$.`
    ],
    methode: [
      "Calcule f'(x), factorise si possible.",
      "Étudie le signe de f'(x) dans un tableau de signes.",
      "Déduis-en les variations de f, puis calcule les valeurs aux extremums."
    ],
    piege: T`$f'(a)=0$ ne suffit pas : pour $f(x)=x^3$, $f'(0)=0$ mais $f'$ ne change pas de signe, il n'y a pas d'extremum en $0$.`
  },
  exemple: {
    enonce: T`Variations de $f(x)=x^3-3x$.`,
    etapes: [T`$f'(x)=3x^2-3=3(x-1)(x+1)$.`, T`$f'$ est positive sur $]-\infty\,;-1]$ et $[1\,;+\infty[$, négative sur $[-1\,;1]$.`, T`$f$ admet un maximum local $f(-1)=2$ et un minimum local $f(1)=-2$.`]
  },
  guide(r) {
    const p = r.ent(1, 3), c = r.ent(-4, 4);
    return {
      enonce: T`On étudie $f(x)=x^3-${3 * p * p}x${plusT(c)}$.`,
      etapes: [
        { consigne: "Calcule f'(x).", attendu: E(texPoly({ 2: 3, 0: -3 * p * p }), "developpee", [], { prefixe: "f'(x)=" }), indice: T`$(x^3)'=3x^2$` },
        { consigne: "Pour quelles valeurs de x la dérivée s'annule-t-elle ?", attendu: SOL(`${p};${-p}`, [er(String(p), T`$x^2=${p * p}$ a deux solutions.`)]), indice: T`$3x^2-${3 * p * p}=0\iff x^2=${p * p}$` },
        { consigne: T`$f'$ est positive avant $${-p}$ et négative juste après. Que vaut le maximum local $f(${-p})$ ?`, attendu: N(String(2 * p ** 3 + c), "fini", [er(String(-2 * p ** 3 + c), T`Ça, c'est $f(${p})$, le minimum local.`)]), indice: T`$f(${-p})=(${-p})^3-${3 * p * p}\times(${-p})${plusT(c)}$` }
      ]
    };
  },
  exos: [
    function croissanceTrinome(r) {
      const a = r.choix([1, 2, -1, -2, 3]), x0 = r.ent(-5, 5), b = -2 * a * x0, c = r.ent(-6, 6), crois = r.oui();
      const V = (a > 0) === crois ? I(x0, Infinity, false, true) : I(-Infinity, x0, true, false), F = (a > 0) === crois ? I(-Infinity, x0, true, false) : I(x0, Infinity, false, true);
      return {
        enonce: T`Sur quel intervalle $f(x)=${trinome(a, b, c)}$ est-elle ${crois ? "croissante" : "décroissante"} ?`,
        attendu: INT(V, [{ valeur: F, msg: T`$f'(x)=${texPoly({ 1: 2 * a, 0: b })}$ : regarde son signe de part et d'autre de $${x0}$.` }]),
        indices: [T`$f'(x)=${texPoly({ 1: 2 * a, 0: b })}$`, T`$f'(x)\geqslant0\iff x${a > 0 ? T`\geqslant` : T`\leqslant`}${x0}$`],
        correction: T`$f'(x)=${texPoly({ 1: 2 * a, 0: b })}$ s'annule en $${x0}$ ; $f$ est ${crois ? "croissante" : "décroissante"} sur $${texIntervalle(V)}$.`
      };
    },
    function extremum(r) {
      const p = r.ent(1, 3), c = r.ent(-6, 6), maxi = r.oui(), s = r.choix([1, -1]);
      const f = x => s * (x ** 3 - 3 * p * p * x) + c, xm = s > 0 ? (maxi ? -p : p) : (maxi ? p : -p), v = f(xm);
      return {
        enonce: T`On donne $f(x)=${texPoly({ 3: s, 1: -3 * p * p * s, 0: c })}$. Calcule son ${maxi ? "maximum" : "minimum"} local.`,
        attendu: N(String(v), "fini", [er(String(f(-xm)), T`Ça, c'est le ${maxi ? "minimum" : "maximum"} local : regarde le changement de signe de $f'$.`)]),
        indices: [T`$f'(x)=${texPoly({ 2: 3 * s, 0: -3 * p * p * s })}$ s'annule en $${-p}$ et $${p}$.`, maxi ? "Un maximum : f' passe de + à −." : "Un minimum : f' passe de − à +."],
        correction: T`$f'(x)=${texPoly({ 2: 3 * s, 0: -3 * p * p * s })}$ change de signe en $${-p}$ et $${p}$ ; le ${maxi ? "maximum" : "minimum"} local est $f(${xm})=${v}$.`
      };
    },
    function annulation(r) {
      const r1 = r.ent(-4, 2), r2 = r1 + 2 * r.ent(1, 3), s = r1 + r2, d = r.ent(-5, 5);
      return {
        enonce: T`On donne $f(x)=${texPoly({ 3: 1, 2: -3 * s / 2, 1: 3 * r1 * r2, 0: d })}$. Pour quelles valeurs de $x$ a-t-on $f'(x)=0$ ?`,
        attendu: SOL(`${r1};${r2}`, [er(`${-r1};${-r2}`, "Vérifie le signe des racines en les remplaçant dans f'(x).")]),
        indices: [T`$f'(x)=${texPoly({ 2: 3, 1: -3 * s, 0: 3 * r1 * r2 })}$`, T`Divise par 3 : $${texPoly({ 2: 1, 1: -s, 0: r1 * r2 })}=0$, puis discriminant.`],
        correction: T`$f'(x)=${texPoly({ 2: 3, 1: -3 * s, 0: 3 * r1 * r2 })}=3${facX(r1)}${facX(r2)}$ : $f'$ s'annule en $${r1}$ et $${r2}$.`
      };
    },
    function exponentielle(r) {
      const k = r.ent(-3, 4), decr = r.oui();
      const V = decr ? I(-Infinity, k - 1, true, false) : I(k - 1, Infinity, false, true);
      return {
        enonce: T`Sur quel intervalle $f(x)=(${affine(1, -k)})e^{x}$ est-elle ${decr ? "décroissante" : "croissante"} ?`,
        attendu: INT(V, [{ valeur: decr ? I(-Infinity, k, true, false) : I(k, Infinity, false, true), msg: T`Dérive d'abord : $f'(x)=(${affine(1, 1 - k)})e^x$.` }]),
        indices: [T`$f'(x)=e^x+(${affine(1, -k)})e^x=(${affine(1, 1 - k)})e^x$`, T`$e^x>0$ : $f'(x)$ a le signe de $${affine(1, 1 - k)}$.`],
        correction: T`$f'(x)=(${affine(1, 1 - k)})e^x$ est du signe de $${affine(1, 1 - k)}$ : $f$ est ${decr ? "décroissante" : "croissante"} sur $${texIntervalle(V)}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 45. Exponentielle */
{
  id: "exponentielle", num: 45, titre: "Fonction exponentielle", court: "Exponentielle",
  bo: "Fonction exponentielle : exp(0) = 1, exp' = exp, propriétés algébriques, notation eˣ. Positivité, croissance stricte. Résoudre eᵃ = eᵇ, eᵃ < eᵇ.",
  prerequis: ["puissances", "inequations"],
  fiche: {
    essentiel: [
      T`$e^0=1$, $e^1=e\approx2{,}718$, et $e^x>0$ pour tout réel $x$.`,
      T`$e^{a+b}=e^a\times e^b$ ; $e^{-a}=\frac{1}{e^a}$ ; $\frac{e^a}{e^b}=e^{a-b}$ ; $(e^a)^n=e^{na}$.`,
      T`La fonction exponentielle est strictement croissante : $e^a=e^b\iff a=b$ et $e^a<e^b\iff a<b$.`
    ],
    methode: [
      "Simplifier : regroupe en une seule exponentielle avec les règles des puissances.",
      T`Équation ou inéquation : écris chaque membre sous la forme $e^{\dots}$, puis compare les exposants.`,
      T`Pour $e^{\dots}=1$, utilise $1=e^0$.`
    ],
    piege: T`$e^a\times e^b=e^{a+b}$, pas $e^{ab}$ ; et $e^x$ n'est jamais nul : $(x-3)e^x=0\iff x=3$.`
  },
  exemple: {
    enonce: T`Résoudre $e^{2x-1}\leqslant e^{x+3}$.`,
    etapes: [T`L'exponentielle est strictement croissante : $2x-1\leqslant x+3$.`, T`$x\leqslant4$.`, T`$S=]-\infty\,;4]$.`]
  },
  guide(r) {
    const a = r.choix([2, 3, 4]), b = r.ent(-6, 6), c = r.choix([1, -1, 2]), d = r.ent(-6, 6);
    if (a === c || Q(d - b, a - c).d !== 1) return this.guide(r);
    const s = (d - b) / (a - c);
    return {
      enonce: T`On résout $e^{${affine(a, b)}}=e^{${affine(c, d)}}$.`,
      etapes: [
        { consigne: "Par quelle équation peut-on remplacer celle-ci ?", attendu: qcm(r, T`$${affine(a, b)}=${affine(c, d)}$`, [[T`$${affine(a, b)}\times${par(c)}=${d}$`, "Deux exponentielles sont égales quand leurs exposants le sont."], [T`$${affine(a + c, b + d)}=0$`, "Deux exponentielles sont égales quand leurs exposants le sont."]]), indice: T`$e^A=e^B\iff A=B$` },
        { consigne: "Résous-la.", attendu: SOL(String(s)), indice: "Regroupe les x d'un côté." }
      ]
    };
  },
  exos: [
    function simplifier(r) {
      const a = r.nz(-4, 5), b = r.hors(-4, 5, [0, a, -a]), c = r.nz(-3, 4), cas = r.ent(0, 2);
      if (cas === 0) return {
        enonce: T`Écris $e^{${affine(a, 0)}}\times e^{${affine(b, 0)}}$ sous la forme d'une seule exponentielle.`,
        attendu: FN(T`e^{${affine(a + b, 0)}}`, [er(T`e^{${texPoly({ 2: a * b })}}`, T`$e^A\times e^B=e^{A+B}$ : on additionne les exposants.`)], { forme: "exp-seule" }),
        indices: [T`$e^A\times e^B=e^{A+B}$`], correction: T`$e^{${affine(a, 0)}}\times e^{${affine(b, 0)}}=e^{${affine(a + b, 0)}}$`
      };
      if (cas === 1) return {
        enonce: T`Écris $\frac{e^{${affine(a, c)}}}{e^{${affine(b, 0)}}}$ sous la forme d'une seule exponentielle.`,
        attendu: FN(T`e^{${affine(a - b, c)}}`, [er(T`e^{${affine(a + b, c)}}`, T`$\frac{e^A}{e^B}=e^{A-B}$ : on soustrait les exposants.`)], { forme: "exp-seule" }),
        indices: [T`$\frac{e^A}{e^B}=e^{A-B}$`], correction: T`$\frac{e^{${affine(a, c)}}}{e^{${affine(b, 0)}}}=e^{${affine(a, c)}-(${affine(b, 0)})}=e^{${affine(a - b, c)}}$`
      };
      const n = r.choix([2, 3, 4]);
      return {
        enonce: T`Écris $\left(e^{${affine(a, 0)}}\right)^{${n}}$ sous la forme d'une seule exponentielle.`,
        attendu: FN(T`e^{${affine(n * a, 0)}}`, [er(T`e^{${texPoly({ [n]: a ** n })}}`, T`$(e^A)^n=e^{nA}$ : on multiplie l'exposant par $n$.`), er(T`e^{${affine(a, n)}}`, T`$(e^A)^n=e^{nA}$ : on multiplie, on n'additionne pas.`)], { forme: "exp-seule" }),
        indices: [T`$(e^A)^n=e^{nA}$`], correction: T`$\left(e^{${affine(a, 0)}}\right)^{${n}}=e^{${affine(n * a, 0)}}$`
      };
    },
    function equation(r) {
      const unite = r.oui(.35);
      if (unite) {
        const a = r.nz(-5, 5), b = r.nz(-9, 9), s = Q(-b, a);
        return {
          enonce: T`Résous $e^{${affine(a, b)}}=1$.`,
          attendu: SOL(texQ(s), [er(texQ(Q(1 - b, a)), T`$1=e^0$, pas $e^1$ : on résout $${affine(a, b)}=0$.`), er("", "Il y a bien une solution : 1 = e⁰.")]),
          indices: [T`$1=e^0$`], correction: T`$e^{${affine(a, b)}}=e^0\iff${affine(a, b)}=0\iff x=${texQ(s)}$`
        };
      }
      const a = r.nz(-5, 5), b = r.ent(-8, 8), c = r.hors(-5, 5, [a]), d = r.ent(-8, 8), s = Q(d - b, a - c);
      return {
        enonce: T`Résous $e^{${affine(a, b)}}=e^{${affine(c, d)}}$.`,
        attendu: SOL(texQ(s), [er(texQ(Q(d + b, a - c)), "Vérifie le passage des constantes d'un membre à l'autre.")]),
        indices: [T`$e^A=e^B\iff A=B$`, T`$${affine(a, b)}=${affine(c, d)}$`],
        correction: T`$${affine(a, b)}=${affine(c, d)}\iff ${affine(a - c, 0)}=${d - b}\iff x=${texQ(s)}$`
      };
    },
    function inequation(r) {
      const a = r.nz(-4, 4), b = r.ent(-8, 8), c = r.ent(-8, 8), op = r.choix(["<", "<=", ">", ">="]), s = Q(c - b, a);
      const opF = a > 0 ? op : inverseOp[op], V = intervalleDe(opF, s), err = intervalleDe(a > 0 ? inverseOp[op] : op, s);
      return {
        enonce: T`Résous $e^{${affine(a, b)}}${opTex[op]}e^{${c}}$.`,
        attendu: INT(V, [{ valeur: err, msg: a < 0 ? T`Diviser par $${a}$, un nombre négatif, change le sens de l'inégalité.` : "L'exponentielle est croissante : l'inégalité garde son sens." }]),
        indices: [T`$e^A${opTex[op]}e^B\iff A${opTex[op]}B$`, T`$${affine(a, b)}${opTex[op]}${c}$`],
        correction: T`$${affine(a, b)}${opTex[op]}${c}\iff x${opTex[opF]}${texQ(s)}$ : $S=${texIntervalle(V)}$`
      };
    },
    function produitNul(r) {
      const a = r.nz(-3, 3), b = r.nz(-9, 9), s = Q(-b, a), k = r.choix(["x", "2x", "-x", "x+1"]);
      return {
        enonce: T`Résous $(${affine(a, b)})e^{${k}}=0$.`,
        attendu: SOL(texQ(s), [er(`${texQ(s)};0`, T`$e^{${k}}$ n'est jamais nul : seul le premier facteur peut s'annuler.`), er("", T`Le facteur $${affine(a, b)}$ peut s'annuler.`)]),
        indices: [T`Un produit est nul si l'un des facteurs est nul.`, T`$e^{${k}}>0$ pour tout $x$.`],
        correction: T`$e^{${k}}\neq0$, donc $${affine(a, b)}=0\iff x=${texQ(s)}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 46. Trigonométrie */
{
  id: "trigonometrie", num: 46, titre: "Cercle trigonométrique, cosinus et sinus", court: "Trigonométrie",
  bo: "Cercle trigonométrique, radian, enroulement de la droite des réels. Cosinus et sinus d'un réel ; valeurs remarquables ; cos² + sin² = 1 ; parité et symétries.",
  prerequis: ["reference"],
  fiche: {
    essentiel: [
      T`$\pi$ radians $=180°$ : pour convertir des degrés en radians, on multiplie par $\frac{\pi}{180}$.`,
      T`Le point $M$ du cercle trigonométrique associé au réel $x$ a pour coordonnées $(\cos x\,;\sin x)$. Ainsi $\cos^2x+\sin^2x=1$.`,
      T`Valeurs remarquables : $\cos\frac{\pi}{6}=\frac{\sqrt3}{2}$, $\cos\frac{\pi}{4}=\frac{\sqrt2}{2}$, $\cos\frac{\pi}{3}=\frac12$, et l'inverse pour les sinus.`,
      T`$\cos(-x)=\cos x$, $\sin(-x)=-\sin x$, $\cos(\pi-x)=-\cos x$, $\sin(\pi-x)=\sin x$ ; $x$ et $x+2k\pi$ ont le même point.`
    ],
    methode: [
      "Place le point sur le cercle : le signe du cosinus se lit sur l'axe horizontal, celui du sinus sur l'axe vertical.",
      T`Pour la mesure principale (dans $]-\pi\,;\pi]$), enlève ou ajoute des tours complets $2\pi$.`,
      "Au clavier, √ et π sont dans l'onglet « e, √, cos »."
    ],
    piege: T`$\frac{\sqrt3}{2}\approx0{,}87$ est le plus grand des trois : c'est le cosinus du <em>petit</em> angle $\frac{\pi}{6}$.`
  },
  exemple: {
    enonce: T`Calculer $\cos\frac{2\pi}{3}$ et $\sin\frac{2\pi}{3}$.`,
    etapes: [T`$\frac{2\pi}{3}=\pi-\frac{\pi}{3}$ : le point est le symétrique de celui de $\frac{\pi}{3}$ par rapport à l'axe vertical.`, T`$\cos\frac{2\pi}{3}=-\cos\frac{\pi}{3}=-\frac12$.`, T`$\sin\frac{2\pi}{3}=\sin\frac{\pi}{3}=\frac{\sqrt3}{2}$.`]
  },
  guide(r) {
    const d = r.choix([3, 4, 6]), k = d - 1, cos = r.oui(), vRef = (cos ? Math.cos : Math.sin)(Math.PI / d), v = (cos ? Math.cos : Math.sin)(k * Math.PI / d);
    return {
      enonce: T`On cherche $${cos ? "\\cos " : "\\sin "}\left(${angT(k, d)}\right)$.`,
      etapes: [
        { consigne: T`Complète : $${angT(k, d)}=\pi-\dots$`, attendu: RE(angT(1, d), [er(angT(k, d), "On cherche ce qu'on retire à π.")]), indice: T`$\pi=\frac{${d}\pi}{${d}}$` },
        { consigne: T`Donne la valeur exacte de $${cos ? "\\cos " : "\\sin "}\left(${angT(1, d)}\right)$.`, attendu: RE(trigoT(vRef), [er(trigoT((cos ? Math.sin : Math.cos)(Math.PI / d)), cos ? "Ça, c'est le sinus." : "Ça, c'est le cosinus.")]), indice: "Valeurs remarquables : 1/2, √2/2, √3/2." },
        { consigne: T`Déduis-en $${cos ? "\\cos " : "\\sin "}\left(${angT(k, d)}\right)$.`, attendu: RE(trigoT(v), [er(trigoT(-v), cos ? T`$\cos(\pi-x)=-\cos x$ : le point est à gauche de l'axe vertical.` : T`$\sin(\pi-x)=\sin x$ : le point est au-dessus de l'axe horizontal.`)]), indice: cos ? T`$\cos(\pi-x)=-\cos x$` : T`$\sin(\pi-x)=\sin x$` }
      ]
    };
  },
  exos: [
    function radians(r) {
      const [deg, k, d] = r.choix([[30, 1, 6], [45, 1, 4], [60, 1, 3], [90, 1, 2], [120, 2, 3], [135, 3, 4], [150, 5, 6], [180, 1, 1], [270, 3, 2], [210, 7, 6], [300, 5, 3], [360, 2, 1], [15, 1, 12], [72, 2, 5]]);
      return {
        enonce: `Convertis ${deg}° en radians (valeur exacte).`,
        attendu: RE(angT(k, d), [er(T`\frac{${deg}\times180}{\pi}`, T`On multiplie par $\frac{\pi}{180}$, pas par $\frac{180}{\pi}$.`)]),
        indices: [T`$180°=\pi$ rad, donc $1°=\frac{\pi}{180}$ rad.`],
        correction: T`$${deg}\times\frac{\pi}{180}=${angT(k, d)}$`
      };
    },
    function remarquable(r) {
      const [k, d] = r.choix([[0, 1], [1, 6], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [5, 6], [1, 1], [-1, 3], [-1, 6], [-1, 4], [-2, 3], [-1, 2], [-3, 4], [-5, 6]]), cos = r.oui();
      const v = (cos ? Math.cos : Math.sin)(k * Math.PI / d), w = (cos ? Math.sin : Math.cos)(k * Math.PI / d);
      const err = [];
      if (Math.abs(Math.abs(v) - Math.abs(w)) > 1e-9) err.push(er(trigoT(w), cos ? "Ça, c'est le sinus : le cosinus se lit sur l'axe horizontal." : "Ça, c'est le cosinus : le sinus se lit sur l'axe vertical."));
      if (Math.abs(v) > 1e-9) err.push(er(trigoT(-v), "La valeur absolue est bonne, mais pas le signe : place le point sur le cercle."));
      return {
        enonce: T`Donne la valeur exacte de $${cos ? "\\cos " : "\\sin "}\left(${angT(k, d)}\right)$.`,
        attendu: RE(trigoT(v), err),
        indices: ["Place le point sur le cercle trigonométrique.", "Valeurs remarquables : 0, 1/2, √2/2, √3/2, 1."],
        correction: T`$${cos ? "\\cos " : "\\sin "}\left(${angT(k, d)}\right)=${trigoT(v)}$`
      };
    },
    function principale(r) {
      const d = r.choix([3, 4, 6, 2]), k0 = r.hors(-d + 1, d, [0]), t = r.choix([1, 2, -1, -2, 3]), k = k0 + 2 * d * t;
      return {
        enonce: T`Donne la mesure principale de $${angT(k, d)}$, c'est-à-dire la mesure qui est dans $]-\pi\,;\pi]$.`,
        attendu: RE(angT(k0, d), [er(angT(k0 + 2 * d * (t > 0 ? 1 : -1), d), "Il faut encore enlever (ou ajouter) un tour 2π."), er(angT(k - d * t, d), T`Un tour complet vaut $2\pi$, pas $\pi$.`)]),
        indices: [T`$2\pi=\frac{${2 * d}\pi}{${d}}$ : enlève ou ajoute des tours.`],
        correction: T`$${angT(k, d)}=${angT(k0, d)}${t > 0 ? "+" : "-"}${Math.abs(t) === 1 ? "" : Math.abs(t) + T`\times`}2\pi$ : la mesure principale est $${angT(k0, d)}$.`
      };
    },
    function pythagore(r) {
      const [a, b, c] = r.choix([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]]), pos = r.oui(), cDonne = r.oui();
      const zone = pos ? T`\left[0\,;\frac{\pi}{2}\right]` : (cDonne ? T`\left[-\frac{\pi}{2}\,;0\right]` : T`\left[\frac{\pi}{2}\,;\pi\right]`);
      const val = pos ? Q(b, c) : Q(-b, c);
      return {
        enonce: T`On sait que $${cDonne ? "\\cos " : "\\sin "}x=\frac{${a}}{${c}}$ et que $x\in${zone}$. Calcule $${cDonne ? "\\sin " : "\\cos "}x$.`,
        attendu: N(texQ(val), "irreductible", [er(texQ(qNeg(val)), T`Sur $${zone}$, ${cDonne ? "le sinus" : "le cosinus"} est ${pos ? "positif" : "négatif"}.`), er(texQ(Q(c - a, c)), T`On utilise $\cos^2x+\sin^2x=1$, avec des carrés.`)]),
        indices: [T`$\cos^2x+\sin^2x=1$`, T`$${cDonne ? "\\sin " : "\\cos "}^2x=1-\frac{${a * a}}{${c * c}}=\frac{${b * b}}{${c * c}}$ : choisis le bon signe.`],
        correction: T`$${cDonne ? "\\sin " : "\\cos "}^2x=1-\left(\frac{${a}}{${c}}\right)^2=\frac{${b * b}}{${c * c}}$ ; sur $${zone}$, ${cDonne ? T`$\sin x$` : T`$\cos x$`} est ${pos ? "positif" : "négatif"}, donc $${cDonne ? "\\sin " : "\\cos "}x=${texQ(val)}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
}
);
