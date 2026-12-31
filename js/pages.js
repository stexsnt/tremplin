"use strict";
/* Habillage commun des pages de Tremplin : un bandeau de ciel (titre, présentation, première action, onglets),
   puis le travail sur fond blanc. Les pages gardent leur contenu et leurs identifiants : seuls des éléments
   déjà présents sont déplacés, avant le premier affichage. */
{
  const POSES = { test: ["droit", 0], seance: ["carpe", .2], flash: ["salto", .3], bac: ["carpe", .13], epreuve2: ["carpe", .36], terminale: ["salto", .1], grandoral: ["droit", .13], profil: ["droit", .34], devoir: ["carpe", .72], capacites: ["carpe", .6] };
  const page = () => location.hash.replace(/^#\/?/, "").split("/")[0] || "accueil";
  const el = (nom, classe) => { const e = document.createElement(nom); e.className = classe; return e; };
  const enfant = (b, sel) => [...b.children].find(x => x.matches(sel));

  function bandeau(z, boite, morceaux, { nav, pose, classe = "" } = {}) {
    boite.dataset.vu = "1";
    const h = el("header", "plein bande-page " + classe), d = el("div", "bp-in"), t = el("div", "bp-texte");
    morceaux.filter(Boolean).forEach(m => t.append(m)); d.append(t);
    if (pose) d.insertAdjacentHTML("beforeend", `<svg class="bp-pose" viewBox="-62 -86 124 148" aria-hidden="true">${Plongeon.dessin(...pose)}</svg>`);
    if (nav) d.append(nav);
    h.append(d); h.dataset.vu = "1"; z.insertBefore(h, boite); return h;
  }
  /* Exercice long : la situation reste visible à gauche pendant qu'on répond à droite. */
  const situation = bloc => {
    const c = enfant(bloc, ".contexte-pb"); if (!c) return;
    const g = el("div", "pb-gauche"), a = enfant(bloc, ".aide-calcul"), l = enfant(bloc, "ol"), f = enfant(bloc, "#fin-pb"), dr = el("div", "pb-droite"), deux = el("div", "pb-deux");
    c.before(deux); g.append(c); if (a) g.append(a); dr.append(l); if (f) dr.append(f); deux.append(g, dr);
  };

  function habiller(z) {
    const b = z.firstElementChild; if (!b || b.dataset.vu) return;
    const p = page();
    if (b.matches(".carte-tete")) {                         // toutes les capacités
      const intro = enfant(z, ".intro"), outils = enfant(z, ".index-outils"), corps = z.querySelector("#index-corps");
      bandeau(z, corps, [b, intro, outils], { pose: POSES.capacites, classe: "bp-large" }); corps.classList.add("index-corps"); return;
    }
    if (!b.matches(".etroit")) return;
    b.dataset.vu = "1"; b.classList.add("page-" + p);
    const nav = enfant(b, ".onglets-bac"), retour = enfant(b, ".retour"), sur = enfant(b, ".sur-titre"), h1 = enfant(b, "h1"), intro = enfant(b, ".intro"), serie = enfant(b, ".progression");
    if (serie) {                                            // une question d'une série
      b.classList.add("entrainement"); bandeau(z, b, [sur, serie], { classe: "bp-serie" }); return;
    }
    if (b.matches(".copie")) { b.classList.add("large"); b.querySelectorAll(".exo-copie").forEach(situation); return; }
    if (b.matches(".exercice-pb")) { bandeau(z, b, [retour, h1, sur], { nav, classe: "bp-exercice" }); b.classList.add("large"); situation(b); return; }
    if (!h1) return;
    const go = b.querySelector(":scope > .actions #go"), actions = go ? go.closest(".actions") : enfant(b, ".actions");
    const simple = ["test", "seance", "flash", "devoir"].includes(p), prog = enfant(b, ".prog-devoir"), fini = !!b.querySelector(":scope > .bilan, :scope > .bilan-seance, #encore");
    bandeau(z, b, [h1, intro, prog, simple && !fini ? actions : null], { nav, pose: fini ? ["droit", 1] : POSES[p] });
    if (sur) sur.remove();
    if (["bac", "epreuve2", "terminale"].includes(p) && intro) {   // l'essentiel en tête, le reste à la demande
      const m = intro.innerHTML.match(/^([\s\S]*?\.) (?=[A-ZÀÉ])([\s\S]+)$/);
      if (m) { intro.innerHTML = m[1]; const d = el("details", "detail-epreuve"); d.innerHTML = `<summary>En savoir plus sur l'épreuve et la notation</summary><p>${m[2]}</p>`; b.prepend(d); }
    }
    b.classList.add("large");

    if (p === "bac") {                                      // réglages à gauche, départ à droite
      const f = b.querySelector("form"), a = el("aside", "depart"), champs = el("div", "rg-champs");
      champs.append(...f.querySelectorAll(":scope > fieldset")); a.append(...f.children); f.append(champs, a);
      const dernier = enfant(b, ".muet"); if (dernier) a.append(dernier);
    }
    if (p === "profil") {                                   // un bloc par sujet
      const g = el("div", "pr-grille"), premier = el("section", "pr-bloc"); let s = premier; g.append(s);
      [...b.children].forEach(x => { if (x.matches("h2")) { s = el("section", "pr-bloc"); g.append(s); } s.append(x); });
      premier.insertAdjacentHTML("afterbegin", "<h2>Moi</h2>"); b.append(g);
    }
    if (p === "grandoral") {                                // sommaire qui suit la lecture
      const n = b.querySelector(".go-nav"), c = el("div", "go-corps"), frise = b.querySelector(".go-frise"), g = el("div", "go-page");
      c.append(...b.querySelectorAll(":scope > .go-sec, :scope > .go-sources")); if (frise) c.prepend(frise); g.append(n, c); b.append(g);
      if ("IntersectionObserver" in window) {
        const vues = new Map(), suivre = new IntersectionObserver(es => {
          es.forEach(e => vues.set(e.target.id, e.isIntersecting));
          const ici = [...c.querySelectorAll(".go-sec")].find(s => vues.get(s.id)); if (!ici) return;
          n.querySelectorAll("button").forEach(x => x.toggleAttribute("aria-current", x.dataset.go === ici.id));
        }, { rootMargin: "-15% 0px -70% 0px" });
        c.querySelectorAll(".go-sec").forEach(s => suivre.observe(s));
      }
    }
  }
  const z = document.getElementById("app");
  if (z) new MutationObserver(() => habiller(z)).observe(z, { childList: true });
}
