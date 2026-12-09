const MODULOS = [
  { id: "tareas", nombre: "Tareas", icono: "✅", listo: true, estatico: true },
  { id: "notas", nombre: "Notas", icono: "📝", listo: true },
  { id: "pomodoro", nombre: "Temporizador", icono: "⏱️", listo: true },
  { id: "habitos", nombre: "Hábitos y metas", icono: "🎯", listo: true },
  { id: "compras", nombre: "Compras", icono: "🛒", listo: true },
  { id: "ahorro", nombre: "Ahorro", icono: "💰", listo: true },
  { id: "calendario", nombre: "Calendario", icono: "📅", listo: true },
  { id: "estudio", nombre: "Estudio", icono: "📚", listo: true },
  { id: "ejercicio", nombre: "Ejercicio", icono: "💪", listo: true },
  { id: "herramientas", nombre: "Herramientas", icono: "🧮", listo: true }
];

const NOMBRE_APP = "Mi Organizador";

const cuadricula = document.getElementById("cuadricula");
const btnVolver = document.getElementById("btnVolver");
const tituloApp = document.getElementById("tituloApp");
const fechaHoy = document.getElementById("fechaHoy");
const msgProximamente = document.getElementById("msgProximamente");

const cargados = {};

function mostrarVista(idVista) {
  document.querySelectorAll(".vista").forEach(v => v.classList.add("oculto"));
  document.getElementById(idVista).classList.remove("oculto");
}

function irInicio() {
  mostrarVista("inicio");
  tituloApp.textContent = NOMBRE_APP;
  btnVolver.classList.add("oculto");
}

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

function renderModulo(m) {
  tituloApp.textContent = m.nombre;
  btnVolver.classList.remove("oculto");

  if (!m.listo) {
    msgProximamente.textContent = m.icono + " " + m.nombre + " estará disponible pronto.";
    mostrarVista("modulo-proximamente");
    return;
  }

  if (m.estatico) {
    mostrarVista("modulo-" + m.id);
    return;
  }

  cargarModulo(m, ok => {
    if (ok) {
      mostrarVista("modulo-" + m.id);
    } else {
      msgProximamente.textContent =
        "No se pudo cargar " + m.nombre + ". Revisa que existan " + m.id + ".js y " + m.id + ".css.";
      mostrarVista("modulo-proximamente");
    }
  });
}

function abrirModulo(m) {
  try {
    history.pushState({ modulo: m.id }, "");
  } catch (e) {}
  renderModulo(m);
}

function construirInicio() {
  const hoy = new Date().toLocaleDateString("es-GT", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });
  fechaHoy.textContent = hoy.charAt(0).toUpperCase() + hoy.slice(1);

  MODULOS.forEach(m => {
    const tarjeta = document.createElement("button");
    tarjeta.className = "tarjeta" + (m.listo ? "" : " pronto");

    const icono = document.createElement("span");
    icono.className = "icono";
    icono.textContent = m.icono;

    const nombre = document.createElement("span");
    nombre.textContent = m.nombre;

    tarjeta.append(icono, nombre);

    if (!m.listo) {
      const aviso = document.createElement("small");
      aviso.textContent = "Pronto";
      tarjeta.appendChild(aviso);
    }

    tarjeta.addEventListener("click", () => abrirModulo(m));
    cuadricula.appendChild(tarjeta);
  });
}

btnVolver.addEventListener("click", () => {
  if (history.state && history.state.modulo) {
    history.back();
  } else {
    irInicio();
  }
});

window.addEventListener("popstate", irInicio);

construirInicio();
irInicio();

["calendario"].forEach(id => {
  const m = MODULOS.find(x => x.id === id);
  if (m && m.listo) cargarModulo(m, () => {});
});
