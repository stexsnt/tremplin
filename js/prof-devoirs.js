"use strict";
/* Espace professeur : donner un devoir. Le professeur choisit des capacités et une date limite ; Tremplin fabrique
   un lien (et son QR code) index.html?devoir=…. Les élèves qui l'ouvrent voient le devoir sur leur accueil ; leur
   code indique qu'ils l'ont reçu, et le tableau de classe (menu « Afficher ») montre leur avancée. Chargé après prof.js. */
(function () {
  const zone = document.getElementById("devoirs");
  if (!zone) return;
  const NIVS = [...new Set(DOMAINES.map(d => d.niveau))];
  const NOMS = { "Première": "Première spécialité", "Première spécifique": "Maths spécifiques", "Première techno": "Première techno", "Terminale": "Terminale spécialité" };
  let choix = [], niv = NIVS[0], filtre = "", ouvert = null;
  const plus7 = () => { const d = new Date(); d.setDate(d.getDate() + 7); return d.toISOString().slice(0, 10); };
  const urlDevoir = dv => new URL("index.html?devoir=" + dv.code, location.href).href;

  function formulaire() {
    const doms = DOMAINES.filter(d => d.niveau === niv), f = filtre ? simple(filtre) : "";
    const visible = id => { const c = capParId(id); return !f || simple(c.titre + " " + c.court).includes(f); };
    return `<div class="form-devoir">
      <div class="champs-devoir">
        <label>Titre<input id="dv-titre" type="text" maxlength="80" placeholder="Révisions avant le contrôle" value="${h(($("#dv-titre") || {}).value || "")}"></label>
        <label>Pour le<input id="dv-date" type="date" value="${($("#dv-date") || {}).value || plus7()}"></label>
        <label>Classe (facultatif)<select id="dv-classe"><option value="">Toutes</option>${nomsClasses().filter(c => c !== SANS).map(c => `<option ${($("#dv-classe") || {}).value === c ? "selected" : ""}>${h(c)}</option>`).join("")}</select></label>
      </div>
      <div class="choix-caps">
        <div class="outils-caps"><label for="dv-niv" class="en-ligne">Parcours</label><select id="dv-niv">${NIVS.map(n => `<option value="${h(n)}" ${n === niv ? "selected" : ""}>${h(NOMS[n] || n)}</option>`).join("")}</select>
          <input id="dv-cherche" type="search" placeholder="Filtrer : fraction, dérivée…" value="${h(filtre)}" aria-label="Filtrer les capacités"></div>
        <div class="doms-devoir">${doms.map(d => { const ids = d.capacites.filter(visible); return ids.length ? `<fieldset><legend>${h(d.titre)}</legend>${ids.map(id => { const c = capParId(id); return `<label class="case"><input type="checkbox" data-cap="${id}" ${choix.includes(id) ? "checked" : ""}> <span>${h(c.titre)}</span></label>`; }).join("")}</fieldset>` : ""; }).join("") || `<p class="muet">Aucune capacité ne correspond.</p>`}</div>
      </div>
      <p class="choisies">${choix.length ? `<strong>${choix.length} capacité${choix.length > 1 ? "s" : ""} :</strong> ${choix.map(id => `<button type="button" class="jeton" data-oter="${id}" title="Retirer">${h(capParId(id).court)} ×</button>`).join(" ")}` : `<span class="muet">Cochez une ou plusieurs capacités (12 au plus), de n'importe quel parcours.</span>`}</p>
      <div class="actions"><button type="button" class="btn" id="dv-creer" ${choix.length ? "" : "disabled"}>Créer le lien du devoir</button></div>
      <p id="dv-etat" class="muet" aria-live="polite"></p>
    </div>`;
  }
  function liste() {
    if (!B.devoirs.length) return "";
    const tri = [...B.devoirs].sort((a, b) => b.d.localeCompare(a.d));
    return `<h3>Devoirs donnés</h3><div class="liste-dv">${tri.map(dv => `<article class="dv">
      <div><strong>${h(dv.t)}</strong><span class="muet"> · pour le ${jour(dv.d)}${dv.cl ? ` · ${h(dv.cl)}` : ""} · ${dv.caps.length} capacité${dv.caps.length > 1 ? "s" : ""}</span>
      <p class="sous-dv">${dv.caps.map(id => h(capParId(id).court)).join(", ")}</p></div>
      <div class="gestion"><button type="button" class="btn secondaire petit" data-dv-lien="${dv.id}">${ouvert === dv.id ? "Masquer le lien" : "Lien et QR code"}</button><button type="button" class="btn secondaire petit" data-dv-suivi="${dv.id}">Suivre dans le tableau</button><button type="button" class="btn lien danger petit" data-dv-suppr="${dv.id}">Supprimer</button></div>
      ${ouvert === dv.id ? partage(dv) : ""}</article>`).join("")}</div>`;
  }
  const partage = dv => `<div class="lien-cap partage-dv"><span class="qr">${qrSvg(urlDevoir(dv))}</span><span>Envoyez ce lien par l'ENT ou faites scanner le QR code. L'élève qui l'ouvre voit le devoir sur son accueil.<br><code>${h(urlDevoir(dv))}</code><br>
    <button type="button" class="btn secondaire petit" data-dv-copier="${dv.id}">Copier le lien</button> <button type="button" class="btn secondaire petit" data-dv-projeter="${dv.id}">Afficher en grand pour le projeter</button></span></div>`;
  function rendu() {
    const f = document.activeElement && document.activeElement.id;
    zone.innerHTML = formulaire() + liste();
    if (f && $("#" + f)) { $("#" + f).focus(); if (f === "dv-cherche") { const i = $("#dv-cherche"); i.setSelectionRange(i.value.length, i.value.length); } }
  }
  function projeter(dv) {
    const d = document.createElement("dialog"); d.className = "projection";
    d.innerHTML = `<h2></h2><div class="qr">${qrSvg(urlDevoir(dv))}</div><p></p><form method="dialog"><button class="btn">Fermer</button></form>`;
    d.querySelector("h2").textContent = dv.t;
    d.querySelector("p").textContent = `Scanne ce code : le devoir s'ajoute à ton accueil Tremplin. À faire pour le ${jour(dv.d)}.`;
    d.addEventListener("close", () => d.remove()); document.body.appendChild(d); d.showModal();
  }
  zone.addEventListener("change", ev => {
    const t = ev.target;
    if (t.dataset.cap) { const id = t.dataset.cap; if (t.checked && choix.length >= 12) { t.checked = false; $("#dv-etat").textContent = "12 capacités au plus par devoir."; return; } choix = t.checked ? [...choix, id] : choix.filter(x => x !== id); rendu(); }
    else if (t.id === "dv-niv") { niv = t.value; rendu(); }
  });
  zone.addEventListener("input", ev => { if (ev.target.id === "dv-cherche") { filtre = ev.target.value; rendu(); } });
  zone.addEventListener("click", ev => {
    const t = ev.target.closest("button"); if (!t) return;
    const dv = id => B.devoirs.find(x => x.id === id);
    if (t.dataset.oter) { choix = choix.filter(x => x !== t.dataset.oter); rendu(); }
    else if (t.id === "dv-creer") {
      const titre = $("#dv-titre").value.trim() || "Devoir", date = $("#dv-date").value || plus7(), cl = $("#dv-classe").value;
      const code = coderDevoir({ t: titre, n: choix.map(id => capParId(id).num), d: date, c: cl || undefined }), o = decoderDevoir(code);
      if (!B.devoirs.some(x => x.id === o.id)) B.devoirs.push({ id: o.id, code, t: o.t, d: o.d, cl: o.cl, caps: o.caps });
      sauver(); choix = []; ouvert = o.id; $("#dv-titre").value = "";
      rendu(); dessiner();
      if (navigator.clipboard) navigator.clipboard.writeText(urlDevoir(dv(o.id))).catch(() => {});
      $("#dv-etat").textContent = "Devoir créé, lien copié. Il apparaît aussi dans le menu « Afficher » des tableaux de classe.";
    }
    else if (t.dataset.dvLien) { ouvert = ouvert === t.dataset.dvLien ? null : t.dataset.dvLien; rendu(); }
    else if (t.dataset.dvCopier) { if (navigator.clipboard) navigator.clipboard.writeText(urlDevoir(dv(t.dataset.dvCopier))).catch(() => {}); t.textContent = "Lien copié"; }
    else if (t.dataset.dvProjeter) projeter(dv(t.dataset.dvProjeter));
    else if (t.dataset.dvSuivi) {
      filtreDom = "devoir:" + t.dataset.dvSuivi;
      const d = dv(t.dataset.dvSuivi); if (d.cl && B.classes[d.cl]) onglet = d.cl;
      dessiner(); document.getElementById("resultats").scrollIntoView({ behavior: "smooth" });
      if (!nomsClasses().length) dire("Collez d'abord les codes des élèves : le tableau montrera leur avancée sur ce devoir.");
    }
    else if (t.dataset.dvSuppr) confirmer(t, "Confirmer la suppression", () => { B.devoirs = B.devoirs.filter(x => x.id !== t.dataset.dvSuppr); if (filtreDom === "devoir:" + t.dataset.dvSuppr) filtreDom = ""; sauver(); rendu(); dessiner(); });
  });
  document.addEventListener("DOMContentLoaded", rendu);   // après prof.js, qui a chargé les devoirs enregistrés
})();
