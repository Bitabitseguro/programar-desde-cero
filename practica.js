"use strict";
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const el = (t, x = "", c = "") => { const e = document.createElement(t); e.textContent = x; if (c) e.className = c; return e; };

// ---------- avance: queda en este equipo; si el navegador no deja guardar, la pagina funciona igual
const CLAVE = "programarDesdeCero";
let av = { hechos: [], listas: {} };
try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (Array.isArray(g?.hechos)) av = { hechos: g.hechos, listas: g.listas ?? {} }; } catch {}
const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify(av)); } catch {} };
const ejs = $$("[data-ej]"), ej = n => $(`[data-ej=${n}]`);
const pinta = () => {
  ejs.forEach(e => e.classList.toggle("hecho", av.hechos.includes(e.dataset.ej)));
  const n = ejs.filter(e => av.hechos.includes(e.dataset.ej)).length;
  $("#barra").max = ejs.length; $("#barra").value = n;
  $("#cuenta").textContent = n === ejs.length ? "¡Los hiciste todos!" : `${n} de ${ejs.length} ejercicios`;
};
const hecho = n => { if (!av.hechos.includes(n)) { av.hechos.push(n); guarda(); } pinta(); };
const di = (n, ok, texto) => { const r = $(".res", ej(n)); r.className = "res" + (ok === true ? " ok" : ok === false ? " no" : ""); r.textContent = texto; if (ok === true) hecho(n); return r; };
$("#borra").onclick = e => { const b = e.currentTarget; if (b.dataset.seguro) { av = { hechos: [], listas: {} }; guarda(); location.reload(); } else { b.dataset.seguro = 1; b.textContent = "¿Seguro? Pulsá otra vez"; } };

// ---------- pestañas
const abre = mueve => {
  const hojas = $$(".hoja"), h = hojas.find(x => "#" + x.id === location.hash) ?? hojas[0];
  hojas.forEach(x => x.classList.toggle("activa", x === h));
  $$("nav a").forEach(a => { if (a.hash === "#" + h.id) { a.setAttribute("aria-current", "page"); a.parentNode.scrollLeft = a.offsetLeft - 40; } else a.removeAttribute("aria-current"); });
  if (mueve) { $("nav").scrollIntoView({ block: "start" }); const t = $("h2", h); t.tabIndex = -1; t.focus({ preventScroll: true }); }
};
addEventListener("hashchange", () => { if (location.hash !== "#contenido") abre(true); });
abre(false);

// ---------- 0. la receta
const PASOS = ["Calentar el agua", "Agregar el café", "Servir en la taza"], orden = [2, 0, 1];
const pintaCafe = (foco, d) => {
  const ol = $("#cafe"); ol.textContent = "";
  orden.forEach((p, i) => {
    const li = el("li"); li.append(el("span", `${i + 1}. ${PASOS[p]}`));
    [[-1, "↑", "Subir"], [1, "↓", "Bajar"]].forEach(([k, f, n]) => { const b = el("button", f); b.type = "button"; b.setAttribute("aria-label", `${n}: ${PASOS[p]}`); b.disabled = !(i + k in orden); b.onclick = () => { [orden[i], orden[i + k]] = [orden[i + k], orden[i]]; pintaCafe(p, k); }; b.dataset.k = k; li.append(b); });
    ol.append(li);
    if (p === foco) ($(`[data-k="${d}"]:not(:disabled)`, li) ?? $("button:not(:disabled)", li)).focus();
  });
};
pintaCafe();
$("#cafe-va").onclick = () => {
  const [a, b, c] = PASOS.map((_, i) => orden.indexOf(i));
  if (a < b && b < c) di("receta", true, "¡Café caliente! Pusiste los mismos tres pasos, ahora en el orden correcto.");
  else if (c === 0) di("receta", false, "Serviste una taza vacía. El computador no te avisa: solo sigue el orden.");
  else if (c < b) di("receta", false, "Serviste agua caliente, y el café quedó por fuera. Mirá qué paso va antes de servir.");
  else if (c < a) di("receta", false, "Te quedó frío: serviste antes de calentar el agua.");
  else di("receta", false, "Casi. Primero se calienta el agua y después se agrega el café.");
};

// ---------- 1. comillas
const com = { a: false, b: false };
const pintaComillas = () => {
  const t = k => com[k] ? '"10"' : "10", r = (com.a ? "10" : 10) + (com.b ? "10" : 10);
  for (const k of "ab") $("#c-" + k).setAttribute("aria-pressed", com[k]);
  $("#c-ver").textContent = `${t("a")} + ${t("b")}  da  ${JSON.stringify(r)}`;
  return r;
};
pintaComillas();
for (const k of "ab") $("#c-" + k).onclick = () => { com[k] = !com[k]; if (pintaComillas() === "1010") di("comillas", true, com.a && com.b ? "Eso es: con comillas son textos, y el signo + los pega." : "Eso es. Basta con que uno sea texto para que JavaScript los pegue."); else di("comillas", null, "Sin comillas son números, y se suman."); };

// ---------- 1. true o false
const PREG = [
  ['10 == "10"', 10 == "10", "Los dos iguales convierten el texto en número antes de comparar."],
  ['10 === "10"', 10 === "10", "Uno es número y el otro es texto. Con tres iguales, el tipo también cuenta."],
  ["7 > 3", 7 > 3, "Siete es mayor que tres."],
  ['0 == ""', 0 == "", "Sorpresa: el texto vacío se convierte en cero. Por eso conviene usar ==="],
  ['0 === ""', 0 === "", "Número y texto son tipos distintos."],
  ['"lunes" !== "martes"', "lunes" !== "martes", "El signo !== pregunta si son distintos, y lo son."]];
let q = 0, bien = 0;
const pintaQ = () => $("#q-ver").textContent = `${q + 1} de ${PREG.length}:  ${PREG[q][0]}`;
pintaQ();
$$("[data-r]").forEach(b => b.onclick = () => {
  const [t, r, porque] = PREG[q], ok = String(r) === b.dataset.r; bien += ok; q++;
  let s = `${ok ? "Sí" : "No"}: ${t} da ${r}. ${porque}`;
  if (q < PREG.length) { di("iguales", ok ? null : false, s); pintaQ(); return; }
  q = 0; s += ` Acertaste ${bien} de ${PREG.length}.`; di("iguales", bien >= 5 ? true : false, s + (bien >= 5 ? "" : " Probá otra vez: necesitás 5.")); bien = 0; pintaQ();
});

// ---------- ejecutar codigo: en un Worker, para que un ciclo sin fin no congele la pagina
const corre = (codigo, casos) => new Promise(listo => {
  const src = `const __c=[];console.log=(...a)=>__c.push(a.map(x=>typeof x==="string"?x:JSON.stringify(x)??String(x)).join(" "));${codigo}\n;postMessage({r:(${casos})(),c:__c.slice(0,30)});`;
  const url = URL.createObjectURL(new Blob([src], { type: "text/javascript" })), w = new Worker(url);
  const fin = x => { clearTimeout(reloj); w.terminate(); URL.revokeObjectURL(url); listo(x); };
  const reloj = setTimeout(() => fin({ error: "El código se quedó dando vueltas y lo detuve. Revisá la repetición." }), 2500);
  w.onmessage = e => fin(e.data);
  w.onerror = e => { e.preventDefault(); fin({ error: traduce(e.message ?? "", Math.min(e.lineno || 0, codigo.split("\n").length)) }); };
});
const traduce = (m, n) => {
  m = m.replace(/^Uncaught\s+/, ""); const d = n ? ` (renglón ${n})` : ""; let x;
  if (x = m.match(/(?:ReferenceError: )(?:Can't find variable: )?(\S+?)(?: is not defined)?$/)) return `No existe nada que se llame «${x[1]}»${d}. Revisá cómo está escrito.`;
  if (/constant|read-only/.test(m)) return `Le estás cambiando el dato a una caja creada con const${d}. Usá let.`;
  if (/SyntaxError/.test(m)) return `Falta o sobra algo, casi siempre una llave, un paréntesis o una comilla${d}. Mensaje del navegador: ${m}`;
  return `El código se detuvo${d}. Mensaje del navegador: ${m}`;
};
const COD = {
  arregla: { ini: 'function sonLasDiez(hora) {\n  if (hora = "10:00") {\n    return true;\n  }\n  return false;\n}',
    sol: 'function sonLasDiez(hora) {\n  if (hora === "10:00") {\n    return true;\n  }\n  return false;\n}',
    casos: [['sonLasDiez("10:00")', true], ['sonLasDiez("9:00")', false], ['sonLasDiez("11:30")', false]],
    pista: "Un solo igual guarda un dato en la caja. Para preguntar si dos cosas son iguales hacen falta más.",
    bien: c => /[^=!]==[^=]/.test(c) ? "Funciona. Pero acostumbrate a ===, que también mira el tipo y evita sorpresas." : "¡Eso! Con = le cambiaba el dato a la caja. Con === sí pregunta." },
  suma: { ini: 'function total(gastos) {\n  let suma = "";\n  for (const gasto of gastos) {\n    suma = suma + gasto;\n  }\n  return suma;\n}',
    sol: 'function total(gastos) {\n  let suma = 0;\n  for (const gasto of gastos) {\n    suma = suma + gasto;\n  }\n  return suma;\n}',
    casos: [["total([10, 20])", 30], ["total([5, 5, 5])", 15], ["total([])", 0]],
    pista: "Unas comillas vacías son un texto vacío. Para sumar, la cuenta tiene que empezar en un número.",
    bien: () => "¡Eso! La cuenta empezaba en un texto, y por eso pegaba los números. Ahora empieza en cero." },
  escribe: { ini: "function estaLibre(hora, ocupados) {\n  // 1. recorré los turnos ocupados con for\n  // 2. si alguno es igual a la hora, devolvé false\n  // 3. al final, devolvé true\n\n}",
    sol: "function estaLibre(hora, ocupados) {\n  for (const turno of ocupados) {\n    if (turno === hora) {\n      return false;\n    }\n  }\n  return true;\n}",
    casos: [['estaLibre("10:00", ["9:00", "10:00"])', false], ['estaLibre("9:00", ["9:00", "10:00"])', false], ['estaLibre("11:00", ["9:00", "10:00"])', true], ['estaLibre("8:00", [])', true]],
    pista: "El último return va fuera del for: solo podés decir que está libre después de revisar todos los turnos.",
    bien: () => "¡Escribiste una función completa! Usa las cuatro piezas: datos, condición, repetición y función." } };
for (const [n, d] of Object.entries(COD)) {
  const caja = $(".editor", ej(n)), ta = el("textarea", "", "cod"), filas = el("div", "", "fila"), res = el("div", "", "res"), pista = el("details"), sol = el("details");
  ta.value = d.ini; ta.rows = d.ini.split("\n").length + 3; ta.spellcheck = false; ta.setAttribute("autocapitalize", "off"); ta.setAttribute("autocorrect", "off"); ta.setAttribute("aria-label", "Código para editar: " + $("h3", ej(n)).textContent);
  const va = el("button", "Ejecutar", "p"), otra = el("button", "Volver al código inicial"); res.setAttribute("role", "status");
  pista.append(el("summary", "Una pista"), el("p", d.pista)); sol.append(el("summary", "Ver una solución"), el("pre", d.sol));
  filas.append(va, otra); caja.append(ta, filas, res, pista, sol);
  otra.onclick = () => { ta.value = d.ini; di(n, null, ""); };
  va.onclick = async () => {
    va.disabled = true; const x = await corre(ta.value, `()=>[${d.casos.map(c => `(()=>{const v=${c[0]};return v===undefined?"undefined":JSON.stringify(v)})()`).join()}]`); va.disabled = false;
    if (x.error) return di(n, false, x.error);
    const ok = d.casos.map((c, i) => x.r[i] === JSON.stringify(c[1])), todo = ok.every(Boolean), r = di(n, todo, todo ? d.bien(ta.value) : "Todavía no. Mirá qué devolvió y qué se esperaba:"), ul = el("ul");
    d.casos.forEach((c, i) => ul.append(el("li", ok[i] ? `✓ ${c[0]} devolvió ${x.r[i]}` : `✗ ${c[0]} devolvió ${x.r[i] === "undefined" ? "nada: falta un return" : x.r[i]}. Se esperaba ${JSON.stringify(c[1])}`)));
    r.append(ul); if (x.c.length) r.append(el("pre", "Consola:\n" + x.c.join("\n")));
  };
}

// ---------- 1. renglon por renglon
const VCOD = ["function cuantosLibres(horas, ocupados) {", "  let libres = 0;", "  for (const hora of horas) {", "    if (!ocupados.includes(hora)) {", "      libres = libres + 1;", "    }", "  }", "  return libres;", "}"], HORAS = ["9:00", "10:00", "11:00"];
$("#v-cod").append(...VCOD.map(x => el("span", x, "l")));
let vi = 0, traza = [];
const cajasV = $$("[data-ej=vueltas] [type=checkbox]"), haz = () => {
  const oc = cajasV.filter(c => c.checked).map(c => c.value); let libres = 0; const T = [{ l: 0, d: `Recibe dos listas: horas y ocupados (${oc.join(", ") || "vacía"}).` }, { l: 1, libres, d: "La cuenta empieza en cero." }], est = {};
  for (const h of HORAS) {
    const esta = oc.includes(h); T.push({ l: 2, libres, h, est: { ...est }, d: `Toma la hora ${h}.` }, { l: 3, libres, h, est: { ...est }, d: esta ? `¿${h} no está en ocupados? Falso: sí está. Se salta la suma.` : `¿${h} no está en ocupados? Verdadero: entra.` });
    est[h] = esta ? "no" : "si"; if (!esta) { libres++; T.push({ l: 4, libres, h, est: { ...est }, d: `Suma uno: libres vale ${libres}.` }); }
  }
  T.push({ l: 7, libres, est, d: `Devuelve ${libres} y termina.`, fin: true }); return T;
};
const pintaV = p => {
  $$("#v-cod .l").forEach((x, i) => x.classList.toggle("on", i === p?.l));
  $("#v-horas").textContent = ""; $("#v-cuenta").textContent = "";
  HORAS.forEach(h => { const c = el("div", "", "caja" + (p?.h === h && !p.est[h] ? " va" : p?.est?.[h] ? " " + p.est[h] : "")); c.append(el("span", p?.est?.[h] === "no" ? "ocupada" : p?.est?.[h] ? "libre" : "hora"), el("b", h)); $("#v-horas").append(c); });
  const c = el("div", "", "caja"); c.append(el("span", "libres"), el("b", String(p?.libres ?? "–"))); $("#v-cuenta").append(c);
};
const reinicia = () => { vi = 0; traza = []; pintaV(); cajasV.forEach(c => c.disabled = false); $("#v-n").disabled = false; $("#v-va").disabled = false; di("vueltas", null, ""); };
reinicia(); $("#v-otra").onclick = reinicia;
$("#v-va").onclick = () => {
  if (!vi) { if ($("#v-n").value === "") { di("vueltas", false, "Primero escribí qué número creés que va a devolver."); $("#v-n").focus(); return; } traza = haz(); cajasV.forEach(c => c.disabled = true); $("#v-n").disabled = true; }
  const p = traza[vi++]; pintaV(p);
  if (!p.fin) return di("vueltas", null, p.d);
  $("#v-va").disabled = true; const ok = +$("#v-n").value === p.libres;
  di("vueltas", ok, ok ? `Devuelve ${p.libres}. ¡Le atinaste! Cambiá las horas ocupadas y probá otra vez.` : `Devuelve ${p.libres}, y pensaste ${$("#v-n").value}. Empezá de nuevo y mirá en qué renglón cambia la cuenta.`);
};

// ---------- formularios que arman un texto: pedido, reporte y portada
const arma = (id, n, titulo, campos, ejemplo, listo, falta) => {
  const div = $(`#${id}-campos`), ins = campos.map(([et, ay], i) => { const l = el("label", et), t = el("textarea"); t.rows = 2; t.id = `${id}-${i}`; t.placeholder = ay; l.htmlFor = t.id; const p = el("p"); p.append(l, t); div.append(p); return t; });
  const hazlo = () => {
    const v = ins.map(t => t.value.trim()), sin = campos.filter((_, i) => v[i].length < 4).map(c => c[0]);
    $(`#${id}-sale`).textContent = [titulo, ...campos.map(([et, , pre], i) => `${pre ?? et + " "}${v[i] || "…"}`)].filter(Boolean).join("\n");
    if (v.every(x => !x)) di(n, null, ""); else if (sin.length) di(n, null, `${falta} ${sin.join(" ")}`); else di(n, true, listo);
  };
  ins.forEach(t => t.oninput = hazlo); $(`#${id}-ej`).onclick = () => { ins.forEach((t, i) => t.value = ejemplo[i]); hazlo(); di(n, null, "Este es un ejemplo. Cambialo por algo tuyo."); }; hazlo();
};
arma("p", "pedido", "Haceme una página web con esto:", [["¿Para quién es?", "Para mí, desde el celular"], ["¿Qué datos usa?", "Lo que no nombrés, la IA lo decide"], ["¿Qué no puede pasar?", "Imaginá que alguien la usa mal"], ["¿Cómo sabré que funciona?", "Un ejemplo fácil de revisar"]],
  ["Para mí, desde el celular. Es para anotar mis gastos.", "La fecha, en qué gasté y cuánto.", "Que acepte un gasto vacío, en cero, negativo o con letras.", "Si anoto 10 y 20, el total dice 30."], "Tu pedido contesta las cuatro preguntas. Leéselo a otra persona: si te pregunta algo, faltaba un dato.", "Te falta contestar:");
arma("r", "reporte", "", [["¿Qué hiciste?", "Paso a paso", "Hice esto: "], ["¿Qué esperabas?", "El resultado correcto", "Esperaba esto: "], ["¿Qué pasó?", "Copiá el mensaje si salió uno", "Pasó esto: "]],
  ["Anoté un gasto de 10 y otro de 20.", "Que el total dijera 30.", "El total dice 1020."], "Con eso, el error se ve. Agregá al final: «cambiá solo eso».", "Te falta contar:");
arma("k", "contalo", "", [["¿Qué decidiste?", "Una decisión tuya, no de la IA", "Decidí: "], ["¿Qué falló?", "Contarlo suma puntos", "Falló: "], ["¿Cómo lo arreglaste?", "Y cómo comprobaste que quedó bien", "Lo arreglé así: "]],
  ["que cada hora tuviera un solo turno.", "porque aceptaba dos turnos a la misma hora.", "ahora revisa la lista antes de guardar y avisa si está ocupada."], "Listo: eso lo podés contar en una entrevista.", "Te falta contar:");
$$("[data-copia]").forEach(b => { const antes = b.textContent; b.onclick = async () => { let t = "Copiado"; try { await navigator.clipboard.writeText($("#" + b.dataset.copia).textContent); } catch { t = "Copialo a mano"; } b.textContent = t; setTimeout(() => b.textContent = antes, 1800); }; });

// ---------- 3. la pagina para romper: vive en un marco aislado, sin acceso a este sitio
const patitas = buena => `<!doctype html><html lang="es"><meta charset="utf-8"><style>body{font:16px/1.5 "Segoe UI",system-ui,sans-serif;margin:0;color:#23423b}h1{background:#1f7a68;color:#fff;margin:0;padding:12px 16px;font-size:1.4rem}main{padding:6px 16px 20px}h2{font-size:1.1rem;margin:16px 0 6px}input,select,button{font:inherit;padding:8px;border:1px solid #8aa9a1;border-radius:7px;max-width:100%;margin:3px 0}button{background:#1f7a68;color:#fff;font-weight:700;cursor:pointer}ul{padding-left:20px;margin:8px 0}#a{font-weight:700;min-height:1.5em;margin:6px 0}</style>
<h1>Patitas, veterinaria</h1><main><h2>Reservá un turno</h2><input id="n" aria-label="Nombre de la mascota" placeholder="Nombre de la mascota"> <select id="h" aria-label="Hora"><option>9:00<option selected>10:00<option>11:00</select> <button id="r">Reservar</button><p id="a" role="status"></p><ul id="t"></ul>
<h2>Opiniones</h2><input id="o" aria-label="Tu opinión" placeholder="Escribí tu opinión"> <button id="e">Publicar</button><ul id="m"><li>Muy amables con mi gata. Rosa</li></ul></main>
<script>const $=i=>document.getElementById(i),oc=[];
$("r").onclick=()=>{const n=$("n").value.trim(),h=$("h").value;${buena ? 'if(!n){$("a").textContent="Falta el nombre.";return}if(oc.includes(h)){$("a").textContent="Esa hora ya está ocupada.";return}' : ""}oc.push(h);const l=document.createElement("li");l.textContent=h+" "+n;$("t").append(l);$("a").textContent="¡Turno reservado!"};
$("e").onclick=()=>{const l=document.createElement("li");l.${buena ? "textContent" : "innerHTML"}=$("o").value;$("m").append(l);$("o").value=""};<\/script></html>`;
const PRUEBAS = [["Lo normal", "Reservá un turno con un nombre, a las 10:00.", "bien", "Reservar funciona en las dos versiones."], ["Vacío", "Reservá sin escribir el nombre.", "mal", "Guardó un turno sin nombre."], ["Dos veces", "Reservá otra vez a las 10:00.", "mal", "Aceptó dos turnos a la misma hora."], ["Algo raro", "Publicá esta opinión: <b>hola</b>", "mal", "Mostró la negrita: obedeció una etiqueta escrita en una opinión."]];
let buena = false; const marcas = [];
const ponPagina = b => {
  buena = b; $("#x-mala").setAttribute("aria-pressed", !b); $("#x-buena").setAttribute("aria-pressed", b); $("#x-marco").srcdoc = patitas(b); marcas.length = 0;
  const d = $("#x-pruebas"); d.textContent = ""; di("rompe", null, "");
  PRUEBAS.forEach(([t, x], i) => {
    const g = el("div"), f = el("div", "", "fila"); g.setAttribute("role", "group"); g.setAttribute("aria-label", t); g.append(el("b", `${i + 1}. ${t}`), el("p", x));
    [["bien", "Respondió bien"], ["mal", "Falló"]].forEach(([k, s]) => { const z = el("button", s); z.setAttribute("aria-pressed", "false"); z.onclick = () => { marcas[i] = k; $$("button", f).forEach(y => y.setAttribute("aria-pressed", y === z)); califica(); }; f.append(z); });
    g.append(f); d.append(g);
  });
};
const califica = () => {
  if (PRUEBAS.some((_, i) => !marcas[i])) return;
  const m = PRUEBAS.findIndex((p, i) => marcas[i] !== (buena ? "bien" : p[2]));
  if (m >= 0) return di("rompe", false, `Mirá otra vez la prueba ${m + 1}, «${PRUEBAS[m][0]}». Hacela en la página y fijate bien en la respuesta.`);
  if (buena) return di("rompe", true, "Las cuatro responden bien. Así se comprueba un arreglo: repitiendo todas las pruebas.");
  $("#x-arreglo").hidden = false; di("rompe", true, "Encontraste las tres fallas: " + PRUEBAS.slice(1).map(p => p[3]).join(" "));
};
$("#x-mala").onclick = () => ponPagina(false); $("#x-buena").onclick = () => ponPagina(true); ponPagina(false);

// ---------- 4. SQL
const TURNOS = [["lunes", "09:00", "Luna"], ["martes", "11:30", "Kiwi"], ["martes", "09:00", "Rocky"], ["jueves", "10:00", "Milo"]].map(([dia, hora, mascota]) => ({ dia, hora, mascota }));
const consulta = () => {
  const c = $("#s-col").value, d = $("#s-dia").value, o = $("#s-ord").value, cols = c === "*" ? ["dia", "hora", "mascota"] : c.split(", ");
  $("#s-ver").textContent = [`SELECT ${c}`, "FROM turnos", d && `WHERE dia = '${d}'`, o && `ORDER BY ${o}`].filter(Boolean).join("\n") + ";";
  const t = el("table"), tr = el("tr"); cols.forEach(x => tr.append(el("th", x))); t.append(tr);
  TURNOS.filter(x => !d || x.dia === d).sort((a, b) => o ? a[o].localeCompare(b[o]) : 0).forEach(x => { const f = el("tr"); cols.forEach(k => f.append(el("td", x[k]))); t.append(f); });
  $("#s-tabla").replaceChildren(t);
};
["col", "dia", "ord"].forEach(k => $("#s-" + k).onchange = consulta); consulta();
$$("[data-m]").forEach(b => b.onclick = () => {
  const lista = $("#s-dia").value === "martes" && $("#s-ord").value === "hora";
  if (b.dataset.m !== "Rocky") di("sql", false, `${b.dataset.m} no es. Dejá solo los turnos del martes y ordenalos por hora.`);
  else if (!lista) di("sql", false, "Es Rocky, pero que lo diga la consulta: poné la condición del martes y el orden por hora.");
  else di("sql", true, "¡Rocky, a las 09:00! Con miles de turnos, la misma consulta te contesta igual.");
});

// ---------- 4. web
const WEB = [["Abrís la página y todo carga bien.", "200", "El 200 dice que todo salió bien."], ["Escribiste mal la dirección, y esa página no existe.", "404", "El 404 dice que eso no existe."], ["La dirección está bien, pero el programa del servidor falló.", "500", "Si el número empieza por cinco, falló el servidor."]];
let wi = 0; const pintaW = () => $("#w-ver").textContent = WEB[wi][0]; pintaW();
$$("[data-w]").forEach(b => b.onclick = () => {
  const [, r, p] = WEB[wi]; if (b.dataset.w !== r) return di("web", false, "Ese no. Si falla el servidor, empieza por cinco. Si la página no existe, empieza por cuatro.");
  if (++wi < WEB.length) { pintaW(); return di("web", null, p + " Va la siguiente."); }
  wi = 0; pintaW(); di("web", true, p + " Ya sabés de qué lado buscar el error.");
});

// ---------- 4. Git: simulador de un solo archivo, con las tres copias que usa Git (carpeta, preparado y foto)
const PAGINA = "<h1>Patitas</h1>\n<p>Reservá tu turno</p>";
let g; const nuevoGit = () => { g = { repo: false, carpeta: PAGINA, listo: null, foto: null, metas: new Set(), borrado: false }; $("#g-sale").textContent = "Simulador. Escribí la primera orden y pulsá Enter.\n"; di("git", null, ""); pintaG(); };
const pintaG = () => { $$("#g-metas li").forEach((l, i) => l.classList.toggle("ya", g.metas.has(i))); $("#g-arch").textContent = g.carpeta || "(vacío)"; };
const git = x => {
  if (/^git\s+--version$/.test(x)) return "git version 2.x (simulador)";
  if (!/^git(\s|$)/.test(x)) return `${x.split(/\s/)[0]}: este simulador solo entiende órdenes de git`;
  const [, o = "", r = ""] = x.match(/^git\s*(\S*)\s*(.*)$/);
  if (o === "init") { const ya = g.repo; g.repo = true; g.metas.add(0); return `${ya ? "Reinitialized existing" : "Initialized empty"} Git repository`; }
  if (!["add", "commit", "status", "restore"].includes(o)) return `Este simulador conoce init, add, commit, status y restore. No «${o}».`;
  if (!g.repo) return "fatal: not a git repository\n(Traducción: falta empezar el álbum con git init)";
  if (o === "add") { if (!r) return "Nothing specified, nothing added.\n(Traducción: falta decir qué. El punto quiere decir «todo»)"; if (!/^(\.|-A|--all|index\.html)$/.test(r)) return `fatal: pathspec '${r}' did not match any files`; g.listo = g.carpeta; g.metas.add(1); return "(Git no responde nada: quedó listo para la foto)"; }
  if (o === "commit") {
    const m = r.match(/^-(?:a?m)\s*(["'])(.+)\1$/); if (!m) return 'Falta la nota de la foto. Escribila así: git commit -m "Funciona"';
    if (/^-am/.test(r) && g.foto !== null) g.listo = g.carpeta;
    if (g.listo === null) return "nothing added to commit but untracked files present\n(Traducción: falta elegir qué sale, con git add .)";
    if (g.listo === g.foto) return g.carpeta === g.foto ? "nothing to commit, working tree clean" : "no changes added to commit\n(Traducción: falta git add .)";
    const primera = g.foto === null; g.foto = g.listo; if (g.foto) g.metas.add(2); return `[main ${primera ? "(root-commit) " : ""}a1b2c3d] ${m[2]}\n 1 file changed`;
  }
  if (o === "status") {
    if (g.borrado && g.foto && !g.carpeta) g.metas.add(4);
    const s = ["On branch main"]; if (g.foto === null) s.push("No commits yet");
    if (g.listo !== null && g.listo !== g.foto) s.push(`Changes to be committed:\n  ${g.foto === null ? "new file" : "modified"}:   index.html`);
    if (g.listo === null) s.push("Untracked files:\n  index.html"); else if (g.carpeta !== g.listo) s.push("Changes not staged for commit:\n  modified:   index.html");
    if (g.listo === g.foto && g.carpeta === g.foto) s.push("nothing to commit, working tree clean"); return s.join("\n");
  }
  if (!r) return "fatal: you must specify path(s) to restore\n(Traducción: falta el nombre del archivo)";
  if (!/^(index\.html|\.)$/.test(r)) return `error: pathspec '${r}' did not match any file(s) known to git`;
  if (g.listo === null) return "error: pathspec 'index.html' did not match any file(s) known to git\n(Traducción: ese archivo nunca salió en una foto)";
  const vacio = !g.carpeta; g.carpeta = g.listo; if (vacio && g.carpeta && g.foto) g.metas.add(5); return g.carpeta ? "(Git no responde nada: mirá el archivo)" : "(El archivo volvió a la última versión elegida, que estaba vacía)";
};
$("#g-form").onsubmit = e => {
  e.preventDefault(); const i = $("#g-in"), x = i.value.trim(); if (!x) return; i.value = ""; const s = $("#g-sale");
  s.textContent += `\n$ ${x}\n${git(x)}\n`; s.scrollTop = s.scrollHeight; pintaG();
  if (g.metas.size === 6) di("git", true, "¡Volvió todito! Solo vuelve lo que salió en la foto, así que tomá una cada vez que algo te funcione.");
};
$("#g-borra").onclick = () => { g.carpeta = ""; if (g.foto) { g.borrado = true; g.metas.add(3); } else di("git", null, "Lo borraste antes de tomar la foto, así que Git no lo puede traer. Empezá de nuevo."); pintaG(); };
$("#g-otra").onclick = nuevoGit; nuevoGit();

// ---------- listas para marcar
$$("[data-lista]").forEach(u => {
  const n = u.dataset.lista, cs = $$("input", u), ve = () => { if (cs.every(c => c.checked)) hecho(n); else { av.hechos = av.hechos.filter(x => x !== n); pinta(); } };
  cs.forEach((c, i) => { c.checked = !!av.listas[n]?.[i]; c.onchange = () => { av.listas[n] = cs.map(x => x.checked); guarda(); ve(); guarda(); }; });
});
pinta();
