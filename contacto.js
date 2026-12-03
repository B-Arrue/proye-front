
        document.addEventListener("DOMContentLoaded", () => {
            const menuBtn = document.getElementById("menuBtn");
            const closeBtn = document.getElementById("closeBtn");
            const sideDrawer = document.getElementById("sideDrawer");
            const navOverlay = document.getElementById("navOverlay");

            function openMenu() {
                sideDrawer.classList.add("open");
                navOverlay.classList.add("open");
            }

            function closeMenu() {
                sideDrawer.classList.remove("open");
                navOverlay.classList.remove("open");
            }

            if (menuBtn) menuBtn.addEventListener("click", openMenu);
            if (closeBtn) closeBtn.addEventListener("click", closeMenu);
            if (navOverlay) navOverlay.addEventListener("click", closeMenu);
        });

if (typeof lucide !== "undefined") {
    lucide.createIcons();
}

const formContacto = document.getElementById("formContacto");
const warningsContacto = document.getElementById("warningsContacto");
const successContacto = document.getElementById("successContacto");
const API_CONTACTOS =
    "https://6b1077a7c997849d0c51ce30.mockapi.io/api/v1/contacto";

const botonEnviarContacto =
    formContacto.querySelector('button[type="submit"]');

formContacto.addEventListener("submit", async (event) => {

    event.preventDefault();
    if (botonEnviarContacto.disabled) return;

    // Limpiar mensajes anteriores
    warningsContacto.textContent = "";
    successContacto.textContent = "";

    // Obtener los datos del formulario
    const datosContacto = {
        nombre: document.getElementById("nombre").value.trim(),
        correo: document.getElementById("correo").value.trim(),
        asunto: document.getElementById("asunto").value,
        zona: document.getElementById("zona").value,
        mensaje: document.getElementById("mensaje").value.trim()
    };

    const errores = [];

    // Expresiones regulares
    const regexNombre = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]{3,50}$/;
    const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Validar nombre
    if (!regexNombre.test(datosContacto.nombre)) {
        errores.push("Ingresa un nombre válido.");
    }

    // Validar correo
    if (!regexCorreo.test(datosContacto.correo)) {
        errores.push("Ingresa un correo electrónico válido.");
    }

    // Validar asunto
    if (!datosContacto.asunto) {
        errores.push("Selecciona un asunto.");
    }

    // Validar zona
    if (!datosContacto.zona) {
        errores.push("Selecciona una zona de interés.");
    }

    // Validar mensaje
    if (datosContacto.mensaje.length < 10 ||
        datosContacto.mensaje.length > 1000) {

        errores.push(
            "El mensaje debe tener entre 10 y 1000 caracteres."
        );
    }

    // Mostrar errores
    if (errores.length > 0) {
        warningsContacto.textContent = errores.join("\n");
        return;
    }

 
// Registrar la fecha del mensaje
datosContacto.fecha = new Date().toISOString();

// Deshabilitar el botón durante el envío
botonEnviarContacto.disabled = true;

const contenidoOriginal = botonEnviarContacto.innerHTML;

botonEnviarContacto.textContent = "Enviando mensaje...";

try {

    const respuesta = await fetch(API_CONTACTOS, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(datosContacto)
    });

    if (!respuesta.ok) {
        throw new Error("Error al enviar el mensaje.");
    }

    successContacto.textContent =
        "¡Tu mensaje se ha enviado correctamente!";

    formContacto.reset();

} catch (error) {

    console.error(error);

    warningsContacto.textContent =
        "No fue posible enviar el mensaje. Inténtalo nuevamente.";

} finally {

    botonEnviarContacto.disabled = false;
    botonEnviarContacto.innerHTML = contenidoOriginal;

}


});
