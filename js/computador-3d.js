function activarComputador3D() {
  const escenario = document.getElementById("escenario-computador");
  const instruccion = document.getElementById("instruccion-computador");
  let giroHorizontal = -24;
  let inclinacion = -8;
  let punteroActivo = null;
  let posicionX = 0;
  let posicionY = 0;
  let actualizacionPendiente = false;

  function programarRotacion() {
    if (actualizacionPendiente) return;
    actualizacionPendiente = true;
    requestAnimationFrame(() => {
      escenario.style.setProperty("--angulo-x", inclinacion + "deg");
      escenario.style.setProperty("--angulo-y", giroHorizontal + "deg");
      actualizacionPendiente = false;
    });
  }

  function iniciarArrastre(evento) {
    if (punteroActivo !== null) return;
    if (evento.pointerType === "mouse" && evento.button !== 0) return;
    punteroActivo = evento.pointerId;
    posicionX = evento.clientX;
    posicionY = evento.clientY;
    escenario.setPointerCapture(evento.pointerId);
    escenario.classList.add("arrastrando");
    evento.preventDefault();
  }

  function moverEquipo(evento) {
    if (evento.pointerId !== punteroActivo) return;
    giroHorizontal += (evento.clientX - posicionX) * 1.15;
    inclinacion = Math.max(-28, Math.min(28, inclinacion - (evento.clientY - posicionY) * .55));
    posicionX = evento.clientX;
    posicionY = evento.clientY;
    programarRotacion();
  }

  function terminarArrastre(evento) {
    if (evento.pointerId !== punteroActivo) return;
    punteroActivo = null;
    escenario.classList.remove("arrastrando");
  }

  function girarConTeclado(evento) {
    const giros = {
      ArrowLeft: () => { giroHorizontal -= 18; },
      ArrowRight: () => { giroHorizontal += 18; },
      ArrowUp: () => { inclinacion = Math.max(-28, inclinacion - 10); },
      ArrowDown: () => { inclinacion = Math.min(28, inclinacion + 10); },
      Home: () => {
        giroHorizontal = -24;
        inclinacion = -8;
      }
    };
    const girar = giros[evento.key];
    if (!girar) return;
    evento.preventDefault();
    girar();
    programarRotacion();
  }

  escenario.addEventListener("pointerdown", iniciarArrastre);
  escenario.addEventListener("pointermove", moverEquipo);
  escenario.addEventListener("pointerup", terminarArrastre);
  escenario.addEventListener("pointercancel", terminarArrastre);
  escenario.addEventListener("lostpointercapture", terminarArrastre);
  escenario.addEventListener("keydown", girarConTeclado);
  instruccion.textContent = "Ya puedes mover el computador en 360°: mantén presionado y arrastra.";
}

activarComputador3D();
