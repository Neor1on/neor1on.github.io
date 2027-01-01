# Portfolio de Tadi Gasaneo

**https://neor1on.github.io**

Página personal con mis proyectos: Snow Bros, Two Dots, El jardín de senderos que se bifurcan y Rated.
Está hecha con HTML, CSS y JavaScript, sin bibliotecas ni pasos de compilación. El cubo de partículas se dibuja con WebGL2.

## Verla en tu computadora

Alcanza con abrir `index.html` en el navegador. También se puede usar un servidor local:

```bash
python -m http.server 4320 --bind 127.0.0.1
```

y entrar a `http://localhost:4320`.

## Archivos

| Archivo | Contenido |
|---|---|
| `index.html` | Textos y estructura |
| `styles.css` | Estilos y animaciones |
| `inicio.js` | Lo mínimo que corre antes del primer dibujo |
| `main.js` | Cubo, apertura, carrusel, fotos de cerca y botones |
| `assets/` | Imágenes |
| `LICENCIAS.md` | Textos completos de las licencias de terceros |

## Licencia

© 2026 Tadi Gasaneo. Todos los derechos reservados sobre los textos, el diseño, el retrato ilustrado, el cielo de fondo (`assets/cielo.svg`) y el código propio.
El código está a la vista para que se pueda leer, pero no se otorga permiso para reutilizarlo sin consultarme.
Esto no alcanza al material de terceros, que conserva su propia licencia.

## Material de terceros

| Material | Dónde se usa | Autoría | Licencia |
|---|---|---|---|
| [SpecularButton, Carousel y ReflectiveCard](https://reactbits.dev) | Botones a GitHub, carrusel y fotos de cerca (`main.js`, `styles.css`), adaptados sin React | David Haz, React Bits | MIT + Commons Clause |
| [Halo Notification](https://www.cult-ui.com) | Animaciones del índice de proyectos (`styles.css`), adaptadas | Jordan Gilliam, Cult UI | MIT |
| [Inter](https://github.com/rsms/inter) | Tipografía, servida por Google Fonts | The Inter Project Authors | SIL Open Font License 1.1 |
| [Datos e imágenes de TMDB](https://www.themoviedb.org) | Capturas de Rated | TMDB | Uso no comercial, con atribución. TMDB no avala ni certifica el juego |

React Bits permite usar sus componentes dentro de un sitio, pero no venderlos ni redistribuirlos por separado, tampoco adaptados.
Quien copie esas partes de este repositorio tiene que respetar esa condición.

### Marcas y obras ajenas

- **Snow Bros** y sus personajes, gráficos y música pertenecen a sus dueños (Toaplan, 1990). Las capturas son de un trabajo universitario sin fines de lucro, sin relación con ellos.
- **Two Dots** pertenece a sus dueños. La captura es de un trabajo universitario inspirado en ese juego.
- Los **afiches de películas** que se ven en las capturas de Rated pertenecen a sus productoras.
- *El jardín de senderos que se bifurcan* es un cuento de **Jorge Luis Borges**. El proyecto está inspirado en él y no reproduce su texto.
- El logotipo de **GitHub** es una marca de GitHub, Inc. y solo señala enlaces a ese sitio.
- **World Cube Association** se nombra solo para enlazar mi perfil. La página no es oficial ni está avalada por la asociación.

Si algo de esto es tuyo y preferís que no esté, escribime desde la sección Contacto de la página y lo retiro.

## Seguridad y privacidad

- La página no usa cookies, formularios, estadísticas ni claves. Solo guarda en la pestaña si se estaba a mitad de página, y se borra al cerrarla.
- Una política de seguridad de contenido (CSP) permite solo los archivos propios y la tipografía de Google Fonts, y bloquea código incrustado, formularios y conexiones a otros sitios.
- Al cargar la tipografía, el navegador se conecta con Google Fonts, que recibe la dirección IP de la visita.
- `.gitignore` deja afuera la configuración local y los archivos de claves.

Para avisar de un problema de seguridad, usá los datos de la sección Contacto de la página.
