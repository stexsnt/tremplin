"use strict";
/* Domaine « Nombres réels, arithmétique et formules » (seconde, programme du BO du 2 avril 2026) :
   arithmétique, intervalles, valeur absolue, racines carrées, encadrements, relations entre grandeurs.
   Même format que capacites.js. Les QCM passent par qcm() (automatismes.js), qui mélange les propositions. */

const ouiNon = (oui, msgSiFaux) => ({ type: "qcm", choix: ["Oui", "Non"], valeur: oui ? 0 : 1, erreurs: [{ valeur: oui ? 1 : 0, msg: msgSiFaux }] });
const texI = (a, b, ao, bo) => texIntervalle({ a: typeof a === "number" && isFinite(a) ? Q(a) : a, b: typeof b === "number" && isFinite(b) ? Q(b) : b, ao, bo });
const I = (a, b, ao, bo) => ({ a: isFinite(a) ? Q(a) : a, b: isFinite(b) ? Q(b) : b, ao, bo });
const carresParfaits = [4, 9, 16, 25, 36, 49, 64, 81, 100];

DOMAINES.unshift({   // en tête : le programme de seconde commence par « Nombres et calculs »
  id: "nombres", niveau: "Seconde", titre: "Nombres réels, arithmétique et formules",
  resume: "Multiples et diviseurs, intervalles, valeur absolue, racines carrées, encadrements, et l'art d'isoler une grandeur dans une formule.",
  capacites: ["multiples", "intervalles", "valeur-absolue", "racines", "encadrements", "formules"]
});

CAPACITES.push(
/* ===================================================================== 21. Multiples et diviseurs */
{
  id: "multiples", num: 21, titre: "Multiples, diviseurs, parité", court: "Multiples",
  bo: "Modéliser et résoudre des problèmes mobilisant les notions de multiple, de diviseur, de nombre pair, de nombre impair ; présenter les fractions sous forme irréductible.",
  prerequis: ["fractions"],
  fiche: {
    essentiel: [
      T`$a$ est un <strong>multiple</strong> de $b$ s'il existe un entier $k$ tel que $a=k\times b$. On dit aussi que $b$ est un <strong>diviseur</strong> de $a$, ou que $b$ divise $a$.`,
      T`Un nombre <strong>pair</strong> s'écrit $2k$, un nombre <strong>impair</strong> s'écrit $2k+1$ (avec $k$ entier).`,
      "Critères : divisible par 2 si le dernier chiffre est pair, par 5 s'il finit par 0 ou 5, par 3 (ou 9) si la somme des chiffres est divisible par 3 (ou 9).",
      "Une fraction est irréductible quand son numérateur et son dénominateur n'ont pas d'autre diviseur commun que 1."
    ],
    methode: [
      "Pour savoir si b divise a, effectue la division : b divise a si le quotient est un entier (le reste est nul).",
      "Pour simplifier une fraction, divise le numérateur et le dénominateur par un diviseur commun, et recommence tant que c'est possible.",
      "Pour une question de parité, écris le nombre sous la forme 2 × (entier) ou 2 × (entier) + 1."
    ],
    piege: T`« 3 est un multiple de 15 » est faux : c'est 15 qui est un multiple de 3 ($15=5\times3$), et 3 qui est un diviseur de 15.`
  },
  exemple: {
    enonce: T`Écrire $\frac{84}{126}$ sous forme irréductible.`,
    etapes: [
      T`84 et 126 sont pairs : $\frac{84}{126}=\frac{42}{63}$.`,
      T`$4+2=6$ et $6+3=9$ : 42 et 63 sont divisibles par 3. $\frac{42}{63}=\frac{14}{21}$.`,
      T`14 et 21 sont dans la table de 7 : $\frac{14}{21}=\frac{2}{3}$.`,
      T`2 et 3 n'ont pas d'autre diviseur commun que 1 : $\frac{84}{126}=\frac{2}{3}$.`
    ]
  },
  guide(r) {
    const [p, q] = r.choix([[2, 3], [3, 4], [3, 5], [4, 5], [5, 6], [2, 5], [5, 7], [4, 7]]), m = r.choix([3, 5, 7]), a = 2 * m * p, b = 2 * m * q;
    return {
      enonce: T`On veut écrire $\frac{${a}}{${b}}$ sous forme irréductible.`,
      etapes: [
        { consigne: T`${a} et ${b} sont pairs. Divise-les par 2 : quel est le nouveau numérateur ?`, attendu: N(String(a / 2), "fini", [er(String(a - 2), "Diviser par 2, ce n'est pas retirer 2.")]), indice: T`$${a}\div2$` },
        { consigne: T`Et le nouveau dénominateur ?`, attendu: N(String(b / 2)), indice: T`$${b}\div2$` },
        { consigne: T`$\frac{${a / 2}}{${b / 2}}$ se simplifie encore : ${a / 2} et ${b / 2} sont dans la table de ${m}. Donne la fraction irréductible.`, attendu: N(texQ(Q(p, q)), "irreductible"), indice: T`Divise en haut et en bas par ${m}.` }
      ]
    };
  },
  exos: [
    function divisibilite(r) {
      const d = r.choix([3, 4, 6, 7, 8, 9, 11, 12, 13, 15]), oui = r.oui(), k = r.ent(6, 40), a = oui ? d * k : d * k + r.ent(1, d - 1);
      const q = Math.floor(a / d), reste = a - q * d;
      return {
        enonce: `Le nombre ${a} est-il un multiple de ${d} ?`,
        attendu: ouiNon(oui, oui ? T`$${a}=${d}\times${q}$ : c'est un multiple de ${d}.` : T`$${d}\times${q}=${d * q}$ et $${d}\times${q + 1}=${d * (q + 1)}$ : ${a} est entre les deux, ce n'est pas un multiple de ${d}.`),
        indices: [`Divise ${a} par ${d} : le quotient est-il un entier ?`, T`$${d}\times${q}=${d * q}$.`],
        correction: oui ? T`$${a}=${d}\times${q}$ : oui, ${a} est un multiple de ${d}.` : T`$${a}=${d}\times${q}+${reste}$ : le reste n'est pas nul, ${a} n'est pas un multiple de ${d}.`
      };
    },
    function irreductible(r) {
      const A = fraction(r, 12), k = r.choix([6, 12, 14, 15, 18, 21, 24, 35]);
      if (A.n * k > 400 || A.d * k > 400) return irreductible(r);
      return {
        enonce: T`Écris $\frac{${A.n * k}}{${A.d * k}}$ sous forme irréductible.`,
        attendu: N(texQ(A), "irreductible", [er(texQ(Q(A.n * k - 1, A.d * k - 1)), "On ne retire pas un même nombre en haut et en bas : on divise par un même nombre.")]),
        indices: [`Cherche un diviseur commun à ${A.n * k} et ${A.d * k} : 2 ? 3 ? 5 ? 7 ?`, `On peut diviser en haut et en bas par ${k}.`],
        correction: T`$\frac{${A.n * k}}{${A.d * k}}=\frac{${A.n}\times${k}}{${A.d}\times${k}}=${texQ(A)}$`
      };
    },
    function parite(r) {
      const cas = [
        [T`$2n+6$`, "Pair", T`$2n+6=2(n+3)$ : c'est 2 fois un entier.`],
        [T`$2n+7$`, "Impair", T`$2n+7=2(n+3)+1$ : c'est un nombre pair plus 1.`],
        [T`$4n+1$`, "Impair", T`$4n+1=2\times(2n)+1$.`],
        [T`$n(n+1)$`, "Pair", "Parmi deux entiers qui se suivent, l'un est pair : leur produit est pair."],
        [T`$(2n+1)^2$`, "Impair", T`$(2n+1)^2=4n^2+4n+1=2(2n^2+2n)+1$ : le carré d'un impair est impair.`],
        [T`$n+1$`, "On ne peut pas savoir", "Si n est pair, n + 1 est impair ; si n est impair, n + 1 est pair."],
        [T`$3n$`, "On ne peut pas savoir", "3n a la parité de n : pair si n est pair, impair sinon."]];
      const [e, bonne, why] = r.choix(cas), autres = ["Pair", "Impair", "On ne peut pas savoir"].filter(c => c !== bonne);
      return {
        enonce: T`$n$ est un entier. Le nombre ${e} est-il pair ou impair ?`,
        attendu: qcm(r, bonne, autres.map(c => [c, why])),
        indices: ["Essaie avec n = 1, puis n = 2.", "Cherche à écrire le nombre sous la forme 2 × (entier) ou 2 × (entier) + 1."],
        correction: why
      };
    },
    function plusGrandMultiple(r) {
      const a = r.ent(6, 19), b = r.ent(80, 300), m = Math.floor(b / a) * a;
      if (m === b) return plusGrandMultiple(r);
      return {
        enonce: `Quel est le plus grand multiple de ${a} inférieur ou égal à ${b} ?`,
        attendu: N(String(m), "fini", [er(String(m + a), `${m + a} est un multiple de ${a}, mais il dépasse ${b}.`), er(String(Math.floor(b / a)), `${Math.floor(b / a)} est le quotient : le multiple cherché est ${a} × ${Math.floor(b / a)}.`)]),
        indices: [`Divise ${b} par ${a} et garde la partie entière.`, `${b} ÷ ${a} ≈ ${(b / a).toFixed(1).replace(".", ",")}.`],
        correction: T`$${a}\times${m / a}=${m}\leqslant${b}$ et $${a}\times${m / a + 1}=${m + a}>${b}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 22. Intervalles */
{
  id: "intervalles", num: 22, titre: "Intervalles, réunion et intersection", court: "Intervalles",
  bo: "Représenter un intervalle de la droite numérique ; déterminer si un nombre réel appartient à un intervalle donné. Notations ∈, ∩, ∪.",
  prerequis: [],
  fiche: {
    essentiel: [
      T`$[a\,;b]$ est l'ensemble des réels $x$ tels que $a\leqslant x\leqslant b$ : les bornes sont <strong>comprises</strong>, crochets tournés vers l'intérieur.`,
      T`$]a\,;b[$ : $a<x<b$, bornes <strong>exclues</strong>, crochets tournés vers l'extérieur.`,
      T`$[a\,;+\infty[$ : $x\geqslant a$. Du côté de l'infini, le crochet est <strong>toujours ouvert</strong>.`,
      T`$I\cap J$ (intersection) : les nombres qui sont dans $I$ <strong>et</strong> dans $J$. $I\cup J$ (réunion) : ceux qui sont dans $I$ <strong>ou</strong> dans $J$.`
    ],
    methode: [
      T`Traduis chaque inégalité en crochet : $\leqslant$ ou $\geqslant$ donne un crochet fermé, $<$ ou $>$ un crochet ouvert.`,
      "Représente les intervalles sur une droite graduée, l'un au-dessus de l'autre.",
      "L'intersection est la partie commune ; la réunion est tout ce qui est colorié."
    ],
    piege: T`$x>3$ s'écrit $]3\,;+\infty[$, pas $[3\,;+\infty[$ : 3 n'est pas compris. Et on n'écrit jamais $+\infty]$.`
  },
  exemple: {
    enonce: T`Écrire sous forme d'intervalle l'ensemble des réels $x$ tels que $-1<x\leqslant4$, puis dire si $4$ et $-1$ lui appartiennent.`,
    etapes: [
      T`$-1<x$ : borne $-1$ exclue, crochet ouvert. $x\leqslant4$ : borne $4$ comprise, crochet fermé.`,
      T`L'intervalle est $]-1\,;4]$.`,
      T`$4\in\,]-1\,;4]$, mais $-1\notin\,]-1\,;4]$.`
    ]
  },
  guide(r) {
    const a = r.ent(-6, 0), b = r.ent(1, 7), so = r.oui(), sf = r.oui();
    const ineg = T`$${a}${so ? "<" : T`\leqslant `}x${sf ? "<" : T`\leqslant `}${b}$`;
    return {
      enonce: T`On veut écrire sous forme d'intervalle l'ensemble des réels $x$ tels que ${ineg}.`,
      etapes: [
        { consigne: T`Le nombre $${a}$ fait-il partie de l'ensemble ?`, attendu: ouiNon(!so, so ? T`L'inégalité est stricte : $x$ doit être strictement plus grand que $${a}$.` : T`$\leqslant$ : $x$ peut être égal à $${a}$.`), indice: "Regarde le symbole à côté de la borne : < ou ⩽ ?" },
        { consigne: T`Et le nombre $${b}$ ?`, attendu: ouiNon(!sf, sf ? T`L'inégalité est stricte : $x$ doit être strictement plus petit que $${b}$.` : T`$\leqslant$ : $x$ peut être égal à $${b}$.`), indice: "Même question pour l'autre borne." },
        { consigne: "Écris l'intervalle.", attendu: { type: "intervalle", valeur: I(a, b, so, sf), erreurs: [{ valeur: I(a, b, !so, !sf), msg: "Les crochets sont à l'envers : une borne comprise a un crochet tourné vers l'intérieur." }] }, indice: "Borne comprise : crochet fermé. Borne exclue : crochet ouvert." }
      ]
    };
  },
  exos: [
    function traduire(r) {
      const a = r.ent(-8, 8), op = r.choix(["<", "<=", ">", ">="]), J = intervalleDe(op, Q(a)), double = r.oui(.4);
      if (double) {
        const b = r.ent(a + 1, a + 9), so = r.oui(), sf = r.oui();
        return {
          enonce: T`Écris sous forme d'intervalle l'ensemble des réels $x$ tels que $${a}${so ? "<" : T`\leqslant `}x${sf ? "<" : T`\leqslant `}${b}$.`,
          attendu: { type: "intervalle", valeur: I(a, b, so, sf), erreurs: [{ valeur: I(a, b, !so, !sf), msg: "Les crochets sont inversés : ⩽ donne un crochet fermé, < un crochet ouvert." }] },
          indices: ["Une inégalité stricte (<) exclut la borne : crochet ouvert.", T`Les bornes sont $${a}$ et $${b}$.`],
          correction: T`$${texI(a, b, so, sf)}$`
        };
      }
      return {
        enonce: T`Écris sous forme d'intervalle l'ensemble des réels $x$ tels que $x${opTex[op]}${a}$.`,
        attendu: { type: "intervalle", valeur: J, erreurs: [{ valeur: { ...J, ao: J.a === -Infinity ? true : !J.ao, bo: J.b === Infinity ? true : !J.bo }, msg: op.length === 2 ? "Avec ⩽ ou ⩾, la borne est comprise : crochet fermé." : "Avec < ou >, la borne n'est pas comprise : crochet ouvert." }] },
        indices: [op[0] === "<" ? T`Les nombres plus petits que $${a}$ : l'intervalle va de $-\infty$ à $${a}$.` : T`Les nombres plus grands que $${a}$ : l'intervalle va de $${a}$ à $+\infty$.`, "Du côté de l'infini, le crochet est toujours ouvert."],
        correction: T`$x${opTex[op]}${a}\iff x\in${texIntervalle(J)}$`
      };
    },
    function appartient(r) {
      const a = r.ent(-6, 2), b = r.ent(a + 2, a + 9), ao = r.oui(), bo = r.oui();
      const v = r.choix([a, b, a - 1, b + 1, r.ent(a + 1, b - 1), Number(((a + b) / 2).toFixed(1))]);
      const dedans = (v > a && v < b) || (v === a && !ao) || (v === b && !bo);
      const tv = String(v).replace(".", "{,}");
      return {
        enonce: T`Le nombre $${tv}$ appartient-il à l'intervalle $${texI(a, b, ao, bo)}$ ?`,
        attendu: ouiNon(dedans, v === a || v === b ? (dedans ? "La borne est comprise : le crochet est tourné vers l'intérieur." : "Le crochet est ouvert de ce côté : la borne n'est pas comprise.") : (dedans ? T`$${tv}$ est bien entre $${a}$ et $${b}$.` : T`$${tv}$ n'est pas entre $${a}$ et $${b}$.`)),
        indices: [T`Compare $${tv}$ avec les bornes $${a}$ et $${b}$.`, "Si c'est une borne, regarde le sens du crochet."],
        correction: dedans ? T`$${tv}\in${texI(a, b, ao, bo)}$` : T`$${tv}\notin${texI(a, b, ao, bo)}$`
      };
    },
    function intersection(r) {
      const a = r.ent(-8, 0), b = r.ent(a + 3, a + 8), c = r.ent(a + 1, b - 1), d = r.ent(b + 1, b + 6), ao = r.oui(), bo = r.oui(), co = r.oui(), dO = r.oui(), inter = r.oui(.6);
      const V = inter ? I(c, b, co, bo) : I(a, d, ao, dO), F = inter ? I(a, d, ao, dO) : I(c, b, co, bo);
      return {
        enonce: T`On donne $I=${texI(a, b, ao, bo)}$ et $J=${texI(c, d, co, dO)}$. Écris $I${inter ? T`\cap ` : T`\cup `}J$ sous forme d'intervalle.`,
        attendu: { type: "intervalle", valeur: V, erreurs: [{ valeur: F, msg: inter ? "Ça, c'est la réunion (I ∪ J). L'intersection, c'est la partie commune aux deux." : "Ça, c'est l'intersection (I ∩ J). La réunion, c'est tout ce qui est dans l'un OU dans l'autre." }] },
        indices: ["Représente I et J sur une même droite graduée, l'un au-dessus de l'autre.", inter ? "Garde seulement la partie coloriée deux fois." : "Garde toute la partie coloriée au moins une fois."],
        correction: T`$I${inter ? T`\cap ` : T`\cup `}J=${texIntervalle(V)}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 23. Valeur absolue */
{
  id: "valeur-absolue", num: 23, titre: "Valeur absolue et distance", court: "Valeur absolue",
  bo: T`Notation $|a|$ pour la distance de $a$ à 0 ; distance entre deux réels ; inéquation $|x-a|\leqslant r$ et intervalle $[a-r\,;a+r]$.`,
  prerequis: ["intervalles"],
  fiche: {
    essentiel: [
      T`$|a|$ est la distance de $a$ à 0 : $|5|=5$, $|-5|=5$. Une valeur absolue n'est jamais négative.`,
      T`La distance entre $a$ et $b$ est $|a-b|=|b-a|$ : c'est le plus grand moins le plus petit.`,
      T`$|x-a|\leqslant r$ signifie : $x$ est à une distance au plus $r$ de $a$, donc $x\in[a-r\,;a+r]$.`,
      T`$|x+3|=|x-(-3)|$ : c'est la distance de $x$ à $-3$.`
    ],
    methode: [
      T`Repère le <strong>centre</strong> $a$ (attention au signe : $x+3$ donne $a=-3$) et le <strong>rayon</strong> $r$.`,
      T`Calcule les bornes $a-r$ et $a+r$.`,
      T`Choisis les crochets : fermés pour $\leqslant$, ouverts pour $<$.`
    ],
    piege: T`$|x+2|\leqslant5$ a pour centre $-2$, pas $2$ : $x\in[-7\,;3]$.`
  },
  exemple: {
    enonce: T`Résoudre $|x-2|\leqslant3$.`,
    etapes: [
      T`C'est l'ensemble des $x$ à distance au plus 3 de 2 : centre 2, rayon 3.`,
      T`$2-3=-1$ et $2+3=5$.`,
      T`$S=[-1\,;5]$.`
    ]
  },
  guide(r) {
    const a = r.nz(-6, 6), rr = r.ent(1, 5), strict = r.oui();
    const exp = affine(1, -a);
    return {
      enonce: T`On veut résoudre $|${exp}|${strict ? "<" : T`\leqslant`}${rr}$.`,
      etapes: [
        { consigne: T`$|${exp}|$ est la distance entre $x$ et un nombre $a$. Quel est ce nombre $a$ ?`, attendu: N(String(a), "fini", [er(String(-a), a > 0 ? T`Dans $x-${a}$, on lit directement le centre : $${a}$.` : T`$${exp}=x-(${a})$ : le centre est $${a}$.`)]), indice: T`Écris $${exp}$ sous la forme $x-a$.` },
        { consigne: "Quelle est la borne de gauche de l'intervalle solution ?", attendu: N(String(a - rr)), indice: T`Centre moins rayon : $${a}-${rr}$.` },
        { consigne: "Écris l'ensemble des solutions.", attendu: { type: "intervalle", valeur: I(a - rr, a + rr, strict, strict), erreurs: [{ valeur: I(a - rr, a + rr, !strict, !strict), msg: strict ? "Inégalité stricte : les bornes sont exclues." : "Avec ⩽, les bornes sont comprises." }, { valeur: I(-a - rr, -a + rr, strict, strict), msg: "Attention au signe du centre." }] }, indice: T`De $${a - rr}$ à $${a + rr}$.` }
      ]
    };
  },
  exos: [
    function inequation(r) {
      const a = r.nz(-7, 7), rr = r.ent(1, 6), strict = r.oui(), exp = affine(1, -a), V = I(a - rr, a + rr, strict, strict);
      return {
        enonce: T`Résous $|${exp}|${strict ? "<" : T`\leqslant`}${rr}$. Donne l'ensemble des solutions sous forme d'intervalle.`,
        attendu: { type: "intervalle", valeur: V, erreurs: [{ valeur: I(-a - rr, -a + rr, strict, strict), msg: a > 0 ? T`Dans $x-${a}$, on lit directement le centre : $${a}$.` : T`Le centre est $${a}$ : $${exp}=x-(${a})$.` }, { valeur: I(a - rr, a + rr, !strict, !strict), msg: strict ? "Inégalité stricte : bornes exclues, crochets ouverts." : "Avec ⩽, les bornes sont comprises, crochets fermés." }] },
        indices: [T`Centre : $${a}$ ; rayon : $${rr}$.`, T`Bornes : $${a}-${rr}$ et $${a}+${rr}$.`],
        correction: T`Centre $${a}$, rayon $${rr}$ : $S=${texIntervalle(V)}$.`
      };
    },
    function distance(r) {
      const deci = r.oui(.3), a = deci ? Q(r.ent(-60, 60), 10) : Q(r.ent(-12, 12)), b = deci ? Q(r.ent(-60, 60), 10) : Q(r.ent(-12, 12));
      if (qEq(a, b) || (qVal(a) >= 0 && qVal(b) >= 0)) return distance(r);
      const abs = q => (q.n < 0 ? qNeg(q) : q), d = abs(qSub(a, b)), pb = qVal(b) < 0 ? `(${texDec(b)})` : texDec(b);
      return {
        enonce: T`Calcule la distance entre les nombres $${texDec(a)}$ et $${texDec(b)}$ sur la droite numérique.`,
        attendu: N(texDec(d), "fini", [er(texDec(abs(qAdd(a, b))), "La distance est |a − b| : on soustrait, on n'ajoute pas."), er(texDec(qNeg(d)), "Une distance n'est jamais négative : c'est |a − b|.")]),
        indices: [T`La distance est $|${texDec(a)}-${pb}|$.`, "C'est le plus grand moins le plus petit."],
        correction: T`$|${texDec(a)}-${pb}|=${texDec(d)}$`
      };
    },
    function centreRayon(r) {
      const a = r.ent(-9, 3), b = a + 2 * r.ent(1, 5), c = (a + b) / 2, rr = (b - a) / 2;
      return {
        enonce: T`L'intervalle $[${a}\,;${b}]$ est l'ensemble des réels $x$ tels que $|x-c|\leqslant\rho$. Donne le centre $c$ et le rayon $\rho$.`,
        attendu: { type: "couple", valeur: `${c};${rr}`, prefixe: T`(c\,;\rho)=`, erreurs: [er(`${c};${b - a}`, "Le rayon est la moitié de la longueur de l'intervalle."), er(`${rr};${c}`, "Le centre est le milieu de l'intervalle, le rayon la demi-longueur.")] },
        indices: [T`Le centre est le milieu : $\frac{${a}+${par(b)}}{2}$.`, "Le rayon est la distance du centre à une borne."],
        correction: T`$c=\frac{${a}+${par(b)}}{2}=${c}$ et $\rho=${b}-${par(c)}=${rr}$.`
      };
    },
    function valeur(r) {
      const a = r.ent(1, 9), b = r.ent(a + 1, 15), c = r.nz(-9, -1);
      return {
        enonce: T`Calcule $|${a}-${b}|+|${c}|$.`,
        attendu: N(String(b - a - c), "fini", [er(String(a - b + c), T`Une valeur absolue n'est jamais négative : $|${c}|=${-c}$.`), er(String(a - b - c), T`$|${a}-${b}|=|${a - b}|=${b - a}$.`)]),
        indices: [T`$${a}-${b}=${a - b}$, donc $|${a}-${b}|=${b - a}$.`, T`$|${c}|=${-c}$.`],
        correction: T`$|${a - b}|+|${c}|=${b - a}+${-c}=${b - a - c}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 24. Racines carrées */
{
  id: "racines", num: 24, titre: "Calculer avec des racines carrées", court: "Racines carrées",
  bo: T`Effectuer des calculs mettant en jeu des racines carrées ; relation $\sqrt{a^2}=|a|$ ; $\sqrt{ab}=\sqrt a\sqrt b$ pour $a$ et $b$ positifs.`,
  prerequis: ["puissances"],
  fiche: {
    essentiel: [
      T`Pour $a\geqslant0$, $\sqrt a$ est le nombre positif dont le carré est $a$ : $\left(\sqrt a\right)^2=a$.`,
      T`$\sqrt{a\times b}=\sqrt a\times\sqrt b$ et $\sqrt{\frac{a}{b}}=\frac{\sqrt a}{\sqrt b}$ (pour $a\geqslant0$, $b>0$).`,
      T`<strong>Mais</strong> $\sqrt{a+b}\neq\sqrt a+\sqrt b$ : $\sqrt{9+16}=\sqrt{25}=5$, alors que $3+4=7$.`,
      T`$\sqrt{a^2}=|a|$ : $\sqrt{(-3)^2}=\sqrt9=3$.`
    ],
    methode: [
      T`Pour simplifier $\sqrt n$, cherche le plus grand carré parfait (4, 9, 16, 25, 36…) qui divise $n$.`,
      T`Écris $n=k^2\times m$, puis $\sqrt n=\sqrt{k^2}\times\sqrt m=k\sqrt m$.`,
      T`Pour un produit, regroupe sous une seule racine : $\sqrt8\times\sqrt2=\sqrt{16}=4$.`
    ],
    piege: T`$\sqrt{25+144}$ ne vaut pas $5+12$ : on calcule d'abord la somme, $\sqrt{169}=13$.`
  },
  exemple: {
    enonce: T`Écrire $\sqrt{72}$ sous la forme $a\sqrt b$ avec $b$ entier le plus petit possible.`,
    etapes: [
      T`Le plus grand carré parfait qui divise 72 est 36 : $72=36\times2$.`,
      T`$\sqrt{72}=\sqrt{36}\times\sqrt2$.`,
      T`$\sqrt{72}=6\sqrt2$.`
    ]
  },
  guide(r) {
    const [k, m] = r.choix([[2, 3], [3, 2], [2, 5], [4, 2], [3, 5], [5, 2], [2, 7], [4, 3], [3, 7]]), n = k * k * m;
    return {
      enonce: T`On veut écrire $\sqrt{${n}}$ sous la forme $a\sqrt b$.`,
      etapes: [
        { consigne: T`Quel est le plus grand carré parfait qui divise ${n} ?`, attendu: N(String(k * k), "fini", carresParfaits.filter(c => c < k * k && n % c === 0).map(c => er(String(c), `${c} divise ${n}, mais il y a un carré parfait plus grand qui le divise aussi.`))), indice: "Essaie 4, 9, 16, 25, 36, 49…" },
        { consigne: T`${n} = ${k * k} × ? Complète.`, attendu: N(String(m)), indice: T`$${n}\div${k * k}$` },
        { consigne: T`Écris $\sqrt{${n}}=a\sqrt{${m}}$ : que vaut $a$ ?`, attendu: N(String(k), "fini", [er(String(k * k), T`$\sqrt{${k * k}}=${k}$ : on prend la racine du carré.`)], { prefixe: T`\sqrt{${n}}=`, suffixe: T`\sqrt{${m}}` }), indice: T`$\sqrt{${k * k}}=${k}$.` }
      ]
    };
  },
  exos: [
    function simplifier(r) {
      const k = r.ent(2, 6), m = r.choix([2, 3, 5, 6, 7]), n = k * k * m;
      return {
        enonce: T`Écris $\sqrt{${n}}$ sous la forme $a\sqrt{${m}}$ : que vaut $a$ ?`,
        attendu: N(String(k), "fini", [er(String(k * k), T`$${n}=${k * k}\times${m}$ et $\sqrt{${k * k}}=${k}$ : on prend la racine.`), er(String(n / m), T`$${n}\div${m}=${k * k}$, puis il faut encore prendre la racine.`)], { prefixe: T`\sqrt{${n}}=`, suffixe: T`\sqrt{${m}}` }),
        indices: [T`Divise ${n} par ${m}.`, T`$${n}=${k * k}\times${m}$.`],
        correction: T`$\sqrt{${n}}=\sqrt{${k * k}}\times\sqrt{${m}}=${k}\sqrt{${m}}$`
      };
    },
    function produit(r) {
      const [a, b] = r.choix([[2, 8], [3, 12], [2, 18], [5, 20], [3, 27], [2, 32], [6, 24], [7, 28], [2, 50]]);
      const v = Math.round(Math.sqrt(a * b));
      return {
        enonce: T`Calcule $\sqrt{${a}}\times\sqrt{${b}}$.`,
        attendu: N(String(v), "fini", [er(String(a * b), T`$\sqrt{${a}}\times\sqrt{${b}}=\sqrt{${a * b}}$ : il reste à prendre la racine.`), er(String(a + b), "On multiplie sous la racine, on n'ajoute pas.")]),
        indices: [T`$\sqrt a\times\sqrt b=\sqrt{a\times b}$.`, T`$${a}\times${b}=${a * b}$.`],
        correction: T`$\sqrt{${a}}\times\sqrt{${b}}=\sqrt{${a * b}}=${v}$`
      };
    },
    function carre(r) {
      const a = r.ent(2, 7), b = r.choix([2, 3, 5, 6, 7]);
      return {
        enonce: T`Calcule $\left(${a}\sqrt{${b}}\right)^2$.`,
        attendu: N(String(a * a * b), "fini", [er(String(a * b), T`Les deux facteurs sont au carré : $${a}^2\times\left(\sqrt{${b}}\right)^2$.`), er(String(2 * a * b), "Le carré n'est pas le double.")]),
        indices: [T`$(ab)^2=a^2\times b^2$.`, T`$\left(\sqrt{${b}}\right)^2=${b}$.`],
        correction: T`$\left(${a}\sqrt{${b}}\right)^2=${a}^2\times\left(\sqrt{${b}}\right)^2=${a * a}\times${b}=${a * a * b}$`
      };
    },
    function somme(r) {
      const [a, b, c] = r.choix([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20]]);
      return {
        enonce: T`Calcule $\sqrt{${a * a}+${b * b}}$.`,
        attendu: N(String(c), "fini", [er(String(a + b), T`$\sqrt{a+b}\neq\sqrt a+\sqrt b$ : calcule d'abord la somme sous la racine.`)]),
        indices: ["Commence par calculer ce qui est sous la racine.", T`$${a * a}+${b * b}=${c * c}$.`],
        correction: T`$\sqrt{${a * a}+${b * b}}=\sqrt{${c * c}}=${c}$`
      };
    },
    function absolue(r) {
      const a = r.nz(-12, -2);
      return {
        enonce: T`Calcule $\sqrt{(${a})^2}$.`,
        attendu: N(String(-a), "fini", [er(String(a), T`Une racine carrée est toujours positive : $\sqrt{(${a})^2}=\sqrt{${a * a}}=${-a}$.`)]),
        indices: [T`$(${a})^2=${a * a}$.`],
        correction: T`$\sqrt{(${a})^2}=\sqrt{${a * a}}=${-a}=|${a}|$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 4)](r); }
},
/* ===================================================================== 25. Encadrements */
{
  id: "encadrements", num: 25, titre: "Décimaux, rationnels, encadrements, arrondis", court: "Encadrements",
  bo: T`Ensembles $\mathbb D$ et $\mathbb Q$ ; donner un encadrement, d'amplitude donnée, d'un réel par des décimaux ; arrondir avec une précision adaptée.`,
  prerequis: ["fractions"],
  fiche: {
    essentiel: [
      T`Un nombre <strong>décimal</strong> peut s'écrire avec un nombre fini de chiffres après la virgule : $\frac{3}{8}=0{,}375$. $\frac13=0{,}333\ldots$ n'est pas décimal.`,
      T`Une fraction irréductible est décimale si son dénominateur ne contient que des facteurs 2 et 5.`,
      T`Un encadrement à $10^{-2}$ près : deux décimaux à 2 chiffres après la virgule, distants de $0{,}01$ : $1{,}41<\sqrt2<1{,}42$.`,
      "Arrondir au centième : on regarde le chiffre des millièmes ; s'il vaut 5 ou plus, on augmente le chiffre des centièmes."
    ],
    methode: [
      "Écris le nombre avec un chiffre de plus que la précision demandée.",
      "Pour encadrer : coupe (troncature) pour la borne inférieure, ajoute une unité du dernier rang pour la borne supérieure.",
      "Pour arrondir : regarde le chiffre suivant (5 ou plus : on arrondit au-dessus)."
    ],
    piege: T`Arrondir $2{,}347$ au centième donne $2{,}35$ (le 7 fait monter), pas $2{,}34$ : couper n'est pas arrondir.`
  },
  exemple: {
    enonce: T`On sait que $\pi=3{,}14159\ldots$ Donner un encadrement de $\pi$ d'amplitude $10^{-3}$, puis l'arrondi au millième.`,
    etapes: [
      T`On garde trois chiffres après la virgule : $3{,}141<\pi<3{,}142$.`,
      T`L'amplitude est $3{,}142-3{,}141=0{,}001=10^{-3}$.`,
      T`Le chiffre suivant est 5 : l'arrondi au millième est $3{,}142$.`
    ]
  },
  guide(r) {
    const [nom, v] = r.choix([[T`\sqrt2`, 1.41421356], [T`\sqrt3`, 1.7320508], [T`\pi`, 3.14159265], [T`\sqrt5`, 2.23606797], [T`\frac{2}{3}`, 0.6666667], [T`\sqrt7`, 2.64575131]]);
    const n = r.ent(1, 3), p = 10 ** n, bas = Math.floor(v * p) / p, arr = Math.round(v * p) / p, f = x => x.toFixed(n).replace(".", "{,}");
    return {
      enonce: T`On sait que $${nom}\approx${String(v).slice(0, 9).replace(".", "{,}")}$. On veut l'encadrer et l'arrondir à $10^{-${n}}$ près.`,
      etapes: [
        { consigne: T`Quelle est la borne inférieure de l'encadrement d'amplitude $10^{-${n}}$ ?`, attendu: N(f(bas), "fini", bas !== arr ? [er(f(arr), "C'est l'arrondi : pour la borne inférieure, on coupe (troncature).")] : []), indice: `Garde ${n} chiffre${n > 1 ? "s" : ""} après la virgule, sans arrondir.` },
        { consigne: "Et la borne supérieure ?", attendu: N(f(bas + 1 / p)), indice: T`Ajoute $10^{-${n}}$ à la borne inférieure.` },
        { consigne: T`Quel est l'arrondi à $10^{-${n}}$ ?`, attendu: N(f(arr), "fini", bas !== arr ? [er(f(bas), "Le chiffre suivant est 5 ou plus : on arrondit au-dessus.")] : [er(f(bas + 1 / p), "Le chiffre suivant est inférieur à 5 : on garde la borne inférieure.")]), indice: "Regarde le chiffre suivant." }
      ]
    };
  },
  exos: [
    function arrondi(r) {
      // Calcul en entiers : m/10^k a toujours plus de décimales que demandé, et l'arrondi est exact.
      const n = r.ent(1, 3), k = n === 3 || r.oui() ? 4 : 3, m = r.ent(1000, 9999) * 10 + r.ent(1, 9), v = m / 10 ** k, p = 10 ** n, u = 10 ** (k - n), arr = Math.floor((m + u / 2) / u) / p, tr = Math.floor(m / u) / p;
      const f = x => x.toFixed(n).replace(".", "{,}"), nom = ["au dixième", "au centième", "au millième"][n - 1];
      const vt = String(v).replace(".", "{,}");
      return {
        enonce: T`Arrondis $${vt}$ ${nom}.`,
        attendu: N(f(arr), "fini", arr !== tr ? [er(f(tr), "Ça, c'est la troncature : regarde le chiffre suivant, 5 ou plus fait monter.")] : [er(f(tr + 1 / p), "Le chiffre suivant est inférieur à 5 : on ne monte pas.")]),
        indices: [`Garde ${n} chiffre${n > 1 ? "s" : ""} après la virgule et regarde le suivant.`],
        correction: T`$${vt}\approx${f(arr)}$`
      };
    },
    function encadrer(r) {
      const [nom, v] = r.choix([[T`\sqrt2`, 1.41421356], [T`\sqrt3`, 1.7320508], [T`\pi`, 3.14159265], [T`\sqrt5`, 2.23606797], [T`\sqrt{10}`, 3.16227766], [T`\frac{1}{3}`, 0.33333333], [T`\frac{5}{7}`, 0.71428571]]);
      const n = r.ent(1, 3), p = 10 ** n, bas = Math.floor(v * p) / p, f = x => x.toFixed(n).replace(".", "{,}");
      return {
        enonce: T`On sait que $${nom}\approx${String(v).slice(0, 8).replace(".", "{,}")}$. Donne l'encadrement de $${nom}$ d'amplitude $10^{-${n}}$ (borne inférieure ; borne supérieure).`,
        attendu: { type: "couple", valeur: `${f(bas)};${f(bas + 1 / p)}`, erreurs: [er(`${f(bas - 1 / p)};${f(bas)}`, "Le nombre doit être entre les deux bornes."), er(`${(Math.floor(v * p / 10) / (p / 10)).toFixed(n - 1 || 0).replace(".", "{,}")};${(Math.floor(v * p / 10) / (p / 10) + 10 / p).toFixed(n - 1 || 0).replace(".", "{,}")}`, `Il faut ${n} chiffre${n > 1 ? "s" : ""} après la virgule.`)] },
        indices: [`Garde ${n} chiffre${n > 1 ? "s" : ""} après la virgule pour la borne inférieure.`, T`Les deux bornes sont distantes de $10^{-${n}}$.`],
        correction: T`$${f(bas)}<${nom}<${f(bas + 1 / p)}$`
      };
    },
    function decimal(r) {
      const non = r.choix([[1, 3], [2, 3], [1, 6], [5, 6], [1, 7], [2, 9], [4, 11], [1, 12]]), oui = r.melange([[1, 4], [3, 8], [7, 20], [3, 5], [9, 25], [1, 2], [7, 40], [11, 16]]).slice(0, 3);
      return {
        enonce: "Lequel de ces nombres n'est pas un nombre décimal ?",
        attendu: qcm(r, T`$\frac{${non[0]}}{${non[1]}}$`, oui.map(([a, b]) => [T`$\frac{${a}}{${b}}$`, T`$\frac{${a}}{${b}}=${texDec(Q(a, b))}$ : il est décimal.`])),
        indices: ["Une fraction irréductible est décimale si son dénominateur ne contient que des facteurs 2 et 5.", "Décompose chaque dénominateur."],
        correction: T`$${non[1]}$ contient un facteur autre que 2 et 5 : $\frac{${non[0]}}{${non[1]}}$ n'est pas décimal.`
      };
    },
    function amplitude(r) {
      const n = r.ent(1, 3), a = r.ent(10 ** n, 10 ** (n + 1) - 1) / 10 ** n, f = x => x.toFixed(n).replace(".", "{,}"), b = a + 10 ** -n;
      return {
        enonce: T`Quelle est l'amplitude de l'encadrement $${f(a)}<x<${f(b)}$ ?`,
        attendu: N(f(10 ** -n), "fini", [er(String(n), "L'amplitude est la différence entre les deux bornes.")]),
        indices: ["Calcule la borne supérieure moins la borne inférieure."],
        correction: T`$${f(b)}-${f(a)}=${f(10 ** -n)}$`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 26. Formules */
{
  id: "formules", num: 26, titre: "Isoler une grandeur dans une formule", court: "Formules",
  bo: T`Sur des cas simples de relations entre variables ($U=RI$, $d=vt$, $S=\pi r^2$, $V=abc$…), exprimer une variable en fonction des autres ; cas d'une relation $ax+by=c$.`,
  prerequis: ["equations"],
  fiche: {
    essentiel: [
      "Isoler une grandeur, c'est faire les mêmes opérations des deux côtés de l'égalité, comme pour résoudre une équation.",
      T`Ce qui <strong>multiplie</strong> passe en <strong>divisant</strong> : $U=RI\iff I=\frac{U}{R}$.`,
      T`Ce qui <strong>s'ajoute</strong> passe en <strong>soustrayant</strong> : $P=a+b+c\iff c=P-a-b$.`,
      T`Avec $ax+by=c$ : $by=c-ax$, puis $y=\frac{c-ax}{b}$.`
    ],
    methode: [
      "Repère la grandeur à isoler et ce qui l'entoure.",
      "Enlève d'abord ce qui est ajouté ou soustrait, puis ce qui multiplie ou divise.",
      "Vérifie avec des valeurs simples : si U = 6 et R = 2, alors I doit valoir 3."
    ],
    piege: T`$v=\frac{d}{t}$ donne $t=\frac{d}{v}$, pas $t=d\times v$ ni $t=\frac{v}{d}$. Vérifie : 100 km à 50 km/h, c'est 2 h.`
  },
  exemple: {
    enonce: T`On a $3x+2y=12$. Exprimer $y$ en fonction de $x$.`,
    etapes: [
      T`On enlève $3x$ des deux côtés : $2y=12-3x$.`,
      T`On divise par 2 : $y=\frac{12-3x}{2}$.`,
      T`Autrement dit $y=6-\frac32x$.`
    ]
  },
  guide(r) {
    const a = r.ent(2, 6), b = r.choix([2, 3, 4, 5]), c = b * r.ent(2, 6);
    return {
      enonce: T`On a $${a}x+${b}y=${c}$. On veut exprimer $y$ en fonction de $x$.`,
      etapes: [
        { consigne: T`On enlève $${a}x$ des deux côtés. Que vaut $${b}y$ ?`, attendu: E(affine(-a, c), "developpee", [er(affine(a, c), T`On enlève $${a}x$ : il devient $-${a}x$ de l'autre côté.`)], { prefixe: T`${b}y=` }), indice: T`$${b}y=${c}-${a}x$` },
        { consigne: T`On divise les deux membres par ${b}. Écris $y$ en fonction de $x$.`, attendu: E(texPoly({ 1: Q(-a, b), 0: Q(c / b) }), "developpee", [er(texPoly({ 1: Q(-a), 0: Q(c / b) }), T`Il faut diviser les deux termes par ${b}, y compris $-${a}x$.`)], { prefixe: "y=" }), indice: T`$y=\frac{${c}-${a}x}{${b}}$` }
      ]
    };
  },
  exos: [
    function isoler(r) {
      const cas = [
        ["U=R\\times I", "I", "I=\\frac{U}{R}", [["I=U\\times R", "R multiplie I : on divise par R."], ["I=\\frac{R}{U}", "C'est l'inverse : I = U / R."]]],
        ["d=v\\times t", "t", "t=\\frac{d}{v}", [["t=d\\times v", "v multiplie t : on divise par v."], ["t=\\frac{v}{d}", "Vérifie : 100 km à 50 km/h, cela fait 2 h = 100 / 50."]]],
        ["S=\\pi r^2", "r^2", "r^2=\\frac{S}{\\pi}", [["r^2=S\\times\\pi", "π multiplie r² : on divise par π."], ["r^2=S-\\pi", "π multiplie r², il ne s'ajoute pas."]]],
        ["V=a\\times b\\times c", "c", "c=\\frac{V}{a\\times b}", [["c=\\frac{V}{a}\\times b", "On divise par a ET par b."], ["c=V-a-b", "a et b multiplient c : on divise."]]],
        ["P=2(L+\\ell)", "\\ell", "\\ell=\\frac{P}{2}-L", [["\\ell=P-2L", "On divise d'abord par 2 : L + ℓ = P/2."], ["\\ell=\\frac{P-L}{2}", "On divise P par 2 avant de retirer L."]]],
        ["F=\\frac{9}{5}C+32", "C", "C=\\frac{5}{9}(F-32)", [["C=\\frac{5}{9}F-32", "On retire d'abord 32, puis on multiplie par 5/9."], ["C=\\frac{9}{5}(F-32)", "Pour défaire « × 9/5 », on multiplie par 5/9."]]]];
      const [f, v, bonne, fausses] = r.choix(cas), m = s => `$${s}$`;
      return {
        enonce: T`Dans la formule $${f}$, exprime $${v}$ en fonction des autres grandeurs.`,
        attendu: qcm(r, m(bonne), fausses.map(([c, e]) => [m(c), e])),
        indices: ["Enlève d'abord ce qui s'ajoute, puis ce qui multiplie.", "Vérifie avec des valeurs simples."],
        correction: T`$${f}\iff ${bonne}$`
      };
    },
    function lineaire(r) {
      const a = r.nz(-6, 6), b = r.choix([2, 3, 4, 5, -2]), c = b * r.ent(-5, 6);
      const V = texPoly({ 1: Q(-a, b), 0: Q(c / b) });
      return {
        enonce: T`On a $${affine(a, 0).replace(/^/, "")}${b > 0 ? "+" : ""}${b}y=${c}$. Exprime $y$ en fonction de $x$.`,
        attendu: E(V, "developpee", [er(affine(-a, c), T`Il reste à diviser par ${b}.`), er(texPoly({ 1: Q(a, b), 0: Q(c / b) }), T`En passant de l'autre côté, $${affine(a, 0)}$ change de signe.`)], { prefixe: "y=" }),
        indices: [T`Commence par isoler $${b}y$.`, T`$${b}y=${affine(-a, c)}$.`],
        correction: T`$${b}y=${affine(-a, c)}$, donc $y=${V}$.`
      };
    },
    function appliquer(r) {
      const [d, v] = r.choix([[150, 60], [90, 60], [45, 30], [210, 70], [35, 14], [120, 80], [75, 50]]), t = Q(d, v);
      return {
        enonce: T`Un véhicule parcourt $d=${d}$ km à la vitesse moyenne $v=${v}$ km/h. Avec $d=v\times t$, calcule la durée $t$ en heures.`,
        attendu: N(texDec(t), "fini", [er(String(d * v), "d = v × t donne t = d / v : on divise."), er(texDec(Q(v, d)), "C'est d / v, pas v / d.")], { prefixe: "t=", suffixe: T`\text{ h}` }),
        indices: [T`$t=\frac{d}{v}$.`, T`$\frac{${d}}{${v}}$`],
        correction: T`$t=\frac{${d}}{${v}}=${texDec(t)}$ h`
      };
    },
    function quotient(r) {
      const a = r.ent(-5, 5), b = r.nz(-4, 4), k = r.hors(-3, 4, [0, 1]), s0 = Q(k * b - a, 1 - k), faux = Q(b - a, 1 - k);
      if (qEq(s0, Q(-b)) || a === b) return quotient(r);
      return {
        enonce: T`Résous l'équation $\frac{${affine(1, a)}}{${affine(1, b)}}=${k}$ (avec $x\neq${-b}$).`,
        attendu: N(texQ(s0), "fini", qEq(faux, s0) ? [] : [er(texQ(faux), T`En multipliant par $(${affine(1, b)})$, le ${k} multiplie les DEUX termes : $${k}(${affine(1, b)})=${affine(k, k * b)}$.`)], { prefixe: "x=" }),
        indices: [T`Multiplie les deux membres par $${affine(1, b)}$.`, T`$${affine(1, a)}=${affine(k, k * b)}$.`],
        correction: T`$${affine(1, a)}=${affine(k, k * b)}$, donc $${affine(1 - k, 0)}=${k * b - a}$ et $x=${texQ(s0)}$ (différent de $${-b}$).`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
}
);
