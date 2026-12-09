(function () {
  const CATEGORIAS = [
    { id: "frutas", nombre: "Frutas y verduras", icono: "🥬" },
    { id: "carnes", nombre: "Carnes y pescado", icono: "🥩" },
    { id: "lacteos", nombre: "Lácteos y huevos", icono: "🥛" },
    { id: "panaderia", nombre: "Panadería", icono: "🍞" },
    { id: "despensa", nombre: "Despensa", icono: "🍚" },
    { id: "bebidas", nombre: "Bebidas", icono: "🥤" },
    { id: "limpieza", nombre: "Limpieza y hogar", icono: "🧴" },
    { id: "otros", nombre: "Otros", icono: "📦" }
  ];

  const opcionesCat = CATEGORIAS.map(
    c => '<option value="' + c.id + '">' + c.icono + " " + c.nombre + "</option>"
  ).join("");

  const seccion = document.getElementById("modulo-compras");
  seccion.innerHTML = `
    <div class="cp-tabs">
      <button data-vista="lista" class="activo">🛒 Lista</button>
      <button data-vista="inventario">📦 Inventario</button>
    </div>

    <div id="cp-vista-lista">
      <div class="cp-resumen">
        <span id="cp-resumen-texto"></span>
        <div class="cp-barra"><div id="cp-barra-rel" class="cp-relleno"></div></div>
        <span id="cp-total-texto"></span>
      </div>

      <div class="cp-agregar">
        <input id="cp-nombre" type="text" placeholder="Agregar producto..." autocomplete="off">
        <div class="fila">
          <input id="cp-cantidad" type="number" min="0" step="any" placeholder="Cantidad (1)">
          <input id="cp-precio" type="number" min="0" step="any" placeholder="Precio Q (opcional)">
        </div>
        <select id="cp-categoria">${opcionesCat}</select>
        <button id="cp-agregar-btn" class="cp-principal">Agregar</button>
      </div>

      <div class="cp-acciones">
        <button id="cp-copiar">📋 Copiar lista</button>
        <button id="cp-limpiar">🧹 Quitar comprados</button>
      </div>

      <div id="cp-lista"></div>
    </div>

    <div id="cp-vista-inv" class="oculto">
      <div class="cp-resumen">
        <span id="cp-inv-resumen"></span>
        <span id="cp-inv-mes"></span>
      </div>
      <input id="cp-inv-buscar" class="cp-buscar" type="search" placeholder="Buscar en el inventario...">
      <div id="cp-inv-lista"></div>
    </div>

    <div id="cp-editor" class="editor oculto">
      <div class="editor-caja">
        <h2>Editar producto</h2>
        <input id="cp-ed-nombre" type="text" placeholder="Producto">
        <div class="fila">
          <input id="cp-ed-cantidad" type="number" min="0" step="any" placeholder="Cantidad">
          <input id="cp-ed-precio" type="number" min="0" step="any" placeholder="Precio Q">
        </div>
        <select id="cp-ed-categoria">${opcionesCat}</select>
        <button id="cp-ed-borrar" class="cp-borrar">🗑 Borrar producto</button>
        <div class="editor-botones">
          <button id="cp-ed-cancelar" class="btn-sec">Cancelar</button>
          <button id="cp-ed-guardar" class="btn-pri">Guardar</button>
        </div>
      </div>
    </div>
  `;

  const $ = id => document.getElementById(id);

  const tabs = seccion.querySelectorAll(".cp-tabs button");
  const vistaLista = $("cp-vista-lista");
  const vistaInv = $("cp-vista-inv");

  const resumenTexto = $("cp-resumen-texto");
  const barraRel = $("cp-barra-rel");
  const totalTexto = $("cp-total-texto");
  const inNombre = $("cp-nombre");
  const inCantidad = $("cp-cantidad");
  const inPrecio = $("cp-precio");
  const selCat = $("cp-categoria");
  const lista = $("cp-lista");

  const invResumen = $("cp-inv-resumen");
  const invMes = $("cp-inv-mes");
  const invBuscar = $("cp-inv-buscar");
  const invLista = $("cp-inv-lista");

  const editor = $("cp-editor");
  const edNombre = $("cp-ed-nombre");
  const edCantidad = $("cp-ed-cantidad");
  const edPrecio = $("cp-ed-precio");
  const edCat = $("cp-ed-categoria");

  let items = [];
  let inventario = [];
  let historial = {};
  let editandoId = null;

  function el(tag, clase, texto) {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }

  function q(n) {
    return "Q" + n.toFixed(2);
  }

  function fmtCant(n) {
    return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100);
  }

  function subtotal(it) {
    return it.cantidad * it.precio;
  }

  function categoriaDe(id) {
    return CATEGORIAS.find(c => c.id === id) || CATEGORIAS[CATEGORIAS.length - 1];
  }

  function cargar() {
    const hoy = hoyTexto();
    try {
      const d = JSON.parse(localStorage.getItem("compras"));
      items = Array.isArray(d)
        ? d.map(i => ({
            id: i.id,
            nombre: i.nombre,
            cantidad: i.cantidad > 0 ? i.cantidad : 1,
            precio: i.precio > 0 ? i.precio : 0,
            categoria: i.categoria || "otros",
            comprado: !!i.comprado,
            fechaCompra: i.fechaCompra || ""
          }))
        : [];
    } catch (e) {
      items = [];
    }
    try {
      const d = JSON.parse(localStorage.getItem("compras_inventario"));
      inventario = Array.isArray(d)
        ? d.map(i => ({
            id: i.id,
            nombre: i.nombre,
            cantidad: i.cantidad > 0 ? i.cantidad : 1,
            precio: i.precio > 0 ? i.precio : 0,
            categoria: i.categoria || "otros",
            fechaCompra: i.fechaCompra || hoy
          }))
        : [];
    } catch (e) {
      inventario = [];
    }
    try {
      const h = JSON.parse(localStorage.getItem("compras_historial"));
      historial = h && typeof h === "object" && !Array.isArray(h) ? h : {};
    } catch (e) {
      historial = {};
    }
  }

  function guardar() {
    localStorage.setItem("compras", JSON.stringify(items));
    localStorage.setItem("compras_inventario", JSON.stringify(inventario));
    localStorage.setItem("compras_historial", JSON.stringify(historial));
  }

  function recordar(nombre, precio, categoria) {
    historial[nombre.toLowerCase()] = {
      nombre: nombre,
      precio: precio,
      categoria: categoria
    };
    const claves = Object.keys(historial);
    if (claves.length > 200) delete historial[claves[0]];
  }

  /* ---------- LISTA ---------- */

  function pintar() {
    lista.innerHTML = "";

    const pendientes = items.filter(i => !i.comprado);
    const comprados = items.filter(i => i.comprado);
    const estimado = pendientes.reduce((s, i) => s + subtotal(i), 0);
    const enCarrito = comprados.reduce((s, i) => s + subtotal(i), 0);

    if (!items.length) {
      resumenTexto.textContent = "Tu lista está vacía";
      totalTexto.textContent = "";
      barraRel.style.width = "0%";
      lista.appendChild(el("p", "vacio", "Agrega tu primer producto 👆"));
      return;
    }

    resumenTexto.textContent =
      "🛒 Por comprar: " + pendientes.length + " · Estimado: " + q(estimado);
    totalTexto.textContent = "✅ En el carrito: " + comprados.length + " · " + q(enCarrito);
    barraRel.style.width = Math.round((comprados.length / items.length) * 100) + "%";

    CATEGORIAS.forEach(cat => {
      const deCat = items
        .filter(i => i.categoria === cat.id)
        .sort((a, b) => {
          if (a.comprado !== b.comprado) return a.comprado ? 1 : -1;
          return a.id - b.id;
        });
      if (!deCat.length) return;

      const subCat = deCat.reduce((s, i) => s + subtotal(i), 0);
      lista.appendChild(
        el(
          "h3",
          "cp-cat",
          cat.icono + " " + cat.nombre + (subCat > 0 ? " · " + q(subCat) : "")
        )
      );

      deCat.forEach(it => {
        const fila = el("div", "cp-item" + (it.comprado ? " comprado" : ""));

        const check = document.createElement("input");
        check.type = "checkbox";
        check.checked = it.comprado;
        check.addEventListener("change", () => {
          it.comprado = check.checked;
          it.fechaCompra = check.checked ? hoyTexto() : "";
          guardar();
          pintar();
        });

        const info = el("div", "cp-info");
        info.addEventListener("click", () => abrirEditor(it.id));
        info.appendChild(el("div", "cp-nombre", it.nombre));

        let detalle = "Cantidad: " + fmtCant(it.cantidad);
        if (it.precio > 0) detalle += " × " + q(it.precio);
        info.appendChild(el("div", "cp-detalle", detalle));

        fila.append(check, info);
        if (it.precio > 0) fila.appendChild(el("div", "cp-total-item", q(subtotal(it))));
        lista.appendChild(fila);
      });
    });

    const totalTodo = estimado + enCarrito;
    const sinPrecio = items.filter(i => i.precio <= 0).length;

    const pie = el("div", "cp-final");
    pie.appendChild(el("div", "cp-final-total", "💰 Total: " + q(totalTodo)));
    pie.appendChild(
      el(
        "div",
        "cp-final-detalle",
        "✅ Comprado: " + q(enCarrito) + " · 🛒 Falta: " + q(estimado)
      )
    );
    if (sinPrecio > 0) {
      pie.appendChild(
        el(
          "div",
          "cp-final-detalle",
          sinPrecio + (sinPrecio === 1 ? " producto sin precio" : " productos sin precio")
        )
      );
    }
    lista.appendChild(pie);
  }

  function agregar() {
    const nombre = inNombre.value.trim();
    if (!nombre) {
      inNombre.focus();
      return;
    }
    let cant = parseFloat(inCantidad.value);
    if (isNaN(cant) || cant <= 0) cant = 1;
    let precio = parseFloat(inPrecio.value);
    if (isNaN(precio) || precio < 0) precio = 0;

    items.push({
      id: Date.now(),
      nombre: nombre,
      cantidad: cant,
      precio: precio,
      categoria: selCat.value,
      comprado: false,
      fechaCompra: ""
    });
    recordar(nombre, precio, selCat.value);
    guardar();

    inNombre.value = "";
    inCantidad.value = "";
    inPrecio.value = "";
    pintar();
    inNombre.focus();
  }

  function autocompletar() {
    const h = historial[inNombre.value.trim().toLowerCase()];
    if (!h) return;
    if (!inPrecio.value && h.precio > 0) inPrecio.value = h.precio;
    selCat.value = h.categoria;
  }

  function abrirEditor(id) {
    const it = items.find(x => x.id === id);
    if (!it) return;
    editandoId = id;
    edNombre.value = it.nombre;
    edCantidad.value = it.cantidad;
    edPrecio.value = it.precio > 0 ? it.precio : "";
    edCat.value = it.categoria;
    editor.classList.remove("oculto");
  }

  function cerrarEditor() {
    editor.classList.add("oculto");
    editandoId = null;
  }

  function guardarEdicion() {
    const it = items.find(x => x.id === editandoId);
    if (!it) {
      cerrarEditor();
      return;
    }
    const nombre = edNombre.value.trim();
    if (!nombre) {
      edNombre.focus();
      return;
    }
    let cant = parseFloat(edCantidad.value);
    if (isNaN(cant) || cant <= 0) cant = 1;
    let precio = parseFloat(edPrecio.value);
    if (isNaN(precio) || precio < 0) precio = 0;

    it.nombre = nombre;
    it.cantidad = cant;
    it.precio = precio;
    it.categoria = edCat.value;
    recordar(nombre, precio, it.categoria);
    guardar();
    cerrarEditor();
    pintar();
  }

  function borrarItem() {
    if (editandoId === null) return;
    if (!confirm("¿Borrar este producto?")) return;
    items = items.filter(x => x.id !== editandoId);
    guardar();
    cerrarEditor();
    pintar();
  }

  function quitarComprados() {
    const comprados = items.filter(i => i.comprado);
    if (!comprados.length) {
      alert("No hay productos comprados para quitar.");
      return;
    }
    if (
      !confirm(
        "¿Quitar de la lista los productos ya comprados? Se guardarán en el Inventario con su fecha de compra."
      )
    ) {
      return;
    }
    const hoy = hoyTexto();
    comprados.forEach(i => {
      inventario.push({
        id: i.id,
        nombre: i.nombre,
        cantidad: i.cantidad,
        precio: i.precio,
        categoria: i.categoria,
        fechaCompra: i.fechaCompra || hoy
      });
    });
    items = items.filter(i => !i.comprado);
    guardar();
    pintar();
    pintarInventario();
  }

  function textoLista() {
    const pendientes = items.filter(i => !i.comprado);
    if (!pendientes.length) return "";
    let txt = "🛒 Lista de compras\n";
    CATEGORIAS.forEach(cat => {
      const deCat = pendientes.filter(i => i.categoria === cat.id);
      if (!deCat.length) return;
      txt += "\n" + cat.icono + " " + cat.nombre + "\n";
      deCat.forEach(i => {
        txt += "• " + i.nombre + (i.cantidad !== 1 ? " (x" + fmtCant(i.cantidad) + ")" : "") + "\n";
      });
    });
    const estimado = pendientes.reduce((s, i) => s + subtotal(i), 0);
    if (estimado > 0) txt += "\nTotal estimado: " + q(estimado);
    return txt.trim();
  }

  function copiarLista() {
    const txt = textoLista();
    if (!txt) {
      alert("No hay productos pendientes para copiar.");
      return;
    }

    function respaldo() {
      const ta = document.createElement("textarea");
      ta.value = txt;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        alert("Lista copiada. Ya puedes pegarla en WhatsApp.");
      } catch (e) {
        alert("No se pudo copiar la lista.");
      }
      ta.remove();
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(txt)
        .then(() => alert("Lista copiada. Ya puedes pegarla en WhatsApp."))
        .catch(respaldo);
    } else {
      respaldo();
    }
  }

  /* ---------- INVENTARIO ---------- */

  function volverAComprar(it, boton) {
    items.push({
      id: Date.now(),
      nombre: it.nombre,
      cantidad: it.cantidad,
      precio: it.precio,
      categoria: it.categoria,
      comprado: false,
      fechaCompra: ""
    });
    guardar();
    pintar();
    boton.textContent = "✓";
    boton.disabled = true;
    setTimeout(() => {
      boton.textContent = "🔁";
      boton.disabled = false;
    }, 1500);
  }

  function quitarDeInventario(id) {
    if (!confirm("¿Quitar este producto del inventario?")) return;
    inventario = inventario.filter(x => x.id !== id);
    guardar();
    pintarInventario();
  }

  function pintarInventario() {
    invLista.innerHTML = "";
    const hoy = hoyTexto();
    const mes = hoy.slice(0, 7);

    const totalInv = inventario.reduce((s, i) => s + subtotal(i), 0);
    const totalMes = inventario
      .filter(i => i.fechaCompra.slice(0, 7) === mes)
      .reduce((s, i) => s + subtotal(i), 0);

    invResumen.textContent =
      "📦 " + inventario.length + (inventario.length === 1 ? " producto" : " productos") +
      " guardados · Total: " + q(totalInv);
    invMes.textContent = "📅 Gastado este mes: " + q(totalMes);

    if (!inventario.length) {
      invLista.appendChild(
        el(
          "p",
          "vacio",
          "Aquí aparecerán tus compras. Marca productos como comprados y toca «Quitar comprados»."
        )
      );
      return;
    }

    const texto = invBuscar.value.trim().toLowerCase();
    const visibles = inventario.filter(i => !texto || i.nombre.toLowerCase().includes(texto));

    if (!visibles.length) {
      invLista.appendChild(el("p", "vacio", "No se encontraron productos."));
      return;
    }

    const fechas = Array.from(new Set(visibles.map(i => i.fechaCompra))).sort().reverse();

    fechas.forEach(f => {
      const delDia = visibles.filter(i => i.fechaCompra === f);
      const totalDia = delDia.reduce((s, i) => s + subtotal(i), 0);
      const dias = diasEntre(f, hoy);
      let rel;
      if (dias <= 0) rel = "hoy";
      else if (dias === 1) rel = "ayer";
      else rel = "hace " + dias + " días";

      invLista.appendChild(
        el(
          "h3",
          "cp-cat",
          "📅 " + formatearFecha(f) + " (" + rel + ")" + (totalDia > 0 ? " · " + q(totalDia) : "")
        )
      );

      delDia.forEach(it => {
        const cat = categoriaDe(it.categoria);
        const fila = el("div", "cp-item");

        const info = el("div", "cp-info");
        info.style.cursor = "default";
        info.appendChild(el("div", "cp-nombre", it.nombre));
        let detalle = "Cantidad: " + fmtCant(it.cantidad);
        if (it.precio > 0) detalle += " × " + q(it.precio);
        info.appendChild(el("div", "cp-detalle", detalle));

        const bComprar = el("button", "cp-mini", "🔁");
        bComprar.addEventListener("click", () => volverAComprar(it, bComprar));
        const bBorrar = el("button", "cp-mini", "🗑");
        bBorrar.addEventListener("click", () => quitarDeInventario(it.id));

        fila.append(el("span", "cp-inv-icono", cat.icono), info);
        if (it.precio > 0) fila.appendChild(el("div", "cp-total-item", q(subtotal(it))));
        fila.append(bComprar, bBorrar);
        invLista.appendChild(fila);
      });
    });
  }

  /* ---------- EVENTOS ---------- */

  tabs.forEach(b => {
    b.addEventListener("click", () => {
      const esLista = b.dataset.vista === "lista";
      tabs.forEach(x => x.classList.toggle("activo", x === b));
      vistaLista.classList.toggle("oculto", !esLista);
      vistaInv.classList.toggle("oculto", esLista);
      if (!esLista) pintarInventario();
    });
  });

  $("cp-agregar-btn").addEventListener("click", agregar);
  inNombre.addEventListener("keydown", e => {
    if (e.key === "Enter") agregar();
  });
  inNombre.addEventListener("input", autocompletar);
  $("cp-copiar").addEventListener("click", copiarLista);
  $("cp-limpiar").addEventListener("click", quitarComprados);
  $("cp-ed-cancelar").addEventListener("click", cerrarEditor);
  $("cp-ed-guardar").addEventListener("click", guardarEdicion);
  $("cp-ed-borrar").addEventListener("click", borrarItem);
  invBuscar.addEventListener("input", pintarInventario);

  cargar();
  pintar();
  pintarInventario();
})();
