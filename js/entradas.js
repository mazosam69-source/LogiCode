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
    for (const entrada of activos.get(elemento) || []) entrada.cancel();
    activos.delete(elemento);
  }

  const observador = new IntersectionObserver((cambios) => {
    if (cerrado) return;
    for (const {target: elemento, isIntersecting: visible} of cambios) {
      if (!visible || atendidos.has(elemento)) continue;
      detenerEntrada(elemento);
      if (preferencia.matches || elemento.matches(":focus-within")) continue;
      const orden = Math.min(4, Math.max(0, Number(elemento.dataset.entrada) || 0));
      const esMovil = matchMedia("(max-width: 46.999rem)").matches;
      const entradas = [elemento.animate([
        { opacity: 0, transform: `translateY(${esMovil ? 24 : 34}px) scale(.97)` },
        { opacity: 1, transform: "translateY(0) scale(1)" }
      ], {
        duration: 480,
        delay: orden * 90,
        easing: "cubic-bezier(.2,.7,.2,1)",
        fill: "backwards"
      })];
      for (const visual of elemento.querySelectorAll(".vista img, .prototipo")) {
        entradas.push(visual.animate([
          { transform: `scale(${esMovil ? 1.12 : 1.16})` },
          { transform: "scale(1)" }
        ], {
          duration: 820,
          delay: orden * 90,
          easing: "cubic-bezier(.2,.7,.22,1)",
          fill: "backwards"
        }));
      }
      activos.set(elemento, entradas);
      let pendientes = entradas.length;
      const finalizar = () => {
        pendientes--;
        if (pendientes === 0 && activos.get(elemento) === entradas) activos.delete(elemento);
      };
      for (const entrada of entradas) entrada.onfinish = entrada.oncancel = finalizar;
    }
  }, { threshold: 0 });

  function mostrarFoco(evento) {
    for (const elemento of elementos) {
      if (elemento.contains(evento.target)) detenerEntrada(elemento);
    }
  }

  function cancelarActivas() {
    for (const entradas of activos.values()) {
      for (const entrada of entradas) entrada.cancel();
    }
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
