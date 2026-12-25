"""Resuelve los 16 ejercicios en Edge, tambien con respuestas equivocadas.  python prueba.py [carpeta para capturas] [direccion]"""
import functools, http.server, sys, threading
from playwright.sync_api import sync_playwright
class Mudo(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Mudo, directory=__file__.replace("\\", "/").rsplit("/", 1)[0]))
threading.Thread(target=srv.serve_forever, daemon=True).start()
FOTOS = sys.argv[1] if len(sys.argv) > 1 else None
URL = sys.argv[2] if len(sys.argv) > 2 else f"http://127.0.0.1:{srv.server_port}/"
with sync_playwright() as pw:
    nav = pw.chromium.launch(channel="msedge"); ctx = nav.new_context(viewport={"width": 1280, "height": 900}, reduced_motion="reduce"); p = ctx.new_page(); errores = []
    p.on("pageerror", lambda e: errores.append(str(e))); p.on("console", lambda m: errores.append(m.text) if m.type == "error" and "kaspersky" not in m.text else None)  # el antivirus del equipo intenta entrar y la pagina lo bloquea
    p.goto(URL); E = lambda n: p.locator(f"[data-ej={n}]"); res = lambda n: E(n).locator(".res").inner_text()
    ve = lambda h: p.locator(f"nav a[href='#{h}']").click(); hecho = lambda n: "hecho" in E(n).get_attribute("class")
    def dice(n, x, ya): assert x in res(n), (n, x, res(n)); assert hecho(n) == ya, (n, "hecho", hecho(n))
    # bases
    p.click("#cafe-va"); dice("receta", "vacía", False); E("receta").get_by_label("Bajar: Servir").click(); E("receta").get_by_label("Bajar: Servir").click(); p.click("#cafe-va"); dice("receta", "caliente", True)
    # leer
    ve("leer"); p.click("#c-a"); p.click("#c-b"); dice("comillas", "textos", True); assert '"1010"' in p.inner_text("#c-ver")
    for r in ("true", "false", "true", "true", "false", "true"): E("iguales").locator(f"[data-r={r}]").click()
    dice("iguales", "Acertaste 6 de 6", True)
    def pone(n, c): E(n).locator("textarea").fill(c); E(n).get_by_text("Ejecutar", exact=True).click(); p.wait_for_function("n=>!document.querySelector(`[data-ej=${n}] .editor button`).disabled", arg=n)
    ini, sol = (lambda n: E(n).locator("textarea").input_value()), (lambda n: E(n).locator("details pre").text_content())
    pone("arregla", ini("arregla")); dice("arregla", "✗ sonLasDiez(\"9:00\") devolvió true", False)
    pone("arregla", ini("arregla").replace('= "10', '== "10')); dice("arregla", "acostumbrate a ===", True)
    pone("arregla", sol("arregla")); dice("arregla", "sí pregunta", True)
    pone("suma", ini("suma")); dice("suma", '"1020"', False); pone("suma", "function total(g) { while (true) {} }"); dice("suma", "dando vueltas", False)
    pone("suma", "function total(gastos) {\n  return gastoss;\n}"); dice("suma", "«gastoss» (renglón 2)", False)
    pone("suma", "function total(gastos) {\n  const s = 0;\n  s = 1;\n  return s;\n}"); dice("suma", "const (renglón 3)", False); pone("suma", "function total(gastos) {"); dice("suma", "Falta o sobra", False)
    pone("suma", 'console.log("hola");\n' + sol("suma")); dice("suma", "Consola:\nhola", True)
    pone("escribe", ini("escribe")); dice("escribe", "falta un return", False); pone("escribe", sol("escribe")); dice("escribe", "cuatro piezas", True)
    p.click("#v-va"); dice("vueltas", "Primero", False); p.fill("#v-n", "2")
    while p.is_enabled("#v-va"): p.click("#v-va")
    dice("vueltas", "Le atinaste", True); assert p.locator("#v-horas .no").count() == 1
    # pedir
    ve("pedir")
    for i, n, k in (("p", "pedido", 4), ("r", "reporte", 3)):
        p.click(f"#{i}-ej"); 
        for j in range(k): p.fill(f"#{i}-{j}", f"texto <b>{j}</b>")
        assert hecho(n) and "<b>1</b>" in p.inner_text(f"#{i}-sale")
    # comprobar, con la pagina de verdad
    ve("comprobar"); f = p.frame_locator("#x-marco")
    def pruebas():
        f.locator("#n").fill("Luna"); f.locator("#r").click(); a = [f.locator("#a").inner_text()]; f.locator("#n").fill(""); f.locator("#r").click(); a.append(f.locator("#a").inner_text())
        f.locator("#n").fill("Kiwi"); f.locator("#r").click(); a.append(f.locator("#a").inner_text()); f.locator("#o").fill("<b>hola</b>"); f.locator("#e").click(); return a, f.locator("#m b").count()
    assert pruebas() == (["¡Turno reservado!"] * 3, 1), pruebas()
    marca = lambda v: [p.locator("#x-pruebas > div").nth(i).get_by_text(x).click() for i, x in enumerate(v)]
    marca(["Respondió bien"] * 4); dice("rompe", "prueba 2", False); marca(["Respondió bien"] + ["Falló"] * 3); dice("rompe", "tres fallas", True)
    p.click("#x-buena"); assert pruebas() == (["¡Turno reservado!", "Falta el nombre.", "Esa hora ya está ocupada."], 0); marca(["Respondió bien"] * 4); dice("rompe", "Las cuatro", True)
    # herramientas
    ve("herramientas"); p.click("[data-m=Rocky]"); dice("sql", "que lo diga la consulta", False); p.select_option("#s-dia", "martes"); p.select_option("#s-ord", "hora"); assert "Rocky" in p.locator("#s-tabla tr").nth(1).inner_text(); p.click("[data-m=Rocky]"); dice("sql", "09:00", True)
    for r in ("404", "200", "404", "500"): p.click(f"[data-w='{r}']")
    dice("web", "de qué lado", True)
    def g(x): p.fill("#g-in", x); p.press("#g-in", "Enter"); return p.inner_text("#g-sale")
    assert "not a git repository" in g("git add ."); g("git init"); assert "falta elegir" in g('git commit -m "a"'); g("git add ."); assert "Falta la nota" in g("git commit"); g('git commit -m "Funciona"'); assert "working tree clean" in g("git status")
    p.click("#g-borra"); assert "(vacío)" in p.inner_text("#g-arch"); assert "modified:   index.html" in g("git status"); assert not hecho("git"); g("git restore index.html"); dice("git", "Volvió", True); assert "Patitas" in p.inner_text("#g-arch")
    p.click("#g-otra"); p.click("#g-borra"); dice("git", "antes de tomar la foto", True)
    # algo real y mes
    ve("real"); [p.fill(f"#k-{j}", "una frase") for j in range(3)]; [c.check() for c in p.locator("[data-lista=pasos] input").all()]; ve("mes"); [c.check() for c in p.locator("[data-lista=mes] input").all()]
    assert "todos" in p.inner_text("#cuenta"), p.inner_text("#cuenta"); p.reload(); assert "todos" in p.inner_text("#cuenta"); p.wait_for_timeout(200)
    IDS = ["inicio", "leer", "pedir", "comprobar", "herramientas", "real", "mes"]
    for w, h in ((1280, 900), (375, 812)):
        p.set_viewport_size({"width": w, "height": h})
        for i in IDS:
            p.goto(URL + "#" + i); p.wait_for_timeout(120); a = p.evaluate("document.documentElement.scrollWidth"); assert a <= w, (i, w, a)
            if FOTOS: p.screenshot(path=f"{FOTOS}/{w}_{i}.png", full_page=True)
    p.click("#borra"); p.click("#borra"); p.wait_for_load_state(); assert "0 de 16" in p.inner_text("#cuenta"), p.inner_text("#cuenta")
    assert not errores, errores; print("16 ejercicios: bien"); nav.close()
