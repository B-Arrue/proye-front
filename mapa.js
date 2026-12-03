"use strict";

(function () {
  const CLAVE_FAVORITOS = "ecoruta:favoritos-mapa";
  const CLAVE_FILTROS = "ecoruta:filtros-mapa";

  // Crea un id estable a partir del nombre: "Ruta de los Lagos" -> "ruta-de-los-lagos"
  function crearId(nombre) {
    return nombre
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  const rutas = [
    { nombre: "Circuito Volcán Llaima", categoria: "Trekking", zona: "Araucanía Andina", dificultad: "Alta", duracion: "2 días", distancia: "28 km", lat: -38.68, lng: -71.70 },
    { nombre: "Sendero Araucarias Milenarias", categoria: "Senderismo", zona: "Nahuelbuta", dificultad: "Media", duracion: "1 día", distancia: "12 km", lat: -37.80, lng: -72.97 },
    { nombre: "Ruta de los Lagos", categoria: "Ciclismo", zona: "Araucanía Lacustre", dificultad: "Baja", duracion: "3 días", distancia: "45 km", lat: -39.28, lng: -72.23 },
    { nombre: "Sendero Litoral Toltén", categoria: "Senderismo", zona: "Araucanía Costera", dificultad: "Media", duracion: "1 día", distancia: "18 km", lat: -39.22, lng: -73.22 },
    { nombre: "Ruta Cultural Mapuche", categoria: "Cultural", zona: "Temuco", dificultad: "Baja", duracion: "4 horas", distancia: "8 km", lat: -38.7359, lng: -72.5904 },
    { nombre: "Travesía Lonquimay", categoria: "Expedición", zona: "Araucanía Andina", dificultad: "Alta", duracion: "3 días", distancia: "52 km", lat: -38.38, lng: -71.58 },
    { nombre: "Bahía Ensenada", categoria: "Kayak", zona: "Araucanía Lacustre", dificultad: "Baja", duracion: "5 horas", distancia: "9 km", lat: -39.28, lng: -71.95 },
    { nombre: "Mirador Piedra del Águila", categoria: "Trekking", zona: "Nahuelbuta", dificultad: "Media", duracion: "6 horas", distancia: "14 km", lat: -37.83, lng: -73.0 }
  ].map((ruta) => Object.assign({ id: crearId(ruta.nombre) }, ruta));

  const colores = {
    Trekking: "#2b5329",
    Senderismo: "#6b8e23",
    Ciclismo: "#c9822b",
    Cultural: "#8a241f",
    Kayak: "#1f6f8b",
    Expedición: "#5b3a8a"
  };

  function obtener(id) {
    const elemento = document.getElementById(id);
    if (elemento === null) {
      throw new Error("Falta el elemento #" + id + " en mapa.html");
    }
    return elemento;
  }

  if (typeof L === "undefined") {
    return;
  }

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
      /* sin almacenamiento: el mapa sigue funcionando igual */
    }
  }

  const contenedor = obtener("mapa-leaflet");
  const filtros = obtener("filtros-mapa");
  const lista = obtener("lista-mapa");
  const botonUbicacion = obtener("btn-ubicacion");
  const estado = obtener("estado-mapa");

  const mapa = L.map(contenedor).setView([-38.75, -72.5], 8);

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(mapa);

  const capa = L.layerGroup().addTo(mapa);
  const marcadores = new Map();
  const guardados = leer(CLAVE_FAVORITOS, []);
  const favoritos = new Set(Array.isArray(guardados) ? guardados.map(String) : []);

  let categoriaActiva = "Todas";
  let soloFavoritas = false;
  let ubicacion = null;
  let marcadorUbicacion = null;
  let primeraVez = true;
  let botonSoloFavoritas = null;

  /* ---------- Favoritos ---------- */

  function pintarFavorito(boton, ruta) {
    const activa = favoritos.has(ruta.id);
    boton.textContent = activa ? "♥" : "♡";
    boton.setAttribute("aria-pressed", String(activa));
    boton.setAttribute(
      "aria-label",
      (activa ? "Quitar de favoritas: " : "Guardar en favoritas: ") + ruta.nombre
    );
  }

  function crearBotonFavorito(ruta) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "boton-favorito";
    boton.dataset.id = ruta.id;
    pintarFavorito(boton, ruta);

    boton.addEventListener("click", (event) => {
      event.stopPropagation();
      alternarFavorita(ruta);
    });

    return boton;
  }

  function alternarFavorita(ruta) {
    if (favoritos.has(ruta.id)) {
      favoritos.delete(ruta.id);
    } else {
      favoritos.add(ruta.id);
    }
    guardar(CLAVE_FAVORITOS, Array.from(favoritos));

    if (soloFavoritas) {
      render(false);
      return;
    }

    // Actualiza los corazones de la lista y del popup abierto
    document.querySelectorAll(".boton-favorito").forEach((boton) => {
      const encontrada = rutas.find((r) => r.id === boton.dataset.id);
      if (encontrada) pintarFavorito(boton, encontrada);
    });
  }

  /* ---------- Filtros guardados ---------- */

  function guardarFiltros() {
    guardar(CLAVE_FILTROS, { categoria: categoriaActiva, soloFavoritas: soloFavoritas });
  }

  function categoriasDisponibles() {
    const categorias = ["Todas"];
    rutas.forEach((r) => {
      if (categorias.indexOf(r.categoria) === -1) {
        categorias.push(r.categoria);
      }
    });
    return categorias;
  }

  function restaurarFiltros() {
    const f = leer(CLAVE_FILTROS, null);
    if (!f || typeof f !== "object") return;

    if (typeof f.categoria === "string" && categoriasDisponibles().indexOf(f.categoria) !== -1) {
      categoriaActiva = f.categoria;
    }
    soloFavoritas = f.soloFavoritas === true;
  }

  function actualizarControlesFiltros() {
    filtros.querySelectorAll("button[data-categoria]").forEach((boton) => {
      boton.setAttribute("aria-pressed", String(boton.dataset.categoria === categoriaActiva));
    });
    if (botonSoloFavoritas) {
      botonSoloFavoritas.setAttribute("aria-pressed", String(soloFavoritas));
    }
  }

  /* ---------- Enlace directo ---------- */

  function actualizarUrl(ruta) {
    try {
      history.replaceState(null, "", "#ruta-" + ruta.id);
    } catch (error) {
      /* nada */
    }
  }

  function abrirDesdeUrl() {
    const coincidencia = location.hash.match(/^#ruta-(.+)$/);
    if (!coincidencia) return;

    let id;
    try {
      id = decodeURIComponent(coincidencia[1]);
    } catch (error) {
      return;
    }

    const ruta = rutas.find((r) => r.id === id);
    if (!ruta) return;

    // Si los filtros la ocultan, se quitan para poder mostrarla
    if (!marcadores.has(id)) {
      categoriaActiva = "Todas";
      soloFavoritas = false;
      actualizarControlesFiltros();
      guardarFiltros();
      render(false);
    }

    const marcador = marcadores.get(id);
    if (marcador) {
      contenedor.scrollIntoView({ behavior: "smooth", block: "center" });
      abrirRuta(ruta, marcador);
    }
  }

  /* ---------- Mapa ---------- */

  function crearIcono(color) {
    return L.divIcon({
      className: "pin-ruta",
      html: '<span style="display:block;width:20px;height:20px;background:' + color + ';border:3px solid #fff;box-shadow:0 0 4px rgba(0,0,0,0.6)"></span>',
      iconSize: [26, 26],
      iconAnchor: [13, 13],
      popupAnchor: [0, -13]
    });
  }

  function crearPopup(ruta) {
    const popup = document.createElement("div");

    const titulo = document.createElement("strong");
    titulo.textContent = ruta.nombre;

    const lugar = document.createElement("p");
    lugar.textContent = ruta.categoria + " · " + ruta.zona;

    const datos = document.createElement("p");
    datos.textContent = ruta.dificultad + " · " + ruta.duracion + " · " + ruta.distancia;

    const enlace = document.createElement("a");
    enlace.href = "https://www.google.com/maps/dir/?api=1&destination=" + ruta.lat + "," + ruta.lng;
    enlace.target = "_blank";
    enlace.rel = "noopener";
    enlace.textContent = "Cómo llegar";

    popup.append(titulo, lugar, datos, enlace, crearBotonFavorito(ruta));
    return popup;
  }

  function distanciaKm(desde, ruta) {
    return mapa.distance(desde, [ruta.lat, ruta.lng]) / 1000;
  }

  function abrirRuta(ruta, marcador) {
    const destino = L.latLng(ruta.lat, ruta.lng);
    const yaEstaAhi = mapa.getZoom() === 11 && mapa.getCenter().distanceTo(destino) < 50;

    actualizarUrl(ruta);

    if (yaEstaAhi) {
      marcador.openPopup();
      return;
    }

    mapa.once("moveend", () => marcador.openPopup());
    mapa.flyTo(destino, 11);
  }

  function textoDetalle(ruta) {
    const base = ruta.categoria + " · " + ruta.zona;
    return ubicacion ? base + " · a " + Math.round(distanciaKm(ubicacion, ruta)) + " km" : base;
  }

  function render(ajustar) {
    if (ajustar === undefined) ajustar = true;

    capa.clearLayers();
    marcadores.clear();
    lista.innerHTML = "";

    let visibles = rutas.filter(
      (r) =>
        (categoriaActiva === "Todas" || r.categoria === categoriaActiva) &&
        (!soloFavoritas || favoritos.has(r.id))
    );

    if (ubicacion) {
      const desde = ubicacion;
      visibles = visibles.slice().sort((a, b) => distanciaKm(desde, a) - distanciaKm(desde, b));
    }

    const puntos = [];

    visibles.forEach((ruta) => {
      const marcador = L.marker([ruta.lat, ruta.lng], {
        icon: crearIcono(colores[ruta.categoria]),
        title: ruta.nombre
      }).bindPopup(crearPopup(ruta));

      marcador.on("popupopen", () => actualizarUrl(ruta));

      capa.addLayer(marcador);
      marcadores.set(ruta.id, marcador);
      puntos.push([ruta.lat, ruta.lng]);

      const item = document.createElement("li");
      const boton = document.createElement("button");
      boton.type = "button";

      const nombre = document.createElement("strong");
      nombre.textContent = ruta.nombre;

      const detalle = document.createElement("small");
      detalle.textContent = textoDetalle(ruta);

      boton.append(nombre, detalle);
      boton.addEventListener("click", () => {
        contenedor.scrollIntoView({ behavior: "smooth", block: "center" });
        abrirRuta(ruta, marcador);
      });

      item.append(boton, crearBotonFavorito(ruta));
      lista.appendChild(item);
    });

    const cuantas = visibles.length + (visibles.length === 1 ? " ruta" : " rutas");

    if (visibles.length === 0 && soloFavoritas) {
      estado.textContent = "Todavía no tienes rutas favoritas aquí. Toca el ♡ de una ruta para guardarla.";
    } else if (soloFavoritas) {
      estado.textContent =
        categoriaActiva === "Todas"
          ? cuantas + " favoritas."
          : cuantas + " favoritas de " + categoriaActiva + ".";
    } else {
      estado.textContent =
        categoriaActiva === "Todas" ? cuantas + " en el mapa." : cuantas + " de " + categoriaActiva + ".";
    }

    if (!ajustar) {
      return;
    }

    if (puntos.length > 0) {
      const opciones = { padding: [30, 30], maxZoom: 11 };
      if (primeraVez) {
        mapa.fitBounds(puntos, opciones);
        primeraVez = false;
      } else {
        mapa.flyToBounds(puntos, opciones);
      }
    }
  }

  function crearFiltros() {
    categoriasDisponibles().forEach((categoria) => {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.textContent = categoria;
      boton.dataset.categoria = categoria;
      boton.setAttribute("aria-pressed", String(categoria === categoriaActiva));

      boton.addEventListener("click", () => {
        categoriaActiva = categoria;
        actualizarControlesFiltros();
        guardarFiltros();
        render();
      });

      filtros.appendChild(boton);
    });

    botonSoloFavoritas = document.createElement("button");
    botonSoloFavoritas.type = "button";
    botonSoloFavoritas.className = "boton-solo-favoritas";
    botonSoloFavoritas.textContent = "♥ Solo favoritas";
    botonSoloFavoritas.setAttribute("aria-pressed", String(soloFavoritas));

    botonSoloFavoritas.addEventListener("click", () => {
      soloFavoritas = !soloFavoritas;
      actualizarControlesFiltros();
      guardarFiltros();
      render();
    });

    filtros.appendChild(botonSoloFavoritas);
  }

  function buscarUbicacion() {
    if (!navigator.geolocation) {
      estado.textContent = "Tu navegador no permite obtener la ubicación.";
      return;
    }

    estado.textContent = "Buscando tu ubicación...";

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const miPunto = [pos.coords.latitude, pos.coords.longitude];
        ubicacion = miPunto;

        if (marcadorUbicacion) {
          mapa.removeLayer(marcadorUbicacion);
        }

        marcadorUbicacion = L.marker(miPunto, {
          icon: crearIcono("#1a73e8"),
          title: "Tu ubicación"
        })
          .addTo(mapa)
          .bindPopup("Estás aquí");

        render(false);

        const cercana = rutas
          .slice()
          .sort((a, b) => distanciaKm(miPunto, a) - distanciaKm(miPunto, b))[0];

        mapa.flyToBounds([miPunto, [cercana.lat, cercana.lng]], { padding: [40, 40], maxZoom: 11 });

        estado.textContent =
          "Estás a " + Math.round(distanciaKm(miPunto, cercana)) + " km de " + cercana.nombre +
          ", la ruta más cercana. La lista quedó ordenada por distancia.";
      },
      () => {
        estado.textContent =
          "No se pudo obtener tu ubicación. Revisa que el navegador tenga permiso para usarla.";
      },
      { timeout: 10000 }
    );
  }

  restaurarFiltros();
  crearFiltros();
  botonUbicacion.addEventListener("click", buscarUbicacion);
  window.addEventListener("hashchange", abrirDesdeUrl);
  render();
  abrirDesdeUrl();
})();