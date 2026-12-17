function prepararSolicitud(elegidos) {
  const mensaje = document.getElementById("mensaje");
  const correo = document.getElementById("destino").getAttribute("href");
  const preparar = document.getElementById("preparar");
  const copiar = document.getElementById("copiar");
  const aviso = document.getElementById("aviso");

  document.getElementById("sin-servicios").hidden = true;
  document.getElementById("resumen").hidden = false;
  document.getElementById("editar").href = rutaConSeleccion("catalogo-pro.html", elegidos);
  mensaje.value = "Hola, LogiCode. Me gustaría cotizar lo siguiente.\n\n" +
    elegidos.map(({ nombre }) => "• " + nombre).join("\n") + "\n\n¿Qué información necesitas para empezar?";

  function actualizarCorreo() {
    const texto = mensaje.value.trim();
    preparar.hidden = copiar.hidden = !texto;
    aviso.textContent = texto ? "" : "Escribe tu consulta antes de continuar.";
    preparar.href = correo + "?subject=" + encodeURIComponent("Cotización web") +
      "&body=" + encodeURIComponent(texto.replace(/\n/g, "\r\n"));
  }

  mensaje.addEventListener("input", actualizarCorreo);
  copiar.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(mensaje.value);
      aviso.textContent = "Mensaje copiado.";
    } catch {
      mensaje.focus();
      mensaje.select();
      aviso.textContent = "Seleccioné el texto para que lo copies desde tu dispositivo.";
    }
  });
  actualizarCorreo();
}

const elegidos = leerSeleccion();
if (elegidos.length) prepararSolicitud(elegidos);
