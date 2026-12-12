"use strict";
/* Grand oral (#/grandoral) : modalités de la session 2027, construire sa problématique, les dix minutes,
   l'échange, les vingt minutes de préparation, les travers à éviter, et quatre outils d'entraînement :
   atelier de problématique (deux questions, fiche imprimable), chronomètre, questions du jury, auto-évaluation.
   Sources : notes de service du 10 septembre 2026 (BO spécial n° 4 du 17 septembre 2026) et FAQ Eduscol de septembre 2026.
   Le travail de l'élève reste dans ce navigateur (clé à part, il ne touche pas à la progression). */

const CLE_GO = "tremplin.grandoral";
const GO_VIDE = () => ({ q: [{}, {}], coche: [{}, {}], eval: {}, actif: 0 });
function chargerGO() { try { const o = JSON.parse(localStorage.getItem(CLE_GO) || "{}"); const v = GO_VIDE(); return Object.assign(v, o, { q: [Object.assign({}, (o.q || [])[0]), Object.assign({}, (o.q || [])[1])], coche: [Object.assign({}, (o.coche || [])[0]), Object.assign({}, (o.coche || [])[1])] }); } catch (e) { return GO_VIDE(); } }
function sauverGO(g) { try { localStorage.setItem(CLE_GO, JSON.stringify(g)); } catch (e) { /* stockage indisponible : le travail reste affiché */ } }

const GO_SECTIONS = [["go-epreuve", "L'épreuve"], ["go-pb", "Problématique"], ["go-expose", "Les 10 minutes"], ["go-echange", "L'échange"], ["go-prep", "La préparation"], ["go-travers", "Travers à éviter"], ["go-atelier", "Mon atelier"], ["go-entrainer", "S'entraîner"]];

/* Exemples : une première idée, ce qui coince, une problématique qui fonctionne et les notions qu'elle mobilise. */
const GO_EXEMPLES = [
  { avant: "Les probabilités", defaut: "Un thème, pas une question : on ne sait pas quoi démontrer.", apres: "Un test positif signifie-t-il qu'on est malade ?", notions: "probabilités conditionnelles, arbre pondéré, probabilités totales", spe: "Maths, ou transversale maths et SVT" },
  { avant: "Qu'est-ce que la fonction exponentielle ?", defaut: "Question de définition : elle appelle un exposé de cours, pas une argumentation.", apres: "Comment date-t-on un os préhistorique grâce au carbone 14 ?", notions: "équation y′ = ay, fonction exponentielle, logarithme népérien, demi-vie", spe: "Maths, ou transversale maths et physique-chimie" },
  { avant: "Les suites sont-elles utiles en médecine ?", defaut: "Question fermée : la réponse tient en un mot (oui).", apres: "Pourquoi un médicament se prend-il à heure fixe ?", notions: "suite arithmético-géométrique, limite, seuil, algorithme", spe: "Maths, ou transversale maths et SVT" },
  { avant: "Les maths dans la finance", defaut: "Un catalogue : on survole tout, on n'approfondit rien.", apres: "Faut-il rembourser un emprunt le plus vite possible ?", notions: "suites géométriques, somme des termes, comparaison de modèles", spe: "Maths, ou transversale maths et SES" },
  { avant: "L'histoire du calcul intégral", defaut: "Un exposé historique : le jury attend des mathématiques.", apres: "Comment calculer l'aire d'une forme courbe quand aucune formule ne la donne ?", notions: "intégrale, primitive, méthode des rectangles, encadrement", spe: "Maths" },
  { avant: "Le théorème de Fermat et sa vérification par une IA", defaut: "Repose sur l'arithmétique (maths expertes) et tourne vite à l'exposé d'histoire.", apres: "Vérifier une propriété sur un milliard d'exemples suffit-il à la démontrer ?", notions: "raisonnement par récurrence, contre-exemple, suites, programme Python", spe: "Maths, ou transversale maths et NSI" },
  { avant: "Comment fonctionne le chiffrement RSA ?", defaut: "Repose sur l'arithmétique, qui relève des maths expertes : hors du cadre de la spécialité.", apres: "Pourquoi un long mot de passe vaut-il mieux qu'un mot de passe compliqué ?", notions: "dénombrement (k-uplets), croissance exponentielle, logarithme", spe: "Maths, ou transversale maths et NSI" }];

const GO_TRANSVERSALES = [
  ["Physique-chimie", "Combien de temps un café met-il à refroidir ?", "équation différentielle y′ = a(y − T), exponentielle"],
  ["SVT", "Peut-on prévoir le pic d'une épidémie ?", "suites, fonction logistique, dérivée"],
  ["SES", "Comment mesurer les inégalités de revenus d'un pays ?", "intégrale, courbe de Lorenz, indice de Gini"],
  ["NSI", "Pourquoi certains algorithmes de recherche sont-ils incomparablement plus rapides ?", "logarithme, suites, dichotomie"],
  ["HGGSP", "Un sondage de 1 000 personnes peut-il dire ce que pensent 68 millions de Français ?", "loi binomiale, espérance, variance, Bienaymé-Tchebychev"],
  ["SI", "Quelle forme donner à une canette pour utiliser le moins de métal ?", "fonctions, dérivée, optimisation"]];

const GO_TRAVERS = [
  ["Réciter un texte appris par cœur", "Apprends ton plan, tes transitions et ta première phrase ; pour le reste, parle à partir de mots-clés. Un texte récité se voit et se casse au premier trou."],
  ["Lire ta feuille", "Ton support est un appui : quelques mots-clés, une formule, un schéma. Tu le regardes, tu ne le lis pas."],
  ["Choisir un thème au lieu d'une question", "« Les suites » ne se démontre pas. Une problématique appelle une réponse argumentée."],
  ["Faire un exposé de cours ou d'histoire", "Le jury veut te voir raisonner. Une seule notion bien utilisée vaut mieux que trois définitions récitées."],
  ["Bâtir la question sur les maths expertes", "Tu peux citer une notion de maths expertes, mais ta problématique doit reposer sur le programme de spécialité."],
  ["Utiliser une formule que tu ne comprends pas", "Le jury demandera d'où elle vient. Ne garde que ce que tu sais justifier, ou prépare cette justification pour l'échange."],
  ["Employer des mots sans les définir", "« Fonction parabole », « limite », « modèle » : chaque terme technique doit être clair, surtout pour le juré non spécialiste."],
  ["Copier une réponse trouvée en ligne ou produite par une IA", "Le jury vérifie que tu t'es approprié le contenu ; un discours emprunté pénalise tes connaissances et ton argumentation."],
  ["Finir en 5 minutes ou déborder", "Chronomètre tes répétitions : 9 à 10 minutes. Si tu débordes, coupe un exemple, pas la conclusion."],
  ["Oublier de répondre à ta propre question", "Ta conclusion commence par la réponse, en une phrase nette, puis ses limites."],
  ["Ne regarder qu'un seul juré", "Partage ton regard entre les deux : le non-spécialiste évalue aussi tout ton oral."],
  ["Te taire après « je ne sais pas »", "Dis ce que tu sais de proche, propose une piste, raisonne à voix haute : c'est cela que le jury évalue."],
  ["Arriver sans tes deux questions signées", "Sans la feuille conforme, l'épreuve n'a pas lieu : tu es convoqué en septembre, et une deuxième fois sans questions conformes vaut 0."]];

/* Questions que le jury peut poser au deuxième temps (d'après les relances proposées aux jurys de mathématiques).
   Pour chacune : ce que le jury attend, puis un exemple de réponse, toujours sur le même exposé (GO_FIL). */
const GO_FIL = "Un test positif signifie-t-il qu'on est malade ? Une maladie touche 0,5 % de la population ; le test est positif chez 99 % des malades et chez 5 % des personnes saines.";
const GO_PTM = "<em>P</em><sub><em>T</em></sub>(<em>M</em>)";
const GO_JURY = [
  ["Approfondir", "D'où vient la formule que tu as utilisée ? Peux-tu la justifier ?",
    "La retrouver à partir du cours, sans la réciter : dire de quelle définition ou de quelle propriété elle découle, et pourquoi on a le droit de l'utiliser ici.",
    `${GO_PTM} = <em>P</em>(<em>M</em> ∩ <em>T</em>) ÷ <em>P</em>(<em>T</em>) : c'est la définition d'une probabilité conditionnelle. Au numérateur, <em>P</em>(<em>M</em> ∩ <em>T</em>) = 0,005 × 0,99, lu sur l'arbre. Au dénominateur, <em>P</em>(<em>T</em>) vient de la formule des probabilités totales, parce que « malade » et « sain » forment une partition de la population.`],
  ["Approfondir", "Tu as donné le résultat sans le calcul : comment l'as-tu obtenu ?",
    "Refaire le calcul au tableau, étape par étape, en nommant chaque étape. Le jury vérifie que le résultat est bien le tien.",
    `<em>P</em>(<em>T</em>) = 0,005 × 0,99 + 0,995 × 0,05 = 0,004 95 + 0,049 75 = 0,054 7. Puis ${GO_PTM} = 0,004 95 ÷ 0,054 7 ≈ 0,09 : environ 9 % des personnes positives sont malades.`],
  ["Approfondir", "Peux-tu refaire ce raisonnement sur un exemple plus simple ?",
    "Changer de support sans changer de raisonnement : des effectifs ronds, un cas particulier, un dessin. C'est la preuve que tu as compris et pas seulement appliqué.",
    "Sur 10 000 personnes : 50 sont malades et presque toutes ont un test positif, soit environ 50 positifs ; 9 950 sont saines, et 5 % d'entre elles, environ 500, ont aussi un test positif. Sur 550 positifs, 50 seulement sont malades : moins d'un sur dix."],
  ["Approfondir", "Quelle propriété du cours as-tu utilisée à cette étape ?",
    "Nommer précisément la propriété, donner ses conditions d'application, et montrer qu'elles sont remplies.",
    "La formule des probabilités totales. Les événements <em>M</em> (« malade ») et <em>S</em> (« sain ») forment une partition de l'univers : toute personne est soit malade, soit saine, et pas les deux. Donc <em>P</em>(<em>T</em>) = <em>P</em>(<em>M</em> ∩ <em>T</em>) + <em>P</em>(<em>S</em> ∩ <em>T</em>)."],
  ["Approfondir", "Ce résultat est-il toujours vrai, ou seulement sous certaines conditions ?",
    "Distinguer ce qui est démontré en général de ce qui dépend des nombres choisis, et dire de quoi dépend le résultat.",
    "La méthode est générale, mais le « 9 % » dépend de la proportion de malades parmi les personnes testées. Il vaut pour un dépistage de toute la population. Chez des personnes qui consultent parce qu'elles ont des symptômes, la maladie est bien plus fréquente et le résultat change complètement."],
  ["Le modèle", "Pourquoi as-tu choisi ce modèle plutôt qu'un autre ?",
    "Justifier le choix par ce qu'il permet de faire, et citer au moins une autre possibilité.",
    "L'arbre pondéré sépare ce qui vient de la maladie (la prévalence) de ce qui vient du test (ses deux taux de réussite). Un tableau d'effectifs donne le même résultat et parle davantage au public, mais l'arbre conduit à une formule où l'on peut faire varier la prévalence."],
  ["Le modèle", "Quelles sont les limites de ce modèle ? Quand cesse-t-il d'être réaliste ?",
    "Citer des limites concrètes, liées à la situation, et dire ce qu'elles changeraient au résultat.",
    "La prévalence n'est pas la même partout ni à tout âge ; la fiabilité d'un test dépend souvent du stade de la maladie ; et les personnes testées ne sont pas tirées au hasard. Chacune de ces limites modifie la probabilité a priori, donc la conclusion."],
  ["Le modèle", "Que se passe-t-il si l'on double ce paramètre ?",
    "Faire le calcul, ou au moins prévoir le sens de variation, puis commenter : effet proportionnel ou non ?",
    `Avec une prévalence de 1 % au lieu de 0,5 %, ${GO_PTM} = 0,009 9 ÷ 0,059 4 ≈ 17 %. La probabilité presque double, mais ce n'est pas proportionnel : à 2 %, on obtient environ 29 % et non 34 %.`],
  ["Le modèle", "Quelles hypothèses as-tu faites sans les dire ?",
    "Expliciter les hypothèses implicites et dire lesquelles sont discutables.",
    "La personne testée est prise au hasard dans la population ; le test a la même fiabilité pour tout le monde ; et, si l'on refait un test, son résultat ne dépend pas du premier une fois connu l'état de santé. Cette dernière hypothèse est la plus fragile."],
  ["Les représentations", "Comment as-tu construit ce graphique ? Que représente chaque axe ?",
    "Dire ce qui est en abscisse et en ordonnée, avec les unités, d'où viennent les points (formule, tableur, mesures) et pourquoi ce graphique éclaire la question.",
    `En abscisse, la prévalence <em>p</em>, entre 0 et 1 ; en ordonnée, la probabilité d'être malade sachant le test positif, <em>f</em>(<em>p</em>) = 0,99<em>p</em> ÷ (0,94<em>p</em> + 0,05). J'ai tracé cette fonction à la calculatrice : elle montre d'un coup d'œil comment la conclusion dépend de la fréquence de la maladie.`],
  ["Les représentations", "Ton résultat est-il cohérent avec la courbe ? Montre-le.",
    "Placer le point qui correspond à ton calcul, et vérifier un ou deux cas faciles.",
    `Le point d'abscisse 0,005 a pour ordonnée environ 0,09, c'est mon résultat. Les cas extrêmes sont cohérents : <em>f</em>(0) = 0, car personne n'est malade, et <em>f</em>(1) = 1, car tout le monde l'est.`],
  ["Les représentations", "Que lis-tu sur cette partie de la courbe ?",
    "Décrire l'allure (croissance, vitesse, palier) et la traduire en phrase sur la situation.",
    "Près de 0, la courbe monte très vite : la dérivée en 0 vaut 0,99 ÷ 0,05 = 19,8, donc pour une maladie rare <em>f</em>(<em>p</em>) ≈ 19,8 <em>p</em>. Ensuite elle s'infléchit vers 1. Elle dépasse 50 % dès que la prévalence atteint 0,05 ÷ 1,04 ≈ 4,8 %."],
  ["Les définitions", "Qu'entends-tu exactement par « limite » ? Peux-tu le dire sans formule ?",
    "Une définition juste en mots simples, puis un exemple pris dans ton exposé.",
    "Une suite a pour limite ℓ si ses termes deviennent aussi proches de ℓ qu'on le veut, à partir d'un certain rang, et le restent. Dans mon exposé, quand la prévalence tend vers 0, la probabilité d'être malade sachant le test positif tend vers 0 : pour une maladie très rare, presque tous les positifs sont des faux positifs."],
  ["Les définitions", "Quelle est la différence entre une suite géométrique et une suite arithmético-géométrique ?",
    "La question sort de ton sujet : le jury peut interroger sur tout le programme. Il attend les deux définitions, une différence nette et le lien entre les deux.",
    "Géométrique : <em>u</em><sub><em>n</em>+1</sub> = <em>q</em> <em>u</em><sub><em>n</em></sub>, on multiplie toujours par le même nombre. Arithmético-géométrique : <em>u</em><sub><em>n</em>+1</sub> = <em>a</em> <em>u</em><sub><em>n</em></sub> + <em>b</em>, on multiplie puis on ajoute. On se ramène à une suite géométrique en étudiant l'écart à la valeur ℓ = <em>b</em> ÷ (1 − <em>a</em>) : <em>v</em><sub><em>n</em></sub> = <em>u</em><sub><em>n</em></sub> − ℓ est géométrique de raison <em>a</em>."],
  ["Les définitions", "Tu as parlé de probabilité conditionnelle : qu'est-ce qui la distingue d'une probabilité d'intersection ?",
    "Préciser par rapport à quelle population on calcule, puis donner la relation entre les deux.",
    `<em>P</em>(<em>M</em> ∩ <em>T</em>) ≈ 0,5 % : c'est la part de toute la population qui est malade et positive. ${GO_PTM} ≈ 9 % : c'est la part des malades parmi les seuls positifs. On passe de l'une à l'autre par <em>P</em>(<em>M</em> ∩ <em>T</em>) = <em>P</em>(<em>T</em>) × ${GO_PTM}. Et ${GO_PTM}, environ 9 %, n'a rien à voir avec <em>P</em><sub><em>M</em></sub>(<em>T</em>) = 99 % : confondre les deux, c'est précisément l'erreur que dénonce mon exposé.`],
  ["Les méthodes", "Existe-t-il une autre méthode pour arriver à ce résultat ? Laquelle préfères-tu, et pourquoi ?",
    "Présenter une autre méthode, puis comparer avec un critère clair : rapidité, généralité, clarté pour le public.",
    "Le tableau d'effectifs sur 10 000 personnes donne le même résultat sans formule ; c'est celui que je préfère pour convaincre à l'oral. L'arbre et la formule sont plus généraux : ils permettent de faire varier la prévalence et de tracer la courbe."],
  ["Les méthodes", "As-tu utilisé un logiciel, un tableur ou un programme ? Qu'a-t-il apporté ?",
    "Dire honnêtement ce que l'outil a fait et ce que toi tu as fait ; il vérifie ou explore, il ne démontre pas.",
    "Un tableur : une colonne de prévalences de 0,1 % à 20 %, la formule dans la colonne voisine, puis le graphique. Il m'a fait voir le seuil de 50 % vers 5 %, que j'ai ensuite retrouvé par le calcul. J'ai aussi simulé 100 000 personnes avec un programme Python : environ 9 % des positifs étaient malades."],
  ["Les méthodes", "Comment pourrait-on obtenir une valeur approchée si le calcul exact était impossible ?",
    "Proposer une méthode d'approximation du programme (simulation, balayage, dichotomie, méthode des rectangles) et dire comment on en contrôle la précision.",
    "Par simulation : on tire au hasard un grand nombre de personnes, puis on compte les malades parmi les positifs. La loi des grands nombres dit que la fréquence obtenue se rapproche de la probabilité, et l'inégalité de Bienaymé-Tchebychev indique combien de tirages faire pour une précision donnée."],
  ["Les méthodes", "Ton programme a vérifié la propriété sur des milliers de cas : est-ce une démonstration ? Que faudrait-il de plus ?",
    "Distinguer vérifier et démontrer : un nombre fini de cas ne prouve pas une propriété qui porte sur une infinité de cas, alors qu'un seul contre-exemple suffit à la réfuter. Dire quel raisonnement général permettrait de conclure.",
    "Non. Le nombre <em>n</em>² + <em>n</em> + 41 est premier pour tous les entiers de 0 à 39, et pourtant 40² + 40 + 41 = 41². Pour démontrer, il faut un argument valable pour tout <em>n</em>, par exemple une récurrence. Dans mon exposé, la simulation de 100 000 personnes confirmait les 9 %, mais c'est le calcul avec la formule des probabilités totales qui le démontre."],
  ["Prendre du recul", "En quoi as-tu répondu à ta question ? Résume ta réponse en une phrase.",
    "Une phrase nette qui répond à la problématique, éventuellement suivie de sa nuance principale.",
    "Non : pour une maladie rare, un test positif ne signifie pas qu'on est malade, puisqu'environ 9 positifs sur 10 sont des faux positifs ; il fait passer le risque de 0,5 % à 9 % et appelle un second test."],
  ["Prendre du recul", "Ta démarche s'appliquerait-elle à une autre situation ? Laquelle ?",
    "Transposer le raisonnement à une autre situation précise et dire ce qui joue le rôle de chaque élément.",
    "Oui, à tout détecteur d'un événement rare : un filtre anti-spam, un contrôle antidopage, une alarme incendie, la détection de fraude bancaire. Chaque fois, la rareté de l'événement fait que la plupart des alertes sont fausses, même avec un détecteur fiable."],
  ["Prendre du recul", "Qu'est-ce qui t'a le plus surpris en préparant cette question ?",
    "Une réponse sincère et précise, de préférence liée aux mathématiques, qui montre un cheminement.",
    "Qu'un test fiable à 95 % sur les personnes saines se trompe environ neuf fois sur dix quand il annonce un résultat positif. Au début, j'ai moi-même confondu la probabilité d'être positif sachant qu'on est malade et celle d'être malade sachant qu'on est positif."],
  ["Prendre du recul", "Si tu avais une heure de plus, qu'ajouterais-tu ?",
    "Un prolongement réaliste et mathématique, que tu sais au moins esquisser.",
    `L'effet d'un second test. Après un premier test positif, la probabilité d'être malade passe à 9 %. Si un second test est aussi positif, et en le supposant indépendant du premier, elle monte à environ 66 % : 0,99 × 0,09 ÷ (0,99 × 0,09 + 0,05 × 0,91).`],
  ["Le juré curieux", "Peux-tu m'expliquer cela comme à quelqu'un qui n'a pas fait de maths depuis la seconde ?",
    "Changer de registre : une image, des nombres entiers, pas de notation. Le juré non spécialiste évalue ta clarté.",
    "Imaginez une ville de 10 000 habitants que l'on teste tous. Il y a 50 malades, et le test les repère. Mais parmi les 9 950 personnes en bonne santé, le test se trompe 5 fois sur 100 : cela fait 500 fausses alertes. Au total, sur 550 personnes positives, seulement 50 sont malades."],
  ["Le juré curieux", "Pourquoi cette question t'intéresse-t-elle, toi ?",
    "Une raison personnelle et vraie, pas « parce que c'est au programme ». C'est aussi l'occasion de faire le lien avec ton projet.",
    "Un article sur un dépistage m'a surpris : la plupart des personnes rappelées n'étaient pas malades. Je voulais comprendre si c'était une erreur du test ou un effet normal, et c'est un effet normal."],
  ["Le juré curieux", "Où as-tu trouvé tes informations ? Comment sais-tu qu'elles sont fiables ?",
    "Citer des sources précises, dire comment tu les as recoupées, et distinguer les données réelles des valeurs choisies pour illustrer.",
    "Les ordres de grandeur viennent des pages de la Haute Autorité de santé et de Santé publique France sur le dépistage, que j'ai recoupées avec mon manuel. Les nombres de l'exposé sont arrondis pour l'illustration ; je ne prétends pas décrire un test réel précis."],
  ["Le juré curieux", "Est-ce que ce travail a changé ton regard sur les mathématiques ?",
    "Une réponse honnête et argumentée, avec un exemple, plutôt qu'un « oui » de politesse.",
    "Oui : je voyais les probabilités comme des exercices de dés et de boules. Elles m'ont servi ici à comprendre une information de santé, et à repérer une erreur de raisonnement que beaucoup de gens font."],
  ["Le juré curieux", "Ce sujet a-t-il un lien avec ce que tu aimerais faire après le bac ?",
    "Relier la question à ton projet d'orientation de façon concrète, ou dire franchement ce qu'elle t'a appris pour ton choix ; dans la session 2027, cette partie compte davantage.",
    "Je souhaite entrer en formation de soins infirmiers. Les soignants expliquent des résultats d'examens aux patients ; savoir dire qu'un test positif n'est pas un diagnostic, et pourquoi, fait partie du métier."],
  ["Le juré curieux", "Quelqu'un pourrait-il soutenir le contraire de ta conclusion ? Que lui répondrais-tu ?",
    "Reconnaître le cas où l'autre position est juste, le chiffrer si possible, puis préciser le domaine de validité de ta conclusion.",
    `Oui, un médecin qui teste des patients ayant des symptômes : si 30 % d'entre eux sont malades, ${GO_PTM} = 0,297 ÷ 0,332 ≈ 89 %, et un test positif est alors très probablement juste. Ma conclusion vaut pour un dépistage de toute la population, pas pour un diagnostic.`],
  ["Le juré curieux", "On lit parfois qu'une IA a « démontré » un théorème célèbre. Comment saurais-tu si c'est vrai ?",
    "Montrer de l'esprit critique sur la source, puis dire ce qui fait qu'une démonstration est acceptée : elle est publiée et elle se vérifie, par des mathématiciens ou par un logiciel.",
    "Je chercherais l'annonce d'origine plutôt qu'un titre d'article : qui l'affirme, et la démonstration est-elle publiée ? Ensuite, une démonstration se contrôle : des mathématiciens la relisent, ou elle est écrite dans un vérificateur de preuves comme Lean, qui valide chaque étape. Je regarderais aussi ce qui est annoncé exactement : trouver une démonstration nouvelle n'est pas la même chose que traduire dans un tel logiciel une démonstration déjà connue."]];


/* Ce qu'attend le jury, puis l'exemple de réponse sur l'exposé fil rouge. */
const goReponse = ([, , attendu, exemple]) => `<p class="go-attendu">${attendu}</p><p class="go-exemple"><span>Exemple de réponse</span>${exemple}</p>`;

/* Grille indicative (annexe 1 des notes de service), reformulée pour s'auto-évaluer après une répétition. */
const GO_NIVEAUX = ["Très insuffisant", "Insuffisant", "Satisfaisant", "Très satisfaisant"];
const GO_GRILLE = [
  { id: "orale", nom: "Qualité orale", desc: ["Voix peu audible, regard fuyant, posture figée.", "Audible, mais monotone ; les yeux reviennent sans cesse à la feuille.", "Voix claire, regard tourné vers le jury, posture stable.", "Voix posée et nuancée, vraie présence, regard partagé entre les deux jurés."],
    conseil: "Répète debout, devant quelqu'un ou devant ton téléphone qui filme : tu verras où part ton regard et quand ta voix retombe." },
  { id: "continu", nom: "Prise de parole en continu", desc: ["Phrases hachées ou interminables, longs silences.", "Le discours avance, mais le vocabulaire est approximatif.", "Discours fluide, vocabulaire adapté : on a envie d'écouter.", "Débit maîtrisé, vocabulaire précis et riche, engagement visible."],
    conseil: "Fais tes répétitions avec le chronomètre ci-dessus, sur tes seuls mots-clés. Note les mots imprécis et remplace-les par le terme exact." },
  { id: "connaissances", nom: "Connaissances", desc: ["Notions imprécises, même avec de l'aide.", "Tu sais des choses, mais tu peines à les retrouver quand on te questionne.", "Connaissances précises, parfois après une relance du jury.", "Connaissances maîtrisées, utilisées au bon moment et expliquées clairement."],
    conseil: "Pour chaque notion de ton exposé, écris sa définition et un exemple chiffré. Retravaille-les sur Tremplin : elles reviendront à l'échange." },
  { id: "interaction", nom: "Interaction avec le jury", desc: ["Réponses très courtes : le jury porte seul l'échange.", "L'échange démarre, mais tu attends la question suivante.", "Tu réponds, tu réagis, tu te reprends quand le jury t'aide.", "Tu rebondis, tu prends l'initiative, tu t'appuies sur ce que dit le jury."],
    conseil: "Entraîne-toi avec le tirage de questions du jury : une minute par réponse, en reliant chaque fois à ton exposé." },
  { id: "argumentation", nom: "Construction de l'argumentation", desc: ["Discours décousu, sans fil directeur.", "Un début de raisonnement, mais des étapes manquent.", "Une démonstration construite, appuyée sur des arguments précis.", "Tu maîtrises les enjeux ; ton argumentation est personnelle et raisonnée."],
    conseil: "Écris ta réponse à la question en une phrase, puis vérifie que chaque partie du plan y conduit. Ce qui n'y conduit pas peut sortir." }];

/* Analyse d'une problématique : quelques repères automatiques, sans prétendre juger la question (elle n'est pas notée). */
function analyserQuestion(texte) {
  const q = String(texte || "").trim().replace(/\s+/g, " "); if (!q) return [];
  const mots = q.replace(/[?!.,;:«»"()’']/g, " ").split(/\s+/).filter(Boolean), n = mots.length, r = [];
  const nbQ = (q.match(/\?/g) || []).length;
  if (nbQ > 1) r.push(["non", "Tu poses plusieurs questions. Garde la principale : les autres deviendront les étapes de ton plan."]);
  else if (!/\?\s*$/.test(q)) r.push(["att", "Une problématique est une question : termine-la par un point d'interrogation."]);
  if (/^(qu['’]est[- ]ce qu|quelle est la définition|c['’]est quoi)/i.test(q)) r.push(["non", "Question de définition : elle appelle un exposé de cours. Pars plutôt d'une situation où la notion sert à quelque chose."]);
  else if (/^(comment|pourquoi|dans quelle mesure|en quoi|jusqu['’]à quel point|jusqu['’]où|à quelles? conditions?|quel|quelle|quels|quelles|combien|à quoi|de quelle|que |qu['’]|où )/i.test(q)) r.push(["ok", "Question ouverte : elle appelle une explication argumentée."]);
  else if (/^(est[- ]ce qu|y a[- ]t[- ]il|existe[- ]t[- ]il|peut[- ]on|faut[- ]il|doit[- ]on)/i.test(q) || /^\S+(\s\S+){0,5}-(t-)?(il|elle|ils|elles|on)\b/i.test(q)) r.push(["info", "Question en oui ou non : elle fonctionne si ta réponse est nuancée et justifiée (« Non, parce que… »). Sinon, essaie « Dans quelle mesure… » ou « Pourquoi… »."]);
  if (n < 5) r.push(["att", "Très courte : elle ressemble encore à un thème. Précise la situation ou l'enjeu."]);
  else if (n > 24) r.push(["att", `Longue (${n} mots) : le jury doit la comprendre à l'oral du premier coup. Vise 8 à 20 mots.`]);
  else r.push(["ok", `Longueur adaptée (${n} mots) : elle se retient et se dit en une respiration.`]);
  if (/\b(les?|des) (math(ématique)?s)\b/i.test(q) && /\b(dans|et|au service)\b/i.test(q) && n < 10) r.push(["att", "Ressemble à un catalogue (« les maths dans… ») : choisis une seule situation précise."]);
  if (/\b(nombres? complexes?|matrices?|matriciel|congruen\w*|modulo|pgcd|b[ée]zout|nombres? premiers?|rsa|cha[iî]nes? de markov|graphes?)\b/i.test(q)) r.push(["att", "Cette notion relève des maths expertes : elle peut enrichir ton propos, mais ta problématique doit reposer sur le programme de spécialité."]);
  if (/^(la vie|l['’]histoire|qui (était|est|a))/i.test(q)) r.push(["att", "Sujet historique : garde l'histoire pour ton accroche et fais travailler une notion du programme."]);
  return r;
}

const GO_CHAMPS = [
  ["question", "Ma problématique", "Un test positif signifie-t-il qu'on est malade ?", 2],
  ["spe", "Spécialité(s) : la question est adossée à…", "Maths · ou maths et SVT (transversale)", 2],
  ["pourquoi", "Pourquoi j'ai choisi cette question (je le dirai au début)", "Un article sur le dépistage m'a surpris : 9 tests positifs sur 10 étaient des erreurs…", 3],
  ["notions", "Notions du programme que je mobilise", "Probabilités conditionnelles, arbre pondéré, formule des probabilités totales", 2],
  ["p1", "Partie 1", "Construire l'arbre d'un dépistage", 2],
  ["p2", "Partie 2", "Calculer la probabilité d'être malade sachant le test positif", 2],
  ["p3", "Partie 3 (facultative)", "Ce qui change quand la maladie est plus fréquente", 2],
  ["reponse", "Ma réponse en une phrase (le début de ma conclusion)", "Non : quand la maladie est rare, la plupart des tests positifs sont des faux positifs…", 3],
  ["jury", "Les questions du jury que je prépare", "Pourquoi P(M | T) n'est-elle pas égale à P(T | M) ? Que se passe-t-il si on refait un test ?", 3]];
const GO_CRITERES = [
  ["adossee", "Elle s'appuie sur des notions du programme de spécialité (première et terminale)."],
  ["enjeu", "Elle met en lumière un vrai enjeu : elle surprend, fait débat ou sert à décider."],
  ["ouverte", "On ne peut pas y répondre par oui, par non ou par une définition."],
  ["dix", "Je peux y répondre en 10 minutes, avec un plan en deux ou trois parties."],
  ["calcul", "Mon exposé contient au moins un raisonnement ou un calcul que je sais refaire."],
  ["clair", "Un juré qui n'est pas professeur de maths la comprend dès la première écoute."],
  ["perso", "Je sais dire en une minute pourquoi elle m'intéresse."]];

function goTimeline() {
  return `<div class="go-frise" role="img" aria-label="Déroulement : 20 minutes de préparation, puis 10 minutes d'exposé et 10 minutes d'échange avec le jury">
    <div class="go-seg go-seg-prep" style="flex:20"><strong>20 min</strong><span>Préparation</span><small>sur la question choisie par le jury</small></div>
    <div class="go-seg go-seg-exp" style="flex:10"><strong>10 min</strong><span>Exposé</span><small>debout, sans être interrompu</small></div>
    <div class="go-seg go-seg-ech" style="flex:10"><strong>10 min</strong><span>Échange</span><small>le jury approfondit</small></div>
  </div>`;
}

/* Section de l'accueil : déroulement, quatre entrées vers la page, vitrine « de la première idée à la problématique ». */
const GO_ANCRES = { epreuve: "go-epreuve", problematique: "go-pb", expose: "go-expose", echange: "go-echange", preparation: "go-prep", travers: "go-travers", atelier: "go-atelier", entrainer: "go-entrainer" };
function sectionGrandOral() {
  const tuiles = [
    ["epreuve", "Les règles 2027", "Deux questions, 20 minutes de préparation, 10 d'exposé, 10 d'échange, coefficient 8 : ce qui change cette année."],
    ["problematique", "Construire ta problématique", "Une méthode en cinq étapes et six exemples, de la première idée à la question qui fonctionne."],
    ["atelier", "Mon atelier", "Tes deux questions, des repères sur leur formulation, ton plan et une fiche à imprimer."],
    ["entrainer", "S'entraîner", `Un chronomètre qui te dit où tu en es, ${GO_JURY.length} questions de jury avec les réponses attendues, une auto-évaluation sur la grille.`]];
  return `<section class="go-accueil" id="voie-go" aria-labelledby="titre-go">
    <div class="t-tete"><p class="voie-sur">Terminale · Grand oral 2027</p><h2 id="titre-go">Préparer le Grand oral</h2><p>Vingt minutes pour défendre une idée avec ce que tu as appris. Cette année, le temps sur l'orientation disparaît : 10 minutes d'exposé, 10 minutes d'échange avec le jury. La méthode, les conseils, les travers à éviter et de quoi t'entraîner.</p></div>
    <div class="go-acc-grille">
      <div class="go-acc-g">${goTimeline()}
        <div class="go-tuiles">${tuiles.map(([id, t, d]) => `<a class="go-tuile" href="#/grandoral/${id}"><strong>${t}</strong><span>${d}</span></a>`).join("")}</div>
      </div>
      <article class="go-vitrine" aria-live="polite">
        <p class="voie-sur">De la première idée à la problématique</p>
        <div class="go-vit-corps"></div>
        <div class="actions"><button type="button" class="btn secondaire petit" id="go-vit-autre">Un autre exemple</button><span class="muet go-vit-n"></span></div>
      </article>
    </div>
    <div class="actions"><a class="btn" href="#/grandoral">Préparer mon Grand oral</a><a class="btn secondaire" href="#/grandoral/atelier">Écrire mes deux questions</a></div>
  </section>`;
}
function brancherGrandOral(z) {
  const corps = z.querySelector(".go-vit-corps"); if (!corps) return;
  let i = Math.floor(Math.random() * GO_EXEMPLES.length);
  const montrer = () => {
    const e = GO_EXEMPLES[i];
    corps.innerHTML = `<p class="go-avant"><span>Première idée</span>${e.avant}</p><p class="go-defaut">${e.defaut}</p><p class="go-apres"><span>Problématique</span>${e.apres}</p><p class="go-notions"><strong>Notions :</strong> ${e.notions}</p>`;
    z.querySelector(".go-vit-n").textContent = `${i + 1} / ${GO_EXEMPLES.length}`;
    corps.classList.remove("gen-neuf"); void corps.offsetWidth; corps.classList.add("gen-neuf");
  };
  z.querySelector("#go-vit-autre").onclick = () => { i = (i + 1) % GO_EXEMPLES.length; montrer(); };
  montrer();
}

V.grandoral = (z, partie) => {
  const g = chargerGO();
  z.innerHTML = `<div class="etroit go">
    ${typeof navBac === "function" ? navBac(4) : ""}
    <p class="sur-titre">Terminale · voie générale et technologique</p>
    <h1>Préparer le Grand oral</h1>
    <p class="intro">Vingt minutes pour montrer que tu sais défendre une idée avec ce que tu as appris. Voici les règles de la session 2027, une méthode pour construire ta problématique, ce qu'attend le jury et de quoi t'entraîner.</p>
    ${goTimeline()}
    <nav class="go-nav" aria-label="Sections de la page">${GO_SECTIONS.map(([id, t]) => `<button type="button" data-go="${id}">${t}</button>`).join("")}</nav>

    <section id="go-epreuve" class="go-sec">
      <h2>L'épreuve en bref</h2>
      <div class="go-chiffres">
        <div><strong>2</strong><span>questions apportées, le jury en choisit une</span></div>
        <div><strong>20 + 20</strong><span>minutes : préparation, puis épreuve</span></div>
        <div><strong>8</strong><span>coefficient en voie générale (12 en voie technologique), sur 100</span></div>
        <div><strong>2</strong><span>jurés, qui ne sont pas tes professeurs</span></div>
      </div>
      <aside class="go-neuf"><p class="voie-sur">Nouveau en 2027</p>
        <p>Une note de service du 10 septembre 2026 remplace les règles de 2021. <strong>Le troisième temps, consacré au projet d'orientation, disparaît.</strong> L'exposé passe de 5 à <strong>10 minutes</strong> et l'échange garde ses 10 minutes. Le coefficient baisse de 10 à <strong>8</strong> (de 14 à 12 en voie technologique), parce que l'épreuve anticipée de mathématiques entre dans le bac.</p></aside>
      <h3>Avant l'épreuve</h3>
      <ul class="prose">
        <li>Tu prépares <strong>deux questions</strong> avec tes professeurs, seul ou avec d'autres élèves ; le jour de l'épreuve, tu es seul et ta réponse est personnelle.</li>
        <li>En voie générale, les deux questions ne peuvent pas porter sur la même spécialité : une question par spécialité, ou une question sur une spécialité et une transversale, ou deux transversales. En voie technologique, elles s'appuient sur la spécialité où tu as mené ton étude approfondie ou ton projet.</li>
        <li>Chaque question met en lumière un grand enjeu du programme du <strong>cycle terminal</strong> (première et terminale).</li>
        <li>Elles figurent sur une feuille signée par tes professeurs et portant le cachet du lycée. C'est cette feuille que tu remets au jury.</li>
      </ul>
      <h3>Le jour J</h3>
      <ol class="go-etapes">
        <li><strong>Le jury choisit</strong> l'une de tes deux questions, en fonction des spécialités de ses membres. L'un des deux jurés enseigne la spécialité de la question retenue ; l'autre peut venir de n'importe quelle discipline.</li>
        <li><strong>20 minutes de préparation.</strong> Tu organises tes idées et tu peux préparer un support sur papier (plan, mots-clés, schéma). Il n'est pas évalué et le jury ne le garde pas. Calculatrice, téléphone et support préparé pendant l'année sont interdits.</li>
        <li><strong>10 minutes d'exposé, debout.</strong> Tu expliques pourquoi tu as choisi cette question, puis tu la développes et tu y réponds. En principe, le jury ne t'interrompt pas.</li>
        <li><strong>10 minutes d'échange</strong>, assis ou debout. Le jury t'amène à préciser et approfondir ta pensée ; ses questions peuvent porter sur tout le programme du cycle terminal, en lien avec ton exposé. Tu peux utiliser le tableau si tu le souhaites, mais le jury ne te fera pas faire d'exercice.</li>
      </ol>
      <p class="go-alerte"><strong>Attention.</strong> Sans questions, avec une seule question ou avec des questions qui ne respectent pas la règle des deux spécialités, l'épreuve ne peut pas avoir lieu : tu es convoqué à la session de remplacement, et si tu y reviens de nouveau sans questions conformes, ta note est 0.</p>
      <h3>Ce qui est évalué</h3>
      <p class="prose">La note est globale, sans barème par temps. Le jury s'appuie sur une grille indicative qui regarde la qualité orale, la prise de parole en continu, les connaissances, l'interaction et la construction de l'argumentation. <strong>La question elle-même n'est pas notée</strong>, ni sa formulation ni sa pertinence. Mais une question bien construite est ce qui te permet d'argumenter : c'est tout l'objet de la partie suivante.</p>
      <details class="go-plis"><summary>Les options de maths, la langue vivante, les aménagements</summary>
        <ul class="prose">
          <li><strong>Maths expertes :</strong> tu peux t'en servir pour enrichir ton propos, mais ta problématique doit reposer sur le programme de spécialité. Une question bâtie seulement sur les maths expertes te pénalise.</li>
          <li><strong>Maths complémentaires :</strong> c'est une option, pas une spécialité. Tes questions s'adossent à tes deux spécialités de terminale ; les outils mathématiques peuvent servir ton argumentation (en SES, en SVT…) sans porter la question.</li>
          <li><strong>Spécialité de langue (LLCER) :</strong> si tu le choisis, tu peux parler dans la langue jusqu'à 5 minutes par temps.</li>
          <li><strong>Aménagements :</strong> temps majoré, aides techniques, interprète… Le jury en est informé et adapte son évaluation.</li>
        </ul></details>
    </section>

    <section id="go-pb" class="go-sec">
      <h2>Construire ta problématique</h2>
      <p class="prose">Un <strong>thème</strong> est un domaine (« les probabilités »), un <strong>sujet</strong> le précise (« les tests de dépistage »), une <strong>problématique</strong> pose la question que ton exposé va trancher (« Un test positif signifie-t-il qu'on est malade ? »). C'est elle que tu présentes au jury.</p>
      <div class="go-entonnoir" aria-hidden="true"><span>Thème</span><span>Sujet</span><span>Problématique</span></div>
      <ol class="go-methode">
        <li><strong>Pars de ce qui t'intrigue.</strong> Un objet, une situation, un chiffre surprenant, un exercice qui t'a plu, une question qu'on t'a posée. Note ces idées dès la première : il en faut plusieurs pour en garder deux.</li>
        <li><strong>Repère les notions du programme</strong> qui éclairent cette situation, en première et en terminale. Il en faut au moins deux : ce sont elles qui feront ton argumentation.</li>
        <li><strong>Trouve l'enjeu.</strong> Qu'est-ce qui surprend, fait débat, permet de décider ou de prévoir ? Sans enjeu, ton exposé devient un cours.</li>
        <li><strong>Formule une vraie question</strong> : ouverte, courte, compréhensible par le juré non spécialiste. Les débuts qui aident : <em>Comment…</em>, <em>Pourquoi…</em>, <em>Dans quelle mesure…</em>, <em>Peut-on…</em>, <em>Faut-il…</em>, <em>En quoi…</em></li>
        <li><strong>Teste-la.</strong> Peux-tu écrire ta réponse en une phrase, et la justifier en deux ou trois étapes en 10 minutes ? Si non, resserre : un objet plus précis, une situation, un cas.</li>
      </ol>
      <h3>Six premières idées, six problématiques</h3>
      <div class="go-exemples">${GO_EXEMPLES.map(e => `<article class="go-ex">
        <p class="go-avant"><span>Première idée</span>${e.avant}</p>
        <p class="go-defaut">${e.defaut}</p>
        <p class="go-apres"><span>Problématique</span>${e.apres}</p>
        <p class="go-notions"><strong>Notions :</strong> ${e.notions}<br><strong>Adossée à :</strong> ${e.spe}</p>
      </article>`).join("")}</div>
      <h3>Des questions transversales</h3>
      <p class="prose">Une question transversale s'appuie sur tes deux spécialités. Elle est appréciée quand les deux disciplines travaillent vraiment : les maths ne doivent pas se réduire à un calcul de pourcentage.</p>
      <ul class="go-trans">${GO_TRANSVERSALES.map(([s, q, n]) => `<li><span class="go-paire">Maths + ${s}</span><strong>${q}</strong><small>${n}</small></li>`).join("")}</ul>
    </section>

    <section id="go-expose" class="go-sec">
      <h2>Les 10 minutes d'exposé</h2>
      <ol class="go-minutage">
        <li><span class="go-t">0:00</span><div><strong>Accroche et motivation</strong>Une situation, un chiffre, une image qui donne envie d'écouter. Puis pourquoi tu as choisi cette question : la règle te demande de le dire.</div></li>
        <li><span class="go-t">1:30</span><div><strong>Ta question et ton plan</strong>Énonce la problématique lentement, puis annonce tes deux ou trois parties.</div></li>
        <li><span class="go-t">2:00</span><div><strong>Le développement</strong>Une idée par partie, chacune avec sa notion, un exemple chiffré ou un schéma. Une phrase de transition entre les parties.</div></li>
        <li><span class="go-t">8:30</span><div><strong>La conclusion</strong>Commence par la réponse à ta question, en une phrase. Puis ses limites, et une ouverture.</div></li>
      </ol>
      <h3>Des maths à l'oral</h3>
      <ul class="prose">
        <li><strong>Un calcul clé plutôt qu'une démonstration complète.</strong> Montre l'étape qui compte ; garde le détail pour l'échange, où tu pourras aller au tableau.</li>
        <li><strong>Un exemple chiffré simple</strong> rend une formule concrète. Choisis des nombres faciles à suivre de tête.</li>
        <li><strong>Définis chaque terme technique</strong> d'une phrase, sans formule. Le juré non spécialiste doit suivre ton raisonnement.</li>
        <li><strong>Dis les hypothèses de ton modèle et ses limites :</strong> c'est souvent la première question du jury.</li>
        <li><strong>Prépare un schéma, une courbe ou un arbre</strong> sur ton support, assez grand pour être montré de loin.</li>
      </ul>
    </section>

    <section id="go-echange" class="go-sec">
      <h2>Les 10 minutes d'échange</h2>
      <p class="prose">L'échange n'est pas une interrogation de cours : c'est un entretien argumentatif. Le juré de mathématiques vérifie que tu maîtrises ce que tu as dit ; l'autre juré joue le curieux qui cherche à comprendre et à se laisser convaincre.</p>
      <ul class="go-attitudes">
        <li><strong>Écoute la question jusqu'au bout.</strong> Si besoin, reformule-la : « Si je comprends bien, vous me demandez… »</li>
        <li><strong>Prends trois secondes avant de répondre.</strong> C'est normal, et cela se voit comme de la réflexion.</li>
        <li><strong>Réponds d'abord, développe ensuite.</strong> Une phrase de réponse, puis la justification.</li>
        <li><strong>Relie à ton exposé.</strong> « C'est ce que je montrais dans ma deuxième partie… »</li>
        <li><strong>Si tu ne sais pas, dis-le simplement.</strong> Puis propose ce que tu sais de proche, ou une piste de raisonnement.</li>
        <li><strong>Une objection n'est pas un piège.</strong> Discute-la : la reconnaître et la nuancer vaut mieux que de la nier.</li>
      </ul>
      <p class="prose">Tu trouveras plus bas un tirage de questions que posent les jurys, pour t'entraîner à voix haute.</p>
    </section>

    <section id="go-prep" class="go-sec">
      <h2>Les 20 minutes de préparation</h2>
      <ol class="go-minutage">
        <li><span class="go-t">0 à 2 min</span><div><strong>Respire, relis la question</strong>Écris en haut de ta feuille ta première phrase et ta réponse finale : ce sont les deux moments qui comptent le plus.</div></li>
        <li><span class="go-t">2 à 12 min</span><div><strong>Ton support</strong>Le plan en blocs numérotés, des mots-clés (pas de phrases), la formule ou le schéma qui sert de pivot.</div></li>
        <li><span class="go-t">12 à 17 min</span><div><strong>Le minutage et l'échange</strong>Note dans la marge où tu dois en être à 2, 5 et 8 minutes. Prévois deux ou trois questions du jury et leur réponse.</div></li>
        <li><span class="go-t">17 à 20 min</span><div><strong>Répète ton début</strong>À voix basse : ton accroche et la phrase de ta question. Bien démarrer installe tout le reste.</div></li>
      </ol>
      <p class="prose">Un bon support tient sur une feuille, se lit d'un coup d'œil et ne contient aucune phrase complète : si tu as écrit des phrases, tu les liras.</p>
    </section>

    <section id="go-travers" class="go-sec">
      <h2>Les travers à éviter</h2>
      <ul class="go-travers">${GO_TRAVERS.map(([a, b]) => `<li><p class="go-tr-non">${a}</p><p class="go-tr-oui">${b}</p></li>`).join("")}</ul>
    </section>

    <section id="go-atelier" class="go-sec">
      <h2>Mon atelier : mes deux questions</h2>
      <p class="prose">Prépare ici tes deux problématiques. Tremplin relève quelques repères sur la formulation ; tes professeurs restent ceux qui valident tes questions. Ton travail reste dans ce navigateur, et tu peux l'imprimer.</p>
      <div class="go-qchoix" role="tablist" aria-label="Mes questions">${[0, 1].map(i => `<button type="button" role="tab" data-qi="${i}" aria-selected="${g.actif === i}">Question ${i + 1}<small></small></button>`).join("")}</div>
      <div class="go-atelier" id="go-form"></div>
      <div class="actions"><button type="button" class="btn" id="go-imprimer">Imprimer ma fiche</button><button type="button" class="btn lien" id="go-vider">Effacer cette question</button></div>
    </section>

    <section id="go-entrainer" class="go-sec">
      <h2>S'entraîner</h2>
      <div class="go-outils">
        <article class="go-outil" id="go-chrono">
          <h3>Chronomètre</h3>
          <div class="go-modes" role="group" aria-label="Temps à chronométrer"><button type="button" data-mode="expose" aria-pressed="true">Exposé · 10 min</button><button type="button" data-mode="echange" aria-pressed="false">Échange · 10 min</button><button type="button" data-mode="prep" aria-pressed="false">Préparation · 20 min</button></div>
          <p class="go-cadran" aria-live="off"><span id="go-temps">10:00</span></p>
          <div class="go-barre"><span id="go-avance"></span></div>
          <p class="go-repere" id="go-repere" aria-live="polite">Lance le chronomètre et parle à voix haute, debout.</p>
          <div class="actions"><button type="button" class="btn" id="go-lancer">Démarrer</button><button type="button" class="btn secondaire" id="go-zero">Remettre à zéro</button></div>
        </article>
        <article class="go-outil go-jury" id="go-jury">
          <h3>Questions du jury</h3>
          <p class="muet">Tire une question, réponds à voix haute en moins d'une minute en la reliant à ton exposé, puis compare avec ce qu'attend le jury.</p>
          <div class="go-carte-q" id="go-q" aria-live="polite"><span class="go-cat">Prêt ?</span><p>${GO_JURY.length} questions de jurys, de l'approfondissement mathématique à la curiosité du non-spécialiste.</p></div>
          <details class="go-rep" id="go-rep" hidden><summary>Ce qu'attend le jury</summary><div id="go-rep-corps"></div></details>
          <div class="actions"><button type="button" class="btn" id="go-tirer">Tirer une question</button><span class="muet" id="go-compte"></span></div>
        </article>
      </div>
      <details class="go-toutes">
        <summary>Les ${GO_JURY.length} questions, avec ce qu'attend le jury</summary>
        <p class="muet">Les exemples de réponse portent tous sur le même exposé : <em>${GO_FIL}</em> Pour ta question, garde la démarche et remplace les exemples par les tiens.</p>
        ${[...new Set(GO_JURY.map(([c]) => c))].map(cat => `<h4>${cat}</h4><ol>${GO_JURY.filter(([c]) => c === cat).map(j => `<li><p class="go-tq">${j[1]}</p>${goReponse(j)}</li>`).join("")}</ol>`).join("")}
      </details>
      <h3>Après une répétition : où en es-tu ?</h3>
      <p class="prose">Fais-toi écouter par quelqu'un, ou filme-toi, puis situe-toi sur chaque critère de la grille du jury.</p>
      <div class="go-grille" id="go-grille">${GO_GRILLE.map(c => `<fieldset class="go-crit"><legend>${c.nom}</legend><div class="go-niv">${c.desc.map((d, i) => `<label><input type="radio" name="go-${c.id}" value="${i}" ${g.eval[c.id] === i ? "checked" : ""}><span><strong>${GO_NIVEAUX[i]}</strong>${d}</span></label>`).join("")}</div></fieldset>`).join("")}</div>
      <div class="go-bilan" id="go-bilan" aria-live="polite"></div>
      <h3>Un calendrier pour s'y prendre tôt</h3>
      <ol class="go-calendrier">
        <li><strong>En première</strong><span>Note les sujets qui t'intriguent, en maths comme dans ton autre spécialité.</span></li>
        <li><strong>Septembre à décembre</strong><span>Choisis tes thèmes, parles-en à tes professeurs, cherche l'enjeu de chacun.</span></li>
        <li><strong>Janvier à mars</strong><span>Formule tes deux problématiques, rassemble tes sources, construis ton plan.</span></li>
        <li><strong>Avril et mai</strong><span>Répète chaque question au chronomètre, devant des camarades ou ta famille.</span></li>
        <li><strong>Juin</strong><span>Dernières simulations, et vérifie que ta feuille est signée et tamponnée.</span></li>
      </ol>
    </section>

    <footer class="go-sources">
      <p><strong>Sources :</strong> notes de service du 10 septembre 2026 sur le Grand oral du <a href="https://www.education.gouv.fr/bo/2026/Special4/MENE2622694N" target="_blank" rel="noopener">baccalauréat général</a> et du <a href="https://www.education.gouv.fr/bo/2026/Special4/MENE2622701N" target="_blank" rel="noopener">baccalauréat technologique</a> (BO spécial n° 4 du 17 septembre 2026), applicables à partir de la session 2027 ; <a href="https://eduscol.education.gouv.fr/sites/default/files/document/faq-grand-oral-129790.pdf" target="_blank" rel="noopener">foire aux questions Eduscol</a> de septembre 2026. En cas de doute, ce sont ces textes et ton lycée qui font foi.</p>
      <div class="actions"><a class="btn secondaire" href="#/terminale">Exercices de bac de terminale</a><a class="btn lien" href="#/carte">Ma carte</a></div>
    </footer>
  </div>
  <div class="go-fiche" id="go-fiche" aria-hidden="true"></div>`;

  /* Navigation interne : des boutons, car le # de l'adresse sert déjà au routeur. */
  const doux = () => matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  if (GO_ANCRES[partie]) requestAnimationFrame(() => { const s = document.getElementById(GO_ANCRES[partie]); if (s) { s.scrollIntoView({ block: "start" }); const h = s.querySelector("h2"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); } } });
  z.querySelectorAll("[data-go]").forEach(b => b.onclick = () => { const s = document.getElementById(b.dataset.go); s.scrollIntoView({ behavior: doux(), block: "start" }); const h = s.querySelector("h2"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); } });

  /* Atelier */
  const form = $("#go-form", z);
  const etatChamp = q => GO_CHAMPS.filter(([k]) => k !== "p3" && String(q[k] || "").trim()).length;
  const majOnglets = () => z.querySelectorAll("[data-qi]").forEach(b => { const i = +b.dataset.qi, q = g.q[i]; b.setAttribute("aria-selected", g.actif === i); b.querySelector("small").textContent = q.question ? ` · ${etatChamp(q)}/${GO_CHAMPS.length - 1}` : " · à écrire"; });
  const analyse = () => {
    const r = analyserQuestion(g.q[g.actif].question), boite = $("#go-analyse", z); if (!boite) return;
    boite.innerHTML = r.length ? `<ul>${r.map(([e, t]) => `<li class="go-${e}">${t}</li>`).join("")}</ul>` : `<p class="muet">Écris ta question : des repères s'afficheront ici.</p>`;
  };
  const dessinerForm = () => {
    const q = g.q[g.actif], c = g.coche[g.actif];
    form.innerHTML = GO_CHAMPS.map(([k, lab, ex, l]) => `<label class="go-champ${k === "question" ? " go-champ-q" : ""}"><span>${lab}</span><textarea data-k="${k}" rows="${l}" placeholder="${esc("Exemple : " + ex)}">${esc(q[k] || "")}</textarea></label>${k === "question" ? `<div class="go-analyse" id="go-analyse"></div>` : ""}`).join("")
      + `<fieldset class="go-check"><legend>Ma question passe-t-elle le test ?</legend>${GO_CRITERES.map(([k, t]) => `<label class="case"><input type="checkbox" data-c="${k}" ${c[k] ? "checked" : ""}> <span>${t}</span></label>`).join("")}<p class="muet" id="go-score"></p></fieldset>`;
    form.querySelectorAll("textarea").forEach(t => t.oninput = () => { q[t.dataset.k] = t.value; sauverGO(g); majOnglets(); if (t.dataset.k === "question") analyse(); });
    form.querySelectorAll("[data-c]").forEach(x => x.onchange = () => { c[x.dataset.c] = x.checked; sauverGO(g); score(); });
    const score = () => { const n = GO_CRITERES.filter(([k]) => c[k]).length; $("#go-score", z).textContent = n === GO_CRITERES.length ? "Les sept critères sont cochés : soumets ta question à tes professeurs." : `${n} critère${n > 1 ? "s" : ""} sur ${GO_CRITERES.length}.`; };
    score(); analyse(); majOnglets();
  };
  z.querySelectorAll("[data-qi]").forEach(b => b.onclick = () => { g.actif = +b.dataset.qi; sauverGO(g); dessinerForm(); });
  dessinerForm();
  $("#go-vider", z).onclick = ev => {
    const b = ev.currentTarget; if (!b.dataset.sur) { b.dataset.sur = "1"; b.textContent = `Confirmer : effacer la question ${g.actif + 1}`; return; }
    delete b.dataset.sur; b.textContent = "Effacer cette question"; g.q[g.actif] = {}; g.coche[g.actif] = {}; sauverGO(g); dessinerForm();
  };
  $("#go-imprimer", z).onclick = () => {
    const bloc = (q, i) => `<section class="gf-q"><h2>Question ${i + 1}${q.spe ? ` <small>· ${esc(q.spe)}</small>` : ""}</h2><p class="gf-pb">${esc(q.question || "…")}</p>
      ${[["pourquoi", "Pourquoi cette question"], ["notions", "Notions mobilisées"], ["p1", "Partie 1"], ["p2", "Partie 2"], ["p3", "Partie 3"], ["reponse", "Ma réponse"], ["jury", "Questions du jury à préparer"]].filter(([k]) => k !== "p3" || q.p3).map(([k, t]) => `<div class="gf-l"><strong>${t}</strong><p>${esc(q[k] || "").replace(/\n/g, "<br>") || "&nbsp;"}</p></div>`).join("")}</section>`;
    $("#go-fiche", z).innerHTML = `<h1>Mon Grand oral${S.pseudo ? ` · ${esc(S.pseudo)}` : ""}</h1><p class="gf-rappel">20 min de préparation · 10 min d'exposé debout (commencer par pourquoi j'ai choisi la question) · 10 min d'échange</p>${g.q.map(bloc).join("")}`;
    document.body.classList.add("impression-go");
    const fin = () => { document.body.classList.remove("impression-go"); window.removeEventListener("afterprint", fin); };
    window.addEventListener("afterprint", fin); window.print(); setTimeout(fin, 1500);
  };

  /* Chronomètre : repères pendant l'exposé ; s'arrête seul si l'on quitte la page. */
  const MODES = { expose: { duree: 600, reperes: [[90, "Tu as dit pourquoi tu as choisi cette question ?"], [120, "Ta question est posée, ton plan annoncé ?"], [300, "Mi-parcours : tu entames ta deuxième partie ?"], [510, "Il reste 1 min 30 : pense à conclure."], [600, "Temps écoulé : le jury passe à l'échange."]], debut: "Commence par ton accroche." },
    echange: { duree: 600, reperes: [[300, "Mi-temps de l'échange."], [600, "Fin de l'épreuve."]], debut: "Tire des questions du jury à côté et réponds-y." },
    prep: { duree: 1200, reperes: [[120, "Ta première phrase et ta réponse finale sont écrites ?"], [720, "Ton support est prêt ? Passe au minutage et aux questions du jury."], [1020, "Répète ton début à voix basse."], [1200, "La préparation est terminée."]], debut: "Relis la question et respire." } };
  let mode = "expose", ecoule = 0, depart = null, minuteur = null, vu = 0;
  const cadran = $("#go-temps", z);
  const courant = () => Math.min(MODES[mode].duree, ecoule + (depart !== null ? (Date.now() - depart) / 1000 : 0));
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const afficher = () => {
    const m = MODES[mode], t = courant();
    cadran.textContent = mmss(Math.ceil(m.duree - t)); $("#go-avance", z).style.width = `${100 * t / m.duree}%`;
    $("#go-chrono", z).classList.toggle("go-fin", mode === "expose" && t >= m.duree - 90);
    const passes = m.reperes.filter(([s]) => t >= s);
    if (passes.length > vu) { vu = passes.length; $("#go-repere", z).textContent = passes[passes.length - 1][1]; try { if (depart !== null && navigator.vibrate) navigator.vibrate(200); } catch (e) { /* rien */ } }
  };
  const arreter = () => { clearInterval(minuteur); minuteur = null; ecoule = courant(); depart = null; $("#go-lancer", z).textContent = ecoule > 0 && ecoule < MODES[mode].duree ? "Reprendre" : "Démarrer"; };
  const tic = () => {
    if (!cadran.isConnected) { clearInterval(minuteur); return; }    // on a quitté la page
    afficher();
    if (courant() >= MODES[mode].duree) arreter();
  };
  const zero = () => { clearInterval(minuteur); minuteur = null; depart = null; ecoule = 0; vu = 0; $("#go-repere", z).textContent = MODES[mode].debut; $("#go-lancer", z).textContent = "Démarrer"; afficher(); };
  $("#go-lancer", z).onclick = () => {
    if (minuteur) return arreter();
    if (ecoule >= MODES[mode].duree) zero();
    depart = Date.now(); minuteur = setInterval(tic, 250); $("#go-lancer", z).textContent = "Pause";
  };
  $("#go-zero", z).onclick = zero;
  z.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => { mode = b.dataset.mode; z.querySelectorAll("[data-mode]").forEach(x => x.setAttribute("aria-pressed", x === b)); zero(); });
  zero();

  /* Questions du jury : tirage sans répétition jusqu'à épuisement. */
  let pioche = [], tirees = 0;
  $("#go-tirer", z).onclick = () => {
    if (!pioche.length) pioche = GO_JURY.map((_, i) => i).sort(() => Math.random() - .5);
    const j = GO_JURY[pioche.pop()], [cat, q] = j; tirees++;
    const rep = $("#go-rep", z); rep.open = false; rep.hidden = false; $("#go-rep-corps", z).innerHTML = goReponse(j);
    const c = $("#go-q", z); c.innerHTML = `<span class="go-cat">${cat}</span><p>${q}</p>`; c.classList.remove("gen-neuf"); void c.offsetWidth; c.classList.add("gen-neuf");
    $("#go-tirer", z).textContent = "Question suivante"; $("#go-compte", z).textContent = `${tirees} question${tirees > 1 ? "s" : ""} travaillée${tirees > 1 ? "s" : ""}`;
  };

  /* Auto-évaluation */
  const bilan = () => {
    const faits = GO_GRILLE.filter(c => typeof g.eval[c.id] === "number"), b = $("#go-bilan", z);
    if (!faits.length) { b.innerHTML = ""; return; }
    const min = Math.min(...faits.map(c => g.eval[c.id])), max = Math.max(...faits.map(c => g.eval[c.id]));
    const fort = faits.filter(c => g.eval[c.id] === max && max >= 2), faible = faits.filter(c => g.eval[c.id] === min && min <= 2);
    b.innerHTML = `${fort.length ? `<p><strong>Tes appuis :</strong> ${fort.map(c => c.nom.toLowerCase()).join(", ")}.</p>` : ""}
      ${faible.length && min < 3 ? `<p><strong>À travailler en priorité :</strong> ${faible[0].nom.toLowerCase()}. ${faible[0].conseil}</p>` : `<p>Très satisfaisant partout où tu t'es évalué : refais l'exercice sur ton autre question.</p>`}
      ${faits.length < GO_GRILLE.length ? `<p class="muet">${GO_GRILLE.length - faits.length} critère${GO_GRILLE.length - faits.length > 1 ? "s" : ""} pas encore évalué${GO_GRILLE.length - faits.length > 1 ? "s" : ""}.</p>` : ""}`;
  };
  z.querySelectorAll("#go-grille input").forEach(i => i.onchange = () => { g.eval[i.name.slice(3)] = +i.value; sauverGO(g); bilan(); });
  bilan();
};

/* Depuis la page des exercices de terminale, un lien vers le Grand oral. */
{
  const terminaleAvant = V.terminale;
  V.terminale = (z, id) => {
    terminaleAvant(z, id);
    const b = !id && z.querySelector(".bloc-sujet2"); if (!b) return;
    b.insertAdjacentHTML("afterend", `<a class="go-lien go-lien-t" href="#/grandoral"><span class="go-lien-sur">Et l'autre épreuve de juin</span><strong>Préparer le Grand oral</strong><span>Règles de la session 2027, construire ta problématique, s'entraîner au chronomètre.</span><span class="ex-go" aria-hidden="true">→</span></a>`);
  };
}
