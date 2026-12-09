(function () {
  const EMOJIS = ["📘", "🧮", "🔬", "🌎", "💻", "🎨", "📝", "🧪", "⚖️", "🎵", "🏛️", "🗣️"];
  const INTERVALOS = [0, 1, 2, 4, 8, 16, 32];

  const seccion = document.getElementById("modulo-estudio");
  seccion.innerHTML = `
    <div id="es-vista-principal">
      <div id="es-tabs-principal" class="es-tabs">
        <button data-tab="materias" class="activo">📚 Materias</button>
        <button data-tab="repaso">🃏 Repaso</button>
      </div>

      <div id="es-tab-materias">
        <button id="es-nueva-materia" class="es-nueva">＋ Nueva materia</button>
        <div id="es-lista-materias"></div>
      </div>

      <div id="es-tab-repaso" class="oculto">
        <div id="es-repaso-resumen" class="es-resumen"></div>
        <button id="es-repasar-todo" class="es-nueva">▶ Repasar tarjetas pendientes</button>
        <div id="es-repaso-materias"></div>
      </div>
    </div>

    <div id="es-vista-detalle" class="oculto">
      <div class="es-det-cab">
        <button id="es-volver" class="es-btn-icono">←</button>
        <div id="es-det-titulo" class="es-det-titulo"></div>
        <button id="es-editar-materia" class="es-btn-icono">✏️</button>
      </div>
      <div id="es-det-info" class="es-info"></div>

      <div id="es-tabs-detalle" class="es-tabs">
        <button data-tab="tareas" class="activo">📝 Tareas</button>
        <button data-tab="tarjetas">🃏 Tarjetas</button>
        <button data-tab="tiempo">⏱ Tiempo</button>
      </div>

      <div id="es-sub-tareas">
        <div class="es-agregar">
          <input id="es-tarea-titulo" type="text" placeholder="Nueva tarea o pendiente...">
          <div class="fila">
            <input id="es-tarea-fecha" type="date">
            <button id="es-tarea-agregar" class="es-btn-principal">Agregar</button>
          </div>
        </div>
        <div id="es-lista-tareas"></div>
      </div>

      <div id="es-sub-tarjetas" class="oculto">
        <div class="es-fila-botones">
          <button id="es-tarjeta-nueva" class="es-btn-sec">＋ Nueva tarjeta</button>
          <button id="es-tarjeta-repasar" class="es-btn-principal">▶ Repasar</button>
        </div>
        <div id="es-lista-tarjetas"></div>
      </div>

      <div id="es-sub-tiempo" class="oculto">
        <div id="es-tiempo-resumen" class="es-resumen"></div>
        <div class="es-agregar">
          <div class="fila">
            <input id="es-tiempo-min" type="number" min="1" step="1" placeholder="Minutos">
            <input id="es-tiempo-fecha" type="date">
          </div>
          <input id="es-tiempo-nota" type="text" placeholder="Qué estudiaste (opcional)">
          <button id="es-tiempo-agregar" class="es-btn-principal">＋ Registrar tiempo</button>
        </div>
        <div id="es-lista-tiempo"></div>
      </div>
    </div>

    <div id="es-vista-sesion" class="oculto">
      <div class="es-det-cab">
        <button id="es-sesion-salir" class="es-btn-icono">←</button>
        <div id="es-sesion-materia" class="es-det-titulo"></div>
      </div>
      <div id="es-sesion-progreso" class="es-info"></div>

      <div id="es-sesion-juego">
        <div class="es-carta">
          <div id="es-sesion-pregunta" class="es-pregunta"></div>
          <div id="es-sesion-respuesta" class="es-respuesta oculto"></div>
        </div>
        <button id="es-sesion-mostrar" class="es-btn-principal es-grande">Mostrar respuesta</button>
        <div id="es-sesion-botones" class="es-fila-botones oculto">
          <button id="es-sesion-otra" class="es-btn-mal">🔁 Otra vez</button>
          <button id="es-sesion-bien" class="es-btn-bien">✅ Bien</button>
        </div>
      </div>

      <div id="es-sesion-fin" class="es-fin oculto">
        <div>🎉 ¡Repaso terminado!</div>
        <div id="es-fin-detalle" class="es-fin-detalle"></div>
        <button id="es-fin-volver" class="es-btn-principal es-grande">Volver</button>
      </div>
    </div>

    <div id="es-ed-materia" class="editor oculto">
      <div class="editor-caja">
        <h2 id="es-ed-materia-titulo">Nueva materia</h2>
        <input id="es-ed-materia-nombre" type="text" placeholder="Ej: Matemática, Historia, Inglés">
        <label class="etiqueta">Icono</label>
        <div id="es-emojis" class="es-emojis"></div>
        <label class="etiqueta">Fecha del examen (opcional)</label>
        <input id="es-ed-materia-examen" type="date">
        <button id="es-ed-materia-borrar" class="es-borrar">🗑 Borrar materia</button>
        <div class="editor-botones">
          <button id="es-ed-materia-cancelar" class="btn-sec">Cancelar</button>
          <button id="es-ed-materia-guardar" class="btn-pri">Guardar</button>
        </div>
      </div>
    </div>

    <div id="es-ed-tarjeta" class="editor oculto">
      <div class="editor-caja">
        <h2 id="es-ed-tarjeta-titulo">Nueva tarjeta</h2>
        <label class="etiqueta">Pregunta</label>
        <textarea id="es-ed-pregunta" placeholder="Ej: ¿Capital de Guatemala?"></textarea>
        <label class="etiqueta">Respuesta</label>
        <textarea id="es-ed-respuesta" placeholder="Ej: Ciudad de Guatemala"></textarea>
        <button id="es-ed-tarjeta-borrar" class="es-borrar">🗑 Borrar tarjeta</button>
        <div class="editor-botones">
          <button id="es-ed-tarjeta-cancelar" class="btn-sec">Cancelar</button>
          <button id="es-ed-tarjeta-guardar" class="btn-pri">Guardar</button>
        </div>
      </div>
    </div>
  `;

  const $ = id => document.getElementById(id);

  const vistaPrincipal = $("es-vista-principal");
  const vistaDetalle = $("es-vista-detalle");
  const vistaSesion = $("es-vista-sesion");

  const tabsPrincipal = seccion.querySelectorAll("#es-tabs-principal button");
  const tabMaterias = $("es-tab-materias");
  const tabRepaso = $("es-tab-repaso");
  const listaMaterias = $("es-lista-materias");
  const repasoResumen = $("es-repaso-resumen");
  const repasoMaterias = $("es-repaso-materias");
  const btnRepasarTodo = $("es-repasar-todo");

  const detTitulo = $("es-det-titulo");
  const detInfo = $("es-det-info");
  const tabsDetalle = seccion.querySelectorAll("#es-tabs-detalle button");
  const subTareas = $("es-sub-tareas");
  const subTarjetas = $("es-sub-tarjetas");
  const subTiempo = $("es-sub-tiempo");

  const inTareaTitulo = $("es-tarea-titulo");
  const inTareaFecha = $("es-tarea-fecha");
  const listaTareas = $("es-lista-tareas");
  const btnRepasarMateria = $("es-tarjeta-repasar");
  const listaTarjetas = $("es-lista-tarjetas");
  const tiempoResumen = $("es-tiempo-resumen");
  const inTiempoMin = $("es-tiempo-min");
  const inTiempoFecha = $("es-tiempo-fecha");
  const inTiempoNota = $("es-tiempo-nota");
  const listaTiempo = $("es-lista-tiempo");

  const sesionMateria = $("es-sesion-materia");
  const sesionProgreso = $("es-sesion-progreso");
  const sesionJuego = $("es-sesion-juego");
  const sesionPregunta = $("es-sesion-pregunta");
  const sesionRespuesta = $("es-sesion-respuesta");
  const sesionMostrar = $("es-sesion-mostrar");
  const sesionBotones = $("es-sesion-botones");
  const sesionFin = $("es-sesion-fin");
  const finDetalle = $("es-fin-detalle");

  const edMateria = $("es-ed-materia");
  const edMateriaTitulo = $("es-ed-materia-titulo");
  const edMateriaNombre = $("es-ed-materia-nombre");
  const edEmojis = $("es-emojis");
  const edMateriaExamen = $("es-ed-materia-examen");
  const edMateriaBorrar = $("es-ed-materia-borrar");

  const edTarjeta = $("es-ed-tarjeta");
  const edTarjetaTitulo = $("es-ed-tarjeta-titulo");
  const edPregunta = $("es-ed-pregunta");
  const edRespuesta = $("es-ed-respuesta");
  const edTarjetaBorrar = $("es-ed-tarjeta-borrar");

  let materias = [];
  let materiaId = null;
  let editandoM = null;
  let editandoT = null;
  let emojiSel = EMOJIS[0];
  let sesion = null;

  function el(tag, clase, texto) {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }

  function fmtMin(n) {
    if (n < 60) return n + " min";
    const h = Math.floor(n / 60);
    const m = n % 60;
    return h + " h" + (m ? " " + m + " min" : "");
  }

  function barajar(lista) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function materiaActual() {
    return materias.find(m => m.id === materiaId) || null;
  }

  function debidas(m, hoy) {
    return m.tarjetas.filter(t => t.proxima <= hoy);
  }

  function textoExamen(m, hoy) {
    if (!m.examen) return { texto: "", urgente: false };
    const dias = diasEntre(hoy, m.examen);
    if (dias < 0) return { texto: "Examen pasado (" + formatearFecha(m.examen) + ")", urgente: false };
    if (dias === 0) return { texto: "🔥 ¡Examen hoy!", urgente: true };
    if (dias === 1) return { texto: "⏰ Examen mañana", urgente: true };
    return {
      texto: "🗓 Examen en " + dias + " días (" + formatearFecha(m.examen) + ")",
      urgente: dias <= 3
    };
  }

  function cargar() {
    const hoy = hoyTexto();
    try {
      const d = JSON.parse(localStorage.getItem("estudio_materias"));
      materias = Array.isArray(d)
        ? d.map(m => ({
            id: m.id,
            nombre: m.nombre,
            icono: m.icono || EMOJIS[0],
            examen: m.examen || "",
            tareas: Array.isArray(m.tareas)
              ? m.tareas.map(t => ({
                  id: t.id,
                  titulo: t.titulo,
                  fecha: t.fecha || "",
                  hecha: !!t.hecha
                }))
              : [],
            tarjetas: Array.isArray(m.tarjetas)
              ? m.tarjetas.map(t => ({
                  id: t.id,
                  pregunta: t.pregunta,
                  respuesta: t.respuesta,
                  caja: t.caja || 0,
                  proxima: t.proxima || hoy
                }))
              : [],
            tiempo: Array.isArray(m.tiempo)
              ? m.tiempo.map(t => ({
                  id: t.id,
                  fecha: t.fecha || hoy,
                  min: t.min > 0 ? t.min : 1,
                  nota: t.nota || ""
                }))
              : []
          }))
        : [];
    } catch (e) {
      materias = [];
    }
  }

  function guardar() {
    localStorage.setItem("estudio_materias", JSON.stringify(materias));
  }

  function mostrarVista(nombre) {
    vistaPrincipal.classList.toggle("oculto", nombre !== "principal");
    vistaDetalle.classList.toggle("oculto", nombre !== "detalle");
    vistaSesion.classList.toggle("oculto", nombre !== "sesion");
  }

  /* ---------- PRINCIPAL ---------- */

  function pintarMaterias() {
    listaMaterias.innerHTML = "";
    const hoy = hoyTexto();

    if (!materias.length) {
      listaMaterias.appendChild(el("p", "vacio", "Crea tu primera materia 👆"));
      return;
    }

    materias.forEach(m => {
      const tarjeta = el("div", "es-tarjeta");
      tarjeta.addEventListener("click", () => abrirDetalle(m.id));

      const cab = el("div", "es-tarjeta-cab");
      cab.append(
        el("span", "es-icono", m.icono),
        el("div", "es-nombre", m.nombre),
        el("span", "es-flecha", "›")
      );
      tarjeta.appendChild(cab);

      const pendientes = m.tareas.filter(t => !t.hecha).length;
      const porRepasar = debidas(m, hoy).length;
      tarjeta.appendChild(
        el(
          "div",
          "es-linea",
          "📝 " + pendientes + (pendientes === 1 ? " tarea pendiente" : " tareas pendientes") +
            " · 🃏 " + m.tarjetas.length + (m.tarjetas.length === 1 ? " tarjeta" : " tarjetas") +
            (porRepasar ? " (" + porRepasar + " por repasar)" : "")
        )
      );

      const ex = textoExamen(m, hoy);
      if (ex.texto) {
        tarjeta.appendChild(el("div", "es-linea" + (ex.urgente ? " urgente" : ""), ex.texto));
      }

      listaMaterias.appendChild(tarjeta);
    });
  }

  function referenciasDebidas(solo) {
    const hoy = hoyTexto();
    const refs = [];
    materias.forEach(m => {
      if (solo && m.id !== solo) return;
      debidas(m, hoy).forEach(t => refs.push({ mid: m.id, tid: t.id }));
    });
    return refs;
  }

  function pintarRepaso() {
    repasoMaterias.innerHTML = "";
    const hoy = hoyTexto();
    const total = referenciasDebidas(null).length;

    repasoResumen.textContent =
      total > 0
        ? "🃏 Tienes " + total + (total === 1 ? " tarjeta" : " tarjetas") + " para repasar hoy"
        : "🎉 ¡Todo al día! No tienes tarjetas pendientes.";
    btnRepasarTodo.disabled = total === 0;

    materias.forEach(m => {
      const n = debidas(m, hoy).length;
      if (!n) return;
      const fila = el("div", "es-item");
      const info = el("div", "es-item-info");
      info.appendChild(el("div", "es-item-titulo", m.icono + " " + m.nombre));
      info.appendChild(el("div", "es-item-meta", n + (n === 1 ? " tarjeta" : " tarjetas")));
      const b = el("button", "es-btn-principal", "Repasar");
      b.addEventListener("click", () => iniciarSesion(referenciasDebidas(m.id), "principal"));
      fila.append(info, b);
      repasoMaterias.appendChild(fila);
    });
  }

  function pintarPrincipal() {
    pintarMaterias();
    pintarRepaso();
  }

  /* ---------- DETALLE ---------- */

  function abrirDetalle(id) {
    materiaId = id;
    mostrarVista("detalle");
    cambiarSubtab("tareas");
    pintarDetalle();
  }

  function cambiarSubtab(nombre) {
    tabsDetalle.forEach(b => b.classList.toggle("activo", b.dataset.tab === nombre));
    subTareas.classList.toggle("oculto", nombre !== "tareas");
    subTarjetas.classList.toggle("oculto", nombre !== "tarjetas");
    subTiempo.classList.toggle("oculto", nombre !== "tiempo");
  }

  function pintarInfoDetalle() {
    const m = materiaActual();
    if (!m) return;
    const hoy = hoyTexto();
    detTitulo.textContent = m.icono + " " + m.nombre;
    detInfo.innerHTML = "";
    const ex = textoExamen(m, hoy);
    if (ex.texto) {
      detInfo.appendChild(el("div", "es-linea" + (ex.urgente ? " urgente" : ""), ex.texto));
    }
    const total = m.tiempo.reduce((s, t) => s + t.min, 0);
    detInfo.appendChild(el("div", "es-linea", "⏱ Tiempo total: " + fmtMin(total)));
  }

  function pintarDetalle() {
    pintarInfoDetalle();
    pintarTareas();
    pintarTarjetas();
    pintarTiempo();
  }

  function pintarTareas() {
    listaTareas.innerHTML = "";
    const m = materiaActual();
    if (!m) return;
    const hoy = hoyTexto();

    if (!m.tareas.length) {
      listaTareas.appendChild(el("p", "vacio", "Sin tareas. Agrega la primera 👆"));
      return;
    }

    const orden = [...m.tareas].sort((a, b) => {
      if (a.hecha !== b.hecha) return a.hecha ? 1 : -1;
      if (a.fecha && b.fecha) return a.fecha < b.fecha ? -1 : 1;
      if (a.fecha) return -1;
      if (b.fecha) return 1;
      return a.id - b.id;
    });

    orden.forEach(t => {
      const fila = el("div", "es-item" + (t.hecha ? " hecho" : ""));

      const check = document.createElement("input");
      check.type = "checkbox";
      check.checked = t.hecha;
      check.addEventListener("change", () => {
        t.hecha = check.checked;
        guardar();
        pintarTareas();
      });

      const info = el("div", "es-item-info");
      info.appendChild(el("div", "es-item-titulo", t.titulo));
      if (t.fecha) {
        const dias = diasEntre(hoy, t.fecha);
        let txt = "📅 " + formatearFecha(t.fecha);
        let vencida = false;
        if (!t.hecha) {
          if (dias < 0) {
            txt += " · ¡Vencida!";
            vencida = true;
          } else if (dias === 0) {
            txt += " · Hoy";
          } else if (dias === 1) {
            txt += " · Mañana";
          }
        }
        info.appendChild(el("div", "es-item-meta" + (vencida ? " urgente" : ""), txt));
      }

      const borrar = el("button", "es-mini", "🗑");
      borrar.addEventListener("click", () => {
        if (!confirm("¿Borrar esta tarea?")) return;
        m.tareas = m.tareas.filter(x => x.id !== t.id);
        guardar();
        pintarTareas();
      });

      fila.append(check, info, borrar);
      listaTareas.appendChild(fila);
    });
  }

  function agregarTarea() {
    const m = materiaActual();
    if (!m) return;
    const titulo = inTareaTitulo.value.trim();
    if (!titulo) {
      inTareaTitulo.focus();
      return;
    }
    m.tareas.push({
      id: Date.now(),
      titulo: titulo,
      fecha: inTareaFecha.value,
      hecha: false
    });
    inTareaTitulo.value = "";
    inTareaFecha.value = "";
    guardar();
    pintarTareas();
  }

  function pintarTarjetas() {
    listaTarjetas.innerHTML = "";
    const m = materiaActual();
    if (!m) return;
    const hoy = hoyTexto();

    const n = debidas(m, hoy).length;
    btnRepasarMateria.textContent = "▶ Repasar" + (n ? " (" + n + ")" : "");
    btnRepasarMateria.disabled = n === 0;

    if (!m.tarjetas.length) {
      listaTarjetas.appendChild(el("p", "vacio", "Crea tu primera tarjeta 👆"));
      return;
    }

    m.tarjetas.forEach(t => {
      const fila = el("div", "es-item");
      const info = el("div", "es-item-info");
      info.addEventListener("click", () => abrirEditorTarjeta(t.id));
      info.appendChild(el("div", "es-item-titulo", t.pregunta));
      info.appendChild(
        el(
          "div",
          "es-item-meta",
          t.proxima <= hoy ? "🟢 Para repasar hoy" : "Próximo repaso: " + formatearFecha(t.proxima)
        )
      );
      fila.appendChild(info);
      listaTarjetas.appendChild(fila);
    });
  }

  function pintarTiempo() {
    listaTiempo.innerHTML = "";
    const m = materiaActual();
    if (!m) return;
    const hoy = hoyTexto();

    const semana = m.tiempo
      .filter(t => {
        const d = diasEntre(t.fecha, hoy);
        return d >= 0 && d <= 6;
      })
      .reduce((s, t) => s + t.min, 0);
    const total = m.tiempo.reduce((s, t) => s + t.min, 0);

    tiempoResumen.textContent =
      "📊 Últimos 7 días: " + fmtMin(semana) + " · Total: " + fmtMin(total);

    if (!m.tiempo.length) {
      listaTiempo.appendChild(el("p", "vacio", "Aún no has registrado tiempo."));
      return;
    }

    const orden = [...m.tiempo].sort((a, b) => {
      if (a.fecha !== b.fecha) return a.fecha < b.fecha ? 1 : -1;
      return b.id - a.id;
    });

    orden.slice(0, 30).forEach(t => {
      const fila = el("div", "es-item");
      const info = el("div", "es-item-info");
      info.style.cursor = "default";
      info.appendChild(el("div", "es-item-titulo", fmtMin(t.min) + " · " + formatearFecha(t.fecha)));
      if (t.nota) info.appendChild(el("div", "es-item-meta", t.nota));

      const borrar = el("button", "es-mini", "🗑");
      borrar.addEventListener("click", () => {
        if (!confirm("¿Borrar este registro?")) return;
        m.tiempo = m.tiempo.filter(x => x.id !== t.id);
        guardar();
        pintarTiempo();
        pintarInfoDetalle();
      });

      fila.append(info, borrar);
      listaTiempo.appendChild(fila);
    });
  }

  function agregarTiempo() {
    const m = materiaActual();
    if (!m) return;
    const min = parseInt(inTiempoMin.value, 10);
    if (isNaN(min) || min <= 0) {
      inTiempoMin.focus();
      return;
    }
    m.tiempo.push({
      id: Date.now(),
      fecha: inTiempoFecha.value || hoyTexto(),
      min: min,
      nota: inTiempoNota.value.trim()
    });
    inTiempoMin.value = "";
    inTiempoNota.value = "";
    inTiempoFecha.value = hoyTexto();
    guardar();
    pintarTiempo();
    pintarInfoDetalle();
  }

  /* ---------- EDITOR DE MATERIA ---------- */

  function pintarEmojis() {
    edEmojis.innerHTML = "";
    EMOJIS.forEach(e => {
      const b = el("button", e === emojiSel ? "activo" : "", e);
      b.type = "button";
      b.addEventListener("click", () => {
        emojiSel = e;
        pintarEmojis();
      });
      edEmojis.appendChild(b);
    });
  }

  function abrirEditorMateria(id) {
    editandoM = id;
    if (id === null) {
      edMateriaTitulo.textContent = "Nueva materia";
      edMateriaNombre.value = "";
      edMateriaExamen.value = "";
      emojiSel = EMOJIS[0];
      edMateriaBorrar.classList.add("oculto");
    } else {
      const m = materias.find(x => x.id === id);
      if (!m) return;
      edMateriaTitulo.textContent = "Editar materia";
      edMateriaNombre.value = m.nombre;
      edMateriaExamen.value = m.examen;
      emojiSel = m.icono;
      edMateriaBorrar.classList.remove("oculto");
    }
    pintarEmojis();
    edMateria.classList.remove("oculto");
    if (id === null) edMateriaNombre.focus();
  }

  function cerrarEditorMateria() {
    edMateria.classList.add("oculto");
    editandoM = null;
  }

  function guardarMateria() {
    const nombre = edMateriaNombre.value.trim();
    if (!nombre) {
      edMateriaNombre.focus();
      return;
    }
    if (editandoM === null) {
      materias.push({
        id: Date.now(),
        nombre: nombre,
        icono: emojiSel,
        examen: edMateriaExamen.value,
        tareas: [],
        tarjetas: [],
        tiempo: []
      });
    } else {
      const m = materias.find(x => x.id === editandoM);
      if (m) {
        m.nombre = nombre;
        m.icono = emojiSel;
        m.examen = edMateriaExamen.value;
      }
    }
    guardar();
    cerrarEditorMateria();
    pintarPrincipal();
    if (!vistaDetalle.classList.contains("oculto")) pintarInfoDetalle();
  }

  function borrarMateria() {
    if (editandoM === null) return;
    if (!confirm("¿Borrar esta materia con sus tareas, tarjetas y registros de tiempo?")) return;
    materias = materias.filter(x => x.id !== editandoM);
    guardar();
    cerrarEditorMateria();
    materiaId = null;
    mostrarVista("principal");
    pintarPrincipal();
  }

  /* ---------- EDITOR DE TARJETA ---------- */

  function abrirEditorTarjeta(id) {
    const m = materiaActual();
    if (!m) return;
    editandoT = id;
    if (id === null) {
      edTarjetaTitulo.textContent = "Nueva tarjeta";
      edPregunta.value = "";
      edRespuesta.value = "";
      edTarjetaBorrar.classList.add("oculto");
    } else {
      const t = m.tarjetas.find(x => x.id === id);
      if (!t) return;
      edTarjetaTitulo.textContent = "Editar tarjeta";
      edPregunta.value = t.pregunta;
      edRespuesta.value = t.respuesta;
      edTarjetaBorrar.classList.remove("oculto");
    }
    edTarjeta.classList.remove("oculto");
    if (id === null) edPregunta.focus();
  }

  function cerrarEditorTarjeta() {
    edTarjeta.classList.add("oculto");
    editandoT = null;
  }

  function guardarTarjeta() {
    const m = materiaActual();
    if (!m) return;
    const pregunta = edPregunta.value.trim();
    const respuesta = edRespuesta.value.trim();
    if (!pregunta) {
      edPregunta.focus();
      return;
    }
    if (!respuesta) {
      edRespuesta.focus();
      return;
    }
    if (editandoT === null) {
      m.tarjetas.push({
        id: Date.now(),
        pregunta: pregunta,
        respuesta: respuesta,
        caja: 0,
        proxima: hoyTexto()
      });
    } else {
      const t = m.tarjetas.find(x => x.id === editandoT);
      if (t) {
        t.pregunta = pregunta;
        t.respuesta = respuesta;
      }
    }
    guardar();
    cerrarEditorTarjeta();
    pintarTarjetas();
  }

  function borrarTarjeta() {
    const m = materiaActual();
    if (!m || editandoT === null) return;
    if (!confirm("¿Borrar esta tarjeta?")) return;
    m.tarjetas = m.tarjetas.filter(x => x.id !== editandoT);
    guardar();
    cerrarEditorTarjeta();
    pintarTarjetas();
  }

  /* ---------- SESIÓN DE REPASO ---------- */

  function iniciarSesion(refs, volver) {
    if (!refs.length) {
      alert("No hay tarjetas para repasar hoy 🎉");
      return;
    }
    sesion = {
      cola: barajar(refs),
      bien: 0,
      otra: 0,
      falladas: new Set(),
      mostrando: false,
      volver: volver
    };
    mostrarVista("sesion");
    pintarSesion();
  }

  function pintarSesion() {
    const s = sesion;
    if (!s) return;

    if (!s.cola.length) {
      sesionJuego.classList.add("oculto");
      sesionFin.classList.remove("oculto");
      sesionProgreso.textContent = "";
      sesionMateria.textContent = "Repaso";
      finDetalle.textContent = "Bien: " + s.bien + " · Repeticiones: " + s.otra;
      return;
    }

    const ref = s.cola[0];
    const m = materias.find(x => x.id === ref.mid);
    const t = m ? m.tarjetas.find(x => x.id === ref.tid) : null;
    if (!m || !t) {
      s.cola.shift();
      pintarSesion();
      return;
    }

    sesionJuego.classList.remove("oculto");
    sesionFin.classList.add("oculto");
    sesionMateria.textContent = m.icono + " " + m.nombre;
    sesionProgreso.textContent = "Quedan " + s.cola.length + " · Bien: " + s.bien;
    sesionPregunta.textContent = t.pregunta;
    sesionRespuesta.textContent = t.respuesta;
    sesionRespuesta.classList.toggle("oculto", !s.mostrando);
    sesionMostrar.classList.toggle("oculto", s.mostrando);
    sesionBotones.classList.toggle("oculto", !s.mostrando);
  }

  function responder(bien) {
    const s = sesion;
    if (!s || !s.cola.length) return;
    const ref = s.cola.shift();
    const m = materias.find(x => x.id === ref.mid);
    const t = m ? m.tarjetas.find(x => x.id === ref.tid) : null;
    const hoy = hoyTexto();

    if (t) {
      if (bien) {
        if (s.falladas.has(t.id)) {
          t.caja = 1;
        } else {
          t.caja = Math.min(t.caja + 1, INTERVALOS.length - 1);
        }
        t.proxima = restarDias(hoy, -INTERVALOS[t.caja]);
        s.bien++;
      } else {
        t.caja = 0;
        t.proxima = hoy;
        s.falladas.add(t.id);
        s.cola.push(ref);
        s.otra++;
      }
      guardar();
    }

    s.mostrando = false;
    pintarSesion();
  }

  function salirSesion() {
    const volver = sesion ? sesion.volver : "principal";
    sesion = null;
    if (volver === "detalle" && materiaActual()) {
      mostrarVista("detalle");
      pintarDetalle();
    } else {
      mostrarVista("principal");
      pintarPrincipal();
    }
  }

  /* ---------- EVENTOS ---------- */

  tabsPrincipal.forEach(b => {
    b.addEventListener("click", () => {
      const esMaterias = b.dataset.tab === "materias";
      tabsPrincipal.forEach(x => x.classList.toggle("activo", x === b));
      tabMaterias.classList.toggle("oculto", !esMaterias);
      tabRepaso.classList.toggle("oculto", esMaterias);
      if (!esMaterias) pintarRepaso();
    });
  });

  tabsDetalle.forEach(b => {
    b.addEventListener("click", () => cambiarSubtab(b.dataset.tab));
  });

  $("es-nueva-materia").addEventListener("click", () => abrirEditorMateria(null));
  btnRepasarTodo.addEventListener("click", () => iniciarSesion(referenciasDebidas(null), "principal"));

  $("es-volver").addEventListener("click", () => {
    materiaId = null;
    mostrarVista("principal");
    pintarPrincipal();
  });
  $("es-editar-materia").addEventListener("click", () => abrirEditorMateria(materiaId));

  $("es-tarea-agregar").addEventListener("click", agregarTarea);
  inTareaTitulo.addEventListener("keydown", e => {
    if (e.key === "Enter") agregarTarea();
  });

  $("es-tarjeta-nueva").addEventListener("click", () => abrirEditorTarjeta(null));
  btnRepasarMateria.addEventListener("click", () => {
    iniciarSesion(referenciasDebidas(materiaId), "detalle");
  });

  $("es-tiempo-agregar").addEventListener("click", agregarTiempo);
  inTiempoFecha.value = hoyTexto();

  sesionMostrar.addEventListener("click", () => {
    if (!sesion) return;
    sesion.mostrando = true;
    pintarSesion();
  });
  $("es-sesion-bien").addEventListener("click", () => responder(true));
  $("es-sesion-otra").addEventListener("click", () => responder(false));
  $("es-sesion-salir").addEventListener("click", salirSesion);
  $("es-fin-volver").addEventListener("click", salirSesion);

  $("es-ed-materia-cancelar").addEventListener("click", cerrarEditorMateria);
  $("es-ed-materia-guardar").addEventListener("click", guardarMateria);
  edMateriaBorrar.addEventListener("click", borrarMateria);

  $("es-ed-tarjeta-cancelar").addEventListener("click", cerrarEditorTarjeta);
  $("es-ed-tarjeta-guardar").addEventListener("click", guardarTarjeta);
  edTarjetaBorrar.addEventListener("click", borrarTarjeta);

  cargar();
  pintarPrincipal();
})();
