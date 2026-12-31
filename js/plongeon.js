"use strict";
/* Le plongeur de Tremplin, dessiné par programme.
   Un plongeon est une suite d'attitudes clés (angles des articulations) ; entre deux clés, tout est interpolé.
   La trajectoire est une vraie parabole, dans un repère où la surface de l'eau est l'axe des abscisses
   et le bord de la tour l'axe des ordonnées (unité : le mètre). */
const Plongeon = (() => {
  /* t : avancement (0 au départ, 1 à l'entrée dans l'eau) ; r : rotation du tronc ; h : flexion de hanche ; g : genou ; e : épaule ; c : coude (degrés). */
  const FIGURES = {
    droit:   { nom: "Plongeon avant, corps droit", cles: [[0, 8, 0, 0, 172, 0], [.12, 26, 4, 0, 160, 0], [.32, 62, 8, 0, 118, 4], [.5, 96, 6, 0, 104, 4], [.72, 138, 4, 0, 138, 0], [.9, 166, 0, 0, 178, 0], [1, 174, 0, 0, 180, 0]] },
    carpe:   { nom: "Plongeon avant carpé", cles: [[0, 8, 0, 0, 172, 0], [.12, 22, 22, 0, 138, 0], [.26, 62, 78, 0, 96, 0], [.42, 116, 122, 0, 62, 0], [.56, 142, 104, 0, 84, 0], [.74, 162, 34, 0, 150, 0], [.9, 172, 4, 0, 178, 0], [1, 176, 0, 0, 180, 0]] },
    salto:   { nom: "Un tour et demi avant, carpé", cles: [[0, 6, 0, 0, 174, 0], [.09, 20, 14, 0, 140, 0], [.2, 74, 92, 0, 74, 0], [.32, 168, 132, 4, 48, 0], [.46, 296, 134, 4, 46, 0], [.6, 420, 118, 0, 66, 0], [.72, 486, 62, 0, 118, 0], [.86, 524, 10, 0, 174, 0], [1, 536, 0, 0, 180, 0]] }
  };
  const attitude = (fig, t) => {
    const K = FIGURES[fig].cles; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1], u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))), s = u * u * (3 - 2 * u) * .55 + u * .45;
    return a.slice(1).map((v, k) => v + (b[k + 1] - v) * s);
  };
  /* Corps : longueurs et demi-épaisseurs, pour une taille debout de 100. */
  const L = { tronc: 30, cou: 5.4, tete: 6.3, bras: 17, avant: 15, main: 9, cuisse: 24.5, jambe: 24, pied: 12 };
  const R = Math.PI / 180, f = v => v.toFixed(2);
  const dir = a => [Math.sin(a * R), -Math.cos(a * R)];          // 0 : vers le haut ; 90 : vers la droite
  const plus = (p, a, l) => { const d = dir(a); return [p[0] + d[0] * l, p[1] + d[1] * l]; };
  /* Segment effilé : deux cercles et leurs tangentes. */
  function fuseau(p, q, r1, r2) {
    const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1e-6, a = Math.atan2(dy, dx), b = Math.acos(Math.max(-1, Math.min(1, (r1 - r2) / d)));
    const P = (c, r, w) => `${f(c[0] + r * Math.cos(w))} ${f(c[1] + r * Math.sin(w))}`;
    return `M${P(p, r1, a + b)}A${f(r1)} ${f(r1)} 0 1 1 ${P(p, r1, a - b)}L${P(q, r2, a - b)}A${f(r2)} ${f(r2)} 0 0 1 ${P(q, r2, a + b)}Z`;
  }
  /* Silhouette centrée sur le bassin. Renvoie les tracés par matière : membre éloigné, corps, maillot, bonnet. */
  function silhouette(fig, t) {
    const [r, h, g, e, c] = attitude(fig, t), H = [0, 0], tr = r, ecart = Math.min(1, h / 90 + .25);
    const taille = plus(H, tr, L.tronc * .42), dos = plus(H, tr, L.tronc * .8), E = plus(H, tr, L.tronc), penche = tr + (e > 150 ? 0 : 14 * (1 - e / 180)) + (h > 60 ? 16 : 0);
    const cou = plus(E, penche, L.cou), T = plus(cou, penche, L.tete * .72);
    const jambe = (dh, dg) => { const a = tr + 180 - h - dh, G = plus(H, a, L.cuisse), C = plus(G, a + g + dg, L.jambe), Pi = plus(C, a + g + dg + (h > 100 ? -4 : 4), L.pied); return fuseau(H, G, 6.5, 4.5) + fuseau(plus(H, a, L.cuisse * .3), plus(H, a, L.cuisse * .72), 6.3, 5.3) + fuseau(G, C, 4.4, 2.5) + fuseau(plus(G, a + g + dg, 3), plus(G, a + g + dg, L.jambe * .56), 4.2, 3.7) + fuseau(C, Pi, 2.6, 1.1); };
    const bras = (de, dc) => { const a = tr + 180 - e - de, ep = plus(H, tr, L.tronc * .95), O = plus(ep, a, L.bras), P = plus(O, a - c - dc, L.avant), M = plus(P, a - c - dc, L.main); return fuseau(ep, O, 4, 2.9) + fuseau(O, P, 2.9, 2) + fuseau(P, M, 2.1, 1); };
    const tronc = fuseau(H, taille, 6.7, 5.3) + fuseau(taille, dos, 5.3, 7.2) + fuseau(dos, E, 7.2, 4.6) + fuseau(E, cou, 3.4, 2.9);
    const maillot = fuseau(plus(H, tr + 180 - h * .5, 3.2), taille, 6.9, 5.6) + fuseau(taille, plus(H, tr, L.tronc * .74), 5.6, 7);
    const av = dir(penche + 90), haut = dir(penche);
    const bonnet = `M${f(T[0] - av[0] * 6.2 - haut[0] * 1.2)} ${f(T[1] - av[1] * 6.2 - haut[1] * 1.2)}A6.4 7 ${f(penche)} 0 1 ${f(T[0] + av[0] * 5.6 + haut[0] * 2.4)} ${f(T[1] + av[1] * 5.6 + haut[1] * 2.4)}Z`;
    const tete = `M${f(T[0] + haut[0] * 6.8)} ${f(T[1] + haut[1] * 6.8)}A5.9 6.9 ${f(penche)} 1 1 ${f(T[0] - haut[0] * 6.8)} ${f(T[1] - haut[1] * 6.8)}A5.9 6.9 ${f(penche)} 1 1 ${f(T[0] + haut[0] * 6.8)} ${f(T[1] + haut[1] * 6.8)}Z`;
    return { loin: jambe(3 * ecart + 1, 2) + bras(-7 * ecart - 2, 3), corps: jambe(0, 0) + tronc + tete, bras: bras(0, 0), maillot, bonnet, pieds: null, angle: r };
  }
  /* Dessin complet d'une attitude, à placer dans un <g>. genre : "plein" (matières) ou "aplat" (une seule couleur). */
  function dessin(fig, t, genre = "plein") {
    const s = silhouette(fig, t);
    return genre === "aplat" ? `<path class="pl-aplat" d="${s.loin}${s.corps}${s.bras}"/>`
      : `<path class="pl-loin" d="${s.loin}"/><path class="pl-corps" d="${s.corps}"/><path class="pl-maillot" d="${s.maillot}"/><path class="pl-bonnet" d="${s.bonnet}"/><path class="pl-bras" d="${s.bras}"/>`;
  }
  /* Les trois hauteurs : f(x) = ax² + bx + c, racines entières ou simples. */
  const SAUTS = {
    Seconde:   { h: 3,  a: -1, b: 2, racine: 3,   fig: "droit", tex: "f(x) = −x² + 2x + 3" },
    Première:  { h: 5,  a: -1, b: 4, racine: 5,   fig: "carpe", tex: "f(x) = −x² + 4x + 5" },
    Terminale: { h: 10, a: -1, b: 3, racine: 5,   fig: "salto", tex: "f(x) = −x² + 3x + 10" }
  };
  const hauteur = (s, x) => s.a * x * x + s.b * x + s.h;
  return { FIGURES, SAUTS, attitude, silhouette, dessin, hauteur };
})();
if (typeof module !== "undefined") module.exports = Plongeon;
