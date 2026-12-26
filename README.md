# Tremplin — prends de l'élan en maths au lycée

Site statique pour les élèves en difficulté : **évaluer** (test de positionnement), **remédier**
(fiche méthode, exemple résolu, exercice guidé pas à pas, exercices corrigés avec messages ciblés sur
les erreurs classiques), **consolider** (révisions espacées et séries d'automatismes, sur le modèle de la
première partie de l'épreuve anticipée de mathématiques).

Aucun serveur, aucun compte, aucune donnée transmise : la progression reste dans le navigateur de
l'élève, avec sauvegarde par fichier depuis la page Profil. Même famille que Mue, Synapse, Périple et Sésame.

## Contenu : seconde et première spécialité

**Seconde** (programme du BO du 2 avril 2026), cinq domaines : calcul numérique et algébrique ; nombres réels,
arithmétique et formules ; fonctions ; vecteurs et géométrie repérée ; statistiques et probabilités.

**Première spécialité**, cinq domaines, 18 capacités : suites numériques (termes, arithmétiques, géométriques,
sens de variation) ; second degré (discriminant, forme canonique, factorisation, signe) ; dérivation,
exponentielle, trigonométrie ; produit scalaire et géométrie repérée (vecteur normal, cercles) ; probabilités
totales, indépendance et variables aléatoires.

**Maths spécifiques** (1re générale sans spécialité, 8 capacités) et **Première technologique**, STMG comprise
(15 capacités) : programmes du BO du 2 avril 2026, sans discriminant ni terme général hors programme. Ces parcours
partagent des capacités avec la seconde et la spécialité (`js/capacites-premiere-tronc.js`).

**Terminale spécialité** (contenus communs au programme de 2019, en vigueur, et à celui du BO du 2 avril 2026, applicable à la rentrée 2027), six domaines, 16 capacités :
récurrence et limites de suites, limites de fonctions, continuité et TVI, dérivée d'une composée, convexité,
logarithme, fonctions trigonométriques (qui arrivent en terminale), primitives, équations différentielles,
intégrales, géométrie dans l'espace, dénombrement, loi binomiale, sommes de variables aléatoires et concentration
(`js/capacites-terminale-analyse.js`, `js/capacites-terminale-2.js`). **Maths expertes** (programme du BO spécial
n° 8 du 25 juillet 2019, toujours en vigueur), 9 capacités : nombres complexes, arithmétique, graphes et matrices. **Maths complémentaires**,
15 capacités : reprend des capacités de la spécialité et ajoute les lois discrètes (uniforme, géométrique), les lois à densité et l'ajustement exponentiel.
Le moteur accepte les limites (±∞), les nombres complexes (formes algébrique et exponentielle), les n-uplets
et les matrices (saisie en grille), les couples de Bézout, les décompositions en facteurs premiers, n! et (n k).

L'élève choisit son parcours (onglets regroupés par classe : seconde ; première spécialité, maths spécifiques, techno ; terminale spécialité, expertes, complémentaires) ; chaque domaine se présente comme un
parcours illustré, capacité par capacité (`js/presentation.js`).

## Épreuve anticipée de première : sujets blancs d'automatismes

Onglet « Bac 1re » (`js/automatismes.js`) : un générateur de sujets de questions à réponses courtes, au format de
la première partie de l'épreuve anticipée (note de service du 11 septembre 2026, BO spécial n° 4 : 6 points,
sans calculatrice). Réglages : enseignement (spécialité, maths spécifiques, voie technologique), niveau des
automatismes (seconde et première, seconde seulement, première seulement), nombre de questions (5 à 30),
familles d'automatismes (ou tout mélangé), durée. Par défaut : le format des sujets de juin 2026, soit
8 questions en voie générale et 12 en voie technologique, toutes familles, seconde et première mélangées.

Les automatismes suivent les programmes du BO du 2 avril 2026 : la liste de première, identique dans les trois
programmes, à laquelle s'ajoute celle de seconde (« qui doivent être entretenus en classe de première »).
Chaque générateur porte son niveau (`NIVEAUX_GENS`). Huit familles : calcul numérique, calcul algébrique,
proportions et pourcentages, évolutions et variations, fonctions et représentations (courbes, droites),
statistiques (diagrammes, boîtes à moustaches), probabilités (tableaux croisés, arbres), géométrie.
La copie n'est corrigée qu'à la fin ; le dernier résultat figure dans le code envoyé au professeur.

## Automatismes de seconde : séries flash

Onglet « Flash » : des séries de 10 questions sur les automatismes de seconde (générateurs de niveau 2 de
`js/automatismes.js`), corrigées aussitôt, sur un thème choisi (une famille) ou tout mélangé, avec un record
par thème. La page affiche la liste « Automatismes » du programme de seconde, bloc par bloc, et lance une série
sur chaque bloc. Toute la liste est couverte : comparaisons, fractions, puissances, écritures d'un nombre,
ordre de grandeur, vraisemblance, conversions, calcul littéral élémentaire, équations, isoler une variable,
application d'une formule, proportions, évolutions, lecture graphique, équation de courbe, fonctions affines
et linéaires, droite graduée, repérage, périmètres, aires et volumes, Pythagore, Thalès, trigonométrie,
diagrammes (barres, circulaires, courbes), indicateurs, classes, boîtes à moustaches, probabilités.
En fin de série, chaque question manquée est rappelée avec sa réponse et, s'il y a lieu, la capacité à reprendre.

## Diaporama : des nombres impossibles aux nombres complexes

`diaporamas/complexes/index.html`, sur le modèle des diaporamas du portail (un fichier, polices et MathJax dans `diaporamas/commun/`, navigation au clavier,
notes de présentation avec la touche N, figures interactives sur canevas, MathJax) : Cardan (1545), Bombelli (1572),
Descartes, Leibniz, Euler (formule de 1748, notation i), Wessel et Argand (multiplier par i, c'est tourner), Gauss
(théorème fondamental, le nom « nombres complexes »), Hamilton (couples de réels, quaternions), usages actuels
et ensemble de Mandelbrot. Lien depuis les pages des capacités de nombres complexes, la carte Maths expertes de
l'accueil et la section diaporamas du portail.

## Comment ça marche

- `js/moteur.js` : le moteur mathématique. Il lit la réponse de l'élève (LaTeX du clavier mathématique
  ou texte simple), calcule en nombres rationnels exacts et en polynômes, et vérifie l'égalité **et la
  forme** demandée : développée réduite, factorisée (complètement), fraction irréductible, une seule
  puissance, écriture décimale, forme canonique. Une réponse juste mais mal présentée reçoit « Presque » et un conseil.
  Les réponses avec exponentielle, cosinus, sinus ou racine carrée (dérivées, valeurs exactes) sont comparées
  numériquement en plusieurs points (types `fonction` et `reel`) ; une valeur approchée est signalée comme telle.
- `js/capacites*.js` : tout le contenu (`capacites-premiere-*.js` pour la première). Chaque capacité a une fiche, un exemple, un exercice guidé et des
  générateurs d'exercices aléatoires (valeurs tirées au hasard, donc des exercices en nombre illimité).
  Chaque générateur prévoit les **erreurs classiques** (par exemple (a+b)² = a²+b², oubli du changement
  de sens d'une inégalité) : l'élève reçoit alors une explication ciblée et non un simple « faux ».
- `js/saisie.js` : formules et saisie avec [MathLive](https://cortexjs.io/mathlive/) (clavier
  mathématique virtuel sur téléphone et tablette), ensemble de solutions, intervalle à crochets réglables.
- `js/app.js` : les pages élève et la maîtrise de chaque capacité (non évaluée, puis niveaux 0 à 5).
  Trois réussites du premier coup sans indice donnent « Acquis » ; une révision est alors programmée
  à 2 jours, puis 7, puis 21 (« Consolidé »). Un échec en révision ramène la capacité « En cours ».

## Suivi de classe

Dans son profil, l'élève génère un « code pour mon professeur » (préfixe `TRE1`). La page `prof.html`
transforme les codes collés en tableau élèves × capacités, avec plusieurs classes, groupes de besoin
par capacité, export CSV, impression, lien et QR code de classe. Tout reste dans le navigateur.

## Ajouter une capacité

Ajouter un objet dans `CAPACITES` (`js/capacites.js`) avec un `num` nouveau (ne jamais réutiliser ni
changer un numéro : il repère la capacité dans les codes des élèves), puis l'ajouter à un domaine de
`DOMAINES`. Avant de publier :

    node tests/verifier.js

Le test tire des milliers d'exercices et vérifie que chaque bonne réponse est acceptée, que chaque
erreur prévue est bien reconnue, et qu'aucune écriture n'est fautive (« +- », « 1x », « x^1 »…).

## Publication automatique

À chaque envoi sur `main`, `.github/workflows/publier.yml` lance les vérifications puis recopie `main`
sur `gh-pages`. Dans « Settings » puis « Pages », choisir la branche `gh-pages`, dossier `/ (root)`.

## Dépendances

Tout est dans le dépôt : MathLive 0.111.4 (`vendor/mathlive/`, licence MIT) et les polices (`polices/`).
Le site n'appelle aucun service externe et fonctionne hors connexion après une première visite (`sw.js`).

Contact : jean-marc.kraeber@ac-poitiers.fr

## Livret de l'élève et guides (LuaLaTeX)

`tools/livrets.js` produit les documents à partir du contenu du site, qui restent ainsi synchronisés :

    node tools/livrets.js dossier-de-sortie      # puis, dans ce dossier : lualatex (deux passes) sur chaque .tex

- `livret-eleve.tex` (seconde) et `livret-eleve-premiere.tex` (première spécialité) : utilisation du site, fiches, exemples résolus, exercices papier (sans corrigé), automatismes ou sujet blanc ;
- `guide-prise-en-main.tex` : principes, mise en œuvre, espace professeur (publié dans `documents/`) ;
- `guide-enseignant.tex` : tout le contenu, les erreurs repérées, les corrigés, trois sujets blancs corrigés,
  et les questions du jury du Grand oral avec les réponses attendues. Ces réponses ne sont pas dans le dépôt
  (public) : déposer `jury-reponses.json` dans `tools/prive/` (ignoré par git) avant de lancer le script.
  Le guide complet n'est pas publié.

Gabarit : LuaLaTeX + fontspec, aux couleurs du site : Bricolage Grotesque pour les titres, Atkinson Hyperlegible
pour le texte (fichiers dans `tools/polices-tex/`, licence SIL OFL), couverture sur papier crème quadrillé,
encadrés repris de la page « Comprendre ». Pensé pour l'impression en noir et blanc : le texte reste à l'encre,
la terre cuite ne sert qu'aux pastilles, aux filets et aux fonds clairs. Grilles des figures foncées pour la photocopie.
Le script copie polices et captures à côté des `.tex` : le dossier se compile tel quel (Overleaf compris, avec LuaLaTeX).

Les captures d'écran (`tools/captures/`) se refont avec le site servi en local :

    python3 -m http.server 8767 &   python3 tools/captures.py

Remplacer `documents/livret-eleve.pdf`, `documents/livret-eleve-premiere.pdf` et `documents/guide-prise-en-main.pdf` après une mise à jour du contenu.

## Compléments

- **Devoirs** : dans l'espace professeur, « Donner un devoir » fabrique un lien `index.html?devoir=…` et son
  QR code (capacités, date limite, classe facultative). L'élève voit le devoir sur son accueil (`#/devoir`) ;
  son code indique qu'il l'a reçu, et le menu « Afficher » du tableau de classe montre l'avancée de chacun
  (`js/prof-devoirs.js`, `js/parcours.js`, `coderDevoir` dans `js/bilan.js`).
- **Repères de chaque capacité** : objectif (`js/objectifs.js`), durée indicative, prérequis avec leur niveau,
  conseil de revoir d'abord un prérequis fragile.
- **Saisie graphique** : types de réponse `point` et `droite` (placer un point, tracer une droite sur un repère,
  à la souris, au doigt ou au clavier) ; exercices dans `js/capacites-graphiques.js`.
- **Épreuve anticipée, deuxième partie** : exercices de 7 points à questions enchaînées, sans calculatrice
  (`js/problemes.js`, interface `js/epreuve2.js`, route `#/epreuve2`) ; entraînement ou sujet blanc noté sur 14.
- **Bilan imprimable** de l'élève : `#/bilan`, depuis le profil.
- **Exercices longs de terminale** (`js/problemes-terminale.js`, route `#/terminale`, onglet « Terminale » du menu Bac) :
  5 points chacun, calculatrice autorisée, en spécialité, maths complémentaires et maths expertes ; entraînement,
  demi-sujet blanc noté sur 10, version papier. Le menu « Bac » mène directement à cette page quand le parcours
  choisi est de terminale.
- **Espace et trigonométrie** (`js/problemes-espace-trigo.js`) : cinq exercices de bac sur l'espace, trois sur les fonctions
  trigonométriques en terminale, trois de trigonométrie en première. Ils n'entrent pas dans le tirage des sujets imprimés
  dans les livrets (`APRES_LIVRETS`, tools/livrets.js), pour que les livrets déjà distribués restent valables.

