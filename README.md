# LogiCode

Portafolio personal y comercial. Abre index.html en el navegador. El sitio funciona con HTML, CSS y JavaScript, sin instalar dependencias.

## Dónde editar

- index.html contiene la presentación, proyectos, servicios y contacto. Busca «Pendiente editar» para localizar los campos de contacto que se dejaron fuera de la vista pública.
- dotacion.html y js/dotacion.js muestran una adaptación del sitio industrial sin identificar al negocio. La consulta de ejemplo se queda en pantalla.
- img/canela.webp es una captura del panel en construcción, pendiente de conectar a los datos.
- catalogo-pro.html y js/servicios.js definen el catálogo. Conserva los identificadores de los servicios al modificar textos.
- admin.html conserva la ruta anterior y permite revisar el mensaje. El navegador guarda solo la selección de servicios. El envío se hace desde la aplicación de correo del visitante.
- css/base.css centraliza colores y tipografías. Las demás hojas corresponden a cada vista. Las licencias de las fuentes están en fuentes/.
- El computador 3D de portada se construye con Three.js 0.149.0, cargado localmente desde js/vendor/three.min.js. js/computador-3d.js crea el modelo y sus controles; css/portafolio.css conserva el diseño adaptable. Si WebGL no está disponible, se muestra img/computador.webp como alternativa estática.
- Se puede girar horizontalmente arrastrando con el ratón o el dedo, y con las flechas del teclado. Home devuelve la vista inicial. El control de inclinación permite explorar el computador verticalmente sin bloquear el desplazamiento de la página en dispositivos táctiles.
- La licencia de Three.js está en js/vendor/THREE-LICENSE.txt. No se requiere instalar dependencias ni conectarse a una CDN para mostrar el computador.
- img/dotacion.webp es una ilustración generada para el portafolio.

## Comprobaciones antes de publicar

Revisa la navegación con teclado y celular, el giro completo del computador con ratón y pantalla táctil, las flechas y Home, el control de inclinación, y la alternativa estática sin WebGL. Comprueba también el filtro por categoría, la búsqueda sin tildes, el carrito vacío y la edición del correo. Comprueba que solo aparezcan datos autorizados y que el estado de cada proyecto siga vigente.
