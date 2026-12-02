const carrusel = document.querySelector(".container-carrusel");
const noticias = carrusel.querySelectorAll(".slider-section");
const btnIzquierda = carrusel.querySelector(".btn-left");
const btnDerecha = carrusel.querySelector(".btn-right");
const indicador = document.getElementById("indicadorNoticia");
let noticiaActual = 0;

// Mostrar la noticia seleccionada
function mostrarNoticia(indice) {
    noticias.forEach((noticia, posicion) => {

        noticia.hidden = posicion !== indice;
    });
    indicador.textContent =
        `${indice + 1} de ${noticias.length}`;
}

// Avanzar una noticia
function siguienteNoticia() {
    noticiaActual =
        (noticiaActual + 1) % noticias.length;
    mostrarNoticia(noticiaActual);
}

// Retroceder una noticia
function anteriorNoticia() {
    noticiaActual =
        (noticiaActual - 1 + noticias.length)
        % noticias.length;
    mostrarNoticia(noticiaActual);
}

// Eventos de los botones
btnDerecha.addEventListener("click", siguienteNoticia);
btnIzquierda.addEventListener("click", anteriorNoticia);

// Evitar la selección accidental de las flechas

btnIzquierda.addEventListener("mousedown", (event) => {
    event.preventDefault();
});

btnDerecha.addEventListener("mousedown", (event) => {
    event.preventDefault();
});

// Mostrar la primera noticia
mostrarNoticia(noticiaActual);


if (typeof lucide !== "undefined") {
    lucide.createIcons();
}