(function () {
  const EMOJIS = ["🐷", "🏠", "✈️", "🚗", "📱", "🎓", "🎁", "💍", "🏥", "🛡️", "💻", "🌴"];
  const CHIPS = [10, 50, 100, 200, 500];

  const seccion = document.getElementById("modulo-ahorro");
  seccion.innerHTML = `
    <div class="ah-total">
      <div class="ah-total-label">💰 Total ahorrado</div>
      <div id="ah-total" class="ah-total-num">Q0.00</div>
      <div id="ah-total-sub" class="ah-total-sub"></div>
    </div>

    <button id="ah-nueva" class="ah-nueva">＋ Nueva alcancía</button>
    <div id="ah-lista"></div>

    <div id="ah-editor" class="editor oculto">
      <div class="editor-caja">
        <h2 id="ah-ed-titulo">Nueva alcancía</h2>
        <input id="ah-ed-nombre" type="text" placeholder="Ej: Vacaciones, Emergencias, Celular">
        <label class="etiqueta">Icono</label>
        <div id="ah-emojis" class="ah-emojis"></div>
        <label class="etiqueta">Meta en Q (opcional)</label>
        <input id="ah-ed-objetivo" type="number" min="0" step="any" placeholder="Ej: 2000">
        <label class="etiqueta">Fecha límite (opcional)</label>
        <input id="ah-ed-fecha" type="date">
        <div id="ah-ed-inicial-caja">
          <label class="etiqueta">Ahorro inicial en Q (opcional)</label>
          <input id="ah-ed-inicial" type="number" min="0" step="any" placeholder="0">
        </div>
        <button id="ah-ed-borrar" class="ah-borrar">🗑 Borrar alcancía</button>
        <div class="editor-botones">
          <button id="ah-ed-cancelar" class="btn-sec">Cancelar</button>
          <button id="ah-ed-guardar" class="btn-pri">Guardar</button>
        </div>
      </div>
    </div>

    <div id="ah-dialogo" class="editor oculto">
      <div class="editor-caja">
        <h2 id="ah-dialogo-titulo">Depositar</h2>
        <p id="ah-dialogo-info" class="ah-dialogo-info"></p>
        <input id="ah-monto" type="number" min="0" step="any" placeholder="Monto en Q">
        <div id="ah-chips" class="ah-chips"></div>
        <input id="ah-nota" type="text" placeholder="Nota (opcional)">
        <label class="etiqueta">Fecha</label>
        <input id="ah-fecha" type="date">
        <div class="editor-botones">
          <button id="ah-dialogo-cancelar" class="btn-sec">Cancelar</button>
          <button id="ah-dialogo-ok" class="btn-pri">Confirmar</button>
        </div>
      </div>
    </div>

    <div id="ah-historial" class="editor oculto">
      <div class="editor-caja">
        <h2 id="ah-hist-titulo">Historial</h2>
        <div id="ah-hist-lista" class="ah-hist-lista"></div>
        <div class="editor-botones">
          <button id="ah-hist-cerrar" class="btn-pri">Cerrar</button>
        </div>
      </div>
    </div>
  `;

  const $ = id => document.getElementById(id);

  const totalNum = $("ah-total");
  const totalSub = $("ah-total-sub");
  const lista = $("ah-lista");

  const editor = $("ah-editor");
  const edTitulo = $("ah-ed-titulo");
  const edNombre = $("ah-ed-nombre");
  const edEmojis = $("ah-emojis");
  const edObjetivo = $("ah-ed-objetivo");
  const edFecha = $("ah-ed-fecha");
  const edInicialCaja = $("ah-ed-inicial-caja");
  const edInicial = $("ah-ed-inicial");
  const edBorrar = $("ah-ed-borrar");

  const dialogo = $("ah-dialogo");
  const dlgTitulo = $("ah-dialogo-titulo");
  const dlgInfo = $("ah-dialogo-info");
  const inMonto = $("ah-monto");
  const chips = $("ah-chips");
  const inNota = $("ah-nota");
  const inFecha = $("ah-fecha");

  const historial = $("ah-historial");
  const histTitulo = $("ah-hist-titulo");
  const histLista = $("ah-hist-lista");

  let ahorros = [];
  let editandoId = null;
  let emojiSel = EMOJIS[0];
  let movId = null;
  let movModo = "deposito";
  let histId = null;

  function el(tag, clase, texto) {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }

  function q(n) {
    return (
      "Q" +
      n.toLocaleString("es-GT", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    );
  }

  function actualDe(a) {
    const s = a.movimientos.reduce((suma, m) => suma + m.monto, 0);
    return Math.round(s * 100) / 100;
  }

  function cumplida(a) {
    return a.objetivo > 0 && actualDe(a) >= a.objetivo;
  }

  function cargar() {
    try {
      const d = JSON.parse(localStorage.getItem("ahorro_metas"));
      ahorros = Array.isArray(d)
        ? d.map(a => ({
            id: a.id,
            nombre: a.nombre,
            icono: a.icono || EMOJIS[0],
            objetivo: a.objetivo > 0 ? a.objetivo : 0,
            fecha: a.fecha || "",
            movimientos: Array.isArray(a.movimientos)
              ? a.movimientos
                  .filter(m => typeof m.monto === "number")
                  .map(m => ({
                    id: m.id,
                    fecha: m.fecha || hoyTexto(),
                    monto: m.monto,
                    nota: m.nota || ""
                  }))
              : []
          }))
        : [];
    } catch (e) {
      ahorros = [];
    }
  }

  function guardar() {
    localStorage.setItem("ahorro_metas", JSON.stringify(ahorros));
  }

  function sugerencia(a, actual, hoy) {
    if (!(a.objetivo > 0) || actual >= a.objetivo || !a.fecha) return "";
    const dias = diasEntre(hoy, a.fecha);
    if (dias < 0) {
      return "⚠️ Venció hace " + Math.abs(dias) + (Math.abs(dias) === 1 ? " día" : " días");
    }
    if (dias === 0) return "📅 Vence hoy";
    const falta = a.objetivo - actual;
    let txt =
      "📅 Faltan " + dias + (dias === 1 ? " día" : " días") + " (" + formatearFecha(a.fecha) + ")";
    if (dias >= 14) {
      txt += " · ≈ " + q(falta / (dias / 7)) + " por semana";
    } else {
      txt += " · ≈ " + q(falta / dias) + " por día";
    }
    return txt;
  }

  /* ---------- LISTA ---------- */

  function pintar() {
    lista.innerHTML = "";
    const hoy = hoyTexto();

    const total = ahorros.reduce((s, a) => s + actualDe(a), 0);
    totalNum.textContent = q(Math.round(total * 100) / 100);
    totalSub.textContent = ahorros.length
      ? ahorros.length + (ahorros.length === 1 ? " alcancía" : " alcancías")
      : "Aún no tienes alcancías";

    if (!ahorros.length) {
      lista.appendChild(el("p", "vacio", "Crea tu primera alcancía 👆"));
      return;
    }

    const ordenadas = [...ahorros].sort((a, b) => {
      const ca = cumplida(a);
      const cb = cumplida(b);
      if (ca !== cb) return ca ? 1 : -1;
      return a.id - b.id;
    });

    ordenadas.forEach(a => {
      const actual = actualDe(a);
      const meta = a.objetivo > 0;
      const hecha = cumplida(a);
      const pct = meta ? Math.min(100, Math.round((actual / a.objetivo) * 100)) : 0;

      const tarjeta = el("div", "ah-tarjeta" + (hecha ? " ah-cumplida" : ""));

      const cab = el("div", "ah-cab");
      cab.append(
        el("span", "ah-icono", a.icono),
        el("div", "ah-nombre", a.nombre),
        el("div", "ah-pct", meta ? pct + "%" : "Sin meta")
      );
      tarjeta.appendChild(cab);

      const monto = el("div", "ah-monto", q(actual));
      if (meta) {
        const resto = el("small", "", " de " + q(a.objetivo));
        monto.appendChild(resto);
      }
      tarjeta.appendChild(monto);

      if (meta) {
        const barra = el("div", "ah-barra");
        const relleno = el("div", "ah-relleno");
        relleno.style.width = pct + "%";
        barra.appendChild(relleno);
        tarjeta.appendChild(barra);

        if (hecha) {
          tarjeta.appendChild(el("div", "ah-info", "🎉 ¡Meta cumplida!"));
        } else {
          tarjeta.appendChild(el("div", "ah-info", "Te faltan " + q(a.objetivo - actual)));
          const sug = sugerencia(a, actual, hoy);
          if (sug) tarjeta.appendChild(el("div", "ah-info", sug));
        }
      }

      if (a.movimientos.length) {
        const ultima = a.movimientos.map(m => m.fecha).sort().reverse()[0];
        tarjeta.appendChild(
          el("div", "ah-info", "Último movimiento: " + formatearFecha(ultima))
        );
      }

      const fila1 = el("div", "ah-btns");
      const bDep = el("button", "ah-dep", "＋ Depositar");
      bDep.addEventListener("click", () => abrirMov(a.id, "deposito"));
      const bRet = el("button", "ah-ret", "− Retirar");
      bRet.addEventListener("click", () => abrirMov(a.id, "retiro"));
      fila1.append(bDep, bRet);

      const fila2 = el("div", "ah-btns");
      const bHist = el("button", "", "📜 Historial");
      bHist.addEventListener("click", () => abrirHistorial(a.id));
      const bEd = el("button", "", "✏️ Editar");
      bEd.addEventListener("click", () => abrirEditor(a.id));
      fila2.append(bHist, bEd);

      tarjeta.append(fila1, fila2);
      lista.appendChild(tarjeta);
    });
  }

  /* ---------- EDITOR DE ALCANCÍA ---------- */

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

  function abrirEditor(id) {
    editandoId = id;
    if (id === null) {
      edTitulo.textContent = "Nueva alcancía";
      edNombre.value = "";
      edObjetivo.value = "";
      edFecha.value = "";
      edInicial.value = "";
      emojiSel = EMOJIS[0];
      edInicialCaja.classList.remove("oculto");
      edBorrar.classList.add("oculto");
    } else {
      const a = ahorros.find(x => x.id === id);
      if (!a) return;
      edTitulo.textContent = "Editar alcancía";
      edNombre.value = a.nombre;
      edObjetivo.value = a.objetivo > 0 ? a.objetivo : "";
      edFecha.value = a.fecha;
      emojiSel = a.icono;
      edInicialCaja.classList.add("oculto");
      edBorrar.classList.remove("oculto");
    }
    pintarEmojis();
    editor.classList.remove("oculto");
    if (id === null) edNombre.focus();
  }

  function cerrarEditor() {
    editor.classList.add("oculto");
    editandoId = null;
  }

  function guardarAlcancia() {
    const nombre = edNombre.value.trim();
    if (!nombre) {
      edNombre.focus();
      return;
    }
    let objetivo = parseFloat(edObjetivo.value);
    if (isNaN(objetivo) || objetivo < 0) objetivo = 0;

    if (editandoId === null) {
      const nueva = {
        id: Date.now(),
        nombre: nombre,
        icono: emojiSel,
        objetivo: objetivo,
        fecha: edFecha.value,
        movimientos: []
      };
      const inicial = parseFloat(edInicial.value);
      if (!isNaN(inicial) && inicial > 0) {
        nueva.movimientos.push({
          id: Date.now() + 1,
          fecha: hoyTexto(),
          monto: Math.round(inicial * 100) / 100,
          nota: "Saldo inicial"
        });
      }
      ahorros.push(nueva);
    } else {
      const a = ahorros.find(x => x.id === editandoId);
      if (a) {
        a.nombre = nombre;
        a.icono = emojiSel;
        a.objetivo = objetivo;
        a.fecha = edFecha.value;
      }
    }

    guardar();
    cerrarEditor();
    pintar();
  }

  function borrarAlcancia() {
    if (editandoId === null) return;
    if (!confirm("¿Borrar esta alcancía y todo su historial?")) return;
    ahorros = ahorros.filter(x => x.id !== editandoId);
    guardar();
    cerrarEditor();
    pintar();
  }

  /* ---------- DEPOSITAR / RETIRAR ---------- */

  function abrirMov(id, modo) {
    const a = ahorros.find(x => x.id === id);
    if (!a) return;
    movId = id;
    movModo = modo;
    dlgTitulo.textContent = modo === "deposito" ? "💵 Depositar" : "💸 Retirar";
    dlgInfo.textContent = a.nombre + " · Saldo: " + q(actualDe(a));
    inMonto.value = "";
    inNota.value = "";
    inFecha.value = hoyTexto();
    dialogo.classList.remove("oculto");
    inMonto.focus();
  }

  function cerrarMov() {
    dialogo.classList.add("oculto");
    movId = null;
  }

  function confirmarMov() {
    const a = ahorros.find(x => x.id === movId);
    if (!a) {
      cerrarMov();
      return;
    }
    const v = parseFloat(inMonto.value);
    if (isNaN(v) || v <= 0) {
      inMonto.focus();
      return;
    }
    const monto = Math.round(v * 100) / 100;
    const actual = actualDe(a);

    if (movModo === "retiro" && monto > actual + 0.001) {
      alert("No puedes retirar más de lo ahorrado (" + q(actual) + ").");
      return;
    }

    a.movimientos.push({
      id: Date.now(),
      fecha: inFecha.value || hoyTexto(),
      monto: movModo === "retiro" ? -monto : monto,
      nota: inNota.value.trim()
    });

    guardar();
    cerrarMov();
    pintar();
  }

  /* ---------- HISTORIAL ---------- */

  function pintarHistorial() {
    histLista.innerHTML = "";
    const a = ahorros.find(x => x.id === histId);
    if (!a) return;

    histTitulo.textContent = a.icono + " " + a.nombre;

    if (!a.movimientos.length) {
      histLista.appendChild(el("p", "vacio", "Aún no hay movimientos."));
      return;
    }

    const ordenados = [...a.movimientos].sort((x, y) => {
      if (x.fecha !== y.fecha) return x.fecha < y.fecha ? 1 : -1;
      return y.id - x.id;
    });

    ordenados.forEach(m => {
      const fila = el("div", "ah-mov");

      const info = el("div", "ah-mov-info");
      info.appendChild(el("div", "ah-mov-fecha", formatearFecha(m.fecha)));
      if (m.nota) info.appendChild(el("div", "ah-mov-nota", m.nota));

      const positivo = m.monto >= 0;
      const monto = el(
        "div",
        "ah-mov-monto " + (positivo ? "mas" : "menos"),
        (positivo ? "+" : "−") + q(Math.abs(m.monto))
      );

      const bBorrar = el("button", "", "🗑");
      bBorrar.addEventListener("click", () => borrarMov(a.id, m.id));

      fila.append(info, monto, bBorrar);
      histLista.appendChild(fila);
    });
  }

  function abrirHistorial(id) {
    histId = id;
    pintarHistorial();
    historial.classList.remove("oculto");
  }

  function cerrarHistorial() {
    historial.classList.add("oculto");
    histId = null;
  }

  function borrarMov(aid, mid) {
    const a = ahorros.find(x => x.id === aid);
    if (!a) return;
    const m = a.movimientos.find(x => x.id === mid);
    if (!m) return;

    if (actualDe(a) - m.monto < -0.001) {
      alert("No se puede borrar: el saldo quedaría negativo.");
      return;
    }
    if (!confirm("¿Borrar este movimiento?")) return;

    a.movimientos = a.movimientos.filter(x => x.id !== mid);
    guardar();
    pintar();
    pintarHistorial();
  }

  /* ---------- EVENTOS ---------- */

  CHIPS.forEach(c => {
    const b = el("button", "", "Q" + c);
    b.type = "button";
    b.addEventListener("click", () => {
      inMonto.value = c;
    });
    chips.appendChild(b);
  });

  $("ah-nueva").addEventListener("click", () => abrirEditor(null));
  $("ah-ed-cancelar").addEventListener("click", cerrarEditor);
  $("ah-ed-guardar").addEventListener("click", guardarAlcancia);
  edBorrar.addEventListener("click", borrarAlcancia);

  $("ah-dialogo-cancelar").addEventListener("click", cerrarMov);
  $("ah-dialogo-ok").addEventListener("click", confirmarMov);

  $("ah-hist-cerrar").addEventListener("click", cerrarHistorial);

  cargar();
  pintar();
})();
