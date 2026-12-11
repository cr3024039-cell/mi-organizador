(function () {
  const FRASES = [
    "¡Tú puedes lograrlo! 💪",
    "Pequeños pasos, grandes resultados 🌱",
    "Hoy es un buen día para avanzar 🚀",
    "La constancia vence al talento 🔥",
    "Un hábito a la vez ✨",
    "Enfócate en el progreso, no en la perfección 🎯",
    "Descansar también es avanzar 🌙"
  ];

  let contadorSvg = 0;

  function frase() {
    const d = new Date();
    const dia = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
    return FRASES[dia % FRASES.length];
  }

  function saludoCorto() {
    const h = new Date().getHours();
    if (h < 12) return "¡Que tengas un excelente día!";
    if (h < 19) return "¡Sigue así, vas muy bien!";
    return "¡Gracias por tu esfuerzo de hoy!";
  }

  function horaTexto() {
    const d = new Date();
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }

  function fechaTexto() {
    const t = new Date().toLocaleDateString("es-GT", {
      weekday: "short",
      day: "numeric",
      month: "short"
    });
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  function anillo(pct) {
    contadorSvg++;
    const id = "gAn" + contadorSvg;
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

  function mensajeProgreso(prod) {
    if (prod.total === 0) return "Agrega tareas o hábitos para empezar";
    const cuenta = prod.hechas + " de " + prod.total + " actividades";
    if (prod.pct >= 80) return "¡Vas excelente! " + cuenta;
    if (prod.pct >= 50) return "¡Vas muy bien! " + cuenta;
    if (prod.pct > 0) return "¡Buen comienzo! " + cuenta;
    return "¡Empieza con una actividad! " + cuenta;
  }

  function seccion(titulo, linkTexto, accion) {
    const s = crear("div", "ini-seccion");
    s.appendChild(crear("h3", "", titulo));
    if (linkTexto) {
      const b = crear("button", "ini-link", linkTexto);
      b.addEventListener("click", accion);
      s.appendChild(b);
    }
    return s;
  }

  function vacio(texto) {
    const p = crear("p", "vacio", texto);
    p.style.padding = "12px 0";
    return p;
  }

  function etiquetaDia(fecha) {
    const hoy = hoyTexto();
    const d = diasEntre(hoy, fecha);
    if (d === 0) return "Hoy";
    if (d === 1) return "Mañana";
    const t = aFecha(fecha).toLocaleDateString("es-GT", { weekday: "long" });
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  function pintarInicio() {
    const raiz = document.getElementById("inicio");
    if (!raiz) return;
    raiz.innerHTML = "";

    const perfil = Datos.perfil();
    const prod = Datos.productividad();
    const tareas = Datos.resumenTareas();
    const habitos = Datos.resumenHabitos();
    const eventos7 = Datos.eventosEnRango(7);
    const proximos = Datos.proximosEventos(3, 30);
    const meta = Datos.metaPrincipal();

    /* Encabezado */
    const top = crear("div", "ini-top");
    const marca = crear("div", "ini-marca");
    marca.appendChild(crear("span", "ini-corona", "👑"));
    const txt = crear("div");
    const titulo = crear("div", "ini-titulo");
    titulo.appendChild(document.createTextNode("Mi Organizador "));
    titulo.appendChild(crear("b", "", "PRO"));
    txt.append(titulo, crear("div", "ini-sub", "Organiza, mejora y alcanza tus metas ✨"));
    marca.appendChild(txt);
    top.appendChild(marca);
    if (moduloListo("ajustes")) {
      const g = crear("button", "ini-engrane", "⚙️");
      g.addEventListener("click", () => ir("ajustes"));
      top.appendChild(g);
    }
    raiz.appendChild(top);

    /* Perfil, saludo y hora */
    const per = crear("div", "ini-perfil");
    const inicial = perfil.nombre ? perfil.nombre.trim().charAt(0).toUpperCase() : "👤";
    per.appendChild(crear("div", "avatar", perfil.avatar || inicial));
    const sal = crear("div", "ini-saludo");
    sal.appendChild(
      crear("div", "ini-nombre", perfil.nombre ? "Hola, " + perfil.nombre + " 👋" : "¡Hola! 👋")
    );
    sal.appendChild(crear("div", "ini-msg", saludoCorto()));
    const rel = crear("div", "ini-reloj");
    const hora = crear("div", "ini-hora", horaTexto());
    hora.id = "ini-hora";
    const fecha = crear("div", "ini-fecha", fechaTexto());
    fecha.id = "ini-fecha";
    rel.append(hora, fecha);
    per.append(sal, rel);
    raiz.appendChild(per);

    /* Pedir el nombre la primera vez */
    if (!perfil.nombre) {
      const card = crear("div", "ini-nombre-card");
      card.appendChild(crear("div", "ini-prog-t", "¿Cómo te llamas?"));
      const inp = crear("input");
      inp.type = "text";
      inp.placeholder = "Tu nombre";
      inp.maxLength = 30;
      const btn = crear("button", "ini-btn", "Guardar nombre");
      const guardar = () => {
        const n = inp.value.trim();
        if (!n) {
          inp.focus();
          return;
        }
        Datos.guardarPerfil({ nombre: n, avatar: perfil.avatar });
        pintarInicio();
      };
      btn.addEventListener("click", guardar);
      inp.addEventListener("keydown", e => {
        if (e.key === "Enter") guardar();
      });
      card.append(inp, btn);
      raiz.appendChild(card);
    }

    /* Progreso del día */
    const pc = crear("div", "ini-progreso");
    const an = crear("div", "ini-anillo");
    an.innerHTML = anillo(prod.pct);
    an.appendChild(crear("div", "ini-anillo-num", prod.pct === null ? "—" : prod.pct + "%"));
    const info = crear("div", "ini-prog-info");
    info.appendChild(crear("div", "ini-prog-t", "Tu día en progreso"));
    info.appendChild(crear("div", "ini-prog-s", mensajeProgreso(prod)));
    if (moduloListo("estadisticas")) {
      const b = crear("button", "ini-btn", "Ver detalles ›");
      b.addEventListener("click", () => ir("estadisticas"));
      info.appendChild(b);
    }
    pc.append(an, info);
    raiz.appendChild(pc);

    /* Accesos rápidos con datos reales */
    const rap = crear("div", "ini-rapidas");
    [
      {
        ic: "✅",
        nm: "Tareas",
        dt: tareas.pendientes + (tareas.pendientes === 1 ? " pendiente" : " pendientes"),
        mod: "tareas"
      },
      {
        ic: "📅",
        nm: "Eventos",
        dt: eventos7.length + (eventos7.length === 1 ? " próximo" : " próximos"),
        mod: "calendario"
      },
      {
        ic: "🔥",
        nm: "Hábitos",
        dt: habitos.programados ? habitos.hechos + " de " + habitos.programados : "Ninguno hoy",
        mod: "habitos"
      },
      { ic: "🐷", nm: "Ahorro", dt: fmtQ(Datos.totalAhorro()), mod: "ahorro" }
    ].forEach(c => {
      const b = crear("button", "ini-rapida");
      b.append(crear("span", "ic", c.ic), crear("span", "nm", c.nm), crear("span", "dt", c.dt));
      b.addEventListener("click", () => ir("m:" + c.mod));
      rap.appendChild(b);
    });
    raiz.appendChild(rap);

    /* Próximos eventos */
    raiz.appendChild(seccion("Próximos eventos", "Ver calendario ›", () => ir("m:calendario")));
    if (!proximos.length) {
      raiz.appendChild(vacio("No tienes eventos próximos."));
    } else {
      proximos.forEach(p => {
        const b = crear("button", "ini-evento");
        const ins = crear("div", "ini-fecha-ins");
        ins.append(
          crear(
            "div",
            "mes",
            aFecha(p.fecha).toLocaleDateString("es-GT", { month: "short" }).replace(".", "").toUpperCase()
          ),
          crear("div", "dia", String(aFecha(p.fecha).getDate()))
        );
        const inf = crear("div", "ini-ev-info");
        inf.append(
          crear("div", "ini-ev-titulo", p.ev.titulo),
          crear("div", "ini-ev-meta", etiquetaDia(p.fecha) + " · " + (p.ev.hora || "Todo el día"))
        );
        b.append(ins, inf);
        b.addEventListener("click", () => ir("m:calendario"));
        raiz.appendChild(b);
      });
    }

    /* Meta principal */
    raiz.appendChild(seccion("Meta principal", "Ver metas ›", () => ir("m:habitos")));
    if (!meta) {
      raiz.appendChild(vacio("Crea tu primera meta en Hábitos y metas."));
    } else {
      const b = crear("button", "ini-meta");
      b.appendChild(crear("span", "ic", "🏆"));
      const inf = crear("div", "ini-meta-info");
      inf.append(crear("div", "ini-meta-et", "En progreso"), crear("div", "ini-meta-t", meta.titulo));
      const barra = crear("div", "ini-meta-barra");
      const rell = crear("div");
      rell.style.width = meta.pct + "%";
      barra.appendChild(rell);
      inf.appendChild(barra);
      b.append(inf, crear("div", "ini-meta-pct", meta.pct + "%"));
      b.addEventListener("click", () => ir("m:habitos"));
      raiz.appendChild(b);
    }

    /* Resumen */
    raiz.appendChild(seccion("Tu resumen", null));
    const pomo = Datos.pomodoroHoy();
    const entrenos = Datos.entrenosSemana();
    const mini = crear("div", "ini-mini");
    [
      ["📚", fmtMin(Datos.minutosEstudio(7)), "Estudio (7 días)"],
      ["💪", String(entrenos), entrenos === 1 ? "Entreno esta semana" : "Entrenos esta semana"],
      ["🛒", fmtQ(Datos.gastoComprasMes()), "Compras del mes"],
      ["🍅", String(pomo.sesiones), pomo.sesiones === 1 ? "Sesión de enfoque hoy" : "Sesiones de enfoque hoy"]
    ].forEach(m => {
      const c = crear("div", "ini-mini-c");
      c.appendChild(crear("span", "ic", m[0]));
      const t = crear("div");
      t.append(crear("div", "v", m[1]), crear("div", "e", m[2]));
      c.appendChild(t);
      mini.appendChild(c);
    });
    raiz.appendChild(mini);

    /* Frase y todos los módulos */
    raiz.appendChild(crear("div", "ini-banner", frase()));
    const todos = crear("button", "ini-todos", "Ver todos los módulos");
    todos.addEventListener("click", () => ir("modulos"));
    raiz.appendChild(todos);
  }

  function actualizarReloj() {
    const h = document.getElementById("ini-hora");
    if (h) h.textContent = horaTexto();
    const f = document.getElementById("ini-fecha");
    if (f) f.textContent = fechaTexto();
  }

  setInterval(actualizarReloj, 20000);
  window.pintarInicio = pintarInicio;
})();
