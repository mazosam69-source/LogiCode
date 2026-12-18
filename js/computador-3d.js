const THREE = window.THREE;

const cacheGeometrias = new Map();

function activarComputador3D() {
  const escenario = document.getElementById("escenario-computador");
  const lienzo = document.getElementById("lienzo-computador");
  const alternativa = document.getElementById("fallback-computador");
  const instruccion = document.getElementById("instruccion-computador");
  const controlInclinacion = document.getElementById("control-inclinacion");
  const deslizadorInclinacion = document.getElementById("inclinacion-computador");

  function mostrarAlternativa(mensaje) {
    escenario.dataset.webgl = "estatico";
    lienzo.hidden = true;
    alternativa.hidden = false;
    controlInclinacion.hidden = true;
    escenario.removeAttribute("tabindex");
    instruccion.textContent = mensaje;
  }

  if (!THREE || !lienzo) {
    mostrarAlternativa("Vista estática del computador; WebGL no está disponible en este navegador.");
    return;
  }

  let renderizador;
  try {
    renderizador = new THREE.WebGLRenderer({
      canvas: lienzo,
      alpha: true,
      antialias: true,
      powerPreference: "low-power"
    });
  } catch (error) {
    console.error("No se pudo iniciar WebGL para el computador 3D.", error);
    mostrarAlternativa("Vista estática del computador; WebGL no está disponible en este navegador.");
    return;
  }

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(35, 1, .1, 60);
  camara.position.set(0, 1.55, 12.8);
  camara.lookAt(0, -.2, 0);

  const computador = new THREE.Group();
  escena.add(computador);
  prepararIluminacion(escena);
  crearComputador(computador, escena);

  renderizador.outputEncoding = THREE.sRGBEncoding;
  renderizador.toneMapping = THREE.ACESFilmicToneMapping;
  renderizador.toneMappingExposure = .82;
  renderizador.shadowMap.enabled = true;
  renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
  renderizador.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

  let renderPendiente = false;
  function renderizar() {
    if (renderPendiente) return;
    renderPendiente = true;
    requestAnimationFrame(() => {
      renderPendiente = false;
      renderizador.render(escena, camara);
    });
  }

  function ajustarEscena() {
    const ancho = escenario.clientWidth;
    const alto = escenario.clientHeight;
    if (!ancho || !alto) return;
    camara.aspect = ancho / alto;
    camara.updateProjectionMatrix();
    renderizador.setSize(ancho, alto, false);
    renderizar();
  }

  const observarTamano = typeof ResizeObserver === "function"
    ? new ResizeObserver(ajustarEscena)
    : null;
  if (observarTamano) observarTamano.observe(escenario);
  else window.addEventListener("resize", ajustarEscena);

  const giro = { horizontal: -.32, vertical: -.08 };
  const inclinacionMinima = THREE.MathUtils.degToRad(-28);
  const inclinacionMaxima = THREE.MathUtils.degToRad(38);
  computador.rotation.set(giro.vertical, giro.horizontal, 0);
  deslizadorInclinacion.value = String(Math.round(THREE.MathUtils.radToDeg(giro.vertical)));
  ajustarEscena();

  let punteroActivo = null;
  let posicionX = 0;
  let posicionY = 0;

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

  function moverComputador(evento) {
    if (evento.pointerId !== punteroActivo) return;
    giro.horizontal += (evento.clientX - posicionX) * .008;
    giro.vertical = THREE.MathUtils.clamp(
      giro.vertical + (evento.clientY - posicionY) * .005,
      inclinacionMinima,
      inclinacionMaxima
    );
    posicionX = evento.clientX;
    posicionY = evento.clientY;
    computador.rotation.set(giro.vertical, giro.horizontal, 0);
    deslizadorInclinacion.value = String(Math.round(THREE.MathUtils.radToDeg(giro.vertical)));
    renderizar();
  }

  function terminarArrastre(evento) {
    if (evento.pointerId !== punteroActivo) return;
    punteroActivo = null;
    escenario.classList.remove("arrastrando");
  }

  function girarConTeclado(evento) {
    const pasos = {
      ArrowLeft: () => { giro.horizontal -= .16; },
      ArrowRight: () => { giro.horizontal += .16; },
      ArrowUp: () => {
        giro.vertical = THREE.MathUtils.clamp(giro.vertical + .12, inclinacionMinima, inclinacionMaxima);
      },
      ArrowDown: () => {
        giro.vertical = THREE.MathUtils.clamp(giro.vertical - .12, inclinacionMinima, inclinacionMaxima);
      },
      Home: () => {
        giro.horizontal = -.32;
        giro.vertical = -.08;
      }
    };
    const girar = pasos[evento.key];
    if (!girar) return;
    evento.preventDefault();
    girar();
    computador.rotation.set(giro.vertical, giro.horizontal, 0);
    deslizadorInclinacion.value = String(Math.round(THREE.MathUtils.radToDeg(giro.vertical)));
    renderizar();
  }

  deslizadorInclinacion.addEventListener("input", () => {
    giro.vertical = THREE.MathUtils.degToRad(Number(deslizadorInclinacion.value));
    computador.rotation.set(giro.vertical, giro.horizontal, 0);
    renderizar();
  });

  escenario.addEventListener("pointerdown", iniciarArrastre);
  escenario.addEventListener("pointermove", moverComputador);
  escenario.addEventListener("pointerup", terminarArrastre);
  escenario.addEventListener("pointercancel", terminarArrastre);
  escenario.addEventListener("lostpointercapture", terminarArrastre);
  escenario.addEventListener("keydown", girarConTeclado);

  lienzo.addEventListener("webglcontextlost", (evento) => {
    evento.preventDefault();
    console.warn("Se perdió el contexto WebGL; se muestra la ilustración estática.");
    mostrarAlternativa("Vista estática del computador; se perdió el contexto WebGL.");
  });

  escenario.dataset.webgl = "listo";
  escenario.tabIndex = 0;
  escenario.setAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight ArrowUp ArrowDown Home");
  lienzo.hidden = false;
  alternativa.hidden = true;
  controlInclinacion.hidden = false;
  instruccion.textContent = "Ya puedes moverlo en 360°: arrastra para girar y usa el control para inclinar.";
  renderizar();
}

function prepararIluminacion(escena) {
  escena.environment = crearEntorno();

  const ambiente = new THREE.HemisphereLight(0xfff5e8, 0x746654, .16);
  escena.add(ambiente);

  const principal = new THREE.DirectionalLight(0xffecd4, .58);
  principal.position.set(-4.5, 7, 6);
  principal.castShadow = true;
  principal.shadow.mapSize.set(1536, 1536);
  principal.shadow.camera.left = -5;
  principal.shadow.camera.right = 5;
  principal.shadow.camera.top = 5;
  principal.shadow.camera.bottom = -4;
  principal.shadow.camera.near = .5;
  principal.shadow.camera.far = 18;
  principal.shadow.bias = -.00035;
  principal.shadow.normalBias = .035;
  principal.shadow.radius = 7;
  escena.add(principal);

  const relleno = new THREE.DirectionalLight(0xffffff, .13);
  relleno.position.set(4, 3, 5);
  escena.add(relleno);

  const luzPantalla = new THREE.PointLight(0x168cff, .18, 3.4, 2);
  luzPantalla.position.set(0, .35, 1.12);
  escena.add(luzPantalla);

  const suelo = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.ShadowMaterial({ color: 0x574b3e, opacity: .05 })
  );
  suelo.rotation.x = -Math.PI / 2;
  suelo.position.y = -2.015;
  suelo.receiveShadow = true;
  escena.add(suelo);

  const sombra = new THREE.Mesh(
    new THREE.PlaneGeometry(6.6, 3.7),
    new THREE.MeshBasicMaterial({
      map: crearTexturaSombra(),
      transparent: true,
      depthWrite: false
    })
  );
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.set(0, -2.008, .22);
  escena.add(sombra);
}

function crearEntorno() {
  const lienzo = document.createElement("canvas");
  lienzo.width = 512;
  lienzo.height = 256;
  const contexto = lienzo.getContext("2d");
  const degradado = contexto.createLinearGradient(0, 0, 0, 256);
  degradado.addColorStop(0, "#c8bdab");
  degradado.addColorStop(.48, "#e4dacc");
  degradado.addColorStop(1, "#8c8173");
  contexto.fillStyle = degradado;
  contexto.fillRect(0, 0, 512, 256);

  contexto.fillStyle = "#f4ede1";
  contexto.fillRect(54, 25, 82, 124);
  contexto.fillRect(367, 12, 72, 152);
  contexto.fillStyle = "#c9c0b4";
  contexto.fillRect(0, 178, 512, 6);

  const textura = new THREE.CanvasTexture(lienzo);
  textura.mapping = THREE.EquirectangularReflectionMapping;
  textura.encoding = THREE.sRGBEncoding;
  return textura;
}

function crearTexturaSombra() {
  const lienzo = document.createElement("canvas");
  lienzo.width = 256;
  lienzo.height = 128;
  const contexto = lienzo.getContext("2d");
  const degradado = contexto.createRadialGradient(128, 64, 8, 128, 64, 64);
  degradado.addColorStop(0, "rgba(45, 37, 27, .32)");
  degradado.addColorStop(.55, "rgba(45, 37, 27, .14)");
  degradado.addColorStop(1, "rgba(45, 37, 27, 0)");
  contexto.fillStyle = degradado;
  contexto.fillRect(0, 0, 256, 128);
  const textura = new THREE.CanvasTexture(lienzo);
  textura.encoding = THREE.sRGBEncoding;
  return textura;
}

function crearTexturaPlastico() {
  const lienzo = document.createElement("canvas");
  lienzo.width = 128;
  lienzo.height = 128;
  const contexto = lienzo.getContext("2d");
  const imagen = contexto.createImageData(lienzo.width, lienzo.height);

  for (let indice = 0; indice < imagen.data.length; indice += 4) {
    const semilla = (indice * 31 + Math.floor(indice / 4) * 17) % 19;
    const valor = 120 + semilla;
    imagen.data[indice] = valor;
    imagen.data[indice + 1] = valor;
    imagen.data[indice + 2] = valor;
    imagen.data[indice + 3] = 255;
  }
  contexto.putImageData(imagen, 0, 0);

  const textura = new THREE.CanvasTexture(lienzo);
  textura.wrapS = THREE.RepeatWrapping;
  textura.wrapT = THREE.RepeatWrapping;
  textura.repeat.set(4, 4);
  textura.magFilter = THREE.LinearFilter;
  textura.minFilter = THREE.LinearMipmapLinearFilter;
  return textura;
}

function crearFormaRedondeada(ancho, alto, radio) {
  const mitadAncho = ancho / 2;
  const mitadAlto = alto / 2;
  const r = Math.min(radio, mitadAncho, mitadAlto);
  const forma = new THREE.Shape();
  forma.moveTo(-mitadAncho + r, -mitadAlto);
  forma.lineTo(mitadAncho - r, -mitadAlto);
  forma.quadraticCurveTo(mitadAncho, -mitadAlto, mitadAncho, -mitadAlto + r);
  forma.lineTo(mitadAncho, mitadAlto - r);
  forma.quadraticCurveTo(mitadAncho, mitadAlto, mitadAncho - r, mitadAlto);
  forma.lineTo(-mitadAncho + r, mitadAlto);
  forma.quadraticCurveTo(-mitadAncho, mitadAlto, -mitadAncho, mitadAlto - r);
  forma.lineTo(-mitadAncho, -mitadAlto + r);
  forma.quadraticCurveTo(-mitadAncho, -mitadAlto, -mitadAncho + r, -mitadAlto);
  return forma;
}

function crearCajaRedondeada(ancho, alto, profundo, radio, bisel) {
  const clave = [ancho, alto, profundo, radio, bisel].map(valor => valor.toFixed(3)).join(":");
  if (cacheGeometrias.has(clave)) return cacheGeometrias.get(clave);

  const geometria = new THREE.ExtrudeGeometry(
    crearFormaRedondeada(ancho, alto, radio),
    {
      depth: profundo,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelSize: bisel,
      bevelThickness: bisel,
      curveSegments: 8
    }
  );
  geometria.translate(0, 0, -profundo / 2);
  geometria.computeVertexNormals();
  cacheGeometrias.set(clave, geometria);
  return geometria;
}

function crearCajaHorizontal(ancho, largo, grosor, radio, bisel) {
  const clave = ["horizontal", ancho, largo, grosor, radio, bisel]
    .map(valor => typeof valor === "number" ? valor.toFixed(3) : valor)
    .join(":");
  if (cacheGeometrias.has(clave)) return cacheGeometrias.get(clave);

  const geometria = new THREE.ExtrudeGeometry(
    crearFormaRedondeada(ancho, largo, radio),
    {
      depth: grosor,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelSize: bisel,
      bevelThickness: bisel,
      curveSegments: 8
    }
  );
  geometria.rotateX(-Math.PI / 2);
  geometria.translate(0, -grosor / 2, 0);
  geometria.computeVertexNormals();
  cacheGeometrias.set(clave, geometria);
  return geometria;
}

function agregarMalla(grupo, geometria, material, posicion = {}, rotacion = {}, proyectaSombra = true) {
  const malla = new THREE.Mesh(geometria, material);
  malla.position.set(posicion.x || 0, posicion.y || 0, posicion.z || 0);
  malla.rotation.set(rotacion.x || 0, rotacion.y || 0, rotacion.z || 0);
  malla.castShadow = proyectaSombra;
  malla.receiveShadow = true;
  grupo.add(malla);
  return malla;
}

function crearMateriales() {
  const texturaPlastico = crearTexturaPlastico();
  return {
    carcasa: new THREE.MeshPhysicalMaterial({
      color: 0xa88f6d,
      metalness: .08,
      roughness: .56,
      clearcoat: .16,
      clearcoatRoughness: .45,
      envMapIntensity: .12,
      bumpMap: texturaPlastico,
      bumpScale: .012
    }),
    carcasaTrasera: new THREE.MeshPhysicalMaterial({
      color: 0x9b805f,
      metalness: .08,
      roughness: .57,
      clearcoat: .14,
      clearcoatRoughness: .46,
      envMapIntensity: .11,
      bumpMap: texturaPlastico,
      bumpScale: .012
    }),
    borde: new THREE.MeshPhysicalMaterial({
      color: 0xb69b77,
      metalness: .06,
      roughness: .48,
      clearcoat: .26,
      clearcoatRoughness: .38,
      envMapIntensity: .15,
      bumpMap: texturaPlastico,
      bumpScale: .01
    }),
    sombreado: new THREE.MeshStandardMaterial({ color: 0x816e52, roughness: .58 }),
    ranura: new THREE.MeshStandardMaterial({ color: 0x332f29, roughness: .76 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x726b60, metalness: .7, roughness: .32 }),
    teclado: new THREE.MeshPhysicalMaterial({
      color: 0xb59a74,
      metalness: .06,
      roughness: .38,
      clearcoat: .24,
      clearcoatRoughness: .35,
      bumpMap: texturaPlastico,
      bumpScale: .008
    }),
    tecla: new THREE.MeshPhysicalMaterial({
      color: 0xcdbb9d,
      metalness: .03,
      roughness: .39,
      clearcoat: .3,
      clearcoatRoughness: .32,
      bumpMap: texturaPlastico,
      bumpScale: .006
    }),
    teclaOscura: new THREE.MeshPhysicalMaterial({
      color: 0x6a665f,
      metalness: .05,
      roughness: .44,
      clearcoat: .2
    }),
    teclaAzul: new THREE.MeshPhysicalMaterial({
      color: 0x1265ca,
      metalness: .08,
      roughness: .3,
      clearcoat: .38
    }),
    vidrioBorde: new THREE.MeshStandardMaterial({ color: 0x171d24, roughness: .3, metalness: .16 }),
    led: new THREE.MeshStandardMaterial({
      color: 0x53c982,
      emissive: 0x20a85b,
      emissiveIntensity: 1.35,
      roughness: .25
    }),
    azulPuerto: new THREE.MeshStandardMaterial({ color: 0x174c89, metalness: .5, roughness: .32 }),
    cable: new THREE.MeshStandardMaterial({ color: 0x9d927f, metalness: .08, roughness: .54 })
  };
}

function crearComputador(grupo, escena) {
  const materiales = crearMateriales();
  const carcasa = new THREE.Group();
  carcasa.position.y = .1;
  grupo.add(carcasa);

  agregarMalla(
    carcasa,
    crearCarcasaCurva(),
    materiales.carcasa
  );

  crearFrenteMonitor(carcasa, materiales);
  crearLateralesYParteSuperior(carcasa, materiales);
  crearParteTrasera(carcasa, materiales);
  crearSoporte(grupo, materiales);
  crearTeclado(grupo, materiales);
  crearRaton(grupo, materiales);
  crearCables(grupo, materiales);
  crearLuzPantalla(escena);
}

function crearCarcasaCurva() {
  const secciones = [
    { z: .72, ancho: 3.55, alto: 2.84, radio: .38, centroY: .02 },
    { z: .54, ancho: 3.72, alto: 3.12, radio: .42, centroY: 0 },
    { z: .24, ancho: 3.7, alto: 3.1, radio: .45, centroY: 0 },
    { z: -.18, ancho: 3.57, alto: 2.98, radio: .46, centroY: .015 },
    { z: -.62, ancho: 3.39, alto: 2.76, radio: .43, centroY: .055 },
    { z: -1.02, ancho: 3.18, alto: 2.48, radio: .39, centroY: .09 },
    { z: -1.36, ancho: 2.98, alto: 2.32, radio: .36, centroY: .12 },
    { z: -1.43, ancho: 2.93, alto: 2.28, radio: .35, centroY: .12 }
  ];
  const puntosPorEsquina = 8;
  const contornos = secciones.map(seccion =>
    puntosRectanguloRedondeado(seccion.ancho, seccion.alto, seccion.radio, puntosPorEsquina)
  );
  const cantidadPorAnillo = contornos[0].length;
  const vertices = [];
  const coordenadas = [];
  const indices = [];

  secciones.forEach((seccion, indiceAnillo) => {
    contornos[indiceAnillo].forEach((punto, indicePunto) => {
      vertices.push(punto.x, punto.y + seccion.centroY, seccion.z);
      coordenadas.push(
        indicePunto / cantidadPorAnillo * 2,
        indiceAnillo / (secciones.length - 1) * 2
      );
    });
  });

  for (let anillo = 0; anillo < secciones.length - 1; anillo += 1) {
    const frente = anillo * cantidadPorAnillo;
    const atras = (anillo + 1) * cantidadPorAnillo;
    for (let punto = 0; punto < cantidadPorAnillo; punto += 1) {
      const siguiente = (punto + 1) % cantidadPorAnillo;
      indices.push(
        frente + punto, atras + punto, frente + siguiente,
        frente + siguiente, atras + punto, atras + siguiente
      );
    }
  }

  agregarTapaCarcasa(vertices, coordenadas, indices, secciones[0], false);
  agregarTapaCarcasa(vertices, coordenadas, indices, secciones[secciones.length - 1], true);

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometria.setAttribute("uv", new THREE.Float32BufferAttribute(coordenadas, 2));
  geometria.setIndex(indices);
  geometria.computeVertexNormals();
  return geometria;
}

function puntosRectanguloRedondeado(ancho, alto, radio, pasos) {
  const mitadAncho = ancho / 2;
  const mitadAlto = alto / 2;
  const esquinas = [
    { x: mitadAncho - radio, y: -mitadAlto + radio, inicio: -Math.PI / 2 },
    { x: mitadAncho - radio, y: mitadAlto - radio, inicio: 0 },
    { x: -mitadAncho + radio, y: mitadAlto - radio, inicio: Math.PI / 2 },
    { x: -mitadAncho + radio, y: -mitadAlto + radio, inicio: Math.PI }
  ];
  const puntos = [];
  for (const esquina of esquinas) {
    for (let indice = 0; indice <= pasos; indice += 1) {
      const angulo = esquina.inicio + (Math.PI / 2) * indice / pasos;
      puntos.push({
        x: esquina.x + Math.cos(angulo) * radio,
        y: esquina.y + Math.sin(angulo) * radio
      });
    }
  }
  return puntos;
}

function agregarTapaCarcasa(vertices, coordenadas, indices, seccion, invertir) {
  const tapa = new THREE.ShapeGeometry(
    crearFormaRedondeada(seccion.ancho, seccion.alto, seccion.radio),
    8
  );
  const posicion = tapa.attributes.position;
  const uv = tapa.attributes.uv;
  const inicio = vertices.length / 3;
  for (let indice = 0; indice < posicion.count; indice += 1) {
    vertices.push(posicion.getX(indice), posicion.getY(indice) + seccion.centroY, seccion.z);
    coordenadas.push(uv.getX(indice), uv.getY(indice));
  }

  const triángulos = tapa.index
    ? Array.from(tapa.index.array)
    : Array.from({ length: posicion.count }, (_, indice) => indice);
  for (let indice = 0; indice < triángulos.length; indice += 3) {
    const a = inicio + triángulos[indice];
    const b = inicio + triángulos[indice + 1];
    const c = inicio + triángulos[indice + 2];
    indices.push(a, invertir ? c : b, invertir ? b : c);
  }
  tapa.dispose();
}

function crearFrenteMonitor(grupo, materiales) {
  agregarMalla(
    grupo,
    crearCajaRedondeada(3.43, 2.64, .18, .34, .06),
    materiales.borde,
    { y: .23, z: .67 }
  );
  agregarMalla(
    grupo,
    crearCajaRedondeada(3.05, 2.21, .15, .3, .045),
    materiales.carcasa,
    { y: .35, z: .81 }
  );
  agregarMalla(
    grupo,
    crearCajaRedondeada(2.72, 1.84, .075, .25, .026),
    materiales.vidrioBorde,
    { y: .35, z: .925 }
  );

  const pantalla = crearGeometriaPantalla(2.57, 1.69, 40, 28, .075);
  const texturaPantalla = crearTexturaPantalla();
  const texturaEmision = crearTexturaEmision();
  const vidrio = new THREE.MeshPhysicalMaterial({
    map: texturaPantalla,
    emissive: new THREE.Color(0x0b54aa),
    emissiveMap: texturaEmision,
    emissiveIntensity: .95,
    metalness: .22,
    roughness: .17,
    clearcoat: 1,
    clearcoatRoughness: .12,
    envMapIntensity: .26,
    transparent: true,
    alphaTest: .02
  });
  agregarMalla(grupo, pantalla, vidrio, { y: .35, z: .975 }, {}, false);

  const brillo = pantalla.clone();
  const posicionesBrillo = brillo.attributes.position;
  for (let indice = 0; indice < posicionesBrillo.count; indice += 1) {
    posicionesBrillo.setZ(indice, posicionesBrillo.getZ(indice) + .008);
  }
  brillo.computeVertexNormals();
  const reflejo = new THREE.MeshBasicMaterial({
    map: crearTexturaReflejo(),
    transparent: true,
    opacity: .2,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false
  });
  agregarMalla(grupo, brillo, reflejo, { y: .35, z: .975 }, {}, false).renderOrder = 2;

  const texturaMarca = crearTexturaMarca("LOGICODE", "#38332b");
  const marca = new THREE.Mesh(
    new THREE.PlaneGeometry(.72, .12),
    new THREE.MeshBasicMaterial({ map: texturaMarca, transparent: true, toneMapped: false })
  );
  marca.position.set(0, -.91, .79);
  grupo.add(marca);

  for (let indice = 0; indice < 5; indice += 1) {
    agregarMalla(
      grupo,
      crearCajaRedondeada(.43, .025, .018, .012, .006),
      materiales.ranura,
      { x: -1.23, y: -.91 + indice * .065, z: .785 },
      {},
      false
    );
  }

  const indicador = new THREE.Mesh(new THREE.SphereGeometry(.035, 16, 12), materiales.led);
  indicador.position.set(1.12, -.91, .79);
  grupo.add(indicador);

  agregarMalla(
    grupo,
    new THREE.CylinderGeometry(.115, .115, .065, 32),
    materiales.sombreado,
    { x: 1.42, y: -.91, z: .785 },
    { x: Math.PI / 2 },
    false
  );
  agregarMalla(
    grupo,
    new THREE.CylinderGeometry(.073, .073, .07, 32),
    materiales.borde,
    { x: 1.42, y: -.91, z: .824 },
    { x: Math.PI / 2 },
    false
  );
}

function crearGeometriaPantalla(ancho, alto, columnas, filas, curvatura) {
  const vertices = [];
  const uv = [];
  const indices = [];

  for (let fila = 0; fila <= filas; fila += 1) {
    const v = fila / filas;
    const y = (v - .5) * alto;
    for (let columna = 0; columna <= columnas; columna += 1) {
      const u = columna / columnas;
      const x = (u - .5) * ancho;
      const arqueo = curvatura *
        (1 - Math.pow(x / (ancho / 2), 2)) *
        (1 - Math.pow(y / (alto / 2), 2));
      vertices.push(x, y, arqueo);
      uv.push(u, v);
    }
  }

  for (let fila = 0; fila < filas; fila += 1) {
    for (let columna = 0; columna < columnas; columna += 1) {
      const inicio = fila * (columnas + 1) + columna;
      const siguienteFila = inicio + columnas + 1;
      indices.push(inicio, inicio + 1, siguienteFila);
      indices.push(inicio + 1, siguienteFila + 1, siguienteFila);
    }
  }

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometria.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometria.setIndex(indices);
  geometria.computeVertexNormals();
  return geometria;
}

function crearTexturaPantalla() {
  const lienzo = document.createElement("canvas");
  lienzo.width = 768;
  lienzo.height = 512;
  const contexto = lienzo.getContext("2d");

  dibujarRectanguloRedondeado(contexto, 0, 0, lienzo.width, lienzo.height, 48);
  const fondo = contexto.createLinearGradient(0, 0, 0, lienzo.height);
  fondo.addColorStop(0, "#07182b");
  fondo.addColorStop(.52, "#031021");
  fondo.addColorStop(1, "#06172a");
  contexto.fillStyle = fondo;
  contexto.fill();

  const resplandor = contexto.createRadialGradient(385, 208, 12, 385, 208, 330);
  resplandor.addColorStop(0, "rgba(16, 87, 154, .48)");
  resplandor.addColorStop(1, "rgba(1, 8, 20, 0)");
  contexto.fillStyle = resplandor;
  contexto.fill();

  contexto.textAlign = "center";
  contexto.textBaseline = "middle";
  contexto.shadowColor = "#17baff";
  contexto.shadowBlur = 12;
  contexto.fillStyle = "#45d9ff";
  contexto.font = "700 132px Consolas, monospace";
  contexto.fillText("</>", 384, 218);
  contexto.shadowBlur = 9;
  contexto.fillStyle = "#79e8ff";
  contexto.font = "700 43px Consolas, monospace";
  contexto.fillText("LOGICODE", 384, 336);
  contexto.shadowBlur = 0;

  contexto.globalCompositeOperation = "source-atop";
  contexto.fillStyle = "rgba(7, 17, 30, .13)";
  for (let y = 0; y < lienzo.height; y += 6) contexto.fillRect(0, y, lienzo.width, 1);
  contexto.globalCompositeOperation = "source-over";

  const textura = new THREE.CanvasTexture(lienzo);
  textura.encoding = THREE.sRGBEncoding;
  textura.anisotropy = 4;
  return textura;
}

function crearTexturaEmision() {
  const lienzo = document.createElement("canvas");
  lienzo.width = 768;
  lienzo.height = 512;
  const contexto = lienzo.getContext("2d");
  contexto.textAlign = "center";
  contexto.textBaseline = "middle";
  contexto.shadowColor = "#42ceff";
  contexto.shadowBlur = 14;
  contexto.fillStyle = "#ffffff";
  contexto.font = "700 132px Consolas, monospace";
  contexto.fillText("</>", 384, 218);
  contexto.shadowBlur = 9;
  contexto.font = "700 43px Consolas, monospace";
  contexto.fillText("LOGICODE", 384, 336);
  const textura = new THREE.CanvasTexture(lienzo);
  textura.encoding = THREE.sRGBEncoding;
  return textura;
}

function crearTexturaReflejo() {
  const lienzo = document.createElement("canvas");
  lienzo.width = 768;
  lienzo.height = 512;
  const contexto = lienzo.getContext("2d");

  const destello = contexto.createLinearGradient(0, 0, 520, 360);
  destello.addColorStop(0, "rgba(225, 248, 255, .4)");
  destello.addColorStop(.36, "rgba(172, 221, 255, .14)");
  destello.addColorStop(1, "rgba(255, 255, 255, 0)");
  contexto.fillStyle = destello;
  contexto.beginPath();
  contexto.moveTo(20, 12);
  contexto.lineTo(170, 12);
  contexto.lineTo(420, 230);
  contexto.lineTo(310, 260);
  contexto.closePath();
  contexto.fill();

  const borde = contexto.createLinearGradient(620, 0, 750, 512);
  borde.addColorStop(0, "rgba(192, 237, 255, .2)");
  borde.addColorStop(.52, "rgba(255, 255, 255, 0)");
  borde.addColorStop(1, "rgba(119, 205, 255, .16)");
  contexto.fillStyle = borde;
  contexto.fillRect(610, 0, 145, 512);

  const textura = new THREE.CanvasTexture(lienzo);
  textura.encoding = THREE.sRGBEncoding;
  return textura;
}

function dibujarRectanguloRedondeado(contexto, x, y, ancho, alto, radio) {
  contexto.beginPath();
  contexto.moveTo(x + radio, y);
  contexto.lineTo(x + ancho - radio, y);
  contexto.quadraticCurveTo(x + ancho, y, x + ancho, y + radio);
  contexto.lineTo(x + ancho, y + alto - radio);
  contexto.quadraticCurveTo(x + ancho, y + alto, x + ancho - radio, y + alto);
  contexto.lineTo(x + radio, y + alto);
  contexto.quadraticCurveTo(x, y + alto, x, y + alto - radio);
  contexto.lineTo(x, y + radio);
  contexto.quadraticCurveTo(x, y, x + radio, y);
  contexto.closePath();
}

function crearLateralesYParteSuperior(grupo, materiales) {
  for (const lado of [-1, 1]) {
    const rotacion = { y: lado * Math.PI / 2 };
    const x = lado * 1.64;
    agregarMalla(
      grupo,
      crearCajaRedondeada(1.08, .68, .035, .12, .012),
      materiales.carcasaTrasera,
      { x, y: .05, z: -.73 },
      rotacion
    );
    for (let indice = 0; indice < 8; indice += 1) {
      agregarMalla(
        grupo,
        crearCajaRedondeada(.76, .027, .025, .013, .007),
        materiales.ranura,
        { x: x + lado * .015, y: .31 - indice * .075, z: -.73 },
        rotacion,
        false
      );
    }
  }

  agregarMalla(
    grupo,
    crearCajaHorizontal(1.28, .68, .035, .15, .012),
    materiales.carcasaTrasera,
    { y: 1.31, z: -.72 },
    { x: 0 }
  );
  for (let indice = 0; indice < 8; indice += 1) {
    agregarMalla(
      grupo,
      crearCajaHorizontal(.92, .025, .018, .012, .005),
      materiales.ranura,
      { x: 0, y: 1.35, z: -.99 + indice * .075 },
      {},
      false
    );
  }
}

function crearParteTrasera(grupo, materiales) {
  const giroTrasero = { y: Math.PI };
  agregarMalla(
    grupo,
    crearCajaRedondeada(1.86, .9, .065, .13, .018),
    materiales.carcasa,
    { y: .42, z: -1.52 },
    giroTrasero
  );

  agregarMalla(
    grupo,
    crearCajaRedondeada(1.82, .76, .07, .14, .018),
    materiales.carcasa,
    { y: -.68, z: -1.55 },
    giroTrasero
  );

  for (let indice = 0; indice < 11; indice += 1) {
    agregarMalla(
      grupo,
      crearCajaRedondeada(1.24, .032, .025, .015, .007),
      materiales.ranura,
      { x: 0, y: .78 - indice * .073, z: -1.61 },
      giroTrasero,
      false
    );
  }

  agregarMalla(
    grupo,
    crearCajaRedondeada(2.05, .72, .065, .13, .018),
    materiales.carcasaTrasera,
    { y: -.78, z: -1.56 },
    giroTrasero
  );

  agregarEtiqueta(
    grupo,
    "LOGICODE · WEB",
    1.06,
    .12,
    "#5e5140",
    { x: 0, y: -.49, z: -1.605 },
    giroTrasero
  );

  const panel = agregarMalla(
    grupo,
    crearCajaRedondeada(1.68, .48, .075, .09, .018),
    materiales.sombreado,
    { y: -.91, z: -1.625 },
    giroTrasero
  );
  panel.receiveShadow = true;

  for (const x of [-.72, .72]) {
    for (const y of [-1.08, -.74]) {
      crearTornillo(grupo, materiales, x, y, -1.68, giroTrasero);
    }
  }

  crearPuertoVga(grupo, materiales, -.39, -.91, -1.68, giroTrasero);
  crearPuertoSerie(grupo, materiales, .28, -.91, -1.68, giroTrasero);
  crearPuertoEnergia(grupo, materiales, .62, -.91, -1.68, giroTrasero);

  crearRanurasLado(grupo, materiales, 1);
}

function crearRanurasLado(grupo, materiales, lado) {
  const rotacion = { y: lado * Math.PI / 2 };
  const x = lado * 1.64;
  agregarMalla(
    grupo,
    crearCajaRedondeada(.83, .4, .04, .1, .012),
    materiales.sombreado,
    { x, y: -.55, z: -.78 },
    rotacion
  );
  for (let indice = 0; indice < 5; indice += 1) {
    agregarMalla(
      grupo,
      crearCajaRedondeada(.59, .028, .025, .014, .006),
      materiales.ranura,
      { x: x + lado * .018, y: -.39 - indice * .066, z: -.78 },
      rotacion,
      false
    );
  }
}

function crearTornillo(grupo, materiales, x, y, z, rotacion = {}) {
  agregarMalla(
    grupo,
    new THREE.CylinderGeometry(.036, .036, .025, 16),
    materiales.metal,
    { x, y, z },
    { x: Math.PI / 2, y: rotacion.y || 0 },
    false
  );
  agregarMalla(
    grupo,
    crearCajaRedondeada(.033, .006, .004, .003, .001),
    materiales.ranura,
    { x, y, z: z + (rotacion.y ? -.021 : .021) },
    { y: rotacion.y || 0 },
    false
  );
}

function crearPuertoVga(grupo, materiales, x, y, z, rotacion) {
  agregarMalla(
    grupo,
    crearCajaRedondeada(.48, .25, .045, .045, .012),
    materiales.azulPuerto,
    { x, y, z },
    rotacion,
    false
  );
  const posicionPinesZ = z - .032;
  for (let fila = 0; fila < 3; fila += 1) {
    for (let columna = 0; columna < 5; columna += 1) {
      agregarMalla(
        grupo,
        new THREE.SphereGeometry(.018, 8, 6),
        materiales.borde,
        { x: x - .12 + columna * .06, y: y - .055 + fila * .055, z: posicionPinesZ },
        {},
        false
      );
    }
  }
}

function crearPuertoSerie(grupo, materiales, x, y, z, rotacion) {
  agregarMalla(
    grupo,
    crearCajaRedondeada(.23, .18, .04, .025, .01),
    materiales.ranura,
    { x, y, z },
    rotacion,
    false
  );
  for (let indice = 0; indice < 3; indice += 1) {
    agregarMalla(
      grupo,
      new THREE.SphereGeometry(.018, 8, 6),
      materiales.metal,
      { x: x - .05 + indice * .05, y: y - .02, z: z - .03 },
      {},
      false
    );
  }
}

function crearPuertoEnergia(grupo, materiales, x, y, z, rotacion) {
  agregarMalla(
    grupo,
    crearCajaRedondeada(.25, .24, .045, .05, .012),
    materiales.ranura,
    { x, y, z },
    rotacion,
    false
  );
  agregarMalla(
    grupo,
    crearCajaRedondeada(.1, .1, .018, .022, .006),
    materiales.metal,
    { x, y, z: z - .032 },
    rotacion,
    false
  );
}

function crearSoporte(grupo, materiales) {
  agregarMalla(
    grupo,
    crearCajaRedondeada(1.05, .31, .76, .17, .08),
    materiales.carcasaTrasera,
    { y: -1.56, z: -.42 }
  );
  agregarMalla(
    grupo,
    crearCajaHorizontal(1.92, 1.18, .23, .43, .09),
    materiales.sombreado,
    { y: -1.88, z: -.4 }
  );
  agregarMalla(
    grupo,
    crearCajaHorizontal(1.82, 1.08, .055, .39, .025),
    materiales.carcasaTrasera,
    { y: -1.735, z: -.4 },
    {},
    false
  );
}

function crearTeclado(grupo, materiales) {
  const centroY = -1.89;
  const centroZ = 1.63;
  const grosorBase = .16;
  const altoTecla = .075;
  const paso = .19;
  const separacion = .035;
  const filas = [
    [["Esc", .9], ["F1", .8], ["F2", .8], ["F3", .8], ["F4", .8],
      ["F5", .8], ["F6", .8], ["F7", .8], ["F8", .8], ["F9", .8],
      ["F10", .8], ["F11", .8], ["F12", .8], ["Ins", .9], ["Del", .9]],
    [["`", 1], ["1", 1], ["2", 1], ["3", 1], ["4", 1], ["5", 1], ["6", 1],
      ["7", 1], ["8", 1], ["9", 1], ["0", 1], ["-", 1], ["=", 1], ["Bksp", 1.7]],
    [["Tab", 1.35], ["Q", 1], ["W", 1], ["E", 1], ["R", 1], ["T", 1], ["Y", 1],
      ["U", 1], ["I", 1], ["O", 1], ["P", 1], ["[", 1], ["]", 1], ["\\", 1.25]],
    [["Caps", 1.55], ["A", 1], ["S", 1], ["D", 1], ["F", 1], ["G", 1], ["H", 1],
      ["J", 1], ["K", 1], ["L", 1], [";", 1], ["'", 1], ["Enter", 1.6]],
    [["Shift", 1.85], ["Z", 1], ["X", 1], ["C", 1], ["V", 1], ["B", 1], ["N", 1],
      ["M", 1], [",", 1], [".", 1], ["/", 1], ["↑", 1], ["Shift", 1.4]],
    [["Ctrl", 1], ["Fn", 1], ["Alt", 1], ["Espacio", 5.2],
      ["Alt", 1], ["Ctrl", 1], ["←", 1], ["↓", 1], ["→", 1]]
  ];

  agregarMalla(
    grupo,
    crearCajaHorizontal(3.88, 1.31, grosorBase, .19, .065),
    materiales.teclado,
    { y: centroY, z: centroZ }
  );
  agregarMalla(
    grupo,
    crearCajaHorizontal(3.66, 1.12, .025, .15, .01),
    materiales.sombreado,
    { y: centroY + grosorBase / 2 + .006, z: centroZ },
    {},
    false
  );

  const etiquetas = [];
  const geometriaTeclas = new Map();
  for (let fila = 0; fila < filas.length; fila += 1) {
    const teclas = filas[fila];
    const anchoFila = teclas.reduce((total, [, unidades]) => total + unidades * paso, 0);
    let inicioX = -anchoFila / 2;
    const zFila = centroZ + (fila - (filas.length - 1) / 2) * .205;

    for (const [texto, unidades] of teclas) {
      const anchoCelda = unidades * paso;
      const anchoTecla = anchoCelda - separacion;
      const clave = anchoTecla.toFixed(3);
      if (!geometriaTeclas.has(clave)) {
        const geometria = new THREE.ExtrudeGeometry(
          crearFormaRedondeada(anchoTecla, .15, .027),
          {
            depth: altoTecla,
            bevelEnabled: true,
            bevelSegments: 3,
            bevelSize: .012,
            bevelThickness: .018,
            curveSegments: 6
          }
        );
        geometria.rotateX(-Math.PI / 2);
        geometria.computeVertexNormals();
        geometriaTeclas.set(clave, geometria);
      }

      const x = inicioX + anchoCelda / 2;
      const azul = texto === "Esc" || texto === "Espacio";
      const oscura = ["Ctrl", "Fn", "Alt", "Ins", "Del", "↑", "←", "↓", "→"].includes(texto);
      const material = azul ? materiales.teclaAzul : oscura ? materiales.teclaOscura : materiales.tecla;
      agregarMalla(
        grupo,
        geometriaTeclas.get(clave),
        material,
        { x, y: centroY + grosorBase / 2 + .018, z: zFila },
        {},
        false
      );
      etiquetas.push({
        texto,
        x,
        y: centroY + grosorBase / 2 + altoTecla + .038,
        z: zFila,
        ancho: Math.min(.13, anchoTecla * .55),
        alto: .045,
        acentuada: azul || oscura
      });
      inicioX += anchoCelda;
    }
  }

  agregarEtiquetasTeclado(grupo, etiquetas);
}

function agregarEtiquetasTeclado(grupo, etiquetas) {
  const columnas = 16;
  const filas = 8;
  const ladoCelda = 64;
  const texturaNormal = crearAtlasTeclas(etiquetas, "#403b34", columnas, filas, ladoCelda);
  const texturaAcentuada = crearAtlasTeclas(etiquetas, "#f5ead7", columnas, filas, ladoCelda);
  const posiciones = [];
  const coordenadas = [];
  const indices = [];
  const geometria = new THREE.BufferGeometry();

  etiquetas.forEach((etiqueta, indice) => {
    const columna = indice % columnas;
    const fila = Math.floor(indice / columnas);
    const u0 = columna / columnas;
    const u1 = (columna + 1) / columnas;
    const v1 = 1 - fila / filas;
    const v0 = 1 - (fila + 1) / filas;
    const mitadAncho = etiqueta.ancho / 2;
    const mitadAlto = etiqueta.alto / 2;
    const primero = posiciones.length / 3;
    posiciones.push(
      etiqueta.x - mitadAncho, etiqueta.y, etiqueta.z - mitadAlto,
      etiqueta.x + mitadAncho, etiqueta.y, etiqueta.z - mitadAlto,
      etiqueta.x - mitadAncho, etiqueta.y, etiqueta.z + mitadAlto,
      etiqueta.x + mitadAncho, etiqueta.y, etiqueta.z + mitadAlto
    );
    coordenadas.push(u0, v1, u1, v1, u0, v0, u1, v0);
    indices.push(primero, primero + 2, primero + 1, primero + 2, primero + 3, primero + 1);
    geometria.addGroup(indice * 6, 6, etiqueta.acentuada ? 1 : 0);
  });

  geometria.setAttribute("position", new THREE.Float32BufferAttribute(posiciones, 3));
  geometria.setAttribute("uv", new THREE.Float32BufferAttribute(coordenadas, 2));
  geometria.setIndex(indices);
  geometria.computeVertexNormals();

  const materialNormal = new THREE.MeshBasicMaterial({
    map: texturaNormal,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false
  });
  const materialAcentuado = new THREE.MeshBasicMaterial({
    map: texturaAcentuada,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false
  });
  agregarMalla(grupo, geometria, [materialNormal, materialAcentuado], {}, {}, false);
}

function crearAtlasTeclas(etiquetas, color, columnas, filas, ladoCelda) {
  const lienzo = document.createElement("canvas");
  lienzo.width = columnas * ladoCelda;
  lienzo.height = filas * ladoCelda;
  const contexto = lienzo.getContext("2d");
  contexto.fillStyle = color;
  contexto.textAlign = "center";
  contexto.textBaseline = "middle";

  etiquetas.forEach((etiqueta, indice) => {
    const x = (indice % columnas) * ladoCelda + ladoCelda / 2;
    const y = Math.floor(indice / columnas) * ladoCelda + ladoCelda / 2;
    const tamano = etiqueta.texto.length > 4 ? 15 : etiqueta.texto.length > 2 ? 18 : 24;
    contexto.font = `600 ${tamano}px Arial, sans-serif`;
    contexto.fillText(etiqueta.texto, x, y, ladoCelda - 8);
  });

  const textura = new THREE.CanvasTexture(lienzo);
  textura.encoding = THREE.sRGBEncoding;
  textura.magFilter = THREE.LinearFilter;
  textura.minFilter = THREE.LinearMipmapLinearFilter;
  return textura;
}

function crearRaton(grupo, materiales) {
  const forma = new THREE.Shape();
  forma.moveTo(-.18, -.48);
  forma.quadraticCurveTo(-.34, -.44, -.37, -.22);
  forma.lineTo(-.39, .16);
  forma.quadraticCurveTo(-.4, .47, 0, .5);
  forma.quadraticCurveTo(.4, .47, .39, .16);
  forma.lineTo(.37, -.22);
  forma.quadraticCurveTo(.34, -.44, .18, -.48);
  forma.quadraticCurveTo(0, -.53, -.18, -.48);

  const cuerpo = new THREE.ExtrudeGeometry(forma, {
    depth: .18,
    bevelEnabled: true,
    bevelSegments: 6,
    bevelSize: .075,
    bevelThickness: .06,
    curveSegments: 10
  });
  cuerpo.rotateX(-Math.PI / 2);
  cuerpo.computeVertexNormals();
  agregarMalla(grupo, cuerpo, materiales.teclado, { x: 2.36, y: -1.97, z: 1.67 });

  const linea = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.36, -1.76, 1.28),
    new THREE.Vector3(2.36, -1.755, 1.48),
    new THREE.Vector3(2.36, -1.755, 1.72),
    new THREE.Vector3(2.36, -1.755, 1.91)
  ]);
  agregarMalla(grupo, new THREE.TubeGeometry(linea, 18, .008, 6, false), materiales.sombreado, {}, {}, false);

  agregarMalla(
    grupo,
    new THREE.CylinderGeometry(.055, .055, .045, 16),
    materiales.sombreado,
    { x: 2.36, y: -1.77, z: 1.62 },
    { z: Math.PI / 2 },
    false
  );
}

function crearCables(grupo, materiales) {
  agregarCable(grupo, materiales.cable, [
    [2.36, -1.77, 1.22],
    [2.62, -1.79, .84],
    [2.56, -1.72, .3],
    [2.3, -1.52, -.16],
    [2.12, -1.3, -.65],
    [1.73, -1.04, -1.38]
  ], .022);

  agregarCable(grupo, materiales.cable, [
    [-1.58, -1.79, 1.12],
    [-1.91, -1.81, .77],
    [-2.03, -1.78, .28],
    [-1.86, -1.6, -.25],
    [-1.67, -1.39, -.78],
    [-1.27, -1.2, -1.43]
  ], .016);
}

function agregarCable(grupo, material, puntos, radio) {
  const curva = new THREE.CatmullRomCurve3(
    puntos.map(([x, y, z]) => new THREE.Vector3(x, y, z))
  );
  agregarMalla(grupo, new THREE.TubeGeometry(curva, 64, radio, 8, false), material, {}, {}, true);
}

function crearLuzPantalla(escena) {
  const luz = new THREE.PointLight(0x168cff, .2, 2.2, 2);
  luz.position.set(0, .35, 1.32);
  escena.add(luz);
}

function crearTexturaMarca(texto, color) {
  const lienzo = document.createElement("canvas");
  lienzo.width = 512;
  lienzo.height = 96;
  const contexto = lienzo.getContext("2d");
  contexto.fillStyle = color;
  contexto.font = "700 50px Arial, sans-serif";
  contexto.textAlign = "center";
  contexto.textBaseline = "middle";
  contexto.fillText(texto, 256, 48);
  const textura = new THREE.CanvasTexture(lienzo);
  textura.encoding = THREE.sRGBEncoding;
  return textura;
}

function agregarEtiqueta(grupo, texto, ancho, alto, color, posicion, rotacion = {}) {
  const textura = crearTexturaMarca(texto, color);
  const malla = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho, alto),
    new THREE.MeshBasicMaterial({ map: textura, transparent: true, toneMapped: false })
  );
  malla.position.set(posicion.x, posicion.y, posicion.z);
  malla.rotation.set(rotacion.x || 0, rotacion.y || 0, rotacion.z || 0);
  grupo.add(malla);
  return malla;
}

activarComputador3D();
