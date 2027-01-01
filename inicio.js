'use strict';
// Corre antes del primer dibujo. Va en un archivo propio para que la política de seguridad no admita código incrustado.
{
  // El big bang va solo al entrar por el principio y si el sistema permite animaciones.
  // Al volver atrás o recargar a mitad de página no se repite.
  const llegada = performance.getEntriesByType('navigation')[0]?.type;
  if (!location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches && llegada !== 'back_forward' && !(llegada === 'reload' && sessionStorage.abajo)) {
    document.documentElement.classList.add('bang');
    window.sinBang = setTimeout(() => document.documentElement.classList.remove('bang'), 12000); // por si main.js no carga
  }
  // El cielo se muestra cuando main.js ya lo dibujó.
  document.documentElement.classList.add('pinta');
  setTimeout(() => document.documentElement.classList.remove('pinta'), 6000);
  // La letra se pide sin frenar el primer dibujo y se aplica al llegar.
  const letra = document.getElementById('letra'), aplicar = () => { letra.media = 'all'; };
  if (letra.sheet) aplicar(); else letra.addEventListener('load', aplicar, { once: true });
}
