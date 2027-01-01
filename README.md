# Portfolio de Tadi Gasaneo

**https://neor1on.github.io** · [English version](https://neor1on.github.io/en/)

Página personal con mis proyectos: Snow Bros, Two Dots, El jardín de senderos que se bifurcan y Rated.
Está hecha con HTML, CSS y JavaScript, sin bibliotecas ni pasos de compilación. El cubo de partículas se dibuja con WebGL2.

## Proyectos

| | Proyecto | Qué es | Enlaces |
|:---:|---|---|---|
| <img src="assets/logos/snow-bros.svg" width="48" alt=""> | **Snow Bros** | Versión del clásico arcade, en Java y Swing | [Código](https://github.com/Neor1on/SnowbrosReimagined) |
| <img src="assets/logos/two-dots.svg" width="48" alt=""> | **Two Dots** | Juego de unir puntos, en React y Prolog | [En la web](https://neor1on.github.io/#two-dots) |
| <img src="assets/logos/jardin.svg" width="48" alt=""> | **El jardín de senderos que se bifurcan** | Un fractal de decisiones, en TypeScript y WebGL2 | [Visitar](https://neor1on.github.io/JSB/) · [Código](https://github.com/Neor1on/JSB) |
| <img src="assets/logos/rated.svg" width="48" alt=""> | **Rated.** | Juego web sobre cine, en JavaScript | [Jugar](https://neor1on.github.io/Rated./) · [Código](https://github.com/Neor1on/Rated.) |

## Verla en tu computadora

Alcanza con abrir `index.html` en el navegador. También se puede usar un servidor local:

```bash
python -m http.server 4320 --bind 127.0.0.1
```

y entrar a `http://localhost:4320`.

## Archivos

| Archivo | Contenido |
|---|---|
| `index.html` | Textos y estructura, en español |
| `en/index.html` | La misma página en inglés. Un cambio de textos o estructura va en las dos |
| `styles.css` | Estilos y animaciones |
| `inicio.js` | Lo mínimo que corre antes del primer dibujo |
| `main.js` | Cubo, apertura, carrusel, fotos de cerca y botones |
| `assets/` | Imágenes y, en `logos/`, los logotipos de los proyectos |
| `LICENCIAS.md` | Textos completos de las licencias de terceros |

## Licencia

© 2026 Tadi Gasaneo. Todos los derechos reservados sobre los textos, el diseño, el retrato ilustrado, el cielo de fondo (`assets/cielo.svg`) y el código propio.
El código está a la vista para que se pueda leer, pero no se otorga permiso para reutilizarlo sin consultarme.
Esto no alcanza al material de terceros, que conserva su propia licencia.

## Material de terceros

| Material | Dónde se usa | Autoría | Licencia |
|---|---|---|---|
| [SpecularButton, Carousel y ReflectiveCard](https://reactbits.dev) | Botones a GitHub, carrusel y fotos de cerca (`main.js`, `styles.css`), adaptados sin React | © 2026 David Haz, React Bits | [MIT + Commons Clause](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md) |
| [Halo Notification](https://www.cult-ui.com) | Animaciones del índice de proyectos (`styles.css`), adaptadas | © 2023 Jordan Gilliam, Cult UI | [MIT](https://github.com/nolly-studio/cult-ui/blob/main/LICENSE.md) |
| [Inter](https://github.com/rsms/inter) | Tipografía, servida por Google Fonts | © 2016 The Inter Project Authors | [SIL Open Font License 1.1](https://openfontlicense.org) |
| [Datos e imágenes de TMDB](https://www.themoviedb.org) | Capturas de Rated | TMDB y las productoras | [Uso no comercial, con atribución](https://www.themoviedb.org/api-terms-of-use) |

Los textos completos de las tres licencias de código y tipografía están en [LICENCIAS.md](LICENCIAS.md).

- **React Bits** permite usar sus componentes dentro de un sitio, pero no venderlos ni redistribuirlos por separado, tampoco adaptados. Quien copie esas partes de este repositorio tiene que respetar esa condición.
- **TMDB:** Rated usa la API de TMDB, pero TMDB no lo avala ni lo certifica. Esta página no consulta la API: solo muestra capturas.

### Logotipos de los proyectos

Los de Snow Bros y Two Dots son dibujos propios, no los oficiales de esos juegos. El de Rated es el del proyecto, con un borde agregado. El de El jardín toma la espiral de un laberinto grabado en 1709 por Antoine-Joseph Dezallier d'Argenville, de dominio público.

### Marcas y obras ajenas

Este es un sitio personal, sin ventas ni publicidad. Lo que sigue pertenece a sus dueños, se muestra solo para documentar mis proyectos y no implica relación con ellos ni su aval. Tampoco queda cubierto por ninguna licencia de este repositorio.

- **Snow Bros**, sus personajes, gráficos y música son de Toaplan (1990) y de quienes tengan hoy sus derechos. Las capturas son de un trabajo universitario.
- **Two Dots** es de sus titulares. La captura es de un trabajo universitario inspirado en ese juego.
- Los **afiches de películas** de las capturas de Rated son de sus productoras.
- *El jardín de senderos que se bifurcan* es un cuento de **Jorge Luis Borges** y sigue protegido por derechos de autor. El proyecto está inspirado en él y no reproduce su texto.
- **Rubik's Cube** es una marca registrada. El cubo de esta página es un dibujo propio hecho con partículas.
- El logotipo de **GitHub** es una marca de GitHub, Inc. y [solo señala enlaces a ese sitio](https://github.com/logos).
- **World Cube Association** se nombra solo para enlazar mi perfil.

Si algo de esto es tuyo y preferís que no esté, escribime desde la sección [Contacto](https://neor1on.github.io/#contacto) y lo retiro.

## Seguridad

- **Sitio estático:** no hay servidor propio, base de datos, cuentas ni formularios. El repositorio no contiene claves.
- **Sin dependencias:** no se instala ni se carga código de terceros desde otros servidores.
- **Política de seguridad de contenido:** una [CSP](https://developer.mozilla.org/es/docs/Web/HTTP/Guides/CSP) en `index.html` admite solo los archivos propios y la tipografía de Google Fonts. Bloquea código incrustado, formularios y conexiones a otros sitios.
- **Conexión cifrada:** GitHub Pages sirve la página por HTTPS.
- **Archivos locales:** `.gitignore` deja afuera la configuración de mi computadora y los archivos de claves.

**Límite conocido:** GitHub Pages no permite configurar encabezados propios, así que la página no puede impedir que otro sitio la muestre dentro de un marco. Como no tiene cuentas ni formularios, el riesgo es bajo.

Para avisar de un problema de seguridad, escribime desde la sección [Contacto](https://neor1on.github.io/#contacto) en lugar de abrir un *issue* público.

## Privacidad

- La página no usa cookies, publicidad ni estadísticas de visitas.
- Solo guarda en la pestaña si se estaba a mitad de página (`sessionStorage`), y se borra al cerrarla.
- **GitHub Pages** registra la dirección IP de las visitas [por seguridad](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection). Se rige por la [declaración de privacidad de GitHub](https://docs.github.com/es/site-policy/privacy-policies/github-general-privacy-statement).
- **Google Fonts** recibe la dirección IP al entregar la tipografía. Lo explica en sus [preguntas sobre privacidad](https://developers.google.com/fonts/faq/privacy).
