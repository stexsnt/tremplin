# Captures d'écran du site pour la couverture et les pages des livrets.
# Usage : servir le dépôt (python3 -m http.server 8767), puis python3 tools/captures.py
import asyncio, os, re
from playwright.async_api import async_playwright
BASE = "http://localhost:8767/"
DOS = os.path.join(os.path.dirname(__file__), "captures")

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        # Ordinateur
        pg = await b.new_page(viewport={"width": 1180, "height": 760}, device_scale_factor=2)
        await pg.goto(BASE); await pg.wait_for_timeout(1500)
        # Accueil : les deux chemins, remédiation et bac (générateur : un deuxième tirage)
        await pg.click('[data-gen="nombres"]'); await pg.evaluate("() => document.activeElement.blur()"); await pg.wait_for_timeout(800)
        y0 = await pg.evaluate("() => Math.round(document.querySelector('.deux-voies').getBoundingClientRect().top + scrollY - 24)")
        h = await pg.evaluate("() => Math.round(document.querySelector('.deux-voies').getBoundingClientRect().height + 48)")
        await pg.evaluate("() => document.querySelector('.entete').style.visibility = 'hidden'")
        await pg.screenshot(path=f"{DOS}/accueil.png", full_page=True, clip={"x": 60, "y": y0, "width": 1060, "height": h})
        await pg.evaluate("() => document.querySelector('.entete').style.visibility = ''")
        await pg.evaluate("() => scrollTo(0, 0)")
        await pg.goto(BASE + "#/cap/identites/comprendre"); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=f"{DOS}/capacite.png")
        # Carte d'un élève en cours d'année : quelques capacités à divers niveaux
        await pg.evaluate("""(() => { const ids = DOMAINES[0].capacites, b = [5, 4, 3, 2, 0, 1, null, 3, 2, null], caps = {};
          ids.forEach((id, i) => { if (b[i] !== null) caps[id] = { n: 6, ok: 4, b: b[i], next: "2099-01-01" }; });
          localStorage.setItem(CLE, JSON.stringify(Object.assign(etatVide(), { pseudo: "Léa", classe: "2DE4", caps, total: 60 }))); })()""")
        await pg.goto(BASE + "#/carte/calcul"); await pg.reload(); await pg.wait_for_timeout(1500)
        await pg.evaluate("scrollTo(0, 150)"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=f"{DOS}/carte.png")
        await pg.evaluate("localStorage.clear()")
        await pg.goto(BASE + "#/bac"); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=f"{DOS}/bac.png")
        await pg.goto(BASE + "#/flash"); await pg.wait_for_timeout(1200)
        await pg.evaluate("scrollTo(0, 40)"); await pg.wait_for_timeout(300)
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
            t = await tel.evaluate("document.querySelector('#app').innerText"); i = t.find('Développe :'); e = t[i:i+40]
            m = re.search(r"=\((\d*)x([+−])(\d+)\)\n2", e)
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
            await tel.evaluate("(() => { const w = document.createTreeWalker(document.getElementById('app'), NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (n.textContent.includes('Développe :')) break; const y = n.parentElement.getBoundingClientRect().top + scrollY; scrollTo(0, y - 150); })()")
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
        await go.screenshot(path=f"{DOS}/grandoral-atelier.png", full_page=True, clip={"x": x0, "y": y0, "width": 740, "height": y1 - y0})
        await go.evaluate("localStorage.clear()"); await go.close()
        await b.close()
asyncio.run(main())
