(function () {
  const seccion = document.getElementById("modulo-estadisticas");
  seccion.innerHTML = '<div id="st-raiz"></div>';

  const LETRAS = ["D", "L", "M", "X", "J", "V", "S"];
  let contadorSvg = 0;

  function anillo(pct) {
    contadorSvg++;
    const id = "gSt" + contadorSvg;
    const c = 2 * Math.PI * 46;
    const off = c * (1 - (pct || 0) / 100);
    return (
      '<svg viewBox="0 0 120 120"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#34d399"/><stop offset="50%" stop-color="#3b82f6"/>' +
      '<stop offset="100%" stop-color="#8b5cf6"/></linearGradient></defs>' +
      '<circle class="an-fondo" cx="60" cy="60" r="46"/>' +
      '<circle class="an-barra" cx="60" cy="60" r="46" transform="rotate(-90 60 60)" ' +
      'stroke="url(#' + id + ')" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + off.toFixed(2) + '"/></svg>'
    );
  }

  function lista(clave) {
    const d = Datos.leer(clave, []);
    return Array.isArray(d) ? d.filter(x => x && typeof x === "object") : [];
  }

  function compacto(min) {
    if (!min) return "0";
    if (min >= 60) return Math.round(min / 6) / 10 + "h";
    return min + "m";
  }

  function inicioSemana(f) {
    return restarDias(f, (aFecha(f).getDay() + 6) % 7);
  }

  function creada(h) {
    return typeof h.id === "number" && h.id > 1e12 ? textoFecha(new Date(h.id)) : "0000-00-00";
  }

  function cumplimiento(d, habitos, tareasRec) {
    let total = 0;
    let hechos = 0;
    const dow = aFecha(d).getDay();

    habitos.forEach(h => {
      if (d < creada(h)) return;
      const dias = Array.isArray(h.dias) && h.dias.length ? h.dias : [0, 1, 2, 3, 4, 5, 6];
      if (!dias.includes(dow)) return;
      total++;
      if (Array.isArray(h.completadas) && h.completadas.includes(d)) hechos++;
    });

    tareasRec.forEach(t => {
      const inicio = t.inicio || d;
      if (d < inicio) return;
      if (t.repite === "alterna" && diasEntre(inicio, d) % 2 !== 0) return;
      total++;
      if (Array.isArray(t.completadas) && t.completadas.includes(d)) hechos++;
    });

    return {
      total: total,
      hechos: hechos,
      pct: total ? Math.round((hechos / total) * 100) : null
    };
  }

  function racha(h, hoy) {
    const dias = Array.isArray(h.dias) && h.dias.length ? h.dias : [0, 1, 2, 3, 4, 5, 6];
    const hecho = new Set(Array.isArray(h.completadas) ? h.completadas : []);
    let d = hoy;
    let n = 0;
    for (let i = 0; i < 3650; i++) {
      if (dias.includes(aFecha(d).getDay())) {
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

  function tarjeta(titulo, sub) {
    const c = crear("div", "st-card");
    c.appendChild(crear("h3", "st-titulo", titulo));
    if (sub) c.appendChild(crear("div", "st-sub", sub));
    return c;
  }

  function fila(a, b) {
    const f = crear("div", "st-fila");
    f.append(crear("span", "", a), crear("span", "", b));
    return f;
  }

  function grafica(items, maximo) {
    const max = maximo || Math.max(1, Math.max.apply(null, items.map(i => i.valor)));
    const cont = crear("div", "st-grafica");
    items.forEach(i => {
      const col = crear("div", "st-col");
      col.appendChild(crear("div", "st-val", i.texto));
      const caja = crear("div", "st-caja");
      const barra = crear("div", "st-barra" + (i.vacio ? " vacia" : ""));
      barra.style.height = Math.max(4, Math.round((i.valor / max) * 100)) + "%";
      caja.appendChild(barra);
      col.appendChild(caja);
      col.appendChild(crear("div", "st-et", i.etiqueta));
      cont.appendChild(col);
    });
    return cont;
  }

  function pintar() {
    const raiz = document.getElementById("st-raiz");
    if (!raiz) return;
    raiz.innerHTML = "";

    const hoy = hoyTexto();
    const habitos = lista("habitos");
    const tareasRec = lista("tareas").filter(t => t.repite && t.repite !== "no");

    /* ----- Hoy ----- */
    const prod = Datos.productividad();
    const tareasR = Datos.resumenTareas();
    const habR = Datos.resumenHabitos();
    const pomo = Datos.pomodoroHoy();

    const pc = crear("div", "ini-progreso");
    const an = crear("div", "ini-anillo");
    an.innerHTML = anillo(prod.pct);
    an.appendChild(crear("div", "ini-anillo-num", prod.pct === null ? "—" : prod.pct + "%"));
    const info = crear("div", "ini-prog-info");
    info.appendChild(crear("div", "ini-prog-t", "Tu día de hoy"));
    info.appendChild(
      crear(
        "div",
        "ini-prog-s",
        prod.total === 0
          ? "Aún no tienes actividades para hoy"
          : prod.hechas + " de " + prod.total + " actividades completadas"
      )
    );
    pc.append(an, info);
    raiz.appendChild(pc);

    const chips = crear("div", "st-chips");
    [
      [String(tareasR.pendientes), "Tareas pendientes"],
      [habR.programados ? habR.hechos + "/" + habR.programados : "0", "Hábitos de hoy"],
      [pomo.minutos + " min", "Enfoque hoy"]
    ].forEach(c => {
      const e = crear("div", "st-chip");
      e.append(crear("div", "v", c[0]), crear("div", "e", c[1]));
      chips.appendChild(e);
    });
    raiz.appendChild(chips);

    /* ----- Cumplimiento 7 días ----- */
    const c1 = tarjeta("📈 Cumplimiento, últimos 7 días", "Hábitos y tareas que se repiten");
    const dias7 = [];
    for (let i = 6; i >= 0; i--) {
      const d = restarDias(hoy, i);
      const c = cumplimiento(d, habitos, tareasRec);
      dias7.push({
        etiqueta: LETRAS[aFecha(d).getDay()],
        valor: c.pct === null ? 0 : c.pct,
        texto: c.pct === null ? "–" : c.pct + "%",
        vacio: c.pct === null
      });
    }
    c1.appendChild(grafica(dias7, 100));
    raiz.appendChild(c1);

    /* ----- Hábitos ----- */
    const c2 = tarjeta("🔥 Hábitos", "Tus rachas actuales");
    const rachas = habitos
      .map(h => ({ nombre: (h.icono || "⭐") + " " + (h.nombre || ""), n: racha(h, hoy) }))
      .filter(x => x.n > 0)
      .sort((a, b) => b.n - a.n)
      .slice(0, 5);

    if (!habitos.length) {
      c2.appendChild(crear("div", "st-vacio", "Aún no tienes hábitos."));
    } else {
      if (!rachas.length) {
        c2.appendChild(crear("div", "st-vacio", "Completa un hábito hoy para empezar una racha."));
      } else {
        rachas.forEach(r => {
          c2.appendChild(fila(r.nombre, "🔥 " + r.n + (r.n === 1 ? " día" : " días")));
        });
      }
      let tot = 0;
      let hec = 0;
      for (let i = 0; i < 30; i++) {
        const c = cumplimiento(restarDias(hoy, i), habitos, tareasRec);
        tot += c.total;
        hec += c.hechos;
      }
      if (tot) c2.appendChild(fila("Cumplimiento de 30 días", Math.round((hec / tot) * 100) + "%"));
    }
    raiz.appendChild(c2);

    /* ----- Estudio ----- */
    const materias = lista("estudio_materias");
    const c3 = tarjeta("📚 Estudio", "Minutos estudiados por día");
    const est7 = [];
    let total7 = 0;
    for (let i = 6; i >= 0; i--) {
      const d = restarDias(hoy, i);
      let min = 0;
      materias.forEach(m => {
        if (!Array.isArray(m.tiempo)) return;
        m.tiempo.forEach(t => {
          if (t && t.fecha === d) min += t.min > 0 ? t.min : 0;
        });
      });
      total7 += min;
      est7.push({
        etiqueta: LETRAS[aFecha(d).getDay()],
        valor: min,
        texto: compacto(min),
        vacio: min === 0
      });
    }
    c3.appendChild(grafica(est7));
    c3.appendChild(fila("Total de 7 días", fmtMin(total7)));

    materias
      .map(m => {
        let min = 0;
        if (Array.isArray(m.tiempo)) {
          m.tiempo.forEach(t => {
            if (!t || !t.fecha) return;
            const diff = diasEntre(t.fecha, hoy);
            if (diff >= 0 && diff < 7) min += t.min > 0 ? t.min : 0;
          });
        }
        return { nombre: (m.icono || "📘") + " " + (m.nombre || ""), min: min };
      })
      .filter(x => x.min > 0)
      .sort((a, b) => b.min - a.min)
      .slice(0, 5)
      .forEach(x => c3.appendChild(fila(x.nombre, fmtMin(x.min))));
    raiz.appendChild(c3);

    /* ----- Ejercicio ----- */
    const hist = lista("ejercicio_historial").filter(h => h.fecha);
    const c4 = tarjeta("💪 Ejercicio", "Entrenamientos por semana");
    const ini = inicioSemana(hoy);
    const semanas = [];
    for (let i = 7; i >= 0; i--) semanas.push(restarDias(ini, i * 7));
    c4.appendChild(
      grafica(
        semanas.map(sw => {
          const n = hist.filter(h => inicioSemana(h.fecha) === sw).length;
          return {
            etiqueta: sw.slice(8) + "/" + sw.slice(5, 7),
            valor: n,
            texto: String(n),
            vacio: n === 0
          };
        })
      )
    );
    const minTotal = hist.reduce((s, h) => s + (h.duracion > 0 ? h.duracion : 0), 0);
    c4.appendChild(fila("Entrenamientos guardados", String(hist.length)));
    c4.appendChild(fila("Tiempo total", fmtMin(minTotal)));
    raiz.appendChild(c4);

    /* ----- Compras ----- */
    const inv = lista("compras_inventario");
    const c5 = tarjeta("🛒 Compras", "Gasto por mes, según tu inventario");
    const ahora = new Date();
    const meses = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
      meses.push({
        clave: textoFecha(d).slice(0, 7),
        etiqueta: d.toLocaleDateString("es-GT", { month: "short" }).replace(".", "")
      });
    }
    c5.appendChild(
      grafica(
        meses.map(m => {
          let v = 0;
          inv.forEach(i => {
            if (i.fechaCompra && i.fechaCompra.slice(0, 7) === m.clave) {
              v += (i.cantidad > 0 ? i.cantidad : 1) * (i.precio > 0 ? i.precio : 0);
            }
          });
          return {
            etiqueta: m.etiqueta,
            valor: v,
            texto: v ? "Q" + Math.round(v) : "–",
            vacio: v === 0
          };
        })
      )
    );
    c5.appendChild(fila("Este mes", fmtQ(Datos.gastoComprasMes())));
    raiz.appendChild(c5);

    /* ----- Ahorro ----- */
    const ahorros = lista("ahorro_metas");
    const c6 = tarjeta("🐷 Ahorro", "Progreso de tus alcancías");
    if (!ahorros.length) {
      c6.appendChild(crear("div", "st-vacio", "Aún no tienes alcancías."));
    } else {
      ahorros.forEach(a => {
        const actual = Array.isArray(a.movimientos)
          ? Math.round(a.movimientos.reduce((s, m) => s + (typeof m.monto === "number" ? m.monto : 0), 0) * 100) / 100
          : 0;
        const bloque = crear("div", "st-prog");
        const cab = crear("div", "st-prog-cab");
        cab.append(
          crear("span", "", (a.icono || "🐷") + " " + (a.nombre || "")),
          crear("span", "", a.objetivo > 0 ? fmtQ(actual) + " de " + fmtQ(a.objetivo) : fmtQ(actual))
        );
        bloque.appendChild(cab);
        if (a.objetivo > 0) {
          const barra = crear("div", "st-prog-barra");
          const rell = crear("div");
          rell.style.width = Math.min(100, Math.round((actual / a.objetivo) * 100)) + "%";
          barra.appendChild(rell);
          bloque.appendChild(barra);
        }
        c6.appendChild(bloque);
      });
      c6.appendChild(fila("Total ahorrado", fmtQ(Datos.totalAhorro())));
    }
    raiz.appendChild(c6);
  }

  window.refrescar_estadisticas = pintar;
  pintar();
})();
