(function () {
  const EMOJIS = ["💧", "📖", "🏃", "🧘", "💤", "🥗", "💊", "✍️", "🎸", "🧹", "🦷", "📵"];
  const LETRAS = ["D", "L", "M", "X", "J", "V", "S"];
  const ABR = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  const ORDEN_SEMANA = [1, 2, 3, 4, 5, 6, 0];

  const seccion = document.getElementById("modulo-habitos");
  seccion.innerHTML = `
    <div class="hm-tabs">
      <button data-vista="habitos" class="activo">Hábitos</button>
      <button data-vista="metas">Metas</button>
    </div>

    <div id="hm-vista-habitos">
      <div class="hm-resumen">
        <span id="hm-resumen-texto"></span>
        <div class="hm-barra"><div id="hm-resumen-barra" class="hm-relleno"></div></div>
      </div>
      <button id="hm-nuevo-habito" class="hm-nuevo">＋ Nuevo hábito</button>
      <div id="hm-lista-habitos"></div>
    </div>

    <div id="hm-vista-metas" class="oculto">
      <button id="hm-nueva-meta" class="hm-nuevo">＋ Nueva meta</button>
      <div id="hm-lista-metas"></div>
    </div>

    <div id="hm-editor-habito" class="editor oculto">
      <div class="editor-caja">
        <h2 id="hm-habito-titulo">Nuevo hábito</h2>
        <input id="hm-habito-nombre" type="text" placeholder="Ej: Tomar agua, Leer 20 min">
        <label class="etiqueta">Icono</label>
        <div id="hm-emojis" class="hm-emojis"></div>
        <label class="etiqueta">Días de la semana</label>
        <div id="hm-semana" class="hm-semana"></div>
        <button id="hm-habito-borrar" class="hm-borrar">🗑 Borrar hábito</button>
        <div class="editor-botones">
          <button id="hm-habito-cancelar" class="btn-sec">Cancelar</button>
          <button id="hm-habito-guardar" class="btn-pri">Guardar</button>
        </div>
      </div>
    </div>

    <div id="hm-editor-meta" class="editor oculto">
      <div class="editor-caja">
        <h2 id="hm-meta-titulo-editor">Nueva meta</h2>
        <input id="hm-meta-nombre" type="text" placeholder="Ej: Leer libros, Ahorrar, Correr">
        <div class="fila">
          <input id="hm-meta-objetivo" type="number" step="any" placeholder="Objetivo (ej: 12)">
          <input id="hm-meta-unidad" type="text" placeholder="Unidad (ej: libros)">
        </div>
        <label class="etiqueta">Progreso actual</label>
        <input id="hm-meta-actual" type="number" step="any" placeholder="0">
        <label class="etiqueta">Fecha límite (opcional)</label>
        <input id="hm-meta-fecha" type="date">
        <button id="hm-meta-borrar" class="hm-borrar">🗑 Borrar meta</button>
        <div class="editor-botones">
          <button id="hm-meta-cancelar" class="btn-sec">Cancelar</button>
          <button id="hm-meta-guardar" class="btn-pri">Guardar</button>
        </div>
      </div>
    </div>

    <div id="hm-dialogo-progreso" class="editor oculto">
      <div class="editor-caja">
        <h2>Sumar progreso</h2>
        <input id="hm-progreso-valor" type="number" step="any" placeholder="Cantidad (usa - para restar)">
        <div class="editor-botones">
          <button id="hm-progreso-cancelar" class="btn-sec">Cancelar</button>
          <button id="hm-progreso-sumar" class="btn-pri">Sumar</button>
        </div>
      </div>
    </div>
  `;

  const $ = id => document.getElementById(id);

  const tabs = seccion.querySelectorAll(".hm-tabs button");
  const vistaHabitos = $("hm-vista-habitos");
  const vistaMetas = $("hm-vista-metas");
  const listaHabitos = $("hm-lista-habitos");
  const listaMetas = $("hm-lista-metas");
  const resumenTexto = $("hm-resumen-texto");
  const resumenBarra = $("hm-resumen-barra");

  const edHabito = $("hm-editor-habito");
  const hTitulo = $("hm-habito-titulo");
  const hNombre = $("hm-habito-nombre");
  const hEmojis = $("hm-emojis");
  const hSemana = $("hm-semana");
  const hBorrar = $("hm-habito-borrar");

  const edMeta = $("hm-editor-meta");
  const mTituloEd = $("hm-meta-titulo-editor");
  const mNombre = $("hm-meta-nombre");
  const mObjetivo = $("hm-meta-objetivo");
  const mUnidad = $("hm-meta-unidad");
  const mActual = $("hm-meta-actual");
  const mFecha = $("hm-meta-fecha");
  const mBorrar = $("hm-meta-borrar");

  const dlgProgreso = $("hm-dialogo-progreso");
  const progresoValor = $("hm-progreso-valor");

  let habitos = [];
  let metas = [];
  let editandoH = null;
  let editandoM = null;
  let progresoId = null;
  let emojiSel = EMOJIS[0];
  let diasSel = new Set([0, 1, 2, 3, 4, 5, 6]);

  function el(tag, clase, texto) {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }

  function leer(clave) {
    try {
      const d = JSON.parse(localStorage.getItem(clave));
      return Array.isArray(d) ? d : [];
    } catch (e) {
      return [];
    }
  }

  function escribir(clave, datos) {
    localStorage.setItem(clave, JSON.stringify(datos));
  }

  function fmt(n) {
    return Number.isInteger(n) ? String(n) : n.toFixed(1);
  }

  /* ---------- HÁBITOS ---------- */

  function programado(h, fecha) {
    return h.dias.includes(aFecha(fecha).getDay());
  }

  function racha(h) {
    const hoy = hoyTexto();
    const hecho = new Set(h.completadas);
    let d = hoy;
    let n = 0;
    for (let i = 0; i < 3650; i++) {
      if (programado(h, d)) {
        if (hecho.has(d)) {
          n++;
        } else if (d !== hoy) {
          break;
        }
      }
      d = restarDias(d, 1);
    }
    return n;
  }

  function mejorRacha(h) {
    if (!h.completadas.length) return 0;
    const hecho = new Set(h.completadas);
    const hoy = hoyTexto();
    let d = h.completadas.slice().sort()[0];
    let mejor = 0;
    let n = 0;
    while (d <= hoy) {
      if (programado(h, d)) {
        if (hecho.has(d)) {
          n++;
          if (n > mejor) mejor = n;
        } else if (d !== hoy) {
          n = 0;
        }
      }
      d = restarDias(d, -1);
    }
    return mejor;
  }

  function porcentaje(h) {
    const hoy = hoyTexto();
    let total = 0;
    let hechas = 0;
    for (let i = 0; i < 30; i++) {
      const d = restarDias(hoy, i);
      if (!programado(h, d)) continue;
      const hecho = h.completadas.includes(d);
      if (d === hoy && !hecho) continue;
      total++;
      if (hecho) hechas++;
    }
    return total ? Math.round((hechas / total) * 100) : 0;
  }

  function descripcionDias(h) {
    if (h.dias.length === 7) return "Todos los días";
    return ORDEN_SEMANA.filter(d => h.dias.includes(d))
      .map(d => ABR[d])
      .join(" ");
  }

  function alternarHabito(id, fecha) {
    const h = habitos.find(x => x.id === id);
    if (!h) return;
    const i = h.completadas.indexOf(fecha);
    if (i >= 0) {
      h.completadas.splice(i, 1);
    } else {
      h.completadas.push(fecha);
    }
    escribir("habitos", habitos);
    pintarHabitos();
  }

  function pintarHabitos() {
    listaHabitos.innerHTML = "";
    const hoy = hoyTexto();

    const deHoy = habitos.filter(h => programado(h, hoy));
    const hechos = deHoy.filter(h => h.completadas.includes(hoy)).length;

    if (deHoy.length) {
      resumenTexto.textContent = "Hoy: " + hechos + " de " + deHoy.length + " hábitos";
      resumenBarra.style.width = Math.round((hechos / deHoy.length) * 100) + "%";
    } else {
      resumenTexto.textContent = habitos.length
        ? "Hoy no tienes hábitos programados"
        : "Aún no tienes hábitos";
      resumenBarra.style.width = "0%";
    }

    if (!habitos.length) {
      listaHabitos.appendChild(el("p", "vacio", "Crea tu primer hábito 👆"));
      return;
    }

    const ordenados = [...habitos].sort((a, b) => {
      const pa = programado(a, hoy) && !a.completadas.includes(hoy);
      const pb = programado(b, hoy) && !b.completadas.includes(hoy);
      if (pa !== pb) return pa ? -1 : 1;
      return a.id - b.id;
    });

    ordenados.forEach(h => {
      const tarjeta = el("div", "hm-tarjeta");
      const fila = el("div", "hm-fila");

      const info = el("div", "hm-info");
      info.addEventListener("click", () => abrirEditorHabito(h.id));
      info.append(
        el("div", "hm-nombre", h.nombre),
        el("div", "hm-meta", descripcionDias(h)),
        el(
          "div",
          "hm-meta",
          "🔥 Racha: " + racha(h) + " · 🏆 Mejor: " + mejorRacha(h) + " · 📈 " + porcentaje(h) + "%"
        )
      );

      const hechoHoy = h.completadas.includes(hoy);
      const check = el("button", "hm-check" + (hechoHoy ? " hecho" : ""), hechoHoy ? "✓" : "");
      check.disabled = !programado(h, hoy);
      check.addEventListener("click", () => alternarHabito(h.id, hoy));

      fila.append(el("span", "hm-icono", h.icono), info, check);

      const dias = el("div", "hm-dias");
      for (let i = 6; i >= 0; i--) {
        const d = restarDias(hoy, i);
        const hecho = h.completadas.includes(d);
        const prog = programado(h, d);
        let clase = "hm-punto";
        if (!prog && !hecho) clase += " libre";
        else if (hecho) clase += " hecho";
        else if (d === hoy) clase += " hoy";
        else clase += " fallo";

        const col = el("div", "hm-dia");
        const punto = el("button", clase);
        punto.disabled = !prog && !hecho;
        punto.addEventListener("click", () => alternarHabito(h.id, d));
        col.append(punto, el("span", "", LETRAS[aFecha(d).getDay()]));
        dias.appendChild(col);
      }

      tarjeta.append(fila, dias);
      listaHabitos.appendChild(tarjeta);
    });
  }

  function pintarEmojis() {
    hEmojis.innerHTML = "";
    EMOJIS.forEach(e => {
      const b = el("button", e === emojiSel ? "activo" : "", e);
      b.type = "button";
      b.addEventListener("click", () => {
        emojiSel = e;
        pintarEmojis();
      });
      hEmojis.appendChild(b);
    });
  }

  function pintarSemana() {
    hSemana.innerHTML = "";
    ORDEN_SEMANA.forEach(d => {
      const b = el("button", diasSel.has(d) ? "activo" : "", LETRAS[d]);
      b.type = "button";
      b.addEventListener("click", () => {
        if (diasSel.has(d)) {
          diasSel.delete(d);
        } else {
          diasSel.add(d);
        }
        pintarSemana();
      });
      hSemana.appendChild(b);
    });
  }

  function abrirEditorHabito(id) {
    editandoH = id;
    if (id === null) {
      hTitulo.textContent = "Nuevo hábito";
      hNombre.value = "";
      emojiSel = EMOJIS[0];
      diasSel = new Set([0, 1, 2, 3, 4, 5, 6]);
      hBorrar.classList.add("oculto");
    } else {
      const h = habitos.find(x => x.id === id);
      if (!h) return;
      hTitulo.textContent = "Editar hábito";
      hNombre.value = h.nombre;
      emojiSel = h.icono;
      diasSel = new Set(h.dias);
      hBorrar.classList.remove("oculto");
    }
    pintarEmojis();
    pintarSemana();
    edHabito.classList.remove("oculto");
    if (id === null) hNombre.focus();
  }

  function cerrarEditorHabito() {
    edHabito.classList.add("oculto");
    editandoH = null;
  }

  function guardarHabito() {
    const nombre = hNombre.value.trim();
    if (!nombre) {
      hNombre.focus();
      return;
    }
    if (diasSel.size === 0) {
      alert("Elige al menos un día.");
      return;
    }
    const dias = Array.from(diasSel);

    if (editandoH === null) {
      habitos.push({
        id: Date.now(),
        nombre: nombre,
        icono: emojiSel,
        dias: dias,
        completadas: []
      });
    } else {
      const h = habitos.find(x => x.id === editandoH);
      if (h) {
        h.nombre = nombre;
        h.icono = emojiSel;
        h.dias = dias;
      }
    }

    escribir("habitos", habitos);
    cerrarEditorHabito();
    pintarHabitos();
  }

  function borrarHabito() {
    if (editandoH === null) return;
    if (!confirm("¿Borrar este hábito y todo su historial?")) return;
    habitos = habitos.filter(x => x.id !== editandoH);
    escribir("habitos", habitos);
    cerrarEditorHabito();
    pintarHabitos();
  }

  /* ---------- METAS ---------- */

  function pintarMetas() {
    listaMetas.innerHTML = "";
    const hoy = hoyTexto();

    if (!metas.length) {
      listaMetas.appendChild(el("p", "vacio", "Crea tu primera meta 👆"));
      return;
    }

    const ordenadas = [...metas].sort((a, b) => {
      const ca = a.actual >= a.objetivo;
      const cb = b.actual >= b.objetivo;
      if (ca !== cb) return ca ? 1 : -1;
      if (a.fecha && b.fecha) return a.fecha < b.fecha ? -1 : 1;
      if (a.fecha) return -1;
      if (b.fecha) return 1;
      return a.id - b.id;
    });

    ordenadas.forEach(m => {
      const cumplida = m.actual >= m.objetivo;
      const pct = Math.min(100, Math.round((m.actual / m.objetivo) * 100));

      const tarjeta = el("div", "hm-tarjeta" + (cumplida ? " hm-cumplida" : ""));

      const cab = el("div", "hm-meta-cab");
      cab.append(el("div", "hm-nombre", m.titulo), el("div", "hm-nombre", pct + "%"));

      const detalle = el(
        "div",
        "hm-meta",
        fmt(m.actual) + " de " + fmt(m.objetivo) + (m.unidad ? " " + m.unidad : "")
      );

      tarjeta.append(cab, detalle);

      if (cumplida) {
        tarjeta.appendChild(el("div", "hm-meta", "🎉 ¡Meta cumplida!"));
      } else if (m.fecha) {
        const dias = diasEntre(hoy, m.fecha);
        let txt;
        if (dias < 0) {
          txt = "⚠️ Venció hace " + Math.abs(dias) + (Math.abs(dias) === 1 ? " día" : " días");
        } else if (dias === 0) {
          txt = "📅 Vence hoy";
        } else {
          txt = "📅 Faltan " + dias + (dias === 1 ? " día" : " días") + " (" + formatearFecha(m.fecha) + ")";
        }
        tarjeta.appendChild(el("div", "hm-meta", txt));
      }

      const barra = el("div", "hm-barra");
      const relleno = el("div", "hm-relleno");
      relleno.style.width = pct + "%";
      barra.appendChild(relleno);
      tarjeta.appendChild(barra);

      const btns = el("div", "hm-btns");
      const bSumar = el("button", "", "＋ Sumar progreso");
      bSumar.addEventListener("click", () => abrirProgreso(m.id));
      const bEditar = el("button", "", "✏️ Editar");
      bEditar.addEventListener("click", () => abrirEditorMeta(m.id));
      btns.append(bSumar, bEditar);
      tarjeta.appendChild(btns);

      listaMetas.appendChild(tarjeta);
    });
  }

  function abrirEditorMeta(id) {
    editandoM = id;
    if (id === null) {
      mTituloEd.textContent = "Nueva meta";
      mNombre.value = "";
      mObjetivo.value = "";
      mUnidad.value = "";
      mActual.value = "0";
      mFecha.value = "";
      mBorrar.classList.add("oculto");
    } else {
      const m = metas.find(x => x.id === id);
      if (!m) return;
      mTituloEd.textContent = "Editar meta";
      mNombre.value = m.titulo;
      mObjetivo.value = m.objetivo;
      mUnidad.value = m.unidad;
      mActual.value = m.actual;
      mFecha.value = m.fecha;
      mBorrar.classList.remove("oculto");
    }
    edMeta.classList.remove("oculto");
    if (id === null) mNombre.focus();
  }

  function cerrarEditorMeta() {
    edMeta.classList.add("oculto");
    editandoM = null;
  }

  function guardarMeta() {
    const titulo = mNombre.value.trim();
    const objetivo = parseFloat(mObjetivo.value);
    let actual = parseFloat(mActual.value);
    if (isNaN(actual) || actual < 0) actual = 0;

    if (!titulo) {
      mNombre.focus();
      return;
    }
    if (isNaN(objetivo) || objetivo <= 0) {
      alert("El objetivo debe ser un número mayor que 0.");
      return;
    }

    if (editandoM === null) {
      metas.push({
        id: Date.now(),
        titulo: titulo,
        objetivo: objetivo,
        unidad: mUnidad.value.trim(),
        actual: actual,
        fecha: mFecha.value
      });
    } else {
      const m = metas.find(x => x.id === editandoM);
      if (m) {
        m.titulo = titulo;
        m.objetivo = objetivo;
        m.unidad = mUnidad.value.trim();
        m.actual = actual;
        m.fecha = mFecha.value;
      }
    }

    escribir("metas", metas);
    cerrarEditorMeta();
    pintarMetas();
  }

  function borrarMeta() {
    if (editandoM === null) return;
    if (!confirm("¿Borrar esta meta?")) return;
    metas = metas.filter(x => x.id !== editandoM);
    escribir("metas", metas);
    cerrarEditorMeta();
    pintarMetas();
  }

  function abrirProgreso(id) {
    progresoId = id;
    progresoValor.value = "";
    dlgProgreso.classList.remove("oculto");
    progresoValor.focus();
  }

  function cerrarProgreso() {
    dlgProgreso.classList.add("oculto");
    progresoId = null;
  }

  function sumarProgreso() {
    const v = parseFloat(progresoValor.value);
    if (isNaN(v) || v === 0) {
      progresoValor.focus();
      return;
    }
    const m = metas.find(x => x.id === progresoId);
    if (m) {
      m.actual = Math.max(0, Math.round((m.actual + v) * 100) / 100);
      escribir("metas", metas);
    }
    cerrarProgreso();
    pintarMetas();
  }

  /* ---------- EVENTOS ---------- */

  tabs.forEach(b => {
    b.addEventListener("click", () => {
      const esHabitos = b.dataset.vista === "habitos";
      tabs.forEach(x => x.classList.toggle("activo", x === b));
      vistaHabitos.classList.toggle("oculto", !esHabitos);
      vistaMetas.classList.toggle("oculto", esHabitos);
    });
  });

  $("hm-nuevo-habito").addEventListener("click", () => abrirEditorHabito(null));
  $("hm-habito-cancelar").addEventListener("click", cerrarEditorHabito);
  $("hm-habito-guardar").addEventListener("click", guardarHabito);
  hBorrar.addEventListener("click", borrarHabito);

  $("hm-nueva-meta").addEventListener("click", () => abrirEditorMeta(null));
  $("hm-meta-cancelar").addEventListener("click", cerrarEditorMeta);
  $("hm-meta-guardar").addEventListener("click", guardarMeta);
  mBorrar.addEventListener("click", borrarMeta);

  $("hm-progreso-cancelar").addEventListener("click", cerrarProgreso);
  $("hm-progreso-sumar").addEventListener("click", sumarProgreso);

  habitos = leer("habitos").map(h => ({
    id: h.id,
    nombre: h.nombre,
    icono: h.icono || EMOJIS[0],
    dias: Array.isArray(h.dias) && h.dias.length ? h.dias : [0, 1, 2, 3, 4, 5, 6],
    completadas: Array.isArray(h.completadas) ? h.completadas : []
  }));
  metas = leer("metas").map(m => ({
    id: m.id,
    titulo: m.titulo,
    objetivo: m.objetivo > 0 ? m.objetivo : 1,
    unidad: m.unidad || "",
    actual: m.actual || 0,
    fecha: m.fecha || ""
  }));

  pintarHabitos();
  pintarMetas();
})();
