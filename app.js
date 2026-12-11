const MODULOS = [
  { id: "tareas", nombre: "Tareas", icono: "✅", sub: "Gestiona tus tareas", grupo: "Organización", listo: true, estatico: true },
  { id: "calendario", nombre: "Calendario", icono: "📅", sub: "Eventos y citas", grupo: "Organización", listo: true },
  { id: "notas", nombre: "Notas", icono: "📝", sub: "Anota tus ideas", grupo: "Organización", listo: true },
  { id: "ahorro", nombre: "Ahorro", icono: "💰", sub: "Controla tu dinero", grupo: "Finanzas", listo: true },
  { id: "compras", nombre: "Compras", icono: "🛒", sub: "Lista de compras", grupo: "Finanzas", listo: true },
  { id: "habitos", nombre: "Hábitos y metas", icono: "🎯", sub: "Construye hábitos", grupo: "Personal", listo: true },
  { id: "estudio", nombre: "Estudio", icono: "📚", sub: "Aprende y practica", grupo: "Personal", listo: true },
  { id: "ejercicio", nombre: "Ejercicio", icono: "💪", sub: "Cuida tu salud", grupo: "Personal", listo: true },
  { id: "pomodoro", nombre: "Temporizador", icono: "⏱️", sub: "Enfócate mejor", grupo: "Productividad", listo: true },
  { id: "herramientas", nombre: "Herramientas", icono: "🧮", sub: "Utilidades extras", grupo: "Productividad", listo: true },
  { id: "estadisticas", nombre: "Estadísticas", icono: "📊", sistema: true, listo: true },
  { id: "ajustes", nombre: "Ajustes", icono: "⚙️", sistema: true, listo: true },
  { id: "logros", nombre: "Logros", icono: "🏆", sistema: true, listo: false }
];

const GRUPOS = ["Organización", "Finanzas", "Personal", "Productividad"];

function clicEn(id) {
  const e = document.getElementById(id);
  if (e) e.click();
}

function enfocarEn(id) {
  const e = document.getElementById(id);
  if (e) e.focus();
}

const RAPIDAS = [
  { icono: "✅", texto: "Tarea", mod: "tareas", accion: () => enfocarEn("titulo") },
  { icono: "📅", texto: "Evento", mod: "calendario", accion: () => clicEn("ca-nuevo-dia") },
  { icono: "📝", texto: "Nota", mod: "notas", accion: () => clicEn("notas-nueva") },
  { icono: "🔥", texto: "Hábito", mod: "habitos", accion: () => clicEn("hm-nuevo-habito") },
  { icono: "🛒", texto: "Compra", mod: "compras", accion: () => enfocarEn("cp-nombre") },
  { icono: "🐷", texto: "Alcancía", mod: "ahorro", accion: () => clicEn("ah-nueva") }
];

const refCabecera = document.getElementById("cabecera");
const refVolver = document.getElementById("btnVolver");
const refTitulo = document.getElementById("tituloApp");
const refNav = document.getElementById("nav");
const refHoja = document.getElementById("hoja");
const refMsg = document.getElementById("msgProximamente");

const cargados = {};
let actual = "inicio";

function moduloListo(id) {
  const m = MODULOS.find(x => x.id === id);
  return !!(m && m.listo);
}

function idModulo(destino) {
  return destino.indexOf("m:") === 0 ? destino.slice(2) : destino;
}

function mostrarVista(id) {
  document.querySelectorAll(".vista").forEach(v => v.classList.add("oculto"));
  const e = document.getElementById(id);
  if (e) e.classList.remove("oculto");
}

function ponerCabecera(titulo, conVolver) {
  if (titulo === null) {
    refCabecera.classList.add("oculto");
    return;
  }
  refCabecera.classList.remove("oculto");
  refTitulo.textContent = titulo;
  refVolver.classList.toggle("oculto", !conVolver);
}

function refrescarModulo(id) {
  const f = window["refrescar_" + id];
  if (typeof f === "function") {
    try {
      f();
    } catch (e) {}
  }
}

/* ---------- Carga de módulos ---------- */

function cargarModulo(m, alTerminar) {
  if (cargados[m.id]) {
    alTerminar(true);
    return;
  }

  const sec = document.createElement("section");
  sec.id = "modulo-" + m.id;
  sec.className = "vista oculto";
  document.body.appendChild(sec);

  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = m.id + ".css";
  document.head.appendChild(css);

  const js = document.createElement("script");
  js.src = m.id + ".js";
  js.onload = () => {
    cargados[m.id] = true;
    alTerminar(true);
  };
  js.onerror = () => {
    sec.remove();
    js.remove();
    alTerminar(false);
  };
  document.body.appendChild(js);
}

/* ---------- Navegación ---------- */

function itemsNav() {
  const items = [{ id: "inicio", icono: "🏠", texto: "Inicio" }];
  if (moduloListo("estadisticas")) {
    items.push({ id: "estadisticas", icono: "📊", texto: "Estadísticas" });
  }
  items.push({ id: "rapido", icono: "＋", texto: "", central: true });
  if (moduloListo("logros")) {
    items.push({ id: "logros", icono: "🏆", texto: "Logros" });
  } else {
    items.push({ id: "modulos", icono: "🧩", texto: "Módulos" });
  }
  if (moduloListo("ajustes")) {
    items.push({ id: "ajustes", icono: "⚙️", texto: "Ajustes" });
  }
  return items;
}

function navActivo() {
  if (actual === "inicio" || actual.indexOf("m:") === 0) return "inicio";
  return actual;
}

function construirNav() {
  refNav.innerHTML = "";
  const activo = navActivo();
  itemsNav().forEach(it => {
    if (it.central) {
      const f = crear("button", "nav-fab", it.icono);
      f.setAttribute("aria-label", "Crear rápido");
      f.addEventListener("click", abrirHoja);
      refNav.appendChild(f);
      return;
    }
    const b = crear("button", "nav-item" + (it.id === activo ? " activo" : ""));
    b.append(crear("span", "ni", it.icono), crear("span", "", it.texto));
    b.addEventListener("click", () => ir(it.id));
    refNav.appendChild(b);
  });
}

function mostrar(destino, alListo) {
  actual = destino;
  construirNav();
  window.scrollTo(0, 0);

  if (destino === "inicio") {
    mostrarVista("inicio");
    ponerCabecera(null, false);
    pintarInicio();
    return;
  }

  if (destino === "modulos") {
    mostrarVista("vista-modulos");
    ponerCabecera("Módulos", true);
    return;
  }

  const id = idModulo(destino);
  const m = MODULOS.find(x => x.id === id);

  if (!m || !m.listo) {
    refMsg.textContent = "Esta sección estará disponible pronto.";
    mostrarVista("modulo-proximamente");
    ponerCabecera("Próximamente", true);
    return;
  }

  ponerCabecera(m.nombre, !m.sistema);

  if (m.estatico) {
    mostrarVista("modulo-" + id);
    refrescarModulo(id);
    if (alListo) alListo();
    return;
  }

  cargarModulo(m, ok => {
    if (actual !== destino) return;
    if (ok) {
      mostrarVista("modulo-" + id);
      refrescarModulo(id);
      if (alListo) alListo();
    } else {
      refMsg.textContent =
        "No se pudo cargar " + m.nombre + ". Revisa que existan " + id + ".js y " + id + ".css.";
      mostrarVista("modulo-proximamente");
    }
  });
}

function ir(destino, alListo) {
  if (destino !== actual) {
    try {
      history.pushState({ v: destino }, "");
    } catch (e) {}
  }
  mostrar(destino, alListo);
}

/* ---------- Pantalla de módulos ---------- */

function construirModulos() {
  const cont = document.getElementById("vista-modulos");
  cont.innerHTML = "";
  GRUPOS.forEach(g => {
    const mods = MODULOS.filter(m => !m.sistema && m.listo && m.grupo === g);
    if (!mods.length) return;
    cont.appendChild(crear("div", "mod-grupo", g));
    const grid = crear("div", "mod-grid");
    mods.forEach(m => {
      const b = crear("button", "mod-card");
      const t = crear("div");
      t.append(crear("div", "nm", m.nombre), crear("div", "sb", m.sub));
      b.append(crear("span", "ic", m.icono), t);
      b.addEventListener("click", () => ir("m:" + m.id));
      grid.appendChild(b);
    });
    cont.appendChild(grid);
  });
}

/* ---------- Creación rápida (botón +) ---------- */

function construirHoja() {
  refHoja.innerHTML = "";
  const caja = crear("div", "hoja-caja");
  caja.appendChild(crear("h3", "hoja-titulo", "Crear rápido"));
  const grid = crear("div", "hoja-grid");
  RAPIDAS.forEach(op => {
    const b = crear("button", "hoja-op");
    b.append(crear("span", "ic", op.icono), crear("span", "", op.texto));
    b.addEventListener("click", () => {
      cerrarHoja();
      ir("m:" + op.mod, op.accion);
    });
    grid.appendChild(b);
  });
  caja.appendChild(grid);
  const c = crear("button", "hoja-cerrar", "Cancelar");
  c.addEventListener("click", cerrarHoja);
  caja.appendChild(c);
  refHoja.appendChild(caja);
  refHoja.addEventListener("click", e => {
    if (e.target === refHoja) cerrarHoja();
  });
}

function abrirHoja() {
  refHoja.classList.remove("oculto");
}

function cerrarHoja() {
  refHoja.classList.add("oculto");
}

/* ---------- Arranque ---------- */

refVolver.addEventListener("click", () => {
  if (history.state && history.state.v && history.state.v !== "inicio") {
    history.back();
  } else {
    ir("inicio");
  }
});

window.addEventListener("popstate", e => {
  cerrarHoja();
  mostrar(e.state && e.state.v ? e.state.v : "inicio");
});

try {
  const acento = localStorage.getItem("ajustes_acento");
  if (acento && acento !== "violeta") {
    document.documentElement.setAttribute("data-acento", acento);
  }
} catch (e) {}

try {
  history.replaceState({ v: "inicio" }, "");
} catch (e) {}

construirModulos();
construirHoja();
mostrar("inicio");

["calendario"].forEach(id => {
  const m = MODULOS.find(x => x.id === id);
  if (m && m.listo) cargarModulo(m, () => {});
});
