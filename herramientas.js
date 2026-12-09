(function () {
  const seccion = document.getElementById("modulo-herramientas");
  seccion.innerHTML = `
    <div id="he-tabs" class="he-tabs">
      <button data-tab="calc" class="activo">🧮 Calc</button>
      <button data-tab="unidades">📏 Unidades</button>
      <button data-tab="moneda">💱 Moneda</button>
      <button data-tab="calculos">％ Cálculos</button>
    </div>

    <div id="he-tab-calc">
      <div class="he-pantalla">
        <div id="he-expr" class="he-expr"></div>
        <div id="he-res" class="he-resultado">0</div>
      </div>
      <div id="he-teclas" class="he-teclas"></div>
      <div class="he-hist-cab">
        <h3 class="he-sub">Historial</h3>
        <button id="he-hist-borrar" class="he-link">Borrar</button>
      </div>
      <div id="he-hist"></div>
    </div>

    <div id="he-tab-unidades" class="oculto">
      <div id="he-cats" class="he-cats"></div>
      <div class="he-card">
        <label class="etiqueta">Valor</label>
        <input id="he-u-valor" type="number" step="any" inputmode="decimal" placeholder="0">
        <label class="etiqueta">De</label>
        <select id="he-u-de"></select>
        <div class="he-swap-fila"><button id="he-u-swap" class="he-swap">⇅ Invertir</button></div>
        <label class="etiqueta">A</label>
        <select id="he-u-a"></select>
        <div id="he-u-res" class="he-res"></div>
      </div>
    </div>

    <div id="he-tab-moneda" class="oculto">
      <div class="he-card">
        <label class="etiqueta">Monto</label>
        <input id="he-m-monto" type="number" step="any" inputmode="decimal" placeholder="0">
        <label class="etiqueta">De</label>
        <select id="he-m-de"></select>
        <div class="he-swap-fila"><button id="he-m-swap" class="he-swap">⇅ Invertir</button></div>
        <label class="etiqueta">A</label>
        <select id="he-m-a"></select>
        <div id="he-m-res" class="he-res"></div>
      </div>
      <h3 class="he-sub">Mis tasas (cuántos quetzales vale 1 unidad)</h3>
      <div class="he-aviso-tasa">Las tasas no se actualizan solas. Cámbialas cuando quieras tocando el número.</div>
      <div id="he-m-lista"></div>
      <div class="he-agregar-fila">
        <input id="he-m-codigo" type="text" maxlength="5" placeholder="Código (EUR)">
        <input id="he-m-tasa" type="number" step="any" inputmode="decimal" placeholder="Q por 1">
        <button id="he-m-agregar">＋</button>
      </div>
    </div>

    <div id="he-tab-calculos" class="oculto"></div>
  `;

  const $ = id => document.getElementById(id);

  const tabs = seccion.querySelectorAll("#he-tabs button");
  const panels = {
    calc: $("he-tab-calc"),
    unidades: $("he-tab-unidades"),
    moneda: $("he-tab-moneda"),
    calculos: $("he-tab-calculos")
  };

  function el(tag, clase, texto) {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }

  function fmt(n) {
    if (!isFinite(n)) return "—";
    return Number(n.toPrecision(12)).toLocaleString("es-GT", { maximumFractionDigits: 8 });
  }

  function q(n) {
    return (
      "Q" + n.toLocaleString("es-GT", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    );
  }

  function dos(n) {
    return n.toLocaleString("es-GT", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  /* =========================================================
     CALCULADORA
     ========================================================= */

  const exprEl = $("he-expr");
  const resEl = $("he-res");
  const teclasEl = $("he-teclas");
  const histEl = $("he-hist");

  let expr = "";
  let historial = [];

  function evaluar(texto) {
    const s = texto
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/−/g, "-")
      .replace(/\s+/g, "");
    let i = 0;

    function parseExpresion() {
      let v = parseTermino().v;
      while (s[i] === "+" || s[i] === "-") {
        const op = s[i++];
        const der = parseTermino();
        const r = der.pct ? v * der.v : der.v;
        v = op === "+" ? v + r : v - r;
      }
      return v;
    }

    function parseTermino() {
      const primero = parseFactor();
      if (s[i] !== "*" && s[i] !== "/") return primero;
      let v = primero.v;
      while (s[i] === "*" || s[i] === "/") {
        const op = s[i++];
        const r = parseFactor().v;
        if (op === "/" && r === 0) throw new Error("div0");
        v = op === "*" ? v * r : v / r;
      }
      return { v: v, pct: false };
    }

    function parseFactor() {
      if (s[i] === "-") {
        i++;
        const f = parseFactor();
        return { v: -f.v, pct: f.pct };
      }
      if (s[i] === "+") {
        i++;
        return parseFactor();
      }
      let v = parsePrimario();
      let pct = false;
      while (s[i] === "%") {
        i++;
        v = v / 100;
        pct = true;
      }
      return { v: v, pct: pct };
    }

    function parsePrimario() {
      if (s[i] === "(") {
        i++;
        const v = parseExpresion();
        if (s[i] !== ")") throw new Error("par");
        i++;
        return v;
      }
      const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
      if (!m) throw new Error("num");
      i += m[0].length;
      return parseFloat(m[0]);
    }

    const resultado = parseExpresion();
    if (i !== s.length) throw new Error("sobra");
    return resultado;
  }

  function limpiarParaCalcular(texto) {
    let e = texto.replace(/[+−×÷]+$/, "");
    const abiertos = (e.match(/\(/g) || []).length;
    const cerrados = (e.match(/\)/g) || []).length;
    for (let k = 0; k < abiertos - cerrados; k++) e += ")";
    return e;
  }

  function actualizarPantalla() {
    exprEl.textContent = expr;
    resEl.classList.remove("error");
    if (!expr) {
      resEl.textContent = "0";
      return;
    }
    try {
      const v = evaluar(limpiarParaCalcular(expr));
      resEl.textContent = isFinite(v) ? fmt(v) : "";
    } catch (e) {
      resEl.textContent = "";
    }
  }

  function cargarHistorial() {
    try {
      const d = JSON.parse(localStorage.getItem("herramientas_hist"));
      historial = Array.isArray(d) ? d.filter(h => h.expr && h.valor) : [];
    } catch (e) {
      historial = [];
    }
  }

  function guardarHistorial() {
    localStorage.setItem("herramientas_hist", JSON.stringify(historial));
  }

  function pintarHistorial() {
    histEl.innerHTML = "";
    if (!historial.length) {
      histEl.appendChild(el("p", "vacio", "Aquí aparecerán tus operaciones."));
      return;
    }
    historial.forEach(h => {
      const fila = el("div", "he-hist-item");
      fila.appendChild(el("span", "", h.expr));
      fila.appendChild(el("span", "", "= " + fmt(parseFloat(h.valor))));
      fila.addEventListener("click", () => {
        expr = h.valor.replace("-", "−");
        actualizarPantalla();
      });
      histEl.appendChild(fila);
    });
  }

  function igual() {
    if (!expr) return;
    try {
      const v = evaluar(limpiarParaCalcular(expr));
      if (!isFinite(v)) throw new Error("inf");
      const valor = Number(v.toPrecision(12));
      const texto = String(valor);
      historial.unshift({ expr: limpiarParaCalcular(expr), valor: texto });
      historial = historial.slice(0, 10);
      guardarHistorial();
      pintarHistorial();
      expr = texto.includes("e") ? "" : texto.replace("-", "−");
      actualizarPantalla();
      if (!expr) resEl.textContent = fmt(valor);
    } catch (e) {
      resEl.textContent = "Error";
      resEl.classList.add("error");
    }
  }

  function esOperador(c) {
    return c === "+" || c === "−" || c === "×" || c === "÷";
  }

  function pulsar(tipo, valor) {
    const ultimo = expr.slice(-1);

    if (tipo === "num") {
      if (valor === ".") {
        const segmento = expr.split(/[+−×÷()%]/).pop();
        if (segmento.includes(".")) return;
        if (ultimo === ")" || ultimo === "%") expr += "×";
        expr += segmento === "" || ultimo === "×" ? "0." : ".";
      } else {
        if (ultimo === ")" || ultimo === "%") expr += "×";
        expr += valor;
      }
    } else if (tipo === "op") {
      if (!expr) {
        if (valor === "−") expr = "−";
      } else if (esOperador(ultimo)) {
        const penultimo = expr.slice(-2, -1);
        if (valor === "−" && (ultimo === "×" || ultimo === "÷")) {
          expr += "−";
        } else if (expr.length > 1 && ultimo === "−" && (penultimo === "×" || penultimo === "÷")) {
          expr = expr.slice(0, -2) + valor;
        } else if (expr.length > 1 || valor !== "+") {
          expr = expr.slice(0, -1) + valor;
        }
      } else if (ultimo !== "(" || valor === "−") {
        expr += valor;
      }
    } else if (valor === "ac") {
      expr = "";
    } else if (valor === "borrar") {
      expr = expr.slice(0, -1);
    } else if (valor === "pct") {
      if (/[\d)]$/.test(expr)) expr += "%";
    } else if (valor === "par") {
      const abiertos = (expr.match(/\(/g) || []).length;
      const cerrados = (expr.match(/\)/g) || []).length;
      if (abiertos > cerrados && /[\d)%]$/.test(expr)) {
        expr += ")";
      } else {
        if (/[\d)%]$/.test(expr)) expr += "×";
        expr += "(";
      }
    } else if (valor === "igual") {
      igual();
      return;
    }

    actualizarPantalla();
  }

  const TECLAS = [
    ["AC", "accion", "ac", "he-t-fn"],
    ["( )", "accion", "par", "he-t-fn"],
    ["%", "accion", "pct", "he-t-fn"],
    ["÷", "op", "÷", "he-t-op"],
    ["7", "num", "7", ""],
    ["8", "num", "8", ""],
    ["9", "num", "9", ""],
    ["×", "op", "×", "he-t-op"],
    ["4", "num", "4", ""],
    ["5", "num", "5", ""],
    ["6", "num", "6", ""],
    ["−", "op", "−", "he-t-op"],
    ["1", "num", "1", ""],
    ["2", "num", "2", ""],
    ["3", "num", "3", ""],
    ["+", "op", "+", "he-t-op"],
    ["⌫", "accion", "borrar", "he-t-fn"],
    ["0", "num", "0", ""],
    [".", "num", ".", ""],
    ["=", "accion", "igual", "he-t-igual"]
  ];

  TECLAS.forEach(t => {
    const b = el("button", t[3], t[0]);
    b.addEventListener("click", () => pulsar(t[1], t[2]));
    teclasEl.appendChild(b);
  });

  $("he-hist-borrar").addEventListener("click", () => {
    if (!historial.length) return;
    if (!confirm("¿Borrar el historial de la calculadora?")) return;
    historial = [];
    guardarHistorial();
    pintarHistorial();
  });

  /* =========================================================
     CONVERSOR DE UNIDADES
     ========================================================= */

  const CATEGORIAS = [
    {
      id: "longitud",
      nombre: "📏 Longitud",
      def: ["m", "ft"],
      unidades: [
        ["mm", "Milímetro", 0.001, "mm"],
        ["cm", "Centímetro", 0.01, "cm"],
        ["m", "Metro", 1, "m"],
        ["km", "Kilómetro", 1000, "km"],
        ["in", "Pulgada", 0.0254, "in"],
        ["ft", "Pie", 0.3048, "ft"],
        ["yd", "Yarda", 0.9144, "yd"],
        ["mi", "Milla", 1609.344, "mi"],
        ["vara", "Vara (≈ 83.6 cm)", 0.8359, "vara"]
      ]
    },
    {
      id: "peso",
      nombre: "⚖️ Peso",
      def: ["kg", "lb"],
      unidades: [
        ["g", "Gramo", 0.001, "g"],
        ["kg", "Kilogramo", 1, "kg"],
        ["lb", "Libra", 0.45359237, "lb"],
        ["oz", "Onza", 0.028349523125, "oz"],
        ["qq", "Quintal (100 lb)", 45.359237, "qq"],
        ["t", "Tonelada métrica", 1000, "t"]
      ]
    },
    {
      id: "volumen",
      nombre: "🧪 Volumen",
      def: ["l", "gal"],
      unidades: [
        ["ml", "Mililitro", 0.001, "ml"],
        ["l", "Litro", 1, "L"],
        ["gal", "Galón (EE. UU.)", 3.785411784, "gal"],
        ["qt", "Cuarto de galón", 0.946352946, "qt"],
        ["cup", "Taza (EE. UU.)", 0.2365882365, "taza"],
        ["floz", "Onza líquida", 0.0295735295625, "fl oz"],
        ["tbsp", "Cucharada", 0.01478676478125, "cda"],
        ["tsp", "Cucharadita", 0.00492892159375, "cdta"],
        ["m3", "Metro cúbico", 1000, "m³"]
      ]
    },
    {
      id: "area",
      nombre: "🗺️ Área",
      def: ["m2", "ft2"],
      unidades: [
        ["m2", "Metro cuadrado", 1, "m²"],
        ["ft2", "Pie cuadrado", 0.09290304, "ft²"],
        ["yd2", "Yarda cuadrada", 0.83612736, "yd²"],
        ["vara2", "Vara cuadrada", 0.69872881, "vara²"],
        ["ha", "Hectárea", 10000, "ha"],
        ["acre", "Acre", 4046.8564224, "acre"],
        ["km2", "Kilómetro cuadrado", 1000000, "km²"]
      ]
    },
    {
      id: "velocidad",
      nombre: "🚗 Velocidad",
      def: ["kmh", "mph"],
      unidades: [
        ["kmh", "Kilómetros por hora", 0.2777777778, "km/h"],
        ["mph", "Millas por hora", 0.44704, "mph"],
        ["ms", "Metros por segundo", 1, "m/s"],
        ["kn", "Nudos", 0.5144444444, "nudos"]
      ]
    },
    {
      id: "temp",
      nombre: "🌡️ Temperatura",
      def: ["C", "F"],
      especial: true,
      unidades: [
        ["C", "Celsius", 1, "°C"],
        ["F", "Fahrenheit", 1, "°F"],
        ["K", "Kelvin", 1, "K"]
      ]
    }
  ];

  const catsEl = $("he-cats");
  const uValor = $("he-u-valor");
  const uDe = $("he-u-de");
  const uA = $("he-u-a");
  const uRes = $("he-u-res");
  let catActual = CATEGORIAS[0];

  function unidadDe(id) {
    return catActual.unidades.find(u => u[0] === id);
  }

  function convertirUnidad(valor, de, a) {
    if (catActual.especial) {
      let c;
      if (de[0] === "C") c = valor;
      else if (de[0] === "F") c = ((valor - 32) * 5) / 9;
      else c = valor - 273.15;
      if (a[0] === "C") return c;
      if (a[0] === "F") return (c * 9) / 5 + 32;
      return c + 273.15;
    }
    return (valor * de[2]) / a[2];
  }

  function actualizarUnidades() {
    uRes.innerHTML = "";
    const valor = parseFloat(uValor.value);
    if (isNaN(valor)) return;
    const de = unidadDe(uDe.value);
    const a = unidadDe(uA.value);
    if (!de || !a) return;
    const r = convertirUnidad(valor, de, a);
    uRes.appendChild(el("div", "he-res-linea fuerte", fmt(r) + " " + a[3]));
    uRes.appendChild(el("div", "he-res-linea", fmt(valor) + " " + de[3] + " = " + fmt(r) + " " + a[3]));
  }

  function llenarUnidades() {
    [uDe, uA].forEach(sel => {
      sel.innerHTML = "";
      catActual.unidades.forEach(u => {
        const o = document.createElement("option");
        o.value = u[0];
        o.textContent = u[1] + " (" + u[3] + ")";
        sel.appendChild(o);
      });
    });
    uDe.value = catActual.def[0];
    uA.value = catActual.def[1];
    actualizarUnidades();
  }

  function pintarCategorias() {
    catsEl.innerHTML = "";
    CATEGORIAS.forEach(c => {
      const b = el("button", c.id === catActual.id ? "activo" : "", c.nombre);
      b.addEventListener("click", () => {
        catActual = c;
        pintarCategorias();
        llenarUnidades();
      });
      catsEl.appendChild(b);
    });
  }

  uValor.addEventListener("input", actualizarUnidades);
  uDe.addEventListener("change", actualizarUnidades);
  uA.addEventListener("change", actualizarUnidades);
  $("he-u-swap").addEventListener("click", () => {
    const t = uDe.value;
    uDe.value = uA.value;
    uA.value = t;
    actualizarUnidades();
  });

  /* =========================================================
     CONVERSOR DE MONEDA
     ========================================================= */

  const mMonto = $("he-m-monto");
  const mDe = $("he-m-de");
  const mA = $("he-m-a");
  const mRes = $("he-m-res");
  const mLista = $("he-m-lista");
  const mCodigo = $("he-m-codigo");
  const mTasa = $("he-m-tasa");

  let monedas = [];

  function cargarMonedas() {
    try {
      const d = JSON.parse(localStorage.getItem("herramientas_monedas"));
      monedas = Array.isArray(d) ? d.filter(m => m.codigo && m.tasa > 0) : [];
    } catch (e) {
      monedas = [];
    }
    if (!monedas.length) {
      monedas = [{ codigo: "USD", tasa: 7.7 }];
    }
  }

  function guardarMonedas() {
    localStorage.setItem("herramientas_monedas", JSON.stringify(monedas));
  }

  function tasaDe(cod) {
    if (cod === "GTQ") return 1;
    const m = monedas.find(x => x.codigo === cod);
    return m ? m.tasa : 1;
  }

  function llenarMonedas() {
    const antesDe = mDe.value;
    const antesA = mA.value;
    const codigos = ["GTQ"].concat(monedas.map(m => m.codigo));

    [mDe, mA].forEach(sel => {
      sel.innerHTML = "";
      codigos.forEach(c => {
        const o = document.createElement("option");
        o.value = c;
        o.textContent = c === "GTQ" ? "GTQ · Quetzal" : c;
        sel.appendChild(o);
      });
    });

    mDe.value = codigos.includes(antesDe) ? antesDe : "GTQ";
    mA.value = codigos.includes(antesA) ? antesA : codigos[1] || "GTQ";
  }

  function convertirMoneda() {
    mRes.innerHTML = "";
    const monto = parseFloat(mMonto.value);
    const de = mDe.value;
    const a = mA.value;
    if (isNaN(monto)) return;
    const r = (monto * tasaDe(de)) / tasaDe(a);
    mRes.appendChild(el("div", "he-res-linea fuerte", dos(r) + " " + a));
    mRes.appendChild(el("div", "he-res-linea", dos(monto) + " " + de + " = " + dos(r) + " " + a));
  }

  function pintarMonedas() {
    mLista.innerHTML = "";
    monedas.forEach(m => {
      const fila = el("div", "he-moneda-fila");
      fila.appendChild(el("span", "he-cod", "1 " + m.codigo + " ="));
      fila.appendChild(el("span", "he-q", "Q"));

      const inp = document.createElement("input");
      inp.type = "number";
      inp.step = "any";
      inp.inputMode = "decimal";
      inp.value = m.tasa;
      inp.addEventListener("change", () => {
        const v = parseFloat(inp.value);
        if (isNaN(v) || v <= 0) {
          inp.value = m.tasa;
          return;
        }
        m.tasa = v;
        guardarMonedas();
        convertirMoneda();
      });
      fila.appendChild(inp);

      const borrar = el("button", "", "🗑");
      borrar.addEventListener("click", () => {
        if (!confirm("¿Quitar " + m.codigo + " de tus monedas?")) return;
        monedas = monedas.filter(x => x.codigo !== m.codigo);
        guardarMonedas();
        pintarMonedas();
        llenarMonedas();
        convertirMoneda();
      });
      fila.appendChild(borrar);

      mLista.appendChild(fila);
    });
  }

  function agregarMoneda() {
    const codigo = mCodigo.value.trim().toUpperCase();
    const tasa = parseFloat(mTasa.value);
    if (!codigo) {
      mCodigo.focus();
      return;
    }
    if (codigo === "GTQ" || monedas.some(m => m.codigo === codigo)) {
      alert("Esa moneda ya está en la lista.");
      return;
    }
    if (isNaN(tasa) || tasa <= 0) {
      mTasa.focus();
      return;
    }
    monedas.push({ codigo: codigo, tasa: tasa });
    guardarMonedas();
    mCodigo.value = "";
    mTasa.value = "";
    pintarMonedas();
    llenarMonedas();
    convertirMoneda();
  }

  mMonto.addEventListener("input", convertirMoneda);
  mDe.addEventListener("change", convertirMoneda);
  mA.addEventListener("change", convertirMoneda);
  $("he-m-swap").addEventListener("click", () => {
    const t = mDe.value;
    mDe.value = mA.value;
    mA.value = t;
    convertirMoneda();
  });
  $("he-m-agregar").addEventListener("click", agregarMoneda);

  /* =========================================================
     CÁLCULOS RÁPIDOS
     ========================================================= */

  function tarjetaCalculo(titulo, campos, calcular) {
    const card = el("div", "he-card");
    card.appendChild(el("h3", "he-card-titulo", titulo));
    const refs = {};

    function actualizar() {
      const v = {};
      campos.forEach(c => {
        v[c.id] = c.opciones ? refs[c.id].value : parseFloat(refs[c.id].value);
      });
      res.innerHTML = "";
      const lineas = calcular(v);
      if (!lineas) return;
      lineas.forEach(l => {
        res.appendChild(el("div", "he-res-linea" + (l.fuerte ? " fuerte" : ""), l.texto));
      });
    }

    const res = el("div", "he-res");

    campos.forEach(c => {
      if (c.etiqueta) card.appendChild(el("label", "etiqueta", c.etiqueta));
      let inp;
      if (c.opciones) {
        inp = document.createElement("select");
        c.opciones.forEach(o => {
          const op = document.createElement("option");
          op.value = o[0];
          op.textContent = o[1];
          inp.appendChild(op);
        });
        inp.value = c.opciones[0][0];
      } else {
        inp = document.createElement("input");
        inp.type = "number";
        inp.step = "any";
        inp.inputMode = "decimal";
        inp.placeholder = c.placeholder || "";
        if (c.valor !== undefined) inp.value = c.valor;
      }
      inp.addEventListener("input", actualizar);
      inp.addEventListener("change", actualizar);
      refs[c.id] = inp;
      card.appendChild(inp);
    });

    card.appendChild(res);
    actualizar();
    return card;
  }

  function construirCalculos() {
    const cont = $("he-tab-calculos");

    cont.appendChild(
      tarjetaCalculo(
        "🧾 IVA",
        [
          { id: "monto", etiqueta: "Monto en Q", placeholder: "0.00" },
          { id: "tasa", etiqueta: "IVA (%)", valor: 12 },
          {
            id: "modo",
            etiqueta: "Qué es el monto",
            opciones: [
              ["sin", "Precio sin IVA (agregar IVA)"],
              ["con", "Precio con IVA (desglosar)"]
            ]
          }
        ],
        v => {
          if (isNaN(v.monto)) return null;
          const t = isNaN(v.tasa) ? 12 : v.tasa;
          let base;
          let total;
          if (v.modo === "sin") {
            base = v.monto;
            total = base * (1 + t / 100);
          } else {
            total = v.monto;
            base = total / (1 + t / 100);
          }
          return [
            { texto: "Precio sin IVA: " + q(base) },
            { texto: "IVA (" + t + "%): " + q(total - base) },
            { texto: "Total: " + q(total), fuerte: true }
          ];
        }
      )
    );

    cont.appendChild(
      tarjetaCalculo(
        "🏷️ Descuento",
        [
          { id: "precio", etiqueta: "Precio original en Q", placeholder: "0.00" },
          { id: "desc", etiqueta: "Descuento (%)", placeholder: "20" }
        ],
        v => {
          if (isNaN(v.precio)) return null;
          const d = isNaN(v.desc) ? 0 : v.desc;
          const ahorro = (v.precio * d) / 100;
          return [
            { texto: "Ahorras: " + q(ahorro) },
            { texto: "Precio final: " + q(v.precio - ahorro), fuerte: true }
          ];
        }
      )
    );

    cont.appendChild(
      tarjetaCalculo(
        "🍽️ Propina y dividir cuenta",
        [
          { id: "cuenta", etiqueta: "Cuenta en Q", placeholder: "0.00" },
          { id: "propina", etiqueta: "Propina (%)", valor: 10 },
          { id: "personas", etiqueta: "Personas", valor: 1 }
        ],
        v => {
          if (isNaN(v.cuenta)) return null;
          const p = isNaN(v.propina) ? 0 : v.propina;
          const n = Math.max(1, Math.round(isNaN(v.personas) ? 1 : v.personas));
          const propina = (v.cuenta * p) / 100;
          const total = v.cuenta + propina;
          return [
            { texto: "Propina: " + q(propina) },
            { texto: "Total: " + q(total) },
            { texto: "Por persona (" + n + "): " + q(total / n), fuerte: true }
          ];
        }
      )
    );

    cont.appendChild(
      tarjetaCalculo(
        "％ Porcentaje de una cantidad",
        [
          { id: "pct", etiqueta: "Porcentaje (%)", placeholder: "15" },
          { id: "valor", etiqueta: "De cuánto", placeholder: "200" }
        ],
        v => {
          if (isNaN(v.pct) || isNaN(v.valor)) return null;
          return [
            { texto: fmt(v.pct) + "% de " + fmt(v.valor) + " es:" },
            { texto: fmt((v.valor * v.pct) / 100), fuerte: true }
          ];
        }
      )
    );

    cont.appendChild(
      tarjetaCalculo(
        "❓ ¿Qué porcentaje es A de B?",
        [
          { id: "a", etiqueta: "A", placeholder: "30" },
          { id: "b", etiqueta: "B", placeholder: "200" }
        ],
        v => {
          if (isNaN(v.a) || isNaN(v.b) || v.b === 0) return null;
          return [
            { texto: fmt(v.a) + " es el porcentaje de " + fmt(v.b) + ":" },
            { texto: fmt((v.a / v.b) * 100) + "%", fuerte: true }
          ];
        }
      )
    );

    cont.appendChild(
      tarjetaCalculo(
        "📈 Variación porcentual",
        [
          { id: "ini", etiqueta: "Valor inicial", placeholder: "100" },
          { id: "fin", etiqueta: "Valor final", placeholder: "125" }
        ],
        v => {
          if (isNaN(v.ini) || isNaN(v.fin) || v.ini === 0) return null;
          const cambio = ((v.fin - v.ini) / Math.abs(v.ini)) * 100;
          const tipo = cambio > 0 ? "Aumento" : cambio < 0 ? "Disminución" : "Sin cambio";
          return [
            { texto: tipo + " de:" },
            { texto: fmt(Math.abs(cambio)) + "%", fuerte: true }
          ];
        }
      )
    );
  }

  /* =========================================================
     PESTAÑAS
     ========================================================= */

  tabs.forEach(b => {
    b.addEventListener("click", () => {
      tabs.forEach(x => x.classList.toggle("activo", x === b));
      Object.keys(panels).forEach(k => {
        panels[k].classList.toggle("oculto", k !== b.dataset.tab);
      });
    });
  });

  cargarHistorial();
  pintarHistorial();
  actualizarPantalla();

  pintarCategorias();
  llenarUnidades();

  cargarMonedas();
  pintarMonedas();
  llenarMonedas();
  convertirMoneda();

  construirCalculos();
})();
