(function () {
  const seccion = document.getElementById("modulo-pomodoro");
  seccion.innerHTML = `
    <div class="pomo-modos">
      <button data-modo="enfoque" class="activo">Enfoque</button>
      <button data-modo="corto">Descanso corto</button>
      <button data-modo="largo">Descanso largo</button>
    </div>

    <div class="pomo-reloj">
      <svg viewBox="0 0 240 240">
        <circle class="pomo-fondo" cx="120" cy="120" r="108"></circle>
        <circle id="pomo-progreso" class="pomo-progreso" cx="120" cy="120" r="108"></circle>
      </svg>
      <div class="pomo-tiempo">
        <span id="pomo-texto">25:00</span>
        <span id="pomo-modo-texto">Enfoque</span>
      </div>
    </div>

    <input id="pomo-etiqueta" class="pomo-etiqueta" type="text" placeholder="¿En qué te vas a enfocar? (opcional)">

    <div class="pomo-botones">
      <button id="pomo-reiniciar">↺</button>
      <button id="pomo-iniciar">▶ Iniciar</button>
      <button id="pomo-saltar">⏭</button>
    </div>

    <p id="pomo-aviso" class="pomo-aviso"></p>
    <div id="pomo-resumen" class="pomo-resumen"></div>

    <details class="pomo-ajustes">
      <summary>⚙️ Ajustes de tiempo</summary>
      <label>Enfoque (min) <input id="pomo-ajuste-enfoque" type="number" min="1" max="180"></label>
      <label>Descanso corto (min) <input id="pomo-ajuste-corto" type="number" min="1" max="180"></label>
      <label>Descanso largo (min) <input id="pomo-ajuste-largo" type="number" min="1" max="180"></label>
    </details>
  `;

  const NOMBRES = { enfoque: "Enfoque", corto: "Descanso corto", largo: "Descanso largo" };
  const CIRCUNFERENCIA = 2 * Math.PI * 108;
  const ID_NOTI = 1100000001;

  const Notis =
    window.Capacitor && window.Capacitor.Plugins
      ? window.Capacitor.Plugins.LocalNotifications
      : null;

  const texto = document.getElementById("pomo-texto");
  const textoModo = document.getElementById("pomo-modo-texto");
  const anillo = document.getElementById("pomo-progreso");
  const btnIniciar = document.getElementById("pomo-iniciar");
  const btnReiniciar = document.getElementById("pomo-reiniciar");
  const btnSaltar = document.getElementById("pomo-saltar");
  const etiqueta = document.getElementById("pomo-etiqueta");
  const aviso = document.getElementById("pomo-aviso");
  const resumen = document.getElementById("pomo-resumen");
  const botonesModo = seccion.querySelectorAll(".pomo-modos button");
  const ajustes = {
    enfoque: document.getElementById("pomo-ajuste-enfoque"),
    corto: document.getElementById("pomo-ajuste-corto"),
    largo: document.getElementById("pomo-ajuste-largo")
  };

  anillo.style.strokeDasharray = CIRCUNFERENCIA;

  let duraciones = { enfoque: 25, corto: 5, largo: 15 };
  let modo = "enfoque";
  let ciclo = 0;
  let corriendo = false;
  let finTs = 0;
  let restanteMs = 0;
  let timer = null;

  function total() {
    return duraciones[modo] * 60000;
  }

  function restante() {
    return corriendo ? Math.max(0, finTs - Date.now()) : restanteMs;
  }

  function guardarConfig() {
    localStorage.setItem("pomodoro_config", JSON.stringify(duraciones));
  }

  function cargarConfig() {
    try {
      const c = JSON.parse(localStorage.getItem("pomodoro_config"));
      if (c && c.enfoque && c.corto && c.largo) duraciones = c;
    } catch (e) {}
    ajustes.enfoque.value = duraciones.enfoque;
    ajustes.corto.value = duraciones.corto;
    ajustes.largo.value = duraciones.largo;
  }

  function guardarEstado() {
    localStorage.setItem(
      "pomodoro_estado",
      JSON.stringify({
        modo: modo,
        ciclo: ciclo,
        corriendo: corriendo,
        finTs: finTs,
        restanteMs: restanteMs
      })
    );
  }

  function cargarEstado() {
    try {
      const e = JSON.parse(localStorage.getItem("pomodoro_estado"));
      if (!e || !NOMBRES[e.modo]) return;
      modo = e.modo;
      ciclo = e.ciclo || 0;
      corriendo = !!e.corriendo;
      finTs = e.finTs || 0;
      restanteMs = isFinite(e.restanteMs) ? e.restanteMs : total();
    } catch (err) {}
  }

  function cargarStats() {
    const hoy = hoyTexto();
    try {
      const s = JSON.parse(localStorage.getItem("pomodoro_stats"));
      if (s && s.fecha === hoy) return s;
    } catch (e) {}
    return { fecha: hoy, sesiones: 0, minutos: 0 };
  }

  function registrarSesion() {
    const s = cargarStats();
    s.sesiones += 1;
    s.minutos += duraciones.enfoque;
    localStorage.setItem("pomodoro_stats", JSON.stringify(s));
  }

  function pintarResumen() {
    const s = cargarStats();
    resumen.textContent =
      "🍅 Sesiones hoy: " + s.sesiones + " · ⏱️ " + s.minutos + " min enfocados";
  }

  async function programarNoti(cuando) {
    if (!Notis) return;
    try {
      const permiso = await Notis.requestPermissions();
      if (permiso.display !== "granted") return;
      await Notis.cancel({ notifications: [{ id: ID_NOTI }] });
      const cuerpo =
        modo === "enfoque"
          ? "¡Sesión de enfoque terminada! Toma un descanso."
          : "Descanso terminado. ¡A enfocarse!";
      await Notis.schedule({
        notifications: [
          {
            id: ID_NOTI,
            title: "Temporizador",
            body: cuerpo,
            schedule: { at: new Date(cuando), allowWhileIdle: true }
          }
        ]
      });
    } catch (e) {}
  }

  async function cancelarNoti() {
    if (!Notis) return;
    try {
      await Notis.cancel({ notifications: [{ id: ID_NOTI }] });
    } catch (e) {}
  }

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

  function pintar() {
    const ms = restante();
    const seg = Math.ceil(ms / 1000);
    const mm = String(Math.floor(seg / 60)).padStart(2, "0");
    const ss = String(seg % 60).padStart(2, "0");
    texto.textContent = mm + ":" + ss;
    textoModo.textContent = NOMBRES[modo];
    anillo.style.strokeDashoffset = CIRCUNFERENCIA * (1 - ms / total());
    seccion.dataset.modo = modo;

    if (corriendo) {
      btnIniciar.textContent = "⏸ Pausar";
    } else if (ms < total()) {
      btnIniciar.textContent = "▶ Continuar";
    } else {
      btnIniciar.textContent = "▶ Iniciar";
    }

    botonesModo.forEach(b => {
      b.classList.toggle("activo", b.dataset.modo === modo);
    });
  }

  function detenerIntervalo() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function iniciarIntervalo() {
    detenerIntervalo();
    timer = setInterval(tick, 250);
  }

  function tick() {
    if (restante() <= 0) {
      terminar(false);
    } else {
      pintar();
    }
  }

  function iniciar() {
    if (corriendo) return;
    if (restanteMs <= 0) restanteMs = total();
    finTs = Date.now() + restanteMs;
    corriendo = true;
    aviso.textContent = "";
    programarNoti(finTs);
    iniciarIntervalo();
    guardarEstado();
    pintar();
  }

  function pausar() {
    restanteMs = restante();
    corriendo = false;
    detenerIntervalo();
    cancelarNoti();
    guardarEstado();
    pintar();
  }

  function cambiarModo(nuevo) {
    detenerIntervalo();
    corriendo = false;
    modo = nuevo;
    restanteMs = total();
    cancelarNoti();
    guardarEstado();
    pintar();
  }

  function terminar(silencioso) {
    detenerIntervalo();
    corriendo = false;

    let siguiente;
    if (modo === "enfoque") {
      registrarSesion();
      ciclo += 1;
      siguiente = ciclo % 4 === 0 ? "largo" : "corto";
      aviso.textContent = "🍅 ¡Sesión completada! Toma un descanso.";
    } else {
      siguiente = "enfoque";
      aviso.textContent = "☕ Descanso terminado. ¡A enfocarse!";
    }

    if (!silencioso) pitar();

    modo = siguiente;
    restanteMs = total();
    guardarEstado();
    pintar();
    pintarResumen();
  }

  function saltar() {
    cambiarModo(modo === "enfoque" ? "corto" : "enfoque");
    aviso.textContent = "";
  }

  function leerAjuste(clave) {
    let v = parseInt(ajustes[clave].value, 10);
    if (!v || v < 1) v = duraciones[clave];
    if (v > 180) v = 180;
    ajustes[clave].value = v;
    duraciones[clave] = v;
  }

  function guardarAjustes() {
    leerAjuste("enfoque");
    leerAjuste("corto");
    leerAjuste("largo");
    guardarConfig();
    if (!corriendo) {
      restanteMs = total();
      guardarEstado();
    }
    pintar();
  }

  btnIniciar.addEventListener("click", () => {
    if (corriendo) {
      pausar();
    } else {
      iniciar();
    }
  });

  btnReiniciar.addEventListener("click", () => {
    cambiarModo(modo);
    aviso.textContent = "";
  });

  btnSaltar.addEventListener("click", saltar);

  botonesModo.forEach(b => {
    b.addEventListener("click", () => {
      cambiarModo(b.dataset.modo);
      aviso.textContent = "";
    });
  });

  Object.keys(ajustes).forEach(k => {
    ajustes[k].addEventListener("change", guardarAjustes);
  });

  cargarConfig();
  restanteMs = total();
  cargarEstado();

  if (corriendo) {
    if (finTs <= Date.now()) {
      terminar(true);
    } else {
      iniciarIntervalo();
    }
  }

  pintar();
  pintarResumen();
})();
