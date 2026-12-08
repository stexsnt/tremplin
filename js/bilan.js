"use strict";
/* Maîtrise des capacités et « code pour le professeur » : partagé par le site élève et l'espace professeur.
   Niveau de maîtrise d'une capacité (boîte) : non évalué, puis 0 à 5.
   0 : à travailler · 1-2 : en cours · 3-4 : acquis (révision prévue) · 5 : consolidé. */
const STATUTS = {
  nv: { nom: "Non évalué", court: "—", classe: "st-nv" },
  tr: { nom: "À travailler", court: "À trav.", classe: "st-tr" },
  ec: { nom: "En cours", court: "En cours", classe: "st-ec" },
  ac: { nom: "Acquis", court: "Acquis", classe: "st-ac" },
  co: { nom: "Consolidé", court: "Consol.", classe: "st-co" }
};
const statutDe = b => b === undefined || b === null || b < 0 ? "nv" : b === 0 ? "tr" : b <= 2 ? "ec" : b <= 4 ? "ac" : "co";

const PREFIXE_CODE = "TRE1", SEL_BILAN = "tremplin-2026-elan";
const RE_BILAN = /TRE1\.[A-Za-z0-9_-]+\.[a-z0-9]+/g;
function hacher(s) {
  let h = 0x811c9dc5;
  for (const c of unescape(encodeURIComponent(s))) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}
const versB64 = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const depuisB64 = s => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
const normClasse = s => String(s || "").toUpperCase().replace(/[^A-Z0-9À-Ý-]/g, "").slice(0, 12);

/* Un caractère par capacité, rangé selon son numéro stable (« num ») :
   m : niveau de maîtrise (- = non évalué, 0 à 5) ; k : nombre d'exercices faits (base 36, plafonné à 35). */
function coderBilan(etat, date) {
  const n = Math.max(...CAPACITES.map(c => c.num)) + 1, m = Array(n).fill("-"), k = Array(n).fill("0");
  CAPACITES.forEach(c => {
    const s = etat.caps[c.id]; if (!s) return;
    if (s.b !== undefined && s.b !== null) m[c.num] = String(s.b);
    k[c.num] = Math.min(35, s.n || 0).toString(36);
  });
  const devoirs = (etat.devoirs || []).map(d => d.id).join(",") || undefined;
  const corps = versB64(JSON.stringify({ v: devoirs, p: etat.pseudo, c: normClasse(etat.classe) || undefined, d: date, m: m.join(""), k: k.join(""), s: etat.serie.n, f: etat.flash.meilleur, t: etat.test || undefined, e: etat.bac && etat.bac.dernier ? `${etat.bac.dernier.s}/${etat.bac.dernier.n}/${etat.bac.dernier.p}` : undefined }));
  return `${PREFIXE_CODE}.${corps}.${hacher(corps + SEL_BILAN)}`;
}
function decoderBilan(code) {
  const m = String(code).match(/^TRE1\.([A-Za-z0-9_-]+)\.([a-z0-9]+)$/);
  if (!m || hacher(m[1] + SEL_BILAN) !== m[2]) return null;
  try { const o = JSON.parse(depuisB64(m[1])); return o && typeof o.m === "string" ? o : null; } catch (e) { return null; }
}
/* Niveau d'une capacité lu dans un code décodé (undefined si non évaluée). */
const niveauCode = (o, c) => { const ch = o.m[c.num]; return ch === undefined || ch === "-" ? undefined : +ch; };
const faitsCode = (o, c) => parseInt((o.k || "")[c.num] || "0", 36) || 0;

/* Devoir donné par le professeur : titre, capacités (numéros stables), date limite, classe éventuelle.
   Il voyage dans un lien index.html?devoir=… ; son identifiant est l'empreinte de son contenu. */
function coderDevoir(o) { const corps = versB64(JSON.stringify(o)); return `${corps}.${hacher(corps + SEL_BILAN)}`; }
function decoderDevoir(code) {
  const m = String(code || "").trim().match(/^([A-Za-z0-9_-]+)\.([a-z0-9]+)$/);
  if (!m || hacher(m[1] + SEL_BILAN) !== m[2]) return null;
  try {
    const o = JSON.parse(depuisB64(m[1]));
    if (!o || !Array.isArray(o.n) || !/^\d{4}-\d{2}-\d{2}$/.test(o.d)) return null;
    const caps = o.n.map(n => CAPACITES.find(c => c.num === n)).filter(Boolean).map(c => c.id);
    return caps.length ? { id: m[2], t: String(o.t || "Devoir").slice(0, 80), d: o.d, cl: o.c ? normClasse(o.c) : "", caps } : null;
  } catch (e) { return null; }
}
