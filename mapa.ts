declare const L: any;
declare namespace L {
  type Map = any;
  type LayerGroup = any;
  type Marker = any;
  type DivIcon = any;
  type FitBoundsOptions = any;
} 

(function (): void {
  type Categoria = "Trekking" | "Senderismo" | "Ciclismo" | "Cultural" | "Kayak" | "Expedición";
  type FiltroCategoria = Categoria | "Todas";
  type Dificultad = "Alta" | "Media" | "Baja";
  type Punto = [number, number];

  interface RutaMapa {
    nombre: string;
    categoria: Categoria;
    zona: string;
    dificultad: Dificultad;
    duracion: string;
    distancia: string;
    lat: number;
    lng: number;
  }

  const rutas: RutaMapa[] = [
    { nombre: "Circuito Volcán Llaima", categoria: "Trekking", zona: "Araucanía Andina", dificultad: "Alta", duracion: "2 días", distancia: "28 km", lat: -38.68, lng: -71.70 },
    { nombre: "Sendero Araucarias Milenarias", categoria: "Senderismo", zona: "Nahuelbuta", dificultad: "Media", duracion: "1 día", distancia: "12 km", lat: -37.80, lng: -72.97 },
    { nombre: "Ruta de los Lagos", categoria: "Ciclismo", zona: "Araucanía Lacustre", dificultad: "Baja", duracion: "3 días", distancia: "45 km", lat: -39.28, lng: -72.23 },
    { nombre: "Sendero Litoral Toltén", categoria: "Senderismo", zona: "Araucanía Costera", dificultad: "Media", duracion: "1 día", distancia: "18 km", lat: -39.22, lng: -73.22 },
    { nombre: "Ruta Cultural Mapuche", categoria: "Cultural", zona: "Temuco", dificultad: "Baja", duracion: "4 horas", distancia: "8 km", lat: -38.7359, lng: -72.5904 },
    { nombre: "Travesía Lonquimay", categoria: "Expedición", zona: "Araucanía Andina", dificultad: "Alta", duracion: "3 días", distancia: "52 km", lat: -38.38, lng: -71.58 },
    { nombre: "Bahía Ensenada", categoria: "Kayak", zona: "Araucanía Lacustre", dificultad: "Baja", duracion: "5 horas", distancia: "9 km", lat: -39.28, lng: -71.95 },
    { nombre: "Mirador Piedra del Águila", categoria: "Trekking", zona: "Nahuelbuta", dificultad: "Media", duracion: "6 horas", distancia: "14 km", lat: -37.83, lng: -73.0 }
  ];

  const colores: Record<Categoria, string> = {
    Trekking: "#2b5329",
    Senderismo: "#6b8e23",
    Ciclismo: "#c9822b",
    Cultural: "#8a241f",
    Kayak: "#1f6f8b",
    Expedición: "#5b3a8a"
  };

  function obtener(id: string): HTMLElement {
    const elemento = document.getElementById(id);
    if (elemento === null) {
      throw new Error("Falta el elemento #" + id + " en mapa.html");
    }
    return elemento;
  }

  if (typeof L === "undefined") {
    return;
  }

  const contenedor = obtener("mapa-leaflet");
  const filtros = obtener("filtros-mapa");
  const lista = obtener("lista-mapa");
  const botonUbicacion = obtener("btn-ubicacion");
  const estado = obtener("estado-mapa");

  const mapa: L.Map = L.map(contenedor).setView([-38.75, -72.5], 8);

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(mapa);

  const capa: L.LayerGroup = L.layerGroup().addTo(mapa);
  let categoriaActiva: FiltroCategoria = "Todas";
  let ubicacion: Punto | null = null;
  let marcadorUbicacion: L.Marker | null = null;
  let primeraVez = true;

  function crearIcono(color: string): L.DivIcon {
    return L.divIcon({
      className: "pin-ruta",
      html: '<span style="display:block;width:20px;height:20px;background:' + color + ';border:3px solid #fff;box-shadow:0 0 4px rgba(0,0,0,0.6)"></span>',
      iconSize: [26, 26],
      iconAnchor: [13, 13],
      popupAnchor: [0, -13]
    });
  }

  function crearPopup(ruta: RutaMapa): HTMLElement {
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

    popup.append(titulo, lugar, datos, enlace);
    return popup;
  }

  function distanciaKm(desde: Punto, ruta: RutaMapa): number {
    return mapa.distance(desde, [ruta.lat, ruta.lng]) / 1000;
  }

  function abrirRuta(ruta: RutaMapa, marcador: L.Marker): void {
    const destino = L.latLng(ruta.lat, ruta.lng);
    const yaEstaAhi = mapa.getZoom() === 11 && mapa.getCenter().distanceTo(destino) < 50;

    if (yaEstaAhi) {
      marcador.openPopup();
      return;
    }

    mapa.once("moveend", () => marcador.openPopup());
    mapa.flyTo(destino, 11);
  }

  function textoDetalle(ruta: RutaMapa): string {
    const base = ruta.categoria + " · " + ruta.zona;
    return ubicacion ? base + " · a " + Math.round(distanciaKm(ubicacion, ruta)) + " km" : base;
  }

  function render(ajustar: boolean = true): void {
    capa.clearLayers();
    lista.innerHTML = "";

    let visibles: RutaMapa[] = rutas.filter(
      (r) => categoriaActiva === "Todas" || r.categoria === categoriaActiva
    );

    if (ubicacion) {
      const desde: Punto = ubicacion;
      visibles = visibles.slice().sort((a, b) => distanciaKm(desde, a) - distanciaKm(desde, b));
    }

    const puntos: Punto[] = [];

    visibles.forEach((ruta) => {
      const marcador = L.marker([ruta.lat, ruta.lng], {
        icon: crearIcono(colores[ruta.categoria]),
        title: ruta.nombre
      }).bindPopup(crearPopup(ruta));

      capa.addLayer(marcador);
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

      item.appendChild(boton);
      lista.appendChild(item);
    });

    if (!ajustar) {
      return;
    }

    if (puntos.length > 0) {
      const opciones: L.FitBoundsOptions = { padding: [30, 30], maxZoom: 11 };
      if (primeraVez) {
        mapa.fitBounds(puntos, opciones);
        primeraVez = false;
      } else {
        mapa.flyToBounds(puntos, opciones);
      }
    }

    const cuantas = visibles.length + (visibles.length === 1 ? " ruta" : " rutas");
    estado.textContent =
      categoriaActiva === "Todas" ? cuantas + " en el mapa." : cuantas + " de " + categoriaActiva + ".";
  }

  function crearFiltros(): void {
    const categorias: FiltroCategoria[] = ["Todas"];
    rutas.forEach((r) => {
      if (categorias.indexOf(r.categoria) === -1) {
        categorias.push(r.categoria);
      }
    });

    categorias.forEach((categoria) => {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.textContent = categoria;
      boton.setAttribute("aria-pressed", String(categoria === categoriaActiva));

      boton.addEventListener("click", () => {
        categoriaActiva = categoria;
        filtros.querySelectorAll("button").forEach((b) => {
          b.setAttribute("aria-pressed", String(b === boton));
        });
        render();
      });

      filtros.appendChild(boton);
    });
  }

  function buscarUbicacion(): void {
    if (!navigator.geolocation) {
      estado.textContent = "Tu navegador no permite obtener la ubicación.";
      return;
    }

    estado.textContent = "Buscando tu ubicación...";

    navigator.geolocation.getCurrentPosition(
      (pos: GeolocationPosition) => {
        const miPunto: Punto = [pos.coords.latitude, pos.coords.longitude];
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

  crearFiltros();
  botonUbicacion.addEventListener("click", buscarUbicacion);
  render();
})();