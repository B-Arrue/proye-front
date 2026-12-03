"use strict";
// ==========================================
// DESTINOS · EcoRuta Temuco
// Carga las zonas turísticas desde MockAPI y,
// si la API no responde, muestra un respaldo
// guardado en el propio sitio.
// ==========================================
const MOCKAPI_DESTINOS_URL = "https://6ae3b3b1933120ae20f918c6.mockapi.io/destinos";
// Respaldo local con los mismos registros del recurso MockAPI.
const DESTINOS_RESPALDO = [
    {
        nombre: "Araucanía Lacustre",
        descripcion: "Lagos, volcanes y bosques nativos. Una zona para disfrutar de la naturaleza y actividades al aire libre.",
        imagen: "imagenes/icalma-araucarias.jpg",
        alt: "Laguna de Icalma rodeada de araucarias",
        credito: "Foto: Paula Misle",
        creditoUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    {
        nombre: "Araucanía Andina",
        descripcion: "Paisajes de cordillera, volcanes y lagunas de altura.",
        imagen: "imagenes/conguillio-llaima.jpg",
        alt: "Volcán Llaima junto al lago Conguillío",
        credito: "Foto: Mariomxel",
        creditoUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    {
        nombre: "Nahuelbuta",
        descripcion: "Una zona conocida por sus bosques de araucarias y senderos.",
        imagen: "imagenes/nahuelbuta-araucaria.jpg",
        alt: "Araucaria en el Parque Nacional Nahuelbuta",
        credito: "Foto: Roberto Antonio Ancavil Ñ",
        creditoUrl: "https://creativecommons.org/publicdomain/zero/1.0/"
    }
];
// Medidas reales de las fotografías para evitar saltos de maquetación.
const DIMENSIONES_DESTINO = {
    "icalma-araucarias.jpg": [1280, 719],
    "conguillio-llaima.jpg": [1280, 719],
    "nahuelbuta-araucaria.jpg": [1280, 960]
};
const statusElement = document.querySelector("#estado-destinos");
const listElement = document.querySelector("#lista-destinos");
const retryButton = document.querySelector("#reintentar-destinos");
if (!statusElement || !listElement || !retryButton) {
    throw new Error("Faltan elementos del catálogo de destinos.");
}
function renderDestinations(destinations) {
    const fragment = document.createDocumentFragment();
    destinations.forEach((destination, index) => {
        const card = document.createElement("article");
        card.className = "tarjeta-destino";
        const figure = document.createElement("figure");
        const image = document.createElement("img");
        image.src = destination.imagen;
        image.alt = destination.alt;
        image.loading = "lazy";
        image.decoding = "async";
        const dimension = DIMENSIONES_DESTINO[(destination.imagen.split("/").pop() ?? "").toLowerCase()];
        if (dimension) {
            image.width = dimension[0];
            image.height = dimension[1];
        }
        figure.append(image);
        if (destination.credito) {
            const caption = document.createElement("figcaption");
            caption.append(document.createTextNode(`${destination.credito} `));
            if (typeof destination.creditoUrl === "string" && destination.creditoUrl.startsWith("https://")) {
                const link = document.createElement("a");
                link.href = destination.creditoUrl;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.textContent = "Ver licencia";
                caption.append(link);
            }
            figure.append(caption);
        }
        const text = document.createElement("div");
        text.className = "zona-texto";
        const number = document.createElement("span");
        number.className = "zona-numero";
        number.setAttribute("aria-hidden", "true");
        number.textContent = String(index + 1).padStart(2, "0");
        const title = document.createElement("h3");
        title.textContent = destination.nombre;
        const description = document.createElement("p");
        description.textContent = destination.descripcion;
        text.append(number, title, description);
        card.append(figure, text);
        fragment.append(card);
    });
    listElement.replaceChildren(fragment);
}
function isValidDestination(value) {
    if (typeof value !== "object" || value === null)
        return false;
    const destination = value;
    return typeof destination.nombre === "string" &&
        typeof destination.descripcion === "string" &&
        typeof destination.imagen === "string" &&
        typeof destination.alt === "string" &&
        (destination.credito === undefined || typeof destination.credito === "string") &&
        (destination.creditoUrl === undefined || typeof destination.creditoUrl === "string");
}
async function loadDestinations() {
    statusElement.textContent = "Cargando destinos…";
    statusElement.dataset.state = "loading";
    listElement.setAttribute("aria-busy", "true");
    listElement.replaceChildren();
    retryButton.hidden = true;
    try {
        const response = await fetch(MOCKAPI_DESTINOS_URL);
        if (!response.ok) {
            throw new Error(`MockAPI respondió con el estado ${response.status}.`);
        }
        const data = await response.json();
        if (!Array.isArray(data)) {
            throw new Error("La respuesta debe ser una lista JSON de destinos.");
        }
        const destinations = data.filter(isValidDestination);
        if (destinations.length === 0) {
            throw new Error("No hay destinos válidos para mostrar en el recurso.");
        }
        renderDestinations(destinations);
        statusElement.textContent = `Se cargaron ${destinations.length} destinos.`;
        statusElement.dataset.state = "success";
    }
    catch (error) {
        // Plan B: si la API falla, el contenido sigue disponible.
        renderDestinations(DESTINOS_RESPALDO);
        statusElement.textContent = "No pudimos conectar con la API. Mostramos información guardada del sitio.";
        statusElement.dataset.state = "error";
        retryButton.hidden = false;
    }
    finally {
        listElement.setAttribute("aria-busy", "false");
    }
}
retryButton.addEventListener("click", loadDestinations);
loadDestinations();
