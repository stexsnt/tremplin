// Génère les documents LuaLaTeX de Tremplin à partir du contenu du site (il reste ainsi synchronisé) :
//   livret-eleve.tex          : seconde — utilisation du site, fiches, exemples, exercices papier (sans corrigé), automatismes
//   livret-eleve-premiere.tex : première spécialité — mêmes rubriques, et un sujet blanc d'automatismes
//   guide-enseignant.tex      : tout le contenu, avec les erreurs repérées, les corrigés et des sujets blancs corrigés
//   guide-prise-en-main.tex   : la partie « mise en œuvre » du guide, sans contenu ni corrigé (publiable)
// Usage : node tools/livrets.js DOSSIER   (puis lualatex dans DOSSIER ; les figures sont converties par rsvg-convert)
// Gabarit « plongeoir » (31 décembre 2026) : police Archivo (tools/polices-tex), captures du site (tools/captures, refaites par
// tools/captures.py), plongeurs dessinés par js/plongeon.js. Les livrets contiennent tout ce que contient le site : chaque capacité avec
// un exercice par générateur, tous les types d'automatismes, tous les exercices de bac du parcours.
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const src = f => fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8");
const M = new Function(src("moteur.js") + src("capacites.js") + src("capacites-fonctions.js") + src("capacites-stats.js") + src("capacites-nombres.js") + src("capacites-geometrie.js") + src("capacites-premiere-algebre.js") + src("capacites-premiere-analyse.js") + src("capacites-premiere-geo-proba.js") + src("capacites-premiere-tronc.js") + src("capacites-terminale-analyse.js") + src("capacites-terminale-2.js") + src("capacites-graphiques.js") + src("automatismes.js") + src("problemes.js") + src("problemes-terminale.js") + src("problemes-espace-trigo.js") +
  "; return { HORS_COMPLEMENTAIRES, CAPACITES, DOMAINES, FAMILLES, PROFILS, NIVEAUX_GENS, PROGRAMME_AUTOMATISMES, Alea, capParId, composerSujet, texIntervalle, texEnsemble, lireSolutions, texMatrice, repere, sujetProblemes, PROBLEMES };")();
const { HORS_COMPLEMENTAIRES, CAPACITES, DOMAINES, FAMILLES, PROFILS, PROGRAMME_AUTOMATISMES, Alea, capParId, composerSujet, texIntervalle, texEnsemble, lireSolutions, texMatrice, repere, sujetProblemes, PROBLEMES } = M;
/* Page Grand oral : mêmes exemples, travers, questions du jury et grille que sur le site. */
const GO = new Function("const V = { terminale() {} };" + src("grandoral.js") + "; return { GO_EXEMPLES, GO_TRANSVERSALES, GO_TRAVERS, GO_JURY, GO_GRILLE, GO_NIVEAUX, GO_CRITERES };")();
const OUT = path.resolve(process.argv[2] || "livrets"), FIG = path.join(OUT, "figures");
fs.mkdirSync(FIG, { recursive: true });
const SITE = "https://stexsnt.github.io/tremplin/";

/* ---------- Conversion du texte du site vers LaTeX ---------- */
const UNI = [["Ω", "$\\Omega$"], ["Δ", "$\\Delta$"], ["−", "$-$"], ["⩾", "$\\geqslant$"], ["⩽", "$\\leqslant$"], ["≥", "$\\geqslant$"], ["≤", "$\\leqslant$"], ["→", "$\\to$"], ["×", "$\\times$"], ["÷", "$\\div$"],
  ["π", "$\\pi$"], ["∞", "$\\infty$"], ["≠", "$\\neq$"], ["…", "\\ldots{}"], ["✓", "$\\checkmark$"], ["✗", "$\\times$"], ["²", "\\textsuperscript{2}"], ["³", "\\textsuperscript{3}"],
  ["₁", "$_1$"], ["₃", "$_3$"], ["𝒞f", "$\\mathcal{C}_f$"], ["ℓ", "$\\ell$"], ["€", "\\texteuro{}"], ["\u202f", "\\,"], ["\u00a0", "~"], ["–", "--"], ["—", "---"], ["🎉", ""], ["🏆", ""], ["🔥", ""],
  ["ᵇ", "\\textsuperscript{b}"], ["ᵘ", "\\textsuperscript{u}"], ["ⁿ", "\\textsuperscript{n}"], ["ˣ", "\\textsuperscript{x}"], ["⁰", "\\textsuperscript{0}"], ["¹", "\\textsuperscript{1}"], ["⁴", "\\textsuperscript{4}"], ["⁵", "\\textsuperscript{5}"], ["⁶", "\\textsuperscript{6}"],
  ["₀", "$_0$"], ["₂", "$_2$"], ["ₐ", "$_a$"], ["ₙ₊₁", "$_{n+1}$"], ["ₙ", "$_n$"], ["′", "$'$"], ["θ", "$\\theta$"], ["λ", "$\\lambda$"], ["σ", "$\\sigma$"], ["μ", "$\\mu$"], ["δ", "$\\delta$"],
  ["ℂ", "$\\mathbb{C}$"], ["ℝ", "$\\mathbb{R}$"], ["ℤ", "$\\mathbb{Z}$"], ["ℕ", "$\\mathbb{N}$"], ["↦", "$\\mapsto$"], ["⟺", "$\\iff$"], ["≡", "$\\equiv$"], ["√", "$\\surd$"], ["≈", "$\\approx$"], ["∫", "$\\int$"], ["∩", "$\\cap$"], ["∪", "$\\cup$"], ["∈", "$\\in$"], ["ᵃ", "\\textsuperscript{a}"], ["₅", "$_5$"], ["₆", "$_6$"]];
function texte(t) {          // morceau de texte hors formule
  let s = String(t).replace(/\\/g, "\u0000").replace(/([%&#_])/g, "\\$1").replace(/\u0000/g, "\\textbackslash{}");
  s = s.replace(/<strong>(.*?)<\/strong>/g, "\\textbf{$1}").replace(/<em>(.*?)<\/em>/g, "\\emph{$1}").replace(/<sup>(.*?)<\/sup>/g, "\\textsuperscript{$1}").replace(/<code>(.*?)<\/code>/g, "\\texttt{$1}").replace(/<sub>(.*?)<\/sub>/g, "\\textsubscript{$1}").replace(/<[^>]+>/g, "");
  s = s.replace(/([A-Za-z0-9)])\^\(([^()]*)\)/g, "$1\\textsuperscript{$2}").replace(/([A-Za-z0-9)])\^([A-Za-z0-9]+)/g, "$1\\textsuperscript{$2}").replace(/\^/g, "\\textasciicircum{}");
  for (const [a, b] of UNI) s = s.split(a).join(b);
  return s.replace(/'/g, "'");
}
function formuleTex(m) {     // formule : LaTeX déjà, quelques retouches
  return m.replace(/\\text\{([^}]*)\}/g, (_, x) => `\\text{${x.replace(/€/g, "\\texteuro{}").replace(/%/g, "\\%")}}`).replace(/€/g, "\\text{\\texteuro{}}").replace(/π/g, "\\pi ").replace(/ℓ/g, "\\ell ");
}
let nFig = 0, TAILLE_MAX = 7.5;   // largeur maximale des figures (cm) : réduite dans les sujets blancs
function convertir(html) {   // HTML du site (texte, $…$, <svg>, <table>) → LaTeX
  const morceaux = [];
  let s = String(html == null ? "" : html);
  s = s.replace(/<svg[\s\S]*?<\/svg>/g, svg => { morceaux.push(figure(svg)); return `\u0001${morceaux.length - 1}\u0001`; });
  s = s.replace(/<table[\s\S]*?<\/table>/g, tab => { morceaux.push(tableauTex(tab)); return `\u0001${morceaux.length - 1}\u0001`; });
  s = s.replace(/<pre class="code-py"><code>([\s\S]*?)<\/code><\/pre>/g, (_, c) => { morceaux.push(codeTex(c)); return `\u0001${morceaux.length - 1}\u0001`; });
  const r = s.split(/(?<!\\)\$/).map((x, i) => i % 2 ? `$${formuleTex(x)}$` : texte(x)).join("");
  return r.replace(/\u0001(\d+)\u0001/g, (_, k) => morceaux[k]);
}
const STYLE_SVG = `<style>text{font-family:"DejaVu Sans",sans-serif;font-size:12px;fill:#0F2C38}.g-grille{stroke:#7a7a7a;stroke-width:1}.g-axe{stroke:#0F2C38;stroke-width:1.4}.g-fleche{fill:#000}.g-courbe{stroke:#0F2C38;stroke-width:2.4;fill:none}.g-aide{stroke:#000;stroke-width:1.2;stroke-dasharray:5 4}.g-nom{font-weight:bold;font-size:13px}.g-boite{stroke:#000;stroke-width:2;fill:none}.g-corps{fill:#e2e2e2}.g-med{stroke:#000;stroke-width:3}.g-barre{fill:#9a9a9a}.g-ev{font-weight:bold;font-size:15px}.g-p{font-weight:bold}.g-point{fill:#000}.tv-cadre{fill:none;stroke:#000;stroke-width:1.2}.tv-fl{stroke:#000;stroke-width:1.5}.tv-t{font-style:italic;font-weight:bold}.tv text{font-size:14px}.g-s1{fill:#9a9a9a}.g-s2{fill:#e2e2e2}.g-s3{fill:#c4c4c4}.g-s4{fill:#f2f2f2}path[class^="g-s"]{stroke:#0F2C38;stroke-width:1.2}.g-vecteur{stroke:#0F2C38;stroke-width:2.6}.g-fleche-v{fill:#0F2C38}.g-tangente{stroke:#0F2C38;stroke-width:1.6;stroke-dasharray:7 3}.g-donne circle{fill:#0F2C38}.g-donne text{font-weight:700;font-size:14px}</style>`;
function figure(svg) {
  const n = ++nFig, f = path.join(FIG, `fig-${n}`);
  const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/), large = vb ? +vb[1] : 300;
  const propre = svg.replace(/<svg ([^>]*?)>/, (m, a) => `<svg xmlns="http://www.w3.org/2000/svg" ${a.replace(/\s(width|role|aria-label|class)="[^"]*"/g, "")}>${STYLE_SVG}`).replace(/<tspan text-decoration="overline">(.*?)<\/tspan>/g, "$1\u0305").replace(/𝒞f/g, "Cf");
  fs.writeFileSync(f + ".svg", propre);
  execFileSync("rsvg-convert", ["-f", "pdf", "-o", f + ".pdf", f + ".svg"]);
  const cm = Math.min(TAILLE_MAX, Math.max(4.5, large / 42)).toFixed(1);
  return `\n\n\\begin{center}\\includegraphics[width=${cm}cm]{figures/fig-${n}.pdf}\\end{center}\n`;
}
/* Programme Python : lignes en police à chasse fixe dans un cadre (pas de verbatim, utilisable dans un argument de macro). */
function codeTex(html) {
  const brut = html.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  const esc = t => t.replace(/[\\{}$&#%_^~]/g, c => ({ "\\": "\\textbackslash{}", "^": "\\textasciicircum{}", "~": "\\textasciitilde{}" })[c] || "\\" + c).replace(/ /g, "\\ ").replace(/'/g, "\\textquotesingle{}").replace(/-/g, "-{}").replace(/</g, "\\textless{}").replace(/>/g, "\\textgreater{}");
  const lignes = brut.replace(/\n$/, "").split("\n").map(l => esc(l) || "\\strut");
  return `\n\n\\begin{center}{\\arrayrulecolor{encre}\\begin{tabular}{|l|}\\hline\\rule{0pt}{2.6ex}\\ttfamily ${lignes.join(" \\\\\n\\ttfamily ")} \\\\[.4ex]\\hline\\end{tabular}}\\end{center}\n`;
}
function tableauTex(html) {
  const lignes = [...html.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(m => [...m[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map(c => convertir(c[1])));
  const n = Math.max(...lignes.map(l => l.length));
  return `\n\n\\begin{center}{\\renewcommand{\\arraystretch}{1.4}\\arrayrulecolor{encre}\\begin{tabular}{|${"c|".repeat(n)}}\\hline\n${lignes.map((l, i) => l.map((c, j) => (i === 0 || j === 0) && c ? `\\cellcolor{creme}\\textbf{${c}}` : c).join(" & ") + " \\\\ \\hline").join("\n")}\n\\end{tabular}}\\end{center}\n`;
}
/* Réponse attendue écrite en LaTeX. */
function reponse(att) {
  const pre = att.prefixe ? formuleTex(att.prefixe) : "", suf = att.suffixe ? formuleTex(att.suffixe) : "";
  if (att.type === "point") return `$${att.nom || "M"}\\left(${att.valeur.replace(";", "\\,;\\,")}\\right)$`;
  if (att.type === "droite") { const t = att.valeur.split(";"); return `la droite qui passe par $(${t[0]}\\,;\\,${t[1]})$ et $(${t[2]}\\,;\\,${t[3]})$`; }
  if (att.type === "intervalle") return `$S=${texIntervalle(att.valeur)}$`;
  if (att.type === "solutions") return `$S=${texEnsemble(lireSolutions(att.valeur, att.lettre || "x"))}$`;
  if (att.type === "qcm") return convertir(att.choix[att.valeur]);
  if (att.type === "couple") return `$${pre}\\left(${formuleTex(att.valeur).replace(";", "\\,;\\,")}\\right)$`;
  if (att.type === "nuplet") return att.matrice ? `$${pre}${texMatrice(att.valeur, att.matrice)}$` : `$${pre}\\left(${att.valeur.split(";").map(formuleTex).join("\\,;\\,")}\\right)$`;
  if (att.type === "complexe" && att.valeur.includes(";")) return `$S=\\left\\{${att.valeur.split(";").map(formuleTex).join("\\,;\\,")}\\right\\}$`;
  return `$${pre}${formuleTex(att.valeur)}${suf}$`;
}
const ligneRep = att => att.type === "point" ? `\\textit{Place le point ${att.nom || "M"} sur la figure.}` : att.type === "droite" ? "\\textit{Trace la droite sur la figure.}" : att.type === "nuplet" ? `${att.prefixe ? "$" + formuleTex(att.prefixe) + "$" : ""}${att.matrice ? "\\makebox[6cm]{\\dotfill}" : "$\\bigl($ " + Array(att.valeur.split(";").length).fill("\\makebox[2cm]{\\dotfill}").join(" ; ") + " $\\bigr)$"}` : att.type === "couple" ? `${att.prefixe ? "$" + formuleTex(att.prefixe) + "$" : ""}$\\bigl($ \\makebox[3cm]{\\dotfill} ; \\makebox[3cm]{\\dotfill} $\\bigr)$` : att.type === "qcm" ? att.choix.map(c => `$\\square$~${convertir(c)}`).join("\\qquad ") : att.type === "intervalle" ? "$S=$ \\dotfill" : att.type === "solutions" ? "$S=\\{$ \\dotfill $\\}$" : `${att.prefixe ? "$" + formuleTex(att.prefixe) + "$" : "Réponse :"} \\dotfill${att.suffixe ? " $" + formuleTex(att.suffixe) + "$" : ""}`;

/* ---------- Préambule commun : le gabarit aux couleurs de Tremplin ----------
   Polices du site (Bricolage Grotesque pour les titres, Atkinson Hyperlegible pour le texte), papier crème
   quadrillé, encre ardoise et terre cuite. Pensé pour l'impression en noir et blanc : le texte reste à l'encre,
   la terre cuite ne sert qu'aux pastilles, aux filets et aux fonds clairs, qui deviennent des gris lisibles. */
const COULEURS = String.raw`\definecolor{encre}{HTML}{0F2C38}
\definecolor{encre2}{HTML}{47606B}
\definecolor{terre}{HTML}{B5523B}
\definecolor{terref}{HTML}{8F3D2A}
\definecolor{peche}{HTML}{E2F1F4}
\definecolor{creme}{HTML}{E9F5F7}
\definecolor{sable}{HTML}{D3E1E5}
\definecolor{sable2}{HTML}{9DB6BF}
\definecolor{eau}{HTML}{0F6072}
\definecolor{ciel}{HTML}{A9DCE6}
\definecolor{soleil}{HTML}{F6BC45}
\definecolor{rouge}{HTML}{C2314C}
\definecolor{rougepale}{HTML}{FAE3E6}
\definecolor{st-nv}{HTML}{8DA3AC}\definecolor{st-tr}{HTML}{C2314C}\definecolor{st-ec}{HTML}{C9820E}\definecolor{st-ac}{HTML}{1F7A5C}\definecolor{st-co}{HTML}{0F4F45}
\definecolor{pale-nv}{HTML}{EDF3F5}\definecolor{pale-tr}{HTML}{FAE3E6}\definecolor{pale-ec}{HTML}{FBEDD0}\definecolor{pale-ac}{HTML}{DDEFE6}\definecolor{pale-co}{HTML}{CFE5DF}`;

/* ---------- Les plongeurs : mêmes dessins que sur le site (js/plongeon.js) ---------- */
const Plongeon = require("../js/plongeon.js"), DESSINS = new Map();
const STYLE_PL = `<style>.pl-loin{fill:#0A1E27}.pl-corps,.pl-bras{fill:#14313D}.pl-maillot{fill:#F6BC45}.pl-bonnet{fill:#C4523A}.pl-aplat{fill:#fff}.num{font-family:"Archivo Titre","Archivo",sans-serif;font-weight:800;fill:#0F2C38}</style>`;
const DEGRADE = `<defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9DCE6"/><stop offset="1" stop-color="#E9F6F5"/></linearGradient></defs>`;
function dessinPdf(nom, svg) {      // un dessin par nom, converti une seule fois
  if (!DESSINS.has(nom)) { const f = path.join(FIG, nom); fs.writeFileSync(f + ".svg", svg); execFileSync("rsvg-convert", ["-f", "pdf", "-o", f + ".pdf", f + ".svg"]); DESSINS.set(nom, `figures/${nom}.pdf`); }
  return DESSINS.get(nom);
}
const figureDe = d => ["droit", "carpe", "salto"][DOMAINES.filter(e => e.niveau === d.niveau).indexOf(d) % 3];
const avancement = (i, n) => n > 1 ? .03 + .93 * i / (n - 1) : .5;
const posePdf = (fig, t) => dessinPdf(`pose-${fig}-${Math.round(t * 1000)}`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-62 -80 124 142">${STYLE_PL}${Plongeon.dessin(fig, t)}</svg>`);
/* Bandeau d'un domaine : la plongée décomposée, une position numérotée par capacité. */
function bandeDomaine(d) {
  const n = d.capacites.length, fig = figureDe(d), X = t => 1010 + 960 * t, Y = t => { const x = 5 * t; return 560 - (-x * x + 3.9 * x + 5.5) * 36; };
  let c = ""; for (let i = 0; i <= 60; i++) c += `${i ? "L" : "M"}${X(i / 60).toFixed(1)} ${Y(i / 60).toFixed(1)}`;
  const poses = d.capacites.map((id, i) => { const t = avancement(i, n); return `<g transform="translate(${X(t).toFixed(1)} ${Y(t).toFixed(1)}) scale(1.42)">${Plongeon.dessin(fig, t)}</g><text class="num" font-size="27" text-anchor="middle" x="${(X(t) + (t < .55 ? -6 : 62)).toFixed(1)}" y="${(Y(t) - (t < .55 ? 92 : 44) - (t < .12 ? 22 : 0)).toFixed(1)}">${i + 1}</text>`; }).join("");
  return dessinPdf(`bande-${d.id}`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2100 660">${STYLE_PL}${DEGRADE}<path fill="url(#c)" d="M0 0h2100v560H0z"/><path fill="#0F6072" d="M0 560h2100v100H0z"/><path fill="#fff" d="M0 556h2100v6H0z"/><path d="${c}" fill="none" stroke="#0F2C38" stroke-width="2.5" stroke-dasharray="9 10" opacity=".5"/>${poses}</svg>`);
}
const bandeSimple = (fig, t) => dessinPdf(`bande-${fig}-${Math.round(t * 100)}`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2100 660">${STYLE_PL}${DEGRADE}<path fill="url(#c)" d="M0 0h2100v560H0z"/><path fill="#0F6072" d="M0 560h2100v100H0z"/><path fill="#fff" d="M0 556h2100v6H0z"/><g transform="translate(1780 320) scale(2.7)">${Plongeon.dessin(fig, t)}</g></svg>`);
/* Couverture : la tour, les trois paraboles et le plongeon de la classe (toutes les hauteurs pour les guides). */
function couverturePdf(classe) {
  const S = Plongeon.SAUTS, X = x => 760 + 236 * x, Y = y => 2210 - 92 * y, cl = classe || "Terminale", s = S[cl], NB = { Seconde: 7, Première: 9, Terminale: 13 }[cl];
  const courbe = v => { let d = ""; for (let i = 0; i <= 80; i++) { const x = v.racine * i / 80; d += `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(Plongeon.hauteur(v, x)).toFixed(1)}`; } return d; };
  const grille = [1, 2, 3, 4, 5].map(i => `<path d="M${X(i)} ${Y(0)}V${Y(13)}"/>`).join("") + [...Array(13)].map((_, i) => `<path d="M${X(0)} ${Y(i + 1)}H2100"/>`).join("");
  const dalle = h => `<path fill="#B9A79C" d="M330 ${Y(h) + 24}h430v13H330z"/><path fill="#F3E7DF" d="M330 ${Y(h)}h430v25H330z"/>`, garde = h => `<path d="M338 ${Y(h)}v-84h300v84M338 ${Y(h) - 42}h300M488 ${Y(h)}v-84" fill="none" stroke="#0F2C38" stroke-width="5"/>`;
  const nom = (k, h) => `${k === classe ? `<path fill="#F6BC45" d="M358 ${Y(h) + 44}h312v150H358z"/>` : ""}<text class="num" text-anchor="middle" x="514" y="${Y(h) + 122}" font-size="92" style="fill:${k === classe ? "#0F2C38" : "#FFF3EC"}">${h}</text><text class="num" text-anchor="middle" x="514" y="${Y(h) + 166}" font-size="37" style="fill:${k === classe ? "#0F2C38" : "#FFF3EC"};font-weight:600">${k}</text>`;
  const ici = Math.round(NB * .36);
  const poses = [...Array(NB)].map((_, i) => { const t = (i + .5) / NB, x = s.racine * t; return `<g transform="translate(${X(x).toFixed(1)} ${(Y(Plongeon.hauteur(s, x)) - 118 * (1 - t)).toFixed(1)}) scale(2.5)">${Plongeon.dessin(s.fig, t, i === ici ? "plein" : "aplat")}</g>`; }).join("");
  return dessinPdf(`couverture-${(classe || "guide").normalize("NFD").replace(/[^A-Za-z]/g, "").toLowerCase()}`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2100 2970">${STYLE_PL}<defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9DCE6"/><stop offset="1" stop-color="#E9F6F5"/></linearGradient><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A4A48"/><stop offset="1" stop-color="#0F6072"/></linearGradient></defs>
    <path fill="url(#c)" d="M0 0h2100v2210H0z"/><g fill="none" stroke="#fff" stroke-width="3" opacity=".55">${grille}</g><path fill="#0F6072" d="M0 2210h2100v760H0z"/><path fill="#fff" d="M0 2205h2100v8H0z"/>
    <path fill="#B5523B" d="M358 ${Y(10)}h312V2210H358z"/><path fill="#8F3D2A" d="M670 ${Y(10)}h42V2210h-42z"/><path fill="url(#n)" d="M358 2213h354v220H358z"/>${garde(10)}${dalle(10)}${dalle(5)}${dalle(3)}${nom("Terminale", 10)}${nom("Première", 5)}${nom("Seconde", 3)}
    <path d="M${X(0)} 2210V${Y(13.3)}M${X(0)} 2210H2100" stroke="#0F2C38" stroke-width="5" fill="none"/><path fill="#0F2C38" d="M${X(0)} ${Y(13.6)}l-14 34h28z"/>
    ${Object.entries(S).map(([k, v]) => `<path d="${courbe(v)}" fill="none" stroke="#0F2C38" stroke-width="4" ${k === cl ? 'stroke-dasharray="15 17" opacity=".65"' : 'opacity=".22"'}/>`).join("")}${poses}
    ${[1, 2, 3, 4, 5].map(i => `<text class="num" font-size="40" style="fill:#fff;font-weight:600" text-anchor="middle" x="${X(i)}" y="2270">${i}</text>`).join("")}</svg>`);
}
bandeSimple("carpe", .36);        // bandeau par défaut des chapitres
/* Une image de bandeau pour le prochain chapitre. */
const avecBande = (pdf, tex) => `\\def\\bande{${pdf}}\n${tex}`;

const preambule = (docNom) => String.raw`\documentclass[11pt,a4paper,oneside,openany]{book}
% Tremplin — document généré par tools/livrets.js à partir du contenu du site. Compiler avec LuaLaTeX
% (deux passes). Les polices sont dans le dossier polices/, les captures d'écran dans captures/.
\usepackage{fontspec}
\usepackage[french]{babel}
\usepackage{amsmath,amssymb}
\setmainfont{Archivo}[Path=polices/, Extension=.ttf, UprightFont=*-Regular, BoldFont=*-Bold, ItalicFont=*-Italic, BoldItalicFont=*-BoldItalic]
\setmonofont{DejaVuSansMono}[Path=polices/, Extension=.ttf, BoldFont=*-Bold, Scale=0.86]
\newfontfamily\titre{ArchivoTitre-Black}[Path=polices/, Extension=.ttf, BoldFont=ArchivoTitre-Black, LetterSpace=-2.5]
\newfontfamily\titremoyen{ArchivoTitre-Bold}[Path=polices/, Extension=.ttf, BoldFont=ArchivoTitre-Black, LetterSpace=-1]
\newfontfamily\chiffre{ArchivoChiffre-Black}[Path=polices/, Extension=.ttf, BoldFont=ArchivoChiffre-Black]
\usepackage[a4paper,left=2cm,right=2cm,top=2.5cm,bottom=2.3cm,headheight=20pt,headsep=14pt,footskip=30pt]{geometry}
\usepackage{graphicx}
\usepackage{enumitem}
\usepackage{array,tabularx,colortbl}
\usepackage{xcolor}
\usepackage[most]{tcolorbox}
\usepackage{tikz}
\usetikzlibrary{backgrounds,calc,babel}
\usepackage{fancyhdr}
\usepackage{titlesec,titletoc}
\usepackage{qrcode}
\usepackage{needspace}
\usepackage[hidelinks]{hyperref}
${COULEURS}
\color{encre}
\setlength{\parindent}{0pt}
\setlength{\parskip}{5pt}
\linespread{1.08}\emergencystretch=2.5em\tolerance=800\hyphenpenalty=300
% Les fractions en ligne sont écrites en grand : c'est là que les élèves en difficulté décrochent.
\everymath{\displaystyle}

% ---- Petits éléments graphiques ----
% Le logo : la tour, la trajectoire et le bonnet du plongeur (mêmes tracés que le SVG du site, en unités de 1/40 de la taille)
\newcommand{\logo}[1]{\begin{tikzpicture}[x=#1/40,y=-#1/40,baseline={-0.72*#1}]
  \fill[encre] (3,11)--(18,11)--(18,15.4)--(11,15.4)--(11,31)--(5.5,31)--(5.5,15.4)--(3,15.4)--cycle;
  \draw[encre,line width={0.045*#1},dash pattern=on {0.06*#1} off {0.065*#1}] (18.5,10) .. controls (24,2.5) and (32,6) .. (35,27);
  \fill[terre] (28.6,7) circle[radius={0.1*#1}];
\end{tikzpicture}}
\DeclareRobustCommand{\balle}[2][terre]{{\chiffre\fontsize{14}{14}\selectfont\color{#1}#2}}
\DeclareRobustCommand{\rond}[1]{{\chiffre\fontsize{15}{15}\selectfont\color{terre}#1}}
\DeclareRobustCommand{\numex}[1]{{\chiffre\fontsize{14}{14}\selectfont\color{encre}#1}}
\newcommand{\etoile}{}
\newcommand{\attention}{}
\newcommand{\crayon}{}
\newcommand{\chrono}{}
\newcommand{\pastille}[2][peche]{\tcbox[on line,colback=#1,colframe=#1,arc=1.5pt,boxrule=0pt,left=5pt,right=5pt,top=1.5pt,bottom=1.5pt,boxsep=0pt]{\footnotesize\bfseries #2}}
\newcommand{\puce}[1]{\tcbox[on line,colback=white,colframe=sable2,arc=1.5pt,boxrule=.7pt,left=6pt,right=6pt,top=2pt,bottom=2pt,boxsep=0pt]{\small #1}}
\newcommand{\touche}[1]{\tcbox[on line,colback=white,colframe=sable2,arc=1.5pt,boxrule=.7pt,bottomrule=2pt,left=4pt,right=4pt,top=1pt,bottom=1pt,boxsep=0pt]{\ttfamily #1}}
% Niveaux de maîtrise : pastille colorée et cinq cases, comme sur le site
\newcommand{\statut}[2]{\tcbox[on line,colback=pale-#1,colframe=st-#1,arc=1.5pt,boxrule=.7pt,left=5pt,right=6pt,top=1.5pt,bottom=1.5pt,boxsep=0pt]{\tikz[baseline=-.6ex]\fill[st-#1] (0,0) circle (.28em);\,\footnotesize\bfseries #2}}
\newcommand{\boites}[2]{\tikz[baseline=-.75ex]{\foreach \k in {1,...,5}{\pgfmathsetmacro\plein{\k<=#1}\ifdim\plein pt>0pt\fill[st-#2,rounded corners=2.2pt] (\k*.95em-.95em,-.4em) rectangle ++(.75em,.75em);\else\draw[sable2,line width=.8pt,rounded corners=2.2pt] (\k*.95em-.95em,-.4em) rectangle ++(.75em,.75em);\fi}}}
\newcommand{\caseavide}{\tikz[baseline=-.75ex]\draw[encre2,line width=.8pt,rounded corners=2.2pt] (0,-.4em) rectangle ++(.8em,.8em);}
\DeclareRobustCommand{\repere}[1]{\tikz[baseline=(b.base)]\node[circle,fill=terre,draw=white,line width=1.2pt,inner sep=0pt,minimum size=1.5em,font=\titremoyen\footnotesize,text=white](b){#1};}

% ---- Listes ----
\setlist{itemsep=3pt,topsep=4pt,parsep=0pt}
\setlist[itemize,1]{label={\tikz[baseline=-.6ex]\fill[terre] (-.28em,-.09em) rectangle (.28em,.09em);},leftmargin=1.5em}
\setlist[itemize,2]{label={\tikz[baseline=-.6ex]\draw[terre,line width=.8pt] (0,0) circle (.17em);},leftmargin=1.2em}
\setlist[enumerate,1]{label={\rond{\arabic*}},leftmargin=2em,labelsep=.6em,itemsep=5pt}

% ---- En-tête et pied de page ----
\pagestyle{fancy}\fancyhf{}
\fancyhead[L]{\raisebox{-1pt}{\logo{.5cm}}\hspace{4pt}{\titremoyen\small tremplin}\hspace{6pt}{\small\color{encre2}${docNom}}}
\fancyhead[R]{\small\color{encre2}\nouppercase{\leftmark}}
\renewcommand{\headrule}{{\color{sable2}\hrule height .5pt}}
\fancyfoot[L]{\footnotesize\color{encre2}stexsnt.github.io/tremplin}
\fancyfoot[R]{\balle[encre]{\thepage}}
\fancypagestyle{plain}{\fancyhf{}\renewcommand{\headrule}{}\fancyfoot[L]{\footnotesize\color{encre2}stexsnt.github.io/tremplin}\fancyfoot[R]{\balle[encre]{\thepage}}}

% ---- Titres ----
\setcounter{secnumdepth}{0}
\titleformat{\section}{\titremoyen\fontsize{15.5}{19}\selectfont\color{encre}}{}{0pt}{}
\titlespacing*{\section}{0pt}{16pt}{5pt}
\titleformat{\subsection}{\titremoyen\fontsize{12.5}{15}\selectfont\color{encre}}{}{0pt}{}
\titlespacing*{\subsection}{0pt}{10pt}{3pt}
% Ouverture de chapitre : le bandeau du site (ciel, plongeon, eau) sur toute la largeur, le titre posé sur le ciel
\newcommand{\bande}{figures/bande-carpe-36.pdf}\newcommand{\largeurtitre}{12cm}
\newcommand{\motif}[1][3.4cm]{{\color{encre}\rule{\linewidth}{3pt}}}
\newcommand{\chapitre}[3][]{\clearpage\refstepcounter{chapter}\setcounter{section}{0}%
  \phantomsection\addcontentsline{toc}{chapter}{#3}\markboth{#3}{}%
  \thispagestyle{plain}%
  \begin{tikzpicture}[remember picture,overlay]
    \node[anchor=north west,inner sep=0pt] at (current page.north west) {\includegraphics[width=21cm]{\bande}};
    \node[anchor=west,inner sep=0pt,text width=\largeurtitre] at ([xshift=2cm,yshift=-2.85cm]current page.north west) {{\small\bfseries\color{encre}#2\par}\vspace{5pt}{\titre\raggedright\hyphenpenalty=10000\fontsize{27}{28}\selectfont\color{encre}#3\par}};
  \end{tikzpicture}\par\vspace*{4.05cm}%
  \gdef\bande{figures/bande-carpe-36.pdf}\gdef\largeurtitre{12cm}%
  \ifx\relax#1\relax\else{\large\raggedright\color{encre2}#1\par}\vspace{10pt}\fi}
% Titre d'une capacité : son numéro, et sa position dans la plongée du domaine
\newcommand{\pose}{}
\newcommand{\capacite}[5]{\phantomsection\addcontentsline{toc}{section}{\protect\numberline{#1}#2}\label{cap-#4}%
  \noindent{\color{encre}\rule{\linewidth}{3pt}}\par\vspace{7pt}%
  \noindent\begin{minipage}[t]{\ifnum#1>9 1.85cm\else1.5cm\fi}\vspace{0pt}{\chiffre\fontsize{46}{40}\selectfont\color{terre}#1}\end{minipage}%
  \begin{minipage}[t]{\dimexpr\linewidth-4.45cm}\vspace{0pt}{\small\color{encre2}#3}\par\vspace{2pt}{\titre\raggedright\hyphenpenalty=10000\fontsize{20}{22}\selectfont\color{encre}#2\par}\vspace{5pt}{\small\color{encre2}\textbf{Programme.} #5\par}\end{minipage}\hfill%
  \begin{minipage}[t]{2.3cm}\vspace{0pt}\hfill\includegraphics[height=2.35cm]{\pose}\end{minipage}\par\vspace{8pt}}

% ---- Sommaire ----
\titlecontents{chapter}[0pt]{\addvspace{12pt}\titremoyen\fontsize{13.5}{16}\selectfont\color{encre}}{}{}{\hfill\contentspage}[\vspace{3pt}{\color{encre}\hrule height .8pt}\vspace{2pt}]
\titlecontents{section}[2.2em]{\small\addvspace{2pt}}{\contentslabel[{\chiffre\fontsize{12}{12}\selectfont\color{terre}\thecontentslabel}]{2.2em}}{}{\hfill\contentspage}
\renewcommand{\contentsname}{Sommaire}\makeatletter\renewcommand{\@pnumwidth}{2.4em}\makeatother

% ---- Encadrés : les cartes de la page « Comprendre » du site ----
\tcbset{plat/.style={enhanced,sharp corners,frame hidden,boxrule=0pt,colback=white,borderline north={2.5pt}{0pt}{encre}},
  fond/.style={enhanced,breakable,sharp corners,frame hidden,boxrule=0pt,left=13pt,right=13pt,top=11pt,bottom=11pt,before skip=11pt,after skip=11pt,
  detach title,before upper={\tcbtitle\par\vspace{6pt}},fonttitle=\titremoyen\fontsize{14}{16}\selectfont,coltitle=encre,colupper=encre},
  regle/.style={fond,colback=white,left=0pt,right=0pt,overlay unbroken and first={\fill[#1] (frame.north west) rectangle ([yshift=-3pt]frame.north east);}}}
\newtcolorbox{essentiel}{fond,colback=creme,overlay unbroken and first={\fill[eau] (frame.north west) rectangle ([yshift=-4pt]frame.north east);},title={L'essentiel}}
\newtcolorbox{methode}{regle=encre,title={La méthode}}
\newtcolorbox{piege}{fond,colback=rougepale,coltitle=rouge,title={Le piège à éviter}}
\newtcolorbox{exemple}{fond,colback=pale-nv,title={Exemple résolu}}
\newtcolorbox{entrainement}[1][Je m'entraîne sur papier]{regle=encre,title={#1}}
\newtcolorbox{cadre}[1]{regle=encre,title={#1}}
\newtcolorbox{erreurs}{fond,colback=pale-nv,title={Ce que le site repère, et ce qu'il répond}}
\newtcolorbox{astuce}{enhanced,breakable,sharp corners,frame hidden,boxrule=0pt,colback=creme,left=13pt,right=13pt,top=9pt,bottom=9pt,before skip=9pt,after skip=9pt,colupper=encre}
\newtcolorbox{sujetblanc}[2]{regle=terre,top=12pt,title={#1\hfill{\fontsize{10}{12}\selectfont\normalfont #2}}}
% Un exercice de bac : numéro, titre, barème, et le QR code qui l'ouvre sur le site (corrigé question par question)
\newcommand{\exobac}[5]{\par\needspace{9\baselineskip}\vspace{12pt}\noindent{\color{terre}\rule{\linewidth}{3pt}}\par\vspace{6pt}\phantomsection\label{bac-#5}%
  \noindent\begin{minipage}[t]{1.35cm}\vspace{0pt}{\chiffre\fontsize{30}{28}\selectfont\color{terre}#1}\end{minipage}%
  \begin{minipage}[t]{\dimexpr\linewidth-3.1cm}\vspace{0pt}{\titremoyen\raggedright\fontsize{15}{17}\selectfont #2\par}\vspace{2pt}{\small\color{encre2}#3\par}\end{minipage}\hfill%
  \begin{minipage}[t]{1.4cm}\vspace{0pt}\hfill\qrcode[height=1.25cm]{#4}\end{minipage}\par\vspace{5pt}}
% Une carte d'étape (Évaluer, Remédier, Consolider)
\newcommand{\etape}[3]{\begin{tcolorbox}[plat,left=0pt,right=6pt,top=9pt,bottom=6pt]
  {\chiffre\fontsize{26}{26}\selectfont\color{terre}#1}\par\vspace{5pt}{\raggedright\titremoyen\fontsize{13}{15}\selectfont #2\par}\vspace{3pt}{\small\raggedright\color{encre2}#3\par}\end{tcolorbox}}
% Capture d'écran en vignette : coins arrondis, filet, ombre portée
\newcommand{\ecran}[2][\linewidth]{\begin{tikzpicture}
  \node[inner sep=0pt](ecr){\phantom{\includegraphics[width=#1]{captures/#2}}};
  
  \begin{scope}\clip[rounded corners=1.5pt] (ecr.south west) rectangle (ecr.north east);\node[inner sep=0pt] at (ecr.center){\includegraphics[width=#1]{captures/#2}};\end{scope}
  \draw[sable2,line width=.8pt,rounded corners=1.5pt] (ecr.south west) rectangle (ecr.north east);
  \reperesEcran
\end{tikzpicture}\let\reperesEcran\relax}
\let\reperesEcran\relax
% \repereEn{x}{y}{n} : une pastille numérotée à la fraction (x, y) de la capture, comptée depuis le coin bas gauche
\newcommand{\repereEn}[3]{\path let \p1=(ecr.south west), \p2=(ecr.north east) in node at ({\x1+#1*(\x2-\x1)},{\y1+#2*(\y2-\y1)}) {\repere{#3}};}
\newcommand{\telephone}[2][4.3cm]{\begin{tikzpicture}
  \node[inner sep=0pt](tel){\phantom{\includegraphics[width=#1]{captures/#2}}};
  \fill[encre,opacity=.12,rounded corners=13pt] ([xshift=4pt,yshift=-5pt]tel.south west) rectangle ([xshift=4pt,yshift=-5pt]tel.north east);
  \begin{scope}\clip[rounded corners=11pt] (tel.south west) rectangle (tel.north east);\node[inner sep=0pt] at (tel.center){\includegraphics[width=#1]{captures/#2}};\end{scope}
  \draw[encre,line width=3.5pt,rounded corners=12pt] ([xshift=-1.5pt,yshift=-1.5pt]tel.south west) rectangle ([xshift=1.5pt,yshift=1.5pt]tel.north east);
\end{tikzpicture}}

\begin{document}
`;

/* ---------- Couverture ----------
   Une affiche : la tour et le plongeon de la classe, le titre dans le ciel ; dans l'eau, le type de document,
   ce qu'il contient et le QR code du site. */
const couverture = ({ classe, type, chapo, chiffres }) => String.raw`\thispagestyle{empty}
\begin{tikzpicture}[remember picture,overlay]
\node[anchor=south west,inner sep=0] at (current page.south west) {\includegraphics[width=21cm,height=29.7cm]{${couverturePdf(classe)}}};
\begin{scope}[shift={(current page.south west)}]
  \node[anchor=west,inner sep=0] at (1.8,28.0) {\logo{1cm}\hspace{6pt}{\titre\fontsize{25}{25}\selectfont tremplin}};
  \node[anchor=north west,inner sep=0,text width=17cm,align=left,font=\titre\fontsize{50}{48}\selectfont,text=encre] at (1.75,26.6) {Prends de l'élan\\en maths.};
  \node[anchor=north west,inner sep=0,text width=14.2cm,align=left,text=white] at (1.8,5.75) {{\titre\raggedright\fontsize{25}{27}\selectfont ${type}\par}\vspace{7pt}{\raggedright\fontsize{11.5}{15.5}\selectfont ${chapo}\par}\vspace{8pt}{\titremoyen\fontsize{12.5}{16}\selectfont\color{soleil}${chiffres}\par}};
  \node[anchor=north east,inner sep=5pt,fill=white] at (19.25,5.75) {\color{encre}\qrcode[height=2.3cm]{${SITE}}};
  \node[anchor=north east,inner sep=0,font=\footnotesize,text=white] at (19.25,2.85) {stexsnt.github.io/tremplin};
\end{scope}
\end{tikzpicture}
\null\clearpage
`;

/* ---------- Parties ---------- */
const NOMS = { "Première": "Première spécialité", "Première spécifique": "Maths spécifiques", "Première techno": "Première technologique", "Terminale": "Terminale spécialité" };
const listeTex = (items, env = "itemize") => `\\begin{${env}}\n${items.map(t => `\\item ${convertir(t)}`).join("\n")}\n\\end{${env}}`;
const domaineDe = id => DOMAINES.find(d => d.capacites.includes(id));
function fiche(c) {
  const d = domaineDe(c.id), n = d.capacites.indexOf(c.id) + 1;
  return `\\renewcommand{\\pose}{${posePdf(figureDe(d), avancement(n - 1, d.capacites.length))}}\\capacite{${n}}{${texte(c.titre)}}{${texte(d.titre)}}{${c.id}}{${convertir(c.bo)}}
\\needspace{6\\baselineskip}\\begin{essentiel}\n${listeTex(c.fiche.essentiel)}\n\\end{essentiel}
\\needspace{6\\baselineskip}\\begin{methode}\n${listeTex(c.fiche.methode, "enumerate")}\n\\end{methode}
\\needspace{5\\baselineskip}\\begin{piege}\n${convertir(c.fiche.piege)}\n\\end{piege}
\\needspace{7\\baselineskip}\\begin{exemple}\n${convertir(c.exemple.enonce)}\n${listeTex(c.exemple.etapes, "enumerate")}\n\\end{exemple}\n`;
}
let sansSpecialite = false;      // livret de maths complémentaires : sans les exercices réservés à la spécialité
/* Un exercice par générateur du site (quatre au moins). Chaque tirage a sa propre graine : l'exercice est le même dans tous
   les livrets et dans le guide, même quand un livret en écarte un autre. */
const exercicesDe = (c, n, graine) => { const h = sansSpecialite && HORS_COMPLEMENTAIRES[c.id] || [];
  return Array.from({ length: Math.max(n, c.exos.length) }, (_, k) => [c.exos[k % c.exos.length], k]).filter(([g]) => !h.includes(g.name)).map(([g, k]) => g(Alea(graine + 7919 * (k + 1)))); };
const listeQuestions = (items, corrige, copie = false) => `\\begin{enumerate}[label={\\numex{\\arabic*}},leftmargin=2.3em,labelsep=.6em,itemsep=9pt]
${items.map(it => `\\item ${convertir(it.enonce + (it.attendu.type === "point" || it.attendu.type === "droite" ? repere(Object.assign({ xmin: -5, xmax: 5, ymin: -5, ymax: 5 }, it.attendu.repere), it.attendu.figure || (() => ""), "Repère") : ""))}\\par\\smallskip ${corrige ? `\\pastille{Réponse}\\ \\ ${reponse(it.attendu)}\\par ${it.correction ? `{\\small\\color{encre2}${convertir(it.correction)}\\par}` : ""}` : copie ? (it.attendu.type === "qcm" ? ligneRep(it.attendu) : "") : `\\vspace{4pt}${ligneRep(it.attendu)}`}`).join("\n")}
\\end{enumerate}`;
function exercicesPapier(c, n, graine, corrige) {
  return `\\needspace{9\\baselineskip}\\begin{entrainement}${corrige ? "[Exercices papier et corrigés]" : ""}\n${listeQuestions(exercicesDe(c, n, graine), corrige)}\n\\end{entrainement}\n`;
}
function erreursReperees(c) {      // messages d'erreur distincts produits par les générateurs : ce que le site détecte
  const vus = new Set(), r = Alea(77);
  for (let k = 0; k < 40; k++) c.exos.forEach(g => { const it = g(r); (it.attendu.erreurs || []).forEach(e => { if (e.msg && e.etat !== "juste") vus.add(e.msg); }); });
  // un seul message par erreur : deux messages qui ne diffèrent que par leurs nombres sont le même
  const formes = new Set(), t = [...vus].filter(m => { const f = m.replace(/\$[^$]*\$/g, "").replace(/\d+/g, ""); return formes.has(f) ? false : formes.add(f); }).slice(0, 8);
  return t.length ? `\\begin{erreurs}\n${listeTex(t)}\n\\end{erreurs}\n` : "";
}
/* ---------- Exercices de bac : tous ceux du parcours, numérotés, avec les capacités qu'ils travaillent ---------- */
const PROFIL_BAC = { "Première": "spe", "Première spécifique": "spec", "Première techno": "techno", "Terminale": "tspe", "Maths expertes": "texp", "Maths complémentaires": "tcomp" };
const deTerminale = p => p.profils.some(x => ["tspe", "texp", "tcomp"].includes(x));
const exosBac = profil => PROBLEMES.filter(p => p.profils.includes(profil));
/* Même tirage dans tous les livrets et dans le guide : la graine ne dépend que de l'exercice. */
const graineBac = p => 6000 + [...p.id].reduce((t, c) => (t * 31 + c.charCodeAt(0)) % 99991, 7);
const TIRAGES = new Map();
const tirageBac = p => { if (!TIRAGES.has(p.id)) TIRAGES.set(p.id, p.gen(Alea(graineBac(p)))); return TIRAGES.get(p.id); };
const capsBac = p => [...new Set([...p.caps, ...tirageBac(p).questions.map(q => q.cap).filter(Boolean)])];
const lienBac = p => `${SITE}\\#/${deTerminale(p) ? "terminale" : "epreuve2"}/${p.id}`;
function exerciceBac(p, n, ids, corrige) {      // ids : capacités présentes dans le document (renvois de page)
  const g = tirageBac(p), caps = capsBac(p).filter(id => capParId(id));
  TAILLE_MAX = 6.4;
  const t = `\\exobac{${n}}{${texte(p.titre)}}{${p.points} points, ${deTerminale(p) ? "calculatrice autorisée" : "sans calculatrice"}. ${texte(p.theme)}.}{${lienBac(p)}}{${p.id}}
${convertir(g.contexte)}\\par\\smallskip
${g.aide ? `{\\small\\textbf{Aide au calcul :} ${convertir(g.aide)}\\par}\\smallskip\n` : ""}${listeQuestions(g.questions.map(q => Object.assign({}, q, { enonce: q.consigne })), corrige, true)}
{\\small\\color{encre2}\\textbf{Capacités :} ${caps.map(id => `${texte(capParId(id).court || capParId(id).titre)}${ids.has(id) ? ` (p.~\\pageref{cap-${id}})` : ""}`).join(", ")}.\\par}\n`;
  TAILLE_MAX = 7.5;
  return t;
}
const listeBac = (l) => { const m = Math.ceil(l.length / 2), col = (a, d) => `\\begin{minipage}[t]{.48\\linewidth}\\vspace{0pt}\\small\\begin{tabularx}{\\linewidth}{@{}l@{\\hspace{6pt}}>{\\raggedright\\arraybackslash}X@{\\hspace{6pt}}r@{}}\n${a.map((p, i) => `\\balle{${d + i + 1}} & ${texte(p.titre)} & \\color{encre2}p.~\\pageref{bac-${p.id}}\\\\[3pt]`).join("\n")}\n\\end{tabularx}\\end{minipage}`;
  return `${col(l.slice(0, m), 0)}\\hfill${col(l.slice(m), m)}\\par\\medskip\n`; };
/* Sujets blancs à composer avec les exercices du livret : familles différentes, barème de l'épreuve. */
function sujetsTout(profil, l) {
  const prem = ["spe", "spec", "techno"].includes(profil), vus = new Set(), S = [];
  const ajouter = (nb, max, total) => { for (let g = 1; g < 400 && S.filter(x => x.nb === nb).length < max; g++) { const e = sujetProblemes(Alea(9000 + g), profil, nb).filter(p => l.includes(p)), k = e.map(p => p.id).sort().join(); if (e.some(p => vus.has(p.id)) || vus.has(k) || e.reduce((t, p) => t + p.points, 0) !== total) continue; e.forEach(p => vus.add(p.id)); vus.add(k); S.push({ nb, e }); } };
  if (prem) ajouter(2, 6, 14); else { if (profil === "tspe") ajouter(4, 5, 20); ajouter(2, 6, 10); }
  return `\\section{Des sujets blancs tout prêts}
Choisis une ligne et fais les exercices à la suite, en temps limité, sur copie.\\par\\smallskip
{\\renewcommand{\\arraystretch}{1.45}\\arrayrulecolor{sable}\\begin{tabularx}{\\linewidth}{@{}>{\\bfseries}l@{\\hspace{14pt}}X@{\\hspace{10pt}}r@{}}
${S.map(({ nb, e }, i) => `Sujet ${i + 1} & ${e.map(p => `n\\textsuperscript{o}~${l.indexOf(p) + 1}`).join(", ")} & \\color{encre2}${prem ? "14 points" : nb === 4 ? "20 points, 4 heures" : "10 points, 2 heures"}\\\\\\hline`).join("\n")}
\\end{tabularx}}\n`;
}
function chapitreBac(niveau, ids) {
  const profil = PROFIL_BAC[niveau], l = exosBac(profil), opt = ["texp", "tcomp"].includes(profil), prem = niveau.startsWith("Première");
  return `\\def\\bande{${bandeSimple("salto", .3)}}\\chapitre[${prem ? "Tous les exercices de la deuxième partie de l'épreuve anticipée que propose Tremplin pour ton enseignement : plusieurs questions qui s'enchaînent, sans calculatrice." : opt ? "Tous les exercices de type bac que propose Tremplin pour cette option. Elle est évaluée en classe, sans épreuve finale : ils servent à t'entraîner aux contrôles et à la rédaction. Calculatrice autorisée." : "Tous les exercices de bac que propose Tremplin en spécialité : cinq points, plusieurs questions qui s'enchaînent, calculatrice autorisée."} Sur ta copie, justifie chaque réponse.]{${prem ? "Épreuve anticipée, deuxième partie" : opt ? "Option de terminale" : "Épreuve écrite de terminale"}}{${l.length} exercices ${opt ? "de type bac" : "de bac"}}
\\begin{astuce}\\textbf{Pour te corriger}, scanne le QR code de l'exercice (ou ouvre l'onglet \\textbf{Bac} du site). Le même exercice s'ouvre avec d'autres nombres : indices, correction de chaque question, et la capacité à retravailler si tu bloques.\\end{astuce}
\\section{La liste}
${listeBac(l)}${sujetsTout(profil, l)}\\clearpage
${l.map((p, i) => exerciceBac(p, i + 1, ids, false)).join("\n")}`;
}
/* Sous chaque capacité : les exercices de bac du livret qui la travaillent. */
const renvoisBac = (id, l) => { const n = l.map((p, i) => [p, i + 1]).filter(([p]) => capsBac(p).includes(id)); return n.length ? `\\begin{astuce}\\textbf{Pour aller plus loin :} exercice${n.length > 1 ? "s" : ""} de bac ${n.map(([p, i]) => `n\\textsuperscript{o}~${i} (p.~\\pageref{bac-${p.id}})`).join(", ")}.\\end{astuce}\n` : ""; };

function sujet(profil, graine, corrige, niveau = "tous") {
  const P = PROFILS[profil], sj = composerSujet(Alea(graine), profil, P.questions, null, niveau);
  TAILLE_MAX = 5.8;
  const t = `\\begin{sujetblanc}{Sujet blanc \\textperiodcentered{} ${texte(P.court)}}{${P.questions} questions \\textperiodcentered{} ${P.minutes} min \\textperiodcentered{} sans calculatrice}
${corrige ? "" : "\\textbf{Nom :} \\makebox[5.5cm]{\\dotfill}\\hfill\\textbf{Classe :} \\makebox[3cm]{\\dotfill}\\par\\medskip\n"}{\\small\\color{encre2}Aucune justification n'est demandée : écris seulement le résultat.\\par}\\medskip
${listeQuestions(sj.map(q => q.item), corrige)}
\\end{sujetblanc}\n`;
  TAILLE_MAX = 7.5;
  return t;
}
// Sommaire en page de garde, avec la ligne « Ce livret appartient à » pour l'élève
const sommaire = (eleve) => String.raw`\thispagestyle{plain}
${eleve ? String.raw`\begin{tcolorbox}[enhanced,sharp corners,frame hidden,boxrule=0pt,colback=creme,left=12pt,right=12pt,top=10pt,bottom=12pt]
{\titremoyen\large Ce livret appartient à}\par\vspace{10pt}\textbf{Prénom et nom :} \makebox[7cm]{\color{encre2}\dotfill}\hfill\textbf{Classe :} \makebox[3cm]{\color{encre2}\dotfill}
\end{tcolorbox}\vspace{6pt}` : ""}
{\titre\fontsize{28}{30}\selectfont Au programme\par}\vspace{8pt}\motif\par\vspace{4pt}
\makeatletter\@starttoc{toc}\makeatother
`;
// Ouverture d'un domaine : résumé, puis la liste de ses capacités comme sur la carte du site
function ouvertureDomaine(d, k) {
  const lignes = d.capacites.map((id, i) => `\\balle{${i + 1}} & ${texte(capParId(id).titre)} & \\color{encre2}p.~\\pageref{cap-${id}}\\\\[4pt]`).join("\n");
  return `\\def\\bande{${bandeDomaine(d)}}\\def\\largeurtitre{8.6cm}\\chapitre[${convertir(d.resume)}]{${texte(NOMS[d.niveau] || d.niveau)}, domaine ${k}}{${texte(d.titre)}}
\\begin{tcolorbox}[plat,left=0pt,right=0pt,top=10pt,bottom=8pt]
{\\titremoyen\\large Les ${d.capacites.length} capacités de ce domaine}\\par\\vspace{8pt}
\\begin{tabularx}{\\linewidth}{@{}c@{\\hspace{8pt}}X@{\\hspace{8pt}}r@{}}
${lignes}
\\end{tabularx}
\\end{tcolorbox}
\\begin{astuce}\\textbf{Sur le site}, ouvre \\textbf{Ma carte}, puis ce domaine : le test de positionnement (une question par capacité, sans note) te dit par où commencer.\\end{astuce}\n`;
}
// Carnet de route : une ligne par capacité, à remplir au fil des séances
function carteProgression(doms = DOMAINES) {
  const blocs = doms.map(d => `\\rowcolor{creme}\\multicolumn{5}{@{\\hspace{6pt}}l}{\\rule{0pt}{15pt}\\titremoyen ${texte(d.niveau)} \\textperiodcentered{} ${texte(d.titre)}}\\\\[3pt]\n` +
    d.capacites.map((id, i) => `\\balle{${i + 1}} & ${texte(capParId(id).titre)} & \\color{encre2}\\pageref{cap-${id}} & \\boites{0}{nv} & \\footnotesize J+2\\,\\caseavide\\ \\ J+7\\,\\caseavide\\ \\ J+21\\,\\caseavide\\\\[1pt]`).join("\n")).join("\n");
  const serre = doms.reduce((t, d) => t + d.capacites.length, 0) > 24;
  return String.raw`\clearpage
\section{Ma carte de progression}
Colorie une case à chaque réussite du premier coup, comme sur le site. Quand la capacité est \textbf{acquise} (trois cases), coche les révisions faites : 2 jours, 7 jours, puis 21 jours plus tard.
\par\medskip
{\renewcommand{\arraystretch}{${serre ? "1.02" : "1.5"}}
\begin{tabularx}{\linewidth}{@{\hspace{4pt}}c@{\hspace{7pt}}X@{\hspace{6pt}}r@{\hspace{10pt}}c@{\hspace{10pt}}l@{}}
\multicolumn{2}{@{}l}{\footnotesize\bfseries\color{encre2}CAPACITÉ} & \footnotesize\bfseries\color{encre2}PAGE & \footnotesize\bfseries\color{encre2}MAÎTRISE & \footnotesize\bfseries\color{encre2}RÉVISIONS\\[2pt]
${blocs}
\end{tabularx}}
`;
}

// Séries d'automatismes par famille : une question par type de question du site (niv 2 : seconde ; niv 1 : première).
function seriesAuto(niv, graine, corrige) {
  TAILLE_MAX = 5.8;
  const t = FAMILLES.map((f, k) => { const gens = f.gens.filter(g => g.niv === niv); return gens.length ? `\\needspace{12\\baselineskip}\\begin{sujetblanc}{${texte(f.titre)}}{${gens.length} question${gens.length > 1 ? "s" : ""}, sans calculatrice}
${listeQuestions(gens.map((g, i) => g.f.call(g, Alea(graine + 101 * k + 7919 * i))), corrige)}
\\end{sujetblanc}\n` : ""; }).join("");
  TAILLE_MAX = 7.5;
  return t;
}
// Automatismes de seconde : la liste du programme, puis des séries flash sur papier
function automatismesSeconde(corrige) {
  const liste = PROGRAMME_AUTOMATISMES.map(b => `\\begin{tcolorbox}[plat,breakable,left=0pt,right=0pt,top=8pt,bottom=7pt,before skip=5pt,after skip=5pt]
{\\titremoyen\\fontsize{12.5}{15}\\selectfont ${texte(b.titre)}}\\par\\vspace{3pt}{\\small\\begin{itemize}[itemsep=1pt,topsep=2pt]\n${b.items.map(t => `\\item ${texte(t)}`).join("\n")}\n\\end{itemize}}
\\end{tcolorbox}`).join("\n");
  const series = seriesAuto(2, 3101, corrige);
  return `\\chapitre[${corrige ? "La liste « Automatismes » du programme de seconde, que le site entraîne en entier, puis une question corrigée de chacun des " + nSeconde + " types." : "Les automatismes sont les réflexes de calcul et de lecture qu'il faut avoir sans réfléchir. Ils sont évalués en seconde et encore à l'épreuve anticipée de première. Voici la liste du programme, puis une question de chacun des " + nSeconde + " types que propose le site."}]{Seconde \\textperiodcentered{} automatismes}{Automatismes de seconde}
\\section{La liste du programme}
${liste}
\\begin{astuce}\\textbf{Sur le site}, l'onglet \\textbf{Flash} propose une série de 10 questions sur chacun de ces blocs, ou tout mélangé. Les nombres changent à chaque série.\\end{astuce}
\\clearpage
\\section{Séries sur papier}
${series}`;
}

// Mode d'emploi, pour l'élève (le livret) ou vu par le professeur (les guides)
const utiliser = (titre, carte, doms) => String.raw`\chapitre[Tremplin est un site gratuit, sans compte : \textbf{stexsnt.github.io/tremplin}. Il fonctionne sur ordinateur, tablette et téléphone, et même sans connexion après une première visite. Ta progression reste dans ton navigateur.]{Mode d'emploi}{${titre}}
\section{Trois temps pour reprendre pied}
\begin{tcbraster}[raster columns=3,raster equal height,raster column skip=9pt,raster before skip=4pt]
\etape{1}{Faire le point}{Pour chaque domaine, un test court (une question par capacité) repère ce qui est acquis et ce qui coince. Il n'y a pas de note.}
\etape{2}{Travailler une capacité}{Trois onglets : \textbf{Comprendre} (l'essentiel, la méthode, le piège, un exemple), \textbf{Pas à pas} (un exercice découpé en petites questions), \textbf{S'entraîner} (des exercices sans fin).}
\etape{3}{Consolider}{Trois réussites de suite, du premier coup et sans indice : la capacité est \textbf{acquise}. Elle revient en révision 2 jours puis 7 jours plus tard ; réussies, elle est \textbf{consolidée}.}
\end{tcbraster}
\begin{center}\begin{minipage}{\linewidth}\centering\ecran[.78\linewidth]{accueil.png}\par\vspace{3pt}{\small\color{encre2}L'accueil. Touche ta classe sur le plongeoir : 3 pour la seconde, 5 pour la première, 10 pour la terminale. Dessous, un couloir de nage par domaine ; chaque flotteur est une capacité et prend sa couleur quand tu progresses.}\end{minipage}\end{center}
\begin{center}\begin{minipage}{\linewidth}\centering\ecran[.92\linewidth]{sommaire.png}\par\vspace{3pt}{\small\color{encre2}Plus bas, tout ce que contient Tremplin : les sept parcours, leurs capacités et leurs exercices de bac.}\end{minipage}\end{center}
\section{Les niveaux d'une capacité}
{\renewcommand{\arraystretch}{1.55}\arrayrulecolor{sable}
\begin{tabularx}{\linewidth}{@{}l@{\hspace{10pt}}c@{\hspace{12pt}}X@{}}
\statut{nv}{Non évalué} & \boites{0}{nv} & Tu n'as pas encore travaillé la capacité.\\\hline
\statut{tr}{À travailler} & \boites{0}{tr} & Échec au test ou erreurs répétées : commence par l'onglet \textbf{Comprendre}.\\\hline
\statut{ec}{En cours} & \boites{2}{ec} & Une ou deux réussites du premier coup : continue !\\\hline
\statut{ac}{Acquis} & \boites{4}{ac} & Trois réussites de suite : des révisions sont programmées.\\\hline
\statut{co}{Consolidé} & \boites{5}{co} & Les révisions espacées sont réussies ; un dernier rappel viendra 21 jours plus tard.\\
\end{tabularx}}

\section{Une capacité, trois onglets}
\begin{center}\def\reperesEcran{\repereEn{.018}{.731}{1}\repereEn{.018}{.547}{2}\repereEn{.018}{.662}{3}\repereEn{.018}{.482}{4}\repereEn{.018}{.407}{5}\repereEn{.557}{.09}{6}}\ecran[.95\linewidth]{capacite.png}\end{center}
\begin{tabularx}{\linewidth}{@{}c@{\hspace{7pt}}X@{\hspace{12pt}}c@{\hspace{7pt}}X@{}}
\repere{1} & Ce que dit le \textbf{programme officiel}. & \repere{2} & Ton \textbf{niveau} : cinq flotteurs et une pastille.\\[3pt]
\repere{3} & L'\textbf{objectif}, la durée, les \textbf{prérequis} avec ton niveau et les \textbf{exercices de bac} qui travaillent la capacité, et leur version papier. & \repere{4} & Les \textbf{trois onglets}, dans l'ordre.\\[3pt]
\repere{5} & \textbf{La méthode}, et à côté \textbf{l'essentiel}. & \repere{6} & \textbf{Le piège} : l'erreur la plus fréquente.\\
\end{tabularx}
\par\medskip
\begin{center}\begin{minipage}{\linewidth}\centering\ecran[.74\linewidth]{carte.png}\par\vspace{3pt}{\small\color{encre2}\textbf{Ma carte} : un domaine est un plongeon, chaque position est une capacité, de la couleur de ton niveau. En jaune, la prochaine à travailler. À droite, les autres domaines et parcours.}\end{minipage}\end{center}
\section{Écrire ses réponses}
\begin{minipage}[t]{.6\linewidth}\vspace{0pt}
La case réponse est un clavier mathématique. Sur téléphone ou tablette, un clavier spécial s'ouvre quand tu la touches.\par\smallskip
{\renewcommand{\arraystretch}{1.6}\arrayrulecolor{sable}
\begin{tabularx}{\linewidth}{@{}>{\raggedright\arraybackslash}p{3cm}X@{}}
\footnotesize\bfseries\color{encre2}POUR ÉCRIRE & \footnotesize\bfseries\color{encre2}TAPE\\\hline
une fraction $\frac{3}{4}$ & \touche{3/4} puis \touche{$\to$}\\\hline
une puissance $x^2$ & \touche{x\textasciicircum 2} puis \touche{$\to$}\\\hline
un décimal & \touche{2,5} ou \touche{2.5}\\\hline
un produit & \touche{*}\\\hline
$\pi$ et $\infty$ & \touche{pi} et \touche{oo}\\\hline
plusieurs solutions & \touche{3 ; -2}\\\hline
un intervalle & les bornes, puis touche les crochets pour les retourner\\
\end{tabularx}}
\par\medskip
Une réponse juste mais mal présentée (fraction non simplifiée, expression pas complètement développée\ldots) reçoit « \textbf{Presque} » avec ce qu'il reste à faire. Une erreur classique reçoit son \textbf{explication}, pas un simple « faux ».
\end{minipage}\hfill
\begin{minipage}[t]{.34\linewidth}\vspace{0pt}\centering
\telephone[4.25cm]{telephone.png}\par\vspace{8pt}
{\small\color{encre2}Une erreur classique : le site la reconnaît et l'explique.}
\end{minipage}
\par\medskip
\begin{minipage}[c]{.62\linewidth}\centering\ecran[\linewidth]{graphique.png}\end{minipage}\hfill
\begin{minipage}[c]{.34\linewidth}\raggedright Certains exercices se répondent \textbf{sur un repère} : placer un point, tracer une droite, une tangente ou une asymptote. Touche le repère (ou clique) : le point se cale sur le quadrillage ; pour une droite, place deux points. Au clavier : les flèches, puis Entrée.\end{minipage}
\section{Séance du jour, Flash et Bac}
\begin{itemize}
\item \textbf{Séance} : les révisions du jour et les capacités en cours, rassemblées pour toi. Quelques minutes suffisent.
\item \textbf{Flash} : 10 questions sur les automatismes de seconde, corrigées aussitôt, sur un thème au choix ou tout mélangé. Chaque question manquée est rappelée à la fin avec sa réponse. Essaie de battre ton record.
\item \textbf{Bac} : en première, les deux parties de l'épreuve anticipée de mathématiques, sans calculatrice. \textbf{Automatismes} (6 points) : des sujets blancs de questions à réponses courtes, avec ou sans chronomètre, corrigés à la fin. \textbf{Exercices} (14 points) : des exercices à plusieurs questions qui s'enchaînent, à faire question par question avec indices et corrections, ou en sujet blanc de deux ou trois exercices noté sur 14. En terminale, des exercices de 5 points, calculatrice autorisée, en demi-sujets ou en sujets complets de quatre exercices. Ces exercices sont écrits d'après les sujets de bac (spécialité de 2021 à 2026 ; pour les options, sujets de S et d'ES de 2017 à 2019, adaptés aux programmes actuels) ; la page de chaque capacité indique ceux qui la travaillent et en propose une version papier.
\end{itemize}
\begin{center}\begin{minipage}{\linewidth}\centering\ecran[.8\linewidth]{epreuve2.png}\par\vspace{3pt}{\small\color{encre2}Un sujet blanc de deuxième partie : comme en 2026, deux ou trois exercices pour 14 points (ici 5 + 5 + 4), avec un chronomètre.}\end{minipage}\end{center}
\section{Les devoirs de ton professeur}
Ton professeur peut te donner un \textbf{devoir} : quelques capacités à acquérir avant une date. Ouvre le lien qu'il t'envoie, ou scanne son QR code : le devoir s'affiche sur ton accueil, avec ce qui est déjà acquis et un bouton pour continuer. Une capacité du devoir compte quand elle est \textbf{acquise}. Quand tu as fini, envoie ton code depuis ton profil : ton professeur verra ton avancée.
\begin{center}\begin{minipage}{\linewidth}\centering\ecran[.8\linewidth]{devoir.png}\par\vspace{3pt}{\small\color{encre2}Un devoir : la date limite, les capacités, et la suivante à travailler.}\end{minipage}\end{center}

\section{Envoyer sa progression au professeur}
Dans \textbf{Profil}, indique ton prénom, l'initiale de ton nom et ta classe, puis touche « \textbf{Code pour mon professeur} ». Envoie ce code par l'ENT ou par message. Toujours dans le profil, « \textbf{Voir et imprimer mon bilan} » donne une page récapitulative : tes points forts, ce qui reste à retravailler, le niveau de chaque capacité. Elle s'imprime ou s'enregistre en PDF, pour un conseil de classe ou un rendez-vous.
\begin{center}\ecran[.74\linewidth]{bilan.png}\end{center}
\begin{astuce}\textbf{Ne perds pas ton travail.} Ta progression vit dans ton navigateur : si on le nettoie, elle disparaît. Dans \textbf{Profil}, touche « Enregistrer ma progression » de temps en temps ; le fichier se restaure en un geste, sur n'importe quel appareil.\end{astuce}
${carte ? carteProgression(doms) : ""}`;

const nbNiv = niv => DOMAINES.filter(d => d.niveau === niv).reduce((n, d) => n + d.capacites.length, 0);
const nSeconde = FAMILLES.reduce((n, f) => n + f.gens.filter(g => g.niv === 2).length, 0);
const miseEnOeuvre = String.raw`\chapitre[Tremplin s'adresse d'abord aux élèves en difficulté. Il ne remplace pas le cours : il permet à chacun de repérer ses manques, de les reprendre au bon niveau et de les ancrer dans la durée.]{Pour l'enseignant}{Mise en œuvre}
\section{Évaluer, remédier, consolider}
\begin{tcbraster}[raster columns=3,raster equal height,raster column skip=9pt,raster before skip=4pt]
\etape{1}{Évaluer}{Un test de positionnement par domaine : une question par capacité, sans note. Dix minutes pour une carte de la classe.}
\etape{2}{Remédier}{Fiche, exemple dévoilé pas à pas, exercice guidé, puis exercices tirés au hasard. Chaque \textbf{erreur classique} reçoit un message ciblé.}
\etape{3}{Consolider}{Trois réussites du premier coup et sans indice valident la capacité ; des révisions suivent à 2, 7 puis 21 jours (répétition espacée).}
\end{tcbraster}
\begin{astuce}Par exemple, à la réponse $x^2+9$ pour $(x+3)^2$, l'élève lit : « $(a+b)^2$ n'est pas égal à $a^2+b^2$ : il manque le double produit $2ab$ », plutôt qu'un simple « faux ».\end{astuce}
\section{Correction automatique}
Les réponses sont vérifiées exactement (calcul sur les fractions et les polynômes, sans arrondi), et leur \textbf{forme} est contrôlée : développée et réduite, factorisée complètement, fraction irréductible, une seule puissance, écriture décimale, crochets d'un intervalle. Une valeur juste mais mal présentée reçoit « Presque », avec ce qu'il reste à faire. Les ensembles de solutions et les intervalles ont leur propre zone de saisie.
\section{Conformité aux programmes}
Les ${nbNiv("Seconde")} capacités de seconde suivent le programme du BO n\textsuperscript{o}~14 du 2 avril 2026 : calcul numérique et algébrique, nombres réels, fonctions, vecteurs et géométrie repérée, statistiques et probabilités. Comme le précise ce programme, le calcul d'une probabilité à l'aide d'une partition de l'univers n'est pas proposé en seconde : il arrive en première. Les ${nbNiv("Première")} capacités de première suivent le programme de l'enseignement de spécialité : suites, second degré, dérivation, exponentielle, trigonométrie, produit scalaire, probabilités conditionnelles et variables aléatoires. Deux autres parcours suivent les programmes de première du même BO : les mathématiques spécifiques intégrées à l'enseignement scientifique (${nbNiv("Première spécifique")} capacités) et la première technologique, STMG comprise (${nbNiv("Première techno")} capacités) ; ils partagent certaines capacités avec la seconde et la spécialité, sans discriminant ni formule hors programme. En terminale, ${nbNiv("Terminale")} capacités portent sur les contenus communs au programme de spécialité en vigueur (2019) et à celui du BO du 2 avril 2026, applicable à la rentrée 2027 ; ${nbNiv("Maths expertes")} capacités couvrent l'option maths expertes (programme de 2019, toujours en vigueur) et ${nbNiv("Maths complémentaires")} l'option maths complémentaires, qui reprend plusieurs capacités de la spécialité. Chaque élève choisit son parcours sur sa carte.

L'onglet \textbf{Bac} suit la note de service du 11 septembre 2026 (BO spécial n\textsuperscript{o}~4) : première partie notée sur 6 points, questions à réponses courtes, sans calculatrice ; deuxième partie notée sur 14 points, des exercices à questions enchaînées (${PROBLEMES.filter(p => p.profils.some(x => ["spe", "spec", "techno"].includes(x))).length} exercices aux nombres tirés au hasard, répartis selon l'enseignement, avec une aide au calcul quand il le faut). Les automatismes sont ceux des programmes de première (liste identique en spécialité, en mathématiques spécifiques et en voie technologique), auxquels s'ajoutent ceux de seconde que ces programmes demandent d'entretenir. Par défaut, un sujet reprend le format des sujets de juin 2026 : 8 questions en voie générale, 12 en voie technologique. Le professeur peut choisir le niveau (seconde, première ou les deux), les familles, le nombre de questions et la durée.
L'onglet \textbf{Flash} couvre toute la liste « Automatismes » du programme de seconde (${nSeconde} types de questions aux nombres tirés au hasard) : séries de 10 questions sur un thème ou tout mélangé, liste du programme bloc par bloc avec une série par bloc, bilan qui rappelle chaque question manquée et sa réponse.
\begin{center}\ecran[.86\linewidth]{flash.png}\par\vspace{3pt}{\small\color{encre2}L'onglet Flash : un thème, ou un bloc du programme d'automatismes de seconde.}\end{center}
\begin{center}\ecran[.86\linewidth]{bac.png}\par\vspace{3pt}{\small\color{encre2}L'onglet Bac : enseignement, niveau, familles, nombre de questions, durée.}\end{center}
\section{En classe}
\begin{itemize}
\item \textbf{En début de chapitre ou d'année} : le test de positionnement d'un domaine (10 minutes environ) donne une carte de la classe.
\item \textbf{En accompagnement personnalisé} : les \textbf{groupes de besoin} de l'espace professeur indiquent, pour chaque capacité, les élèves à faire travailler ; chacun suit l'onglet Comprendre puis Pas à pas, sur téléphone ou en salle informatique ; la feuille d'exercices de bac de la capacité sert de prolongement sur papier.
\item \textbf{En rituel} : une série Flash (5 à 10 minutes) sur un bloc du programme d'automatismes, ou un sujet blanc d'automatismes.
\item \textbf{Sur papier} : l'onglet Bac propose une \textbf{version papier} des deux parties : 1 à 4 sujets différents (A, B, C, D) et leurs corrigés, prêts à imprimer, grilles foncées pour la photocopie ; en deuxième partie, des lignes pour rédiger. Depuis la page d'une capacité, une \textbf{feuille d'exercices de bac} qui la travaillent (première ou terminale, 1 à 4 exercices, questions de la capacité repérées par un losange), avec son corrigé : utile pour un groupe de besoin.
\item \textbf{Avec les livrets} : un livret par parcours, à imprimer ou à distribuer en PDF. Chacun contient toutes les capacités du parcours (fiche, exemple, au moins quatre exercices) et tous ses exercices de bac, avec un QR code qui ouvre l'exercice corrigé sur le site.
\end{itemize}
\section{Le Grand oral}
En terminale, la page \textbf{Grand oral} (dans le menu, et depuis l'accueil) prépare l'épreuve selon les règles de la session 2027 (notes de service du 10 septembre 2026 : deux temps de 10 minutes, plus de temps sur l'orientation, coefficient 8 en voie générale). Elle explique comment construire une problématique, avec sept exemples « première idée, problématique » et des questions transversales, puis les 10 minutes d'exposé, l'échange, les 20 minutes de préparation et les travers à éviter.
\begin{center}\begin{minipage}{\linewidth}\centering\ecran[.86\linewidth]{grandoral.png}\par\vspace{3pt}{\small\color{encre2}Le haut de la page : le déroulement de l'épreuve et les sections.}\end{minipage}\end{center}
Quatre outils servent en accompagnement personnalisé ou à la maison :
\begin{itemize}
\item un \textbf{atelier} pour les deux questions (problématique, notions, plan, réponse en une phrase, questions du jury à préparer), qui signale une question de définition, une question trop courte, un catalogue ou une notion de maths expertes, et imprime une fiche à apporter en entretien ;
\item un \textbf{chronomètre} (exposé, échange, préparation) qui donne des repères : motivation dite, plan annoncé, mi-parcours, conclusion ;
\item un \textbf{tirage de questions de jury} (approfondir, modèle, représentations, définitions, méthodes, recul, juré curieux), pour s'entraîner par deux ;
\item une \textbf{auto-évaluation} sur la grille indicative, qui désigne un point d'appui et une priorité.
\end{itemize}
Le livret de terminale spécialité reprend ces contenus sur papier, avec deux fiches de travail à remplir et la grille à cocher. Le travail de l'élève reste dans son navigateur et n'apparaît pas dans son code de progression.
\section{L'espace professeur}
Lien « Espace professeur » en bas du site. Les élèves vous envoient leur code (préfixe \texttt{TRE1}) ; vous collez tous les codes reçus, toutes classes mélangées : ils se rangent seuls.
\begin{center}\ecran[.92\linewidth]{prof.png}\par\vspace{3pt}{\small\color{encre2}Avec deux classes fictives : la part d'élèves qui maîtrisent chaque capacité.}\end{center}
\begin{itemize}
\item un tableau élèves $\times$ capacités (niveau de chaque capacité, exercices faits, progrès depuis le code précédent, meilleur score Flash, dernier sujet blanc), filtrable par domaine et triable par colonne ;
\item les \textbf{groupes de besoin} : pour chaque capacité, les élèves « à travailler » et « en cours », les capacités les plus problématiques en premier, avec un lien et un QR code qui ouvrent directement la capacité (à envoyer par l'ENT au groupe), et, quand des exercices de bac la travaillent, leur feuille à imprimer avec corrigé (de première ou de terminale selon la classe) ;
\item les \textbf{devoirs} : vous choisissez des capacités et une date limite, Tremplin fabrique un lien et un QR code ; l'élève voit le devoir sur son accueil, et le menu « Afficher » du tableau de classe montre qui l'a reçu et où chacun en est ;
\item un lien et un QR code de classe (la classe est alors préremplie dans le profil de l'élève), l'export CSV, l'impression du tableau, la sauvegarde des classes dans un fichier.
\end{itemize}
\begin{center}\begin{minipage}{\linewidth}\centering\ecran[.86\linewidth]{prof-devoir.png}\par\vspace{3pt}{\small\color{encre2}Un devoir créé : son lien et son QR code, à envoyer par l'ENT ou à projeter.}\end{minipage}\end{center}
\begin{astuce}\textbf{Rien n'est envoyé sur Internet} : pas de compte, pas de serveur. Tout est calculé dans votre navigateur, à partir des codes que les élèves vous transmettent.\end{astuce}
`;

/* ---------- Grand oral (livret de terminale) ---------- */
const goT = t => texte(String(t).replace(/\u00a0/g, " "));
const lignesEcrire = n => Array.from({ length: n }, () => "\\makebox[\\linewidth]{\\color{sable2}\\dotfill}").join("\\\\[6pt]\n");
function ficheGO(k) {
  const champ = (titre, n) => `{\\small\\bfseries ${titre}}\\par\\vspace{2pt}${lignesEcrire(n)}\\par\\vspace{7pt}`;
  return `\\begin{entrainement}[Ma question ${k}]
${champ("Ma problématique", 2)}${champ("Adossée à (spécialité, ou les deux si elle est transversale)", 1)}${champ("Pourquoi je l'ai choisie (je le dis au début de l'exposé)", 2)}${champ("Les notions du programme que je mobilise", 2)}${champ("Partie 1", 1)}${champ("Partie 2", 1)}${champ("Partie 3 (facultative)", 1)}${champ("Ma réponse en une phrase (le début de ma conclusion)", 2)}${champ("Les questions du jury que je prépare", 2)}
{\\small\\bfseries Ma question passe-t-elle le test ?}\\par\\vspace{3pt}
{\\small ${GO.GO_CRITERES.map(([, t]) => `\\caseavide\\ \\ ${goT(t)}`).join("\\par\\vspace{2pt}\n")}\\par}
\\end{entrainement}\n`;
}
function grandOral() {
  const ex = GO.GO_EXEMPLES.map(e => `{\\color{encre2}${goT(e.avant)}}\\par{\\footnotesize\\itshape\\color{encre2}${goT(e.defaut)}} & \\textbf{${goT(e.apres)}}\\par{\\footnotesize\\color{encre2}${goT(e.notions)}}\\\\\\hline`).join("\n");
  const cats = [...new Set(GO.GO_JURY.map(([c]) => c))];
  const jury = cats.map(c => `\\item[\\textbf{${goT(c)}}] ${GO.GO_JURY.filter(([x]) => x === c).map(([, q]) => goT(q)).join(" \\quad ")}`).join("\n");
  const grille = GO.GO_GRILLE.map(c => `\\textbf{${goT(c.nom)}} & ${c.desc.map(d => `\\caseavide\\ {\\footnotesize ${goT(d)}}`).join(" & ")}\\\\\\hline`).join("\n");
  return String.raw`\chapitre[Vingt minutes pour défendre une idée avec ce que tu as appris. Les règles de la session 2027, une méthode pour construire ta problématique, deux fiches de travail et une grille pour t'évaluer. Sur le site, la page \textbf{Grand oral} ajoute un atelier, un chronomètre et un tirage de questions du jury.]{Terminale \textperiodcentered{} l'autre épreuve de juin}{Préparer le Grand oral}
\section{L'épreuve, session 2027}
\begin{tcbraster}[raster columns=3,raster equal height,raster column skip=9pt,raster before skip=4pt]
\etape{20}{Préparation}{Sur la question que le jury choisit parmi tes deux. Tu peux préparer un support sur papier (plan, mots-clés, schéma), non évalué. Pas de calculatrice.}
\etape{10}{Exposé, debout}{Tu dis pourquoi tu as choisi la question, puis tu la développes et tu y réponds. En principe, le jury ne t'interrompt pas.}
\etape{10}{Échange}{Le jury t'amène à préciser et approfondir, sur tout le programme du cycle terminal en lien avec ton exposé. Tableau possible.}
\end{tcbraster}
\begin{astuce}\textbf{Nouveau en 2027.} Une note de service du 10 septembre 2026 remplace les règles de 2021 : le troisième temps, sur le projet d'orientation, disparaît ; l'exposé passe de 5 à 10 minutes ; le coefficient passe de 10 à \textbf{8} en voie générale (de 14 à 12 en voie technologique).\end{astuce}
\begin{itemize}
\item Tu prépares \textbf{deux questions} avec tes professeurs. Elles ne portent pas sur la même spécialité : une par spécialité, une sur une spécialité et une transversale, ou deux transversales. Elles figurent sur une feuille signée par tes professeurs, avec le cachet du lycée.
\item Le jury a deux membres, qui ne sont pas tes professeurs. L'un enseigne la spécialité de la question retenue, l'autre peut venir de n'importe quelle discipline.
\item La note est globale. La question elle-même n'est pas notée, mais c'est elle qui te permet d'argumenter.
\item Sans questions, avec une seule ou avec des questions qui ne respectent pas la règle des deux spécialités, l'épreuve n'a pas lieu : tu es convoqué à la session de remplacement, et une nouvelle fois sans questions conformes, ta note est 0.
\end{itemize}
\needspace{7\baselineskip}\begin{piege}\textbf{Maths expertes, maths complémentaires.} Tu peux citer une notion de maths expertes, mais ta problématique doit reposer sur le programme de spécialité. Les maths complémentaires sont une option, pas une spécialité : elles peuvent servir l'argumentation d'une question adossée à une autre spécialité, sans la porter.\end{piege}
\section{Construire ta problématique}
Un \textbf{thème} est un domaine (« les probabilités »), un \textbf{sujet} le précise (« les tests de dépistage »), une \textbf{problématique} pose la question que ton exposé va trancher (« Un test positif signifie-t-il qu'on est malade ? »).
\begin{methode}\begin{enumerate}
\item \textbf{Pars de ce qui t'intrigue} : un objet, une situation, un chiffre surprenant, un exercice qui t'a plu. Note ces idées dès la première.
\item \textbf{Repère les notions du programme} (première et terminale) qui l'éclairent. Il en faut au moins deux : elles feront ton argumentation.
\item \textbf{Trouve l'enjeu} : ce qui surprend, fait débat, permet de décider ou de prévoir.
\item \textbf{Formule une vraie question} : ouverte, courte, compréhensible par le juré non spécialiste. \emph{Comment\ldots{}}, \emph{Pourquoi\ldots{}}, \emph{Dans quelle mesure\ldots{}}, \emph{Peut-on\ldots{}}, \emph{Faut-il\ldots{}}
\item \textbf{Teste-la} : peux-tu écrire ta réponse en une phrase, et la justifier en deux ou trois étapes en 10 minutes ?
\end{enumerate}\end{methode}
\needspace{12\baselineskip}
{\renewcommand{\arraystretch}{1.45}\arrayrulecolor{sable}
\begin{tabularx}{\linewidth}{@{}>{\raggedright\arraybackslash}p{6.2cm}@{\hspace{12pt}}>{\raggedright\arraybackslash}X@{}}
\footnotesize\bfseries\color{encre2}PREMIÈRE IDÉE, ET CE QUI COINCE & \footnotesize\bfseries\color{encre2}UNE PROBLÉMATIQUE, ET SES NOTIONS\\\hline
${ex}
\end{tabularx}}
\par\medskip
\textbf{Des questions transversales.} ${GO.GO_TRANSVERSALES.map(([sp, q, n]) => String.raw`\textbf{Maths et ${goT(sp)}} : ${goT(q)} {\small\color{encre2}(${goT(n)})}`).join(" ; ")}.
\section{Les 10 minutes d'exposé et les 20 minutes de préparation}
{\renewcommand{\arraystretch}{1.5}\arrayrulecolor{sable}
\begin{tabularx}{\linewidth}{@{}>{\bfseries\color{terre}}l@{\hspace{12pt}}X@{}}
0:00 & \textbf{Accroche et motivation} : une situation ou un chiffre qui donne envie d'écouter, puis pourquoi tu as choisi cette question.\\\hline
1:30 & \textbf{Ta question et ton plan}, énoncés lentement.\\\hline
2:00 & \textbf{Le développement} : une idée par partie, avec sa notion et un exemple chiffré ou un schéma.\\\hline
8:30 & \textbf{La conclusion} : d'abord la réponse à ta question en une phrase, puis ses limites et une ouverture.\\
\end{tabularx}}
\par\medskip
\begin{astuce}\textbf{Pendant les 20 minutes.} De 0 à 2 min : écris ta première phrase et ta réponse finale. De 2 à 12 min : ton support, en blocs numérotés et en mots-clés, avec la formule ou le schéma pivot. De 12 à 17 min : le minutage dans la marge et deux ou trois questions du jury. De 17 à 20 min : répète ton début à voix basse.\end{astuce}
\textbf{Des maths à l'oral} : un calcul clé plutôt qu'une démonstration complète (garde le détail pour l'échange) ; un exemple chiffré simple ; chaque terme technique défini d'une phrase ; les hypothèses de ton modèle et ses limites ; un schéma assez grand pour être montré.
\section{L'échange avec le jury}
Ce n'est pas une interrogation de cours : c'est un entretien argumentatif. Écoute la question jusqu'au bout, prends trois secondes, réponds d'abord puis développe, relie à ton exposé. Si tu ne sais pas, dis-le, puis propose ce que tu sais de proche. Une objection n'est pas un piège : discute-la. Voici des questions que posent les jurys ; entraîne-toi à y répondre à voix haute, en une minute.
\begin{description}[leftmargin=0pt,itemsep=4pt,font=\normalfont]
${jury}
\end{description}
\section{Les travers à éviter}
{\renewcommand{\arraystretch}{1.4}\arrayrulecolor{sable}
\begin{tabularx}{\linewidth}{@{}>{\raggedright\arraybackslash}p{5.6cm}@{\hspace{12pt}}>{\raggedright\arraybackslash}X@{}}
\footnotesize\bfseries\color{rouge}AU LIEU DE & \footnotesize\bfseries\color{st-ac}FAIS PLUTÔT\\\hline
${GO.GO_TRAVERS.map(([a, b]) => String.raw`$\times$\ \textbf{${goT(a)}} & ${goT(b)}\\\hline`).join("\n")}
\end{tabularx}}
\section{Mes deux questions}
${ficheGO(1)}\clearpage
${ficheGO(2)}
\clearpage
\section{M'évaluer après une répétition}
Fais-toi écouter, ou filme-toi, puis coche ton niveau sur chaque critère de la grille du jury. Recommence quelques jours plus tard : la colonne cochée doit glisser vers la droite.
\par\medskip
{\renewcommand{\arraystretch}{1.35}\arrayrulecolor{sable}\setlength{\tabcolsep}{4pt}
\begin{tabularx}{\linewidth}{@{}>{\raggedright\arraybackslash}p{2.6cm}*{4}{>{\raggedright\arraybackslash}X}@{}}
& ${GO.GO_NIVEAUX.map(n => String.raw`\footnotesize\bfseries\color{encre2}${goT(n).toUpperCase()}`).join(" & ")}\\\hline
${grille}
\end{tabularx}}
\needspace{13\baselineskip}\section{Sur le site}
\begin{minipage}[c]{.3\linewidth}\ecran[\linewidth]{grandoral-atelier.png}\end{minipage}\hfill
\begin{minipage}[c]{.64\linewidth}La page \textbf{Grand oral} reprend tout ce chapitre, avec un \textbf{atelier} pour tes deux questions (des repères sur la formulation, une fiche à imprimer), un \textbf{chronomètre} qui te dit où tu devrais en être, un \textbf{tirage de questions du jury} et la grille d'auto-évaluation.\par\medskip\centering\colorbox{white}{\qrcode[height=2.2cm]{${SITE}\#/grandoral}}\par{\footnotesize\color{encre2}stexsnt.github.io/tremplin, puis Grand oral}\end{minipage}
`;
}

/* Guide de l'enseignant : les questions du jury avec ce qu'il attend et un exemple de réponse.
   Ces réponses ne sont PAS publiées : le dépôt est public, elles vivent donc hors du dépôt, dans
   tools/prive/jury-reponses.json (ignoré par git). Sans ce fichier, le chapitre est simplement omis. */
function juryCorrige() {
  const f = path.join(__dirname, "prive", "jury-reponses.json");
  if (!fs.existsSync(f)) { console.warn("tools/prive/jury-reponses.json absent : guide sans les réponses attendues du Grand oral."); return ""; }
  const R = JSON.parse(fs.readFileSync(f, "utf8")), cats = [...new Set(R.questions.map(r => r.categorie))];
  const sansRep = GO.GO_JURY.filter(([, q]) => !R.questions.some(r => r.question.replace(/\s/g, "") === q.replace(/\s/g, "")));
  if (sansRep.length) console.warn(`Grand oral : ${sansRep.length} question(s) du site sans réponse attendue dans jury-reponses.json.`);
  return String.raw`\chapitre[Les ${R.questions.length} questions du tirage de la page Grand oral, avec, pour chacune, ce qu'attend le jury et un exemple de réponse. Ces réponses ne figurent pas sur le site : à utiliser en classe, après que l'élève a répondu à voix haute.]{Terminale \textperiodcentered{} Grand oral : réponses attendues}{Les questions du jury}
Les exemples portent tous sur le même exposé, celui qui sert de modèle sur la page : \emph{${goT(R.fil)}} L'élève garde la démarche et transpose à sa propre question.
` + cats.map(c => `\\section{${goT(c)}}\n\\begin{enumerate}[leftmargin=*,itemsep=9pt]\n` + R.questions.filter(r => r.categorie === c).map(r =>
    `\\item \\textbf{${goT(r.question)}}\\par\\nopagebreak\\vspace{2pt}${goT(r.attendu)}\\par\\nopagebreak\\vspace{3pt}{\\small\\color{encre2}\\textbf{Exemple de réponse.} ${goT(r.exemple)}\\par}`).join("\n") + "\n\\end{enumerate}\n").join("");
}

/* ---------- Écriture des trois documents ---------- */
function livretEleve(niveau) {
  sansSpecialite = niveau === "Maths complémentaires";
  const doms = DOMAINES.filter(d => d.niveau === niveau), seconde = niveau === "Seconde";
  const INFO = {
    "Seconde": ["Livret de seconde", "Faire le point, comprendre ses erreurs, puis ancrer les bons réflexes. Une capacité à la fois, à ton rythme : sur le site, et sur papier avec ce livret."],
    "Première": ["Livret de première spécialité", "Suites, second degré, dérivation, exponentielle, trigonométrie, produit scalaire, probabilités : reprendre chaque capacité de première spécialité à ton rythme, et préparer l'épreuve anticipée."],
    "Première spécifique": ["Livret de maths spécifiques", "Évolutions, données croisées, ajustement, hasard, suites, paraboles et fonctions exponentielles : les mathématiques de l'enseignement scientifique, capacité par capacité, et l'épreuve anticipée."],
    "Première techno": ["Livret de première STMG, techno", "Évolutions et indices, suites, polynômes, dérivation, statistiques et probabilités : le programme de première technologique, capacité par capacité, et l'épreuve anticipée."],
    "Terminale": ["Livret de terminale spécialité", "Récurrence, limites, continuité, convexité, logarithme, fonctions trigonométriques, intégrales, espace, dénombrement et probabilités : le programme de terminale, capacité par capacité."],
    "Maths expertes": ["Livret de maths expertes", "Nombres complexes, arithmétique, graphes et matrices : l'option maths expertes, capacité par capacité."],
    "Maths complémentaires": ["Livret de maths complémentaires", "Suites, limites, logarithme, convexité, intégrales, équations différentielles, lois de probabilité et ajustements : l'option maths complémentaires, capacité par capacité."]
  }[niveau];
  const ids = new Set(doms.flatMap(d => d.capacites)), profil = PROFIL_BAC[niveau], bac = profil ? exosBac(profil) : [], opt = ["texp", "tcomp"].includes(profil), prem = niveau.startsWith("Première");
  const nEx = [...ids].reduce((t, id) => t + exercicesDe(capParId(id), 4, 1000 + capParId(id).num * 17).length, 0), nPrem = FAMILLES.reduce((n, f) => n + f.gens.filter(g => g.niv === 1).length, 0);
  let t = preambule("Livret de l'élève") + couverture({ classe: seconde ? "Seconde" : prem ? "Première" : "Terminale", type: INFO[0], chapo: INFO[1],
    chiffres: `${ids.size} capacités, ${nEx} exercices, ${seconde ? `${nSeconde} questions d'automatismes` : `${bac.length} exercices ${opt ? "de type bac" : "de bac"}`}` }) + sommaire(true) + utiliser("Utiliser Tremplin", true, doms);
  doms.forEach((d, k) => {
    t += ouvertureDomaine(d, k + 1);
    d.capacites.forEach(id => { const c = capParId(id); t += "\\needspace{0.42\\textheight}\\vspace{14pt}\n" + fiche(c) + exercicesPapier(c, 4, 1000 + c.num * 17, false) + renvoisBac(id, bac); });
  });
  if (seconde) t += automatismesSeconde(false);
  if (prem) t += `\\def\\bande{${bandeSimple("salto", .6)}}\\chapitre[Une question de chacun des ${nPrem} types d'automatismes de première, puis un sujet blanc au format de la première partie de l'épreuve (6 points), qui mêle seconde et première. Les automatismes de seconde sont tous dans le livret de seconde.]{Épreuve anticipée, première partie}{Les automatismes de première}\n\\section{Tous les types de questions}\n${seriesAuto(1, 4101, false)}\\clearpage\n\\section{Un sujet blanc}\n` + sujet(profil, GRAINE_AUTO[profil], false);
  if (profil) t += chapitreBac(niveau, ids);
  if (niveau === "Terminale") t += `\\def\\bande{${bandeSimple("droit", .13)}}` + grandOral();
  return t + "\\end{document}\n";
}
const GRAINE_AUTO = { spe: 2027, spec: 2028, techno: 2029 };
/* Guide : chaque exercice de bac une seule fois, avec son numéro dans chaque livret, ses réponses et ses corrections. */
function bacCorrige(terminale, ids) {
  const l = PROBLEMES.filter(p => deTerminale(p) === terminale), L = { spe: "première spécialité", spec: "maths spécifiques", techno: "première technologique", tspe: "terminale spécialité", texp: "maths expertes", tcomp: "maths complémentaires" };
  return `\\def\\bande{${bandeSimple("salto", terminale ? .3 : .15)}}\\chapitre[Les exercices des livrets de ${terminale ? "terminale" : "première"}, avec les mêmes nombres, leurs réponses et leurs corrections. Sous chaque titre : le numéro de l'exercice dans chaque livret.]{${terminale ? "Terminale, spécialité et options" : "Première, deuxième partie de l'épreuve anticipée"}}{${l.length} exercices ${terminale ? "de type bac" : "de bac"} corrigés}\n${listeBac(l)}\\clearpage\n` +
    l.map((p, i) => { const ou = p.profils.filter(x => L[x]).map(x => `${L[x]} n\\textsuperscript{o}~${exosBac(x).indexOf(p) + 1}`).join(", "); return exerciceBac(p, i + 1, ids, true).replace(/\}\{(https[^}]*)\}\{/, (m, u) => ` \\textbf{Livrets :} ${ou}.}{${u}}{`); }).join("\n");
}
const sujetsCorriges = () => `\\def\\bande{${bandeSimple("salto", .6)}}\\chapitre[Une question de chacun des types d'automatismes de première, puis le sujet blanc de chaque livret de première, avec les réponses et les corrections.]{Première, première partie de l'épreuve anticipée}{Automatismes corrigés}\n\\section{Tous les types de questions}\n` + seriesAuto(1, 4101, true) +
  "\\clearpage\\section{Les sujets blancs des livrets}\n" + ["spe", "spec", "techno"].map(x => sujet(x, GRAINE_AUTO[x], true)).join("\\clearpage\n");
const noteComplementaires = c => { const h = HORS_COMPLEMENTAIRES[c.id]; if (!h) return ""; const n = c.exos.map((g, i) => h.includes(g.name) ? i + 1 : 0).filter(Boolean); return `\\begin{astuce}Le livret de maths complémentaires reprend ces exercices sans le n\\textsuperscript{o}~${n.join(", ")} (réservé à la spécialité) ; les suivants y sont décalés d'un rang.\\end{astuce}\n`; };
function guideEnseignant() {
  sansSpecialite = false;
  const dejaVus = new Set();   // une capacité partagée entre niveaux n'a qu'une fiche dans le guide
  let t = preambule("Guide de l'enseignant") + couverture({ type: "Guide de l'enseignant",
    chapo: "Tout le contenu du site et des sept livrets : fiches, exemples, erreurs repérées automatiquement, et le corrigé de chaque exercice, de la seconde à la terminale.",
    chiffres: `${CAPACITES.length} capacités, ${PROBLEMES.length} exercices de type bac, tous corrigés` }) + sommaire(false) + miseEnOeuvre + utiliser("Ce que voit l'élève", false);
  DOMAINES.forEach((d, k) => {
    if (d === DOMAINES.find(e => e.niveau === "Première")) t += automatismesSeconde(true);
    if (d === DOMAINES.find(e => e.niveau === "Terminale")) t += sujetsCorriges();
    t += ouvertureDomaine(d, DOMAINES.filter(e => e.niveau === d.niveau).indexOf(d) + 1);
    d.capacites.filter(id => !dejaVus.has(id) && dejaVus.add(id)).forEach(id => { const c = capParId(id); t += "\\needspace{0.42\\textheight}\\vspace{14pt}\n" + fiche(c) + erreursReperees(c) + exercicesPapier(c, 4, 1000 + c.num * 17, true) + noteComplementaires(c); });
  });
  const tous = new Set(DOMAINES.flatMap(d => d.capacites));
  t += bacCorrige(false, tous) + bacCorrige(true, tous) + `\\def\\bande{${bandeSimple("droit", .13)}}` + juryCorrige();
  t += `\\chapitre[Les nombres indiquent combien de générateurs de questions relèvent de chaque liste d'automatismes.]{Annexe}{Les automatismes par famille}\n{\\renewcommand{\\arraystretch}{1.5}\\arrayrulecolor{sable}\\begin{tabularx}{\\linewidth}{@{}>{\\raggedright\\arraybackslash}p{3.6cm}>{\\raggedright\\arraybackslash}X@{\\hspace{10pt}}c@{\\hspace{10pt}}c@{}}
\\footnotesize\\bfseries\\color{encre2}FAMILLE & \\footnotesize\\bfseries\\color{encre2}CONTENU & \\footnotesize\\bfseries\\color{encre2}SECONDE & \\footnotesize\\bfseries\\color{encre2}PREMIÈRE\\\\\\hline\n` +
    FAMILLES.map(f => `\\textbf{${texte(f.titre)}} & ${texte(f.resume)} & \\balle{${f.gens.filter(g => g.niv === 2).length}} & \\balle{${f.gens.filter(g => g.niv === 1).length}}\\\\\\hline`).join("\n") +
    `\n\\end{tabularx}}\n`;
  return t + "\\end{document}\n";
}
function priseEnMain() {
  const contenu = DOMAINES.map(d => [d, DOMAINES.filter(e => e.niveau === d.niveau).indexOf(d)]).map(([d, k]) => `\\begin{tcolorbox}[plat,left=0pt,right=0pt,top=9pt,bottom=9pt,before skip=6pt,after skip=6pt]
{\\small\\bfseries\\color{encre2}${texte(d.niveau).toUpperCase()} , DOMAINE ${k + 1}}\\par{\\titremoyen\\large ${texte(d.titre)}}\\par\\vspace{5pt}
{\\small\\raggedright ${d.capacites.map((id, i) => `\\mbox{\\balle{${i + 1}}\\,${texte(capParId(id).titre)}}`).join("\\quad ")}\\par}
\\end{tcolorbox}`).join("\n");
  return preambule("Guide de prise en main") + couverture({ type: "Guide de prise en main",
    chapo: "Pour l'enseignant : principes, mise en œuvre en classe et espace professeur. Un site pour l'accompagnement personnalisé, sans compte ni serveur.",
    chiffres: `${CAPACITES.length} capacités, ${PROBLEMES.length} exercices de type bac, sept parcours` }) + sommaire(false) + miseEnOeuvre + utiliser("Ce que voit l'élève", false) +
    `\\chapitre[${nbNiv("Seconde")} capacités de seconde, ${nbNiv("Première")} de première spécialité, ${nbNiv("Première spécifique")} de maths spécifiques, ${nbNiv("Première techno")} de première technologique, ${nbNiv("Terminale")} de terminale spécialité, ${nbNiv("Maths expertes")} de maths expertes et ${nbNiv("Maths complémentaires")} de maths complémentaires, les automatismes de seconde en séries flash, les sujets blancs d'automatismes de l'épreuve anticipée et ${PROBLEMES.length} exercices de type bac.]{Vue d'ensemble}{Le contenu}\n${contenu}
\\begin{tcolorbox}[plat,left=0pt,right=0pt,top=9pt,bottom=9pt,before skip=6pt,after skip=6pt]
{\\small\\bfseries\\color{encre2}SECONDE \\textperiodcentered{} AUTOMATISMES}\\par{\\titremoyen\\large Séries flash}\\par\\vspace{5pt}
{\\small\\raggedright Toute la liste « Automatismes » du programme de seconde, en ${nSeconde} types de questions : ${PROGRAMME_AUTOMATISMES.map(b => texte(b.titre).toLowerCase()).join(", ")}.\\par}
\\end{tcolorbox}
\\begin{tcolorbox}[plat,left=0pt,right=0pt,top=9pt,bottom=9pt,before skip=6pt,after skip=6pt]
{\\small\\bfseries\\color{encre2}PREMIÈRE \\textperiodcentered{} ÉPREUVE ANTICIPÉE}\\par{\\titremoyen\\large Sujets blancs d'automatismes}\\par\\vspace{5pt}
{\\small\\raggedright ${FAMILLES.map(f => texte(f.titre)).join(" \\textperiodcentered{} ")}\\par}
\\end{tcolorbox}
\\begin{tcolorbox}[plat,left=0pt,right=0pt,top=9pt,bottom=9pt,before skip=6pt,after skip=6pt]
{\\small\\bfseries\\color{encre2}PREMIÈRE ET TERMINALE}\\par{\\titremoyen\\large ${PROBLEMES.length} exercices de type bac}\\par\\vspace{5pt}
{\\small\\raggedright ${Object.entries(PROFIL_BAC).map(([nv, x]) => `${texte(NOMS[nv] || nv)} : ${exosBac(x).length}`).join(" \\textperiodcentered{} ")}. Certains servent à plusieurs parcours. Les livrets de l'élève les contiennent tous, sans corrigé.\\par}
\\end{tcolorbox}
\\begin{tcolorbox}[plat,left=0pt,right=0pt,top=9pt,bottom=9pt,before skip=6pt,after skip=6pt]
{\\small\\bfseries\\color{encre2}TERMINALE \\textperiodcentered{} GRAND ORAL}\\par{\\titremoyen\\large Préparer le Grand oral}\\par\\vspace{5pt}
{\\small\\raggedright Règles de la session 2027, méthode pour construire une problématique, ${GO.GO_EXEMPLES.length} exemples et ${GO.GO_TRANSVERSALES.length} questions transversales, ${GO.GO_TRAVERS.length} travers à éviter ; atelier, chronomètre, ${GO.GO_JURY.length} questions de jury, auto-évaluation.\\par}
\\end{tcolorbox}
\\begin{astuce}Le \\textbf{guide complet}, avec tout le contenu, les erreurs repérées et les corrigés, se demande à \\href{mailto:jean-marc.kraeber@ac-poitiers.fr}{\\textbf{jean-marc.kraeber@ac-poitiers.fr}}.\\end{astuce}
\\end{document}\n`;
}
const finir = t => t.replace(/«\s?/g, "\\og{}").replace(/\s?»/g, "\\fg{}").replace(/·/g, "\\textperiodcentered{}").replace(/±/g, "$\\pm$").replace(/—/g, "---");
// Les polices et les captures sont copiées à côté des sources, pour une compilation autonome (Overleaf compris).
for (const [dos, motif] of [["polices-tex", /\.(ttf|txt)$/], ["captures", /\.png$/]]) {
  const cible = path.join(OUT, dos === "polices-tex" ? "polices" : dos);
  fs.mkdirSync(cible, { recursive: true });
  for (const f of fs.readdirSync(path.join(__dirname, dos)).filter(f => motif.test(f))) fs.copyFileSync(path.join(__dirname, dos, f), path.join(cible, f));
}
fs.writeFileSync(path.join(OUT, "livret-eleve.tex"), finir(livretEleve("Seconde")));
fs.writeFileSync(path.join(OUT, "livret-eleve-premiere.tex"), finir(livretEleve("Première")));
fs.writeFileSync(path.join(OUT, "livret-eleve-specifique.tex"), finir(livretEleve("Première spécifique")));
fs.writeFileSync(path.join(OUT, "livret-eleve-techno.tex"), finir(livretEleve("Première techno")));
fs.writeFileSync(path.join(OUT, "livret-eleve-terminale.tex"), finir(livretEleve("Terminale")));
fs.writeFileSync(path.join(OUT, "livret-eleve-expertes.tex"), finir(livretEleve("Maths expertes")));
fs.writeFileSync(path.join(OUT, "livret-eleve-complementaires.tex"), finir(livretEleve("Maths complémentaires")));
fs.writeFileSync(path.join(OUT, "guide-enseignant.tex"), finir(guideEnseignant()));
fs.writeFileSync(path.join(OUT, "guide-prise-en-main.tex"), finir(priseEnMain()));
console.log(`Documents écrits dans ${OUT} (${nFig} figures).`);
