/* Entrada progresiva para páginas estáticas. Cargar con defer.
   En una aplicación por componentes, exportar la función y limpiar al desmontar. */
function activarEntradas(raiz = document) {
  const terminar = () => {};
  if (typeof IntersectionObserver !== "function" ||
      typeof matchMedia !== "function" || !Element.prototype.animate) return terminar;

  const preferencia = matchMedia("(prefers-reduced-motion: reduce)");
  if (!preferencia.addEventListener) return terminar;

  const elementos = [...raiz.querySelectorAll("[data-entrada]")];
  const activos = new Map();
  const atendidos = new WeakSet();

  function detenerEntrada(elemento) {
    atendidos.add(elemento);
    observador.unobserve(elemento);
    activos.get(elemento)?.cancel();
    activos.delete(elemento);
  }

  const observador = new IntersectionObserver((cambios) => {
    if (cerrado) return;
    for (const {target: elemento, isIntersecting: visible} of cambios) {
      if (!visible || atendidos.has(elemento)) continue;
      detenerEntrada(elemento);
      if (preferencia.matches || elemento.matches(":focus-within")) continue;
      const orden = Math.min(4, Math.max(0, Number(elemento.dataset.entrada) || 0));
      const entrada = elemento.animate([
        { opacity: 0, transform: "translateY(18px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], {
        duration: 480,
        delay: orden * 60,
        easing: "cubic-bezier(.2,.7,.2,1)",
        fill: "backwards"
      });
      activos.set(elemento, entrada);
      entrada.onfinish = entrada.oncancel = () => activos.delete(elemento);
    }
  }, { threshold: 0 });

  function mostrarFoco(evento) {
    for (const elemento of elementos) {
      if (elemento.contains(evento.target)) detenerEntrada(elemento);
    }
  }

  function cancelarActivas() {
    for (const entrada of activos.values()) entrada.cancel();
    activos.clear();
  }

  let cerrado = false;
  function desactivar() {
    cerrado = true;
    observador.disconnect();
    cancelarActivas();
    preferencia.removeEventListener("change", cancelarActivas);
    raiz.removeEventListener("focusin", mostrarFoco);
  }

  raiz.addEventListener("focusin", mostrarFoco);
  preferencia.addEventListener("change", cancelarActivas);
  elementos.forEach((elemento) => observador.observe(elemento));
  return desactivar;
}
