# Captures d'écran du site pour la couverture et les pages des livrets.
# Usage : servir le dépôt (python3 -m http.server 8767), puis python3 tools/captures.py
import asyncio, os, re
from playwright.async_api import async_playwright
BASE = "http://localhost:8767/"
DOS = os.path.join(os.path.dirname(__file__), "captures")

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None)
        # Ordinateur
        pg = await b.new_page(viewport={"width": 1180, "height": 760}, device_scale_factor=2)
        await pg.goto(BASE); await pg.wait_for_timeout(1500)
        # Accueil : la tour, le plongeon, et le début du bassin ; puis le sommaire des sept parcours
        await pg.wait_for_timeout(3500)
        await pg.screenshot(path=f"{DOS}/accueil.png", full_page=True, clip={"x": 0, "y": 0, "width": 1180, "height": 760})
        await pg.evaluate("() => { const e = document.querySelector('.entete'); e.style.position = 'static'; }")
        r = await pg.evaluate("() => { const r = document.querySelector('.somme').getBoundingClientRect(); return [r.top + scrollY, r.height]; }")
        await pg.screenshot(path=f"{DOS}/sommaire.png", full_page=True, clip={"x": 0, "y": r[0] + 40, "width": 1180, "height": r[1] - 60})
        await pg.set_viewport_size({"width": 1180, "height": 980})
        await pg.goto(BASE + "#/cap/identites/comprendre"); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=f"{DOS}/capacite.png")
        print("repères :", await pg.evaluate("""() => { const c = (s, k = 0) => { const r = document.querySelector(s).getBoundingClientRect(); return [((r.left - 14) / 1180).toFixed(3), (1 - (r.top + 14) / 980).toFixed(3)]; };
          return [c('.programme'), c('.niveau-cap'), c('.cap-reperes'), c('.onglets'), c('.methode'), c('.essentiel'), c('.piege')]; }"""))
        await pg.set_viewport_size({"width": 1180, "height": 860})
        # Carte d'un élève en cours d'année : quelques capacités à divers niveaux
        await pg.evaluate("""(() => { const ids = DOMAINES.find(d => d.id === 'calcul').capacites, b = [5, 4, 3, 2, 0, 1, null, 3, 2, null], caps = {};
          ids.forEach((id, i) => { if (b[i] !== null) caps[id] = { n: 6, ok: 4, b: b[i], next: "2099-01-01" }; });
          localStorage.setItem(CLE, JSON.stringify(Object.assign(etatVide(), { pseudo: "Léa", classe: "2DE4", caps, total: 60 }))); })()""")
        await pg.goto(BASE + "#/carte/calcul"); await pg.reload(); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=f"{DOS}/carte.png")
        await pg.evaluate("localStorage.clear()")
        await pg.goto(BASE + "#/bac"); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=f"{DOS}/bac.png")
        await pg.goto(BASE + "#/flash"); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=f"{DOS}/flash.png")
        # Sujet blanc de deuxième partie à trois exercices (5 + 5 + 4) : graine 3030 imposée le temps du clic
        ep = await b.new_page(viewport={"width": 1180, "height": 900}, device_scale_factor=2)
        await ep.goto(BASE + "#/accueil"); await ep.wait_for_timeout(800)
        await ep.evaluate("() => { const e = etatVide(); e.pseudo = 'Léa M.'; e.classe = '1G3'; e.niveau = 'Première'; S = e; sauver(); }")
        await ep.goto(BASE + "#/epreuve2"); await ep.wait_for_timeout(1000)
        await ep.evaluate("() => { const dn = Date.now.bind(Date), mr = Math.random; let k = 0; Date.now = () => (k++ === 0 ? 3030 : dn()); Math.random = () => 0; document.querySelector('#sujet2').click(); Date.now = dn; Math.random = mr; }")
        await ep.wait_for_timeout(1500)
        await ep.evaluate("() => { try { mathVirtualKeyboard.hide(); } catch (e) {} scrollTo(0, 0); }"); await ep.wait_for_timeout(300)
        await ep.screenshot(path=f"{DOS}/epreuve2.png"); await ep.close()
        await pg.goto(BASE + "prof.html"); await pg.wait_for_timeout(800)
        await pg.click("#exemple"); await pg.wait_for_timeout(800)
        await pg.evaluate("(() => { const t = document.querySelector('table'); scrollTo(0, t.getBoundingClientRect().top + scrollY - 190); })()"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=f"{DOS}/prof.png")
        # Téléphone : un exercice où l'élève oublie le double produit, et le message ciblé qu'il reçoit
        for essai in range(10):
            tel = await b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=3, is_mobile=True, has_touch=True)
            await tel.goto(BASE + "#/cap/identites/entrainer"); await tel.wait_for_timeout(1800)
            t = await tel.evaluate("document.querySelector('#app').innerText"); t = re.sub(r"[\s\u200b\u00a0\u202f]+", " ", t); i = t.find('Développe :'); e = re.sub(r"[\s\u200b]+", " ", t[i:i+60])
            m = re.search(r"=\s*\((\d*)x\s*([+−])\s*(\d+)\) 2", e)
            if not m: print("tirage écarté :", e)
            if not m: await tel.close(); continue
            k, a = int(m.group(1) or 1), int(m.group(3))
            rep = (f"{k*k}x^2" if k > 1 else "x^2") + f"+{a*a}"
            print(e.replace("\n"," "), "->", rep)
            mf = await tel.query_selector("math-field")
            await mf.scroll_into_view_if_needed(); await mf.click(); await tel.wait_for_timeout(600)
            await tel.keyboard.type(rep, delay=80); await tel.wait_for_timeout(300)
            await tel.evaluate("document.activeElement && document.activeElement.blur && document.activeElement.blur()")
            await tel.click("text=Vérifier"); await tel.wait_for_timeout(900)
            print(await tel.evaluate("(document.querySelector('.verdict')||{innerText:'?'}).innerText"))
            await tel.evaluate("(() => { const w = document.createTreeWalker(document.getElementById('app'), NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/Développe.:/.test(n.textContent)) break; const y = n.parentElement.getBoundingClientRect().top + scrollY; scrollTo(0, y - 190); })()")
            await tel.wait_for_timeout(400)
            await tel.screenshot(path=f"{DOS}/telephone.png"); rm = 1
            break
        # Grand oral : le haut de la page, puis l'atelier rempli (problématique et repères sur la formulation)
        go = await b.new_page(viewport={"width": 1180, "height": 820}, device_scale_factor=2)
        await go.goto(BASE + "#/grandoral"); await go.wait_for_timeout(1200)
        await go.screenshot(path=f"{DOS}/grandoral.png")
        for k, v in [("question", "Un test positif signifie-t-il qu'on est malade ?"), ("spe", "Maths"), ("pourquoi", "Un article sur le dépistage m'a surpris : la plupart des tests positifs étaient des erreurs."), ("notions", "Probabilités conditionnelles, arbre pondéré, probabilités totales"), ("p1", "Construire l'arbre d'un dépistage"), ("p2", "Calculer la probabilité d'être malade sachant le test positif")]:
            await go.fill(f'textarea[data-k="{k}"]', v)
        await go.evaluate("() => { document.activeElement.blur(); document.querySelector('.entete').style.visibility = 'hidden'; }"); await go.wait_for_timeout(300)
        y0 = await go.evaluate("() => Math.round(document.querySelector('#go-atelier').getBoundingClientRect().top + scrollY)")
        y1 = await go.evaluate("() => Math.round(document.querySelector('[data-k=\"p1\"]').getBoundingClientRect().top + scrollY - 40)")
        x0 = await go.evaluate("() => Math.round(document.querySelector('#go-atelier').getBoundingClientRect().left - 16)")
        await go.screenshot(path=f"{DOS}/grandoral-atelier.png", full_page=True, clip={"x": x0, "y": y0, "width": 800, "height": y1 - y0})
        await go.evaluate("localStorage.clear()"); await go.close()
        # Élève de première : un devoir en cours, le bilan, puis une tangente tracée dans le repère
        el = await b.new_page(viewport={"width": 1180, "height": 760}, device_scale_factor=2)
        await el.goto(BASE); await el.wait_for_timeout(800)
        await el.evaluate("""() => { const e = etatVide(), dg = CAPACITES.filter(c => /^(Discriminant et|Forme canonique|Factoriser un trin|Signe d'un trin)/.test(c.titre)).map(c => c.id);
          const n = { "Discriminant et": 3, "Factoriser un trin": 1, "Forme canonique": 2, "Signe d'un trin": 2, "Calculer les termes": 4, "Suites arithm": 3, "Suites géom": 3, "Sens de variation d'une suite": 2, "Nombre dérivé et": 3, "Calculer une dérivée": 5 };
          e.pseudo = "Léa M."; e.classe = "1G3"; e.niveau = "Première"; e.total = 64; e.flash.meilleur = 8;
          CAPACITES.forEach(c => { const k = Object.keys(n).find(k => c.titre.startsWith(k)); if (k) e.caps[c.id] = { n: 6, ok: 4, b: n[k], next: "2099-01-01" }; });
          e.devoirs = [{ id: "demo", t: "Second degré : avant le contrôle", d: plusJours(6), cl: "1G3", caps: dg, recu: aujourdhui() }]; S = e; sauver(); }""")
        await el.goto(BASE + "#/devoir/demo"); await el.reload(); await el.wait_for_timeout(900); await el.screenshot(path=f"{DOS}/devoir.png")
        await el.goto(BASE + "#/bilan"); await el.wait_for_timeout(900); await el.screenshot(path=f"{DOS}/bilan.png")
        for essai in range(8):
            await el.goto(BASE + f"?t={essai}#/carte"); await el.wait_for_timeout(300)
            await el.evaluate("() => { capParId('nombre-derive').exos = [r => (window.exDemo = tracerTangente(r))]; location.hash = '#/cap/nombre-derive/entrainer'; }"); await el.wait_for_timeout(600)
            c = await el.evaluate("() => document.querySelector('.zone-graph svg') && window.exDemo ? exDemo.correction : null")
            if not c: continue
            (a, y), (a2, y2) = [tuple(map(int, t)) for t in re.findall(r"\((-?\d+)\\,;(-?\d+)\)", c)]
            for px, py in [(a, y), (a2, y2)]:
                await el.evaluate("""([x, y]) => { const s = document.querySelector('.zone-graph svg'), p = s.createSVGPoint(); p.x = 18 + (x + 5) * 32; p.y = 18 + (5 - y) * 32;
                  const q = p.matrixTransform(s.getScreenCTM()); s.dispatchEvent(new PointerEvent('pointerdown', { clientX: q.x, clientY: q.y, bubbles: true })); }""", [px, py])
            await el.click("text=Vérifier"); await el.wait_for_timeout(700)
            print("tangente :", await el.evaluate("(document.querySelector('.verdict')||{innerText:'?'}).innerText.slice(0, 60)"))
            await el.evaluate("() => { document.activeElement.blur(); scrollTo(0, document.querySelector('.zone-graph').getBoundingClientRect().top + scrollY - 185); }"); await el.wait_for_timeout(400)
            await el.screenshot(path=f"{DOS}/graphique.png"); break
        await el.evaluate("localStorage.clear()")
        # Espace professeur : un devoir créé, son lien et son QR code
        await el.goto(BASE + "prof.html"); await el.wait_for_timeout(700)
        await el.fill("#dv-titre", "Calcul littéral : avant le contrôle")
        for t in ["fraction", "Développer", "Factoriser"]:
            await el.fill("#dv-cherche", t); await el.wait_for_timeout(200)
            c = await el.query_selector(".doms-devoir input[type=checkbox]:not(:checked)")
            if c: await c.click(); await el.wait_for_timeout(150)
        await el.click("#dv-creer"); await el.wait_for_timeout(500)
        if not await el.query_selector(".partage-dv"): await el.click("[data-dv-lien]"); await el.wait_for_timeout(300)
        # À l'impression, c'est l'adresse publique du site qui doit apparaître
        await el.evaluate("() => { document.activeElement.blur(); document.querySelectorAll('.partage-dv code').forEach(c => { c.textContent = c.textContent.replace(/^http:..localhost:\\d+./, 'https://stexsnt.github.io/tremplin/'); const q = c.closest('.partage-dv').querySelector('.qr'); if (typeof qrSvg === 'function') q.innerHTML = qrSvg(c.textContent); }); scrollTo(0, document.querySelector('#dv-creer').getBoundingClientRect().top + scrollY - 90); }"); await el.wait_for_timeout(300)
        await el.screenshot(path=f"{DOS}/prof-devoir.png"); await el.close()
        await b.close()
asyncio.run(main())
