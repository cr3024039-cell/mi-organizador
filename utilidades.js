function textoFecha(d) {
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + mes + "-" + dia;
}

function hoyTexto() {
  return textoFecha(new Date());
}

function aFecha(texto) {
  const p = texto.split("-");
  return new Date(+p[0], +p[1] - 1, +p[2]);
}

function restarDias(texto, n) {
  const d = aFecha(texto);
  d.setDate(d.getDate() - n);
  return textoFecha(d);
}

function diasEntre(a, b) {
  return Math.round((aFecha(b) - aFecha(a)) / 86400000);
}

function formatearFecha(texto) {
  return texto.split("-").reverse().join("/");
}

function crear(tag, clase, texto) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

function fmtQ(n) {
  return (
    "Q" + n.toLocaleString("es-GT", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  );
}

function fmtMin(n) {
  if (n < 60) return n + " min";
  const h = Math.floor(n / 60);
  const m = n % 60;
  return h + " h" + (m ? " " + m + " min" : "");
}
