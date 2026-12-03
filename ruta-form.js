
const form = document.getElementById("form");
const contenedorReserva = document.getElementById("contenedorReserva");

const abrirReserva = document.getElementById("abrirReserva");
const cancelarReserva = document.getElementById("cancelarReserva");

const warnings = document.getElementById("warnings");
const success = document.getElementById("success");

const campoFecha = document.getElementById("fecha");
const campoRuta = document.getElementById("ruta");

const botonEnviar = form.querySelector('button[type="submit"]');

// API de reservas existente
const API_RESERVAS =
    "https://6ae112d6be3bc8fead983c8d.mockapi.io/ruta";

// Fecha mínima: mañana
const manana = new Date();
manana.setDate(manana.getDate() + 1);

const yyyy = manana.getFullYear();
const mm = String(manana.getMonth() + 1).padStart(2, "0");
const dd = String(manana.getDate()).padStart(2, "0");

const fechaMinima = `${yyyy}-${mm}-${dd}`;

campoFecha.min = fechaMinima;

// Mostrar formulario
abrirReserva.addEventListener("click", () => {

    contenedorReserva.hidden = false;
    success.textContent = "";
    warnings.textContent = "";

    contenedorReserva.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});

// Ocultar formulario
cancelarReserva.addEventListener("click", () => {

    contenedorReserva.hidden = true;
    warnings.textContent = "";

});

// Procesar reserva
form.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (botonEnviar.disabled) return;

    warnings.textContent = "";
    success.textContent = "";

    const datosReserva = {
        nombre: document.getElementById("nombre").value.trim(),
        email: document.getElementById("email").value.trim(),
        telefono: document.getElementById("telefono").value.trim(),
        fecha: campoFecha.value,
        ruta: campoRuta.value
    };

    const errores = [];

    const regexNombre = /^[a-zA-ZÁÉÍÓÚáéíóúñÑ\s]{3,50}$/;
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!regexNombre.test(datosReserva.nombre)) {
        errores.push("El nombre no es válido.");
    }

    if (!regexEmail.test(datosReserva.email)) {
        errores.push("El correo no es válido.");
    }

    if (!/^\d{9}$/.test(datosReserva.telefono)) {
        errores.push("El teléfono debe tener 9 dígitos.");
    }

    if (!datosReserva.fecha || datosReserva.fecha < fechaMinima) {
        errores.push("La fecha no es válida.");
    }

    if (!datosReserva.ruta) {
        errores.push("Debes seleccionar una ruta.");
    }

    if (errores.length > 0) {
        warnings.textContent = errores.join("\n");
        return;
    }

    botonEnviar.disabled = true;
    cancelarReserva.disabled = true;
    botonEnviar.textContent = "Reservando...";
    form.dataset.enviando = "true";

    try {

        const respuesta = await fetch(API_RESERVAS, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datosReserva)
        });

        if (!respuesta.ok) {
            throw new Error("Error al realizar la reserva.");
        }

        form.reset();

        // Conservar la ruta seleccionada
        campoRuta.value = datosReserva.ruta;

        // Ocultar formulario tras guardar
        contenedorReserva.hidden = true;

        success.textContent =
            "¡Reserva realizada con éxito!";

        success.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    } catch (error) {

        console.error(error);

        warnings.textContent =
            "No se pudo realizar la reserva. Inténtalo nuevamente.";

    } finally {

        botonEnviar.disabled = false;
        cancelarReserva.disabled = false;
        botonEnviar.textContent = "Reservar";
        delete form.dataset.enviando;

    }

});
