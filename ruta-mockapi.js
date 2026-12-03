(function () {
  const API_URL = "https://6aeb77f6ee39618d7bf85ccd.mockapi.io/ruta";
function resolverImagen(rutaImagen) {
    if (typeof rutaImagen !== "string") {
        return "";
    }

    const ruta = rutaImagen.trim().replace(/\\/g, "/");

    const nombre = ruta
        .split(/[?#]/)[0]
        .split("/")
        .pop()
        .toLowerCase();

    const imagenes = {
        "araucarias.jpg": "Imagenes/araucarias.jpg",
        "ensenada.jpeg": "Imagenes/ensenada.jpeg",
        "lonquimay.jpeg": "Imagenes/lonquimay.jpeg",
        "mapuche.jpeg": "Imagenes/mapuche.jpeg",
        "piedra-aguila.png": "Imagenes/piedra-aguila.png",
        "ruta-lagos.jpg": "Imagenes/ruta-lagos.jpg",
        "sendero-litoral.jpeg": "Imagenes/sendero-litoral.jpeg",
        "volcan-llaima.jpg": "Imagenes/volcan-llaima.jpg",
        "conguillio-llaima.jpg": "imagenes/conguillio-llaima.jpg",
        "icalma-araucarias.jpg": "imagenes/icalma-araucarias.jpg",
        "nahuelbuta-araucaria.jpg": "imagenes/nahuelbuta-araucaria.jpg",
        "volcan-lonquimay-nieve.jpg": "Imagenes/destinos/volcan-lonquimay-nieve.jpg",
        "volcan-villarrica-lago.jpg": "Imagenes/destinos/volcan-villarrica-lago.jpg",
        "nahuelbuta-atardecer.jpg": "Imagenes/destinos/nahuelbuta-atardecer.jpg"
    };

    if (imagenes[nombre]) {
        return imagenes[nombre];
    }

    if (/^https?:\/\//i.test(ruta)) {
        return ruta;
    }

    return ruta.replace(/^\/?(proye-front\/)?/, "");
}

  const CLAVE_FAVORITOS = "ecoruta:favoritos";
  const CLAVE_FILTROS = "ecoruta:filtros-ruta";

  const contenedor = document.getElementById("resultado-api");
  const estado = document.getElementById("estado");
  const reintentar = document.getElementById("reintentar");

  const formulario = document.getElementById("buscador-rutas");
  const entradaBusqueda = document.getElementById("busqueda-rutas");
  const botonLimpiar = document.getElementById("limpiar-busqueda");
  const filtroDificultad = document.getElementById("filtro-dificultad");
  const botonSoloFavoritas = document.getElementById("filtro-favoritas");
  const botonFavoritoFicha = document.getElementById("detalleFavorito");
  const botonesCategoria = Array.from(document.querySelectorAll(".filtro-categoria"));

  let rutas = [];
  let datosCargados = false;
  let terminoBusqueda = "";
  let categoriaActiva = "";
  let dificultadActiva = "";
  let soloFavoritas = false;
  let rutaActual = null;

  /* ---------- localStorage seguro (no se cae si el navegador lo bloquea) ---------- */

  function leer(clave, porDefecto) {
    try {
      const texto = localStorage.getItem(clave);
      return texto === null ? porDefecto : JSON.parse(texto);
    } catch (error) {
      return porDefecto;
    }
  }

  function guardar(clave, valor) {
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
    } catch (error) {
      /* sin almacenamiento: la página sigue funcionando igual */
    }
  }

  function borrar(clave) {
    try {
      localStorage.removeItem(clave);
    } catch (error) {
      /* nada */
    }
  }

  /* ---------- Favoritos ---------- */

  const guardados = leer(CLAVE_FAVORITOS, []);
  const favoritos = new Set(Array.isArray(guardados) ? guardados.map(String) : []);

  function esFavorita(ruta) {
    return favoritos.has(String(ruta.id));
  }

  function pintarBotonFavorito(boton, ruta, conTexto) {
    const activa = esFavorita(ruta);
    const simbolo = activa ? "♥" : "♡";
    boton.textContent = conTexto
      ? simbolo + (activa ? " Guardada en favoritas" : " Guardar en favoritas")
      : simbolo;
    boton.setAttribute("aria-pressed", String(activa));
    boton.setAttribute(
      "aria-label",
      (activa ? "Quitar de favoritas: " : "Guardar en favoritas: ") + ruta.nombre
    );
  }

  function actualizarFavoritos() {
    contenedor.querySelectorAll(".boton-favorito").forEach((boton) => {
      const ruta = rutas.find((r) => String(r.id) === boton.dataset.id);
      if (ruta) pintarBotonFavorito(boton, ruta, false);
    });

    if (rutaActual && botonFavoritoFicha) {
      pintarBotonFavorito(botonFavoritoFicha, rutaActual, true);
    }

    if (soloFavoritas) renderizarRutas();
  }

  function alternarFavorita(ruta) {
    const id = String(ruta.id);
    if (favoritos.has(id)) {
      favoritos.delete(id);
    } else {
      favoritos.add(id);
    }
    guardar(CLAVE_FAVORITOS, Array.from(favoritos));
    actualizarFavoritos();
  }

  /* ---------- Filtros guardados ---------- */

  function guardarFiltros() {
    guardar(CLAVE_FILTROS, {
      busqueda: entradaBusqueda ? entradaBusqueda.value : "",
      categoria: categoriaActiva,
      dificultad: dificultadActiva,
      soloFavoritas: soloFavoritas
    });
  }

  function restaurarFiltros() {
    const f = leer(CLAVE_FILTROS, null);
    if (!f || typeof f !== "object") return;

    if (typeof f.busqueda === "string" && entradaBusqueda) {
      entradaBusqueda.value = f.busqueda;
      terminoBusqueda = normalizar(f.busqueda);
    }

    const categoriasValidas = botonesCategoria.map((b) => b.dataset.categoria || "");
    if (typeof f.categoria === "string" && categoriasValidas.includes(f.categoria)) {
      categoriaActiva = f.categoria;
    }

    if (filtroDificultad && typeof f.dificultad === "string") {
      const opciones = Array.from(filtroDificultad.options).map((o) => o.value);
      if (opciones.includes(f.dificultad)) {
        dificultadActiva = f.dificultad;
        filtroDificultad.value = f.dificultad;
      }
    }

    soloFavoritas = f.soloFavoritas === true;
    actualizarCategorias();
    actualizarBotonSoloFavoritas();
  }

  function actualizarBotonSoloFavoritas() {
    if (botonSoloFavoritas) {
      botonSoloFavoritas.setAttribute("aria-pressed", String(soloFavoritas));
    }
  }

  /* ---------- Búsqueda y filtros ---------- */

  // Quita tildes y mayúsculas para que "araucania" encuentre "Araucanía".
  function normalizar(texto) {
    return String(texto || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function textoBuscable(ruta) {
    return normalizar(
      [ruta.nombre, ruta.categoria, ruta.zona, ruta.dificultad, ruta.duracion, ruta.distancia]
        .filter(Boolean)
        .join(" ")
    );
  }

  function hayFiltrosActivos() {
    return Boolean(terminoBusqueda || categoriaActiva || dificultadActiva || soloFavoritas);
  }

  function obtenerRutasFiltradas() {
    return rutas.filter((ruta) => {
      const coincideTexto = !terminoBusqueda || textoBuscable(ruta).includes(terminoBusqueda);
      const coincideCategoria =
        !categoriaActiva || normalizar(ruta.categoria) === normalizar(categoriaActiva);
      const coincideDificultad =
        !dificultadActiva || normalizar(ruta.dificultad) === normalizar(dificultadActiva);
      const coincideFavorita = !soloFavoritas || esFavorita(ruta);

      return coincideTexto && coincideCategoria && coincideDificultad && coincideFavorita;
    });
  }

  function mostrarEstado(tipo, mensaje) {
    if (!estado) return;
    estado.dataset.state = tipo;
    estado.textContent = mensaje;
    if (reintentar) reintentar.hidden = tipo !== "error";
  }

  function actualizarCategorias() {
    botonesCategoria.forEach((boton) => {
      const activa = (boton.dataset.categoria || "") === categoriaActiva;
      boton.classList.toggle("activo", activa);
      boton.setAttribute("aria-pressed", String(activa));
    });
  }

  function actualizarBotonLimpiar() {
    if (botonLimpiar) botonLimpiar.hidden = !hayFiltrosActivos();
  }

  /* ---------- Ficha de ruta ---------- */

  function mostrarDetalle(ruta, desdeUrl) {
    if (document.getElementById("form").dataset.enviando === "true") {
      return;
    }

    rutaActual = ruta;

    const ficha = document.getElementById("fichaRuta");
    const imagen = document.getElementById("detalleImagen");

    imagen.hidden = !ruta.imagen;

    if (ruta.imagen) {
      imagen.src = resolverImagen(ruta.imagen);
      imagen.alt = ruta.alt || ruta.nombre;
    }

    document.getElementById("detalleNombre").textContent = ruta.nombre;
    document.getElementById("detalleCategoria").textContent = ruta.categoria;
    document.getElementById("detalleZona").textContent = ruta.zona;
    document.getElementById("detalleDescripcion").textContent =
      ruta.descripcion || "Descripción no disponible.";
    document.getElementById("detalleDificultad").textContent =
      "Dificultad: " + (ruta.dificultad || "No informada");
    document.getElementById("detalleDuracion").textContent =
      "Duración: " + (ruta.duracion || "No informada");
    document.getElementById("detalleDistancia").textContent =
      "Distancia: " + (ruta.distancia || "No informada");

    document.getElementById("ruta").value = ruta.nombre;

    document.getElementById("contenedorReserva").hidden = true;
    document.getElementById("success").textContent = "";
    document.getElementById("warnings").textContent = "";

    if (botonFavoritoFicha) pintarBotonFavorito(botonFavoritoFicha, ruta, true);

    ficha.hidden = false;

    // Deja en la barra de direcciones un enlace que se puede compartir
    if (!desdeUrl) {
      try {
        history.replaceState(null, "", "#ruta-" + encodeURIComponent(String(ruta.id)));
      } catch (error) {
        /* nada */
      }
    }

    ficha.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  // Abre la ficha si la dirección trae algo como ruta.html#ruta-12
  function abrirDesdeUrl() {
    if (!datosCargados) return;

    const coincidencia = location.hash.match(/^#ruta-(.+)$/);
    if (!coincidencia) return;

    let id;
    try {
      id = decodeURIComponent(coincidencia[1]);
    } catch (error) {
      return;
    }

    const ruta = rutas.find((r) => String(r.id) === id);
    if (ruta) mostrarDetalle(ruta, true);
  }

  /* ---------- Tarjetas ---------- */

  function crearTarjeta(ruta) {
    const article = document.createElement("article");
    article.classList.add("tarjeta-ruta");
    article.dataset.id = String(ruta.id);

    if (ruta.imagen) {
      const figure = document.createElement("figure");
      const img = document.createElement("img");
      img.src = resolverImagen(ruta.imagen);
      img.alt = ruta.alt || ruta.nombre;
      img.loading = "lazy";
      figure.appendChild(img);
      article.appendChild(figure);
    }

    const categoria = document.createElement("span");
    categoria.textContent = ruta.categoria;

    const zona = document.createElement("p");
    zona.textContent = ruta.zona;

    const titulo = document.createElement("h2");
    titulo.textContent = ruta.nombre;

    const datos = document.createElement("ul");
    [ruta.dificultad, ruta.duracion, ruta.distancia]
      .filter(Boolean)
      .forEach((texto) => {
        const li = document.createElement("li");
        li.textContent = texto;
        datos.appendChild(li);
      });

    const botonVer = document.createElement("button");
    botonVer.type = "button";
    botonVer.className = "boton-ver-ficha";
    botonVer.textContent = "Ver ficha";
    botonVer.setAttribute("aria-label", "Ver ficha de " + ruta.nombre);
    botonVer.addEventListener("click", (event) => {
      event.stopPropagation();
      mostrarDetalle(ruta);
    });

    const botonFavorito = document.createElement("button");
    botonFavorito.type = "button";
    botonFavorito.className = "boton-favorito";
    botonFavorito.dataset.id = String(ruta.id);
    pintarBotonFavorito(botonFavorito, ruta, false);
    botonFavorito.addEventListener("click", (event) => {
      event.stopPropagation();
      alternarFavorita(ruta);
    });

    article.append(categoria, zona, titulo, datos, botonVer, botonFavorito);

    // Con el mouse, toda la tarjeta abre la ficha. Con teclado, se usa el botón "Ver ficha".
    article.addEventListener("click", (event) => {
      if (event.target.closest("button")) return;
      mostrarDetalle(ruta);
    });

    return article;
  }

  function renderizarRutas() {
    if (!contenedor || !datosCargados) return;

    contenedor.innerHTML = "";
    const filtradas = obtenerRutasFiltradas();

    if (rutas.length === 0) {
      mostrarEstado("success", "Todavía no hay rutas para mostrar.");
      actualizarBotonLimpiar();
      return;
    }

    if (filtradas.length === 0) {
      const mensajeVacio = document.createElement("p");
      mensajeVacio.className = "sin-resultados";
      mensajeVacio.textContent = soloFavoritas
        ? "Todavía no tienes rutas favoritas con estos filtros. Toca el ♡ de una ruta para guardarla."
        : "No se encontraron rutas con esos filtros. Prueba con otro término o categoría.";
      contenedor.appendChild(mensajeVacio);
      mostrarEstado("empty", "0 rutas encontradas.");
      actualizarBotonLimpiar();
      return;
    }

    filtradas.forEach((ruta) => contenedor.appendChild(crearTarjeta(ruta)));

    if (hayFiltrosActivos()) {
      mostrarEstado("success", "Mostrando " + filtradas.length + " de " + rutas.length + " rutas.");
    } else {
      mostrarEstado("success", rutas.length + " rutas cargadas.");
    }

    actualizarBotonLimpiar();
  }

  async function cargarRutas() {
    datosCargados = false;
    rutas = [];
    actualizarBotonLimpiar();
    contenedor.innerHTML = "";
    contenedor.setAttribute("aria-busy", "true");
    mostrarEstado("loading", "Cargando rutas...");

    try {
      const respuesta = await fetch(API_URL);
      if (!respuesta.ok) {
        throw new Error("Error " + respuesta.status);
      }

      const datos = await respuesta.json();
      if (!Array.isArray(datos)) {
        throw new Error("Formato inesperado");
      }

      rutas = datos;
      datosCargados = true;
      renderizarRutas();
      abrirDesdeUrl();
    } catch (error) {
      rutas = [];
      contenedor.innerHTML = "";
      mostrarEstado("error", "No se pudieron cargar las rutas. Inténtalo de nuevo.");
    } finally {
      contenedor.setAttribute("aria-busy", "false");
    }
  }

  /* ---------- Eventos ---------- */

  if (formulario) {
    formulario.addEventListener("submit", (event) => {
      event.preventDefault();
      terminoBusqueda = normalizar(entradaBusqueda.value);
      guardarFiltros();
      renderizarRutas();
    });
  }

  if (entradaBusqueda) {
    entradaBusqueda.addEventListener("input", () => {
      terminoBusqueda = normalizar(entradaBusqueda.value);
      guardarFiltros();
      renderizarRutas();
    });
  }

  botonesCategoria.forEach((boton) => {
    boton.addEventListener("click", () => {
      categoriaActiva = boton.dataset.categoria || "";
      actualizarCategorias();
      guardarFiltros();
      renderizarRutas();
    });
  });

  if (filtroDificultad) {
    filtroDificultad.addEventListener("change", () => {
      dificultadActiva = filtroDificultad.value;
      guardarFiltros();
      renderizarRutas();
    });
  }

  if (botonSoloFavoritas) {
    botonSoloFavoritas.addEventListener("click", () => {
      soloFavoritas = !soloFavoritas;
      actualizarBotonSoloFavoritas();
      guardarFiltros();
      renderizarRutas();
    });
  }

  if (botonFavoritoFicha) {
    botonFavoritoFicha.addEventListener("click", () => {
      if (rutaActual) alternarFavorita(rutaActual);
    });
  }

  if (botonLimpiar) {
    botonLimpiar.addEventListener("click", () => {
      entradaBusqueda.value = "";
      terminoBusqueda = "";
      categoriaActiva = "";
      dificultadActiva = "";
      soloFavoritas = false;
      filtroDificultad.value = "";
      actualizarCategorias();
      actualizarBotonSoloFavoritas();
      borrar(CLAVE_FILTROS);
      renderizarRutas();
      entradaBusqueda.focus();
    });
  }

  // Si cambian el enlace a mano o usan atrás/adelante, se abre la ficha correspondiente
  window.addEventListener("hashchange", abrirDesdeUrl);

  reintentar.addEventListener("click", cargarRutas);

  restaurarFiltros();
  cargarRutas();
})();