'use strict';
const quieto = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Big bang ----------
   La clase `bang` la pone el <head>. `t` son los segundos desde la explosión; antes es negativo.
   Los tiempos de styles.css cuentan desde `explota`, que cae MECHA segundos antes. */
const raiz = document.documentElement, MECHA = .9;
const bang = { vivo: raiz.classList.contains('bang'), prendido: false, t: -MECHA, ritmo: 1 };
let nacer;
const nacido = new Promise(r => { nacer = r; });
clearTimeout(window.sinBang);
// Textos que escribe el código, según el idioma de la página. El resto está en index.html y en/index.html.
const T = document.documentElement.lang === 'en' ? {
  cargando: 'Loading', menu: 'Menu', cerrar: 'Close', anterior: 'Previous photo', siguiente: 'Next photo',
  captura: (i, total, pie) => `Screenshot ${i} of ${total}: ${pie}`, cerca: pie => `Look closer: ${pie}`, fotos: nombre => `${nombre}: photos up close`,
  copiado: 'Email copied', sinCopiar: 'The email could not be copied',
} : {
  cargando: 'Cargando', menu: 'Menú', cerrar: 'Cerrar', anterior: 'Foto anterior', siguiente: 'Foto siguiente',
  captura: (i, total, pie) => `Captura ${i} de ${total}: ${pie}`, cerca: pie => `Ver de cerca: ${pie}`, fotos: nombre => `${nombre}: fotos de cerca`,
  copiado: 'Correo copiado', sinCopiar: 'No se pudo copiar el correo',
};
const CUBO = new URL('assets/cubo.webp', document.currentScript.src).href; // la misma imagen desde las dos páginas

addEventListener('pagehide', () => { sessionStorage.abajo = scrollY > innerHeight / 2 ? 1 : ''; });
if (!bang.vivo) nacer();

/* ---------- Cielo ----------
   Es un SVG con miles de estrellas: se dibuja una sola vez en un lienzo y desde ahí se mueve como una imagen.
   Si se dejara el SVG, el navegador repetiría todo el dibujo en cada cuadro de la apertura. */
const cielo = (async () => {
  const img = document.querySelector('.cielo');
  try {
    await img.decode();
    const lienzo = document.createElement('canvas'), chico = Math.max(screen.width, screen.height) < 1000;
    lienzo.width = chico ? 1920 : 2560;
    lienzo.height = chico ? 1080 : 1440;
    lienzo.className = 'cielo';
    lienzo.setAttribute('aria-hidden', 'true');
    lienzo.getContext('2d', { alpha: false }).drawImage(img, 0, 0, lienzo.width, lienzo.height);
    img.replaceWith(lienzo);
  } finally { raiz.classList.remove('pinta'); }
})();

// Espera lo que se ve al abrir: cielo, retrato, logo, letra. Lo que falle cuenta como listo y a los 8 s se sigue igual.
const cargado = !bang.vivo ? Promise.resolve() : (() => {
  const letra = document.getElementById('letra'), aviso = document.querySelector('.cargando'), avance = document.querySelector('.avance');
  const hoja = letra.sheet ? Promise.resolve() : new Promise(r => { letra.addEventListener('load', r); letra.addEventListener('error', r); });
  const cosas = [
    ...[...document.querySelectorAll('.logo img, .retrato img')].map(i => i.decode()),
    cielo,
    hoja.then(() => Promise.all([300, 400].map(p => document.fonts.load(p + ' 18px Inter')))),
  ];
  let listas = 0;
  const reloj = setTimeout(() => { aviso.textContent = T.cargando; }, 2500);
  const todas = Promise.all(cosas.map(c => c.catch(() => {}).then(() => { avance.style.strokeDashoffset = 1 - ++listas / cosas.length; })));
  return Promise.race([todas, new Promise(r => setTimeout(r, 8000))]).then(() => { clearTimeout(reloj); aviso.textContent = ''; });
})();

function terminar() {
  if (!bang.vivo) return;
  bang.vivo = false;
  raiz.classList.remove('bang', 'explota');
  nacer();
  dispatchEvent(new Event('resize')); // el lienzo vuelve a medir lo justo
}
function explotar() {
  if (!bang.vivo || bang.prendido) return;
  bang.prendido = true;
  raiz.classList.add('explota');
  if (bang.ritmo > 1) acelerar();
  let antes = performance.now();
  requestAnimationFrame(function tic(ahora) {
    if (!bang.vivo) return;
    bang.t += Math.max(0, ahora - antes) / 1000 * bang.ritmo;
    antes = ahora;
    if (bang.t > 2.1) nacer();
    if (bang.t > 3.2) terminar(); else requestAnimationFrame(tic);
  });
}
// Quien no quiera esperar toca, escribe o desplaza, y todo se acelera (también si lo hizo durante la carga).
const acelerar = () => document.getAnimations().forEach(a => { if (a.effect.getComputedTiming().iterations === 1) a.updatePlaybackRate(bang.ritmo); });
if (bang.vivo) for (const tipo of ['wheel', 'touchmove', 'pointerdown', 'keydown']) addEventListener(tipo, () => {
  if (!bang.vivo || bang.ritmo > 1) return;
  bang.ritmo = 5;
  if (bang.prendido) acelerar();
}, { passive: true });

/* ---------- Aparición de los paneles al bajar ---------- */
if (!quieto.matches) {
  // Al pasar rápido los paneles aparecen directamente: animar varios a la vez trababa la página.
  let altura = scrollY, momento = 0, rapido = false;
  addEventListener('scroll', () => {
    const ahora = performance.now(), paso = ahora - momento;
    if (paso < 12) return;
    rapido = paso < 200 && Math.abs(scrollY - altura) / paso > innerHeight / 900;
    altura = scrollY; momento = ahora;
  }, { passive: true });
  const ojo = new IntersectionObserver(entradas => {
    for (const { target, isIntersecting } of entradas) if (isIntersecting) {
      ojo.unobserve(target);
      if (rapido && performance.now() - momento < 200) { target.classList.remove('nace'); continue; }
      target.classList.replace('nace', 'nacio');
      setTimeout(() => target.classList.remove('nacio'), 1000); // terminada la entrada, suelta las capas que ocupaba
    }
  }, { rootMargin: '0px 0px -14% 0px' });
  document.querySelectorAll('.cara:not(.hero) .panel').forEach(p => {
    p.classList.add('nace');
    ojo.observe(p);
  });
}

/* ---------- Pausa las animaciones continuas que no se ven ---------- */
{
  const ojo = new IntersectionObserver(entradas => {
    for (const { target, isIntersecting } of entradas) target.classList.toggle('lejos', !isIntersecting);
  }, { rootMargin: '80px' });
  document.querySelectorAll('.retrato, .manchas, .rastro, .captura img').forEach(e => ojo.observe(e));
}

/* ---------- Barra de navegación ---------- */
{
  const barra = document.querySelector('.barra'), boton = barra.querySelector('.abrir');
  const abrir = si => {
    barra.classList.toggle('abierta', si);
    boton.setAttribute('aria-expanded', si);
    boton.textContent = si ? T.cerrar : T.menu;
  };
  boton.onclick = () => abrir(!barra.classList.contains('abierta'));
  barra.querySelector('.menu').addEventListener('click', e => { if (e.target.closest('a')) abrir(false); });
  document.addEventListener('pointerdown', e => { if (!barra.contains(e.target)) abrir(false); });
  barra.addEventListener('focusout', e => { if (e.relatedTarget && !barra.contains(e.relatedTarget)) abrir(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && barra.classList.contains('abierta')) { abrir(false); boton.focus(); } });

  const apoyar = () => barra.classList.toggle('apoyada', scrollY > 24);
  addEventListener('scroll', apoyar, { passive: true });
  apoyar();

  // Marca la sección que cruza el medio de la pantalla.
  // El cambio de idioma lleva a la misma sección; con un ancla en la dirección, la apertura no se repite.
  const idioma = barra.querySelector('.idioma'), otra = idioma.href + (location.protocol === 'file:' ? 'index.html' : '');
  const apuntar = () => {
    const cara = [...document.querySelectorAll('main > [id]')].findLast(c => c.getBoundingClientRect().top < innerHeight / 2);
    idioma.href = `${otra}#${cara?.id || 'inicio'}`;
  };
  for (const gesto of ['pointerdown', 'focus', 'click']) idioma.addEventListener(gesto, apuntar);

  const enlaces = [...barra.querySelectorAll('.menu a[href^="#"]')];
  const ojo = new IntersectionObserver(entradas => {
    for (const { target, isIntersecting } of entradas) {
      const a = enlaces.find(x => x.hash === '#' + target.id);
      if (isIntersecting) a?.setAttribute('aria-current', 'true'); else a?.removeAttribute('aria-current');
    }
  }, { rootMargin: '-50% 0px -50% 0px' });
  document.querySelectorAll('.cara').forEach(s => ojo.observe(s));
}

/* ---------- Trabajos: entra cada nombre letra por letra y la luz da una vuelta al borde ---------- */
if (!quieto.matches) {
  const panel = document.querySelector('.trabajos .panel');
  panel.querySelectorAll('li').forEach((li, i) => {
    li.style.setProperty('--i', i);
    const textos = [...li.querySelectorAll('.nombre, .tecnica')];
    // El lector de pantalla recibe el texto entero, no letra por letra.
    li.firstElementChild.setAttribute('aria-label', textos.map(t => t.textContent).join(', '));
    let n = 0;
    for (const t of textos) t.replaceChildren(...[...t.textContent].map(c => {
      const s = document.createElement('span');
      s.className = 'letra';
      s.style.setProperty('--l', n++);
      s.textContent = c;
      return s;
    }));
  });
  panel.classList.add('espera');
  const ojo = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    ojo.disconnect();
    panel.classList.replace('espera', 'entro');
    panel.classList.add('vuelta');
    setTimeout(() => panel.classList.remove('vuelta', 'entro'), 5250);
  }, { threshold: .5 });
  // Espera a que el cubo termine de armarse (cinco cuadros fluidos seguidos, o 2,5 s) para no entrar a los saltos.
  let antes = 0, fluidos = 0;
  let inicio = 0;
  const esperar = ahora => {
    inicio ||= ahora;
    fluidos = ahora - antes < 25 ? fluidos + 1 : 0;
    antes = ahora;
    if (fluidos > 4 || ahora - inicio > 2500) ojo.observe(panel); else requestAnimationFrame(esperar);
  };
  nacido.then(() => requestAnimationFrame(esperar));
}

/* ---------- Carrusel ----------
   Adaptado de Carousel (reactbits.dev, © David Haz, ver LICENCIAS.md), sin React: las hojas giran como caras del cubo y se pueden arrastrar.
   Solo mueve transformaciones y solo pide cuadros mientras hay movimiento. */
const aplicarResorte = (e, meta, dt, fuerza, freno) => {
  for (let n = Math.ceil(dt * 240), h = dt / n; n > 0; n--) { e.v += (fuerza * (meta - e.p) - freno * e.v) * h; e.p += e.v * h; }
};
function carrete(vista, hojas, cambio, desde = 0) {
  const e = { p: desde, v: 0 }, ultima = hojas.length - 1;
  let meta = desde, actual = desde, pedido = 0, antes = 0, agarre = null, frenar = false, rueda = 0;
  const unidad = () => vista.clientWidth + 24;
  const poner = () => {
    const quieta = e.p === meta && !agarre?.movido && !rueda;
    hojas.forEach((hoja, i) => {
      const lejos = i - e.p, seVe = Math.abs(lejos) < 1;
      hoja.style.visibility = seVe || i === actual ? 'visible' : 'hidden';
      hoja.style.transform = quieta && seVe ? 'none' : `translate3d(${lejos * unidad()}px, 0, 0) rotateY(${-Math.min(1, Math.max(-1, lejos)) * 90}deg)`;
      hoja.style.willChange = quieta ? '' : 'transform';
    });
  };
  const avisar = () => { if (actual !== meta) { actual = meta; cambio(actual); } };
  const cuadro = ms => {
    pedido = 0;
    const dt = antes ? Math.min(.05, (ms - antes) / 1000) : 1 / 60;
    antes = ms;
    if (agarre?.movido || rueda) { antes = 0; return poner(); }
    if (quieto.matches) e.p = meta; else aplicarResorte(e, meta, dt, 150, 24);
    if (Math.abs(meta - e.p) < .0005 && Math.abs(e.v) < .005) { e.p = meta; e.v = 0; }
    poner();
    if (e.p !== meta) pedir(); else antes = 0;
  };
  const pedir = () => { pedido ||= requestAnimationFrame(cuadro); };
  const ir = (i, directo) => {
    meta = Math.min(ultima, Math.max(0, i));
    if (directo) { e.p = meta; e.v = 0; }
    avisar(); pedir();
  };
  const blando = v => v < 0 ? -.3 * (1 - Math.exp(v / .55)) : v > ultima ? ultima + .3 * (1 - Math.exp((ultima - v) / .55)) : v;

  if (ultima) {
    vista.addEventListener('pointerdown', ev => {
      if (ev.pointerType === 'mouse' && ev.button) return;
      agarre = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, p: 0, de: 0, movido: false, rastro: [] };
    });
    vista.addEventListener('pointermove', ev => {
      if (ev.pointerId !== agarre?.id) return;
      const dx = ev.clientX - agarre.x, dy = ev.clientY - agarre.y;
      if (!agarre.movido) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) { agarre = null; return; }
        Object.assign(agarre, { movido: true, x: ev.clientX, p: e.p, de: meta });
        vista.setPointerCapture(ev.pointerId);
        vista.classList.add('agarrada');
      }
      e.p = blando(agarre.p - (ev.clientX - agarre.x) / unidad());
      e.v = 0;
      meta = Math.min(ultima, Math.max(0, Math.round(e.p)));
      agarre.rastro.push([ev.timeStamp, ev.clientX]);
      if (agarre.rastro.length > 8) agarre.rastro.shift();
      avisar(); pedir();
    });
    const soltar = ev => {
      if (ev.pointerId !== agarre?.id) return;
      const { movido, de, rastro } = agarre;
      agarre = null;
      vista.classList.remove('agarrada');
      if (!movido) return;
      frenar = true; // el clic que sigue a un arrastre no abre la foto
      setTimeout(() => { frenar = false; });
      const [t, x] = rastro.find(([t]) => ev.timeStamp - t < 90) ?? [ev.timeStamp, ev.clientX];
      const impulso = Math.min(12, Math.max(-12, (x - ev.clientX) / Math.max(16, ev.timeStamp - t) * 1000 / unidad()));
      let destino = Math.round(e.p + impulso * .2);
      if (destino === de) destino += Math.abs(impulso) > .8 ? Math.sign(impulso) : Math.abs(e.p - de) > .18 ? Math.sign(e.p - de) : 0;
      e.v = e.p >= 0 && e.p <= ultima ? impulso : 0;
      ir(destino);
    };
    vista.addEventListener('pointerup', soltar);
    vista.addEventListener('pointercancel', soltar);
    vista.addEventListener('click', ev => { if (frenar) { ev.preventDefault(); ev.stopPropagation(); frenar = false; } }, true);
    vista.addEventListener('wheel', ev => {
      if (Math.abs(ev.deltaX) <= Math.abs(ev.deltaY)) return;
      ev.preventDefault();
      e.p = Math.min(ultima + .15, Math.max(-.15, e.p + ev.deltaX / unidad()));
      e.v = 0;
      meta = Math.min(ultima, Math.max(0, Math.round(e.p)));
      clearTimeout(rueda);
      rueda = setTimeout(() => { rueda = 0; ir(meta); }, 120);
      avisar(); pedir();
    }, { passive: false });
  }
  poner();
  return { ir, get actual() { return actual; } };
}
const flechas = (e, c, total) => {
  const i = { ArrowRight: c.actual + 1, ArrowLeft: c.actual - 1, Home: 0, End: total - 1 }[e.key];
  if (i === undefined || total < 2) return false;
  e.preventDefault();
  c.ir(i);
  return true;
};

for (const carrusel of document.querySelectorAll('.carrusel')) {
  const pista = carrusel.querySelector('.pista'), figuras = [...pista.children];
  const marcar = i => puntos.forEach((b, j) => i === j ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  const puntos = figuras.map((figura, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', T.captura(i + 1, figuras.length, figura.querySelector('figcaption').textContent));
    b.onclick = () => carrusel.carrete.ir(i);
    carrusel.querySelector('.puntos').append(b);
    return b;
  });
  pista.classList.add('gira');
  pista.removeAttribute('tabindex');
  pista.removeAttribute('aria-label');
  carrusel.carrete = carrete(pista, figuras, marcar);
  carrusel.addEventListener('keydown', e => {
    const enFoto = e.target.matches('.ver');
    // Si se avanza parado en una foto, el foco pasa a la que entra.
    if (flechas(e, carrusel.carrete, figuras.length) && enFoto) requestAnimationFrame(() => figuras[carrusel.carrete.actual].querySelector('.ver').focus({ preventScroll: true }));
  });
  marcar(0);
}

/* ---------- Ver una foto de cerca ----------
   Tarjeta metálica adaptada de ReflectiveCard (reactbits.dev, © David Haz, ver LICENCIAS.md): se inclina hacia el puntero y la luz la recorre.
   El metal es CSS y solo se mueven capas ya dibujadas; mientras está abierta, el cubo descansa. */
{
  const crear = (etiqueta, clase, hijos = []) => { const n = document.createElement(etiqueta); n.className = clase; n.append(...hijos); return n; };
  const icono = d => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`; return t.content; };
  const boton = (clase, nombre, d) => { const b = crear('button', clase, [icono(d)]); b.type = 'button'; b.setAttribute('aria-label', nombre); return b; };
  let visor;

  function armar() {
    let vista = crear('div', 'vista');
    const dialogo = crear('dialog', 'visor'), luz = crear('span', 'luz'), brillo = crear('span', 'brillo');
    const ficha = document.createElement('i'), nombre = crear('p', 'visor-nombre'), titulo = crear('p', 'visor-titulo'), detalle = crear('p', 'visor-detalle'), cuenta = crear('span', 'cuenta');
    const cerrar = boton('tecla', T.cerrar, 'M6 6l12 12M18 6 6 18'), previa = boton('tecla', T.anterior, 'm14.500 6-6 6 6 6'), otra = boton('tecla', T.siguiente, 'm9.500 6 6 6-6 6');
    const pasos = crear('div', 'pasos', [previa, cuenta, otra]);
    const chapa = crear('div', 'panel chapa', [luz, brillo, crear('div', 'visor-alto', [ficha, nombre, cerrar]), vista, crear('div', 'visor-bajo', [crear('div', '', [titulo, detalle]), pasos])]);
    const tarjeta = crear('div', 'tarjeta', [chapa]);
    titulo.setAttribute('aria-live', 'polite');
    dialogo.append(tarjeta);
    document.body.append(dialogo);

    // Inclinación: un resorte por eje, que se duerme al llegar.
    const ex = { p: 0, v: 0 }, ey = { p: 0, v: 0 };
    let mx = 0, my = 0, caja, pedido = 0, antes = 0;
    const cuadro = ms => {
      pedido = 0;
      const dt = antes ? Math.min(.05, (ms - antes) / 1000) : 1 / 60;
      antes = ms;
      aplicarResorte(ex, mx, dt, 110, 17); aplicarResorte(ey, my, dt, 110, 17);
      const listo = Math.abs(mx - ex.p) + Math.abs(my - ey.p) + Math.abs(ex.v) + Math.abs(ey.v) < .004;
      if (listo) { ex.p = mx; ey.p = my; ex.v = ey.v = 0; }
      chapa.style.transform = ex.p || ey.p ? `rotateX(${(-ey.p * 3.5).toFixed(3)}deg) rotateY(${(ex.p * 4.5).toFixed(3)}deg)` : '';
      luz.style.transform = `translate3d(${(ex.p * 50).toFixed(2)}%, ${(ey.p * 50).toFixed(2)}%, 0)`;
      brillo.style.transform = `translate3d(${(ex.p * 26).toFixed(2)}%, 0, 0)`;
      if (listo || !dialogo.open) antes = 0; else pedido = requestAnimationFrame(cuadro);
    };
    const inclinar = (x, y) => { mx = x; my = y; if (!quieto.matches) pedido ||= requestAnimationFrame(cuadro); };
    const medir = () => { caja = tarjeta.getBoundingClientRect(); };
    dialogo.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || !caja) return;
      const x = (e.clientX - caja.left) / caja.width * 2 - 1, y = (e.clientY - caja.top) / caja.height * 2 - 1;
      if (Math.abs(x) > 1 || Math.abs(y) > 1) inclinar(0, 0); else inclinar(x, y);
    }, { passive: true });
    dialogo.addEventListener('pointerleave', () => inclinar(0, 0));
    addEventListener('resize', () => { if (dialogo.open) medir(); });

    let grupo, carro, saliendo = false;
    // La tarjeta sale de la foto que se tocó y vuelve a ella.
    const vuelo = () => {
      const de = grupo.fotos[carro.actual].getBoundingClientRect(), a = vista.getBoundingClientRect(), t = tarjeta.getBoundingClientRect(), k = de.width / a.width;
      const x = de.left + de.width / 2 - t.left - t.width / 2 - (a.left + a.width / 2 - t.left - t.width / 2) * k, y = de.top + de.height / 2 - t.top - t.height / 2 - (a.top + a.height / 2 - t.top - t.height / 2) * k;
      return { transform: `translate(${x}px, ${y}px) scale(${k})`, opacity: 0 };
    };
    const cierre = async () => {
      if (saliendo) return;
      saliendo = true;
      inclinar(0, 0);
      dialogo.classList.add('sale');
      if (!quieto.matches) await tarjeta.animate([{ transform: 'none', opacity: 1 }, vuelo()], { duration: 260, easing: 'cubic-bezier(.5, 0, .8, .4)', fill: 'forwards' }).finished.catch(() => {});
      dialogo.close();
    };
    dialogo.addEventListener('close', () => {
      saliendo = false;
      tarjeta.getAnimations().forEach(a => a.cancel());
      dialogo.classList.remove('sale');
      raiz.classList.remove('viendo');
      vista.replaceChildren();
      grupo.fotos[carro.actual].parentElement.querySelector('.ver').focus({ preventScroll: true });
      dispatchEvent(new Event('sigue'));
    });
    dialogo.addEventListener('cancel', e => { e.preventDefault(); cierre(); });
    dialogo.addEventListener('click', e => { if (e.target === dialogo) cierre(); });
    dialogo.addEventListener('keydown', e => flechas(e, carro, grupo.fotos.length));
    cerrar.onclick = cierre;
    previa.onclick = () => carro.ir(carro.actual - 1);
    otra.onclick = () => carro.ir(carro.actual + 1);

    return (nuevo, i) => {
      grupo = nuevo;
      const { fotos, cara, carrusel } = grupo;
      const mostrar = n => {
        titulo.textContent = fotos[n].closest('figure').querySelector('figcaption').textContent;
        cuenta.textContent = `${n + 1} / ${fotos.length}`;
        previa.setAttribute('aria-disabled', !n);
        otra.setAttribute('aria-disabled', n === fotos.length - 1);
        carrusel?.carrete.ir(n, true); // la página queda en la misma foto
      };
      const linea = cara.querySelector('.ficha');
      ficha.className = linea.querySelector('i').className;
      detalle.textContent = linea.textContent;
      nombre.textContent = cara.querySelector('h2').textContent;
      dialogo.setAttribute('aria-label', T.fotos(nombre.textContent));
      dialogo.style.setProperty('--tono', getComputedStyle(cara).getPropertyValue('--tono'));
      dialogo.style.setProperty('--razon', fotos[0].getAttribute('width') / fotos[0].getAttribute('height'));
      pasos.hidden = fotos.length < 2;
      const hojas = fotos.map(f => {
        const img = new Image();
        img.src = f.currentSrc || f.src;
        img.alt = f.alt;
        img.draggable = false;
        return img;
      });
      const nueva = crear('div', 'vista', hojas);
      vista.replaceWith(nueva);
      vista = nueva;
      raiz.classList.add('viendo');
      dialogo.showModal();
      carro = carrete(vista, hojas, mostrar, i);
      mostrar(i);
      medir();
      ex.p = quieto.matches ? 0 : .7; ey.p = quieto.matches ? 0 : -.5;
      if (!quieto.matches) {
        inclinar(0, 0);
        tarjeta.animate([vuelo(), { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.16, 1, .3, 1)' });
      }
    };
  }

  for (const captura of document.querySelectorAll('.captura')) {
    const fotos = [...captura.querySelectorAll('img')];
    fotos.forEach((foto, i) => {
      const marco = crear('div', 'foto'), ver = boton('ver', T.cerca(foto.closest('figure').querySelector('figcaption').textContent), 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7');
      foto.replaceWith(marco);
      marco.append(foto, ver);
      ver.onclick = () => { visor ||= armar(); visor({ fotos, cara: captura.closest('.cara'), carrusel: captura.carrete && captura }, i); };
    });
  }
}

/* ---------- Capturas que todavía no llegaron: brillo suave en su lugar ---------- */
for (const img of document.querySelectorAll('.captura img')) {
  if (img.complete) continue;
  img.classList.add('viene');
  const llego = () => img.classList.remove('viene');
  img.addEventListener('load', llego, { once: true });
  img.addEventListener('error', llego, { once: true });
}

// Terminada la apertura, trae y decodifica las capturas de a una, para no hacerlo en medio del desplazamiento.
nacido.then(() => setTimeout(async () => {
  for (const img of document.querySelectorAll('.captura img')) { img.loading = 'eager'; await img.decode().catch(() => {}); }
}, 1500));

/* ---------- Copiar el correo ---------- */
for (const boton of document.querySelectorAll('.copiar')) {
  if (!navigator.clipboard) continue;
  const aviso = boton.closest('.panel').querySelector('.aviso');
  let reloj;
  boton.hidden = false;
  boton.onclick = async () => {
    let bien = true;
    try { await navigator.clipboard.writeText(boton.dataset.copiar); } catch { bien = false; }
    boton.classList.toggle('hecho', bien);
    aviso.textContent = bien ? T.copiado : T.sinCopiar;
    clearTimeout(reloj);
    reloj = setTimeout(() => { boton.classList.remove('hecho'); aviso.textContent = ''; }, 2000);
  };
}

/* ---------- Botones a GitHub: una luz recorre el borde siguiendo al puntero ----------
   Adaptado de SpecularButton (reactbits.dev, © David Haz, ver LICENCIAS.md), sin React. Todos comparten un solo contexto de WebGL,
   que dibuja de a un botón y lo copia a su lienzo; con el puntero lejos no gasta cuadros. */
(function especular() {
  const botones = [...document.querySelectorAll('.externo, .boton[href^="https://github.com"]')];
  const taller = document.createElement('canvas');
  const gl = taller.getContext('webgl2', { alpha: true, antialias: false, depth: false });
  if (!gl) return; // queda el borde común

  const AIRE = 14, CERCA = 220, REPOSO = .4;
  const programa = gl.createProgram();
  for (const [tipo, fuente] of [[gl.VERTEX_SHADER, `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.); }`], [gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;
uniform vec2 uCentro, uMitad, uEntrada, uVentana; uniform float uRadio, uPx, uLugar, uFuerza; uniform vec3 uLuz, uBase;
out vec4 color;
float caja(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
// Punto del contorno más cercano, de 0 a 1 dando la vuelta.
float vuelta(vec2 p, vec2 b, float r) {
  vec2 n = b - r, a = abs(p), q = a - n;
  float arco = 1.5707963 * r, cuarto = n.x + n.y + arco;
  float s = q.x > 0. && q.y > 0. ? n.y + atan(q.y, q.x) * r : (q.x > q.y ? min(a.y, n.y) : n.y + arco + n.x - min(a.x, n.x));
  if (p.x < 0.) s = p.y >= 0. ? 2. * cuarto - s : 2. * cuarto + s; else if (p.y < 0.) s = 4. * cuarto - s;
  return s / (4. * cuarto);
}
float brillo(float s, float c) { return 1. - smoothstep(uVentana.x, uVentana.x + uVentana.y, abs(fract(s - c + .5) - .5)); }
void main() {
  vec2 p = gl_FragCoord.xy - uCentro;
  float d = caja(p, uMitad, uRadio), s = vuelta(p, uMitad, uRadio);
  float frente = brillo(s, uLugar), dorso = brillo(s, uLugar + .5), haz = frente + dorso * .45;
  float ancho = max(1.3 * uPx * mix(1., max(frente, dorso), .6), .35), borde = 1. - smoothstep(-.6, .6, d);
  float banda = smoothstep(-ancho - .6, -ancho + .6, d) * borde, hilo = smoothstep(-uPx - .6, -uPx + .6, d) * borde;
  vec2 charco = (p - uEntrada) / (uMitad.y * vec2(1.6, 1.1));
  float halo = haz * .24 * exp(-abs(d + ancho * .5) / (4. * uPx)) + borde * .14 * exp(-dot(charco, charco));
  float luz = clamp((banda * haz + halo) * uFuerza, 0., 1.);
  color = vec4(uLuz, 1.) * luz + vec4(uBase, 1.) * hilo * .6 * (1. - luz);
}`]]) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, fuente); gl.compileShader(s); gl.attachShader(programa, s);
  }
  gl.linkProgram(programa);
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(programa)); return; }
  gl.useProgram(programa);
  const u = Object.fromEntries(['Centro', 'Mitad', 'Entrada', 'Ventana', 'Radio', 'Px', 'Lugar', 'Fuerza', 'Luz', 'Base'].map(n => [n, gl.getUniformLocation(programa, 'u' + n)]));

  const resto = v => v - Math.floor(v), entre = (v, a, b) => Math.min(b, Math.max(a, v));
  // Lo mismo que vuelta() del sombreador, y su inversa.
  function lugarDe(x, y, mx, my, r) {
    const nx = mx - r, ny = my - r, arco = Math.PI / 2 * r, cuarto = nx + ny + arco, ax = Math.abs(x), ay = Math.abs(y), qx = ax - nx, qy = ay - ny;
    let s = qx > 0 && qy > 0 ? ny + Math.atan2(qy, qx) * r : qx > qy ? Math.min(ay, ny) : ny + arco + nx - Math.min(ax, nx);
    if (x < 0) s = y >= 0 ? 2 * cuarto - s : 2 * cuarto + s; else if (y < 0) s = 4 * cuarto - s;
    return resto(s / (4 * cuarto));
  }
  function puntoDe(lugar, mx, my, r) {
    const nx = mx - r, ny = my - r, arco = Math.PI / 2 * r, cuarto = nx + ny + arco;
    let s = resto(lugar) * 4 * cuarto, sx = 1, sy = 1;
    if (s > 3 * cuarto) { s = 4 * cuarto - s; sy = -1; } else if (s > 2 * cuarto) { s -= 2 * cuarto; sx = sy = -1; } else if (s > cuarto) { s = 2 * cuarto - s; sx = -1; }
    if (s <= ny) return [mx * sx, s * sy];
    if (s > ny + arco) return [(nx - (s - ny - arco)) * sx, my * sy];
    const a = (s - ny) / r;
    return [(nx + Math.cos(a) * r) * sx, (ny + Math.sin(a) * r) * sy];
  }

  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
  const puntero = { x: 0, y: 0, hay: false };
  const estados = new Map(botones.map(boton => {
    const lienzo = document.createElement('canvas');
    lienzo.className = 'filo';
    lienzo.setAttribute('aria-hidden', 'true');
    boton.append(lienzo);
    boton.classList.add('especular');
    // El color es el de la sección, aclarado para que se lea como luz.
    const tono = rgb(getComputedStyle(boton).getPropertyValue('--tono').trim() || '#8052ff');
    return [boton, { boton, lienzo, pincel: lienzo.getContext('2d'), luz: tono.map(v => v + (1 - v) * .35), base: tono.map((v, i) => v * .45 + [.4, .36, .56][i] * .55),
      ancho: 0, alto: 0, dpr: 1, lugar: 0, nivel: REPOSO, golpe: 0, listo: false, visible: false }];
  }));

  function pintar(e) {
    const { ancho, alto, dpr, lienzo } = e, mx = ancho / 2, my = alto / 2, r = Math.min(24, mx, my);
    if (taller.width < lienzo.width) taller.width = lienzo.width;
    if (taller.height < lienzo.height) taller.height = lienzo.height;
    gl.viewport(0, 0, lienzo.width, lienzo.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const [px, py] = puntoDe(e.lugar, mx, my, r), largo = Math.hypot(px, py), entra = 1 - Math.min(.35 * my, largo) / largo;
    gl.uniform2f(u.Centro, lienzo.width / 2, lienzo.height / 2);
    gl.uniform2f(u.Mitad, mx * dpr, my * dpr);
    gl.uniform2f(u.Entrada, px * entra * dpr, py * entra * dpr);
    gl.uniform2f(u.Ventana, 12 / 360 + e.golpe * .06, 36 / 360);
    gl.uniform1f(u.Radio, r * dpr);
    gl.uniform1f(u.Px, dpr);
    gl.uniform1f(u.Lugar, e.lugar);
    gl.uniform1f(u.Fuerza, e.nivel + e.golpe * .8);
    gl.uniform3fv(u.Luz, e.luz);
    gl.uniform3fv(u.Base, e.base);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    e.pincel.clearRect(0, 0, lienzo.width, lienzo.height);
    e.pincel.drawImage(taller, 0, taller.height - lienzo.height, lienzo.width, lienzo.height, 0, 0, lienzo.width, lienzo.height);
  }

  // Avanza un cuadro y dice si todavía se está moviendo.
  function avanzar(e, dt) {
    const mx = e.ancho / 2, my = e.alto / 2, r = Math.min(24, mx, my), esquina = r * (1 - Math.SQRT1_2);
    const descanso = lugarDe(esquina - mx, my - esquina, mx, my, r);
    let meta = descanso, cerca = e.boton.matches(':focus-visible') ? 1 : 0;
    if (puntero.hay) {
      const c = e.boton.getBoundingClientRect(), x = puntero.x - c.left - c.width / 2, y = c.top + c.height / 2 - puntero.y;
      const lejos = Math.hypot(Math.max(Math.abs(x) - mx, 0), Math.max(Math.abs(y) - my, 0)), t = entre(1 - lejos / CERCA, 0, 1);
      if (t > 0) {
        cerca = Math.max(cerca, t * t * (3 - 2 * t));
        if (!quieto.matches) {
          meta = lugarDe(x, y, mx, my, r);
          if (!lejos) { // adentro del botón la luz se mece cerca de su descanso en vez de saltar de borde a borde
            const h = entre(Math.min(mx - Math.abs(x), my - Math.abs(y)) / (my * .8), 0, 1), vaiven = descanso - x / mx * .06 - y / my * .02 - meta;
            meta = resto(meta + (vaiven - Math.round(vaiven)) * h * h * (3 - 2 * h));
          }
        }
      }
    }
    if (!e.listo) { e.lugar = descanso; e.listo = true; }
    let falta = meta - e.lugar;
    falta -= Math.round(falta);
    const nivel = REPOSO + (1 - REPOSO) * cerca;
    e.lugar = resto(e.lugar + falta * (1 - Math.exp(-dt * 8)));
    e.nivel += (nivel - e.nivel) * (1 - Math.exp(-dt * 7));
    e.golpe *= Math.exp(-dt * 5);
    pintar(e);
    return Math.abs(falta) > .0003 || Math.abs(nivel - e.nivel) > .002 || e.golpe > .003;
  }

  let pedido = 0, antes = 0;
  const activos = new Set();
  function cuadro(ms) {
    pedido = 0;
    const dt = antes ? Math.min(.05, (ms - antes) / 1000) : 1 / 60;
    antes = ms;
    for (const e of activos) if (!e.visible || !e.ancho || !avanzar(e, dt)) activos.delete(e);
    if (activos.size) pedido = requestAnimationFrame(cuadro); else antes = 0;
  }
  const despertar = e => { activos.add(e); pedido ||= requestAnimationFrame(cuadro); };
  // Con el puntero lejos y la luz ya en reposo no hay nada que redibujar.
  const avisar = () => {
    for (const e of estados.values()) {
      if (!e.visible || !e.ancho || activos.has(e)) continue;
      const c = e.boton.getBoundingClientRect();
      const lejos = !puntero.hay || puntero.x < c.left - CERCA || puntero.x > c.right + CERCA || puntero.y < c.top - CERCA || puntero.y > c.bottom + CERCA;
      if (!lejos || e.nivel > REPOSO + .003) despertar(e);
    }
  };

  const medidor = new ResizeObserver(entradas => {
    for (const { target } of entradas) {
      const e = estados.get(target);
      e.ancho = target.offsetWidth; e.alto = target.offsetHeight; e.dpr = Math.min(devicePixelRatio || 1, 2);
      if (!e.ancho) continue; // dentro del menú cerrado
      e.lienzo.width = Math.round((e.ancho + AIRE * 2) * e.dpr);
      e.lienzo.height = Math.round((e.alto + AIRE * 2) * e.dpr);
      if (e.listo) pintar(e);
      despertar(e);
    }
  });
  const ojo = new IntersectionObserver(entradas => { for (const { target, isIntersecting } of entradas) { const e = estados.get(target); e.visible = isIntersecting; if (isIntersecting) despertar(e); } });
  const corte = new AbortController(), opciones = { passive: true, signal: corte.signal };
  for (const [boton, e] of estados) {
    medidor.observe(boton); ojo.observe(boton);
    boton.addEventListener('pointerdown', () => { e.golpe = 1; despertar(e); }, opciones);
    boton.addEventListener('focus', () => despertar(e), opciones);
    boton.addEventListener('blur', () => despertar(e), opciones);
  }
  const soltar = () => { puntero.hay = false; avisar(); };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { puntero.x = e.clientX; puntero.y = e.clientY; puntero.hay = true; avisar(); } }, opciones);
  document.documentElement.addEventListener('pointerleave', soltar, opciones);
  // Si se reinicia la placa de video, vuelve el borde común.
  taller.addEventListener('webglcontextlost', () => {
    corte.abort(); medidor.disconnect(); ojo.disconnect(); cancelAnimationFrame(pedido);
    for (const [boton, e] of estados) { boton.classList.remove('especular'); e.lienzo.remove(); }
  });
})();

/* ---------- Cubo de partículas ----------
   Miles de triángulos sueltos que juntos forman un cubo: sin pegatinas ni plástico.
   Ejes: x derecha, y arriba, z hacia quien mira. */
const EJE = { R: [0, 1], L: [0, -1], U: [1, 1], D: [1, -1], F: [2, 1], B: [2, -1] };
const MEZCLA = "R U F' L D' B R' U2 F L' D R U' B' L F' U R' D B' U' F R U'".split(' ').map(m => {
  const [eje, capa] = EJE[m[0]];
  return { eje, capa, giro: (m[1] === "'" ? 1 : -1) * capa * (m[1] === '2' ? 2 : 1) * Math.PI / 2 };
});
// Postura en cada sección: giro horizontal e inclinación.
const POSTURAS = [[-.68, .5], [.5, .42], [-2.07, .42], [-2.64, .42], [-5.21, .42], [-5.56, .5], [-8.57, .5]];
// Derecha, izquierda, arriba, abajo, frente, atrás.
const COLORES = ['#ff3fa4', '#ff7d3d', '#e4d9ff', '#ffb829', '#1fc29f', '#4a78ff'];

const suave = t => t * t * (3 - 2 * t);
const limitar = t => Math.min(1, Math.max(0, t));

// Matrices 3×3 por filas.
function rotacion(eje, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [[1, 0, 0, 0, c, -s, 0, s, c], [c, 0, s, 0, 1, 0, -s, 0, c], [c, -s, 0, s, c, 0, 0, 0, 1]][eje];
}
function por(a, b) {
  const m = new Array(9);
  for (let i = 0; i < 9; i++) { const f = (i / 3 | 0) * 3, c = i % 3; m[i] = a[f] * b[c] + a[f + 1] * b[c + 3] + a[f + 2] * b[c + 6]; }
  return m;
}

const PIEZAS = [];
for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) if (x || y || z) PIEZAS.push([x, y, z]);

// Deja aplicadas las primeras `cuantas` jugadas; la parte decimal es la capa que está a medio girar.
// Las jugadas terminadas se recuerdan: en cada cuadro solo se calcula la que está en curso.
const HECHAS = [PIEZAS.map(() => [1, 0, 0, 0, 1, 0, 0, 0, 1])];
function girar(cuantas) {
  const enteras = Math.floor(cuantas);
  while (HECHAS.length <= enteras) HECHAS.push(aplicar(HECHAS.length - 1, HECHAS.length).rot);
  return aplicar(enteras, cuantas);
}
function aplicar(desde, cuantas) {
  const rot = HECHAS[desde].slice(), suelta = PIEZAS.map(() => 0);
  for (let j = desde; j < cuantas; j++) {
    const { eje, capa, giro } = MEZCLA[j], t = suave(limitar(cuantas - j)), m = rotacion(eje, giro * t);
    PIEZAS.forEach((p, i) => {
      const r = rot[i], f = eje * 3;
      if (Math.round(r[f] * p[0] + r[f + 1] * p[1] + r[f + 2] * p[2]) !== capa) return;
      rot[i] = por(m, r);
      suelta[i] = Math.sin(t * Math.PI);
    });
  }
  return { rot, suelta };
}

const enEje = (eje, s, a, b) => { const p = [0, 0, 0]; p[eje] = s; p[(eje + 1) % 3] = a; p[(eje + 2) % 3] = b; return p; };

// Silueta de cubo de velocidad: ranuras finas, centros casi octogonales y piezas recortadas en curva
// donde se juntan cuatro, que deja un hueco en forma de estrella. Devuelve la distancia al borde (negativa afuera).
function dentro(pa, pb, a, b, visible) {
  const sa = a < 0 ? -1 : 1, sb = b < 0 ? -1 : 1;
  const x = (visible ? (pa === sa ? .5 : .468) : .44) - Math.abs(a), y = (visible ? (pb === sb ? .5 : .468) : .44) - Math.abs(b);
  const hueco = Math.abs(pa + sa * .5) === .5 && Math.abs(pb + sb * .5) === .5;
  const r = !visible ? .12 : hueco ? [.33, .3, .26][Math.abs(pa) + Math.abs(pb)] : .03;
  return x < r && y < r ? r - Math.hypot(r - x, r - y) : Math.min(x, y);
}
// Redondea el contorno del cubo entero: devuelve el punto y su normal.
function redondear(p) {
  const R = .34, q = p.map(v => Math.max(R - 1.5, Math.min(1.5 - R, v))), d = p.map((v, i) => v - q[i]), l = Math.hypot(...d);
  const normal = d.map(v => v / l);
  return [q.map((v, i) => v + normal[i] * R), normal];
}

// Reparte los triángulos sobre las piezas: [posición, pieza] [normal, fuga] [color, brillo] [azar ×4]
function sembrar(n) {
  const afuera = [], adentro = [];
  PIEZAS.forEach((p, i) => { for (let cara = 0; cara < 6; cara++) (p[cara >> 1] === (cara % 2 ? -1 : 1) ? afuera : adentro).push([i, cara]); });
  const rgb = COLORES.map(c => [1, 3, 5].map(j => parseInt(c.slice(j, j + 2), 16) / 255));
  const datos = new Float32Array(n * 16);
  const cuenta = Array.from({ length: PIEZAS.length * 6 }, () => Math.random() * 500 | 0);
  for (let k = 0; k < n; k++) {
    const visible = k < n * .9, [i, cara] = (visible ? afuera : adentro)[k % (visible ? afuera : adentro).length];
    const eje = cara >> 1, s = cara % 2 ? -1 : 1, pieza = PIEZAS[i], pa = pieza[(eje + 1) % 3], pb = pieza[(eje + 2) % 3];
    // Una parte dibuja el contorno; el resto rellena con una sucesión de baja discrepancia, sin grumos ni huecos.
    const contorno = visible && Math.random() < .3, clave = i * 6 + cara;
    let a, b, d;
    do {
      const q = contorno ? 0 : cuenta[clave]++;
      a = contorno ? Math.random() - .5 : (q * .7548776662 + Math.random() * .022) % 1 - .5;
      b = contorno ? Math.random() - .5 : (q * .5698402910 + Math.random() * .022) % 1 - .5;
      d = dentro(pa, pb, a, b, visible);
    } while (d < .008 || (contorno && d > .024));
    const fuga = visible && Math.random() < .03 ? Math.random() : 0;
    let pos = enEje(eje, s * (visible ? .5 : .46), a, b).map((v, q) => v + pieza[q]), normal = enEje(eje, s, 0, 0);
    if (visible) [pos, normal] = redondear(pos);
    pos = pos.map((v, q) => v + normal[q] * (fuga * fuga * .55 - Math.random() * .02));
    const color = visible ? rgb[cara] : [.36, .22, .74], luz = .78 + Math.random() * .4;
    datos.set([...pos, i, ...normal, fuga, ...color.map(v => Math.min(1, v * luz)), visible ? 1 : .55, Math.random(), Math.random(), Math.random(), Math.random()], k * 16);
  }
  return datos;
}

const COMUN = `#version 300 es
precision highp float; precision highp int;
uniform mat3 uVista, uGiro[26]; uniform float uRadio; uniform vec2 uCentro;
vec4 proyectar(vec3 p) { float d = 10. - p.z; return vec4(p.xy * 4.35 * uRadio + uCentro * d, (d - 10.) / 6. * d, d); }
`;
// Cuerpo invisible: solo tapa lo que queda detrás.
const CUERPO_VERT = COMUN + `
layout(location=0) in vec3 aPos; layout(location=1) in vec4 aHogar;
void main() {
  vec3 p = aHogar.xyz + aPos * .43, q = clamp(p, -1.16, 1.16), d = p - q;
  if (dot(d, d) > 0.) p = q + normalize(d) * min(length(d), .29); // acompaña el redondeo del contorno
  gl_Position = proyectar(uVista * (uGiro[int(aHogar.w + .5)] * p));
}`;
const CUERPO_FRAG = `#version 300 es
precision mediump float; out vec4 c; void main() { c = vec4(0.); }`;

const VERT = COMUN + `
layout(location=0) in vec4 aPos; layout(location=1) in vec4 aNormal; layout(location=2) in vec4 aColor; layout(location=3) in vec4 aAzar;
uniform float uSuelta[26], uTiempo, uDpr, uLado, uTalla, uBang, uAlcance;
out vec3 vBari; out vec4 vColor; out float vCalor;
void main() {
  int i = int(aPos.w + .5);
  float s = uSuelta[i];
  // Al girar, la capa se afloja y vuelve a compactarse.
  vec3 suelto = (aAzar.xyz - .5) * .3 + aNormal.xyz * aAzar.w * .34;
  vec3 p = uVista * (uGiro[i] * (aPos.xyz + suelto * s * aAzar.x));
  vec3 n = uVista * (uGiro[i] * aNormal.xyz);
  float frente = dot(n, normalize(vec3(0., 0., 10.) - p));
  float luz = .84 + .2 * max(n.y, 0.) - .16 * max(n.x, 0.);
  gl_Position = proyectar(p + vec3(0., 0., .06));
  float tam = (2.1 + aAzar.y * 2.1 + aNormal.w * 1.5) * clamp(uTalla / 860., .62, 1.1) * clamp(uRadio * uLado * 1.35 / uTalla, .6, 1.) * uDpr; // más finos si el cubo es más chico
  // Big bang: cada triángulo sale del centro de la pantalla, vuela lejos y después cae en su lugar del cubo.
  float en = 1., ver = 1.;
  vCalor = 0.;
  if (uBang < 9.) {
    vec2 hogar = gl_Position.xy / gl_Position.w;
    float t = max(uBang, 0.), rumbo = aAzar.x * 6.2832, freno = exp(-3. * t);
    float lejos = (.01 + 1.36 * pow(aAzar.y, .75)) * (1. - freno);
    if (uBang < 0.) { // antes de estallar, un poco de polvo cae en espiral hacia el punto
      lejos = (.06 + .5 * aAzar.y) * pow(-uBang, 1.5);
      rumbo -= uBang * 3.;
      ver = step(aAzar.w, .05) * smoothstep(.9, .55, -uBang);
    }
    rumbo += t * (.25 + .5 * (1. - aAzar.y));
    vec2 dir = vec2(cos(rumbo), sin(rumbo));
    en = smoothstep(.75 + aAzar.z * .55, 1.75 + aAzar.z * .65, t);
    en = en * en * (3. - 2. * en);
    vec2 vuelo = dir * lejos * uAlcance;
    // Unas pocas dejan estela mientras van rápido.
    if (gl_VertexID == 0) vuelo -= dir * uAlcance * min(lejos, freno * .2) * step(.93, aAzar.w) * step(0., uBang);
    gl_Position.xy = mix(vuelo, hogar, en) * gl_Position.w;
    tam *= 1. + (1. - en) * aAzar.w * 1.4;
    vCalor = exp(-6. * t) * step(0., uBang);
    ver *= mix(.35 + .65 * smoothstep(0., .5, t), 1., en);
  }
  float a = aAzar.z * 6.283 + uTiempo * (aAzar.w - .5) * .8 + float(gl_VertexID) * 2.0944;
  vec2 vaiven = vec2(sin(uTiempo * .7 + aAzar.z * 40.), cos(uTiempo * .6 + aAzar.w * 40.)) * (1.1 + aNormal.w * 6.) * uDpr;
  gl_Position.xy += (vec2(cos(a), sin(a)) * tam + vaiven) * 2. / (uLado * uDpr) * gl_Position.w;
  vBari = vec3(gl_VertexID == 0, gl_VertexID == 1, gl_VertexID == 2);
  vColor = vec4(aColor.rgb * luz, aColor.a * ver * mix(.85, smoothstep(-.02, .22, frente), en) * (1. - aNormal.w * .55));
  vColor.rgb = mix(vColor.rgb, vec3(1., .95, 1.), vCalor * .85);
}`;
const FRAG = `#version 300 es
precision highp float;
in vec3 vBari; in vec4 vColor; in float vCalor; out vec4 color;
uniform float uDpr;
void main() {
  vec3 d = vBari / fwidth(vBari);
  float borde = 1. - smoothstep(uDpr * .55, uDpr * .55 + .9, min(d.x, min(d.y, d.z)));
  float a = borde * vColor.a;
  if (a < .01) discard;
  color = vec4(vColor.rgb * a, a * (1. - vCalor * .5)); // caliente suma luz en vez de tapar
}`;

(function cubo() {
  const lienzo = document.getElementById('cubo');
  const escenas = [...document.querySelectorAll('.escena')];
  const respaldo = () => {
    escenas.forEach(e => { e.classList.add('fija'); e.innerHTML = `<img src="${CUBO}" alt="" width="900" height="900">`; });
    cargado.then(explotar);
  };
  const gl = lienzo.getContext('webgl2', { alpha: true, antialias: false });
  if (!gl) return respaldo();

  // Si el sistema reinicia la placa de video, se ve la imagen fija hasta que se pueda volver a dibujar.
  const corte = new AbortController(), { signal } = corte;
  lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); corte.abort(); lienzo.style.visibility = 'hidden'; respaldo(); });
  lienzo.addEventListener('webglcontextrestored', () => {
    const nuevo = lienzo.cloneNode();
    nuevo.removeAttribute('style');
    lienzo.replaceWith(nuevo);
    escenas.forEach(e => { e.classList.remove('fija'); e.innerHTML = ''; });
    cubo();
  });

  const programa = (vert, frag, uniformes) => {
    const p = gl.createProgram();
    for (const [tipo, fuente] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, fuente); gl.compileShader(s); gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(p), ...gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s))); return null; }
    return { p, u: Object.fromEntries(uniformes.map(n => [n, gl.getUniformLocation(p, 'u' + n)])) };
  };
  const cuerpo = programa(CUERPO_VERT, CUERPO_FRAG, ['Vista', 'Giro', 'Radio', 'Centro']);
  const polvo = programa(VERT, FRAG, ['Vista', 'Giro', 'Radio', 'Centro', 'Suelta', 'Tiempo', 'Dpr', 'Lado', 'Talla', 'Bang', 'Alcance']);
  if (!cuerpo || !polvo) return respaldo();
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const N = innerWidth < 768 ? 21000 : 46000;
  const datosEn = datos => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, datos, gl.STATIC_DRAW); };
  const atributo = (i, n, paso, desde, porInstancia) => {
    gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, paso * 4, desde * 4); gl.vertexAttribDivisor(i, porInstancia ? 1 : 0);
  };
  const vaoCuerpo = gl.createVertexArray();
  gl.bindVertexArray(vaoCuerpo);
  const caja = [];
  for (let cara = 0; cara < 6; cara++) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) caja.push(...enEje(cara >> 1, cara % 2 ? -1 : 1, a, b));
  datosEn(new Float32Array(caja)); atributo(0, 3, 3, 0);
  datosEn(new Float32Array(PIEZAS.flatMap((p, i) => [...p, i]))); atributo(1, 4, 4, 0, true);
  const vaoPolvo = gl.createVertexArray();
  gl.bindVertexArray(vaoPolvo);
  datosEn(sembrar(N));
  for (let i = 0; i < 4; i++) atributo(i, 4, 16, i * 4, true);

  const secciones = escenas.map(e => e.parentElement);
  const angosto = matchMedia('(max-width: 940px)');
  const puntero = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    puntero.tx = e.clientX / innerWidth * 2 - 1;
    puntero.ty = e.clientY / innerHeight * 2 - 1;
  }, { passive: true, signal });

  // El lienzo mide lo justo para el cubo girando y se mueve entero: mucho más liviano que uno a pantalla completa.
  const radioDe = r => Math.min(r.width * .5, r.height * .46);
  // Durante el big bang, en cambio, ocupa toda la pantalla: `lado` es el cuadrado que la cubre y `talla`, el tamaño de siempre.
  let nivel = 0;
  let lado = 0, talla = 0, ancho = 0, alto = 0, dpr = 1;
  let topes = [], lugares = []; // dónde empieza cada sección y dónde va el cubo en ella
  function medir() {
    alto = innerHeight;
    dpr = Math.min(devicePixelRatio || 1, [angosto.matches ? 2 : 1.5, 1.25, 1, .85][nivel]);
    ancho = raiz.clientWidth;
    topes = secciones.map(s => s.getBoundingClientRect().top + scrollY);
    lugares = escenas.map(e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2, radio: radioDe(r) }; });
    talla = Math.ceil(Math.max(...lugares.map(l => l.radio)) * 2.7);
    const w = bang.vivo ? ancho : talla, h = bang.vivo ? alto : talla, pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    lado = Math.max(w, h);
    if (pw === lienzo.width && ph === lienzo.height) return;
    lienzo.style.width = w + 'px';
    lienzo.style.height = h + 'px';
    lienzo.width = pw;
    lienzo.height = ph;
    const px = Math.max(pw, ph);
    gl.viewport((pw - px) / 2, (ph - px) / 2, px, px);
  }

  // Si el equipo no llega, baja la resolución y la cantidad de triángulos de a un escalón; el cubo se ve casi igual.
  let cuantos = N, ultimo = 0, suma = 0, muestras = 0, lentas = 0;
  function adaptar(ms) {
    const paso = ms - ultimo;
    ultimo = ms;
    if (bang.vivo || quieto.matches || nivel > 2 || paso > 1000) return; // más de un segundo: la pestaña estaba oculta
    suma += Math.min(paso, 100);
    if (++muestras < 40) return;
    // Dos tandas lentas seguidas: un tirón suelto, como el de la carga, no alcanza.
    lentas = suma / muestras > 23 ? lentas + 1 : 0;
    if (lentas > 1) { lentas = 0; nivel++; cuantos = Math.round(N * [1, .85, .7, .55][nivel]); medir(); }
    suma = muestras = 0;
  }

  const giros = new Float32Array(PIEZAS.length * 9);
  const porTramo = MEZCLA.length / (escenas.length - 1);
  let recorrido = -1, dibujado = 0;
  function dibujar(ms) {
    // ¿Entre qué dos secciones estamos? k va de 0 a 1 mientras el corte cruza la pantalla.
    const arriba = scrollY;
    let h = 0, q = 0;
    for (let s = 0; s < secciones.length - 1; s++) {
      const t = 1 - (topes[s + 1] - arriba) / alto;
      if (t <= 0) break;
      h = s; q = limitar(t);
    }
    if (quieto.matches) q = Math.round(q);
    // El cubo sigue a la página con un poco de inercia: si se baja de golpe, gira hasta alcanzarla en vez de saltar.
    const paso = Math.min(ms - dibujado, 50);
    dibujado = ms;
    recorrido = recorrido < 0 || quieto.matches || bang.vivo ? h + q : recorrido + (h + q - recorrido) * (1 - Math.exp(-paso / 90));
    if (Math.abs(h + q - recorrido) < .0005) recorrido = h + q;
    const i = Math.min(Math.floor(recorrido), secciones.length - 2), k = recorrido - i;
    const [ay, ax] = POSTURAS[i], [by, bx] = POSTURAS[i + 1], e = suave(k);

    // Cada tramo deshace unas jugadas de la mezcla: al llegar al final, el cubo está resuelto.
    // En el big bang aparece girando y termina de mezclarse solo.
    const llegada = bang.vivo ? limitar((bang.t - .7) / 2.3) : 1, remolino = (1 - llegada) ** 3;
    const { rot, suelta } = girar(MEZCLA.length - porTramo * (i + limitar((k - .04) / .92)) - 5 * (1 - limitar((llegada - .3) / .7)));
    rot.forEach((r, n) => giros.set(r, n * 9));

    puntero.x += (puntero.tx - puntero.x) * .06;
    puntero.y += (puntero.ty - puntero.y) * .06;
    const vivo = quieto.matches ? 0 : 1, s = ms / 1000;
    const gy = ay + (by - ay) * e + vivo * (Math.sin(s * .5) * .07 + puntero.x * .18) - remolino * 5;
    const gx = ax + (bx - ax) * e + vivo * (Math.cos(s * .4) * .04 + puntero.y * .1) + remolino * 1.2;
    const vista = por(rotacion(0, gx), rotacion(1, gy));

    // La altura la marca la página, sin inercia, para que el cubo no se despegue de su lugar.
    let la, lb, l, y, suelto = true; // suelto: se ubica en la pantalla; si no, queda apoyado en la página y baja y sube con ella
    if (angosto.matches) {
      // En pantallas angostas cada sección tiene su lugar para el cubo, arriba del texto.
      const foco = arriba + alto / 2;
      let n = 0;
      while (n < lugares.length - 2 && foco >= lugares[n + 1].y) n++;
      [la, lb] = [lugares[n], lugares[n + 1]];
      // Si los dos lugares entran a la vez en la pantalla, el cubo espera en el centro hasta que llega el segundo.
      // Si están lejos, cambia de lugar a mitad de camino, cuando no se ve ninguno de los dos.
      const tramo = lb.y - la.y, avance = (foco - la.y) / tramo, cerca = tramo < alto + talla && !quieto.matches;
      const parte = cerca ? limitar(avance) : avance > .5 ? 1 : 0;
      suelto = bang.vivo || (parte > 0 && parte < 1);
      l = suave(parte);
      y = la.y + tramo * parte - arriba;
    } else {
      // En las anchas cruza de un lado al otro.
      const ra = escenas[h].getBoundingClientRect(), rb = escenas[h + 1].getBoundingClientRect(), eq = suave(q);
      const ya = ra.top + ra.height / 2, yb = rb.top + rb.height / 2;
      [la, lb, l] = [lugares[i], lugares[i + 1], e];
      y = ya + (yb - ya) * eq;
      // Entre la intro y el primer trabajo está el índice: el cubo espera en el centro en vez de irse con la intro.
      if (h === 0) {
        const reposo = Math.min(alto / 2, ya + arriba), llegada = Math.min(alto / 2, yb);
        y = Math.max(ya, reposo + (llegada - reposo) * eq);
      }
    }
    const x = la.x + (lb.x - la.x) * l;
    if (!bang.vivo && (y + talla / 2 < 0 || y - talla / 2 > alto)) { lienzo.style.visibility = 'hidden'; return; }
    lienzo.style.visibility = '';
    const radio = (la.radio + (lb.radio - la.radio) * l) / lado * 2;
    lienzo.style.position = suelto ? '' : 'absolute';
    lienzo.style.transform = bang.vivo ? 'none' : `translate3d(${x - lado / 2}px, ${y - lado / 2 + (suelto ? 0 : arriba)}px, 0)`;
    const centro = bang.vivo ? [(x * 2 - ancho) / lado, (alto - y * 2) / lado] : [0, 0];

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const { p, u } of [cuerpo, polvo]) {
      gl.useProgram(p);
      gl.uniformMatrix3fv(u.Vista, true, vista);
      gl.uniformMatrix3fv(u.Giro, true, giros);
      gl.uniform1f(u.Radio, radio);
      gl.uniform2f(u.Centro, ...centro);
    }
    gl.useProgram(cuerpo.p);
    gl.colorMask(false, false, false, false); gl.depthMask(true);
    gl.bindVertexArray(vaoCuerpo);
    if (!bang.vivo || bang.t > 2) gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, PIEZAS.length);
    gl.useProgram(polvo.p);
    gl.colorMask(true, true, true, true); gl.depthMask(false);
    gl.uniform1fv(polvo.u.Suelta, suelta);
    gl.uniform1f(polvo.u.Tiempo, vivo * s);
    gl.uniform1f(polvo.u.Dpr, dpr);
    gl.uniform1f(polvo.u.Lado, lado);
    gl.uniform1f(polvo.u.Talla, talla);
    gl.uniform1f(polvo.u.Bang, bang.vivo ? bang.t : 9);
    gl.uniform1f(polvo.u.Alcance, Math.hypot(ancho, alto) / lado);
    gl.bindVertexArray(vaoPolvo);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, cuantos);
    gl.depthMask(true);
  }

  // La mecha se enciende recién cuando está todo cargado y la placa dibuja sin saltos (o 2,5 s después).
  let previo = 0, fluidos = 0, desde = 0, listo = false;
  cargado.then(() => { listo = true; });
  function preparar(ms) {
    if (!listo) return;
    desde ||= ms;
    fluidos = ms - previo < 30 ? fluidos + 1 : 0;
    previo = ms;
    if (fluidos > 5 || ms - desde > 2500) explotar();
  }

  // Con movimiento reducido solo se redibuja al desplazar o cambiar de tamaño.
  let pedido = 0;
  function pedir() { if (signal.aborted) return; pedido ||= requestAnimationFrame(ms => { pedido = 0; if (signal.aborted) return; if (bang.vivo && !bang.prendido) preparar(ms); adaptar(ms); dibujar(ms); if (!quieto.matches && !raiz.classList.contains('viendo')) pedir(); }); }
  addEventListener('scroll', pedir, { passive: true, signal });
  addEventListener('resize', () => { medir(); pedir(); }, { signal });
  const vigia = new ResizeObserver(() => { medir(); pedir(); });
  vigia.observe(document.body);
  signal.addEventListener('abort', () => vigia.disconnect());
  quieto.addEventListener('change', pedir, { signal });
  addEventListener('sigue', pedir, { signal }); // al cerrar una foto vista de cerca
  medir();
  pedir();
})();
