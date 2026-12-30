// Propuesta 5 · Retícula — movimiento con Motion (motion.dev) y scroll suave
// con Lenis en escritorio. Sin GSAP.
//
// Qué hace:
//  · la rejilla de platos que hace zoom (sección clavada, ligada al scroll);
//  · titulares que entran por líneas con máscara, una sola vez;
//  · bloques amarillos que barren detrás de las palabras clave;
//  · índice lateral: sección actual y regla de avance;
//  · tabla de precios: el bloque amarillo sigue a la fila señalada;
//  · filetes que se trazan y pasos del proceso que se marcan al pasar.
//
// Con «reducir movimiento» no hay zoom, ni máscaras, ni scroll suave: la página
// se ve entera. Solo se mantiene lo que informa (índice, avance, fila señalada),
// sin transición.
import { animate, hover, inView, scroll } from 'motion';
import Lenis from 'lenis';

const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mqEscritorio = matchMedia('(min-width: 1080px)');
const mqMovil = matchMedia('(max-width: 699px)');
const esEscritorio = () => mqEscritorio.matches;
const esMovil = () => mqMovil.matches;
const conRaton = matchMedia('(hover: hover) and (pointer: fine)').matches;
const tactil = matchMedia('(pointer: coarse)').matches;
const EASE = [0.16, 1, 0.3, 1] as const;

const $ = <T extends HTMLElement = HTMLElement>(s: string, d: ParentNode = document) => d.querySelector<T>(s);
const $$ = <T extends HTMLElement = HTMLElement>(s: string, d: ParentNode = document) => Array.from(d.querySelectorAll<T>(s));
const entre = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const tramo = (p: number, a: number, b: number) => entre((p - a) / (b - a));
const suave = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const sale = (t: number) => 1 - Math.pow(1 - t, 3);

const raiz = $('.d5');
if (raiz) {
  scrollSuave();
  indice();
  tabla();
  pasos();
  catalogo();
  if (!quieto) {
    zoom();
    titulares();
    trazos();
    tira();
    // La sección clavada alarga la página: si se llegó con un ancla, se vuelve a ella.
    const ancla = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    if (ancla) requestAnimationFrame(() => ancla.scrollIntoView());
  }
}

/* ── Scroll suave: solo escritorio con ratón ── */
function scrollSuave() {
  if (quieto || !conRaton || !esEscritorio()) return;
  new Lenis({ autoRaf: true, anchors: true, lerp: 0.11 });
}

/* ── Índice lateral: sección actual y regla que avanza ── */
function indice() {
  const enlaces = $$<HTMLAnchorElement>('[data-ind]');
  const secciones = enlaces.map((a) => document.getElementById(a.dataset.ind || '')).filter(Boolean) as HTMLElement[];
  const reglaV = $('[data-avance-v]');
  const reglaH = $('[data-avance-h]');
  const rotulo = $('[data-actual]');
  const nav = $('.lado__nav');
  // La marca del lateral (o de la barra en móvil) no repite el nombre mientras
  // el titular de la portada, que es el nombre, sigue a la vista.
  const lado = $('.lado');
  const titular = $('.hero__nombre');
  let enHero: boolean | null = null;
  const marca = () => {
    if (!lado || !titular) return;
    const en = titular.getBoundingClientRect().bottom > (esEscritorio() ? 40 : 92);
    if (en !== enHero) { enHero = en; lado.classList.toggle('en-hero', en); }
  };
  marca();
  lado?.classList.add('lado--js');
  if (!enlaces.length || secciones.length !== enlaces.length) { scroll(marca); return; }
  let actual = -2;

  scroll((avance: number) => {
    marca();
    const linea = innerHeight * 0.42;
    const tops = secciones.map((s) => s.getBoundingClientRect().top);
    let i = -1;
    tops.forEach((t, k) => { if (t <= linea) i = k; });
    if (i !== actual) {
      actual = i;
      enlaces.forEach((a, k) => {
        a.classList.toggle('is-on', k === i);
        if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      if (rotulo) rotulo.textContent = i >= 0 ? enlaces[i].textContent || '' : '';
    }
    // La regla vertical llega justo hasta el rótulo de la sección actual y
    // avanza dentro de ella en proporción a lo recorrido.
    if (reglaV && nav && esEscritorio()) {
      const alto = nav.clientHeight - 12;
      const paso = alto / enlaces.length;
      let y = 0;
      if (i < 0) y = entre(scrollY / Math.max(1, scrollY + tops[0] - linea)) * paso * 0.5;
      else {
        const fin = i + 1 < tops.length ? tops[i + 1] : secciones[i].getBoundingClientRect().bottom;
        y = (i + 0.5 + tramo(linea, tops[i], fin)) * paso;
      }
      reglaV.style.transform = `scaleY(${entre(y / alto).toFixed(4)})`;
    }
    if (reglaH) reglaH.style.transform = `scaleX(${avance.toFixed(4)})`;
  });
}

/* ── Precios: el bloque amarillo descansa en el bono y sigue a la fila señalada ── */
function tabla() {
  const caja = $('[data-tabla]');
  const cursor = $('.tabla__cursor', caja || document);
  const bono = $('.fila--bono', caja || document);
  if (!caja || !cursor || !bono || !conRaton) return;   // sin ratón, el bono va en amarillo fijo por CSS
  const filas = $$('.fila', caja);
  let sobre: HTMLElement = bono;

  const sitio = (f: HTMLElement) => `translateY(${f.offsetTop}px) scaleY(${(f.offsetHeight / 100).toFixed(4)})`;
  const ir = (fila: HTMLElement, animado = true) => {
    sobre.classList.remove('es-sobre');
    sobre = fila;
    fila.classList.add('es-sobre');
    if (animado && !quieto) animate(cursor, { transform: sitio(fila) }, { duration: 0.6, ease: EASE });
    else cursor.style.transform = sitio(fila);
  };

  ir(bono, false);
  caja.classList.add('es-viva');
  filas.forEach((f) => {
    hover(f, () => { ir(f); });
    f.addEventListener('focus', () => { if (f.matches(':focus-visible')) ir(f); });
    f.addEventListener('blur', () => ir(bono));
  });
  caja.addEventListener('pointerleave', () => ir(bono));
  new ResizeObserver(() => ir(sobre, false)).observe(caja);
}

/* ── Rejilla y leyenda: señalar un plato marca su nombre, y al revés ── */
function catalogo() {
  if (!conRaton) return;
  const rej = $('.zoom__rejilla');
  const todos = $$('.zoom [data-p]');
  if (!rej || !todos.length) return;
  todos.forEach((el) => hover(el, () => {
    rej.classList.add('hay-sobre');
    todos.forEach((x) => x.classList.toggle('es-sobre', x.dataset.p === el.dataset.p));
    return () => { rej.classList.remove('hay-sobre'); todos.forEach((x) => x.classList.remove('es-sobre')); };
  }));
}

/* ── Proceso: el número del paso por el que vas se marca en amarillo ── */
function pasos() {
  const lista = $('[data-pasos]');
  if (!lista) return;
  const items = $$('li', lista);
  let actual = -2;
  scroll(() => {
    const linea = innerHeight * 0.58;
    let i = -1;
    items.forEach((li, k) => { if (li.getBoundingClientRect().top <= linea) i = k; });
    if (i >= 0 && items[items.length - 1].getBoundingClientRect().bottom < innerHeight * 0.2) i = items.length - 1;
    if (i === actual) return;
    actual = i;
    items.forEach((li, k) => li.classList.toggle('is-on', k === i));
  });
}

/* ── Titulares por líneas con máscara + bloques amarillos que barren ── */
function partir(el: HTMLElement): HTMLElement[] {
  const palabras: HTMLElement[] = [];
  const recorre = (nodo: Node) => {
    Array.from(nodo.childNodes).forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        (n.textContent || '').split(/(\s+)/).forEach((trozo) => {
          if (!trozo) return;
          if (/^\s+$/.test(trozo)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'w';
          const i = document.createElement('span'); i.className = 'w__i'; i.textContent = trozo;
          w.appendChild(i); frag.appendChild(w); palabras.push(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !(n as HTMLElement).matches('i, br, svg')) recorre(n);
    });
  };
  recorre(el);
  return palabras;
}

function titulares() {
  const listos = (document as any).fonts?.ready || Promise.resolve();
  Promise.race([listos, new Promise((r) => setTimeout(r, 900))]).then(() => {
    $$('[data-lineas]').forEach((el) => {
      const palabras = partir(el);
      const dentro = palabras.map((w) => w.firstElementChild as HTMLElement);
      const bloques = $$('.am > i', el);
      dentro.forEach((d) => (d.style.transform = 'translateY(128%)'));
      bloques.forEach((b) => (b.style.clipPath = 'inset(0 100% 0 0)'));

      inView(el, () => {
        // Agrupa las palabras por línea (misma altura en pantalla).
        const tops: number[] = [];
        const linea = palabras.map((w) => {
          const t = Math.round(w.getBoundingClientRect().top);
          let k = tops.findIndex((x) => Math.abs(x - t) < 6);
          if (k < 0) { tops.push(t); k = tops.length - 1; }
          return k;
        });
        const paso = Math.min(0.1, 0.42 / Math.max(1, tops.length - 1));
        dentro.forEach((d, i) => {
          animate(d, { transform: ['translateY(128%)', 'translateY(0%)'] }, { duration: 1, ease: EASE, delay: linea[i] * paso });
        });
        bloques.forEach((b, i) => {
          animate(b, { clipPath: ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'] }, { duration: 0.8, ease: EASE, delay: 0.45 + (tops.length - 1) * paso + i * 0.1 });
        });
      }, { margin: '0px 0px -14% 0px', amount: 0.3 });
    });
  });
}

/* ── Filetes que se trazan y campos de color que entran barriendo ── */
function trazos() {
  // Cruz de «por qué»: el filete horizontal y el vertical se dibujan.
  const cruz = $('[data-cruz]');
  if (cruz) {
    const h = $('.cruz__h', cruz); const v = $('.cruz__v', cruz);
    if (h) h.style.transform = 'scaleX(0)';
    if (v) v.style.transform = 'scaleY(0)';
    inView(cruz, () => {
      if (h) animate(h, { transform: ['scaleX(0)', 'scaleX(1)'] }, { duration: 1.2, ease: EASE });
      if (v) animate(v, { transform: ['scaleY(0)', 'scaleY(1)'] }, { duration: 1.2, ease: EASE, delay: 0.15 });
    }, { amount: 0.35 });
  }
  // El campo amarillo de las reseñas entra barriendo de izquierda a derecha.
  $$('[data-barre]').forEach((sec) => {
    const f = $('.resenas__f', sec);
    if (!f) return;
    f.style.clipPath = 'inset(0 100% 0 0)';
    // Se observa el título, no la sección: las reseñas llegan después y la alargan.
    inView($('h2', sec) || sec, () => { animate(f, { clipPath: ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'] }, { duration: 1.1, ease: EASE }); }, { amount: 0.3 });
  });
}

/* ── Cierre: la tira de platos corre en horizontal con el scroll ── */
function tira() {
  const caja = $('[data-tira]');
  const fila = caja && $('.tira__c', caja);
  if (!caja || !fila) return;
  let max = 0;
  const mide = () => { max = Math.max(0, fila.scrollWidth - caja.clientWidth); };
  mide();
  new ResizeObserver(mide).observe(caja);
  // El avance se lee de la posición real en pantalla en cada paso: la página
  // cambia de alto cuando llegan las reseñas y nada puede quedarse con medidas viejas.
  scroll(() => {
    const p = entre((innerHeight - caja.getBoundingClientRect().top) / innerHeight);
    fila.style.transform = `translate3d(${(-p * Math.min(max, innerHeight * 1.3)).toFixed(1)}px, 0, 0)`;
  });
}

/* ── La rejilla de platos que hace zoom ── */
function zoom() {
  const sec = $('.zoom');
  const via = $('.zoom__via');
  const pin = $('.zoom__pin');
  const marco = $('.zoom__marco');
  const rej = $('.zoom__rejilla');
  const ley = $('.zoom__leyenda');
  const ficha = $('.zoom__ficha');
  if (!sec || !via || !pin || !marco || !rej) return;
  sec.classList.add('zoom--vivo');

  type Casilla = { el: HTMLElement; dx: number; dy: number; a: number };
  let k = 1; let tx0 = 0; let ty0 = 0; let casillas: Casilla[] = []; let tomas: HTMLElement[] = [];
  let ultimo = -1;

  const mide = () => {
    const movil = esMovil();
    const cols = movil ? 2 : 4; const filas = 3;
    rej.style.setProperty('--k', '1');
    rej.style.transform = 'none';
    marco.style.height = '';
    const W = marco.clientWidth;
    const g = parseFloat(getComputedStyle(rej).columnGap) || 0;
    const c = (W - (cols - 1) * g) / cols;
    const H = filas * c + (filas - 1) * g;
    marco.style.height = `${H}px`;
    pin.style.setProperty('--alto', `${H}px`);
    pin.style.setProperty('--arriba', `${marco.offsetTop}px`);

    const pw = pin.clientWidth; const ph = pin.clientHeight;
    const mx = marco.offsetLeft; const my = marco.offsetTop;
    const cs = getComputedStyle(pin);
    const pt = parseFloat(cs.paddingTop) || 0; const pr = parseFloat(cs.paddingRight) || 0;
    // Tamaño y sitio del plato al empezar.
    let S: number; let ix: number; let iy: number;
    if (movil) {
      S = Math.min(pw - pr - 0, (ph - pt) * 0.62);
      ix = (pw - pr - S) / 2;
      iy = pt + (ph - pt - S) / 2 - 24;
    } else {
      const zona = ((pw - pr - 9 * g) / 10) * 8 + 7 * g;   // las 8 columnas de la rejilla
      S = Math.min(ph - pt - 112, 760, zona);
      ix = mx + Math.max(0, (zona - S) / 2);
      iy = pt + (ph - pt - S) / 2;
    }
    k = Math.max(1.2, S / c);
    rej.style.setProperty('--k', String(k));
    rej.style.width = `${W * k}px`;

    const foco = $('.es-foco', rej);
    const fj = Number(foco?.dataset.c || 1); const fi = Number(foco?.dataset.f || 1);
    tx0 = ix - mx - fj * (S + g * k);
    ty0 = iy - my - fi * (S + g * k);

    casillas = $$('.zoom__c', rej).filter((el) => el.offsetParent !== null && el !== foco).map((el) => {
      const dx = Number(el.dataset.c) - fj; const dy = Number(el.dataset.f) - fi;
      const d = Math.hypot(dx, dy);
      return { el, dx, dy, a: 0.16 + (d - 1) * 0.11 + ((Number(el.dataset.c) * 3 + Number(el.dataset.f) * 5) % 4) * 0.012 };
    });
    tomas = ley ? $$('.zoom__toma', ley) : [];
    ultimo = -1;
  };

  const pinta = (p: number) => {
    if (Math.abs(p - ultimo) < 0.0004) return;
    ultimo = p;
    const e = suave(tramo(p, 0.03, 0.8));
    const s = Math.pow(k, -e);                 // 1 → 1/k, a ritmo constante para el ojo
    const f = (s - 1 / k) / (1 - 1 / k);       // 1 → 0: mantiene fijo el centro de la homotecia
    rej.style.transform = `translate3d(${(tx0 * f).toFixed(2)}px, ${(ty0 * f).toFixed(2)}px, 0) scale(${s.toFixed(5)})`;
    casillas.forEach((c) => {
      const r = sale(tramo(p, c.a, c.a + 0.34));
      if (r >= 1) { c.el.style.clipPath = 'none'; return; }
      const o = ((1 - r) * 100).toFixed(2);
      c.el.style.clipPath = `inset(${c.dy < 0 ? o : 0}% ${c.dx > 0 ? o : 0}% ${c.dy > 0 ? o : 0}% ${c.dx < 0 ? o : 0}%)`;
    });
    if (ficha) {
      const o = 1 - tramo(p, 0.05, 0.2);
      ficha.style.opacity = o.toFixed(3);
      ficha.style.transform = `translateY(${((1 - o) * -16).toFixed(1)}px)`;
    }
    tomas.forEach((t, i) => {
      const o = sale(tramo(p, 0.66 + i * 0.05, 0.84 + i * 0.05));
      t.style.opacity = o.toFixed(3);
      t.style.clipPath = `inset(0 ${((1 - o) * 100).toFixed(1)}% 0 0)`;
    });
  };

  mide();
  scroll(() => {
    const r = via.getBoundingClientRect();
    pinta(entre(-r.top / Math.max(1, r.height - pin.offsetHeight)));
  });

  // Al cambiar de anchura (no con el vaivén de la barra del móvil) se vuelve a medir.
  let ancho = innerWidth; let alto = innerHeight; let espera = 0;
  addEventListener('resize', () => {
    // En táctil la altura baila con la barra del navegador: solo cuenta la anchura.
    if (innerWidth === ancho && (tactil || innerHeight === alto)) return;
    ancho = innerWidth; alto = innerHeight;
    clearTimeout(espera);
    espera = window.setTimeout(() => {
      const p = ultimo;
      mide();
      pinta(p < 0 ? 0 : p);
    }, 120);
  });
  // Las fuentes y las imágenes pueden mover medio píxel la caja: se remide al cargar.
  addEventListener('load', () => { const p = ultimo; mide(); pinta(p < 0 ? 0 : p); });
}
