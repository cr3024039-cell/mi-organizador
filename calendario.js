(function () {
  const CATS = [
    { id: "cita", nombre: "Cita", icono: "🩺", color: "#38bdf8" },
    { id: "cumple", nombre: "Cumpleaños", icono: "🎂", color: "#f472b6" },
    { id: "trabajo", nombre: "Trabajo", icono: "💼", color: "#a78bfa" },
    { id: "pago", nombre: "Pago", icono: "💳", color: "#fbbf24" },
    { id: "personal", nombre: "Personal", icono: "⭐", color: "#34d399" },
    { id: "otro", nombre: "Otro", icono: "📌", color: "#9ca3af" }
  ];

  const REPETICIONES = {
    no: "No se repite",
    diaria: "Cada día",
    semanal: "Cada semana",
    mensual: "Cada mes",
    anual: "Cada año"
  };

  const AVISOS = [
    ["", "Sin aviso"],
    ["0", "A la hora del evento"],
    ["10", "10 minutos antes"],
    ["60", "1 hora antes"],
    ["1440", "1 día antes"]
  ];

  const DIAS_SEMANA = ["L", "M", "X", "J", "V", "S", "D"];
  const ID_BASE = 1200000000;

  const Notis =
    window.Capacitor && window.Capacitor.Plugins
      ? window.Capacitor.Plugins.LocalNotifications
      : null;

  const opcionesCat = CATS.map(
    c => '<option value="' + c.id + '">' + c.icono + " " + c.nombre + "</option>"
  ).join("");
  const opcionesRep = Object.keys(REPETICIONES)
    .map(k => '<option value="' + k + '">' + REPETICIONES[k] + "</option>")
    .join("");
  const opcionesAviso = AVISOS.map(
    a => '<option value="' + a[0] + '">' + a[1] + "</option>"
  ).join("");

  const seccion = document.getElementById("modulo-calendario");
  seccion.innerHTML = `
    <div class="ca-tabs">
      <button data-vista="mes" class="activo">📅 Calendario</button>
      <button data-vista="proximos">⏭ Próximos</button>
    </div>

    <div id="ca-vista-mes">
      <div class="ca-nav">
        <button id="ca-prev" aria-label="Mes anterior">‹</button>
        <div id="ca-titulo-mes" class="ca-titulo-mes"></div>
        <button id="ca-next" aria-label="Mes siguiente">›</button>
      </div>
      <div class="ca-semana">${DIAS_SEMANA.map(d => "<span>" + d + "</span>").join("")}</div>
      <div id="ca-grid" class="ca-grid"></div>
      <div class="ca-dia-cab">
        <h3 id="ca-dia-titulo"></h3>
        <button id="ca-nuevo-dia" class="ca-mini-nuevo">＋ Evento</button>
      </div>
      <div id="ca-eventos-dia"></div>
      <button id="ca-hoy" class="ca-hoy">Ir a hoy</button>
    </div>

    <div id="ca-vista-prox" class="oculto">
      <button id="ca-nuevo" class="ca-nuevo">＋ Nuevo evento</button>
      <div id="ca-prox-lista"></div>
    </div>

    <div id="ca-editor" class="editor oculto">
      <div class="editor-caja">
        <h2 id="ca-ed-titulo-dlg">Nuevo evento</h2>
        <input id="ca-ed-titulo" type="text" placeholder="Ej: Cita con el doctor, Cumpleaños de Ana">
        <select id="ca-ed-cat">${opcionesCat}</select>
        <label class="etiqueta">Fecha</label>
        <input id="ca-ed-fecha" type="date">
        <label class="etiqueta">Hora (opcional; vacío = todo el día)</label>
        <input id="ca-ed-hora" type="time">
        <label class="etiqueta">Repetir</label>
        <select id="ca-ed-repite">${opcionesRep}</select>
        <label class="etiqueta">Aviso</label>
        <select id="ca-ed-aviso">${opcionesAviso}</select>
        <input id="ca-ed-nota" type="text" placeholder="Nota (opcional)">
        <button id="ca-ed-borrar" class="ca-borrar">🗑 Borrar evento</button>
        <div class="editor-botones">
          <button id="ca-ed-cancelar" class="btn-sec">Cancelar</button>
          <button id="ca-ed-guardar" class="btn-pri">Guardar</button>
        </div>
      </div>
    </div>
  `;

  const $ = id => document.getElementById(id);

  const tabs = seccion.querySelectorAll(".ca-tabs button");
  const vistaMes = $("ca-vista-mes");
  const vistaProx = $("ca-vista-prox");
  const tituloMes = $("ca-titulo-mes");
  const grid = $("ca-grid");
  const diaTitulo = $("ca-dia-titulo");
  const eventosDia = $("ca-eventos-dia");
  const proxLista = $("ca-prox-lista");

  const editor = $("ca-editor");
  const edDlg = $("ca-ed-titulo-dlg");
  const edTitulo = $("ca-ed-titulo");
  const edCat = $("ca-ed-cat");
  const edFecha = $("ca-ed-fecha");
  const edHora = $("ca-ed-hora");
  const edRepite = $("ca-ed-repite");
  const edAviso = $("ca-ed-aviso");
  const edNota = $("ca-ed-nota");
  const edBorrar = $("ca-ed-borrar");

  let eventos = [];
  let editandoId = null;
  let seleccion = hoyTexto();
  const mesActual = new Date();
  mesActual.setDate(1);

  function el(tag, clase, texto) {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }

  function capitalizar(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function catDe(id) {
    return CATS.find(c => c.id === id) || CATS[CATS.length - 1];
  }

  function diasEnMes(y, m) {
    return new Date(y, m + 1, 0).getDate();
  }

  function tituloDia(f) {
    return capitalizar(
      aFecha(f).toLocaleDateString("es-GT", {
        weekday: "long",
        day: "numeric",
        month: "long"
      })
    );
  }

  function cargar() {
    try {
      const d = JSON.parse(localStorage.getItem("calendario_eventos"));
      eventos = Array.isArray(d)
        ? d
            .filter(e => e.fecha)
            .map(e => ({
              id: e.id,
              titulo: e.titulo,
              categoria: e.categoria || "otro",
              fecha: e.fecha,
              hora: e.hora || "",
              repite: REPETICIONES[e.repite] ? e.repite : "no",
              aviso: typeof e.aviso === "string" ? e.aviso : "",
              nota: e.nota || ""
            }))
        : [];
    } catch (e) {
      eventos = [];
    }
  }

  function guardarDatos() {
    localStorage.setItem("calendario_eventos", JSON.stringify(eventos));
  }

  function ocurreEn(ev, fecha) {
    if (fecha < ev.fecha) return false;
    if (ev.repite === "no") return fecha === ev.fecha;
    if (ev.repite === "diaria") return true;
    if (ev.repite === "semanal") return diasEntre(ev.fecha, fecha) % 7 === 0;

    const a = ev.fecha.split("-").map(Number);
    const b = fecha.split("-").map(Number);
    const esperado = Math.min(a[2], diasEnMes(b[0], b[1] - 1));

    if (ev.repite === "mensual") return b[2] === esperado;
    if (ev.repite === "anual") return a[1] === b[1] && b[2] === esperado;
    return false;
  }

  function eventosDe(fecha) {
    return eventos
      .filter(ev => ocurreEn(ev, fecha))
      .sort((x, y) => {
        if (x.hora !== y.hora) return x.hora < y.hora ? -1 : 1;
        return x.id - y.id;
      });
  }

  /* ---------- AVISOS ---------- */

  function textoAviso(ev) {
    const min = parseInt(ev.aviso, 10);
    const hora = ev.hora ? " a las " + ev.hora : "";
    if (min === 0) return ev.hora ? "¡Es ahora! " + ev.hora : "Es hoy";
    if (min === 1440) return "Es mañana" + hora;
    if (min === 60) return "Empieza en 1 hora" + hora;
    return "Empieza en " + min + " minutos" + hora;
  }

  async function reprogramar() {
    if (!Notis) return;
    try {
      const permiso = await Notis.requestPermissions();
      if (permiso.display !== "granted") return;

      const pend = await Notis.getPending();
      const propias = pend.notifications.filter(
        n => n.id >= ID_BASE && n.id < ID_BASE + 100000000
      );
      if (propias.length) {
        await Notis.cancel({ notifications: propias.map(n => ({ id: n.id })) });
      }

      const ahora = new Date();
      const hoy = hoyTexto();
      const lista = [];

      eventos.forEach(ev => {
        if (ev.aviso === "") return;
        const minAntes = parseInt(ev.aviso, 10);
        const partes = (ev.hora || "09:00").split(":");
        const cat = catDe(ev.categoria);
        let k = 0;

        for (let i = 0; i <= 62 && k < 30; i++) {
          const dia = restarDias(hoy, -i);
          if (!ocurreEn(ev, dia)) continue;

          const cuando = aFecha(dia);
          cuando.setHours(+partes[0], +partes[1], 0, 0);
          cuando.setMinutes(cuando.getMinutes() - minAntes);
          if (cuando <= ahora) continue;

          lista.push({
            id: ID_BASE + (ev.id % 100000) * 100 + k,
            title: cat.icono + " " + ev.titulo,
            body: textoAviso(ev),
            schedule: { at: cuando, allowWhileIdle: true }
          });
          k++;
        }
      });

      lista.sort((a, b) => a.schedule.at - b.schedule.at);
      const recorte = lista.slice(0, 200);
      if (recorte.length) {
        await Notis.schedule({ notifications: recorte });
      }
    } catch (e) {
      console.log("No se pudieron programar los avisos del calendario", e);
    }
  }

  /* ---------- PINTAR ---------- */

  function filaEvento(ev) {
    const cat = catDe(ev.categoria);
    const fila = el("div", "ca-evento");
    fila.style.borderLeftColor = cat.color;
    fila.addEventListener("click", () => abrirEditor(ev.id));

    const info = el("div", "ca-ev-info");
    info.appendChild(el("div", "ca-ev-titulo", ev.titulo));

    let meta = ev.hora ? "🕒 " + ev.hora : "Todo el día";
    if (ev.repite !== "no") meta += " · 🔁 " + REPETICIONES[ev.repite];
    if (ev.aviso !== "") meta += " · 🔔";
    info.appendChild(el("div", "ca-ev-meta", meta));
    if (ev.nota) info.appendChild(el("div", "ca-ev-meta", ev.nota));

    fila.append(el("span", "ca-ev-icono", cat.icono), info);
    return fila;
  }

  function pintarMes() {
    grid.innerHTML = "";
    const hoy = hoyTexto();
    const y = mesActual.getFullYear();
    const m = mesActual.getMonth();

    tituloMes.textContent = capitalizar(
      mesActual.toLocaleDateString("es-GT", { month: "long", year: "numeric" })
    );

    const offset = (new Date(y, m, 1).getDay() + 6) % 7;
    for (let i = 0; i < offset; i++) grid.appendChild(el("div", ""));

    const total = diasEnMes(y, m);
    for (let d = 1; d <= total; d++) {
      const fecha = textoFecha(new Date(y, m, d));
      let clase = "ca-dia";
      if (fecha === hoy) clase += " hoy";
      if (fecha === seleccion) clase += " sel";

      const btn = el("button", clase);
      btn.appendChild(el("span", "ca-num", String(d)));

      const puntos = el("div", "ca-puntos");
      eventosDe(fecha)
        .slice(0, 3)
        .forEach(ev => {
          const p = el("span", "ca-punto");
          p.style.background = catDe(ev.categoria).color;
          puntos.appendChild(p);
        });
      btn.appendChild(puntos);

      btn.addEventListener("click", () => {
        seleccion = fecha;
        pintarMes();
        pintarDia();
      });
      grid.appendChild(btn);
    }
  }

  function pintarDia() {
    eventosDia.innerHTML = "";
    diaTitulo.textContent = tituloDia(seleccion);
    const evs = eventosDe(seleccion);
    if (!evs.length) {
      eventosDia.appendChild(el("p", "vacio", "No hay eventos este día."));
      return;
    }
    evs.forEach(ev => eventosDia.appendChild(filaEvento(ev)));
  }

  function pintarProximos() {
    proxLista.innerHTML = "";
    const hoy = hoyTexto();
    let hubo = false;

    for (let i = 0; i <= 60; i++) {
      const dia = restarDias(hoy, -i);
      const evs = eventosDe(dia);
      if (!evs.length) continue;
      hubo = true;

      let cab;
      if (i === 0) cab = "Hoy · " + tituloDia(dia);
      else if (i === 1) cab = "Mañana · " + tituloDia(dia);
      else cab = tituloDia(dia);

      proxLista.appendChild(el("div", "ca-fecha-cab", cab));
      evs.forEach(ev => proxLista.appendChild(filaEvento(ev)));
    }

    if (!hubo) {
      proxLista.appendChild(
        el("p", "vacio", "No tienes eventos en los próximos 60 días.")
      );
    }
  }

  function pintarTodo() {
    pintarMes();
    pintarDia();
    pintarProximos();
  }

  function cambiarMes(delta) {
    mesActual.setMonth(mesActual.getMonth() + delta);
    const hoy = hoyTexto();
    const prefijo = textoFecha(mesActual).slice(0, 7);
    seleccion = hoy.slice(0, 7) === prefijo ? hoy : prefijo + "-01";
    pintarMes();
    pintarDia();
  }

  function irAHoy() {
    const ahora = new Date();
    mesActual.setFullYear(ahora.getFullYear(), ahora.getMonth(), 1);
    seleccion = hoyTexto();
    pintarMes();
    pintarDia();
  }

  /* ---------- EDITOR ---------- */

  function abrirEditor(id) {
    editandoId = id;
    if (id === null) {
      edDlg.textContent = "Nuevo evento";
      edTitulo.value = "";
      edCat.value = "personal";
      edFecha.value = seleccion;
      edHora.value = "";
      edRepite.value = "no";
      edAviso.value = "10";
      edNota.value = "";
      edBorrar.classList.add("oculto");
    } else {
      const ev = eventos.find(x => x.id === id);
      if (!ev) return;
      edDlg.textContent = "Editar evento";
      edTitulo.value = ev.titulo;
      edCat.value = ev.categoria;
      edFecha.value = ev.fecha;
      edHora.value = ev.hora;
      edRepite.value = ev.repite;
      edAviso.value = ev.aviso;
      edNota.value = ev.nota;
      edBorrar.classList.remove("oculto");
    }
    editor.classList.remove("oculto");
    if (id === null) edTitulo.focus();
  }

  function cerrarEditor() {
    editor.classList.add("oculto");
    editandoId = null;
  }

  function guardarEvento() {
    const titulo = edTitulo.value.trim();
    if (!titulo) {
      edTitulo.focus();
      return;
    }
    if (!edFecha.value) {
      alert("Elige una fecha para el evento.");
      return;
    }

    const datos = {
      titulo: titulo,
      categoria: edCat.value,
      fecha: edFecha.value,
      hora: edHora.value,
      repite: edRepite.value,
      aviso: edAviso.value,
      nota: edNota.value.trim()
    };

    if (editandoId === null) {
      eventos.push(Object.assign({ id: Date.now() }, datos));
    } else {
      const ev = eventos.find(x => x.id === editandoId);
      if (ev) Object.assign(ev, datos);
    }

    seleccion = datos.fecha;
    const d = aFecha(datos.fecha);
    mesActual.setFullYear(d.getFullYear(), d.getMonth(), 1);

    guardarDatos();
    reprogramar();
    cerrarEditor();
    pintarTodo();
  }

  function borrarEvento() {
    if (editandoId === null) return;
    if (!confirm("¿Borrar este evento? Si se repite, se borran todas sus repeticiones.")) return;
    eventos = eventos.filter(x => x.id !== editandoId);
    guardarDatos();
    reprogramar();
    cerrarEditor();
    pintarTodo();
  }

  /* ---------- EVENTOS ---------- */

  tabs.forEach(b => {
    b.addEventListener("click", () => {
      const esMes = b.dataset.vista === "mes";
      tabs.forEach(x => x.classList.toggle("activo", x === b));
      vistaMes.classList.toggle("oculto", !esMes);
      vistaProx.classList.toggle("oculto", esMes);
      if (!esMes) pintarProximos();
    });
  });

  $("ca-prev").addEventListener("click", () => cambiarMes(-1));
  $("ca-next").addEventListener("click", () => cambiarMes(1));
  $("ca-hoy").addEventListener("click", irAHoy);
  $("ca-nuevo-dia").addEventListener("click", () => abrirEditor(null));
  $("ca-nuevo").addEventListener("click", () => {
    seleccion = hoyTexto();
    abrirEditor(null);
  });
  $("ca-ed-cancelar").addEventListener("click", cerrarEditor);
  $("ca-ed-guardar").addEventListener("click", guardarEvento);
  edBorrar.addEventListener("click", borrarEvento);

  cargar();
  pintarTodo();
  reprogramar();
})();
