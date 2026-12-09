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
