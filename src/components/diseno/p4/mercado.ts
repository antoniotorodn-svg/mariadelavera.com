// Movimiento de la propuesta 4 («Mercado»), con Motion y scroll nativo.
//  · Los paneles se quedan pegados (position: sticky) y el siguiente los tapa,
//    como manteles; el de debajo se aleja un poco y se oscurece.
//  · Los platos entran rodando (lo que avanzan es lo que giran) y luego siguen
//    girando despacio con el scroll.
//  · La cinta de nombres de platos corre en horizontal con el scroll.
// Con «reducir movimiento» no se pega ni se mueve nada: solo quedan los saltos
// a las secciones y las dos etiquetas flotantes (nombre y cita).
import { animate, hover, inView, press, scroll, stagger } from 'motion';

const html = document.documentElement;
const raiz = document.querySelector<HTMLElement>('.d4')!;
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ancho = matchMedia('(min-width: 900px)');
const $$ = <T extends HTMLElement = HTMLElement>(s: string, d: ParentNode = raiz) => Array.from(d.querySelectorAll<T>(s));
const MUELLE = { type: 'spring', stiffness: 380, damping: 18 } as const;
const SALE = [0.16, 1, 0.3, 1] as const;

// ── Piezas a sangre (paneles, cinta y pie) y una marca delante de cada una.
// La marca no se pega nunca: da la posición «natural» de la pieza, que es la
// que hace falta para saltar a una sección y para medir el avance del scroll.
const piezas = $$('main > .panel, main > .cinta, .pie');
const marcas = new Map<HTMLElement, HTMLElement>();
piezas.forEach((p) => {
  const m = document.createElement('i');
  m.className = 'marca';
  m.setAttribute('aria-hidden', 'true');
  p.before(m);
  marcas.set(p, m);
});
const paneles = piezas.filter((p) => p.classList.contains('panel'));
const arribaDe = (p: HTMLElement) => marcas.get(p)!.getBoundingClientRect().top + scrollY;

// ── Saltos a secciones: un panel pegado «está» siempre arriba para el
// navegador, así que el salto se calcula con su marca.
function destino(el: HTMLElement): number {
  const pieza = el.closest<HTMLElement>('.panel, .cinta, .pie');
  if (!pieza || !marcas.has(pieza)) return el.getBoundingClientRect().top + scrollY;
  const base = arribaDe(pieza);
  return el === pieza ? base : Math.max(base, base + el.getBoundingClientRect().top - pieza.getBoundingClientRect().top - 96);
}
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!a || !raiz.contains(a)) return;
  const id = decodeURIComponent(a.getAttribute('href')!.slice(1));
  const el = id === 'top' ? null : document.getElementById(id);
  if (id !== 'top' && !el) return;
  e.preventDefault();
  window.scrollTo({ top: el ? destino(el) : 0, behavior: quieto ? 'auto' : 'smooth' });
  history.replaceState(null, '', id === 'top' ? location.pathname : `#${id}`);
  if (el) {
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }
});
// Con el teclado: si el foco cae en un panel que está tapado, se va a él.
raiz.addEventListener('focusin', (e) => {
  const el = e.target as HTMLElement;
  const pieza = el.closest<HTMLElement>('.panel.is-pegado');
  if (!pieza || el === pieza || !el.matches(':focus-visible')) return;
  const sig = piezas[piezas.indexOf(pieza) + 1];
  if (sig && marcas.get(sig)!.getBoundingClientRect().top < innerHeight * 0.5) window.scrollTo({ top: destino(el), behavior: 'auto' });
});

// ── Reseñas: llegan del panel después de cargar. Según lo que ocupa cada una,
// la corta va en letra grande y la larga un punto menor (ritmo entre columnas).
const tallaResenas = () => $$('.rs__item').forEach((li) => {
  const n = (li.querySelector('.rs__texto')?.textContent || '').length;
  li.classList.toggle('es-corta', n <= 110);
  li.classList.toggle('es-larga', n > 280);
});
document.addEventListener('rs:lista', tallaResenas);
tallaResenas();

// ── Dos etiquetas flotantes al dejar atrás el primer mantel: el nombre (vuelve
// arriba) y el botón de cita. La de cita se quita mientras se ve el calendario;
// las dos, en el pie y al paso de la cinta. Sobre berenjena se ponen en claro.
const fijas = $$('[data-fija]');
const cita = fijas.find((f) => f.dataset.fija === 'cita');
if (fijas.length) {
  const reserva = document.getElementById('reservar');
  const pie = raiz.querySelector<HTMLElement>('.pie');
  const puesta = new Map<HTMLElement, boolean>();
  let pendiente = false;
  const enZona = (zona: HTMLElement | null) => {
    if (!zona || !marcas.has(zona)) return false;
    const t = marcas.get(zona)!.getBoundingClientRect().top;
    return t < innerHeight * 0.6 && t + zona.offsetHeight > innerHeight * 0.3;
  };
  const mira = () => {
    pendiente = false;
    // ¿qué pieza hay debajo de las etiquetas?
    let debajo: HTMLElement | undefined;
    for (const p of piezas) if (marcas.get(p)!.getBoundingClientRect().top <= 44) debajo = p;
    const pasaCinta = !!debajo && debajo.classList.contains('cinta') && marcas.get(debajo)!.getBoundingClientRect().top + debajo.offsetHeight > 10;
    const fuera = scrollY > innerHeight * 0.75 && !pasaCinta && !enZona(pie);
    const clara = !!debajo && debajo.classList.contains('t-berenjena');
    fijas.forEach((f) => {
      f.classList.toggle('is-clara', clara);
      const on = fuera && !(f === cita && enZona(reserva));
      if (on === (puesta.get(f) || false)) return;
      puesta.set(f, on);
      if (quieto) { f.style.visibility = on ? 'visible' : 'hidden'; return; }
      if (on) { f.style.visibility = 'visible'; animate(f, { y: [-90, 0] }, { type: 'spring', stiffness: 260, damping: 20 }); }
      else animate(f, { y: -90 }, { duration: 0.25, ease: 'easeIn' }).then(() => { if (!puesta.get(f)) f.style.visibility = 'hidden'; });
    });
  };
  addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(mira); } }, { passive: true });
  mira();
}

if (quieto) {
  html.classList.add('d4-listo');
} else {
  // ── Manteles: cada panel se pega arriba; si es más alto que la pantalla, se
  // deja recorrer entero y se pega cuando asoma su final.
  const proceso = raiz.querySelector<HTMLElement>('.proceso');
  const conSecuencia = () => ancho.matches && innerHeight >= 620;
  if (proceso) proceso.classList.toggle('is-sec', conSecuencia());
  const cab = raiz.querySelector<HTMLElement>('.cab');
  const pega = (p: HTMLElement) => {
    const h = p.offsetHeight;
    p.style.top = `min(0px, calc(100svh - ${h}px))`;
    p.classList.add('is-pegado');
    p.classList.toggle('is-alto', h > innerHeight + 8);
    if (p.classList.contains('hero') && cab) cab.style.top = p.style.top;
  };
  paneles.forEach(pega);
  const ro = new ResizeObserver((es) => es.forEach((e) => pega(e.target as HTMLElement)));
  paneles.forEach((p) => ro.observe(p));

  // El de debajo se aleja y se oscurece mientras sube el siguiente.
  paneles.forEach((p, i) => {
    const sig = piezas[piezas.indexOf(p) + 1];
    if (!sig || i === paneles.length - 1) return;
    const m = marcas.get(sig)!;
    const velo = document.createElement('div');
    velo.className = 'panel__velo';
    p.append(velo);
    const tramo = { target: m, offset: ['start end', 'start start'] } as any;
    scroll(animate(velo, { opacity: [0, 0.46] }, { ease: 'linear' }), tramo);
    const dentro = p.querySelector<HTMLElement>('.panel__in');
    if (dentro && ancho.matches && !p.hasAttribute('data-sin-escala')) {
      dentro.style.transformOrigin = '50% calc(100% - 50svh)';
      scroll(animate(dentro, { scale: [1, 0.94] }, { ease: 'linear' }), tramo);
    }
    if (p.classList.contains('hero')) {
      if (cab) scroll(animate(cab, { opacity: [1, 0.35] }, { ease: 'linear' }), tramo);
    }
  });

  // ── Platos: entran rodando con muelle cuando su mantel ya asoma.
  const platos = $$('.plato').filter((p) => p.dataset.plato !== 'quieto');
  platos.forEach((plato) => {
    const entra = plato.querySelector<HTMLElement>('.plato__entra')!;
    const lado = plato.dataset.desde === 'izq' ? -1 : 1;
    const d = plato.offsetWidth || 400;
    const camino = Math.max(d * 1.1, innerWidth * 0.35);
    const vueltas = (camino / (d / 2)) * (180 / Math.PI); // rodar sin patinar
    animate(entra, { x: lado * camino, rotate: lado * vueltas, opacity: 1 }, { duration: 0 });
    const panel = plato.closest<HTMLElement>('.panel')!;
    const enHero = panel.classList.contains('hero');
    inView(panel, () => {
      animate(entra, { x: 0, rotate: 0 }, { type: 'spring', stiffness: 46, damping: 13, mass: 1.1, delay: enHero ? 0.25 : 0 });
      plato.dataset.dentro = '1';
    }, { margin: enHero ? '0px' : '0px 0px -38% 0px' });

    // Al pasar el ratón se levanta y gira unos grados.
    const toca = plato.querySelector<HTMLElement>('.plato__toca')!;
    hover(plato, () => {
      animate(toca, { scale: 1.045, rotate: lado * -7 }, { type: 'spring', stiffness: 220, damping: 14 });
      return () => { animate(toca, { scale: 1, rotate: 0 }, { type: 'spring', stiffness: 160, damping: 16 }); };
    });
  });
  // …y siguen girando despacio, ligados al scroll de la página.
  const giros = $$('.plato__gira');
  const ligaGiros = () => {
    const total = Math.max(1, html.scrollHeight - innerHeight);
    return giros.map((g) => scroll(animate(g, { rotate: [0, Number(g.dataset.giro || 1) * total * 0.028] }, { ease: 'linear' })));
  };
  let sueltaGiros = ligaGiros();

  // ── Hero: el titular sube por renglones y lo demás llega detrás.
  const renglones = $$('.hero .l > span');
  animate(renglones, { y: ['112%', '0%'] }, { duration: 1.05, ease: SALE, delay: stagger(0.1, { startDelay: 0.08 }) } as any);
  animate($$('.hero [data-sube]'), { opacity: [0, 1], y: [18, 0] }, { duration: 0.9, ease: SALE, delay: stagger(0.08, { startDelay: 0.5 }) } as any);
  html.classList.add('d4-listo');

  // ── Lema: las palabras se van tiñendo mientras el mantel mostaza sube.
  $$('[data-palabras]').forEach((el) => {
    const palabras = (el.textContent || '').trim().split(/\s+/);
    el.textContent = '';
    const cajas = palabras.map((t, i) => {
      const s = document.createElement('span');
      s.className = 'pal';
      s.textContent = t;
      el.append(s);
      if (i < palabras.length - 1) el.append(' ');
      return s;
    });
    const panel = el.closest<HTMLElement>('.panel');
    if (!panel) return;
    const n = cajas.length;
    scroll((p: number) => {
      cajas.forEach((c, k) => {
        const v = Math.max(0, Math.min(1, (p * (n + 2) - k) / 2.5));
        c.style.opacity = String(0.22 + 0.78 * v);
      });
    }, { target: marcas.get(panel)!, offset: ['start 0.78', 'start 0.02'] } as any);
  });

  // ── Cinta: dos filas que se cruzan; los platitos ruedan con ella.
  const cinta = raiz.querySelector<HTMLElement>('[data-cinta]');
  const ligaCinta = () => {
    const sueltas: Array<() => void> = [];
    if (!cinta) return sueltas;
    $$('.cinta__fila', cinta).forEach((fila, i) => {
      const sobra = Math.max(0, fila.scrollWidth - innerWidth);
      const d = Math.min(sobra, innerWidth * (ancho.matches ? 1.25 : 2.4));
      const tramo = { target: cinta, offset: ['start end', 'end start'] } as any;
      sueltas.push(scroll(animate(fila, { x: i % 2 ? [-d, 0] : [0, -d] }, { ease: 'linear' }), tramo));
      const r = (fila.querySelector<HTMLElement>('.mini')?.offsetWidth || 60) / 2;
      const grados = (d / r) * (180 / Math.PI) * 0.3 * (i % 2 ? 1 : -1);
      sueltas.push(scroll(animate($$('.mini', fila), { rotate: [0, grados] }, { ease: 'linear' }), tramo));
    });
    return sueltas;
  };
  let sueltaCinta = ligaCinta();

  // ── Proceso (escritorio): el panel se queda fijo y los tres pasos se van
  // encendiendo; el plato da un tercio de vuelta en cada paso, como un dial.
  if (proceso) {
    const pasos = $$('.pasos > li', proceso);
    const entra = proceso.querySelector<HTMLElement>('.plato__entra');
    let actual = -1;
    const enciende = (i: number) => {
      if (i === actual) return;
      const primera = actual === -1;
      actual = i;
      pasos.forEach((li, k) => animate(li, { opacity: i < 0 || k === i ? 1 : 0.36 }, { duration: primera ? 0 : 0.4, ease: 'easeOut' }));
      if (entra && !primera && i >= 0) animate(entra, { x: 0, rotate: i * -120 }, { type: 'spring', stiffness: 70, damping: 15 });
    };
    scroll((p: number) => {
      if (!proceso.classList.contains('is-sec')) { if (actual !== -2) { actual = -3; enciende(-2); } return; }
      enciende(Math.max(0, Math.min(pasos.length - 1, Math.floor(p * pasos.length * 0.999))));
    }, { target: proceso, offset: ['start start', 'end end'] } as any);
  }

  // ── Cierre: el titular sube por renglones al llegar.
  $$('[data-lineas]').forEach((el) => {
    const caja = document.createElement('span');
    caja.className = 'l';
    const dentro = document.createElement('span');
    dentro.textContent = el.textContent;
    caja.append(dentro);
    el.textContent = '';
    el.append(caja);
    animate(dentro, { y: '112%' }, { duration: 0 });
    inView(el.closest<HTMLElement>('.panel') || el, () => { animate(dentro, { y: '0%' }, { duration: 1.1, ease: SALE }); }, { margin: '0px 0px -45% 0px' });
  });

  // ── Microinteracciones: los botones responden con muelle; los temas del
  // material se apartan un poco al señalarlos.
  $$('.btn').forEach((b) => {
    if (b.hasAttribute('data-fija')) return;
    hover(b, () => { animate(b, { scale: 1.05 }, MUELLE); return () => { animate(b, { scale: 1 }, MUELLE); }; });
    press(b, () => { animate(b, { scale: 0.95 }, MUELLE); return () => { animate(b, { scale: 1 }, MUELLE); }; });
  });
  $$('.temas li').forEach((li) => {
    const h = li.querySelector<HTMLElement>('h3');
    if (!h) return;
    hover(li, () => { animate(h, { x: 14 }, { type: 'spring', stiffness: 260, damping: 18 }); return () => { animate(h, { x: 0 }, { type: 'spring', stiffness: 260, damping: 22 }); }; });
  });

  // Si cambia el alto de la página (llega el calendario) o el tamaño de la ventana, se rehace lo que depende de ello.
  let anchoAntes = innerWidth;
  let altoAntes = html.scrollHeight;
  let espera = 0;
  const rehace = () => {
    if (proceso) proceso.classList.toggle('is-sec', conSecuencia());
    const cambiaAncho = Math.abs(innerWidth - anchoAntes) > 8;
    if (cambiaAncho) { anchoAntes = innerWidth; sueltaCinta.forEach((f) => f()); sueltaCinta = ligaCinta(); }
    if (cambiaAncho || Math.abs(html.scrollHeight - altoAntes) > 40) {
      altoAntes = html.scrollHeight;
      sueltaGiros.forEach((f) => f());
      sueltaGiros = ligaGiros();
    }
  };
  new ResizeObserver(() => { clearTimeout(espera); espera = window.setTimeout(rehace, 300); }).observe(raiz);
}
