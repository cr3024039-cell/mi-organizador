(function () {
  const AVATARES = ["😀", "😎", "🦊", "🐼", "🦁", "🐯", "🐵", "🦄", "🚀", "⭐", "🔥", "🌙"];
  const ACENTOS = [
    { id: "violeta", nombre: "Violeta", grad: "linear-gradient(135deg,#8b5cf6,#6366f1 55%,#3b82f6)" },
    { id: "azul", nombre: "Azul", grad: "linear-gradient(135deg,#3b82f6,#2563eb 55%,#22d3ee)" },
    { id: "fucsia", nombre: "Fucsia", grad: "linear-gradient(135deg,#d946ef,#a855f7 55%,#6366f1)" }
  ];

  const seccion = document.getElementById("modulo-ajustes");
  seccion.innerHTML = `
    <div class="aj-card">
      <h3 class="aj-titulo">👤 Perfil</h3>
      <div class="aj-perfil">
        <div id="aj-avatar" class="avatar"></div>
        <div class="aj-perfil-campos">
          <input id="aj-nombre" type="text" maxlength="30" placeholder="Tu nombre">
          <button id="aj-guardar-nombre" class="aj-btn">Guardar nombre</button>
        </div>
      </div>
      <div class="aj-etiqueta">Avatar</div>
      <div id="aj-avatares" class="aj-avatares"></div>
    </div>

    <div class="aj-card">
      <h3 class="aj-titulo">🎨 Color principal</h3>
      <div id="aj-acentos" class="aj-acentos"></div>
    </div>

    <div class="aj-card">
      <h3 class="aj-titulo">💾 Copia de seguridad</h3>
      <p id="aj-info" class="aj-texto"></p>
      <div class="aj-botones">
        <button id="aj-exportar" class="aj-btn">📤 Exportar copia</button>
        <button id="aj-copiar" class="aj-btn aj-sec">📋 Copiar datos</button>
        <button id="aj-importar" class="aj-btn aj-sec">📥 Importar archivo</button>
        <button id="aj-pegar" class="aj-btn aj-sec">📝 Pegar datos</button>
      </div>
      <input id="aj-archivo" type="file" accept=".json,application/json,text/plain" class="oculto">
    </div>

    <div class="aj-card">
      <h3 class="aj-titulo">⚠️ Zona delicada</h3>
      <p class="aj-texto">Borra todo lo que has guardado en la app. No se puede deshacer.</p>
      <button id="aj-borrar" class="aj-btn aj-peligro">🗑 Borrar todos los datos</button>
    </div>

    <div class="aj-card">
      <h3 class="aj-titulo">ℹ️ Acerca de</h3>
      <p class="aj-texto">Mi Organizador PRO · Fase 1</p>
    </div>

    <div id="aj-dialogo" class="editor oculto">
      <div class="editor-caja">
        <h2>Pegar datos</h2>
        <p class="aj-texto">Pega aquí el texto de tu copia de seguridad.</p>
        <textarea id="aj-texto" placeholder="Pega aquí..."></textarea>
        <div class="editor-botones">
          <button id="aj-dialogo-cancelar" class="btn-sec">Cancelar</button>
          <button id="aj-dialogo-ok" class="btn-pri">Restaurar</button>
        </div>
      </div>
    </div>
  `;

  const $ = id => document.getElementById(id);

  const avatarEl = $("aj-avatar");
  const nombreIn = $("aj-nombre");
  const avataresEl = $("aj-avatares");
  const acentosEl = $("aj-acentos");
  const infoEl = $("aj-info");
  const archivoIn = $("aj-archivo");
  const dialogo = $("aj-dialogo");
  const textoArea = $("aj-texto");

  /* ---------- Perfil ---------- */

  function pintarPerfil() {
    const p = Datos.perfil();
    nombreIn.value = p.nombre;
    avatarEl.textContent = p.avatar || (p.nombre ? p.nombre.trim().charAt(0).toUpperCase() : "👤");

    avataresEl.innerHTML = "";
    AVATARES.forEach(a => {
      const b = crear("button", p.avatar === a ? "activo" : "", a);
      b.addEventListener("click", () => {
        const actual = Datos.perfil();
        Datos.guardarPerfil({ nombre: actual.nombre, avatar: a });
        pintarPerfil();
      });
      avataresEl.appendChild(b);
    });

    const inicial = crear("button", p.avatar ? "" : "activo", "Aa");
    inicial.title = "Usar mi inicial";
    inicial.addEventListener("click", () => {
      const actual = Datos.perfil();
      Datos.guardarPerfil({ nombre: actual.nombre, avatar: "" });
      pintarPerfil();
    });
    avataresEl.appendChild(inicial);
  }

  function guardarNombre() {
    const n = nombreIn.value.trim();
    if (!n) {
      nombreIn.focus();
      return;
    }
    const actual = Datos.perfil();
    Datos.guardarPerfil({ nombre: n, avatar: actual.avatar });
    pintarPerfil();
    alert("Nombre guardado.");
  }

  /* ---------- Color principal ---------- */

  function aplicarAcento(id) {
    try {
      localStorage.setItem("ajustes_acento", id);
    } catch (e) {}
    document.documentElement.setAttribute("data-acento", id === "violeta" ? "" : id);
    pintarAcentos();
  }

  function pintarAcentos() {
    const actual = localStorage.getItem("ajustes_acento") || "violeta";
    acentosEl.innerHTML = "";
    ACENTOS.forEach(a => {
      const b = crear("button", actual === a.id ? "activo" : "", a.nombre);
      b.style.background = a.grad;
      b.addEventListener("click", () => aplicarAcento(a.id));
      acentosEl.appendChild(b);
    });
  }

  /* ---------- Copia de seguridad ---------- */

  function armarCopia() {
    const datos = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      datos[k] = localStorage.getItem(k);
    }
    return JSON.stringify({
      app: "mi-organizador",
      version: 1,
      fecha: new Date().toISOString(),
      datos: datos
    });
  }

  function pintarInfo() {
    let chars = 0;
    const n = localStorage.length;
    for (let i = 0; i < n; i++) {
      const k = localStorage.key(i);
      chars += k.length + (localStorage.getItem(k) || "").length;
    }
    const kb = Math.round((chars / 1024) * 10) / 10;
    const ultima = localStorage.getItem("ajustes_respaldo");
    infoEl.textContent =
      "Datos guardados: " + kb + " KB · " + n + " registros. " +
      (ultima
        ? "Última copia: " + formatearFecha(ultima) + "."
        : "Aún no has hecho ninguna copia. ¡Te recomiendo hacer una!");
  }

  function marcarRespaldo() {
    try {
      localStorage.setItem("ajustes_respaldo", hoyTexto());
    } catch (e) {}
    pintarInfo();
  }

  async function compartirArchivo(texto, nombre) {
    const P = window.Capacitor && window.Capacitor.Plugins;
    if (!P || !P.Filesystem || !P.Share) return false;
    const r = await P.Filesystem.writeFile({
      path: nombre,
      data: texto,
      directory: "CACHE",
      encoding: "utf8"
    });
    await P.Share.share({
      title: "Copia de seguridad",
      text: "Copia de seguridad de Mi Organizador",
      url: r.uri,
      dialogTitle: "Guardar o enviar la copia"
    });
    return true;
  }

  function descargarNavegador(texto, nombre) {
    const blob = new Blob([texto], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = nombre;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function copiarTexto(texto, aviso) {
    function respaldo() {
      const ta = document.createElement("textarea");
      ta.value = texto;
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (e) {}
      ta.remove();
      alert(ok ? aviso : "No se pudo copiar. Prueba con «Exportar copia».");
      if (ok) marcarRespaldo();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(texto)
        .then(() => {
          alert(aviso);
          marcarRespaldo();
        })
        .catch(respaldo);
    } else {
      respaldo();
    }
  }

  async function exportar() {
    const texto = armarCopia();
    const nombre = "mi-organizador-" + hoyTexto() + ".json";
    try {
      if (await compartirArchivo(texto, nombre)) {
        marcarRespaldo();
        return;
      }
    } catch (e) {
      if (e && /cancel/i.test(String(e.message || e))) return;
    }
    try {
      descargarNavegador(texto, nombre);
      marcarRespaldo();
    } catch (e) {
      copiarTexto(texto, "No se pudo crear el archivo. Copié los datos: pégalos en una nota para guardarlos.");
    }
  }

  function restaurar(texto) {
    let obj;
    try {
      obj = JSON.parse(texto);
    } catch (e) {
      alert("El texto o el archivo no es válido.");
      return;
    }
    if (!obj || obj.app !== "mi-organizador" || !obj.datos || typeof obj.datos !== "object") {
      alert("Esto no parece una copia de seguridad de Mi Organizador.");
      return;
    }
    const claves = Object.keys(obj.datos);
    if (!claves.length) {
      alert("La copia está vacía.");
      return;
    }
    if (
      !confirm(
        "Se reemplazarán TODOS los datos actuales por los de la copia (" +
          claves.length +
          " registros). ¿Continuar?"
      )
    ) {
      return;
    }
    localStorage.clear();
    claves.forEach(k => {
      if (typeof obj.datos[k] === "string") localStorage.setItem(k, obj.datos[k]);
    });
    alert("Copia restaurada. La app se va a reiniciar.");
    location.reload();
  }

  function borrarTodo() {
    if (!confirm("¿Borrar TODOS los datos de la app? Esta acción no se puede deshacer.")) return;
    if (
      !confirm(
        "Última confirmación: se perderán tareas, notas, hábitos, ahorros y todo lo demás. ¿Borrar de verdad?"
      )
    ) {
      return;
    }
    localStorage.clear();
    location.reload();
  }

  /* ---------- Eventos ---------- */

  $("aj-guardar-nombre").addEventListener("click", guardarNombre);
  nombreIn.addEventListener("keydown", e => {
    if (e.key === "Enter") guardarNombre();
  });

  $("aj-exportar").addEventListener("click", exportar);
  $("aj-copiar").addEventListener("click", () => {
    copiarTexto(armarCopia(), "Datos copiados. Pégalos en una nota o un mensaje para guardarlos.");
  });

  $("aj-importar").addEventListener("click", () => archivoIn.click());
  archivoIn.addEventListener("change", () => {
    const f = archivoIn.files && archivoIn.files[0];
    if (!f) return;
    const lector = new FileReader();
    lector.onload = () => {
      archivoIn.value = "";
      restaurar(String(lector.result));
    };
    lector.onerror = () => alert("No se pudo leer el archivo.");
    lector.readAsText(f);
  });

  $("aj-pegar").addEventListener("click", () => {
    textoArea.value = "";
    dialogo.classList.remove("oculto");
  });
  $("aj-dialogo-cancelar").addEventListener("click", () => dialogo.classList.add("oculto"));
  $("aj-dialogo-ok").addEventListener("click", () => {
    const t = textoArea.value.trim();
    if (!t) {
      textoArea.focus();
      return;
    }
    dialogo.classList.add("oculto");
    restaurar(t);
  });

  $("aj-borrar").addEventListener("click", borrarTodo);

  function pintarTodo() {
    pintarPerfil();
    pintarAcentos();
    pintarInfo();
  }

  window.refrescar_ajustes = pintarTodo;
  pintarTodo();
})();
