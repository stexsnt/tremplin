// Contrôle de mise en page, du téléphone au très grand écran : tous les blocs d'une page partagent le même bord
// gauche, aucun paragraphe n'est écrasé dans une colonne étroite, rien ne dépasse à droite.
// Usage : node largeurs.mjs DOSSIER_DU_SITE   (Playwright requis ; CHROMIUM : chemin d'un navigateur déjà installé)
import { chromium } from "playwright"; import { spawn } from "child_process";
const dossier = process.argv[2] || ".", port = 8600 + Math.floor(Math.random() * 300), url = `http://127.0.0.1:${port}/`;
const serveur = spawn("python3", ["-m", "http.server", String(port), "-d", dossier], { stdio: "ignore" }); await new Promise(r => setTimeout(r, 1200));
const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const PAGES = ["#/", "#/carte/calcul", "#/capacites", "#/cap/developper/comprendre", "#/cap/developper/guide", "#/cap/developper/entrainer", "#/test/calcul", "#/seance", "#/flash", "#/bac", "#/epreuve2", "#/terminale", "#/epreuve2/voiture", "#/grandoral", "#/profil", "#/bilan", "#/devoir", "#/devoir/demo", "#/bacpapier/derivees"];
const mesure = () => {
  const L = {}, pb = [], vis = e => e.getClientRects().length && e.getBoundingClientRect().height > 2, bord = e => Math.round(e.getBoundingClientRect().left + parseFloat(getComputedStyle(e).paddingLeft));
  [...document.querySelector("main").children].filter(vis).flatMap(e => e.classList.contains("plein") ? [...e.children].filter(x => vis(x) && !x.matches(".surface")) : [e])
    .filter(e => !e.matches(".ciel-in, .feuille")).forEach(e => { (L[bord(e)] = L[bord(e)] || []).push(e.tagName.toLowerCase() + "." + e.className); });      // la scène de l'accueil et les feuilles imprimées ont leur propre marge
  if (Object.keys(L).length > 1) pb.push("bords gauches différents : " + JSON.stringify(L));
  if (innerWidth >= 1000) document.querySelectorAll("main p, main li, main dd").forEach(e => { if (!vis(e) || e.closest("svg, table, .katex, .feuille")) return; const r = e.getBoundingClientRect(), t = e.innerText.trim(); if (t.length > 70 && r.width - parseFloat(getComputedStyle(e).paddingLeft) - parseFloat(getComputedStyle(e).paddingRight) < 200) pb.push(`paragraphe écrasé (${Math.round(r.width)} px) : ${t.slice(0, 60)}`); });
  if (document.documentElement.scrollWidth > innerWidth) { const W = document.documentElement.clientWidth, dehors = [...document.querySelectorAll("body *")].filter(e => vis(e) && !e.closest("svg") && e.getBoundingClientRect().right > W + .5).map(e => `${e.tagName.toLowerCase()}.${e.getAttribute("class") || ""} (${e.getBoundingClientRect().right.toFixed(1)})`); pb.push(`la page dépasse de ${document.documentElement.scrollWidth - innerWidth} px : ${dehors.slice(-6).join(", ")}`); }
  return pb;
};
let vues = 0, defauts = 0;
for (const w of [390, 820, 1024, 1440, 1920, 2560, 3440]) {
  const p = await (await nav.newContext({ viewport: { width: w, height: 1000 }, serviceWorkers: "block", reducedMotion: "reduce" })).newPage();
  const noter = async nom => { vues++; for (const m of await p.evaluate(mesure)) { defauts++; console.log(`${w} px, ${nom} : ${m.slice(0, 400)}`); } };
  p.on("pageerror", e => { defauts++; console.log(`${w} px : erreur JavaScript, ${e.message}`); });
  await p.goto(url + "index.html"); await p.waitForTimeout(500);
  await p.evaluate(() => { const c = {}; DOMAINES.find(d => d.id === "calcul").capacites.forEach((id, i) => { if (i < 8) c[id] = { n: 6, ok: 4, b: [5, 4, 3, 3, 2, 1, 0, 0][i], next: i ? "2099-01-01" : "2020-01-01" }; });
    Object.assign(S, { pseudo: "Léa M.", classe: "2DE4", caps: c, total: 60, devoirs: [{ id: "demo", t: "Calcul littéral : avant le contrôle", d: plusJours(6), cl: "2DE4", caps: ["developper", "identites"], recu: aujourdhui() }] }); sauver(); });
  for (const h of PAGES) { await p.goto("about:blank"); await p.goto(url + "index.html" + h); await p.waitForTimeout(200); await noter(h);
    for (const [ici, bouton, nom] of [["#/test/calcul", "#go", "question"], ["#/flash", "#go", "question"], ["#/bac", "#reglages [type=submit]", "copie"], ["#/epreuve2", "#sujet2", "copie"]]) if (h === ici) { await p.click(bouton); await p.waitForTimeout(200); await noter(`${h} (${nom})`); } }
  await p.goto(url + "prof.html"); await p.waitForTimeout(300); await noter("espace professeur"); await p.click("#exemple"); await p.waitForTimeout(300); await noter("espace professeur, toutes les classes");
  await p.locator("#classes button", { hasText: "DEMO-A" }).click(); await p.waitForTimeout(200); await noter("espace professeur, une classe");
  await p.context().close();
}
await nav.close(); serveur.kill(); console.log(`${vues} vues contrôlées, ${defauts} défaut(s).`); process.exit(defauts ? 1 : 0);
