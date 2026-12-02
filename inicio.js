
// API de destinos utilizada en Inicio

const API_INICIO =
    "https://6ae3b3b1933120ae20f918c6.mockapi.io/destinos";

const listaZonas =
    document.getElementById("lista-zonas");

const estadoCarga =
    document.getElementById("estado-carga");

const estadoError =
    document.getElementById("estado-error");

const botonReintentar =
    document.getElementById("reintentar-inicio");

// Datos locales de respaldo

const datosRespaldo = [
    {
        name: "Araucanía Lacustre",
        zona: "Lagos · Naturaleza",
        descripcion: "Lagos, volcanes y bosques nativos.",
        imagenUrl: "imagenes/conguillio-llaima.jpg",
        alt: "Volcán Llaima junto al lago Conguillío"
    },
    {
        name: "Araucanía Andina",
        zona: "Montaña · Aventura",
        descripcion: "Cordillera y lagunas de altura.",
        imagenUrl: "imagenes/icalma-araucarias.jpg",
        alt: "Laguna de Icalma rodeada de cerros boscosos"
    },
    {
        name: "Nahuelbuta",
        zona: "Bosque · Trekking",
        descripcion: "Bosques de araucarias milenarias.",
        imagenUrl: "imagenes/nahuelbuta-araucaria.jpg",
        alt: "Copas de araucarias del Parque Nacional Nahuelbuta"
    }
];

// Crear las tarjetas

function mostrarZonas(elementos) {

    listaZonas.replaceChildren();

    elementos.forEach(item => {

        const tarjeta = document.createElement("article");
        tarjeta.className = "tarjeta-zona";

        const imagen = document.createElement("img");

        const rutaImagen =
            item.imagenUrl || item.imagen;

        if (typeof rutaImagen === "string" && rutaImagen.trim()) {
            imagen.src = rutaImagen;
        } else {
            imagen.hidden = true;
        }

        imagen.alt = item.alt || item.name ||
            item.nombre || "Destino turístico";

        imagen.loading = "lazy";

        // Si la fotografía no carga, ocultarla
        imagen.addEventListener("error", () => {
            imagen.hidden = true;
        });

        const contenido = document.createElement("div");
        contenido.className = "zona-info";

        const categoria = document.createElement("p");
        categoria.className = "zona-categoria";

        categoria.textContent =
            item.zona || "Turismo sustentable";

        const titulo = document.createElement("h3");

        titulo.textContent =
            item.name || item.nombre || "Destino";

        const descripcion = document.createElement("p");

        descripcion.textContent =
            item.descripcion || "Descripción no disponible.";

        const enlace = document.createElement("a");

        enlace.href = "destinos.html";
        enlace.textContent = "Explorar destinos →";

        contenido.append(
            categoria,
            titulo,
            descripcion,
            enlace
        );

        tarjeta.append(imagen, contenido);

        listaZonas.appendChild(tarjeta);

    });
}

// Consultar MockAPI

async function cargarZonas() {

    estadoCarga.hidden = false;
    estadoError.hidden = true;
    botonReintentar.hidden = true;

    listaZonas.setAttribute("aria-busy", "true");

    try {

        const respuesta = await fetch(API_INICIO, {
            signal: AbortSignal.timeout(8000)
        });

        if (!respuesta.ok) {
            throw new Error("Respuesta incorrecta de la API.");
        }

        const datos = await respuesta.json();

        if (!Array.isArray(datos)) {
            throw new Error("Formato de datos incorrecto.");
        }

        const zonasValidas = datos.filter(item =>
            item &&
            typeof (item.name || item.nombre) === "string"
        );

       if (zonasValidas.length === 0) {

    throw new Error(
        "No se encontraron destinos válidos en MockAPI."
    );

}

        mostrarZonas(zonasValidas);

    } catch (error) {

       estadoError.textContent =
    "No fue posible obtener los destinos de MockAPI. " +
    "Mostrando destinos de respaldo.";

        estadoError.hidden = false;

        botonReintentar.hidden = false;

        mostrarZonas(datosRespaldo);

    } finally {

        estadoCarga.hidden = true;

        listaZonas.setAttribute("aria-busy", "false");

    }
}

// Permitir volver a consultar la API

botonReintentar.addEventListener("click", cargarZonas);

// Carga inicial

cargarZonas();
