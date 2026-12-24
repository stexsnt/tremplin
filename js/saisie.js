"use strict";
/* Affichage des formules et saisie des réponses (clavier mathématique MathLive), puis composant « Question » :
   un énoncé, une zone de réponse, les boutons Vérifier / Indice / Correction et les messages de retour. */

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ML = typeof MathLive !== "undefined" ? MathLive : null;

/* ---------- Formules ---------- */
/* Une formule longue est découpée devant ses relations (=, ⟺, ≤…), puis devant ses + et − si un morceau reste long :
   le navigateur peut alors aller à la ligne sur téléphone. On ne coupe jamais dans un groupe, une parenthèse ou une matrice. */
const RELATIONS = /^(?:=|<|>|\\(?:iff|approx|equiv|neq|leqslant|geqslant|Rightarrow|Longleftrightarrow)(?![a-zA-Z]))/;
const largeurTex = t => t.replace(/\\(?:left|right|mathrm|mathcal|displaystyle|dfrac|frac|sqrt|overrightarrow|vec|text)(?![a-zA-Z])|[{}\s^_]|\\[,;!:]/g, "").replace(/\\[a-zA-Z]+/g, "xx").length;
function morceauxTex(t, signe) {
  const l = []; let prof = 0, debut = 0, i = 0, avant = "";
  while (i < t.length) {
    const reste = t.slice(i), cmd = (reste.match(/^\\(?:[a-zA-Z]+|.)/) || [""])[0];
    if (!prof && i > debut) {
      const m = avant === "\\not" ? false : signe ? (/^[+-]/.test(reste) && !/^(?:[=<>+(;,-]|\\(?:iff|approx|equiv|neq|leqslant|geqslant|Rightarrow|times|cdot|in|to|mapsto|pm|;|,))$/.test(avant)) : RELATIONS.test(reste);
      if (m && t.slice(debut, i).trim() && t.slice(debut, i).trim() !== "{}") { l.push(t.slice(debut, i)); debut = i; }
    }
    if (cmd === "\\left" || cmd === "\\begin" || cmd === "\\{") prof++;
    else if (cmd === "\\right" || cmd === "\\end" || cmd === "\\}") prof--;
    const long = cmd ? cmd.length + (cmd === "\\left" || cmd === "\\right" ? (t.slice(i + cmd.length).match(/^\s*(?:\\(?:[a-zA-Z]+|.)|.)/) || [""])[0].length : 0) : 1;
    if (!cmd) { if (t[i] === "{" || t[i] === "(") prof++; else if (t[i] === "}" || t[i] === ")") prof--; }
    if (!/^\s/.test(reste)) avant = cmd || t[i];
    i += long;
  }
  l.push(t.slice(debut));
  return prof ? [t] : l;
}
/* Espaces que LaTeX met autour d'un signe et qui se perdent quand il commence un morceau. */
const espacer = m => /^[+-]/.test(m) ? `\\:${m[0]}\\:${m.slice(1)}` : `\\;${m}`;
const couperTex = t => largeurTex(t) < 14 ? [t] : morceauxTex(t, false).flatMap(m => largeurTex(m) < 16 ? [m] : morceauxTex(m, true));
/* Étapes d'une chaîne d'équivalences : chacune reste entière sur sa ligne quand elle y tient. */
const etapesTex = l => l.reduce((g, m) => { if (!g.length || /^\\(?:iff|Longleftrightarrow|Rightarrow)(?![a-zA-Z])/.test(m)) g.push([m]); else g[g.length - 1].push(m); return g; }, []);
function formule(latex, suite = "") {
  latex = latex.replace(/\\dots(?![a-zA-Z])/g, "\\ldots");     // MathLive ne connaît pas \dots
  if (!ML) return `<code>${esc(latex)}</code>`;
  try {
    let lu = ""; try { lu = ML.convertLatexToSpeakableText(latex); } catch (e) { /* lecture vocale indisponible */ }
    const voix = lu ? ` role="math" aria-label="${esc(lu)}"` : "", l = couperTex(latex);
    if (l.length < 2) return `<span class="f"${voix}>${ML.convertLatexToMarkup(latex)}</span>${suite}`;
    let n = 0;
    const html = etapesTex(l).map(g => `<span class="etape-f">${g.map(m => { const fin = ++n === l.length ? suite : ""; return `<span>${ML.convertLatexToMarkup(n > 1 ? espacer(m) : m)}${fin}</span>`; }).join("")}</span>`).join("");
    return `<span class="f longue"${voix}>${html}</span>`;
  } catch (e) { return `<code>${esc(latex)}</code>`; }
}
/* Texte du contenu (HTML de confiance) avec des formules entre $…$. La ponctuation qui suit une formule reste collée à elle. */
function rendre(t) {
  const l = String(t == null ? "" : t).split(/(?<!\\)\$/), ponct = l.map((m, i) => i && i % 2 === 0 ? (m.match(/^(?:\s?[:;!?](?=\s|$)|[.,)»]+(?=\s|$))/) || [""])[0] : "");
  return l.map((morceau, i) => i % 2 ? formule(morceau, (ponct[i + 1] || "").replace(/^\s/, "&nbsp;")) : insecables(morceau.slice(ponct[i].length))).join("");
}
/* Pas de « ? » ni de « : » seul en début de ligne : espace insécable avant la ponctuation double. */
function insecables(t) { return t.replace(/(\S) (?=[?!:;»](?:[\s<]|$))/g, "$1&nbsp;").replace(/« /g, "«&nbsp;"); }

/* ---------- Clavier mathématique ---------- */
if (ML && typeof MathfieldElement !== "undefined") {
  MathfieldElement.decimalSeparator = ",";
  MathfieldElement.fontsDirectory = (typeof window !== "undefined" && window.ML_POLICES) || "vendor/mathlive/fonts";
  MathfieldElement.soundsDirectory = null;
  try {
    const t = (latex, insert, cls) => ({ latex, insert: insert || latex, class: cls || "" });
    mathVirtualKeyboard.layouts = [{
      label: "Maths", tooltip: "Clavier mathématique",
      rows: [
        [t("x"), { latex: "x^{\\square}", insert: "#@^{#?}", class: "small" }, "[7]", "[8]", "[9]", { latex: "\\times", insert: "\\times" }, "[backspace]"],
        ["[(]", "[)]", "[4]", "[5]", "[6]", "[-]", { latex: "\\frac{\\square}{\\square}", insert: "\\frac{#@}{#?}", class: "small" }],
        [t(";"), { latex: "\\infty", insert: "\\infty" }, "[1]", "[2]", "[3]", "[+]", { latex: "\\%", insert: "\\%" }],
        [{ latex: "\\pi", insert: "\\pi" }, { label: ",", insert: "{,}" }, "[0]", "[left]", "[right]", "[return]", "[hide-keyboard]"]
      ]
    }, {
      label: "e, ln, √, ∞", tooltip: "Exponentielle, logarithme, racine, π, infini, complexes, dénombrement",
      rows: [
        [{ latex: "e^{\\square}", insert: "e^{#?}" }, { latex: "\\sqrt{\\square}", insert: "\\sqrt{#?}" }, { latex: "\\ln", insert: "\\ln(#?)" }, { latex: "\\pi", insert: "\\pi" }, { latex: "\\infty", insert: "\\infty" }, { latex: "i", insert: "i" }, { latex: "!", insert: "!" }, { latex: "\\binom{\\square}{\\square}", insert: "\\binom{#@}{#?}", class: "small" }, "[backspace]"],
        [t("x"), t("n"), { latex: "x^{\\square}", insert: "#@^{#?}", class: "small" }, { latex: "\\frac{\\square}{\\square}", insert: "\\frac{#@}{#?}", class: "small" }, "[(]", "[)]"],
        ["[1]", "[2]", "[3]", "[4]", "[5]", "[6]", "[7]", "[8]", "[9]", "[0]"],
        ["[-]", "[+]", { latex: "\\times", insert: "\\times" }, { label: ",", insert: "{,}" }, "[left]", "[right]", "[return]"]
      ]
    }];
    mathVirtualKeyboard.editToolbar = "none";
  } catch (e) { /* clavier virtuel par défaut */ }
}
/* Sur écran tactile, le clavier mathématique s'ouvre au toucher : on ne le déclenche pas d'office,
   et la page laisse de la place sous le contenu pour qu'il ne cache pas la question. */
const TACTILE = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
if (typeof mathVirtualKeyboard !== "undefined") {
  mathVirtualKeyboard.addEventListener("geometrychange", () => {
    const h = mathVirtualKeyboard.boundingRect.height;
    document.body.style.setProperty("--clavier", h + "px");
    document.body.classList.toggle("clavier-ouvert", h > 0);
    const f = document.activeElement;
    if (h > 0 && f && f.tagName === "MATH-FIELD") setTimeout(() => f.scrollIntoView({ block: "center", behavior: "smooth" }), 50);
  });
}
function champMath(etiquette) {
  const mf = document.createElement("math-field");
  mf.setAttribute("aria-label", etiquette || "Ta réponse");
  mf.className = "champ";
  try {
    mf.mathVirtualKeyboardPolicy = "auto";
    mf.smartFence = true;
    mf.menuItems = [];
    mf.popoverPolicy = "off";
    mf.inlineShortcuts = { ...mf.inlineShortcuts, oo: "\\infty", inf: "\\infty", "infini": "\\infty" };
  } catch (e) { /* options par défaut */ }
  return mf;
}
const valeurChamp = mf => (mf.getValue ? mf.getValue("latex-unstyled") : mf.value) || mf.value || "";
const surEntree = (mf, f) => {
  mf.addEventListener("keydown", ev => { if (ev.key === "Enter") { ev.preventDefault(); f(); } });
  mf.addEventListener("beforeinput", ev => { if (ev.inputType === "insertLineBreak") { ev.preventDefault(); f(); } });
};

/* ---------- Zones de réponse ----------
   Chaque fabrique renvoie { el, valeur(), vide(), focus(), bloquer() }. */
const ZONES = {
  math(att, valider) {
    const el = document.createElement("div"); el.className = "zone-math";
    const mf = champMath();
    if (att.prefixe) el.insertAdjacentHTML("beforeend", `<span class="prefixe">${formule(att.prefixe)}</span>`);
    el.appendChild(mf);
    if (att.suffixe) el.insertAdjacentHTML("beforeend", `<span class="suffixe">${formule(att.suffixe)}</span>`);
    surEntree(mf, valider);
    return { el, valeur: () => valeurChamp(mf), vide: () => !valeurChamp(mf).trim(), focus: () => mf.focus(), bloquer: () => { mf.readOnly = true; } };
  },
  solutions(att, valider) {
    const el = document.createElement("div"); el.className = "zone-sol";
    const mf = champMath("Liste des solutions, séparées par un point-virgule");
    el.innerHTML = `<div class="zone-math"><span class="prefixe">${formule("S=\\Big\\{")}</span></div>
      <label class="case"><input type="checkbox"> Aucune solution</label>`;
    el.firstChild.appendChild(mf);
    el.firstChild.insertAdjacentHTML("beforeend", `<span class="suffixe">${formule("\\Big\\}")}</span>`);
    el.insertAdjacentHTML("beforeend", `<p class="aide-saisie">Sépare les solutions par un point-virgule : par exemple <strong>3 ; −2</strong>.</p>`);
    const cb = el.querySelector("input");
    cb.onchange = () => { mf.readOnly = cb.checked; el.classList.toggle("vide-coche", cb.checked); };
    surEntree(mf, valider);
    return { el, valeur: () => cb.checked ? "∅" : valeurChamp(mf), vide: () => !cb.checked && !valeurChamp(mf).trim(), focus: () => mf.focus(), bloquer: () => { mf.readOnly = true; cb.disabled = true; } };
  },
  intervalle(att, valider) {
    const el = document.createElement("div"); el.className = "zone-int";
    el.innerHTML = `<div class="intervalle"><span class="prefixe">${formule("S=")}</span>
      <button type="button" class="crochet" data-cote="g" aria-label="Crochet de gauche : fermé, cliquer pour l'ouvrir">[</button>
      <span class="borne b-a"></span><span class="pv">;</span><span class="borne b-b"></span>
      <button type="button" class="crochet" data-cote="d" aria-label="Crochet de droite : fermé, cliquer pour l'ouvrir">]</button></div>
      <div class="infinis"><button type="button" class="btn mini" data-inf="-">${formule("-\\infty")} à gauche</button><button type="button" class="btn mini" data-inf="+">${formule("+\\infty")} à droite</button></div>
      <p class="aide-saisie">Touche un crochet pour le retourner.</p>`;
    const a = champMath("Borne de gauche"), b = champMath("Borne de droite");
    el.querySelector(".b-a").appendChild(a); el.querySelector(".b-b").appendChild(b);
    const [cg, cd] = el.querySelectorAll(".crochet");
    const nomCrochet = (c, cote) => `Crochet de ${cote} : ${(cote === "gauche") === (c.textContent === "[") ? "fermé" : "ouvert"}, cliquer pour le retourner`;
    [cg, cd].forEach(c => c.onclick = () => { c.textContent = c.textContent === "[" ? "]" : "["; c.setAttribute("aria-label", nomCrochet(c, c === cg ? "gauche" : "droite")); });
    el.querySelectorAll("[data-inf]").forEach(bt => bt.onclick = () => { const m = bt.dataset.inf === "-" ? a : b; m.value = bt.dataset.inf === "-" ? "-\\infty" : "+\\infty"; });
    surEntree(a, () => b.focus()); surEntree(b, valider);
    return {
      el, valeur: () => ({ a: valeurChamp(a), b: valeurChamp(b), ao: cg.textContent === "]", bo: cd.textContent === "[" }),
      vide: () => !valeurChamp(a).trim() || !valeurChamp(b).trim(), focus: () => a.focus(),
      bloquer: () => { a.readOnly = b.readOnly = true; el.querySelectorAll("button").forEach(x => x.disabled = true); }
    };
  },
  couple(att, valider) {
    const el = document.createElement("div"); el.className = "zone-math zone-couple";
    const x = champMath("Première coordonnée"), y = champMath("Seconde coordonnée");
    el.innerHTML = `${att.prefixe ? `<span class="prefixe">${formule(att.prefixe)}</span>` : ""}<span class="paren">(</span><span class="c-x"></span><span class="pv">;</span><span class="c-y"></span><span class="paren">)</span>`;
    el.querySelector(".c-x").appendChild(x); el.querySelector(".c-y").appendChild(y);
    surEntree(x, () => y.focus()); surEntree(y, valider);
    return { el, valeur: () => ({ x: valeurChamp(x), y: valeurChamp(y) }), vide: () => !valeurChamp(x).trim() || !valeurChamp(y).trim(), focus: () => x.focus(), bloquer: () => { x.readOnly = y.readOnly = true; } };
  },
  nuplet(att, valider) {                    // (x ; y ; z) dans l'espace, ou matrice ligne par ligne
    const n = String(att.valeur).split(";").length, el = document.createElement("div");
    const champs = Array.from({ length: n }, (_, k) => champMath(att.matrice ? `Coefficient ${Math.floor(k / att.matrice) + 1}, ${k % att.matrice + 1}` : `Coordonnée ${k + 1}`));
    if (att.matrice) {
      el.className = "zone-math zone-matrice";
      el.innerHTML = `${att.prefixe ? `<span class="prefixe">${formule(att.prefixe)}</span>` : ""}<span class="mat" style="--col:${att.matrice}"></span>`;
      champs.forEach(c => el.querySelector(".mat").appendChild(c));
    } else {
      el.className = "zone-math zone-couple";
      el.innerHTML = `${att.prefixe ? `<span class="prefixe">${formule(att.prefixe)}</span>` : ""}<span class="paren">(</span>${champs.map((_, k) => `${k ? '<span class="pv">;</span>' : ""}<span class="c-${k}"></span>`).join("")}<span class="paren">)</span>`;
      champs.forEach((c, k) => el.querySelector(".c-" + k).appendChild(c));
    }
    champs.forEach((c, k) => surEntree(c, k < n - 1 ? () => champs[k + 1].focus() : valider));
    return { el, valeur: () => champs.map(valeurChamp), vide: () => champs.some(c => !valeurChamp(c).trim()), focus: () => champs[0].focus(), bloquer: () => champs.forEach(c => { c.readOnly = true; }) };
  },
  qcm(att, valider) {
    const el = document.createElement("div"); el.className = "zone-qcm"; el.setAttribute("role", "group");
    let choisi = null;
    el.innerHTML = att.choix.map((c, i) => `<button type="button" class="choix" data-i="${i}">${rendre(c)}</button>`).join("");
    el.querySelectorAll(".choix").forEach(b => b.onclick = () => { choisi = +b.dataset.i; el.querySelectorAll(".choix").forEach(x => x.setAttribute("aria-pressed", x === b)); valider(); });
    return { el, valeur: () => choisi, vide: () => choisi === null, focus: () => el.querySelector(".choix").focus(), bloquer: () => el.querySelectorAll(".choix").forEach(x => x.disabled = true), marquer: ok => { const b = el.querySelector(`[data-i="${choisi}"]`); if (b) b.classList.add(ok ? "bon" : "faux"); } };
  }
};
/* Saisie graphique : placer un point (type « point ») ou deux points qui définissent une droite (type « droite »)
   sur un repère. Clic ou toucher : le point se cale sur le quadrillage. Clavier : flèches puis Entrée. */
ZONES.graphique = function (att, valider) {
  const R = Object.assign({ xmin: -5, xmax: 5, ymin: -5, ymax: 5, u: 32, cran: 1 }, att.repere), deux = att.type === "droite";
  const m = 18, X = x => +(m + (x - R.xmin) * R.u).toFixed(1), Y = y => +(m + (R.ymax - y) * R.u).toFixed(1);
  const noms = deux ? (att.noms || ["P", "Q"]) : [att.nom || "M"];
  const el = document.createElement("div"); el.className = "zone-graph";
  el.innerHTML = repere(R, (Xr, Yr) => (att.figure ? att.figure(Xr, Yr) : "") + `<g class="zg-calque"></g><g class="g-curseur" hidden><circle r="9"/></g>`,
    deux ? "Repère : place deux points pour tracer la droite" : "Repère : place le point " + noms[0]) +
    `<div class="g-barre"><p class="g-lu" aria-live="polite"></p><button type="button" class="btn lien petit g-effacer" hidden>Effacer</button></div>
    <p class="aide-saisie">${deux ? "Touche le repère à deux endroits : la droite passe par ces deux points. Touche encore pour déplacer le point le plus proche." : `Touche le repère pour placer le point ${noms[0]} ; touche ailleurs pour le déplacer.`} Au clavier : flèches, puis Entrée.</p>`;
  const svg = el.querySelector("svg"), calque = el.querySelector(".zg-calque"), curseur = el.querySelector(".g-curseur"), lu = el.querySelector(".g-lu"), eff = el.querySelector(".g-effacer");
  svg.setAttribute("tabindex", "0"); svg.classList.add("large");
  let pts = [], bloque = false, cur = { x: 0, y: 0 }, statut = "";
  const cale = v => Math.round(v / R.cran) * R.cran, borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const txt = v => String(+v.toFixed(2)).replace(".", ",").replace("-", "−");
  function droiteEntiere() {                 // segment de la droite (P, Q) coupé au bord du repère
    const [[a, b], [c, d]] = pts, bouts = [];
    if (a === c) return [[a, R.ymin], [a, R.ymax]];
    const k = (d - b) / (c - a), f = x => b + k * (x - a);
    for (const x of [R.xmin, R.xmax]) { const y = f(x); if (y >= R.ymin - 1e-9 && y <= R.ymax + 1e-9) bouts.push([x, y]); }
    if (k) for (const y of [R.ymin, R.ymax]) { const x = a + (y - b) / k; if (x > R.xmin && x < R.xmax) bouts.push([x, y]); }
    bouts.sort((u, v) => u[0] - v[0]); return [bouts[0], bouts[bouts.length - 1]];
  }
  function dessiner() {
    let h = "";
    if (deux && pts.length === 2) { const [u, v] = droiteEntiere(); h += `<line class="g-trace ${statut}" x1="${X(u[0])}" y1="${Y(u[1])}" x2="${X(v[0])}" y2="${Y(v[1])}"/>`; }
    pts.forEach(([x, y], i) => { h += `<g class="g-place ${statut}"><circle cx="${X(x)}" cy="${Y(y)}" r="6"/><text x="${X(x) + 9}" y="${Y(y) - 8}">${noms[i]}</text></g>`; });
    calque.innerHTML = h;
    lu.textContent = pts.length ? pts.map(([x, y], i) => `${noms[i]} (${txt(x)} ; ${txt(y)})`).join("   ") : "";
    eff.hidden = !pts.length || bloque;
  }
  function placer(x, y) {
    if (bloque) return;
    x = borne(cale(x), R.xmin, R.xmax); y = borne(cale(y), R.ymin, R.ymax);
    if (!deux) pts = [[x, y]];
    else if (pts.length < 2) { if (!pts.some(p => p[0] === x && p[1] === y)) pts.push([x, y]); }
    else { const d = pts.map(p => Math.hypot(p[0] - x, p[1] - y)); pts[d[0] <= d[1] ? 0 : 1] = [x, y]; }
    statut = ""; dessiner();
  }
  svg.addEventListener("pointerdown", ev => {
    if (bloque) return;
    const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
    const q = p.matrixTransform(svg.getScreenCTM().inverse());
    placer(R.xmin + (q.x - m) / R.u, R.ymax - (q.y - m) / R.u);
    ev.preventDefault();
  });
  const montreCurseur = () => { curseur.hidden = bloque; curseur.setAttribute("transform", `translate(${X(cur.x)} ${Y(cur.y)})`); };
  svg.addEventListener("focus", montreCurseur);
  svg.addEventListener("blur", () => { curseur.hidden = true; });
  svg.addEventListener("keydown", ev => {
    const dep = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[ev.key];
    if (dep) { cur = { x: borne(cur.x + dep[0] * R.cran, R.xmin, R.xmax), y: borne(cur.y + dep[1] * R.cran, R.ymin, R.ymax) }; montreCurseur(); lu.textContent = `Curseur : (${txt(cur.x)} ; ${txt(cur.y)})`; ev.preventDefault(); }
    else if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); placer(cur.x, cur.y); }
  });
  eff.onclick = () => { pts = []; statut = ""; dessiner(); svg.focus(); };
  return {
    el, valeur: () => pts.flat().join(";"), vide: () => pts.length < (deux ? 2 : 1), focus: () => { if (!TACTILE) svg.focus({ preventScroll: true }); },
    bloquer: () => { bloque = true; curseur.hidden = true; eff.hidden = true; svg.removeAttribute("tabindex"); },
    marquer: ok => { statut = ok ? "bon" : "faux"; dessiner(); }
  };
};
const zonePour = att => att.type === "point" || att.type === "droite" ? ZONES.graphique : att.type === "couple" || att.type === "bezout" ? ZONES.couple : att.type === "nuplet" ? ZONES.nuplet : att.type === "solutions" ? ZONES.solutions : att.type === "intervalle" ? ZONES.intervalle : att.type === "qcm" ? ZONES.qcm : ZONES.math;

/* Écriture de la bonne réponse, pour l'afficher. */
function texReponse(att) {
  if (att.type === "point") return formule(`${att.nom || "M"}\\left(${att.valeur.replace(";", "\\,;\\,")}\\right)`);
  if (att.type === "droite") { const t = att.valeur.split(";"); return `la droite qui passe par ${formule(`(${t[0]}\\,;\\,${t[1]})`)} et ${formule(`(${t[2]}\\,;\\,${t[3]})`)}`; }
  if (att.type === "intervalle") return formule(texIntervalle(att.valeur));
  if (att.type === "solutions") return formule("S=" + texEnsemble(lireSolutions(att.valeur, att.lettre || "x")));
  if (att.type === "qcm") return rendre(att.choix[att.valeur]);
  if (att.type === "couple") return formule((att.prefixe || "") + "\\left(" + att.valeur.replace(";", "\\,;\\,") + "\\right)");
  if (att.type === "bezout") return formule(`(u\\,;\\,v)=\\left(${att.valeur.replace(";", "\\,;\\,")}\\right)`) + " (par exemple)";
  if (att.type === "nuplet") return formule((att.prefixe || "") + (att.matrice ? texMatrice(att.valeur, att.matrice) : "\\left(" + att.valeur.split(";").join("\\,;\\,") + "\\right)"));
  if (att.type === "complexe" && att.valeur.includes(";")) return formule("S=\\left\\{" + att.valeur.split(";").join("\\,;\\,") + "\\right\\}");
  return formule((att.prefixe || "") + att.valeur + (att.suffixe || ""));
}

/* ---------- Composant Question ----------
   modes : "entrainement" (indices, essais illimités, correction), "test" (une réponse, pas d'aide),
           "flash" (une réponse, correction aussitôt), "etape" (étape d'un exercice guidé).
   fin({ qualite: "franc" | "aide" | "echec" }) est appelée une seule fois. */
const BRAVO = ["Bravo !", "Exact !", "C'est ça !", "Parfait.", "Bien joué !", "Juste !"];
function Question(hote, item, opts = {}) {
  const mode = opts.mode || "entrainement", att = item.attendu;
  const indices = item.indices || (item.indice ? [item.indice] : []);
  let essais = 0, aides = 0, forme = false, fini = false;
  const q = document.createElement("div"); q.className = "question q-" + mode;
  if (mode === "copie") return copie(hote, q, item);
  q.innerHTML = `${item.enonce || item.consigne ? `<div class="enonce">${rendre(item.enonce || item.consigne)}</div>` : ""}
    <div class="saisie"></div>
    <div class="actions q-actions">
      <button type="button" class="btn" data-a="verifier">${mode === "test" ? "Valider" : "Vérifier"}</button>
      ${mode !== "test" && mode !== "flash" && indices.length ? `<button type="button" class="btn secondaire" data-a="indice">Un indice</button>` : ""}
      ${mode === "test" ? `<button type="button" class="btn lien" data-a="passer">Je ne sais pas</button>` : ""}
      ${mode === "entrainement" || mode === "etape" ? `<button type="button" class="btn lien" data-a="correction" hidden>${mode === "etape" ? "Voir la réponse" : "Voir la correction"}</button>` : ""}
    </div>
    <div class="verdict" aria-live="polite"></div>
    <ol class="indices" hidden></ol>
    <div class="correction" hidden></div>`;
  hote.appendChild(q);
  const zone = zonePour(att)(att, () => valider());
  if (att.type === "qcm") q.querySelector('[data-a="verifier"]').hidden = true;
  q.querySelector(".saisie").appendChild(zone.el);
  const retour = q.querySelector(".verdict"), btnCorr = q.querySelector('[data-a="correction"]'), btnInd = q.querySelector('[data-a="indice"]');
  const dire = (classe, html) => { retour.className = "verdict " + classe; retour.innerHTML = html; };

  function terminer(qualite, montrer) {
    if (fini) return; fini = true;
    zone.bloquer(); q.classList.add("finie", "q-" + qualite);
    q.querySelectorAll(".q-actions button").forEach(b => b.hidden = true);
    if (montrer) {
      const c = q.querySelector(".correction"); c.hidden = false;
      c.innerHTML = item.correction ? `<strong>Correction</strong><div>${rendre(item.correction)}</div>` : `<strong>Réponse</strong><div>${texReponse(att)}</div>`;
    }
    if (opts.fin) opts.fin({ qualite, essais, aides });
  }
  function valider() {
    if (fini) return;
    if (zone.vide()) { dire("info", "Écris d'abord ta réponse."); zone.focus(); return; }
    const r = verifier(att, zone.valeur());
    if (zone.marquer) zone.marquer(r.etat === "juste");
    if (r.etat === "illisible") { dire("info", `<strong>Je n'arrive pas à lire ta réponse.</strong> ${esc(r.msg)}`); return; }
    essais++;
    if (mode === "test") return terminer(r.etat === "juste" ? "franc" : r.etat === "forme" ? "aide" : "echec", false);
    if (r.etat === "juste") {
      dire("ok", `<strong>${BRAVO[Math.floor(Math.random() * BRAVO.length)]}</strong>${r.remarque ? " " + esc(r.remarque) : ""}`);
      return terminer(essais === 1 && !aides && !forme ? "franc" : "aide", mode !== "etape" && !!item.correction);
    }
    if (mode === "flash") { dire(r.etat === "forme" ? "presque" : "ko", `<strong>${r.etat === "forme" ? "Presque." : "Non."}</strong> ${rendre(r.msg)}`); return terminer("echec", true); }
    if (r.etat === "forme") { forme = true; dire("presque", `<strong>Presque !</strong> ${rendre(r.msg)}`); }
    else dire("ko", `<strong>Pas encore.</strong> ${rendre(r.msg)}`);
    if (btnCorr && essais >= 2) btnCorr.hidden = false;
    if (btnInd && aides < indices.length) btnInd.classList.add("appel");
    zone.focus();
  }
  q.addEventListener("click", ev => {
    const a = ev.target.closest("[data-a]"); if (!a) return;
    if (a.dataset.a === "verifier") valider();
    else if (a.dataset.a === "passer") { essais++; terminer("echec", false); }
    else if (a.dataset.a === "correction") { dire("", ""); terminer("echec", true); }
    else if (a.dataset.a === "indice") {
      if (aides >= indices.length) return;
      const ol = q.querySelector(".indices"); ol.hidden = false;
      ol.insertAdjacentHTML("beforeend", `<li>${rendre(indices[aides])}</li>`); aides++;
      a.classList.remove("appel");
      if (aides >= indices.length) { a.disabled = true; a.textContent = "Plus d'indice"; if (btnCorr) btnCorr.hidden = false; }
      else a.textContent = `Un autre indice (${aides}/${indices.length})`;
    }
  });
  q._item = item;                          // utile aux tests automatiques
  if (opts.focus !== false && !TACTILE) setTimeout(() => zone.focus(), 60);
  return { el: q, terminer, valider };
}

/* Mode « copie » (épreuve blanche) : seulement l'énoncé et la zone de réponse ; la correction vient à la fin.
   corriger() renvoie "juste", "presque", "faux" ou "vide" et affiche le verdict et la correction. */
function copie(hote, q, item) {
  const att = item.attendu;
  q.innerHTML = `<div class="enonce">${rendre(item.enonce)}</div><div class="saisie"></div><div class="verdict" aria-live="polite"></div><div class="correction" hidden></div>`;
  hote.appendChild(q);
  const zone = zonePour(att)(att, () => {});
  q.querySelector(".saisie").appendChild(zone.el);
  q._item = item;
  return {
    el: q,
    corriger() {
      let etat = "vide", msg = "Pas de réponse.";
      if (!zone.vide()) {
        const r = verifier(att, zone.valeur());
        etat = r.etat === "juste" ? "juste" : r.etat === "forme" ? "presque" : "faux";
        msg = r.etat === "juste" ? "Juste." : r.etat === "illisible" ? "Réponse illisible : " + esc(r.msg) : r.msg;
      }
      zone.bloquer();
      const v = q.querySelector(".verdict");
      v.className = "verdict " + (etat === "juste" ? "ok" : etat === "presque" ? "presque" : "ko");
      v.innerHTML = `<strong>${etat === "juste" ? "✓" : etat === "presque" ? "Presque :" : "✗"}</strong> ${rendre(msg)}`;
      const c = q.querySelector(".correction"); c.hidden = false;
      c.innerHTML = `<strong>Correction</strong><div>${rendre(item.correction || "")}</div>${item.correction ? "" : texReponse(att)}`;
      q.classList.add("finie", "c-" + etat);
      return etat;
    }
  };
}
