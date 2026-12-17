// Conserva cada id para que sigan abriendo las selecciones guardadas.
const servicios = [
  {
    id: "presentacion", categoria: "Páginas web", nombre: "Página para tu negocio",
    detalle: "Presenta lo que haces, muestra fotos de tu trabajo y deja un contacto a la vista."
  },
  {
    id: "catalogo", categoria: "Catálogos", nombre: "Catálogo de productos",
    detalle: "Organiza tus productos por categoría con fotos, descripción y opciones como talla o color."
  },
  {
    id: "filtros", categoria: "Catálogos", nombre: "Buscador y filtros",
    detalle: "Ayuda a encontrar un producto por nombre o categoría sin recorrer toda la tienda."
  },
  {
    id: "pedido", categoria: "Pedidos", nombre: "Carrito de pedidos",
    detalle: "Deja que el cliente reúna varios productos, ajuste cantidades y revise la lista."
  },
  {
    id: "whatsapp", categoria: "Pedidos", nombre: "Consultas por WhatsApp",
    detalle: "Abre el chat de tu negocio con la consulta o la lista de productos ya escrita."
  },
  {
    id: "movil", categoria: "Páginas web", nombre: "Ajustes para celular",
    detalle: "Adapta menús, fotos, textos y botones de tu página para pantallas pequeñas."
  }
];

const claveSeleccion = "logicode.servicios";

function leerSeleccion() {
  const parametros = new URLSearchParams(location.search);
  let ids = parametros.getAll("servicio");
  if (!parametros.has("servicio")) {
    try {
      ids = JSON.parse(localStorage.getItem(claveSeleccion));
    } catch {
      ids = [];
    }
  }
  return servicios.filter(({ id }) => Array.isArray(ids) && ids.includes(id));
}

// Solo viajan identificadores de servicios. El texto de la consulta queda en la página.
function rutaConSeleccion(ruta, elegidos) {
  const parametros = new URLSearchParams();
  for (const servicio of elegidos) parametros.append("servicio", servicio.id);
  return !elegidos.length ? ruta : ruta + "?" + parametros.toString();
}
