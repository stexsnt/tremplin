"use strict";
/* Domaine « Fonctions » (seconde, programme du BO du 2 avril 2026). Même format que capacites.js.
   Les dessins (repere, courbe, marche, bosse) sont dans automatismes.js, chargé plus loin : ils ne servent
   qu'au moment de tirer un exercice. */

/* Tableau de variations dessiné (SVG) : abscisses xs, valeurs fs, sens « + » ou « - » entre deux abscisses. */
function tabVar(xs, fs, nom = "f") {
  const W = 60 + 90 * (xs.length - 1) + 30, H = 112, x0 = 70, pas = 90;
  let s = `<rect class="tv-cadre" x="1" y="1" width="${W - 2}" height="${H - 2}"/><line class="tv-cadre" x1="1" y1="30" x2="${W - 1}" y2="30"/><line class="tv-cadre" x1="52" y1="1" x2="52" y2="${H - 1}"/>`;
  s += `<text x="26" y="20" text-anchor="middle" class="tv-t">x</text><text x="26" y="74" text-anchor="middle" class="tv-t">${nom}</text>`;
  const haut = i => i > 0 && i < fs.length - 1 ? (fs[i] > fs[i - 1]) : i === 0 ? fs[0] > fs[1] : fs[i] > fs[i - 1];
  xs.forEach((x, i) => {
    const cx = x0 + i * pas, y = haut(i) ? 46 : 100;
    s += `<text x="${cx}" y="20" text-anchor="middle">${String(x).replace("-", "−")}</text><text x="${cx}" y="${y}" text-anchor="middle">${String(fs[i]).replace("-", "−")}</text>`;
    if (i + 1 < xs.length) { const y1 = haut(i) ? 50 : 88, y2 = haut(i + 1) ? 50 : 88; s += `<line class="tv-fl" x1="${cx + 14}" y1="${y1}" x2="${cx + pas - 14}" y2="${y2}" marker-end="url(#tvf)"/>`; }
  });
  return `<svg class="graphe tv" viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="Tableau de variations de ${nom}"><defs><marker id="tvf" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" class="g-fleche"/></marker></defs>${s}</svg>`;
}
const xx = n => n < 0 ? `(${n})` : String(n);              // nombre entre parenthèses s'il est négatif
const fx = (a, b, c) => texPoly({ 2: a, 1: b, 0: c });
const cadre = { xmin: -4, xmax: 5, ymin: -5, ymax: 6 };

DOMAINES.push({
  id: "fonctions", niveau: "Seconde", titre: "Fonctions",
  resume: "Images et antécédents, lectures graphiques, variations, fonctions affines, tableaux de signes et fonctions de référence.",
  capacites: ["images", "resolution-graphique", "variations", "affines", "signes", "reference"]
});

CAPACITES.push(
/* ===================================================================== 10. Images et antécédents */
{
  id: "images", num: 10, titre: "Images et antécédents", court: "Images",
  bo: "Exploiter l'équation $y=f(x)$ d'une courbe : appartenance, calcul de coordonnées ; déterminer une image, des antécédents, par le calcul ou graphiquement.",
  prerequis: [],
  fiche: {
    essentiel: [
      T`$f(a)$ est l'<strong>image</strong> de $a$. Si $f(a)=b$, on dit que $a$ est un <strong>antécédent</strong> de $b$.`,
      "Un nombre a une seule image, mais il peut avoir zéro, un ou plusieurs antécédents.",
      "Sur la courbe : l'image se lit sur l'axe des ordonnées, les antécédents sur l'axe des abscisses.",
      T`Le point $M(x\,;y)$ est sur la courbe de $f$ si et seulement si $y=f(x)$.`
    ],
    methode: [
      T`Image par le calcul : remplace $x$ par le nombre, entre parenthèses s'il est négatif.`,
      "Image sur le graphique : pars de l'abscisse sur l'axe horizontal, va jusqu'à la courbe, lis l'ordonnée.",
      T`Antécédents de $b$ sur le graphique : trace la droite horizontale $y=b$ et lis les abscisses des points d'intersection.`,
      T`Antécédent par le calcul : résous l'équation $f(x)=b$.`
    ],
    piege: T`Avec $f(x)=x^2$, $f(-3)=(-3)^2=9$, pas $-9$. Et ne confonds pas : l'image se lit en ordonnée, l'antécédent en abscisse.`
  },
  exemple: {
    enonce: T`Soit $f(x)=2x^2-3x+1$. Calculer l'image de $-2$, puis dire si le point $A(1\,;0)$ est sur la courbe de $f$.`,
    etapes: [
      T`$f(-2)=2\times(-2)^2-3\times(-2)+1$.`,
      T`$(-2)^2=4$, donc $f(-2)=8+6+1=15$.`,
      T`$f(1)=2-3+1=0$ : l'ordonnée de $A$ est bien $f(1)$, donc $A$ est sur la courbe.`
    ]
  },
  guide(r) {
    const a = r.ent(2, 3), b = r.nz(-5, 5), c = r.nz(-6, 6), k = r.ent(-4, -1);
    return {
      enonce: T`Soit $f(x)=${fx(a, b, c)}$. On veut calculer $f(${k})$.`,
      etapes: [
        { consigne: T`Calcule d'abord $(${k})^2$.`, attendu: N(String(k * k), "fini", [er(String(-k * k), T`$(${k})^2=(${k})\times(${k})$ : moins par moins donne plus.`), er(String(2 * k), "Un carré, c'est le nombre multiplié par lui-même.")]), indice: T`$(${k})\times(${k})$.` },
        { consigne: T`Calcule $${a === 1 ? "" : a + T`\times`}(${k})^2$.`, attendu: N(String(a * k * k)), indice: T`$${a}\times${k * k}$.` },
        { consigne: T`Calcule $${b}\times(${k})$.`, attendu: N(String(b * k), "fini", [er(String(-b * k), "Attention à la règle des signes.")]), indice: "Règle des signes : même signe donne +, signes contraires donnent −." },
        { consigne: T`Termine : $f(${k})=${a * k * k}${b * k < 0 ? "" : "+"}${b * k}${c < 0 ? "" : "+"}${c}$.`, attendu: N(String(a * k * k + b * k + c)), indice: "Additionne les trois nombres.", prefixe: `f(${k})=` }
      ]
    };
  },
  exos: [
    function imageCalcul(r) {
      const a = r.nz(-3, 3), b = r.ent(-6, 6), c = r.nz(-9, 9), k = r.nz(-5, 4), v = a * k * k + b * k + c;
      return {
        enonce: T`Soit $f(x)=${fx(a, b, c)}$. Calcule l'image de $${k}$ par $f$.`,
        attendu: N(String(v), "fini", [er(String(-a * k * k + b * k + c), k < 0 ? T`$(${k})^2=${k * k}$ : un carré n'est jamais négatif.` : T`Vérifie le signe du terme en $x^2$ : $${k}^2=${k * k}$, puis on multiplie par $${a}$.`), er(String(a * 2 * k + b * k + c), T`$x^2$ signifie $x\times x$, pas $2x$.`)], { prefixe: `f(${k})=` }),
        indices: [T`Remplace chaque $x$ par $${xx(k)}$.`, T`$f(${k})=${a === 1 ? "" : a === -1 ? "-" : a + T`\times`}${xx(k)}^2${b ? (b > 0 ? "+" : "") + b + T`\times` + xx(k) : ""}${c > 0 ? "+" : ""}${c}$.`, T`$${xx(k)}^2=${k * k}$.`],
        correction: T`$f(${k})=${a === 1 ? "" : a === -1 ? "-" : a + T`\times`}${k * k}${b ? (b * k < 0 ? "" : "+") + b * k : ""}${c > 0 ? "+" : ""}${c}=${v}$`
      };
    },
    function imageGraphique(r) {
      const pts = marche(r, -4, 5, -4, 5), [a, fa] = r.choix(pts.slice(1, -1));
      return {
        enonce: `On a tracé la courbe d'une fonction $f$. Lis graphiquement l'image de $${a}$.` + repere({ xmin: -4, xmax: 5, ymin: -4, ymax: 5 }, (X, Y) => courbe(pts, X, Y, "𝒞f"), "Courbe de la fonction f"),
        attendu: N(String(fa), "fini", pts.some(p => p[1] === a) && pts.find(p => p[1] === a)[0] !== fa ? [er(String(pts.find(p => p[1] === a)[0]), "Tu as cherché un antécédent. L'image de a se lit sur l'axe des ordonnées, en partant de a sur l'axe des abscisses.")] : [], { prefixe: `f(${a})=` }),
        indices: [T`Place-toi en $x=${a}$ sur l'axe horizontal.`, "Monte (ou descends) jusqu'à la courbe, puis lis la hauteur sur l'axe vertical."],
        correction: T`Le point de la courbe d'abscisse $${a}$ a pour ordonnée $${fa}$ : $f(${a})=${fa}$.`
      };
    },
    function antecedentsGraphique(r) {
      for (;;) {
        const pts = marche(r, -4, 5, -4, 5), k = r.choix(pts.slice(1, -1))[1];
        if (pts.some((p, i) => i + 1 < pts.length && (p[1] - k) * (pts[i + 1][1] - k) < 0)) continue;
        const ant = pts.filter(p => p[1] === k).map(p => p[0]);
        if (ant.length > 3) continue;
        return {
          enonce: `On a tracé la courbe d'une fonction $f$ définie sur $[-4\\,;5]$. Donne le ou les antécédents de $${k}$ par $f$.` + repere({ xmin: -4, xmax: 5, ymin: -4, ymax: 5 }, (X, Y) => courbe(pts, X, Y, "𝒞f"), "Courbe de la fonction f"),
          attendu: { type: "solutions", valeur: ant.join(";"), erreurs: [] },
          indices: [T`Trace (ou imagine) la droite horizontale d'équation $y=${k}$.`, "Repère tous les points où elle coupe la courbe, puis lis leurs abscisses."],
          correction: T`La droite $y=${k}$ coupe la courbe ${ant.length > 1 ? "aux points d'abscisses" : "au point d'abscisse"} $${ant.join(" ; ")}$.`
        };
      }
    },
    function antecedentAffine(r) {
      const a = r.nz(-5, 5), b = r.nz(-9, 9), k = r.nz(-12, 12), s = Q(k - b, a);
      if (Math.abs(a) === 1) return antecedentAffine(r);
      return {
        enonce: T`Soit $f(x)=${affine(a, b)}$. Détermine l'antécédent de $${k}$ par $f$.`,
        attendu: N(texQ(s), "fini", [er(String(a * k + b), "Ça, c'est l'image de k. On cherche x tel que f(x) = k."), er(texQ(Q(k + b, a)), "Attention au signe en isolant x.")], { prefixe: "x=" }),
        indices: [T`On résout $${affine(a, b)}=${k}$.`, T`$${a}x=${k - b}$.`],
        correction: T`$${affine(a, b)}=${k}\iff ${a}x=${k - b}\iff x=${texQ(s)}$`
      };
    },
    function appartenance(r) {
      const a = r.nz(-3, 3), c = r.nz(-6, 6), k = r.nz(-3, 3), v = a * k * k + c, oui = r.oui(), y = oui ? v : v + r.choix([-2, -1, 1, 2]);
      return {
        enonce: T`Soit $f(x)=${fx(a, 0, c)}$. Le point $A(${k}\,;${y})$ appartient-il à la courbe de $f$ ?`,
        attendu: { type: "qcm", choix: ["Oui", "Non"], valeur: oui ? 0 : 1, erreurs: [{ valeur: oui ? 1 : 0, msg: T`Calcule $f(${k})$ et compare-le à l'ordonnée de A.` }] },
        indices: [T`Calcule $f(${k})$.`],
        correction: T`$f(${k})=${a === 1 ? "" : a === -1 ? "-" : a + T`\times`}${k * k}${c > 0 ? "+" : ""}${c}=${v}$ ${oui ? `: c'est l'ordonnée de A, donc A est sur la courbe.` : `$\\neq${y}$ : A n'est pas sur la courbe.`}`
      };
    }
  ],
  flash(r) {
    const k = r.nz(-5, 5), c = r.nz(-9, 9);
    return { enonce: T`Si $f(x)=x^2${c > 0 ? "+" : ""}${c}$, que vaut $f(${k})$ ?`, attendu: N(String(k * k + c), "fini", [er(String(-k * k + c), "Un carré n'est jamais négatif.")]), correction: T`$f(${k})=${k * k}${c > 0 ? "+" : ""}${c}=${k * k + c}$` };
  }
},
/* ===================================================================== 11. Résolution graphique */
{
  id: "resolution-graphique", num: 11, titre: "Résoudre graphiquement une équation ou une inéquation", court: "Résolution graphique",
  bo: T`Résoudre une équation ou une inéquation du type $f(x)=k$, $f(x)<k$ en choisissant une méthode adaptée, notamment graphique.`,
  prerequis: ["images"],
  fiche: {
    essentiel: [
      T`Les solutions de $f(x)=k$ sont les <strong>abscisses</strong> des points de la courbe situés sur la droite d'équation $y=k$.`,
      T`Les solutions de $f(x)>k$ sont les abscisses des points de la courbe situés <strong>strictement au-dessus</strong> de cette droite.`,
      T`Les solutions de $f(x)<k$ : les abscisses des points situés au-dessous.`,
      T`Inégalité large ($\leqslant$, $\geqslant$) : les points d'intersection sont solutions, crochets fermés. Inégalité stricte : crochets ouverts.`
    ],
    methode: [
      T`Trace la droite horizontale d'équation $y=k$.`,
      "Repère les points d'intersection avec la courbe et lis leurs abscisses.",
      "Pour une inéquation, colorie la partie de la courbe qui convient (au-dessus ou au-dessous).",
      "Écris l'ensemble des solutions avec des intervalles, en soignant les crochets."
    ],
    piege: T`On répond avec des valeurs de $x$ (abscisses), pas avec des valeurs de $y$. Et pour $f(x)>k$, les points où $f(x)=k$ ne sont pas solutions.`
  },
  exemple: {
    enonce: T`Une fonction $f$ est croissante de $-4$ à $1$ (où elle vaut 4), puis décroissante jusqu'à $5$. Sa courbe coupe la droite $y=2$ en $x=-1$ et $x=3$. Résoudre $f(x)\geqslant2$.`,
    etapes: [
      T`On cherche les points de la courbe situés sur ou au-dessus de la droite $y=2$.`,
      T`Ce sont ceux dont l'abscisse est entre $-1$ et $3$.`,
      T`L'inégalité est large : $-1$ et $3$ sont solutions. $S=[-1\,;3]$.`
    ]
  },
  guide(r) {
    const { pts, sommet } = bosse(r, -4, 5, false);
    const ys = pts.find(p => p[0] === sommet)[1];
    const k = r.choix([...new Set(pts.filter(p => p[0] < sommet).map(p => p[1]))].filter(v => v < ys && pts.some(p => p[0] > sommet && p[1] === v)));
    if (k === undefined) return this.guide(r);
    const x1 = pts.find(p => p[0] < sommet && p[1] === k)[0], x2 = pts.find(p => p[0] > sommet && p[1] === k)[0];
    return {
      enonce: T`On veut résoudre graphiquement $f(x)>${k}$ pour la fonction $f$ ci-dessous.` + repere(cadre, (X, Y) => courbe(pts, X, Y, "𝒞f") + `<line class="g-aide" x1="${X(-4)}" y1="${Y(k)}" x2="${X(5)}" y2="${Y(k)}"/>`, "Courbe de f et droite horizontale"),
      etapes: [
        { consigne: T`La droite $y=${k}$ coupe la courbe en deux points. Donne leurs abscisses.`, attendu: { type: "solutions", valeur: `${x1};${x2}` }, indice: "Lis les abscisses des deux points d'intersection." },
        { consigne: "Entre ces deux abscisses, la courbe est-elle au-dessus ou au-dessous de la droite ?", attendu: { type: "qcm", choix: ["Au-dessus", "Au-dessous"], valeur: 0, erreurs: [{ valeur: 1, msg: "Regarde le sommet de la courbe : il est au-dessus de la droite." }] }, indice: "Regarde où se trouve le sommet." },
        { consigne: T`Écris l'ensemble des solutions de $f(x)>${k}$.`, attendu: { type: "intervalle", valeur: { a: Q(x1), b: Q(x2), ao: true, bo: true }, erreurs: [] }, indice: "Inégalité stricte : crochets ouverts." }
      ]
    };
  },
  exos: [
    function equation(r) { return capParId("images").exos.find(g => g.name === "antecedentsGraphique")(r); },
    function audessus(r) {
      const { pts, sommet } = bosse(r, -4, 5, false), ys = pts.find(p => p[0] === sommet)[1];
      const k = r.choix([...new Set(pts.filter(p => p[0] < sommet).map(p => p[1]))].filter(v => v < ys && pts.some(p => p[0] > sommet && p[1] === v)));
      if (k === undefined) return audessus(r);
      const x1 = pts.find(p => p[0] < sommet && p[1] === k)[0], x2 = pts.find(p => p[0] > sommet && p[1] === k)[0], strict = r.oui(), I = { a: Q(x1), b: Q(x2), ao: strict, bo: strict };
      return {
        enonce: T`Résous graphiquement $f(x)${strict ? ">" : T`\geqslant`}${k}$.` + repere(cadre, (X, Y) => courbe(pts, X, Y, "𝒞f"), "Courbe de la fonction f"),
        attendu: { type: "intervalle", valeur: I, erreurs: [{ valeur: { ...I, ao: !strict, bo: !strict }, msg: strict ? "Inégalité stricte : les points où f(x) = k ne sont pas solutions, crochets ouverts." : "Avec ⩾, les points où f(x) = k sont solutions : crochets fermés." }] },
        indices: [T`Trace la droite $y=${k}$.`, "Repère la partie de la courbe au-dessus de cette droite.", "Lis les abscisses de ses extrémités."],
        correction: T`La courbe est au-dessus de la droite $y=${k}$ entre les abscisses $${x1}$ et $${x2}$ : $S=${texIntervalle(I)}$.`
      };
    },
    function audessous(r) {
      const { pts, sommet } = bosse(r, -4, 5, true), ys = pts.find(p => p[0] === sommet)[1];
      const k = r.choix([...new Set(pts.filter(p => p[0] < sommet).map(p => p[1]))].filter(v => v > ys && pts.some(p => p[0] > sommet && p[1] === v)));
      if (k === undefined) return audessous(r);
      const x1 = pts.find(p => p[0] < sommet && p[1] === k)[0], x2 = pts.find(p => p[0] > sommet && p[1] === k)[0], strict = r.oui(), I = { a: Q(x1), b: Q(x2), ao: strict, bo: strict };
      return {
        enonce: T`Résous graphiquement $f(x)${strict ? "<" : T`\leqslant`}${k}$.` + repere(cadre, (X, Y) => courbe(pts, X, Y, "𝒞f"), "Courbe de la fonction f"),
        attendu: { type: "intervalle", valeur: I, erreurs: [{ valeur: { ...I, ao: !strict, bo: !strict }, msg: strict ? "Inégalité stricte : crochets ouverts." : "Avec ⩽, les points d'intersection sont solutions : crochets fermés." }] },
        indices: [T`Trace la droite $y=${k}$.`, "Repère la partie de la courbe au-dessous de cette droite."],
        correction: T`La courbe est au-dessous de la droite $y=${k}$ entre les abscisses $${x1}$ et $${x2}$ : $S=${texIntervalle(I)}$.`
      };
    },
    function signe(r) {
      const { pts, sommet } = bosse(r, -4, 5, false), g = pts.filter(p => p[0] < sommet && p[1] === 0), d = pts.filter(p => p[0] > sommet && p[1] === 0);
      if (g.length !== 1 || d.length !== 1) return signe(r);
      const I = { a: Q(g[0][0]), b: Q(d[0][0]), ao: true, bo: true };
      return {
        enonce: `Sur quel intervalle la fonction $f$ est-elle strictement positive ?` + repere(cadre, (X, Y) => courbe(pts, X, Y, "𝒞f"), "Courbe de la fonction f"),
        attendu: { type: "intervalle", valeur: I, erreurs: [{ valeur: { ...I, ao: false, bo: false }, msg: "« Strictement positive » : là où f s'annule, elle n'est pas strictement positive, crochets ouverts." }] },
        indices: ["f(x) > 0 : la courbe est au-dessus de l'axe des abscisses.", "Lis où la courbe coupe l'axe des abscisses."],
        correction: T`La courbe est strictement au-dessus de l'axe des abscisses entre $${g[0][0]}$ et $${d[0][0]}$ : $S=${texIntervalle(I)}$.`
      };
    }
  ],
  flash(r) { return this.exos[1](r); }
},
/* ===================================================================== 12. Variations et extrémums */
{
  id: "variations", num: 12, titre: "Variations et extrémums", court: "Variations",
  bo: "Relier représentation graphique et tableau de variations ; déterminer graphiquement les extrémums d'une fonction sur un intervalle.",
  prerequis: ["images"],
  fiche: {
    essentiel: [
      T`$f$ est <strong>croissante</strong> sur un intervalle si, quand $x$ augmente, $f(x)$ augmente : la courbe monte. <strong>Décroissante</strong> : elle descend.`,
      "Le tableau de variations résume les intervalles où la fonction monte (flèche vers le haut) ou descend.",
      T`Le <strong>maximum</strong> est la plus grande valeur de $f(x)$, le <strong>minimum</strong> la plus petite. On précise pour quelle valeur de $x$ il est atteint.`,
      T`Si $f$ est croissante sur $[a\,;b]$ et $a\leqslant u<v\leqslant b$, alors $f(u)\leqslant f(v)$ : l'ordre est conservé.`
    ],
    methode: [
      "Lis la courbe de gauche à droite et repère où elle change de sens.",
      "Écris les intervalles de croissance et de décroissance avec les abscisses de ces changements.",
      "Le maximum est l'ordonnée du point le plus haut ; le minimum, celle du point le plus bas (attention aux extrémités).",
      "Pour comparer deux images sans les calculer, utilise le sens de variation sur un intervalle qui contient les deux nombres."
    ],
    piege: T`Les variations s'écrivent avec des intervalles de $x$ : « $f$ est croissante sur $[-4\,;1]$ », pas « de $-2$ à $3$ » (ce sont des valeurs de $f(x)$). Et le minimum peut être atteint à une extrémité.`
  },
  exemple: {
    enonce: "Une fonction f définie sur [−3 ; 4] a pour tableau de variations : f(−3) = 1, croissante jusqu'à f(0) = 5, puis décroissante jusqu'à f(4) = −2. Donner son maximum, son minimum, et comparer f(1) et f(3).",
    etapes: [
      T`Le maximum est $5$, atteint en $x=0$.`,
      T`Le minimum est le plus petit de $f(-3)=1$ et $f(4)=-2$ : c'est $-2$, atteint en $x=4$.`,
      T`Sur $[0\,;4]$, $f$ est décroissante et $1<3$, donc $f(1)>f(3)$ : l'ordre est inversé.`
    ]
  },
  guide(r) {
    const { pts, sommet } = bosse(r, -4, 5, false);
    if (sommet <= -3 || sommet >= 4) return this.guide(r);
    const ys = pts.find(p => p[0] === sommet)[1];
    return {
      enonce: "On étudie les variations de la fonction f dont voici la courbe." + repere(cadre, (X, Y) => courbe(pts, X, Y, "𝒞f"), "Courbe de la fonction f"),
      etapes: [
        { consigne: "Quelle est l'abscisse du point le plus haut de la courbe ?", attendu: N(String(sommet), "fini", [er(String(ys), "Ça, c'est son ordonnée. L'abscisse se lit sur l'axe horizontal.")]), prefixe: "x=" , indice: "Repère le sommet, puis descends sur l'axe des abscisses." },
        { consigne: "Sur quel intervalle f est-elle croissante ?", attendu: { type: "intervalle", valeur: { a: Q(-4), b: Q(sommet), ao: false, bo: false }, erreurs: [{ valeur: { a: Q(-4), b: Q(sommet), ao: true, bo: true }, etat: "juste", msg: "" }] }, indice: "La courbe monte depuis l'extrémité gauche jusqu'au sommet." },
        { consigne: "Quel est le maximum de f ?", attendu: N(String(ys), "fini", [er(String(sommet), "Le maximum est une valeur de f(x) : il se lit sur l'axe des ordonnées.")]), indice: "C'est l'ordonnée du sommet." }
      ]
    };
  },
  exos: [
    function croissante(r) {
      const { pts, sommet } = bosse(r, -4, 5, r.oui());
      if (sommet <= -3 || sommet >= 4) return croissante(r);
      const creux = pts[1][1] < pts[0][1], I = creux ? { a: Q(sommet), b: Q(5), ao: false, bo: false } : { a: Q(-4), b: Q(sommet), ao: false, bo: false };
      const ouverts = [{ ...I, ao: true, bo: true }, { ...I, ao: true }, { ...I, bo: true }].map(v => ({ valeur: v, etat: "juste", msg: "" }));
      return {
        enonce: "Sur quel intervalle la fonction f est-elle croissante ?" + repere(cadre, (X, Y) => courbe(pts, X, Y, "𝒞f"), "Courbe de la fonction f"),
        attendu: { type: "intervalle", valeur: I, erreurs: [...ouverts, { valeur: creux ? { a: Q(-4), b: Q(sommet), ao: false, bo: false } : { a: Q(sommet), b: Q(5), ao: false, bo: false }, msg: "Sur cet intervalle, la courbe descend : f y est décroissante." }] },
        indices: ["Croissante : la courbe monte quand on la parcourt de gauche à droite.", "Repère l'abscisse où la courbe change de sens."],
        correction: T`La courbe monte entre les abscisses $${texQ(I.a)}$ et $${texQ(I.b)}$ : $f$ est croissante sur $${texIntervalle(I)}$.`
      };
    },
    function extremum(r) {
      const { pts, sommet } = bosse(r, -4, 5, false), ys = pts.find(p => p[0] === sommet)[1], max = r.oui();
      const minP = pts.reduce((a, p) => p[1] < a[1] ? p : a);
      if (pts.filter(p => p[1] === minP[1]).length > 1) return extremum(r);
      return {
        enonce: `Quel est le ${max ? "maximum" : "minimum"} de la fonction f sur $[-4\\,;5]$ ?` + repere(cadre, (X, Y) => courbe(pts, X, Y, "𝒞f"), "Courbe de la fonction f"),
        attendu: N(String(max ? ys : minP[1]), "fini", [er(String(max ? sommet : minP[0]), `Le ${max ? "maximum" : "minimum"} est une valeur de f(x) : il se lit sur l'axe des ordonnées.`)]),
        indices: [max ? "Cherche le point le plus haut de la courbe." : "Cherche le point le plus bas de la courbe, extrémités comprises.", "Lis son ordonnée."],
        correction: max ? T`Le point le plus haut est $(${sommet}\,;${ys})$ : le maximum est $${ys}$, atteint en $x=${sommet}$.` : T`Le point le plus bas est $(${minP[0]}\,;${minP[1]})$ : le minimum est $${minP[1]}$, atteint en $x=${minP[0]}$.`
      };
    },
    function tableau(r) {
      const x = [r.ent(-6, -3), r.ent(-1, 2), r.ent(4, 8)], monte = r.oui(), f = monte ? [r.ent(-4, 0), r.ent(4, 9), r.ent(-6, 2)] : [r.ent(2, 7), r.ent(-6, -2), r.ent(-1, 5)];
      if (f[0] === f[2]) return tableau(r);
      const k = r.ent(0, 1), ext = monte ? (k ? Math.max(...f) : Math.min(f[0], f[2])) : (k ? Math.max(f[0], f[2]) : Math.min(...f));
      return {
        enonce: T`Voici le tableau de variations d'une fonction $f$ définie sur $[${x[0]}\,;${x[2]}]$. Quel est son ${k ? "maximum" : "minimum"} ?` + tabVar(x, f),
        attendu: N(String(ext), "fini", [er(String(x[f.indexOf(ext)]), "On demande une valeur de f(x), pas la valeur de x où elle est atteinte.")]),
        indices: [k ? "Le maximum est la plus grande des valeurs de la ligne de f." : "Le minimum est la plus petite des valeurs de la ligne de f.", "Regarde aussi les extrémités."],
        correction: T`Les valeurs de $f$ sont $${f.join(" ; ")}$ : le ${k ? "maximum" : "minimum"} est $${ext}$, atteint en $x=${x[f.indexOf(ext)]}$.`
      };
    },
    function comparer(r) {
      const x = [r.ent(-6, -4), r.ent(0, 2), r.ent(5, 8)], f = [r.ent(-3, 0), r.ent(4, 8), r.ent(-5, 1)];
      const sur1 = r.oui(), [u, v] = sur1 ? [x[0] + 1, x[1] - 1] : [x[1] + 1, x[2] - 1];
      if (u >= v) return comparer(r);
      const rep = sur1 ? 0 : 1;   // sur1 : croissante, f(u) < f(v)
      return {
        enonce: T`Voici le tableau de variations de $f$. Compare $f(${u})$ et $f(${v})$.` + tabVar(x, f),
        attendu: { type: "qcm", choix: [T`$f(${u})<f(${v})$`, T`$f(${u})>f(${v})$`, "On ne peut pas savoir"], valeur: rep, erreurs: [{ valeur: 1 - rep, msg: sur1 ? T`Sur $[${x[0]}\,;${x[1]}]$, $f$ est croissante : elle conserve l'ordre.` : T`Sur $[${x[1]}\,;${x[2]}]$, $f$ est décroissante : elle inverse l'ordre.` }, { valeur: 2, msg: "Les deux nombres sont dans un même intervalle où f est monotone : on peut conclure." }] },
        indices: [T`Dans quel intervalle se trouvent $${u}$ et $${v}$ ?`, "Croissante : l'ordre est conservé. Décroissante : il est inversé."],
        correction: sur1 ? T`$${u}<${v}$ sont dans $[${x[0]}\,;${x[1]}]$ où $f$ est croissante : $f(${u})<f(${v})$.` : T`$${u}<${v}$ sont dans $[${x[1]}\,;${x[2]}]$ où $f$ est décroissante : $f(${u})>f(${v})$.`
      };
    }
  ],
  flash(r) { return this.exos[2](r); }
},
/* ===================================================================== 13. Fonctions affines */
{
  id: "affines", num: 13, titre: "Fonctions affines", court: "Affines",
  bo: T`Pour une fonction affine $f(x)=mx+p$ : interpréter $m$ (coefficient directeur) et $p$ (ordonnée à l'origine) ; relier sens de variation, signe et droite représentative.`,
  prerequis: ["images"],
  fiche: {
    essentiel: [
      T`Une fonction affine s'écrit $f(x)=mx+p$ ; sa courbe est une <strong>droite</strong>.`,
      T`$p$ est l'<strong>ordonnée à l'origine</strong> : la droite coupe l'axe des ordonnées en $(0\,;p)$.`,
      T`$m$ est le <strong>coefficient directeur</strong> : quand $x$ augmente de 1, $y$ augmente de $m$. Avec deux points, $m=\frac{y_B-y_A}{x_B-x_A}$.`,
      T`Si $m>0$, $f$ est croissante ; si $m<0$, décroissante. $f$ s'annule en $x=-\frac{p}{m}$ et change de signe à cet endroit.`
    ],
    methode: [
      "Lire p : là où la droite coupe l'axe vertical.",
      "Lire m : pars d'un point de la droite, avance de 1 vers la droite, compte de combien il faut monter (ou descendre).",
      T`Avec deux points : calcule $m$, puis $p=y_A-m\,x_A$.`,
      T`Signe : résous $mx+p>0$, en changeant le sens si tu divises par $m<0$.`
    ],
    piege: T`$m=\frac{y_B-y_A}{x_B-x_A}$ : les ordonnées en haut, les abscisses en bas, et dans le même ordre.`
  },
  exemple: {
    enonce: T`Déterminer l'équation réduite de la droite passant par $A(1\,;3)$ et $B(4\,;9)$.`,
    etapes: [
      T`$m=\frac{9-3}{4-1}=\frac{6}{3}=2$.`,
      T`$p=y_A-m\,x_A=3-2\times1=1$.`,
      T`La droite a pour équation $y=2x+1$. Vérification avec B : $2\times4+1=9$.`
    ]
  },
  guide(r) {
    const m = r.nz(-3, 3), p = r.ent(-5, 5), xa = r.ent(-3, 1), xb = xa + r.ent(1, 3), ya = m * xa + p, yb = m * xb + p;
    return {
      enonce: T`On cherche l'équation réduite de la droite passant par $A(${xa}\,;${ya})$ et $B(${xb}\,;${yb})$.`,
      etapes: [
        { consigne: T`Calcule le coefficient directeur $m=\frac{y_B-y_A}{x_B-x_A}$.`, attendu: N(String(m), "fini", [er(texQ(Q(xb - xa, yb - ya || 1)), "C'est l'inverse : les ordonnées en haut.")]), indice: T`$\frac{${yb}-${xx(ya)}}{${xb}-${xx(xa)}}$.`, prefixe: "m=" },
        { consigne: T`Calcule $p=y_A-m\,x_A$.`, attendu: N(String(p), "fini", [er(String(ya + m * xa), "C'est y_A − m × x_A : attention au signe.")]), indice: T`$${ya}-${xx(m)}\times${xx(xa)}$.`, prefixe: "p=" },
        { consigne: "Écris l'équation réduite.", attendu: E(affine(m, p), "", []), indice: "y = mx + p.", prefixe: "y=" }
      ]
    };
  },
  exos: [
    function coefficient(r) {
      const x1 = r.ent(-5, 3), x2 = x1 + r.ent(1, 4), y1 = r.ent(-5, 5), y2 = r.hors(-6, 6, [y1]), m = Q(y2 - y1, x2 - x1);
      return {
        enonce: T`Quel est le coefficient directeur de la droite passant par $A(${x1}\,;${y1})$ et $B(${x2}\,;${y2})$ ?`,
        attendu: N(texQ(m), "fini", [er(texQ(Q(x2 - x1, y2 - y1)), T`C'est $\frac{y_B-y_A}{x_B-x_A}$ : les ordonnées en haut.`)], { prefixe: "m=" }),
        indices: [T`$m=\frac{y_B-y_A}{x_B-x_A}$.`, T`$y_B-y_A=${y2 - y1}$ et $x_B-x_A=${x2 - x1}$.`],
        correction: T`$m=\frac{${y2}-${xx(y1)}}{${x2}-${xx(x1)}}=${x2 - x1 === 1 ? y2 - y1 : brut(y2 - y1, x2 - x1) + suite(y2 - y1, x2 - x1)}$`
      };
    },
    function equationGraphique(r) {
      const m = r.choix([Q(2), Q(-1), Q(3), Q(-2), Q(1, 2), Q(-1, 2), Q(1), Q(1, 3)]), p = r.ent(-3, 3), att = texPoly({ 1: m, 0: p });
      return {
        enonce: T`Donne l'équation réduite de la droite $d$ tracée ci-dessous.` + droiteSVG(m, p),
        attendu: E(att, "", [er(texPoly({ 1: Q(m.d, m.n), 0: p }), "Le coefficient directeur est le déplacement vertical pour une avancée de 1 vers la droite, pas l'inverse."), er(texPoly({ 1: m, 0: -p }), "L'ordonnée à l'origine se lit là où la droite coupe l'axe des ordonnées."), er(texPoly({ 1: qNeg(m), 0: p }), "Si la droite descend, le coefficient directeur est négatif.")], { prefixe: "y=" }),
        indices: ["p : l'ordonnée du point où la droite coupe l'axe vertical.", "m : de combien la droite monte (ou descend) quand on avance de 1 vers la droite."],
        correction: T`La droite coupe l'axe des ordonnées en $${p}$ et ${qVal(m) > 0 ? "monte" : "descend"} de $${texQ(Q(Math.abs(m.n), m.d))}$ quand $x$ augmente de 1 : $y=${att}$.`
      };
    },
    function sens(r) {
      const m = r.nz(-6, 6), p = r.ent(-9, 9);
      return {
        enonce: T`La fonction $f(x)=${affine(m, p)}$ est-elle croissante ou décroissante sur $\mathbb{R}$ ?`,
        attendu: { type: "qcm", choix: ["Croissante", "Décroissante"], valeur: m > 0 ? 0 : 1, erreurs: [{ valeur: m > 0 ? 1 : 0, msg: "C'est le signe du coefficient directeur m (devant x) qui compte, pas celui de p." }] },
        indices: ["Repère le coefficient de x."],
        correction: T`Le coefficient directeur est $${m}$, ${m > 0 ? "positif : f est croissante" : "négatif : f est décroissante"}.`
      };
    },
    function signeAffine(r) {
      const a = r.nz(-5, 5), s = r.nz(-6, 6), b = -a * s;
      const I = intervalleDe(a > 0 ? ">" : "<", Q(s));
      return {
        enonce: T`Sur quel intervalle la fonction $f(x)=${affine(a, b)}$ est-elle strictement positive ?`,
        attendu: { type: "intervalle", valeur: I, erreurs: [{ valeur: intervalleDe(a > 0 ? "<" : ">", Q(s)), msg: a > 0 ? "Le coefficient directeur est positif : f est croissante, donc positive à droite de sa racine." : "Le coefficient directeur est négatif : f est décroissante, donc positive à gauche de sa racine." }] },
        indices: [T`Résous $${affine(a, b)}>0$.`, a < 0 ? "Tu divises par un nombre négatif : le sens change." : "Tu divises par un nombre positif : le sens ne change pas."],
        correction: T`$${affine(a, b)}>0\iff x${a > 0 ? ">" : "<"}${s}$ : $S=${texIntervalle(I)}$.`
      };
    }
  ],
  flash(r) { return r.oui() ? this.exos[2](r) : this.exos[0](r); }
},
/* ===================================================================== 14. Tableaux de signes */
{
  id: "signes", num: 14, titre: "Tableau de signes d'un produit ou d'un quotient", court: "Tableaux de signes",
  bo: T`Résoudre une équation ou une inéquation de la forme $f(x)=0$, $f(x)>0$ à l'aide d'un tableau de signes, lorsque $f$ est un produit ou un quotient.`,
  prerequis: ["affines", "produit-nul"],
  fiche: {
    essentiel: [
      T`$ax+b$ s'annule en $x=-\frac{b}{a}$ ; il est du signe de $a$ à droite de cette valeur, du signe contraire à gauche.`,
      "Un produit (ou un quotient) est positif si ses deux facteurs ont le même signe, négatif sinon (règle des signes).",
      T`Un quotient n'existe pas quand son dénominateur est nul : c'est une <strong>valeur interdite</strong> (double barre dans le tableau, crochet toujours ouvert).`
    ],
    methode: [
      "Cherche la valeur qui annule chaque facteur.",
      "Range ces valeurs dans l'ordre sur la première ligne du tableau.",
      "Une ligne par facteur : signe de a à droite de la racine, contraire à gauche.",
      "Dernière ligne : règle des signes, puis lis l'ensemble des solutions."
    ],
    piege: T`Pour un quotient, la valeur qui annule le dénominateur n'est jamais solution, même avec $\leqslant$ ou $\geqslant$.`
  },
  exemple: {
    enonce: T`Résoudre $(x-2)(x+3)\leqslant0$.`,
    etapes: [
      T`$x-2=0$ pour $x=2$ ; $x+3=0$ pour $x=-3$.`,
      T`Pour $x<-3$ : les deux facteurs sont négatifs, le produit est positif. Entre $-3$ et $2$ : signes contraires, produit négatif. Pour $x>2$ : produit positif.`,
      T`Le produit est négatif ou nul entre les racines, racines comprises : $S=[-3\,;2]$.`
    ]
  },
  guide(r) {
    const p = r.nz(-6, 6), q = r.hors(-6, 6, [0, p]), a = Math.min(p, q), b = Math.max(p, q);
    return {
      enonce: T`On veut résoudre $${facteurTex(1, -p)}${facteurTex(1, -q)}<0$.`,
      etapes: [
        { consigne: "Pour quelles valeurs de x chaque facteur s'annule-t-il ?", attendu: { type: "solutions", valeur: `${p};${q}`, erreurs: [er(`${-p};${-q}`, "x − a = 0 donne x = a : attention au signe.")] }, indice: "Résous chaque facteur = 0." },
        { consigne: T`Entre $${a}$ et $${b}$, quel est le signe du produit ?`, attendu: { type: "qcm", choix: ["Positif", "Négatif"], valeur: 1, erreurs: [{ valeur: 0, msg: T`Prends $x$ entre les deux : un facteur est positif, l'autre négatif.` }] }, indice: T`Essaie une valeur, par exemple $x=${Math.round((a + b) / 2)}$.` },
        { consigne: "Écris l'ensemble des solutions.", attendu: { type: "intervalle", valeur: { a: Q(a), b: Q(b), ao: true, bo: true } }, indice: "Inégalité stricte : crochets ouverts." }
      ]
    };
  },
  exos: [
    function produit(r) {
      const p = r.nz(-6, 6), q = r.hors(-6, 6, [0, p]), a = Math.min(p, q), b = Math.max(p, q), large = r.oui();
      const I = { a: Q(a), b: Q(b), ao: !large, bo: !large };
      return {
        enonce: T`Résous l'inéquation $${facteurTex(1, -p)}${facteurTex(1, -q)}${large ? T`\leqslant` : "<"}0$.`,
        attendu: { type: "intervalle", valeur: I, erreurs: [{ valeur: { ...I, ao: large, bo: large }, msg: large ? "Avec ⩽, les valeurs qui annulent le produit sont solutions : crochets fermés." : "Inégalité stricte : crochets ouverts." }, { valeur: { a: Q(-b), b: Q(-a), ao: !large, bo: !large }, msg: "x − a s'annule en x = a, pas en −a." }] },
        indices: [T`Les facteurs s'annulent en $${p}$ et $${q}$.`, "Fais un tableau de signes, ou teste une valeur entre les deux racines.", "Le produit est négatif entre les racines."],
        correction: T`Les racines sont $${a}$ et $${b}$ ; le produit est négatif entre elles : $S=${texIntervalle(I)}$.`
      };
    },
    function produitCoef(r) {
      const a = r.ent(2, 4), s1 = Q(r.nz(-5, 5), a), q = r.nz(-5, 5), b = -s1.n * (a / s1.d);
      if (!Number.isInteger(b) || qEq(s1, Q(q))) return produitCoef(r);
      const lo = qVal(s1) < q ? s1 : Q(q), hi = qVal(s1) < q ? Q(q) : s1, I = { a: lo, b: hi, ao: false, bo: false };
      return {
        enonce: T`Résous l'inéquation $${facteurTex(a, b)}${facteurTex(1, -q)}\leqslant0$.`,
        attendu: { type: "intervalle", valeur: I, erreurs: [{ valeur: { ...I, ao: true, bo: true }, msg: "Avec ⩽, les racines sont solutions : crochets fermés." }] },
        indices: [T`$${affine(a, b)}=0$ pour $x=${texQ(s1)}$.`, T`$${affine(1, -q)}=0$ pour $x=${q}$.`, "Les deux coefficients de x sont positifs : le produit est négatif entre les racines."],
        correction: T`Racines $${texQ(s1)}$ et $${q}$ ; le produit est négatif ou nul entre elles : $S=${texIntervalle(I)}$.`
      };
    },
    function quotient(r) {
      const p = r.nz(-6, 6), q = r.hors(-6, 6, [0, p]), large = r.oui();
      const lo = Math.min(p, q), hi = Math.max(p, q), I = { a: Q(lo), b: Q(hi), ao: lo === q || !large, bo: hi === q || !large };
      return {
        enonce: T`Résous l'inéquation $\frac{${affine(1, -p)}}{${affine(1, -q)}}${large ? T`\leqslant` : "<"}0$.`,
        attendu: { type: "intervalle", valeur: I, erreurs: [{ valeur: { ...I, ao: lo === q ? false : I.ao, bo: hi === q ? false : I.bo }, msg: T`$${q}$ annule le dénominateur : c'est une valeur interdite, le crochet y est toujours ouvert.` }] },
        indices: [T`Le numérateur s'annule en $${p}$, le dénominateur en $${q}$ (valeur interdite).`, "Le quotient est négatif entre ces deux valeurs.", T`Crochet toujours ouvert en $${q}$.`],
        correction: T`Le quotient est négatif entre $${lo}$ et $${hi}$ ; $${q}$ est interdite${large ? T`, $${p}$ est solution` : ""} : $S=${texIntervalle(I)}$.`
      };
    },
    function interdite(r) {
      const a = r.nz(-4, 4), b = r.nz(-9, 9), c = r.ent(1, 4), d = r.nz(-8, 8), v = Q(-d, c);
      if (a * d === b * c) return interdite(r);              // quotient simplifiable : même racine en haut et en bas
      return {
        enonce: T`Quelle est la valeur interdite du quotient $\frac{${affine(a, b)}}{${affine(c, d)}}$ ?`,
        attendu: N(texQ(v), "fini", [er(texQ(Q(-b, a)), "C'est la valeur qui annule le numérateur. La valeur interdite annule le dénominateur."), er(texQ(Q(d, c)), "Attention au signe.")], { prefixe: "x=" }),
        indices: ["On ne peut pas diviser par 0.", T`Résous $${affine(c, d)}=0$.`],
        correction: T`$${affine(c, d)}=0\iff x=${texQ(v)}$ : c'est la valeur interdite.`
      };
    }
  ],
  flash(r) { return this.exos[0](r); }
},
/* ===================================================================== 15. Fonctions de référence */
{
  id: "reference", num: 15, titre: "Fonctions de référence", court: "Fonctions de référence",
  bo: T`Fonctions carré, inverse, racine carrée, cube, valeur absolue : résoudre graphiquement ou algébriquement $f(x)=k$, $f(x)<k$ ; comparer $f(a)$ et $f(b)$.`,
  prerequis: ["images"],
  fiche: {
    essentiel: [
      T`Carré : $x^2\geqslant0$ ; décroissante sur $]-\infty\,;0]$, croissante sur $[0\,;+\infty[$. $x^2=k$ a deux solutions $-\sqrt{k}$ et $\sqrt{k}$ si $k>0$.`,
      T`Inverse : $\frac{1}{x}$ n'existe pas en 0 ; décroissante sur $]-\infty\,;0[$ et sur $]0\,;+\infty[$.`,
      T`Racine carrée : définie pour $x\geqslant0$, croissante. $\sqrt{x}=k$ (avec $k\geqslant0$) équivaut à $x=k^2$.`,
      T`Cube : croissante sur $\mathbb{R}$. Valeur absolue : $|x|$ est la distance de $x$ à 0, $|x|=k$ donne $x=-k$ ou $x=k$.`
    ],
    methode: [
      "Repère la fonction de référence et visualise sa courbe.",
      T`Pour $x^2<k$ (avec $k>0$) : les solutions sont entre $-\sqrt{k}$ et $\sqrt{k}$.`,
      "Pour comparer deux images, utilise le sens de variation sur un intervalle où se trouvent les deux nombres.",
      "Vérifie toujours en remplaçant x par ta solution."
    ],
    piege: T`$x^2=9$ a <strong>deux</strong> solutions, $3$ et $-3$. Et $-3<-2$ mais $(-3)^2>(-2)^2$ : la fonction carré inverse l'ordre sur les négatifs.`
  },
  exemple: {
    enonce: T`Résoudre $x^2\leqslant16$.`,
    etapes: [
      T`$16=4^2$ : la courbe de la fonction carré est sous la droite $y=16$ entre $x=-4$ et $x=4$.`,
      T`Les bornes sont solutions (inégalité large).`,
      T`$S=[-4\,;4]$.`
    ]
  },
  guide(r) {
    const c = r.ent(2, 9);
    return {
      enonce: T`On veut résoudre $x^2<${c * c}$.`,
      etapes: [
        { consigne: T`$${c * c}$ est le carré de quel nombre positif ?`, attendu: N(String(c), "fini", [er(String(c * c / 2), T`On cherche $c$ tel que $c\times c=${c * c}$.`)]), indice: "Pense à la table des carrés." },
        { consigne: T`Quelles sont les solutions de $x^2=${c * c}$ ?`, attendu: { type: "solutions", valeur: `${c};${-c}`, erreurs: [er(String(c), "Il y a deux nombres dont le carré vaut " + c * c + ".")] }, indice: "N'oublie pas le nombre négatif." },
        { consigne: T`Écris l'ensemble des solutions de $x^2<${c * c}$.`, attendu: { type: "intervalle", valeur: { a: Q(-c), b: Q(c), ao: true, bo: true }, erreurs: [{ valeur: { a: Q(-c), b: Q(c), ao: false, bo: false }, msg: "Inégalité stricte : crochets ouverts." }] }, indice: "La courbe de x² est sous la droite entre les deux solutions." }
      ]
    };
  },
  exos: [
    function carreEgal(r) {
      const c = r.ent(1, 12), neg = r.oui(.2);
      if (neg) return { enonce: T`Résous l'équation $x^2=-${c * c}$.`, attendu: { type: "solutions", valeur: "∅", erreurs: [er(`${c};${-c}`, "Un carré n'est jamais négatif : il n'y a pas de solution.")] }, indices: ["Un carré peut-il être négatif ?"], correction: T`Un carré est toujours positif ou nul : $S=\varnothing$.` };
      return { enonce: T`Résous l'équation $x^2=${c * c}$.`, attendu: { type: "solutions", valeur: `${c};${-c}`, erreurs: [er(String(c), T`Il y a deux solutions : $${c}$ et $${-c}$.`)] }, indices: [T`$${c * c}=${c}^2$.`, "N'oublie pas la solution négative."], correction: T`$S=\left\{-${c}\,;${c}\right\}$` };
    },
    function carreInegal(r) {
      const c = r.ent(1, 9), large = r.oui(), I = { a: Q(-c), b: Q(c), ao: !large, bo: !large };
      return {
        enonce: T`Résous l'inéquation $x^2${large ? T`\leqslant` : "<"}${c * c}$.`,
        attendu: { type: "intervalle", valeur: I, erreurs: [{ valeur: { a: -Infinity, b: Q(c), ao: true, bo: !large }, msg: T`Attention : $(-${c + 1})^2>${c * c}$. Les solutions sont entre $-${c}$ et $${c}$.` }, { valeur: { ...I, ao: large, bo: large }, msg: large ? "Inégalité large : crochets fermés." : "Inégalité stricte : crochets ouverts." }] },
        indices: [T`$${c * c}=${c}^2$.`, T`La courbe de la fonction carré est sous la droite $y=${c * c}$ entre $-${c}$ et $${c}$.`],
        correction: T`$S=${texIntervalle(I)}$`
      };
    },
    function autres(r) {
      const t = r.ent(0, 3);
      if (t === 0) { const k = r.hors(-9, 9, [0, 1, -1]); return { enonce: T`Résous l'équation $\frac{1}{x}=${k}$.`, attendu: N(texQ(Q(1, k)), "fini", [er(String(k), T`$\frac{1}{x}=${k}$ donne $x=\frac{1}{${k}}$.`)], { prefixe: "x=" }), indices: ["Si 1/x = k, alors x = 1/k."], correction: T`$x=${texQ(Q(1, k))}$` }; }
      if (t === 1) { const k = r.ent(1, 12); return { enonce: T`Résous l'équation $\sqrt{x}=${k}$.`, attendu: N(String(k * k), "fini", [er(String(2 * k), T`$\sqrt{x}=${k}$ donne $x=${k}^2$.`)], { prefixe: "x=" }), indices: ["Élève les deux membres au carré."], correction: T`$x=${k}^2=${k * k}$` }; }
      if (t === 2) { const k = r.ent(1, 9); return { enonce: T`Résous l'équation $|x|=${k}$.`, attendu: { type: "solutions", valeur: `${k};${-k}`, erreurs: [er(String(k), "Deux nombres sont à la distance " + k + " de 0.")] }, indices: ["|x| est la distance entre x et 0."], correction: T`$x=-${k}$ ou $x=${k}$` }; }
      const c = r.nz(-4, 4); return { enonce: T`Résous l'équation $x^3=${c ** 3}$.`, attendu: N(String(c), "fini", [er(String(-c), "Le cube garde le signe : un cube négatif vient d'un nombre négatif.")], { prefixe: "x=" }), indices: [T`Quel nombre multiplié trois fois par lui-même donne $${c ** 3}$ ?`], correction: T`$${xx(c)}^3=${c ** 3}$, donc $x=${c}$.` };
    },
    function comparer(r) {
      const t = r.ent(0, 1);
      if (t === 0) { const a = -r.ent(2, 9), b = r.hors(-9, -1, [a]); return { enonce: T`Compare $(${a})^2$ et $(${b})^2$ sans les calculer.`, attendu: { type: "qcm", choix: [T`$(${a})^2<(${b})^2$`, T`$(${a})^2>(${b})^2$`], valeur: a < b ? 1 : 0, erreurs: [{ valeur: a < b ? 0 : 1, msg: T`Sur $]-\infty\,;0]$, la fonction carré est décroissante : elle inverse l'ordre.` }] }, indices: ["Les deux nombres sont négatifs.", "Quel est le sens de variation de la fonction carré sur les négatifs ?"], correction: T`$${Math.min(a, b)}<${Math.max(a, b)}\leqslant0$ et la fonction carré est décroissante sur $]-\infty\,;0]$, donc $(${Math.min(a, b)})^2>(${Math.max(a, b)})^2$.` }; }
      const a = r.ent(2, 9), b = r.hors(2, 9, [a]); return { enonce: T`Compare $\frac{1}{${a}}$ et $\frac{1}{${b}}$ sans les calculer.`, attendu: { type: "qcm", choix: [T`$\frac{1}{${a}}<\frac{1}{${b}}$`, T`$\frac{1}{${a}}>\frac{1}{${b}}$`], valeur: a < b ? 1 : 0, erreurs: [{ valeur: a < b ? 0 : 1, msg: T`La fonction inverse est décroissante sur $]0\,;+\infty[$ : elle inverse l'ordre.` }] }, indices: ["Quel est le sens de variation de la fonction inverse sur ]0 ; +∞[ ?"], correction: T`$${Math.min(a, b)}<${Math.max(a, b)}$ et la fonction inverse est décroissante sur $]0\,;+\infty[$, donc $\frac{1}{${Math.min(a, b)}}>\frac{1}{${Math.max(a, b)}}$.` };
    }
  ],
  flash(r) { return this.exos[0](r); }
}
);
