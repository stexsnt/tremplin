// Génère les documents LuaLaTeX de Tremplin à partir du contenu du site (il reste ainsi synchronisé) :
//   livret-eleve.tex          : utilisation du site, fiches, exemples, exercices papier (sans corrigé), un sujet blanc
//   guide-enseignant.tex      : tout le contenu, avec les erreurs repérées, les corrigés et des sujets blancs corrigés
//   guide-prise-en-main.tex   : la partie « mise en œuvre » du guide, sans contenu ni corrigé (publiable)
// Usage : node tools/livrets.js DOSSIER   (puis lualatex dans DOSSIER ; les figures sont converties par rsvg-convert)
// Gabarit : LuaLaTeX avec T1 + lmodern (sans fontspec), impression en noir et blanc : couleurs seulement dans les titres.
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const src = f => fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8");
const M = new Function(src("moteur.js") + src("capacites.js") + src("capacites-fonctions.js") + src("capacites-stats.js") + src("automatismes.js") +
  "; return { CAPACITES, DOMAINES, FAMILLES, PROFILS, NIVEAUX_GENS, Alea, capParId, composerSujet, texIntervalle, texEnsemble, lireSolutions };")();
const { CAPACITES, DOMAINES, FAMILLES, PROFILS, Alea, capParId, composerSujet, texIntervalle, texEnsemble, lireSolutions } = M;
const OUT = path.resolve(process.argv[2] || "livrets"), FIG = path.join(OUT, "figures");
fs.mkdirSync(FIG, { recursive: true });
const SITE = "https://stexsnt.github.io/tremplin/";

/* ---------- Conversion du texte du site vers LaTeX ---------- */
const UNI = [["−", "$-$"], ["⩾", "$\\geqslant$"], ["⩽", "$\\leqslant$"], ["≥", "$\\geqslant$"], ["≤", "$\\leqslant$"], ["→", "$\\to$"], ["×", "$\\times$"], ["÷", "$\\div$"],
  ["π", "$\\pi$"], ["∞", "$\\infty$"], ["≠", "$\\neq$"], ["…", "\\ldots{}"], ["✓", "$\\checkmark$"], ["✗", "$\\times$"], ["²", "\\textsuperscript{2}"], ["³", "\\textsuperscript{3}"],
  ["₁", "$_1$"], ["₃", "$_3$"], ["𝒞f", "$\\mathcal{C}_f$"], ["ℓ", "$\\ell$"], ["€", "\\texteuro{}"], ["\u202f", "\\,"], ["\u00a0", "~"], ["–", "--"], ["—", "---"], ["🎉", ""], ["🏆", ""], ["🔥", ""]];
function texte(t) {          // morceau de texte hors formule
  let s = String(t).replace(/\\/g, "\u0000").replace(/([%&#_])/g, "\\$1").replace(/\u0000/g, "\\textbackslash{}");
  s = s.replace(/<strong>(.*?)<\/strong>/g, "\\textbf{$1}").replace(/<em>(.*?)<\/em>/g, "\\emph{$1}").replace(/<sup>(.*?)<\/sup>/g, "\\textsuperscript{$1}").replace(/<[^>]+>/g, "");
  for (const [a, b] of UNI) s = s.split(a).join(b);
  return s.replace(/'/g, "'");
}
function formuleTex(m) {     // formule : LaTeX déjà, quelques retouches
  return m.replace(/\\text\{([^}]*)\}/g, (_, x) => `\\text{${x.replace(/€/g, "\\texteuro{}").replace(/%/g, "\\%")}}`).replace(/€/g, "\\text{\\texteuro{}}").replace(/π/g, "\\pi ").replace(/ℓ/g, "\\ell ");
}
let nFig = 0;
function convertir(html) {   // HTML du site (texte, $…$, <svg>, <table>) → LaTeX
  const morceaux = [];
  let s = String(html == null ? "" : html);
  s = s.replace(/<svg[\s\S]*?<\/svg>/g, svg => { morceaux.push(figure(svg)); return `\u0001${morceaux.length - 1}\u0001`; });
  s = s.replace(/<table[\s\S]*?<\/table>/g, tab => { morceaux.push(tableauTex(tab)); return `\u0001${morceaux.length - 1}\u0001`; });
  const r = s.split(/(?<!\\)\$/).map((x, i) => i % 2 ? `$${formuleTex(x)}$` : texte(x)).join("");
  return r.replace(/\u0001(\d+)\u0001/g, (_, k) => morceaux[k]);
}
const STYLE_SVG = `<style>text{font-family:"DejaVu Sans",sans-serif;font-size:12px;fill:#000}.g-grille{stroke:#7a7a7a;stroke-width:1}.g-axe{stroke:#000;stroke-width:1.4}.g-fleche{fill:#000}.g-courbe{stroke:#000;stroke-width:2.4;fill:none}.g-aide{stroke:#000;stroke-width:1.2;stroke-dasharray:5 4}.g-nom{font-weight:bold;font-size:13px}.g-boite{stroke:#000;stroke-width:2;fill:none}.g-corps{fill:#e2e2e2}.g-med{stroke:#000;stroke-width:3}.g-barre{fill:#9a9a9a}.g-ev{font-weight:bold;font-size:15px}.g-p{font-weight:bold}.g-point{fill:#000}.tv-cadre{fill:none;stroke:#000;stroke-width:1.2}.tv-fl{stroke:#000;stroke-width:1.5}.tv-t{font-style:italic;font-weight:bold}.tv text{font-size:14px}</style>`;
function figure(svg) {
  const n = ++nFig, f = path.join(FIG, `fig-${n}`);
  const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/), large = vb ? +vb[1] : 300;
  const propre = svg.replace(/<svg ([^>]*?)>/, (m, a) => `<svg xmlns="http://www.w3.org/2000/svg" ${a.replace(/\s(width|role|aria-label|class)="[^"]*"/g, "")}>${STYLE_SVG}`).replace(/<tspan text-decoration="overline">(.*?)<\/tspan>/g, "$1\u0305").replace(/𝒞f/g, "Cf");
  fs.writeFileSync(f + ".svg", propre);
  execFileSync("rsvg-convert", ["-f", "pdf", "-o", f + ".pdf", f + ".svg"]);
  const cm = Math.min(9, Math.max(4.5, large / 42)).toFixed(1);
  return `\n\n\\begin{center}\\includegraphics[width=${cm}cm]{figures/fig-${n}.pdf}\\end{center}\n`;
}
function tableauTex(html) {
  const lignes = [...html.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(m => [...m[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map(c => convertir(c[1])));
  const n = Math.max(...lignes.map(l => l.length));
  return `\n\n\\begin{center}\\renewcommand{\\arraystretch}{1.35}\\begin{tabular}{|${"c|".repeat(n)}}\\hline\n${lignes.map((l, i) => l.map((c, j) => (i === 0 || j === 0) && c ? `\\textbf{${c}}` : c).join(" & ") + " \\\\ \\hline").join("\n")}\n\\end{tabular}\\end{center}\n`;
}
/* Réponse attendue écrite en LaTeX. */
function reponse(att) {
  const pre = att.prefixe ? formuleTex(att.prefixe) : "", suf = att.suffixe ? formuleTex(att.suffixe) : "";
  if (att.type === "intervalle") return `$S=${texIntervalle(att.valeur)}$`;
  if (att.type === "solutions") return `$S=${texEnsemble(lireSolutions(att.valeur, att.lettre || "x"))}$`;
  if (att.type === "qcm") return convertir(att.choix[att.valeur]);
  return `$${pre}${formuleTex(att.valeur)}${suf}$`;
}
const ligneRep = att => att.type === "qcm" ? att.choix.map(c => `$\\square$~${convertir(c)}`).join("\\qquad ") : att.type === "intervalle" ? "$S=$ \\dotfill" : att.type === "solutions" ? "$S=\\{$ \\dotfill $\\}$" : `${att.prefixe ? "$" + formuleTex(att.prefixe) + "$" : "Réponse :"} \\dotfill${att.suffixe ? " $" + formuleTex(att.suffixe) + "$" : ""}`;

/* ---------- Préambule commun ---------- */
const preambule = (titre, sousTitre) => String.raw`\documentclass[11pt,a4paper]{book}
% Tremplin — document généré par tools/livrets.js à partir du contenu du site. Compiler avec LuaLaTeX.
\usepackage[T1]{fontenc}
\usepackage{lmodern}
\usepackage[french]{babel}
\usepackage{amsmath,amssymb}
\usepackage{textcomp}
\usepackage[a4paper,margin=2cm,headheight=14pt]{geometry}
\usepackage{graphicx}
\usepackage{enumitem}
\usepackage{array}
\usepackage{xcolor}
\usepackage[most]{tcolorbox}
\usepackage{fancyhdr}
\usepackage{titlesec}
\usepackage[hidelinks]{hyperref}
\definecolor{elan}{HTML}{F7C6A9}      % orange clair : fond des titres, lisible imprimé en noir et blanc
\definecolor{elanfort}{HTML}{F0642E}
\setlist{itemsep=2pt,topsep=4pt}
\setlength{\parindent}{0pt}
\setlength{\parskip}{4pt}
\titleformat{\chapter}[block]{\normalfont\bfseries\huge}{}{0pt}{\tcbox[colback=elan,colframe=black,boxrule=1pt,arc=3pt,left=10pt,right=10pt,top=6pt,bottom=6pt]}
\titlespacing*{\chapter}{0pt}{-20pt}{18pt}
\titleformat{\section}{\normalfont\bfseries\Large}{}{0pt}{}[\vspace{-6pt}\rule{\linewidth}{1pt}]
\titleformat{\subsection}{\normalfont\bfseries\large}{}{0pt}{}
\newtcolorbox{essentiel}{enhanced,breakable,colback=white,colframe=black,boxrule=1pt,arc=2pt,title={\textbf{L'essentiel}},coltitle=black,colbacktitle=elan,fonttitle=\bfseries}
\newtcolorbox{methode}{enhanced,breakable,colback=white,colframe=black!70,boxrule=.6pt,arc=2pt,title={\textbf{La méthode}},coltitle=black,colbacktitle=black!8,fonttitle=\bfseries}
\newtcolorbox{piege}{enhanced,breakable,colback=white,colframe=black,boxrule=1.2pt,leftrule=4pt,arc=0pt,title={\textbf{Le piège à éviter}},coltitle=black,colbacktitle=white,fonttitle=\bfseries}
\newtcolorbox{exemple}{enhanced,breakable,colback=white,colframe=black!60,boxrule=.6pt,arc=2pt,title={\textbf{Exemple résolu}},coltitle=black,colbacktitle=black!8,fonttitle=\bfseries}
\newtcolorbox{cadre}[1]{enhanced,breakable,colback=white,colframe=black!60,boxrule=.6pt,arc=2pt,title={\textbf{#1}},coltitle=black,colbacktitle=elan!60,fonttitle=\bfseries}
\newcommand{\programme}[1]{\par\noindent\fbox{\textbf{\small Programme}}~{\small #1}\par\medskip}
\pagestyle{fancy}\fancyhf{}
\fancyhead[L]{\small\bfseries Tremplin}\fancyhead[R]{\small ${sousTitre}}
\fancyfoot[C]{\small\thepage}\fancyfoot[R]{\small\url{${SITE}}}
\renewcommand{\headrulewidth}{.4pt}
\begin{document}
\begin{titlepage}\centering
\vspace*{3cm}
{\Huge\bfseries Tremplin\par}\vspace{.4cm}
{\Large Reprendre pied en mathématiques au lycée\par}\vspace{1.2cm}
\tcbox[colback=elan,colframe=black,boxrule=1pt,arc=4pt,left=16pt,right=16pt,top=10pt,bottom=10pt]{\LARGE\bfseries ${titre}}\par\vspace{1.5cm}
{\large Évaluer \quad·\quad Remédier \quad·\quad Consolider\par}\vspace{1cm}
{\large\url{${SITE}}\par}\vfill
{\small Programmes de mathématiques du BO n\textsuperscript{o}~14 du 2 avril 2026 (seconde et première) ;\\ épreuve anticipée : note de service du 11 septembre 2026 (BO spécial n\textsuperscript{o}~4 du 17 septembre 2026).\par}
\end{titlepage}
\tableofcontents
`;

/* ---------- Parties ---------- */
const listeTex = (items, env = "itemize") => `\\begin{${env}}\n${items.map(t => `\\item ${convertir(t)}`).join("\n")}\n\\end{${env}}`;
function fiche(c) {
  return `\\section{${texte(c.titre)}}\\label{cap-${c.id}}\n\\programme{${convertir(c.bo)}}
\\begin{essentiel}\n${listeTex(c.fiche.essentiel)}\n\\end{essentiel}
\\begin{methode}\n${listeTex(c.fiche.methode, "enumerate")}\n\\end{methode}
\\begin{piege}\n${convertir(c.fiche.piege)}\n\\end{piege}
\\begin{exemple}\n${convertir(c.exemple.enonce)}\n${listeTex(c.exemple.etapes, "enumerate")}\n\\end{exemple}\n`;
}
const exercicesDe = (c, n, graine) => { const r = Alea(graine); return Array.from({ length: n }, (_, k) => c.exos[k % c.exos.length](r)); };
function exercicesPapier(c, n, graine, corrige) {
  const ex = exercicesDe(c, n, graine);
  return `\\subsection*{${corrige ? "Exercices papier et corrigés" : "Je m'entraîne sur papier"}}
\\begin{enumerate}[label=\\textbf{\\arabic*.}]
${ex.map(it => `\\item ${convertir(it.enonce)}\\par\\smallskip ${corrige ? `\\textbf{Réponse :} ${reponse(it.attendu)}\\par ${it.correction ? convertir(it.correction) : ""}` : ligneRep(it.attendu)}`).join("\n\\medskip\n")}
\\end{enumerate}\n`;
}
function erreursReperees(c) {      // messages d'erreur distincts produits par les générateurs : ce que le site détecte
  const vus = new Set(), r = Alea(77);
  for (let k = 0; k < 40; k++) c.exos.forEach(g => { const it = g(r); (it.attendu.erreurs || []).forEach(e => { if (e.msg && e.etat !== "juste") vus.add(e.msg); }); });
  const t = [...vus].slice(0, 8);
  return t.length ? `\\begin{cadre}{Erreurs repérées automatiquement (exemples de messages)}\n${listeTex(t)}\n\\end{cadre}\n` : "";
}
function sujet(profil, graine, corrige, niveau = "tous") {
  const P = PROFILS[profil], sj = composerSujet(Alea(graine), profil, P.questions, null, niveau);
  return `\\begin{cadre}{Sujet blanc · ${texte(P.court)} · ${P.questions} questions · ${P.minutes} min · calculatrice interdite}
Aucune justification n'est demandée : écrire seulement le résultat.
\\begin{enumerate}[label=\\textbf{\\arabic*.}]
${sj.map(q => `\\item ${convertir(q.item.enonce)}\\par\\smallskip ${corrige ? `\\textbf{Réponse :} ${reponse(q.item.attendu)}\\par ${convertir(q.item.correction || "")}` : ligneRep(q.item.attendu)}`).join("\n\\medskip\n")}
\\end{enumerate}\n\\end{cadre}\n`;
}
const utiliser = String.raw`\chapter{Utiliser Tremplin}
Tremplin est un site gratuit, sans compte : \url{${SITE}}. Il fonctionne sur ordinateur, tablette et téléphone, et même sans connexion après une première visite. Ta progression reste dans ton navigateur.
\section{Le principe : évaluer, remédier, consolider}
\begin{enumerate}
\item \textbf{Faire le point.} Pour chaque domaine, un test court (une question par capacité) repère ce qui est acquis et ce qui coince. Il n'y a pas de note.
\item \textbf{Travailler une capacité.} Chaque capacité a trois onglets : \textbf{Comprendre} (l'essentiel, la méthode, le piège, un exemple résolu), \textbf{Pas à pas} (un exercice découpé en petites questions) et \textbf{S'entraîner} (des exercices tirés au hasard, en nombre illimité, avec indices et correction).
\item \textbf{Consolider.} Une capacité est \textbf{acquise} après trois réussites de suite du premier coup, sans indice. Elle revient alors en révision après 2 jours, puis 7, puis 21 : réussir ces révisions la rend \textbf{consolidée}. La \textbf{Séance du jour} rassemble tes révisions et les capacités en cours.
\end{enumerate}
\section{Les niveaux d'une capacité}
\begin{center}\renewcommand{\arraystretch}{1.3}\begin{tabular}{|l|p{11cm}|}\hline
\textbf{Non évalué} & Tu n'as pas encore travaillé la capacité.\\\hline
\textbf{À travailler} & Échec au test ou erreurs répétées : commence par l'onglet Comprendre.\\\hline
\textbf{En cours} & Une ou deux réussites du premier coup : continue !\\\hline
\textbf{Acquis} & Trois réussites de suite : une révision est programmée.\\\hline
\textbf{Consolidé} & Les révisions espacées sont réussies.\\\hline
\end{tabular}\end{center}
\section{Écrire ses réponses}
La case réponse est un clavier mathématique. Sur téléphone ou tablette, un clavier spécial s'ouvre quand tu la touches.
\begin{center}\renewcommand{\arraystretch}{1.3}\begin{tabular}{|l|l|}\hline
\textbf{Pour écrire\ldots} & \textbf{Tape\ldots}\\\hline
une fraction $\frac{3}{4}$ & \texttt{3/4} puis la flèche $\to$ pour sortir de la fraction\\\hline
une puissance $x^2$ & \texttt{x\textasciicircum 2} puis $\to$\\\hline
un nombre décimal & \texttt{2,5} ou \texttt{2.5}\\\hline
une multiplication & \texttt{*}\\\hline
$\pi$, $\infty$ & \texttt{pi}, \texttt{oo} (ou les touches du clavier mathématique)\\\hline
plusieurs solutions & sépare-les par un point-virgule : \texttt{3 ; -2}\\\hline
un intervalle & écris les bornes, puis touche les crochets pour les retourner\\\hline
\end{tabular}\end{center}
Si ta réponse est juste mais mal présentée (fraction non simplifiée, expression pas complètement développée\ldots), Tremplin répond « Presque » et t'explique ce qu'il faut finir.
\section{Série flash et épreuve anticipée}
\textbf{Flash} : 10 automatismes de seconde, corrigés aussitôt. \textbf{Bac 1\textsuperscript{re}} : des sujets blancs au format de la première partie de l'épreuve anticipée de mathématiques (questions à réponses courtes, sans calculatrice, 6 points), avec ou sans chronomètre ; la copie est corrigée à la fin.
\section{Envoyer sa progression au professeur}
Dans \textbf{Profil}, indique ton prénom, l'initiale de ton nom et ta classe, puis touche « Code pour mon professeur ». Envoie ce code par l'ENT ou par message. Pense aussi à \textbf{enregistrer ta progression} dans un fichier : si le navigateur est nettoyé, tu pourras la restaurer.
`;
const miseEnOeuvre = String.raw`\chapter{Mise en œuvre}
\section{Ce que fait Tremplin}
Tremplin s'adresse d'abord aux élèves en difficulté. Il ne remplace pas le cours : il permet à chacun de repérer ses manques, de les reprendre au bon niveau et de les ancrer dans la durée.
\begin{itemize}
\item \textbf{Évaluer} : un test de positionnement par domaine, une question par capacité, sans note.
\item \textbf{Remédier} : pour chaque capacité, une fiche (l'essentiel, la méthode, le piège), un exemple résolu dévoilé étape par étape, un exercice guidé découpé en petites questions, et des exercices tirés au hasard. Chaque générateur prévoit les \textbf{erreurs classiques} : l'élève reçoit un message ciblé (par exemple « $(a+b)^2$ n'est pas égal à $a^2+b^2$ : il manque le double produit ») plutôt qu'un simple « faux ».
\item \textbf{Consolider} : trois réussites du premier coup et sans indice valident la capacité ; des révisions sont alors programmées à 2, 7 puis 21 jours (répétition espacée).
\end{itemize}
\section{Correction automatique}
Les réponses sont vérifiées exactement (calcul sur les fractions et les polynômes, sans arrondi), et leur \textbf{forme} est contrôlée : développée et réduite, factorisée complètement, fraction irréductible, une seule puissance, écriture décimale, crochets d'un intervalle. Une valeur juste mais mal présentée reçoit « Presque », avec ce qu'il reste à faire. Les ensembles de solutions et les intervalles ont leur propre zone de saisie.
\section{Conformité aux programmes}
Les capacités suivent le programme de seconde du BO n\textsuperscript{o}~14 du 2 avril 2026 : calcul numérique et algébrique, fonctions, statistiques et probabilités. Comme le précise le programme, le calcul d'une probabilité à l'aide d'une partition de l'univers n'est pas proposé en seconde.

L'onglet \textbf{Bac 1\textsuperscript{re}} suit la note de service du 11 septembre 2026 (BO spécial n\textsuperscript{o}~4) : première partie notée sur 6 points, liste de questions à réponses courtes, sans calculatrice. Les automatismes sont ceux des programmes de première (liste identique en spécialité, en mathématiques spécifiques et en voie technologique), auxquels s'ajoutent ceux de seconde que ces programmes demandent d'entretenir. Par défaut, un sujet reprend le format des sujets de juin 2026 : 8 questions en voie générale, 12 en voie technologique. Le professeur peut choisir le niveau (seconde, première ou les deux), les familles, le nombre de questions et la durée.
\section{En classe}
\begin{itemize}
\item \textbf{En début de chapitre ou d'année} : le test de positionnement d'un domaine (10 minutes environ) donne une carte de la classe.
\item \textbf{En accompagnement personnalisé} : les \textbf{groupes de besoin} de l'espace professeur indiquent, pour chaque capacité, les élèves à faire travailler ; chacun suit l'onglet Comprendre puis Pas à pas, sur téléphone ou en salle informatique.
\item \textbf{En rituel} : la série Flash (5 minutes) ou un sujet blanc d'automatismes.
\item \textbf{Sur papier} : l'onglet Bac 1\textsuperscript{re} propose une \textbf{version papier} : 1 à 4 sujets différents (A, B, C, D) et leurs corrigés, prêts à imprimer, grilles foncées pour la photocopie.
\end{itemize}
\section{L'espace professeur}
Lien « Espace professeur » en bas du site. Les élèves vous envoient leur code (préfixe \texttt{TRE1}) ; vous collez tous les codes reçus, toutes classes mélangées : ils se rangent seuls. Vous obtenez :
\begin{itemize}
\item un tableau élèves $\times$ capacités (niveau de chaque capacité, exercices faits, progrès depuis le code précédent, meilleur score Flash, dernier sujet blanc), filtrable par domaine et triable par colonne ;
\item les \textbf{groupes de besoin} : pour chaque capacité, les élèves « à travailler » et « en cours », les capacités les plus problématiques en premier ;
\item un lien et un QR code de classe (la classe est alors préremplie dans le profil de l'élève), l'export CSV, l'impression du tableau, la sauvegarde des classes dans un fichier.
\end{itemize}
Rien n'est envoyé sur Internet : tout est calculé dans votre navigateur.
`;

/* ---------- Écriture des trois documents ---------- */
function livretEleve() {
  let t = preambule("Livret de l'élève", "Livret de l'élève") + utiliser;
  for (const d of DOMAINES) {
    t += `\\chapter{${texte(d.niveau)} : ${texte(d.titre)}}\n${convertir(d.resume)}\n\n`;
    d.capacites.forEach((id, i) => { const c = capParId(id); t += fiche(c) + exercicesPapier(c, 4, 1000 + c.num * 17, false) + "\\clearpage\n"; });
  }
  t += `\\chapter{Épreuve anticipée : un sujet blanc}\nVoici un sujet au format de la première partie de l'épreuve anticipée. Pour en avoir d'autres, corrigés automatiquement, va dans l'onglet \\textbf{Bac 1\\textsuperscript{re}} du site.\n\n` + sujet("spe", 2027, false);
  return t + "\\end{document}\n";
}
function guideEnseignant() {
  let t = preambule("Guide de l'enseignant", "Guide de l'enseignant") + miseEnOeuvre + utiliser.replace("\\chapter{Utiliser Tremplin}", "\\chapter{Ce que voit l'élève}");
  for (const d of DOMAINES) {
    t += `\\chapter{${texte(d.niveau)} : ${texte(d.titre)}}\n${convertir(d.resume)}\n\n`;
    d.capacites.forEach(id => { const c = capParId(id); t += fiche(c) + erreursReperees(c) + exercicesPapier(c, 4, 1000 + c.num * 17, true) + "\\clearpage\n"; });
  }
  t += `\\chapter{Épreuve anticipée : sujets blancs corrigés}\nTrois sujets au format par défaut, un par enseignement. Le sujet de spécialité est celui du livret de l'élève : son corrigé est ici.\n\n`;
  t += sujet("spe", 2027, true) + "\\clearpage\n" + sujet("spec", 2028, true) + "\\clearpage\n" + sujet("techno", 2029, true);
  t += `\\chapter{Annexe : les automatismes par famille}\n\\begin{center}\\renewcommand{\\arraystretch}{1.3}\\begin{tabular}{|p{4.2cm}|p{8.2cm}|c|c|}\\hline\n\\textbf{Famille} & \\textbf{Contenu} & \\textbf{Seconde} & \\textbf{Première}\\\\\\hline\n` +
    FAMILLES.map(f => `${texte(f.titre)} & ${texte(f.resume)} & ${f.gens.filter(g => g.niv === 2).length} & ${f.gens.filter(g => g.niv === 1).length}\\\\\\hline`).join("\n") +
    `\n\\end{tabular}\\end{center}\nLes nombres indiquent combien de générateurs de questions relèvent de chaque liste d'automatismes.\n`;
  return t + "\\end{document}\n";
}
function priseEnMain() {
  return preambule("Guide de prise en main", "Prise en main") + miseEnOeuvre + utiliser.replace("\\chapter{Utiliser Tremplin}", "\\chapter{Ce que voit l'élève}") +
    `\\chapter{Le contenu}\n\\begin{center}\\renewcommand{\\arraystretch}{1.3}\\begin{tabular}{|p{4cm}|p{11cm}|}\\hline\n` +
    DOMAINES.map(d => `\\textbf{${texte(d.niveau)} : ${texte(d.titre)}} & ${d.capacites.map(id => texte(capParId(id).titre)).join(" ; ")}\\\\\\hline`).join("\n") +
    `\n\\textbf{Première : épreuve anticipée} & Sujets blancs d'automatismes : ${FAMILLES.map(f => texte(f.titre).toLowerCase()).join(", ")}.\\\\\\hline\n\\end{tabular}\\end{center}\nLe guide complet, avec tout le contenu et les corrigés, se demande à \\href{mailto:jean-marc.kraeber@ac-poitiers.fr}{jean-marc.kraeber@ac-poitiers.fr}.\n\\end{document}\n`;
}
const finir = t => t.replace(/œ/g, "\\oe{}").replace(/Œ/g, "\\OE{}").replace(/«\s?/g, "\\og{}").replace(/\s?»/g, "\\fg{}").replace(/·/g, "\\textperiodcentered{}").replace(/°/g, "\\textdegree{}").replace(/±/g, "$\\pm$").replace(/—/g, "---");   // caractères absents ou mal placés dans la police T1 sous LuaLaTeX
fs.writeFileSync(path.join(OUT, "livret-eleve.tex"), finir(livretEleve()));
fs.writeFileSync(path.join(OUT, "guide-enseignant.tex"), finir(guideEnseignant()));
fs.writeFileSync(path.join(OUT, "guide-prise-en-main.tex"), finir(priseEnMain()));
console.log(`Documents écrits dans ${OUT} (${nFig} figures).`);
