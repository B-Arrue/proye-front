# EcoRuta Temuco

Sitio web estático para conocer destinos, rutas y experiencias turísticas de la Región de La Araucanía. Proyecto académico del curso **ICINF1107**.

## Demostración

- Sitio publicado: <https://b-arrue.github.io/proye-front/index.html>
- Repositorio: <https://github.com/B-Arrue/proye-front>

## Equipo

| Integrante | Rol |
|---|---|
| Asher Galván Díaz | Product Owner |
| Benjamin Ignacio Arrué Chávez | Scrum Master |
| Diego Andrés Vásquez Contreras | Developer |
| Paula Rosalía Pastén Guerrero | QA / Tester |

## Funcionalidades

- **Inicio:** portada, carrusel de fotografías y zonas turísticas destacadas.
- **Destinos:** tarjetas cargadas desde MockAPI con estados de carga, error y botón para reintentar.
- **Rutas:** catálogo cargado desde MockAPI, búsqueda por texto y filtros por categoría y dificultad. Incluye una ficha de ruta y un formulario de reserva.
- **Mapa:** mapa interactivo con Leaflet, ocho rutas de la región, filtros por categoría, listado lateral y enlace a Google Maps para llegar a cada punto.
- **Experiencias, Cultura e Información:** páginas de contenido sobre turismo, artesanía, gastronomía y recomendaciones para visitar la región.
- **Navegación:** menú lateral deslizante disponible en todas las páginas, con cierre mediante botón o fondo oscuro.
- **Accesibilidad:** modo oscuro y modo de lectura para dislexia en todas las páginas, con preferencias guardadas en el navegador.

## Accesibilidad

El sitio incorpora dos controles en el encabezado de cada página:

- **Modo oscuro:** cambia la paleta del sitio a tonos oscuros para reducir el brillo. El estado se guarda en `localStorage` con la clave `ecoruta-tema`.
- **Lectura fácil / dislexia:** aumenta el tamaño del texto, el interlineado, el espaciado entre letras y palabras, alinea los párrafos a la izquierda y subraya los enlaces. Usa OpenDyslexic o Atkinson Hyperlegible si están instaladas y, si no, recurre a Comic Sans MS, Trebuchet MS o Verdana. El estado se guarda con la clave `ecoruta-lectura`.

Ambas preferencias se aplican antes de mostrar el contenido (para evitar el destello de tema claro), se mantienen al navegar entre páginas y se sincronizan entre pestañas abiertas. Los botones de accesibilidad incluyen `aria-pressed`, etiquetas accesibles, anuncios con `aria-live`, foco visible y áreas táctiles de al menos 44 px.

También se respeta `prefers-reduced-motion` para desactivar transiciones cuando el sistema lo solicita.

## Tecnologías

- HTML5 y CSS3.
- JavaScript sin frameworks.
- [Leaflet 1.9.4](https://leafletjs.com/) para el mapa interactivo.
- [MockAPI](https://mockapi.io/) para los datos de destinos y rutas.
- `localStorage` para recordar las preferencias de accesibilidad.
- TypeScript como apoyo de tipado en `mapa.ts` y `ruta.ts`; el sitio publicado funciona con los archivos JavaScript.

No se necesita instalar dependencias para abrir el sitio.

## Estructura del proyecto

```text
proye-front/
├── index.html
├── destinos.html
├── experiencias.html
├── mapa.html
├── ruta.html
├── cultura.html
├── informacion.html
├── accesibilidad.css       # controles, modo oscuro y lectura para dislexia
├── accesibilidad.js        # preferencias, controles y sincronización
├── starter.css             # estilos generales del inicio y del menú
├── destinos.css / destinos.js
├── experiencias.css
├── cultura.css
├── informacion.css
├── mapa.css / mapa.js / mapa.ts
├── ruta.css / ruta-mockapi.js / ruta-form.js / ruta.ts
├── carrusel.css / carrusel.js
├── script.js               # zonas turísticas de MockAPI con respaldo local
├── Imagenes/ e imagenes/   # fotografías del sitio
├── FUENTES.md              # créditos y licencias de las fotografías
└── Registro.md             # registro del proceso de diseño
```

## Cómo ejecutar el sitio

1. Clona el repositorio:

   ```bash
   git clone https://github.com/B-Arrue/proye-front.git
   cd proye-front
   ```

2. Sirve la carpeta con un servidor local. Por ejemplo:

   ```bash
   python -m http.server 5500
   ```

3. Abre <http://localhost:5500> en el navegador.

También puedes usar Live Server en VS Code. Es necesario usar un servidor web (no abrir los archivos con `file://`) para que funcionen las consultas `fetch` a MockAPI y la carga del mapa.

El sitio necesita conexión a internet para consultar MockAPI y descargar las imágenes del mapa de OpenStreetMap. Si MockAPI no responde, algunas secciones muestran un mensaje de error y permiten reintentar la carga.

## Recursos MockAPI

- Destinos: <https://6ae3b3b1933120ae20f918c6.mockapi.io/destinos>
  - Campos: `nombre`, `descripcion`, `imagen`, `alt`, `credito` y `creditoUrl`.
  - La URL se configura en `destinos.js`.
- Rutas: <https://6aeb77f6ee39618d7bf85ccd.mockapi.io/ruta>
  - Campos usados: `nombre`, `categoria`, `zona`, `dificultad`, `duracion`, `distancia` e `imagen` (opcional).
  - La URL se configura en `ruta-mockapi.js`.

## Despliegue

El sitio se publica con GitHub Pages desde la rama `main`:

- Inicio: <https://b-arrue.github.io/proye-front/index.html>
- Destinos: <https://b-arrue.github.io/proye-front/destinos.html>
- Experiencias: <https://b-arrue.github.io/proye-front/experiencias.html>
- Mapa: <https://b-arrue.github.io/proye-front/mapa.html>
- Rutas: <https://b-arrue.github.io/proye-front/ruta.html>
- Cultura: <https://b-arrue.github.io/proye-front/cultura.html>
- Información: <https://b-arrue.github.io/proye-front/informacion.html>

## Uso de inteligencia artificial

Se utilizó inteligencia artificial como apoyo para crear una referencia visual y para proponer cambios de estructura y estilos HTML/CSS. También se usó para ayudar a integrar fotografías reales de Wikimedia Commons. Las imágenes no fueron generadas por IA.

El equipo es responsable del contenido final y debe poder explicar y modificar el código que presenta, de acuerdo con su acuerdo de uso responsable de IA.

## Registro y planificación

- Registro del proyecto: [Registro.md](Registro.md)
- Créditos de las fotografías: [FUENTES.md](FUENTES.md)
- Tablero Kanban: [Trello](https://trello.com/invite/b/6a8df24094a3e2de28389bb0/ATTIf2bcaccf28ab811e33c205cac65963163379A6E2)
- Tablero de registros: [Trello](https://trello.com/invite/b/6a84bee572cdaf6da933fcd6/ATTI904d89c0069105f76779ad2c3ae530926526136B/mi-tablero-de-trello)



## Compilación de Destinos con TypeScript

La página de Destinos utiliza TypeScript para definir la
estructura de los datos, validar las respuestas de MockAPI
y detectar errores de tipos durante el desarrollo.

### Requisitos

- Node.js
- npm

### Instalar dependencias

npm ci

### Compilar Destinos con TypeScript 6

npx tsc destinos.ts --ignoreConfig --strict --target ES2020 --module ES2020 --lib DOM,DOM.Iterable,ES2020 --noEmitOnError

En PowerShell, si la ejecución de scripts está restringida,
utilizar npx.cmd en lugar de npx.

El archivo destinos.js se genera a partir de destinos.ts
y es utilizado directamente por destinos.html.

Las modificaciones futuras deben realizarse en destinos.ts
y posteriormente volver a compilar el archivo.

### Compilar Inicio

npx tsc inicio.ts --ignoreConfig --strict --target ES2020 --module ES2020 --lib DOM,DOM.Iterable,ES2020 --noEmitOnError

El archivo inicio.js se genera a partir de inicio.ts.

## Fotografías de los banners

### Banner-rutasaa.jpg

- Archivo: Imagenes/Banner-rutasaa.jpg
- Autor: pendiente de verificar.
- Licencia: pendiente de verificar.
- Fuente original: pendiente de identificar.

### banner-rutas.jpg

- Archivo: Imagenes/banner-rutas.jpg
- Autor: pendiente de verificar.
- Licencia: pendiente de verificar.
- Fuente original: pendiente de identificar.

### Optimización de rendimiento en Destinos

Mediante Lighthouse Mobile se detectaron desplazamientos de contenido durante la carga asíncrona de los destinos obtenidos desde MockAPI.

Para solucionar este problema:

- Se establecieron dimensiones explícitas para el logo.
- Se reservó espacio para las tarjetas dinámicas mediante CSS.
- Se utilizó el atributo `aria-busy` para aplicar el espacio reservado durante la carga.

El rendimiento medido en Live Server aumentó de 66 a 99 puntos, manteniendo las funcionalidades y el diseño original.

**Resultados de Lighthouse Mobile:**

- Rendimiento: 99.
- Accesibilidad: 96.
- Buenas prácticas: 96.
- SEO: 91.