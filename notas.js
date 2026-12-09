(function () {
  const seccion = document.getElementById("modulo-notas");
  seccion.innerHTML =
    '<input id="notas-buscar" class="notas-buscar" type="search" placeholder="Buscar notas...">' +
    '<button id="notas-nueva" class="notas-nueva">＋ Nueva nota</button>' +
    '<div id="notas-lista"></div>' +
    '<div id="notas-editor" class="editor oculto">' +
    '  <div class="editor-caja">' +
    '    <h2 id="notas-editor-titulo">Nueva nota</h2>' +
    '    <input id="notas-titulo" type="text" placeholder="Título">' +
    '    <textarea id="notas-texto" placeholder="Escribe aquí..."></textarea>' +
    '    <div class="notas-extra">' +
    '      <button id="notas-fijar">📌 Fijar</button>' +
    '      <button id="notas-borrar">🗑 Borrar</button>' +
    '    </div>' +
    '    <div class="editor-botones">' +
    '      <button id="notas-cancelar" class="btn-sec">Cancelar</button>' +
    '      <button id="notas-guardar" class="btn-pri">Guardar</button>' +
    '    </div>' +
    '  </div>' +
    '</div>';

  const buscar = document.getElementById("notas-buscar");
  const btnNueva = document.getElementById("notas-nueva");
  const listaNotas = document.getElementById("notas-lista");
  const editor = document.getElementById("notas-editor");
  const editorTitulo = document.getElementById("notas-editor-titulo");
  const inputTitulo = document.getElementById("notas-titulo");
  const inputTexto = document.getElementById("notas-texto");
  const btnFijar = document.getElementById("notas-fijar");
  const btnBorrar = document.getElementById("notas-borrar");
  const btnCancelar = document.getElementById("notas-cancelar");
  const btnGuardar = document.getElementById("notas-guardar");

  let notas = [];
  let editandoId = null;
  let fijadaTemp = false;

  function cargar() {
    try {
      const guardado = localStorage.getItem("notas");
      notas = guardado ? JSON.parse(guardado) : [];
    } catch (e) {
      notas = [];
    }
  }

  function guardarDatos() {
    localStorage.setItem("notas", JSON.stringify(notas));
  }

  function textoFijar() {
    btnFijar.textContent = fijadaTemp ? "📌 Fijada" : "📌 Fijar";
  }

  function abrirEditor(id) {
    editandoId = id;
    if (id === null) {
      editorTitulo.textContent = "Nueva nota";
      inputTitulo.value = "";
      inputTexto.value = "";
      fijadaTemp = false;
      btnBorrar.classList.add("oculto");
    } else {
      const n = notas.find(x => x.id === id);
      if (!n) return;
      editorTitulo.textContent = "Editar nota";
      inputTitulo.value = n.titulo;
      inputTexto.value = n.texto;
      fijadaTemp = n.fijada;
      btnBorrar.classList.remove("oculto");
    }
    textoFijar();
    editor.classList.remove("oculto");
    if (id === null) inputTitulo.focus();
  }

  function cerrarEditor() {
    editor.classList.add("oculto");
    editandoId = null;
  }

  function guardarNota() {
    const titulo = inputTitulo.value.trim();
    const texto = inputTexto.value.trim();

    if (!titulo && !texto) {
      cerrarEditor();
      return;
    }

    if (editandoId === null) {
      notas.push({
        id: Date.now(),
        titulo: titulo,
        texto: texto,
        fijada: fijadaTemp,
        fecha: Date.now()
      });
    } else {
      const n = notas.find(x => x.id === editandoId);
      if (n) {
        n.titulo = titulo;
        n.texto = texto;
        n.fijada = fijadaTemp;
        n.fecha = Date.now();
      }
    }

    guardarDatos();
    cerrarEditor();
    mostrar();
  }

  function borrarNota() {
    if (editandoId === null) return;
    if (!confirm("¿Borrar esta nota?")) return;
    notas = notas.filter(x => x.id !== editandoId);
    guardarDatos();
    cerrarEditor();
    mostrar();
  }

  function mostrar() {
    listaNotas.innerHTML = "";
    const q = buscar.value.trim().toLowerCase();

    const visibles = notas
      .filter(n => {
        if (!q) return true;
        return (
          n.titulo.toLowerCase().includes(q) ||
          n.texto.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.fijada !== b.fijada) return a.fijada ? -1 : 1;
        return b.fecha - a.fecha;
      });

    if (visibles.length === 0) {
      const vacio = document.createElement("p");
      vacio.className = "vacio";
      vacio.textContent = q
        ? "No se encontraron notas."
        : "Aún no tienes notas. Crea la primera 👆";
      listaNotas.appendChild(vacio);
      return;
    }

    visibles.forEach(n => {
      const tarjeta = document.createElement("div");
      tarjeta.className = "nota" + (n.fijada ? " fijada" : "");
      tarjeta.addEventListener("click", () => abrirEditor(n.id));

      const titulo = document.createElement("h3");
      titulo.textContent = (n.fijada ? "📌 " : "") + (n.titulo || "Sin título");

      const resumen = document.createElement("p");
      resumen.textContent = n.texto;

      const fecha = document.createElement("small");
      fecha.textContent = new Date(n.fecha).toLocaleDateString("es-GT", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });

      tarjeta.appendChild(titulo);
      if (n.texto) tarjeta.appendChild(resumen);
      tarjeta.appendChild(fecha);
      listaNotas.appendChild(tarjeta);
    });
  }

  buscar.addEventListener("input", mostrar);
  btnNueva.addEventListener("click", () => abrirEditor(null));
  btnFijar.addEventListener("click", () => {
    fijadaTemp = !fijadaTemp;
    textoFijar();
  });
  btnBorrar.addEventListener("click", borrarNota);
  btnCancelar.addEventListener("click", cerrarEditor);
  btnGuardar.addEventListener("click", guardarNota);

  cargar();
  mostrar();
})();
