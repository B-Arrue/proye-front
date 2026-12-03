// EcoRuta Temuco: catálogo de Inicio
(() => {
    interface ZonaInicio {
        nombre: string;
        descripcion: string;
        imagen: string;
        alt: string;
        zona: string;
    }

    const API_INICIO = "https://6ae3b3b1933120ae20f918c6.mockapi.io/destinos";
    const listaZonas = document.getElementById("lista-zonas");
    const estadoCarga = document.getElementById("estado-carga");
    const estadoError = document.getElementById("estado-error");
    const botonReintentar = document.querySelector<HTMLButtonElement>("#reintentar-inicio");

    if (!listaZonas || !estadoCarga || !estadoError || !botonReintentar) {
        console.error("Faltan elementos del catálogo de Inicio.");
        return;
    }

    const datosRespaldo: ZonaInicio[] = [
        { nombre: "Araucanía Lacustre", zona: "Lagos · Naturaleza", descripcion: "Lagos, volcanes y bosques nativos. Una zona para disfrutar de la naturaleza y actividades al aire libre.", imagen: "imagenes/icalma-araucarias.jpg", alt: "Laguna de Icalma rodeada de cerros boscosos" },
        { nombre: "Araucanía Andina", zona: "Montaña · Aventura", descripcion: "Paisajes de cordillera, volcanes y lagunas de altura.", imagen: "imagenes/conguillio-llaima.jpg", alt: "Volcán Llaima junto al lago Conguillío" },
        { nombre: "Nahuelbuta", zona: "Bosque · Trekking", descripcion: "Una zona conocida por sus bosques de araucarias y senderos.", imagen: "imagenes/nahuelbuta-araucaria.jpg", alt: "Araucarias del Parque Nacional Nahuelbuta" }
    ];

    function texto(valor: unknown): string {
        return typeof valor === "string" ? valor.trim() : "";
    }

    function normalizarZona(valor: unknown): ZonaInicio | null {
        if (typeof valor !== "object" || valor === null) return null;
        const dato = valor as Record<string, unknown>;
        const nombre = texto(dato.nombre) || texto(dato.name);
        if (!nombre) return null;
        return {
            nombre,
            descripcion: texto(dato.descripcion) || "Descripción no disponible.",
            imagen: texto(dato.imagenUrl) || texto(dato.imagen),
            alt: texto(dato.alt) || nombre,
            zona: texto(dato.zona) || "Turismo sustentable"
        };
    }

    const mostrarZonas = (elementos: ZonaInicio[]): void => {
        const fragmento = document.createDocumentFragment();
        for (const item of elementos) {
            const tarjeta = document.createElement("article");
            tarjeta.className = "tarjeta-zona";
            const imagen = document.createElement("img");
            if (item.imagen) imagen.src = item.imagen;
            else imagen.hidden = true;
            imagen.alt = item.alt;
            imagen.loading = "lazy";
            imagen.decoding = "async";
            imagen.addEventListener("error", () => { imagen.hidden = true; });

            const contenido = document.createElement("div");
            contenido.className = "zona-info";
            const categoria = document.createElement("p");
            categoria.className = "zona-categoria";
            categoria.textContent = item.zona;
            const titulo = document.createElement("h3");
            titulo.textContent = item.nombre;
            const descripcion = document.createElement("p");
            descripcion.textContent = item.descripcion;
            const enlace = document.createElement("a");
            enlace.href = "destinos.html";
            enlace.textContent = "Explorar destinos →";
            contenido.append(categoria, titulo, descripcion, enlace);
            tarjeta.append(imagen, contenido);
            fragmento.append(tarjeta);
        }
        listaZonas.replaceChildren(fragmento);
    };

    const cargarZonas = async (): Promise<void> => {
        estadoCarga.hidden = false;
        estadoError.hidden = true;
        botonReintentar.hidden = true;
        listaZonas.setAttribute("aria-busy", "true");
        try {
            const respuesta = await fetch(API_INICIO, { signal: AbortSignal.timeout(8000) });
            if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
            const datos: unknown = await respuesta.json();
            if (!Array.isArray(datos)) throw new Error("Formato incorrecto.");
            const zonas = datos.map(normalizarZona).filter((zona): zona is ZonaInicio => zona !== null);
            if (!zonas.length) throw new Error("No se encontraron destinos válidos.");
            mostrarZonas(zonas);
        } catch {
            estadoError.textContent = "No fue posible obtener los destinos de MockAPI. Mostrando destinos de respaldo.";
            estadoError.hidden = false;
            botonReintentar.hidden = false;
            mostrarZonas(datosRespaldo);
        } finally {
            estadoCarga.hidden = true;
            listaZonas.setAttribute("aria-busy", "false");
        }
    };

    botonReintentar.addEventListener("click", cargarZonas);
    void cargarZonas();
})();
