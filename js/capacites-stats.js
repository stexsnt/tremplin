"use strict";
/* Domaine « Statistiques et probabilités » (seconde, programme du BO du 2 avril 2026). Même format que capacites.js.
   Rappel du programme : le calcul d'une probabilité à l'aide d'une partition de l'univers (probabilités totales)
   n'est pas un attendu de seconde ; on n'en propose donc pas ici. */

const sommeT = t => t.reduce((a, b) => a + b, 0);
const pct = q => texDec(qMul(q, Q(100)));            // fraction → pourcentage (écriture décimale)

DOMAINES.push({
  id: "statistiques", niveau: "Seconde", titre: "Statistiques et probabilités",
  resume: "Proportions, indicateurs d'une série, séries regroupées en classes, dispersion et comparaison de séries, tableaux croisés, probabilités conditionnelles et arbres.",
  capacites: ["proportions", "indicateurs", "classes", "dispersion", "croises", "proba-cond"]
});

CAPACITES.push(
/* ===================================================================== 16. Proportions */
{
  id: "proportions", num: 16, titre: "Proportions et pourcentages de pourcentages", court: "Proportions",
  bo: "Exploiter la relation entre effectifs, proportions et pourcentages ; traiter des situations simples mettant en jeu des pourcentages de pourcentages.",
  prerequis: ["fractions"],
  fiche: {
    essentiel: [
      T`La proportion d'une partie dans un tout : $p=\frac{\text{effectif de la partie}}{\text{effectif total}}$. Elle s'écrit en fraction, en décimal ou en pourcentage.`,
      T`Effectif de la partie $=p\times$ effectif total ; effectif total $=\frac{\text{effectif de la partie}}{p}$.`,
      T`Proportion d'une proportion : si une partie représente $p_1$ d'un groupe, et qu'une sous-partie représente $p_2$ de cette partie, la sous-partie représente $p_1\times p_2$ du groupe.`
    ],
    methode: [
      "Repère le tout (l'ensemble de référence) et la partie.",
      "Écris la proportion en écriture décimale : 35 % = 0,35.",
      "Multiplie pour trouver une partie ; divise pour retrouver le tout.",
      "Pour un pourcentage de pourcentage, multiplie les proportions puis repasse en pourcentage."
    ],
    piege: T`40 % des élèves sont des filles et 25 % des filles font du théâtre : les filles qui font du théâtre représentent $0{,}4\times0{,}25=0{,}1$, soit 10 % des élèves, pas 65 % ni 25 %.`
  },
  exemple: {
    enonce: "Dans un lycée de 1 200 élèves, 45 % sont en seconde, et 20 % des élèves de seconde sont internes. Combien d'élèves de seconde sont internes ? Quelle proportion des élèves du lycée cela représente-t-il ?",
    etapes: [
      T`Élèves de seconde : $1\,200\times0{,}45=540$.`,
      T`Internes de seconde : $540\times0{,}2=108$.`,
      T`Proportion dans le lycée : $0{,}45\times0{,}2=0{,}09$, soit 9 % (et $\frac{108}{1\,200}=0{,}09$ : c'est cohérent).`
    ]
  },
  guide(r) {
    const a = r.choix([20, 40, 50, 60, 80]), b = r.choix([10, 20, 25, 50, 75]);
    return {
      enonce: `Dans un club, ${a} % des adhérents sont des adultes, et ${b} % des adultes pratiquent la compétition. On cherche la proportion des adhérents qui sont des adultes compétiteurs.`,
      etapes: [
        { consigne: `Écris ${a} % en écriture décimale.`, attendu: N(texDec(Q(a, 100)), "fini", [er(String(a), "Un pourcentage se divise par 100.")]), indice: `${a} % = ${a}/100.` },
        { consigne: `Écris ${b} % en écriture décimale.`, attendu: N(texDec(Q(b, 100)), "fini", [er(String(b), "Un pourcentage se divise par 100.")]), indice: `${b} % = ${b}/100.` },
        { consigne: "Multiplie les deux proportions.", attendu: N(texDec(Q(a * b, 10000)), "fini", [er(texDec(Q(a + b, 100)), "Une proportion de proportion se multiplie.")]), indice: T`$${texDec(Q(a, 100))}\times${texDec(Q(b, 100))}$.` },
        { consigne: "Donne le résultat en pourcentage.", attendu: N(texDec(Q(a * b, 100)), "fini", [], { pourcent: true, suffixe: T`\,\%` }), indice: "Multiplie par 100." }
      ]
    };
  },
  exos: [
    function proportion(r) {
      const tot = r.choix([20, 25, 40, 50, 80, 200, 400]), part = r.ent(1, tot - 1), p = Q(part, tot);
      if (!qEst2(p)) return proportion(r);
      return { enonce: `Sur ${tot} personnes interrogées, ${part} utilisent les transports en commun. Quelle proportion cela représente-t-il, en pourcentage ?`, attendu: N(pct(p), "fini", [er(texDec(p), "C'est l'écriture décimale : multiplie par 100 pour avoir un pourcentage."), er(texDec(Q(tot, part)), "C'est la partie divisée par le tout, pas l'inverse.")], { pourcent: true, suffixe: T`\,\%` }), indices: [T`Proportion $=\frac{\text{partie}}{\text{total}}$.`, T`$\frac{${part}}{${tot}}=${texDec(p)}$.`], correction: T`$\frac{${part}}{${tot}}=${texDec(p)}$, soit $${pct(p)}\,\%$.` };
    },
    function partie(r) {
      const t = r.choix([5, 10, 15, 20, 25, 30, 35, 40, 60, 75]), tot = r.choix([40, 60, 80, 120, 200, 240, 300, 500]), v = qMul(Q(tot), Q(t, 100));
      if (!qEnt(v)) return partie(r);
      return { enonce: `Un lycée compte ${tot} élèves de seconde, dont ${t} % sont internes. Combien d'élèves de seconde sont internes ?`, attendu: N(String(v.n), "fini", [er(String(tot * t), "N'oublie pas de diviser par 100.")]), indices: [T`Effectif de la partie $=$ proportion $\times$ total.`, T`$${tot}\times${texDec(Q(t, 100))}$.`], correction: T`$${tot}\times${texDec(Q(t, 100))}=${v.n}$ élèves.` };
    },
    function tout(r) {
      const t = r.choix([10, 20, 25, 40, 50, 60, 75, 80]), k = r.ent(2, 30), part = Q(t, 100), tot = qDiv(Q(k * t), part);
      return { enonce: `${k * t} élèves d'un lycée participent à une sortie, ce qui représente ${t} % des élèves du lycée. Combien le lycée compte-t-il d'élèves ?`, attendu: N(texDec(tot), "fini", [er(texDec(qMul(Q(k * t), part)), `On cherche le tout : on divise par ${texDec(part).replace("{,}", ",")}, on ne multiplie pas.`)]), indices: [T`$${texDec(part)}\times N=${k * t}$.`, T`$N=\frac{${k * t}}{${texDec(part)}}$.`], correction: T`$N=\frac{${k * t}}{${texDec(part)}}=${texDec(tot)}$ élèves.` };
    },
    function deProportion(r) {
      const a = r.choix([20, 30, 40, 50, 60, 80]), b = r.choix([10, 20, 25, 40, 50, 75]);
      return { enonce: `Dans une ville, ${a} % des habitants ont moins de 30 ans, et ${b} % d'entre eux font du sport en club. Quel pourcentage des habitants sont des moins de 30 ans pratiquant en club ?`, attendu: N(texDec(Q(a * b, 100)), "fini", [er(String(a + b), "Les pourcentages ne s'additionnent pas : une proportion de proportion se multiplie."), er(String(b), `${b} % est la part parmi les moins de 30 ans seulement.`)], { pourcent: true, suffixe: T`\,\%` }), indices: ["C'est une proportion de proportion.", T`$${texDec(Q(a, 100))}\times${texDec(Q(b, 100))}$.`], correction: T`$${texDec(Q(a, 100))}\times${texDec(Q(b, 100))}=${texDec(Q(a * b, 10000))}$, soit $${texDec(Q(a * b, 100))}\,\%$.` };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
},
/* ===================================================================== 17. Indicateurs */
{
  id: "indicateurs", num: 17, titre: "Moyenne, médiane, quartiles", court: "Indicateurs",
  bo: "Calculer et interpréter moyenne, médiane, quartiles ; linéarité de la moyenne ; influence de l'ajout ou de la suppression d'une valeur.",
  prerequis: [],
  fiche: {
    essentiel: [
      T`Moyenne : somme des valeurs divisée par l'effectif total. Avec des effectifs : $\bar x=\frac{n_1\,x_1+n_2\,x_2+\dots}{n_1+n_2+\dots}$ (moyenne pondérée).`,
      "Médiane : la valeur du milieu de la série rangée dans l'ordre croissant (au moins la moitié des valeurs lui sont inférieures ou égales).",
      T`Quartiles : $Q_1$ est la plus petite valeur telle qu'au moins 25 % des valeurs lui sont inférieures ou égales ; $Q_3$, de même avec 75 %.`,
      T`Linéarité : si on ajoute $b$ à toutes les valeurs, la moyenne augmente de $b$ ; si on les multiplie par $a$, la moyenne est multipliée par $a$.`
    ],
    methode: [
      "Range les valeurs dans l'ordre croissant (indispensable pour médiane et quartiles).",
      T`Effectif $N$ impair : la médiane est la valeur de rang $\frac{N+1}{2}$. Pair : la moyenne des valeurs de rangs $\frac{N}{2}$ et $\frac{N}{2}+1$.`,
      T`$Q_1$ : calcule $\frac{N}{4}$ et arrondis à l'entier supérieur pour avoir son rang ; $Q_3$ : idem avec $\frac{3N}{4}$.`,
      "Pour une nouvelle moyenne après ajout d'une valeur : calcule la nouvelle somme, divise par le nouvel effectif."
    ],
    piege: "On ne prend pas « la valeur du milieu » d'une série non rangée. Et une moyenne de moyennes n'est juste que si les groupes ont le même effectif.",
  },
  exemple: {
    enonce: "Notes : 12 ; 7 ; 15 ; 9 ; 14 ; 10. Calculer la moyenne et la médiane.",
    etapes: [
      T`Somme : $12+7+15+9+14+10=67$ ; moyenne $=\frac{67}{6}\approx11{,}2$.`,
      "Série rangée : 7 ; 9 ; 10 ; 12 ; 14 ; 15 (6 valeurs, effectif pair).",
      T`Médiane : moyenne des 3e et 4e valeurs, $\frac{10+12}{2}=11$.`
    ]
  },
  guide(r) {
    const n = r.choix([7, 9]), v = r.melange(Array.from({ length: n }, () => r.ent(2, 20))), t = [...v].sort((a, b) => a - b), rang = (n + 1) / 2;
    return {
      enonce: `On veut la médiane de la série : ${v.join(" ; ")}.`,
      etapes: [
        { consigne: "Combien y a-t-il de valeurs ?", attendu: N(String(n)), indice: "Compte-les." },
        { consigne: "Quel est le rang de la valeur du milieu ?", attendu: N(String(rang), "fini", [er(String(n / 2), "Avec un effectif impair, le rang du milieu est (N + 1)/2.")]), indice: T`$\frac{${n}+1}{2}$.` },
        { consigne: `Range la série dans l'ordre croissant et donne la ${rang}e valeur : c'est la médiane.`, attendu: N(String(t[rang - 1]), "fini", [er(String(v[rang - 1]), "Il faut d'abord ranger les valeurs dans l'ordre croissant.")]), indice: `Série rangée : ${t.slice(0, 3).join(" ; ")} ; …` }
      ]
    };
  },
  exos: [
    function moyenne(r) { const g = FAMILLES.find(f => f.id === "statistiques").gens[0]; return { ...g.f.call(g, r), indices: ["Additionne toutes les notes.", "Divise la somme par le nombre de notes."] }; },
    function ponderee(r) { const g = FAMILLES.find(f => f.id === "statistiques").gens[1]; return { ...g.f.call(g, r), indices: ["Multiplie chaque valeur par son effectif, puis additionne.", "Divise par l'effectif total (la somme des effectifs)."] }; },
    function mediane(r) { const g = FAMILLES.find(f => f.id === "statistiques").gens[2]; return { ...g.f.call(g, r), indices: ["Range d'abord les valeurs dans l'ordre croissant.", "Compte les valeurs : si leur nombre est impair, la médiane est celle du milieu ; s'il est pair, c'est la moyenne des deux valeurs du milieu."] }; },
    function quartile(r) { const g = FAMILLES.find(f => f.id === "statistiques").gens[3]; return { ...g.f.call(g, r), indices: ["Compte les valeurs, puis calcule le quart (Q₁) ou les trois quarts (Q₃) de ce nombre.", "Si le résultat n'est pas entier, prends le rang entier juste au-dessus."] }; },
    function linearite(r) {
      const m = r.ent(8, 14), k = r.ent(0, 1), b = r.nz(-3, 4), a = r.choix([2, 3, Q(1, 2)]), A = typeof a === "number" ? Q(a) : a;
      if (k === 0) return { enonce: `La moyenne d'une classe à un contrôle est ${m}. Le professeur ${b > 0 ? "ajoute" : "retire"} ${Math.abs(b)} point${Math.abs(b) > 1 ? "s" : ""} à chaque élève. Quelle est la nouvelle moyenne ?`, attendu: N(String(m + b), "fini", [er(String(m), "Si chaque valeur change, la moyenne change aussi.")]), indices: ["Linéarité de la moyenne : ajouter b à toutes les valeurs ajoute b à la moyenne."], correction: `La moyenne ${b > 0 ? "augmente" : "diminue"} de ${Math.abs(b)} : ${m + b}.` };
      const v = qMul(Q(m), A);
      return { enonce: T`La moyenne d'une série est $${m}$. On multiplie toutes les valeurs par $${texDec(A)}$. Quelle est la nouvelle moyenne ?`, attendu: N(texDec(v), "fini", [er(String(m), "Si chaque valeur est multipliée, la moyenne l'est aussi.")]), indices: ["Linéarité : multiplier toutes les valeurs par a multiplie la moyenne par a."], correction: T`$${m}\times${texDec(A)}=${texDec(v)}$` };
    },
    function ajout(r) {
      const n = r.ent(3, 6), m = r.ent(9, 13), x = r.ent(4, 20), s = n * m + x, v = Q(s, n + 1);
      if (!qEst2(v)) return ajout(r);
      return { enonce: `La moyenne de ${n} notes est ${m}. Une nouvelle note de ${x} s'ajoute. Quelle est la nouvelle moyenne ?`, attendu: N(texDec(v), "fini", [er(texDec(Q(m + x, 2)), "On ne fait pas la moyenne de l'ancienne moyenne et de la nouvelle note : les " + n + " anciennes notes pèsent plus."), er(texDec(Q(s, n)), "Le nouvel effectif est " + (n + 1) + ".")]), indices: [T`Somme des ${n} notes : $${n}\times${m}=${n * m}$.`, T`Nouvelle somme : $${n * m}+${x}$, à diviser par ${n + 1}.`], correction: T`$\frac{${n * m}+${x}}{${n + 1}}=\frac{${s}}{${n + 1}}=${texDec(v)}$` };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 5)](r); }
},
/* ===================================================================== 18. Séries regroupées en classes */
{
  id: "classes", num: 18, titre: "Séries regroupées en classes", court: "Classes",
  bo: "Pour une série regroupée en classes : moyenne à partir des centres et des effectifs ; classe médiane à partir des effectifs.",
  prerequis: ["indicateurs"],
  fiche: {
    essentiel: [
      T`Le <strong>centre</strong> de la classe $[a\,;b[$ est $\frac{a+b}{2}$.`,
      "Si la répartition est uniforme dans chaque classe, on calcule la moyenne en remplaçant chaque classe par son centre (moyenne pondérée par les effectifs).",
      "La classe médiane est celle qui contient la médiane : on la trouve grâce aux effectifs cumulés croissants."
    ],
    methode: [
      "Calcule le centre de chaque classe.",
      "Multiplie chaque centre par l'effectif de la classe, et additionne.",
      "Divise par l'effectif total.",
      T`Classe médiane : calcule $\frac{N}{2}$, cumule les effectifs et repère la classe où le cumul dépasse $\frac{N}{2}$ pour la première fois.`
    ],
    piege: "Pour la moyenne, on ne fait pas la moyenne des centres : chaque centre compte autant de fois que l'effectif de sa classe.",
  },
  exemple: {
    enonce: "Temps de trajet (en min) : [0 ; 10[ : 6 élèves ; [10 ; 20[ : 10 élèves ; [20 ; 40[ : 4 élèves. Calculer le temps moyen et donner la classe médiane.",
    etapes: [
      "Centres : 5 ; 15 ; 30.",
      T`Moyenne : $\frac{6\times5+10\times15+4\times30}{20}=\frac{300}{20}=15$ min.`,
      T`$N=20$, donc $\frac{N}{2}=10$. Cumuls : 6, puis 16. Le cumul dépasse 10 dans $[10\,;20[$ : c'est la classe médiane.`
    ]
  },
  guide(r) {
    const a = r.choix([0, 10, 20]), l = r.choix([10, 20]), eff = [r.ent(2, 9), r.ent(2, 9), r.ent(2, 9)], c = [0, 1, 2].map(i => a + l * i + l / 2), s = sommeT(c.map((x, i) => x * eff[i])), N0 = sommeT(eff), m = Q(s, N0);
    if (!qEst2(m)) return this.guide(r);
    const cl = i => `[${a + l * i}\\,;${a + l * (i + 1)}[`;
    return {
      enonce: T`On veut la moyenne de la série ci-dessous, en supposant les valeurs réparties uniformément dans chaque classe.` + tableau(["Effectif"], [0, 1, 2].map(i => `$${cl(i)}$`), [eff]).replace("<th></th>", "<th>Classe</th>"),
      etapes: [
        { consigne: T`Quel est le centre de la classe $${cl(0)}$ ?`, attendu: N(String(c[0]), "fini", [er(String(a + l), "C'est la borne supérieure. Le centre est le milieu : (a + b)/2.")]), indice: T`$\frac{${a}+${a + l}}{2}$.` },
        { consigne: T`Calcule $${eff.map((e, i) => `${e}\\times${c[i]}`).join("+")}$.`, attendu: N(String(s)), indice: "Effectif × centre pour chaque classe, puis additionne." },
        { consigne: "Quel est l'effectif total ?", attendu: N(String(N0)), indice: "Additionne les effectifs." },
        { consigne: "Donne la moyenne.", attendu: N(texDec(m), "fini", [er(texDec(Q(sommeT(c), 3)), "On ne fait pas la moyenne des centres : il faut pondérer par les effectifs.")]), indice: T`$\frac{${s}}{${N0}}$.` }
      ]
    };
  },
  exos: [
    function centre(r) {
      const a = r.ent(0, 20) * 5, l = r.choix([5, 10, 20, 50]);
      return { enonce: T`Quel est le centre de la classe $[${a}\,;${a + l}[$ ?`, attendu: N(texDec(Q(2 * a + l, 2)), "fini", [er(String(l), "C'est l'amplitude de la classe. Le centre est (a + b)/2.")]), indices: [T`Centre $=\frac{a+b}{2}$.`], correction: T`$\frac{${a}+${a + l}}{2}=${texDec(Q(2 * a + l, 2))}$` };
    },
    function moyenne(r) {
      const a = r.choix([0, 10, 100]), l = r.choix([10, 20]), k = r.ent(3, 4), eff = Array.from({ length: k }, () => r.ent(1, 10)), c = eff.map((e, i) => a + l * i + l / 2), s = sommeT(c.map((x, i) => x * eff[i])), N0 = sommeT(eff), m = Q(s, N0);
      if (!qEst2(m)) return moyenne(r);
      const cl = i => `[${a + l * i}\\,;${a + l * (i + 1)}[`;
      return { enonce: "Calcule la moyenne de cette série (répartition uniforme dans chaque classe)." + tableau(["Effectif"], eff.map((e, i) => `$${cl(i)}$`), [eff]).replace("<th></th>", "<th>Classe</th>"), attendu: N(texDec(m), "fini", [er(texDec(Q(sommeT(c), k)), "On ne fait pas la moyenne des centres : chaque centre compte autant de fois que l'effectif de sa classe.")]), indices: ["Remplace chaque classe par son centre.", `Centres : ${c.join(" ; ")}.`, T`Moyenne $=\frac{${eff.map((e, i) => `${e}\\times${c[i]}`).join("+")}}{${N0}}$.`], correction: T`Somme des produits : $${eff.map((e, i) => `${e}\\times${c[i]}`).join("+")}=${s}$. On divise par l'effectif total : $\bar x=\frac{${s}}{${N0}}=${texDec(m)}$.` };
    },
    function mediane(r) {
      const a = r.choix([0, 10, 150]), l = r.choix([5, 10]), eff = Array.from({ length: 4 }, () => r.ent(2, 12)), N0 = sommeT(eff);
      let cum = 0, i = 0; while ((cum += eff[i]) < N0 / 2) i++;
      if (cum === N0 / 2) return mediane(r);                   // cas limite évité : médiane à la frontière de deux classes
      const cls = eff.map((e, j) => `$[${a + l * j}\\,;${a + l * (j + 1)}[$`);
      return { enonce: "Quelle est la classe médiane de cette série ?" + tableau(["Effectif"], cls, [eff]).replace("<th></th>", "<th>Classe</th>"), attendu: { type: "qcm", choix: cls, valeur: i, erreurs: cls.map((c, j) => ({ valeur: j, msg: j === eff.indexOf(Math.max(...eff)) ? "Ce n'est pas forcément la classe de plus grand effectif : cumule les effectifs." : "Cumule les effectifs jusqu'à dépasser la moitié de l'effectif total." })).filter(e => e.valeur !== i) }, indices: [T`$N=${N0}$, donc $\frac{N}{2}=${texDec(Q(N0, 2))}$.`, "Effectifs cumulés : " + eff.map((e, j) => sommeT(eff.slice(0, j + 1))).join(" ; ") + "."], correction: T`$\frac{N}{2}=${texDec(Q(N0, 2))}$ ; les effectifs cumulés sont ${eff.map((e, j) => sommeT(eff.slice(0, j + 1))).join(" ; ")} : le cumul dépasse $${texDec(Q(N0, 2))}$ dans la classe ${cls[i]}.` };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 1)](r); }
},
/* ===================================================================== 19. Tableaux croisés */
{
  id: "croises", num: 19, titre: "Tableaux croisés et fréquences conditionnelles", court: "Tableaux croisés",
  bo: "Calculer des fréquences conditionnelles et des fréquences marginales ; compléter un tableau croisé.",
  prerequis: ["proportions"],
  fiche: {
    essentiel: [
      "Un tableau croisé répartit une population selon deux caractères. La dernière ligne et la dernière colonne contiennent les totaux.",
      T`<strong>Fréquence marginale</strong> : un total de ligne (ou de colonne) divisé par l'effectif total.`,
      T`<strong>Fréquence conditionnelle</strong> : on se restreint à une ligne (ou une colonne). « Parmi les filles, la fréquence des internes » $=\frac{\text{filles internes}}{\text{filles}}$.`
    ],
    methode: [
      "Complète d'abord les cases manquantes en utilisant les totaux (somme d'une ligne, d'une colonne).",
      "Repère la population de référence : « parmi … », « sachant que … ».",
      "Divise l'effectif de la case par l'effectif de cette population de référence.",
      "Convertis en pourcentage si on le demande."
    ],
    piege: "« La fréquence des internes parmi les filles » et « la fréquence des filles parmi les internes » sont différentes : le dénominateur change.",
  },
  exemple: {
    enonce: "Sur 200 élèves : 120 filles dont 30 internes ; 80 garçons dont 20 internes. Fréquence des internes parmi les filles ? Fréquence des filles parmi les internes ?",
    etapes: [
      T`Parmi les filles : $\frac{30}{120}=0{,}25$, soit 25 %.`,
      T`Internes : $30+20=50$. Parmi les internes, les filles : $\frac{30}{50}=0{,}6$, soit 60 %.`,
      "Les deux fréquences sont différentes : la population de référence n'est pas la même."
    ]
  },
  guide(r) {
    const [a, b, c, d] = [r.ent(5, 30), r.ent(5, 30), r.ent(5, 30), r.ent(5, 30)];
    const t = tableau(["Seconde", "Première", "Total"], ["Demi-pensionnaire", "Externe", "Total"], [[a, b, "?"], [c, d, c + d], [a + c, b + d, a + b + c + d]]);
    return {
      enonce: "On étudie le tableau ci-dessous." + t,
      etapes: [
        { consigne: "Combien y a-t-il d'élèves de seconde ?", attendu: N(String(a + b)), indice: "Complète le total de la ligne « Seconde »." },
        { consigne: "Parmi les élèves de seconde, quelle est la fréquence des demi-pensionnaires (en fraction) ?", attendu: N(texQ(Q(a, a + b)), "fini", [er(texQ(Q(a, a + c)), "Ça, c'est la fréquence des élèves de seconde parmi les demi-pensionnaires."), er(texQ(Q(a, a + b + c + d)), "On se restreint aux élèves de seconde : le dénominateur est " + (a + b) + ".")]), indice: T`$\frac{\text{seconde DP}}{\text{seconde}}$.` },
        { consigne: "Parmi les demi-pensionnaires, quelle est la fréquence des élèves de seconde ?", attendu: N(texQ(Q(a, a + c)), "fini", [er(texQ(Q(a, a + b)), "Cette fois, la population de référence est celle des demi-pensionnaires.")]), indice: T`$\frac{\text{seconde DP}}{\text{DP}}$.` }
      ]
    };
  },
  exos: [
    function conditionnelle(r) {
      const [a, b, c, d] = [r.ent(4, 30), r.ent(4, 30), r.ent(4, 30), r.ent(4, 30)], k = r.ent(0, 2);
      const t = tableau(["Sport", "Pas de sport", "Total"], ["Fille", "Garçon", "Total"], [[a, c, a + c], [b, d, b + d], [a + b, c + d, a + b + c + d]]);
      const q = [["la fréquence des sportifs parmi les filles", Q(a, a + b), [er(texQ(Q(a, a + c)), "Ça, c'est la fréquence des filles parmi les sportifs."), er(texQ(Q(a, a + b + c + d)), "On se restreint aux filles : le dénominateur est le nombre de filles.")]],
        ["la fréquence des filles parmi les sportifs", Q(a, a + c), [er(texQ(Q(a, a + b)), "Ça, c'est la fréquence des sportifs parmi les filles.")]],
        ["la fréquence marginale des garçons", Q(c + d, a + b + c + d), [er(texQ(Q(c + d, a + b)), "Une fréquence marginale se calcule sur l'effectif total.")]]][k];
      const num = k === 2 ? c + d : a, den = k === 0 ? a + b : k === 1 ? a + c : a + b + c + d;
      return { enonce: `Le tableau croise le sexe et la pratique d'un sport en club. Donne ${q[0]} (fraction ou pourcentage).` + t, attendu: N(texQ(q[1]), "fini", q[2]), indices: ["Repère la population de référence.", "Divise l'effectif cherché par l'effectif de cette population."], correction: T`$\frac{${num}}{${den}}${suite(num, den)}$` };
    },
    function completer(r) {
      const [a, b, c, d] = [r.ent(4, 40), r.ent(4, 40), r.ent(4, 40), r.ent(4, 40)];
      const t = tableau(["Interne", "Externe", "Total"], ["Seconde", "Première", "Total"], [[a, "?", a + c], [b, d, b + d], [a + b, c + d, a + b + c + d]]);
      return { enonce: "Complète la case manquante du tableau." + t, attendu: N(String(c), "fini", [er(String(a + c + b + d - a), "Utilise le total de la ligne « Interne ».")]), indices: ["Le total d'une ligne est la somme de ses cases.", `${a} + ? = ${a + c}.`], correction: `${a + c} − ${a} = ${c}.` };
    },
    function pourcent(r) {
      const tot = r.choix([200, 400, 500]), a = r.ent(2, 18) * 10, b = r.ent(2, 18) * 10, f = Q(a, a + b);
      if (!qEst2(f) || a + b >= tot) return pourcent(r);
      return { enonce: `Dans un lycée de ${tot} élèves, ${a + b} prennent le bus, dont ${a} filles. Parmi les élèves qui prennent le bus, quel est le pourcentage de filles ?`, attendu: N(pct(f), "fini", [er(pct(Q(a, tot)), "La population de référence est celle des élèves qui prennent le bus, pas tout le lycée.")], { pourcent: true, suffixe: T`\,\%` }), indices: ["« Parmi les élèves qui prennent le bus » : c'est le dénominateur.", T`$\frac{${a}}{${a + b}}$.`], correction: T`$\frac{${a}}{${a + b}}=${texDec(f)}$, soit $${pct(f)}\,\%$.` };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 2)](r); }
},
/* ===================================================================== 20. Probabilités conditionnelles */
{
  id: "proba-cond", num: 20, titre: "Probabilités conditionnelles et arbres", court: "Probabilités",
  bo: T`Calculer des probabilités conditionnelles à partir d'un tableau croisé ou d'un arbre ; relier $P_A(B)$ et la multiplication le long d'un chemin ; distinguer $P_A(B)$ et $P_B(A)$.`,
  prerequis: ["croises"],
  fiche: {
    essentiel: [
      T`Équiprobabilité : $P(A)=\frac{\text{nombre d'issues favorables}}{\text{nombre d'issues}}$. Contraire : $P(\overline{A})=1-P(A)$.`,
      T`$P_A(B)$ est la probabilité de $B$ <strong>sachant que</strong> $A$ est réalisé. Dans un tableau : $P_A(B)=\frac{\text{effectif de }A\cap B}{\text{effectif de }A}$.`,
      T`Dans un arbre, les branches qui partent de $A$ portent les probabilités sachant $A$ ; on <strong>multiplie</strong> le long d'un chemin : $P(A\cap B)=P(A)\times P_A(B)$.`,
      "La somme des probabilités des branches issues d'un même nœud vaut 1."
    ],
    methode: [
      "Traduis l'énoncé : repère A, B et ce que l'on sait (« sachant que », « parmi »).",
      "Construis l'arbre ou le tableau, complète les branches avec « 1 − … ».",
      T`Pour $P(A\cap B)$ : multiplie les probabilités du chemin.`,
      T`Pour $P_A(B)$ dans un tableau : restreins-toi à la ligne (ou colonne) de $A$.`
    ],
    piege: T`$P_A(B)$ et $P_B(A)$ sont différentes : la probabilité d'être malade sachant que le test est positif n'est pas celle d'avoir un test positif sachant qu'on est malade.`
  },
  exemple: {
    enonce: T`Dans un lycée, 60 % des élèves mangent à la cantine ; parmi eux, 30 % prennent un dessert lacté. On choisit un élève au hasard. On note $C$ « il mange à la cantine » et $D$ « il prend un dessert lacté ». Calculer $P(C\cap D)$.`,
    etapes: [
      T`$P(C)=0{,}6$ et $P_C(D)=0{,}3$.`,
      T`On multiplie le long du chemin $C$ puis $D$ : $P(C\cap D)=0{,}6\times0{,}3$.`,
      T`$P(C\cap D)=0{,}18$.`
    ]
  },
  guide(r) {
    const pA = Q(r.ent(1, 9), 10), pBA = Q(r.ent(1, 9), 10), pBnA = Q(r.ent(1, 9), 10);
    return {
      enonce: T`On lit l'arbre pondéré ci-dessous.` + arbre(pA, pBA, pBnA),
      etapes: [
        { consigne: T`Que vaut $P(A)$ ?`, attendu: N(texDec(pA)), indice: "C'est la branche qui va de la racine à A." },
        { consigne: T`Que vaut $P_A(B)$ ?`, attendu: N(texDec(pBA), "fini", [er(texDec(qSub(Q(1), pBA)), T`C'est la branche de A vers $\overline{B}$ ; on veut celle vers B.`)]), indice: "C'est la branche qui va de A à B." },
        { consigne: T`Calcule $P(A\cap B)$.`, attendu: N(texDec(qMul(pA, pBA)), "fini", [er(texDec(qAdd(pA, pBA)), "Le long d'un chemin, on multiplie.")]), indice: T`$P(A)\times P_A(B)$.` }
      ]
    };
  },
  exos: [
    function chemin(r) {
      const pA = Q(r.ent(1, 9), 10), pBA = Q(r.ent(1, 9), 10), pBnA = Q(r.ent(1, 9), 10), k = r.oui();
      const v = k ? qMul(pA, pBA) : qMul(qSub(Q(1), pA), qSub(Q(1), pBnA));
      return { enonce: (k ? T`D'après l'arbre, calcule $P(A\cap B)$.` : T`D'après l'arbre, calcule $P(\overline{A}\cap\overline{B})$.`) + arbre(pA, pBA, pBnA), attendu: N(texDec(v), "fini", [er(texDec(k ? pBA : qSub(Q(1), pBnA)), "Ça, c'est une probabilité conditionnelle. Pour l'intersection, on multiplie le long du chemin."), er(texDec(k ? qAdd(pA, pBA) : qAdd(qSub(Q(1), pA), qSub(Q(1), pBnA))), "Le long d'un chemin, on multiplie les probabilités.")]), indices: ["Repère le chemin qui mène à l'intersection.", "Multiplie les probabilités de ses deux branches."], correction: k ? T`$P(A\cap B)=${texDec(pA)}\times${texDec(pBA)}=${texDec(v)}$` : T`$P(\overline{A}\cap\overline{B})=${texDec(qSub(Q(1), pA))}\times${texDec(qSub(Q(1), pBnA))}=${texDec(v)}$` };
    },
    function lecture(r) {
      const pA = Q(r.ent(1, 9), 10), pBA = Q(r.ent(1, 9), 10), pBnA = Q(r.ent(1, 9), 10), k = r.oui();
      return { enonce: (k ? T`D'après l'arbre, que vaut $P_A(\overline{B})$ ?` : T`D'après l'arbre, que vaut $P_{\overline{A}}(B)$ ?`) + arbre(pA, pBA, pBnA), attendu: N(texDec(k ? qSub(Q(1), pBA) : pBnA), "fini", [er(texDec(k ? pBA : qSub(Q(1), pBnA)), "Regarde bien la branche demandée : B ou son contraire."), er(texDec(k ? qMul(pA, qSub(Q(1), pBA)) : qMul(qSub(Q(1), pA), pBnA)), "On demande une probabilité conditionnelle : elle se lit directement sur une branche, sans multiplier.")]), indices: ["Une probabilité conditionnelle se lit sur une branche du deuxième niveau.", k ? T`Pars de A, puis suis la branche vers $\overline{B}$.` : T`Pars de $\overline{A}$, puis suis la branche vers B.`], correction: k ? T`$P_A(\overline{B})=1-${texDec(pBA)}=${texDec(qSub(Q(1), pBA))}$` : T`$P_{\overline{A}}(B)=${texDec(pBnA)}$` };
    },
    function tableauCond(r) { const g = FAMILLES.find(f => f.id === "probabilites").gens[3]; return { ...g.f.call(g, r), indices: ["Quelle est la population de référence : tous les élèves, ou seulement une partie ?", "Divise l'effectif qui convient par l'effectif de cette population."] }; },
    function equiprobable(r) { const k = r.ent(0, 2), g = FAMILLES.find(f => f.id === "probabilites").gens[k]; return { ...g.f.call(g, r), indices: k === 0 ? [T`$P(A)+P(\overline{A})=1$`] : ["Compte les issues favorables, puis toutes les issues possibles.", "Probabilité = nombre d'issues favorables ÷ nombre total d'issues."] }; },
    function traduire(r) {
      const p = Q(r.ent(1, 19) * 5, 100), q = Q(r.ent(1, 19) * 5, 100);
      return { enonce: `Dans une population, ${pct(p).replace("{,}", ",")} % des personnes sont vaccinées. Parmi les personnes vaccinées, ${pct(q).replace("{,}", ",")} % ont été malades cet hiver. On choisit une personne au hasard ; V : « elle est vaccinée », M : « elle a été malade ». Quelle est la valeur de $P_V(M)$ (en écriture décimale) ?`, attendu: N(texDec(q), "fini", [er(texDec(qMul(p, q)), T`Ça, c'est $P(V\cap M)$. « Parmi les vaccinés » donne directement $P_V(M)$.`), er(texDec(p), T`Ça, c'est $P(V)$.`)]), indices: ["« Parmi les personnes vaccinées » : c'est une probabilité sachant V.", "Convertis le pourcentage en écriture décimale."], correction: T`« Parmi les vaccinés » : $P_V(M)=${texDec(q)}$.` };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 1)](r); }
}
);

/* ===================================================================== 33. Dispersion */
CAPACITES.push({
  id: "dispersion", num: 33, titre: "Écart type et comparaison de séries", court: "Dispersion",
  bo: "Linéarité de la moyenne ; écart type ; influence sur la moyenne et la médiane de l'ajout ou de la suppression d'une valeur ; décrire les différences entre deux séries à l'aide d'indicateurs.",
  prerequis: ["indicateurs"],
  fiche: {
    essentiel: [
      "L'écart type mesure la dispersion des valeurs autour de la moyenne : plus il est grand, plus les valeurs sont éloignées de la moyenne.",
      "Si on ajoute un même nombre k à toutes les valeurs, la moyenne augmente de k et l'écart type ne change pas.",
      "Si on multiplie toutes les valeurs par un nombre a > 0, la moyenne et l'écart type sont multipliés par a.",
      "Ajouter une valeur très grande fait beaucoup bouger la moyenne, mais peu la médiane : la médiane résiste aux valeurs extrêmes."
    ],
    methode: [
      "Pour une nouvelle moyenne après ajout d'une valeur : calcule la somme totale (moyenne × effectif), ajoute la valeur, divise par le nouvel effectif.",
      "Pour comparer deux séries : compare les moyennes (le niveau), puis les écarts types (la régularité).",
      "La série la plus homogène est celle qui a le plus petit écart type."
    ],
    piege: "Ajouter 2 points à toutes les notes ne change pas l'écart type : les notes sont décalées, mais pas plus dispersées."
  },
  exemple: {
    enonce: "Un élève a 12 de moyenne sur 4 devoirs. Il obtient 17 au cinquième. Quelle est sa nouvelle moyenne ?",
    etapes: [
      T`Somme des 4 premières notes : $12\times4=48$.`,
      T`Nouvelle somme : $48+17=65$, pour 5 notes.`,
      T`Nouvelle moyenne : $\frac{65}{5}=13$.`
    ]
  },
  guide(r) {
    const n = r.ent(3, 6), m = r.ent(8, 14), v = r.ent(5, 20), tot = m * n + v, nm = Q(tot, n + 1);
    if (!qEstDecimal(nm) || v === m) return this.guide(r);
    return {
      enonce: `Une série de ${n} notes a pour moyenne ${m}. On ajoute la note ${v}. On veut la nouvelle moyenne.`,
      etapes: [
        { consigne: `Quelle est la somme des ${n} premières notes ?`, attendu: N(String(m * n), "fini", [er(String(m + n), "La somme est moyenne × effectif.")]), indice: T`$${m}\times${n}$` },
        { consigne: "Quelle est la nouvelle somme ?", attendu: N(String(tot)), indice: `Ajoute ${v}.` },
        { consigne: "Quelle est la nouvelle moyenne ?", attendu: N(texDec(nm), "fini", [er(texQ(Q(tot, n)), `Il y a maintenant ${n + 1} notes.`), er(texQ(Q(m + v, 2)), "On ne fait pas la moyenne de l'ancienne moyenne et de la nouvelle note : les effectifs ne sont pas les mêmes.")]), indice: `Divise par ${n + 1}.` }
      ]
    };
  },
  exos: [
    function ajout(r) {
      const n = r.ent(4, 9), m = r.ent(8, 15), v = r.ent(2, 20), nm = Q(m * n + v, n + 1);
      if (!qEstDecimal(nm) || v === m) return ajout(r);
      return {
        enonce: `La moyenne de ${n} valeurs est ${m}. On ajoute la valeur ${v}. Quelle est la nouvelle moyenne ?`,
        attendu: N(texDec(nm), "fini", [er(texDec(Q(m + v, 2)), "On ne fait pas la moyenne de l'ancienne moyenne et de la nouvelle valeur : il y avait " + n + " valeurs."), er(texDec(Q(m * n + v, n)), `Il y a maintenant ${n + 1} valeurs.`)]),
        indices: [T`Somme : $${m}\times${n}=${m * n}$.`, T`Nouvelle somme : $${m * n + v}$, pour ${n + 1} valeurs.`],
        correction: T`$\frac{${m}\times${n}+${v}}{${n + 1}}=\frac{${m * n + v}}{${n + 1}}=${texDec(nm)}$`
      };
    },
    function lineariteMoyenne(r) {
      const m = Q(r.ent(80, 150), 10), s = Q(r.ent(10, 40), 10), k = r.ent(0, 1), b = r.choix([1, 2, 3]), a = r.choix([2, 3]);
      const q = r.oui();
      if (k === 0) return {
        enonce: T`Une série a pour moyenne $${texDec(m)}$ et pour écart type $${texDec(s)}$. On ajoute ${b} à toutes les valeurs. ${q ? "Quelle est la nouvelle moyenne" : "Quel est le nouvel écart type"} ?`,
        attendu: N(texDec(q ? qAdd(m, Q(b)) : s), "fini", q ? [er(texDec(m), "Toutes les valeurs augmentent de " + b + " : la moyenne aussi.")] : [er(texDec(qAdd(s, Q(b))), "Les valeurs sont toutes décalées de la même quantité : elles ne sont pas plus dispersées, l'écart type ne change pas.")]),
        indices: [q ? "Si toutes les valeurs augmentent de k, la moyenne augmente de k." : "Décaler toutes les valeurs ne change pas leur dispersion."],
        correction: q ? T`$${texDec(m)}+${b}=${texDec(qAdd(m, Q(b)))}$` : T`L'écart type reste $${texDec(s)}$.`
      };
      return {
        enonce: T`Une série a pour moyenne $${texDec(m)}$ et pour écart type $${texDec(s)}$. On multiplie toutes les valeurs par ${a}. ${q ? "Quelle est la nouvelle moyenne" : "Quel est le nouvel écart type"} ?`,
        attendu: N(texDec(qMul(q ? m : s, Q(a))), "fini", q ? [] : [er(texDec(s), "Multiplier toutes les valeurs par " + a + " multiplie aussi les écarts à la moyenne : l'écart type est multiplié par " + a + ".")]),
        indices: ["Multiplier toutes les valeurs par a > 0 multiplie la moyenne et l'écart type par a."],
        correction: T`$${texDec(q ? m : s)}\times${a}=${texDec(qMul(q ? m : s, Q(a)))}$`
      };
    },
    function comparer(r) {
      const m1 = r.ent(10, 13), m2 = m1 + r.choix([-1, 0, 1]), s1 = Q(r.ent(10, 45), 10), s2 = Q(r.ent(10, 45), 10);
      if (qEq(s1, s2)) return comparer(r);
      const bonne = qVal(s1) < qVal(s2) ? "La classe A" : "La classe B";
      return {
        enonce: T`Deux classes ont passé le même contrôle. Classe A : moyenne $${m1}$, écart type $${texDec(s1)}$. Classe B : moyenne $${m2}$, écart type $${texDec(s2)}$. Quelle classe a les résultats les plus homogènes ?`,
        attendu: qcm(r, bonne, [[bonne === "La classe A" ? "La classe B" : "La classe A", "L'homogénéité se lit sur l'écart type : le plus petit écart type indique des notes plus regroupées."], ["On ne peut pas savoir", "L'écart type mesure justement la dispersion : on peut comparer."]]),
        indices: ["Homogène : les notes sont proches les unes des autres.", "Compare les écarts types, pas les moyennes."],
        correction: `L'écart type le plus petit est celui de ${bonne.replace("La", "la")} : ses notes sont plus regroupées autour de la moyenne.`
      };
    },
    function ecartType(r) {
      const m = r.ent(8, 14), d = r.ent(1, 5), n = r.ent(2, 5);
      const vals = [...Array(n).fill(m - d), ...Array(n).fill(m + d)];
      return {
        enonce: `Voici une série : ${r.melange(vals).join(" ; ")}. Sa moyenne est ${m}. Quel est son écart type ?`,
        attendu: N(String(d), "fini", [er(String(d * d), "C'est la variance (moyenne des carrés des écarts) : l'écart type en est la racine carrée."), er(String(2 * d), "Ça, c'est l'étendue (la plus grande valeur moins la plus petite). L'écart type se calcule avec les écarts à la moyenne.")]),
        indices: [`Chaque valeur est à la même distance ${d} de la moyenne.`, "L'écart type est la racine carrée de la moyenne des carrés des écarts."],
        correction: T`Tous les écarts à la moyenne valent $\pm${d}$ : la variance est $${d * d}$ et l'écart type $\sqrt{${d * d}}=${d}$.`
      };
    }
  ],
  flash(r) { return this.exos[r.ent(0, 3)](r); }
});

/* Proportion ayant au plus deux décimales (pratique pour des pourcentages entiers ou à une décimale). */
function qEst2(q) { return qEstDecimal(q) && 100 % q.d === 0 || (qEstDecimal(q) && 1000 % q.d === 0 && q.d <= 200); }
