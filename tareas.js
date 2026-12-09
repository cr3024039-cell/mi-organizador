(function () {
  let tareas = [];
  let filtro = "todas";
  let editandoId = null;

  const inputTitulo = document.getElementById("titulo");
  const selPrioridad = document.getElementById("prioridad");
  const inputFecha = document.getElementById("fecha");
  const selRepite = document.getElementById("repite");
  const inputHora = document.getElementById("hora");
  const btnAgregar = document.getElementById("btnAgregar");
  const lista = document.getElementById("lista");
  const contador = document.getElementById("contador");
  const progreso = document.getElementById("progreso");
  const botonesFiltro = document.querySelectorAll(".filtro");

  const editor = document.getElementById("editor");
  const editTitulo = document.getElementById("editTitulo");
  const editPrioridad = document.getElementById("editPrioridad");
  const editFecha = document.getElementById("editFecha");
  const editFechaBox = document.getElementById("editFechaBox");
  const editHora = document.getElementById("editHora");
  const btnCancelar = document.getElementById("btnCancelar");
  const btnGuardarEdicion = document.getElementById("btnGuardarEdicion");

  const ORDEN = { alta: 0, media: 1, baja: 2 };
  const NOMBRE = { alta: "Alta", media: "Media", baja: "Baja" };
  const REPITE = { diaria: "Todos los días", alterna: "Día por medio" };
  const LIMITE_ID_NOTIS = 1000000000;

  const Notis =
    window.Capacitor && window.Capacitor.Plugins
      ? window.Capacitor.Plugins.LocalNotifications
      : null;

  function esRecurrente(t) {
    return t.repite !== "no";
  }

  function toca(t, dia) {
    if (t.repite === "alterna") return diasEntre(t.inicio, dia) % 2 === 0;
    return true;
  }

  function hechaHoy(t, hoy) {
    return esRecurrente(t) ? t.completadas.includes(hoy) : t.hecha;
  }

  function pendiente(t, hoy) {
    return toca(t, hoy) && !hechaHoy(t, hoy);
  }

  function racha(t, hoy) {
    const paso = t.repite === "alterna" ? 2 : 1;
    let d = hoy;
    if (!toca(t, hoy)) {
      d = restarDias(hoy, 1);
    } else if (!t.completadas.includes(hoy)) {
      d = restarDias(hoy, paso);
    }
    let n = 0;
    while (t.completadas.includes(d)) {
      n++;
      d = restarDias(d, paso);
    }
    return n;
  }

  async function reprogramar() {
    if (!Notis) return;
    try {
      const permiso = await Notis.requestPermissions();
      if (permiso.display !== "granted") return;

      const pend = await Notis.getPending();
      const propias = pend.notifications.filter(n => n.id < LIMITE_ID_NOTIS);
      if (propias.length) {
        await Notis.cancel({
          notifications: propias.map(n => ({ id: n.id }))
        });
      }

      const nuevas = [];
      const ahora = new Date();
      const hoy = hoyTexto();

      tareas.forEach(t => {
        if (!t.hora) return;
        const partes = t.hora.split(":");
        const h = +partes[0];
        const m = +partes[1];
        const base = (t.id % 1000000) * 1000;
        const cuerpo = "Es hora de: " + t.titulo;

        if (t.repite === "diaria") {
          nuevas.push({
            id: base,
            title: "Recordatorio",
            body: cuerpo,
            schedule: { on: { hour: h, minute: m }, allowWhileIdle: true }
          });
        } else if (t.repite === "alterna") {
          for (let i = 0; i < 30; i++) {
            const dia = restarDias(hoy, -i);
            if (!toca(t, dia)) continue;
            const cuando = aFecha(dia);
            cuando.setHours(h, m, 0, 0);
            if (cuando > ahora) {
              nuevas.push({
                id: base + i,
                title: "Recordatorio",
                body: cuerpo,
                schedule: { at: cuando, allowWhileIdle: true }
              });
            }
          }
        } else {
          if (t.hecha) return;
          const cuando = aFecha(t.fecha || hoy);
          cuando.setHours(h, m, 0, 0);
          if (cuando > ahora) {
            nuevas.push({
              id: base,
              title: "Recordatorio",
              body: cuerpo,
              schedule: { at: cuando, allowWhileIdle: true }
            });
          }
        }
      });

      if (nuevas.length) {
        await Notis.schedule({ notifications: nuevas });
      }
    } catch (e) {
      console.log("No se pudieron programar los recordatorios", e);
    }
  }

  function cargar() {
    try {
      const guardado = localStorage.getItem("tareas");
      const datos = guardado ? JSON.parse(guardado) : [];
      const hoy = hoyTexto();
      tareas = datos.map(t => ({
        id: t.id,
        titulo: t.titulo,
        hecha: !!t.hecha,
        prioridad: t.prioridad || "media",
        fecha: t.fecha || "",
        repite: t.repite || "no",
        inicio: t.inicio || hoy,
        completadas: t.completadas || [],
        hora: t.hora || ""
      }));
    } catch (e) {
      tareas = [];
    }
  }

  function guardar() {
    localStorage.setItem("tareas", JSON.stringify(tareas));
    reprogramar();
  }

  function agregar() {
    const titulo = inputTitulo.value.trim();
    if (!titulo) return;
    tareas.push({
      id: Date.now(),
      titulo: titulo,
      hecha: false,
      prioridad: selPrioridad.value,
      fecha: selRepite.value === "no" ? inputFecha.value : "",
      repite: selRepite.value,
      inicio: hoyTexto(),
      completadas: [],
      hora: inputHora.value
    });
    inputTitulo.value = "";
    inputFecha.value = "";
    inputHora.value = "";
    selPrioridad.value = "media";
    selRepite.value = "no";
    guardar();
    mostrar();
  }

  function completar(id) {
    const tarea = tareas.find(t => t.id === id);
    if (!tarea) return;
    const hoy = hoyTexto();
    if (esRecurrente(tarea)) {
      if (!toca(tarea, hoy)) return;
      const i = tarea.completadas.indexOf(hoy);
      if (i >= 0) {
        tarea.completadas.splice(i, 1);
      } else {
        tarea.completadas.push(hoy);
      }
    } else {
      tarea.hecha = !tarea.hecha;
    }
    guardar();
    mostrar();
  }

  function borrar(id) {
    if (!confirm("¿Borrar esta tarea?")) return;
    tareas = tareas.filter(t => t.id !== id);
    guardar();
    mostrar();
  }

  function abrirEditor(id) {
    const t = tareas.find(x => x.id === id);
    if (!t) return;
    editandoId = id;
    editTitulo.value = t.titulo;
    editPrioridad.value = t.prioridad;
    editFecha.value = t.fecha;
    editHora.value = t.hora;
    editFechaBox.classList.toggle("oculto", esRecurrente(t));
    editor.classList.remove("oculto");
    editTitulo.focus();
  }

  function cerrarEditor() {
    editor.classList.add("oculto");
    editandoId = null;
  }

  function guardarEdicion() {
    const t = tareas.find(x => x.id === editandoId);
    if (!t) {
      cerrarEditor();
      return;
    }
    const titulo = editTitulo.value.trim();
    if (!titulo) {
      editTitulo.focus();
      return;
    }
    t.titulo = titulo;
    t.prioridad = editPrioridad.value;
    t.hora = editHora.value;
    if (!esRecurrente(t)) t.fecha = editFecha.value;
    guardar();
    cerrarEditor();
    mostrar();
  }

  function actualizarResumen(hoy) {
    const deHoy = tareas.filter(t => toca(t, hoy));
    const hechas = deHoy.filter(t => hechaHoy(t, hoy)).length;
    const pend = deHoy.length - hechas;

    if (deHoy.length === 0) {
      contador.textContent = "Sin tareas";
      progreso.style.width = "0%";
      return;
    }

    if (pend === 0) {
      contador.textContent = "🎉 ¡Todo completado!";
    } else {
      contador.textContent =
        pend + (pend === 1 ? " pendiente" : " pendientes") +
        " · " + hechas + " de " + deHoy.length + " hechas";
    }
    progreso.style.width = Math.round((hechas / deHoy.length) * 100) + "%";
  }

  function mostrar() {
    lista.innerHTML = "";
    const hoy = hoyTexto();

    actualizarResumen(hoy);

    const ordenadas = [...tareas].sort((a, b) => {
      const pa = pendiente(a, hoy);
      const pb = pendiente(b, hoy);
      if (pa !== pb) return pa ? -1 : 1;
      return ORDEN[a.prioridad] - ORDEN[b.prioridad];
    });

    const visibles = ordenadas.filter(t => {
      if (filtro === "pendientes") return pendiente(t, hoy);
      if (filtro === "hechas") return hechaHoy(t, hoy);
      return true;
    });

    if (visibles.length === 0) {
      const vacio = document.createElement("p");
      vacio.className = "vacio";
      if (filtro === "pendientes") {
        vacio.textContent = "¡No tienes tareas pendientes! 🎉";
      } else if (filtro === "hechas") {
        vacio.textContent = "Aún no has completado tareas hoy.";
      } else {
        vacio.textContent = "No tienes tareas. Agrega la primera 👆";
      }
      lista.appendChild(vacio);
      return;
    }

    visibles.forEach(t => {
      const li = document.createElement("li");
      li.classList.add(t.prioridad);

      const hecha = hechaHoy(t, hoy);
      const descansa = esRecurrente(t) && !toca(t, hoy);
      if (hecha) li.classList.add("hecha");
      if (descansa) li.classList.add("descanso");

      const check = document.createElement("input");
      check.type = "checkbox";
      check.checked = hecha;
      check.disabled = descansa;
      check.addEventListener("change", () => completar(t.id));

      const info = document.createElement("div");
      info.className = "info";
      info.addEventListener("click", () => abrirEditor(t.id));

      const titulo = document.createElement("span");
      titulo.textContent = t.titulo;

      const meta = document.createElement("small");
      meta.className = "meta";
      let detalle = "Prioridad " + NOMBRE[t.prioridad];

      if (esRecurrente(t)) {
        detalle += " · 🔁 " + REPITE[t.repite];
        if (descansa) detalle += " · Hoy descansa";
        const r = racha(t, hoy);
        if (r > 0) detalle += " · 🔥 Racha: " + r;
      } else {
        if (t.fecha) detalle += " · 📅 " + formatearFecha(t.fecha);
        if (!t.hecha && t.fecha && t.fecha < hoy) {
          detalle += " · ¡Vencida!";
          meta.classList.add("vencida");
        }
      }
      if (t.hora) detalle += " · ⏰ " + t.hora;
      meta.textContent = detalle;

      info.append(titulo, meta);

      const btnEditar = document.createElement("button");
      btnEditar.className = "editar";
      btnEditar.textContent = "✏️";
      btnEditar.addEventListener("click", () => abrirEditor(t.id));

      const btn = document.createElement("button");
      btn.className = "borrar";
      btn.textContent = "🗑";
      btn.addEventListener("click", () => borrar(t.id));

      li.append(check, info, btnEditar, btn);
      lista.appendChild(li);
    });
  }

  botonesFiltro.forEach(b => {
    b.addEventListener("click", () => {
      filtro = b.dataset.filtro;
      botonesFiltro.forEach(x => x.classList.toggle("activo", x === b));
      mostrar();
    });
  });

  btnAgregar.addEventListener("click", agregar);
  inputTitulo.addEventListener("keydown", e => {
    if (e.key === "Enter") agregar();
  });

  btnCancelar.addEventListener("click", cerrarEditor);
  btnGuardarEdicion.addEventListener("click", guardarEdicion);
  editor.addEventListener("click", e => {
    if (e.target === editor) cerrarEditor();
  });

  cargar();
  mostrar();
  repro
