function iniciarCatalogo() {
  const buscar = document.getElementById("busqueda");
  const filtros = document.getElementById("filtros");
  const lista = document.getElementById("lista");
  const resultados = document.getElementById("resultados");
  const limpiar = document.getElementById("limpiar");
  const escogidos = document.getElementById("escogidos");
  const acceso = document.getElementById("ir-seleccion");
  const revisar = document.getElementById("revisar");
  const vaciar = document.getElementById("vaciar");
  const estado = document.getElementById("estado");
  const seleccion = new Set(leerSeleccion());
  const filas = new Map();
  let categoria = "Todos";

  function normalizar(texto) {
    return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  }

  function filtrar() {
    const termino = normalizar(buscar.value);
    let cantidad = 0;
    for (const [servicio, fila] of filas) {
      const coincide = categoria === "Todos" || categoria === servicio.categoria;
      fila.hidden = !coincide || !normalizar(servicio.categoria + " " + fila.textContent).includes(termino);
      if (!fila.hidden) cantidad++;
    }
    for (const boton of filtros.children) {
      boton.setAttribute("aria-pressed", String(boton.textContent === categoria));
    }
    resultados.textContent = cantidad ? cantidad + (cantidad === 1 ? " servicio" : " servicios") :
      "No encontré servicios con esos filtros.";
    limpiar.hidden = categoria === "Todos" && !termino;
  }

  function actualizarSeleccion() {
    const marcados = Array.from(seleccion);
    escogidos.textContent = "";
    for (const [servicio, fila] of filas) {
      fila.querySelector("input").checked = seleccion.has(servicio);
    }
    for (const servicio of marcados) {
      const elemento = document.createElement("li");
      const quitar = document.createElement("button");
      quitar.type = "button";
      quitar.textContent = "×";
      quitar.setAttribute("aria-label", "Quitar " + servicio.nombre);
      quitar.addEventListener("click", () => {
        seleccion.delete(servicio);
        actualizarSeleccion();
        (escogidos.querySelector("button") || buscar).focus();
      });
      elemento.append(servicio.nombre, quitar);
      escogidos.append(elemento);
    }
    document.getElementById("vacio").hidden = seleccion.size > 0;
    revisar.hidden = vaciar.hidden = !seleccion.size;
    revisar.href = rutaConSeleccion("admin.html", marcados);
    acceso.textContent = "Ver selección (" + seleccion.size + ") ↓";
    estado.textContent = "Servicios elegidos · " + seleccion.size;
    try {
      localStorage.setItem(claveSeleccion, JSON.stringify(marcados.map(({ id }) => id)));
    } catch {
      // La lista sigue disponible en el enlace de revisión sin almacenamiento local.
    }
    if (location.search) {
      try {
        history.replaceState(null, "", rutaConSeleccion(location.pathname, marcados) + location.hash);
      } catch {
        // Algunos navegadores limitan replaceState al abrir un archivo local.
      }
    }
  }

  for (const nombre of new Set(["Todos", ...servicios.map(servicio => servicio.categoria)])) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.textContent = nombre;
    boton.addEventListener("click", () => {
      categoria = nombre;
      filtrar();
    });
    filtros.append(boton);
  }

  for (const servicio of servicios) {
    const fila = document.createElement("label");
    const casilla = document.createElement("input");
    const texto = document.createElement("span");
    const nombre = document.createElement("strong");
    casilla.type = "checkbox";
    nombre.textContent = servicio.nombre;
    texto.append(nombre, " " + servicio.detalle);
    casilla.addEventListener("change", () => {
      if (casilla.checked) seleccion.add(servicio);
      else seleccion.delete(servicio);
      actualizarSeleccion();
    });
    fila.append(casilla, texto);
    lista.append(fila);
    filas.set(servicio, fila);
  }

  buscar.addEventListener("input", filtrar);
  limpiar.addEventListener("click", () => {
    categoria = "Todos";
    buscar.value = "";
    filtrar();
    buscar.focus();
  });
  vaciar.addEventListener("click", () => {
    seleccion.clear();
    actualizarSeleccion();
    buscar.focus();
  });

  filtrar();
  actualizarSeleccion();
  document.getElementById("productos").hidden = false;
}

iniciarCatalogo();
