const categorias = [
  { descripcion: "Camisas de jean, pantalones y polos de manga larga.", consulta: "ropa de trabajo" },
  { descripcion: "Arneses, eslingas y líneas de vida.", consulta: "elementos de seguridad industrial" },
  { descripcion: "Elementos para botiquín.", consulta: "elementos para botiquín" },
  { descripcion: "Venta y recarga de extintores.", consulta: "venta y recarga de extintores" }
];

const categoria = document.getElementById("categoria");

function mostrarConsulta() {
  const eleccion = categorias[categoria.selectedIndex];
  document.getElementById("descripcion").textContent = eleccion.descripcion;
  document.getElementById("consulta-previa").textContent =
    "Hola, me interesa conocer las opciones de " + eleccion.consulta + ". ¿Me pueden enviar más información?";
}

categoria.addEventListener("change", mostrarConsulta);
mostrarConsulta();
