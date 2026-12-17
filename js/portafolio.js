function activarCopiaDeCorreo() {
  const boton = document.getElementById("copiar-correo");
  const correo = document.querySelector("#contacto .correo");
  const aviso = document.getElementById("aviso");
  if (!navigator.clipboard || !navigator.clipboard.writeText) return;

  boton.hidden = false;
  boton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(correo.textContent);
      aviso.textContent = "Correo copiado.";
    } catch {
      aviso.textContent = "Selecciona la dirección y cópiala desde tu dispositivo.";
    }
  });
}

activarCopiaDeCorreo();
if (typeof activarEntradas === "function") activarEntradas();
