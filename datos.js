const Datos = (function () {
  function leer(clave, def) {
    try {
      const d = JSON.parse(localStorage.getItem(clave));
      return d === null || d === undefined ? def : d;
    } catch (e) {
      return def;
    }
  }

  function perfil() {
    const p = leer("ajustes_perfil", {});
    return {
      nombre: p && typeof p.nombre === "string" ? p.nombre : "",
      avatar: p && typeof p.avatar === "string" ? p.avatar : ""
    };
  }

  function guardarPerfil(p) {
    localStorage.setItem("ajustes_perfil", JSON.stringify(p));
  }

  function diasEnMes(y, m) {
    return new Date(y, m + 1, 0).getDate();
  }

  function inicioSemana(f) {
    return restarDias(f, (aFecha(f).getDay() + 6) % 7);
  }

  /* ---------- Tareas ---------- */

  function listaTareas() {
    const d = leer("tareas", []);
    const hoy = hoyTexto();
    if (!Array.isArray(d)) return [];
    return d
      .filter(t => t && typeof t === "object")
      .map(t => ({
        id: t.id,
        titulo: t.titulo || "",
        hecha: !!t.hecha,
        fecha: t.fecha || "",
        repite: t.repite || "no",
        inicio: t.inicio || hoy,
        completadas: Array.isArray(t.completadas) ? t.completadas : []
      }));
  }

  function tocaHoy(t, hoy) {
    if (t.repite === "alterna") return diasEntre(t.inicio, hoy) % 2 === 0;
    return true;
  }

  function resumenTareas() {
    const hoy = hoyTexto();
    let pendientes = 0;
    let totalDia = 0;
    let hechasDia = 0;

    listaTareas().forEach(t => {
      if (t.repite !== "no") {
        if (!tocaHoy(t, hoy)) return;
        totalDia++;
        if (t.completadas.includes(hoy)) {
          hechasDia++;
        } else {
          pendientes++;
        }
      } else if (!t.hecha) {
        pendientes++;
        if (t.fecha && t.fecha <= hoy) totalDia++;
      } else if (t.fecha === hoy) {
        totalDia++;
        hechasDia++;
      }
    });

    return { pendientes: pendientes, totalDia: totalDia, hechasDia: hechasDia };
  }

  /* ---------- Hábitos y metas ---------- */

  function listaHabitos() {
    const d = leer("habitos", []);
    if (!Array.isArray(d)) return [];
    return d
      .filter(h => h && typeof h === "object")
      .map(h => ({
        id: h.id,
        nombre: h.nombre || "",
        dias: Array.isArray(h.dias) && h.dias.length ? h.dias : [0, 1, 2, 3, 4, 5, 6],
        completadas: Array.isArray(h.completadas) ? h.completadas : []
      }));
  }

  function resumenHabitos() {
    const hoy = hoyTexto();
    const dia = aFecha(hoy).getDay();
    let programados = 0;
    let hechos = 0;
    listaHabitos().forEach(h => {
      if (!h.dias.includes(dia)) return;
      programados++;
      if (h.completadas.includes(hoy)) hechos++;
    });
    return { programados: programados, hechos: hechos };
  }

  function metaPrincipal() {
    const d = leer("metas", []);
    if (!Array.isArray(d)) return null;
    const lista = d
      .filter(m => m && m.objetivo > 0 && (m.actual || 0) < m.objetivo)
      .map(m => ({
        id: m.id || 0,
        titulo: m.titulo || "",
        fecha: m.fecha || "",
        pct: Math.min(100, Math.round(((m.actual || 0) / m.objetivo) * 100))
      }));
    if (!lista.length) return null;
    lista.sort((a, b) => {
      if (a.fecha && b.fecha) return a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0;
      if (a.fecha) return -1;
      if (b.fecha) return 1;
      return a.id - b.id;
    });
    return lista[0];
  }

  /* ---------- Calendario ---------- */

  function listaEventos() {
    const d = leer("calendario_eventos", []);
    if (!Array.isArray(d)) return [];
    return d
      .filter(e => e && typeof e === "object" && e.fecha)
      .map(e => ({
        id: e.id,
        titulo: e.titulo || "",
        fecha: e.fecha,
        hora: e.hora || "",
        repite: e.repite || "no"
      }));
  }

  function ocurre(ev, fecha) {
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

  function eventosEnRango(dias) {
    const hoy = hoyTexto();
    const evs = listaEventos();
    const lista = [];
    for (let i = 0; i <= dias; i++) {
      const dia = restarDias(hoy, -i);
      evs
        .filter(ev => ocurre(ev, dia))
        .sort((a, b) => (a.hora < b.hora ? -1 : a.hora > b.hora ? 1 : 0))
        .forEach(ev => lista.push({ fecha: dia, ev: ev }));
    }
    return lista;
  }

  function proximosEventos(max, dias) {
    return eventosEnRango(dias).slice(0, max);
  }

  /* ---------- Dinero ---------- */

  function totalAhorro() {
    const d = leer("ahorro_metas", []);
    let s = 0;
    if (Array.isArray(d)) {
      d.forEach(a => {
        if (a && Array.isArray(a.movimientos)) {
          a.movimientos.forEach(m => {
            if (m && typeof m.monto === "number") s += m.monto;
          });
        }
      });
    }
    return Math.round(s * 100) / 100;
  }

  function gastoComprasMes() {
    const mes = hoyTexto().slice(0, 7);
    const d = leer("compras_inventario", []);
    let s = 0;
    if (Array.isArray(d)) {
      d.forEach(i => {
        if (i && i.fechaCompra && i.fechaCompra.slice(0, 7) === mes) {
          s += (i.cantidad > 0 ? i.cantidad : 1) * (i.precio > 0 ? i.precio : 0);
        }
      });
    }
    return Math.round(s * 100) / 100;
  }

  /* ---------- Estudio, ejercicio y enfoque ---------- */

  function minutosEstudio(dias) {
    const hoy = hoyTexto();
    const d = leer("estudio_materias", []);
    let s = 0;
    if (Array.isArray(d)) {
      d.forEach(m => {
        if (m && Array.isArray(m.tiempo)) {
          m.tiempo.forEach(t => {
            if (!t || !t.fecha) return;
            const diff = diasEntre(t.fecha, hoy);
            if (diff >= 0 && diff < dias) s += t.min > 0 ? t.min : 0;
          });
        }
      });
    }
    return s;
  }

  function entrenosSemana() {
    const ini = inicioSemana(hoyTexto());
    const d = leer("ejercicio_historial", []);
    if (!Array.isArray(d)) return 0;
    return d.filter(h => h && h.fecha && inicioSemana(h.fecha) === ini).length;
  }

  function pomodoroHoy() {
    const s = leer("pomodoro_stats", null);
    if (s && s.fecha === hoyTexto()) {
      return { sesiones: s.sesiones || 0, minutos: s.minutos || 0 };
    }
    return { sesiones: 0, minutos: 0 };
  }

  /* ---------- Productividad del día ---------- */

  function productividad() {
    const t = resumenTareas();
    const h = resumenHabitos();
    const total = t.totalDia + h.programados;
    const hechas = t.hechasDia + h.hechos;
    return {
      total: total,
      hechas: hechas,
      pct: total ? Math.round((hechas / total) * 100) : null
    };
  }

  return {
    leer: leer,
    perfil: perfil,
    guardarPerfil: guardarPerfil,
    resumenTareas: resumenTareas,
    resumenHabitos: resumenHabitos,
    metaPrincipal: metaPrincipal,
    eventosEnRango: eventosEnRango,
    proximosEventos: proximosEventos,
    totalAhorro: totalAhorro,
    gastoComprasMes: gastoComprasMes,
    minutosEstudio: minutosEstudio,
    entrenosSemana: entrenosSemana,
    pomodoroHoy: pomodoroHoy,
    productividad: productividad
  };
})();
