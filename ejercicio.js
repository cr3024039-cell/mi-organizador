(function () {
  const seccion = document.getElementById("modulo-ejercicio");
  seccion.innerHTML = `
    <div id="ej-vista-principal">
      <div id="ej-tabs" class="ej-tabs">
        <button data-tab="entrenar" class="activo">💪 Entrenar</button>
        <button data-tab="progreso">📈 Progreso</button>
      </div>

      <div id="ej-tab-entrenar">
        <div id="ej-aviso-sesion" class="ej-aviso oculto">
          <span>⏱ Tienes un entrenamiento en curso</span>
          <button id="ej-continuar">Continuar</button>
        </div>
        <button id="ej-libre" class="ej-nueva ej-sec">⚡ Entrenamiento libre</button>
        <button id="ej-nueva-rutina" class="ej-nueva">＋ Nueva rutina</button>
        <div id="ej-lista-rutinas"></div>
      </div>

      <div id="ej-tab-progreso" class="oculto">
        <div id="ej-stats" class="ej-stats"></div>
        <h3 class="ej-sub">Entrenamientos por semana</h3>
        <div id="ej-grafica" class="ej-grafica"></div>
        <h3 class="ej-sub">🏆 Mejores marcas</h3>
        <div id="ej-records"></div>
        <h3 class="ej-sub">Historial</h3>
        <div id="ej-historial"></div>
        <button id="ej-desc-def-btn" class="ej-unidad"></button>
        <button id="ej-unidad-btn" class="ej-unidad"></button>
      </div>
    </div>

    <div id="ej-vista-sesion" class="oculto">
      <div class="ej-ses-cab">
        <div>
          <div id="ej-ses-nombre" class="ej-ses-nombre"></div>
          <div id="ej-ses-info" class="ej-info"></div>
        </div>
        <div id="ej-ses-reloj" class="ej-reloj">00:00</div>
      </div>
      <div id="ej-ses-lista"></div>
      <div class="ej-agregar">
        <input id="ej-ses-nuevo" type="text" placeholder="Agregar ejercicio...">
        <button id="ej-ses-agregar">＋</button>
      </div>
      <button id="ej-terminar" class="ej-nueva">✅ Terminar y guardar</button>
      <button id="ej-cancelar-ses" class="ej-borrar-ancho">Cancelar entrenamiento</button>

      <div id="ej-descanso" class="ej-descanso oculto">
        <div class="ej-desc-info">
          <span id="ej-desc-et" class="ej-desc-et">⏳ Descanso</span>
          <span id="ej-desc-tiempo" class="ej-desc-tiempo">01:00</span>
        </div>
        <div class="ej-desc-btns">
          <button id="ej-desc-menos">−15 s</button>
          <button id="ej-desc-mas">+15 s</button>
          <button id="ej-desc-saltar">Saltar</button>
        </div>
      </div>
    </div>

    <div id="ej-vista-fin" class="oculto">
      <div class="ej-fin">
        <div class="ej-fin-titulo">🎉 ¡Entrenamiento guardado!</div>
        <div id="ej-fin-contenido"></div>
      </div>
      <button id="ej-fin-listo" class="ej-nueva">Listo</button>
    </div>

    <div id="ej-editor" class="editor oculto">
      <div class="editor-caja">
        <h2 id="ej-ed-titulo">Nueva rutina</h2>
        <input id="ej-ed-nombre" type="text" placeholder="Ej: Pecho y tríceps, Pierna, Cuerpo completo">
        <label class="etiqueta">Ejercicios (nombre, series, repeticiones, peso y descanso)</label>
        <div id="ej-ed-filas"></div>
        <button id="ej-ed-agregar" class="ej-agregar-fila">＋ Agregar ejercicio</button>
        <button id="ej-ed-borrar" class="ej-borrar">🗑 Borrar rutina</button>
        <div class="editor-botones">
          <button id="ej-ed-cancelar" class="btn-sec">Cancelar</button>
          <button id="ej-ed-guardar" class="btn-pri">Guardar</button>
        </div>
      </div>
    </div>
  `;

  const OPCIONES_DESC = [0, 30, 45, 60, 90, 120, 180];
  const OPCIONES_DEF = [30, 45, 60, 90, 120, 180];
  const ID_DESCANSO = 1300000001;

  const Notis =
    window.Capacitor && window.Capacitor.Plugins
      ? window.Capacitor.Plugins.LocalNotifications
      : null;

  const $ = id => document.getElementById(id);

  const vistaPrincipal = $("ej-vista-principal");
  const vistaSesion = $("ej-vista-sesion");
  const vistaFin = $("ej-vista-fin");

  const tabs = seccion.querySelectorAll("#ej-tabs button");
  const tabEntrenar = $("ej-tab-entrenar");
  const tabProgreso = $("ej-tab-progreso");
  const avisoSesion = $("ej-aviso-sesion");
  const listaRutinas = $("ej-lista-rutinas");
  const statsEl = $("ej-stats");
  const graficaEl = $("ej-grafica");
  const recordsEl = $("ej-records");
  const historialEl = $("ej-historial");
  const unidadBtn = $("ej-unidad-btn");
  const descDefBtn = $("ej-desc-def-btn");

  const sesNombre = $("ej-ses-nombre");
  const sesInfo = $("ej-ses-info");
  const sesReloj = $("ej-ses-reloj");
  const sesLista = $("ej-ses-lista");
  const sesNuevo = $("ej-ses-nuevo");
  const finContenido = $("ej-fin-contenido");

  const barraDescanso = $("ej-descanso");
  const descEt = $("ej-desc-et");
  const descTiempo = $("ej-desc-tiempo");

  const editor = $("ej-editor");
  const edTitulo = $("ej-ed-titulo");
  const edNombre = $("ej-ed-nombre");
  const edFilas = $("ej-ed-filas");
  const edBorrar = $("ej-ed-borrar");

  let rutinas = [];
  let historial = [];
  let sesion = null;
  let unidad = "lb";
  let descansoDef = 60;
  let editandoR = null;
  let relojTimer = null;

  let descansoFin = 0;
  let descansoActivo = false;
  let descansoTimer = null;

  function el(tag, clase, texto) {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }

  function norm(s) {
    return String(s).trim().toLowerCase();
  }

  function num(n) {
    return Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10);
  }

  function fmtDesc(s) {
    if (s <= 0) return "Sin descanso";
    if (s >= 120 && s % 60 === 0) return s / 60 + " min";
    return s + " s";
  }

  function descansoDe(ej) {
    return typeof ej.descanso === "number" && ej.descanso >= 0 ? ej.descanso : descansoDef;
  }

  /* ---------- DATOS ---------- */

  function leer(clave) {
    try {
      return JSON.parse(localStorage.getItem(clave));
    } catch (e) {
      return null;
    }
  }

  function cargar() {
    const r = leer("ejercicio_rutinas");
    rutinas = Array.isArray(r)
      ? r.map(x => ({
          id: x.id,
          nombre: x.nombre,
          ejercicios: Array.isArray(x.ejercicios)
            ? x.ejercicios.map(e => ({
                nombre: e.nombre,
                series: e.series > 0 ? e.series : 3,
                reps: e.reps > 0 ? e.reps : 0,
                peso: e.peso > 0 ? e.peso : 0,
                descanso:
                  typeof e.descanso === "number" && e.descanso >= 0 ? e.descanso : null
              }))
            : []
        }))
      : [];

    const h = leer("ejercicio_historial");
    historial = Array.isArray(h)
      ? h.map(x => ({
          id: x.id,
          fecha: x.fecha || hoyTexto(),
          nombre: x.nombre || "Entrenamiento",
          duracion: x.duracion > 0 ? x.duracion : 1,
          volumen: x.volumen || 0,
          ejercicios: Array.isArray(x.ejercicios) ? x.ejercicios : []
        }))
      : [];

    const s = leer("ejercicio_sesion");
    sesion = s && Array.isArray(s.ejercicios) && s.inicio ? s : null;

    const u = localStorage.getItem("ejercicio_unidad");
    unidad = u === "kg" ? "kg" : "lb";

    const d = parseInt(localStorage.getItem("ejercicio_descanso"), 10);
    descansoDef = OPCIONES_DEF.includes(d) ? d : 60;
  }

  function guardarRutinas() {
    localStorage.setItem("ejercicio_rutinas", JSON.stringify(rutinas));
  }

  function guardarHistorial() {
    localStorage.setItem("ejercicio_historial", JSON.stringify(historial));
  }

  function guardarSesion() {
    if (sesion) {
      localStorage.setItem("ejercicio_sesion", JSON.stringify(sesion));
    } else {
      localStorage.removeItem("ejercicio_sesion");
    }
  }

  function mostrarVista(nombre) {
    vistaPrincipal.classList.toggle("oculto", nombre !== "principal");
    vistaSesion.classList.toggle("oculto", nombre !== "sesion");
    vistaFin.classList.toggle("oculto", nombre !== "fin");
  }

  /* ---------- UTILIDADES DE ENTRENAMIENTO ---------- */

  function pesoAnterior(nombre) {
    const clave = norm(nombre);
    const orden = [...historial].sort((a, b) => {
      if (a.fecha !== b.fecha) return a.fecha < b.fecha ? 1 : -1;
      return b.id - a.id;
    });
    for (let i = 0; i < orden.length; i++) {
      const ej = orden[i].ejercicios.find(e => norm(e.nombre) === clave);
      if (!ej) continue;
      for (let j = ej.series.length - 1; j >= 0; j--) {
        if (ej.series[j].peso > 0) return ej.series[j].peso;
      }
    }
    return 0;
  }

  function mejorPrevio(nombre) {
    const clave = norm(nombre);
    let max = 0;
    historial.forEach(h => {
      h.ejercicios.forEach(e => {
        if (norm(e.nombre) !== clave) return;
        e.series.forEach(s => {
          if (s.peso > max) max = s.peso;
        });
      });
    });
    return max;
  }

  function inicioDeSemana(fecha) {
    return restarDias(fecha, (aFecha(fecha).getDay() + 6) % 7);
  }

  function crearEjercicioSesion(nombre, series, reps, peso, descanso) {
    const n = series > 0 ? series : 3;
    const pesoIni = peso > 0 ? peso : pesoAnterior(nombre);
    let objetivo = "";
    if (reps > 0) {
      objetivo = n + " × " + reps + (peso > 0 ? " · " + num(peso) + " " + unidad : "");
    }
    const ej = {
      id: Date.now() + Math.floor(Math.random() * 100000),
      nombre: nombre,
      objetivo: objetivo,
      descanso: typeof descanso === "number" && descanso >= 0 ? descanso : descansoDef,
      series: []
    };
    for (let i = 0; i < n; i++) {
      ej.series.push({
        reps: reps > 0 ? reps : "",
        peso: pesoIni > 0 ? pesoIni : "",
        hecha: false
      });
    }
    return ej;
  }

  /* ---------- DESCANSO ENTRE SERIES ---------- */

  function pitar() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      [0, 0.25, 0.5].forEach(d => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.frequency.value = 880;
        g.gain.value = 0.2;
        o.start(ctx.currentTime + d);
        o.stop(ctx.currentTime + d + 0.15);
      });
    } catch (e) {}
    if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
  }

  async function programarNotiDescanso(cuando) {
    if (!Notis) return;
    try {
      const permiso = await Notis.requestPermissions();
      if (permiso.display !== "granted") return;
      await Notis.cancel({ notifications: [{ id: ID_DESCANSO }] });
      await Notis.schedule({
        notifications: [
          {
            id: ID_DESCANSO,
            title: "💪 Descanso terminado",
            body: "¡Hora de la siguiente serie!",
            schedule: { at: new Date(cuando), allowWhileIdle: true }
          }
        ]
      });
    } catch (e) {}
  }

  async function cancelarNotiDescanso() {
    if (!Notis) return;
    try {
      await Notis.cancel({ notifications: [{ id: ID_DESCANSO }] });
    } catch (e) {}
  }

  function tickDescanso() {
    if (!descansoActivo) return;
    const resto = descansoFin - Date.now();
    if (resto <= 0) {
      finDescanso();
      return;
    }
    descTiempo.textContent = formatoReloj(Math.ceil(resto / 1000) * 1000);
  }

  function iniciarDescanso(seg) {
    if (!(seg > 0)) {
      detenerDescanso();
      return;
    }
    descansoFin = Date.now() + seg * 1000;
    descansoActivo = true;
    descEt.textContent = "⏳ Descanso";
    barraDescanso.classList.remove("oculto");
    programarNotiDescanso(descansoFin);
    tickDescanso();
    if (descansoTimer) clearInterval(descansoTimer);
    descansoTimer = setInterval(tickDescanso, 250);
  }

  function finDescanso() {
    if (descansoTimer) {
      clearInterval(descansoTimer);
      descansoTimer = null;
    }
    descansoActivo = false;
    descEt.textContent = "✅ Descanso terminado";
    descTiempo.textContent = "¡Ya! 💪";
    pitar();
    setTimeout(() => {
      if (!descansoActivo) barraDescanso.classList.add("oculto");
    }, 5000);
  }

  function detenerDescanso() {
    descansoActivo = false;
    if (descansoTimer) {
      clearInterval(descansoTimer);
      descansoTimer = null;
    }
    cancelarNotiDescanso();
    barraDescanso.classList.add("oculto");
  }

  function ajustarDescanso(deltaSeg) {
    if (!descansoActivo) return;
    descansoFin = Math.max(Date.now() + 1000, descansoFin + deltaSeg * 1000);
    programarNotiDescanso(descansoFin);
    tickDescanso();
  }

  /* ---------- ENTRENAR ---------- */

  function pintarEntrenar() {
    listaRutinas.innerHTML = "";
    avisoSesion.classList.toggle("oculto", !sesion);

    if (!rutinas.length) {
      listaRutinas.appendChild(
        el("p", "vacio", "Crea tu primera rutina o empieza un entrenamiento libre.")
      );
      return;
    }

    rutinas.forEach(r => {
      const card = el("div", "ej-tarjeta");
      card.appendChild(el("div", "ej-nombre", "📋 " + r.nombre));

      const nombres = r.ejercicios.map(e => e.nombre).join(" · ");
      card.appendChild(
        el(
          "div",
          "ej-meta",
          r.ejercicios.length +
            (r.ejercicios.length === 1 ? " ejercicio" : " ejercicios") +
            (nombres ? ": " + nombres : "")
        )
      );

      const btns = el("div", "ej-btns");
      const bGo = el("button", "ej-go", "▶ Empezar");
      bGo.addEventListener("click", () => empezar(r));
      const bEd = el("button", "", "✏️ Editar");
      bEd.addEventListener("click", () => abrirEditorRutina(r.id));
      btns.append(bGo, bEd);

      card.appendChild(btns);
      listaRutinas.appendChild(card);
    });
  }

  function empezar(rutina) {
    if (sesion) {
      if (!confirm("Ya tienes un entrenamiento en curso. ¿Descartarlo y empezar uno nuevo?")) {
        return;
      }
    }
    detenerDescanso();
    sesion = {
      rutinaId: rutina ? rutina.id : null,
      nombre: rutina ? rutina.nombre : "Entrenamiento libre",
      inicio: Date.now(),
      ejercicios: []
    };
    if (rutina) {
      rutina.ejercicios.forEach(e => {
        sesion.ejercicios.push(
          crearEjercicioSesion(e.nombre, e.series, e.reps, e.peso, e.descanso)
        );
      });
    }
    guardarSesion();
    abrirSesion();
  }

  /* ---------- SESIÓN ---------- */

  function formatoReloj(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const mm = String(m).padStart(2, "0");
    const ss = String(s).padStart(2, "0");
    return h > 0 ? h + ":" + mm + ":" + ss : mm + ":" + ss;
  }

  function tickReloj() {
    if (!sesion) return;
    sesReloj.textContent = formatoReloj(Date.now() - sesion.inicio);
  }

  function detenerReloj() {
    if (relojTimer) {
      clearInterval(relojTimer);
      relojTimer = null;
    }
  }

  function abrirSesion() {
    mostrarVista("sesion");
    pintarSesion();
    tickReloj();
    detenerReloj();
    relojTimer = setInterval(tickReloj, 1000);
  }

  function pintarSesion() {
    sesLista.innerHTML = "";
    const s = sesion;
    if (!s) return;

    sesNombre.textContent = "💪 " + s.nombre;

    let total = 0;
    let hechas = 0;
    s.ejercicios.forEach(ej => {
      ej.series.forEach(se => {
        total++;
        if (se.hecha) hechas++;
      });
    });
    sesInfo.textContent = hechas + " de " + total + " series completadas";

    if (!s.ejercicios.length) {
      sesLista.appendChild(el("p", "vacio", "Agrega tu primer ejercicio 👇"));
      return;
    }

    s.ejercicios.forEach(ej => {
      const card = el("div", "ej-ejercicio");

      const cab = el("div", "ej-ej-cab");
      cab.appendChild(el("div", "ej-nombre", ej.nombre));
      const bQuitar = el("button", "", "🗑");
      bQuitar.addEventListener("click", () => {
        if (!confirm("¿Quitar «" + ej.nombre + "» de este entrenamiento?")) return;
        s.ejercicios = s.ejercicios.filter(x => x.id !== ej.id);
        guardarSesion();
        pintarSesion();
      });
      cab.appendChild(bQuitar);
      card.appendChild(cab);

      if (ej.objetivo) card.appendChild(el("div", "ej-meta", "Objetivo: " + ej.objetivo));

      const enc = el("div", "ej-serie-enc");
      enc.append(el("span", "", "#"), el("span", "", "Reps"), el("span", "", unidad), el("span", "", "✓"));
      card.appendChild(enc);

      ej.series.forEach((se, i) => {
        const fila = el("div", "ej-serie" + (se.hecha ? " hecha" : ""));

        const inR = document.createElement("input");
        inR.type = "number";
        inR.inputMode = "numeric";
        inR.min = "0";
        inR.placeholder = "reps";
        inR.value = se.reps;
        inR.addEventListener("input", () => {
          se.reps = inR.value;
          guardarSesion();
        });

        const inP = document.createElement("input");
        inP.type = "number";
        inP.inputMode = "decimal";
        inP.min = "0";
        inP.step = "any";
        inP.placeholder = unidad;
        inP.value = se.peso;
        inP.addEventListener("input", () => {
          se.peso = inP.value;
          guardarSesion();
        });

        const ck = el("button", "ej-check" + (se.hecha ? " hecho" : ""), se.hecha ? "✓" : "");
        ck.addEventListener("click", () => {
          se.hecha = !se.hecha;
          guardarSesion();
          pintarSesion();
          if (se.hecha) {
            iniciarDescanso(descansoDe(ej));
          } else {
            detenerDescanso();
          }
        });

        fila.append(el("span", "ej-serie-n", String(i + 1)), inR, inP, ck);
        card.appendChild(fila);
      });

      const btns = el("div", "ej-ej-btns");

      const bMas = el("button", "", "＋ Serie");
      bMas.addEventListener("click", () => {
        const ultima = ej.series[ej.series.length - 1];
        ej.series.push({
          reps: ultima ? ultima.reps : "",
          peso: ultima ? ultima.peso : "",
          hecha: false
        });
        guardarSesion();
        pintarSesion();
      });

      const bMenos = el("button", "", "− Serie");
      bMenos.addEventListener("click", () => {
        if (ej.series.length > 1) {
          ej.series.pop();
          guardarSesion();
          pintarSesion();
        }
      });

      const bDesc = el("button", "", "⏱ " + fmtDesc(descansoDe(ej)));
      bDesc.addEventListener("click", () => {
        const idx = OPCIONES_DESC.indexOf(descansoDe(ej));
        ej.descanso = OPCIONES_DESC[(idx + 1) % OPCIONES_DESC.length];
        guardarSesion();
        pintarSesion();
      });

      btns.append(bMas, bMenos, bDesc);
      card.appendChild(btns);

      sesLista.appendChild(card);
    });
  }

  function agregarEjercicioSesion() {
    if (!sesion) return;
    const nombre = sesNuevo.value.trim();
    if (!nombre) {
      sesNuevo.focus();
      return;
    }
    sesion.ejercicios.push(crearEjercicioSesion(nombre, 3, 0, 0, null));
    sesNuevo.value = "";
    guardarSesion();
    pintarSesion();
  }

  function terminar() {
    const s = sesion;
    if (!s) return;

    const ejercicios = [];
    const prs = [];
    let volumen = 0;
    let nSeries = 0;

    s.ejercicios.forEach(ej => {
      const hechas = ej.series
        .filter(x => x.hecha)
        .map(x => ({
          reps: parseInt(x.reps, 10) || 0,
          peso: parseFloat(x.peso) || 0
        }))
        .filter(x => x.reps > 0);
      if (!hechas.length) return;

      ejercicios.push({ nombre: ej.nombre, series: hechas });
      hechas.forEach(x => {
        volumen += x.reps * x.peso;
        nSeries++;
      });

      const prev = mejorPrevio(ej.nombre);
      const max = Math.max.apply(null, hechas.map(x => x.peso));
      if (prev > 0 && max > prev) prs.push({ nombre: ej.nombre, peso: max });
    });

    if (!ejercicios.length) {
      alert("Marca al menos una serie como hecha, con repeticiones, para guardar.");
      return;
    }

    const duracion = Math.max(1, Math.round((Date.now() - s.inicio) / 60000));
    volumen = Math.round(volumen);

    historial.push({
      id: Date.now(),
      fecha: hoyTexto(),
      nombre: s.nombre,
      duracion: duracion,
      volumen: volumen,
      ejercicios: ejercicios
    });
    guardarHistorial();

    sesion = null;
    guardarSesion();
    detenerReloj();
    detenerDescanso();

    finContenido.innerHTML = "";
    finContenido.appendChild(el("div", "ej-fin-linea", "⏱ Duración: " + duracion + " min"));
    finContenido.appendChild(el("div", "ej-fin-linea", "✅ Series completadas: " + nSeries));
    if (volumen > 0) {
      finContenido.appendChild(
        el("div", "ej-fin-linea", "🏋️ Volumen total: " + volumen.toLocaleString("es-GT") + " " + unidad)
      );
    }
    prs.forEach(p => {
      finContenido.appendChild(
        el("div", "ej-fin-pr", "🏆 Nuevo récord en " + p.nombre + ": " + num(p.peso) + " " + unidad)
      );
    });

    mostrarVista("fin");
  }

  function cancelarSesion() {
    if (!sesion) return;
    if (!confirm("¿Cancelar este entrenamiento? Se perderá lo que registraste.")) return;
    sesion = null;
    guardarSesion();
    detenerReloj();
    detenerDescanso();
    mostrarVista("principal");
    pintarPrincipal();
  }

  /* ---------- PROGRESO ---------- */

  function pintarProgreso() {
    const hoy = hoyTexto();
    const inicioSemana = inicioDeSemana(hoy);
    const mes = hoy.slice(0, 7);

    const estaSemana = historial.filter(h => inicioDeSemana(h.fecha) === inicioSemana).length;
    const esteMes = historial.filter(h => h.fecha.slice(0, 7) === mes).length;
    const minutos = historial.reduce((s, h) => s + h.duracion, 0);

    statsEl.innerHTML = "";
    [
      [String(estaSemana), "Esta semana"],
      [String(esteMes), "Este mes"],
      [String(historial.length), "Total entrenamientos"],
      [minutos >= 60 ? Math.floor(minutos / 60) + " h " + (minutos % 60) + " min" : minutos + " min", "Tiempo total"]
    ].forEach(par => {
      const c = el("div", "ej-stat");
      c.append(el("div", "ej-stat-num", par[0]), el("div", "ej-stat-et", par[1]));
      statsEl.appendChild(c);
    });

    graficaEl.innerHTML = "";
    const semanas = [];
    for (let i = 7; i >= 0; i--) semanas.push(restarDias(inicioSemana, i * 7));
    const conteo = semanas.map(sw => historial.filter(h => inicioDeSemana(h.fecha) === sw).length);
    const max = Math.max(1, Math.max.apply(null, conteo));

    semanas.forEach((sw, i) => {
      const col = el("div", "ej-col");
      col.appendChild(el("div", "ej-col-num", String(conteo[i])));
      const caja = el("div", "ej-barra-caja");
      const barra = el("div", "ej-barra");
      barra.style.height = Math.round((conteo[i] / max) * 100) + "%";
      caja.appendChild(barra);
      col.appendChild(caja);
      col.appendChild(el("div", "ej-col-et", sw.slice(8) + "/" + sw.slice(5, 7)));
      graficaEl.appendChild(col);
    });

    recordsEl.innerHTML = "";
    const mejores = {};
    historial.forEach(h => {
      h.ejercicios.forEach(e => {
        const clave = norm(e.nombre);
        e.series.forEach(s => {
          const actual = mejores[clave];
          const mejor =
            !actual ||
            s.peso > actual.peso ||
            (s.peso === actual.peso && s.reps > actual.reps);
          if (mejor) mejores[clave] = { nombre: e.nombre, peso: s.peso, reps: s.reps };
        });
      });
    });

    const lista = Object.keys(mejores)
      .map(k => mejores[k])
      .sort((a, b) => a.nombre.localeCompare(b.nombre))
      .slice(0, 15);

    if (!lista.length) {
      recordsEl.appendChild(el("p", "vacio", "Aquí aparecerán tus mejores marcas."));
    } else {
      lista.forEach(r => {
        const fila = el("div", "ej-record");
        fila.appendChild(el("span", "", r.nombre));
        fila.appendChild(
          el("span", "", r.peso > 0 ? num(r.peso) + " " + unidad + " × " + r.reps : r.reps + " reps")
        );
        recordsEl.appendChild(fila);
      });
    }

    historialEl.innerHTML = "";
    if (!historial.length) {
      historialEl.appendChild(el("p", "vacio", "Aún no has guardado entrenamientos."));
    } else {
      const orden = [...historial].sort((a, b) => {
        if (a.fecha !== b.fecha) return a.fecha < b.fecha ? 1 : -1;
        return b.id - a.id;
      });

      orden.slice(0, 30).forEach(h => {
        const card = el("div", "ej-hist");

        const cab = el("div", "ej-hist-cab");
        cab.appendChild(
          el("div", "ej-hist-titulo", formatearFecha(h.fecha) + " · " + h.nombre)
        );
        const bBorrar = el("button", "", "🗑");
        bBorrar.addEventListener("click", () => {
          if (!confirm("¿Borrar este entrenamiento del historial?")) return;
          historial = historial.filter(x => x.id !== h.id);
          guardarHistorial();
          pintarProgreso();
        });
        cab.appendChild(bBorrar);
        card.appendChild(cab);

        let meta = "⏱ " + h.duracion + " min";
        if (h.volumen > 0) meta += " · 🏋️ " + h.volumen.toLocaleString("es-GT") + " " + unidad;
        card.appendChild(el("div", "ej-meta", meta));

        h.ejercicios.forEach(e => {
          const texto = e.series
            .map(s => (s.peso > 0 ? s.reps + "×" + num(s.peso) : s.reps + " reps"))
            .join(", ");
          card.appendChild(el("div", "ej-hist-ej", e.nombre + ": " + texto));
        });

        historialEl.appendChild(card);
      });
    }

    descDefBtn.textContent =
      "Descanso predeterminado: " + fmtDesc(descansoDef) + " (toca para cambiar)";
    unidadBtn.textContent = "Unidad de peso: " + unidad + " (toca para cambiar)";
  }

  function pintarPrincipal() {
    pintarEntrenar();
    pintarProgreso();
  }

  /* ---------- EDITOR DE RUTINA ---------- */

  function agregarFilaEditor(e) {
    const fila = el("div", "ej-fila-ed");

    const nombre = document.createElement("input");
    nombre.type = "text";
    nombre.className = "ej-in-nombre";
    nombre.placeholder = "Ejercicio (ej: Press de banca)";
    nombre.value = e ? e.nombre : "";

    const nums = el("div", "ej-nums");

    const series = document.createElement("input");
    series.type = "number";
    series.className = "ej-in-series";
    series.min = "1";
    series.placeholder = "Series";
    series.value = e ? e.series : 3;

    const reps = document.createElement("input");
    reps.type = "number";
    reps.className = "ej-in-reps";
    reps.min = "0";
    reps.placeholder = "Reps";
    reps.value = e && e.reps > 0 ? e.reps : "";

    const peso = document.createElement("input");
    peso.type = "number";
    peso.className = "ej-in-peso";
    peso.min = "0";
    peso.step = "any";
    peso.placeholder = unidad;
    peso.value = e && e.peso > 0 ? e.peso : "";

    const borrar = el("button", "", "✕");
    borrar.type = "button";
    borrar.addEventListener("click", () => fila.remove());

    nums.append(series, reps, peso, borrar);

    const descFila = el("div", "ej-desc-fila");
    descFila.appendChild(el("span", "", "⏱ Descanso entre series (seg)"));
    const desc = document.createElement("input");
    desc.type = "number";
    desc.className = "ej-in-desc";
    desc.min = "0";
    desc.step = "5";
    desc.placeholder = String(descansoDef);
    desc.value = e && typeof e.descanso === "number" ? e.descanso : "";
    descFila.appendChild(desc);

    fila.append(nombre, nums, descFila);
    edFilas.appendChild(fila);
  }

  function abrirEditorRutina(id) {
    editandoR = id;
    edFilas.innerHTML = "";
    if (id === null) {
      edTitulo.textContent = "Nueva rutina";
      edNombre.value = "";
      agregarFilaEditor(null);
      edBorrar.classList.add("oculto");
    } else {
      const r = rutinas.find(x => x.id === id);
      if (!r) return;
      edTitulo.textContent = "Editar rutina";
      edNombre.value = r.nombre;
      r.ejercicios.forEach(e => agregarFilaEditor(e));
      if (!r.ejercicios.length) agregarFilaEditor(null);
      edBorrar.classList.remove("oculto");
    }
    editor.classList.remove("oculto");
    if (id === null) edNombre.focus();
  }

  function cerrarEditor() {
    editor.classList.add("oculto");
    editandoR = null;
  }

  function guardarRutina() {
    const nombre = edNombre.value.trim();
    if (!nombre) {
      edNombre.focus();
      return;
    }

    const ejercicios = [];
    edFilas.querySelectorAll(".ej-fila-ed").forEach(fila => {
      const n = fila.querySelector(".ej-in-nombre").value.trim();
      if (!n) return;
      const series = parseInt(fila.querySelector(".ej-in-series").value, 10);
      const reps = parseInt(fila.querySelector(".ej-in-reps").value, 10);
      const peso = parseFloat(fila.querySelector(".ej-in-peso").value);
      const desc = parseInt(fila.querySelector(".ej-in-desc").value, 10);
      ejercicios.push({
        nombre: n,
        series: series > 0 ? series : 3,
        reps: reps > 0 ? reps : 0,
        peso: peso > 0 ? peso : 0,
        descanso: !isNaN(desc) && desc >= 0 ? desc : null
      });
    });

    if (!ejercicios.length) {
      alert("Agrega al menos un ejercicio con nombre.");
      return;
    }

    if (editandoR === null) {
      rutinas.push({ id: Date.now(), nombre: nombre, ejercicios: ejercicios });
    } else {
      const r = rutinas.find(x => x.id === editandoR);
      if (r) {
        r.nombre = nombre;
        r.ejercicios = ejercicios;
      }
    }

    guardarRutinas();
    cerrarEditor();
    pintarEntrenar();
  }

  function borrarRutina() {
    if (editandoR === null) return;
    if (!confirm("¿Borrar esta rutina? Tu historial de entrenamientos se conserva.")) return;
    rutinas = rutinas.filter(x => x.id !== editandoR);
    guardarRutinas();
    cerrarEditor();
    pintarEntrenar();
  }

  /* ---------- EVENTOS ---------- */

  tabs.forEach(b => {
    b.addEventListener("click", () => {
      const esEntrenar = b.dataset.tab === "entrenar";
      tabs.forEach(x => x.classList.toggle("activo", x === b));
      tabEntrenar.classList.toggle("oculto", !esEntrenar);
      tabProgreso.classList.toggle("oculto", esEntrenar);
      if (esEntrenar) {
        pintarEntrenar();
      } else {
        pintarProgreso();
      }
    });
  });

  $("ej-continuar").addEventListener("click", abrirSesion);
  $("ej-libre").addEventListener("click", () => empezar(null));
  $("ej-nueva-rutina").addEventListener("click", () => abrirEditorRutina(null));

  $("ej-ses-agregar").addEventListener("click", agregarEjercicioSesion);
  sesNuevo.addEventListener("keydown", e => {
    if (e.key === "Enter") agregarEjercicioSesion();
  });
  $("ej-terminar").addEventListener("click", terminar);
  $("ej-cancelar-ses").addEventListener("click", cancelarSesion);

  $("ej-desc-menos").addEventListener("click", () => ajustarDescanso(-15));
  $("ej-desc-mas").addEventListener("click", () => ajustarDescanso(15));
  $("ej-desc-saltar").addEventListener("click", detenerDescanso);

  $("ej-fin-listo").addEventListener("click", () => {
    mostrarVista("principal");
    pintarPrincipal();
  });

  $("ej-ed-agregar").addEventListener("click", () => agregarFilaEditor(null));
  $("ej-ed-cancelar").addEventListener("click", cerrarEditor);
  $("ej-ed-guardar").addEventListener("click", guardarRutina);
  edBorrar.addEventListener("click", borrarRutina);

  unidadBtn.addEventListener("click", () => {
    unidad = unidad === "lb" ? "kg" : "lb";
    localStorage.setItem("ejercicio_unidad", unidad);
    pintarProgreso();
  });

  descDefBtn.addEventListener("click", () => {
    const idx = OPCIONES_DEF.indexOf(descansoDef);
    descansoDef = OPCIONES_DEF[(idx + 1) % OPCIONES_DEF.length];
    localStorage.setItem("ejercicio_descanso", String(descansoDef));
    pintarProgreso();
  });

  cargar();
  pintarPrincipal();

  if (sesion) {
    abrirSesion();
  } else {
    mostrarVista("principal");
  }
})();
