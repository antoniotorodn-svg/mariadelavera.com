// Propuesta 3 · Noche — el movimiento. Todo cuelga de `conMovimiento`: con
// «reducir movimiento» (o sin JavaScript) la página queda desplegada tal cual
// la deja el CSS, sin escenas clavadas.
import { gsap, ScrollTrigger, conMovimiento, scrollSuave, sinMovimiento } from '../gsap-base';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);
ScrollTrigger.config({ ignoreMobileResize: true });

const html = document.documentElement;
const raiz = document.querySelector<HTMLElement>('.d3')!;
const uno = <T extends HTMLElement = HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
const todos = <T extends HTMLElement = HTMLElement>(s: string) => Array.from(raiz.querySelectorAll<T>(s));

const lenis = scrollSuave({ lerp: 0.085 });

// La cabecera se vuelve opaca al dejar el primer pantallazo (también sin movimiento).
const cab = uno('.cab');
// La marca de la cabecera solo sale al dejar atrás el titular, que ya es el nombre.
const hero = uno('.hero');
const solida = () => {
  cab.classList.toggle('cab--solida', scrollY > 30);
  cab.classList.toggle('cab--inicio', scrollY < hero.offsetHeight * 0.5);
};
addEventListener('scroll', solida, { passive: true });
ScrollTrigger.addEventListener('refresh', solida); // al volver a medir, ScrollTrigger mueve el scroll un instante
solida();

// «Pedir cita» lleva al calendario con el título a la vista; con el iris
// activo, la sección empieza a oscuras, así que se salta hasta el final de la escena.
function irAReserva() {
  const fijo = uno('.sala__fijo');
  const banda = uno('.sala__banda');
  const cal = uno('.sala__cal');
  // Al final de la escena, el título queda a esta distancia por encima del calendario.
  const sobreCal = fijo.offsetHeight - banda.offsetTop;
  return Math.max(0, cal.getBoundingClientRect().top + scrollY - sobreCal - (innerWidth < 861 ? 84 : 104));
}
todos<HTMLAnchorElement>('a[href="#reservar"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    if (!raiz.classList.contains('d3--vivo')) return;
    e.preventDefault();
    e.stopPropagation(); // que Lenis no lo lleve al principio de la sección
    const y = irAReserva();
    if (lenis) lenis.scrollTo(y, { duration: 1.5 });
    else scrollTo({ top: y, behavior: 'smooth' });
    history.replaceState(null, '', '#reservar');
  }),
);

conMovimiento(({ movil }) => {
  // gsap.matchMedia también llama cuando solo se cumple «móvil»: con «reducir
  // movimiento» en un teléfono hay que salir aquí.
  if (sinMovimiento()) { html.classList.remove('d3-entra'); return; }
  raiz.classList.add('d3--vivo', movil ? 'd3--tactil' : 'd3--raton');

  /* ── Primer pantallazo: el titular entra renglón a renglón, el plato asoma ── */
  // El nombre y la frase de debajo se parten por separado: así cada máscara mide con su propio cuerpo de letra.
  SplitText.create(todos('.hero h1 > span'), {
    type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, aria: 'none',
    onSplit: (s) => gsap.from(s.lines, { yPercent: 112, duration: 1.7, ease: 'expo.out', stagger: 0.16, delay: 0.15 }),
  });
  gsap.from(todos('.hero [data-entra]'), { opacity: 0, y: 16, duration: 1.4, ease: 'power3.out', stagger: 0.14, delay: 0.75 });
  gsap.from(uno('.hero__plato .pl'), { opacity: 0, yPercent: 9, rotate: -16, scale: 1.05, duration: 3, ease: 'power3.out', delay: 0.25 });
  html.classList.remove('d3-entra');
  gsap.to(uno('.hero__plato'), {
    yPercent: movil ? -6 : -16, rotate: movil ? 10 : 26, ease: 'none',
    scrollTrigger: { trigger: uno('.hero'), start: 'top top', end: 'bottom top', scrub: true },
  });

  /* ── Cabecera: se retira al bajar y vuelve al subir ── */
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (s) => cab.classList.toggle('cab--fuera', s.direction === 1 && s.scroll() > 220),
  });

  /* ── El lema: las palabras se encienden una a una ── */
  const palabras = todos('.lema__w');
  gsap.timeline({ scrollTrigger: { trigger: uno('.lema'), start: 'top top', end: 'bottom bottom', scrub: movil ? true : 0.4 } })
    .fromTo(palabras, { opacity: 0.13 }, { opacity: 1, ease: 'none', duration: 1, stagger: 0.62 }, 0)
    .fromTo(uno('.lema__firma'), { opacity: 0 }, { opacity: 1, ease: 'none', duration: 1.2 }, '>-0.2')
    .to({}, { duration: 1.4 }); // un respiro con la frase encendida

  /* ── Profundidad: cada plato a su distancia ── */
  todos('.flota').forEach((caja) => {
    const p = parseFloat(caja.dataset.prof || '0') * (movil ? 0.45 : 1);
    const pl = caja.querySelector<HTMLElement>('.pl');
    if (!pl || !p) return;
    gsap.fromTo(pl, { y: () => p * innerHeight * 0.5 }, {
      y: () => -p * innerHeight * 0.5, ease: 'none',
      scrollTrigger: { trigger: caja, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
    });
  });
  // La luz de cada mesa se enciende al llegar a ella.
  todos('.flota[data-luz]').forEach((caja) => {
    gsap.fromTo(caja.querySelector('img'), { opacity: 0.06, scale: 1.1 }, {
      opacity: 1, scale: 1, ease: 'power1.out',
      scrollTrigger: { trigger: caja, start: 'top 96%', end: 'top 42%', scrub: true },
    });
  });

  /* ── El iris: la luz sale del plato y abre la sala de la reserva ── */
  const escena = uno('.sala__escena');
  const fijo = uno('.sala__fijo');
  const luz = uno('.sala__luz');
  const platoSala = uno('.sala__plato');
  const centro = () => {
    const w = fijo.clientWidth, h = fijo.clientHeight;
    const cx = platoSala.offsetLeft, cy = platoSala.offsetTop; // el plato va centrado con translate: -50% -50%
    return { cx, cy, r0: platoSala.offsetWidth * 0.3, r1: Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) + 12 };
  };
  const circulo = (fin: boolean) => () => { const c = centro(); return `circle(${fin ? c.r1 : c.r0}px at ${c.cx}px ${c.cy}px)`; };
  gsap.fromTo(platoSala.querySelector('img'), { opacity: 0, scale: 0.82 }, {
    opacity: 1, scale: 1, ease: 'power2.out',
    scrollTrigger: { trigger: escena, start: 'top 85%', end: 'top 8%', scrub: true },
  });
  const tituloSala = SplitText.create(uno('.sala__banda h2'), { type: 'lines', mask: 'lines', linesClass: 'ln', aria: 'none' });
  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: escena, start: 'top top', end: 'bottom bottom', scrub: movil ? true : 0.3, invalidateOnRefresh: true },
  })
    .fromTo(luz, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.012 }, 0) // hasta que el plato está encendido, la luz no asoma por detrás
    .fromTo(luz, { clipPath: circulo(false) }, { clipPath: circulo(true), duration: 0.6, ease: 'power1.in' }, 0.03)
    .fromTo(platoSala.querySelector('.pl'), { rotate: -10 }, { rotate: 26, duration: 1 }, 0)
    .fromTo(platoSala, { scale: 1 }, { scale: 0.9, duration: 0.4, ease: 'power1.inOut' }, 0.42)
    .from(tituloSala.lines, { yPercent: 110, duration: 0.26, stagger: 0.05, ease: 'power3.out' }, 0.56)
    .from(uno('.sala__banda p'), { opacity: 0, y: 14, duration: 0.2, ease: 'power2.out' }, 0.68);

  /* ── La frase de los pacientes: los renglones se deslizan en sentidos opuestos ── */
  SplitText.create(uno('.voces__frase'), {
    type: 'lines', linesClass: 'fl', autoSplit: true,
    onSplit: (s) => gsap.fromTo(s.lines, { xPercent: (i) => (i % 2 ? 7 : movil ? 0 : -4) }, {
      xPercent: (i) => (i % 2 ? -3 : movil ? 3 : 3), ease: 'none', stagger: 0,
      scrollTrigger: { trigger: uno('.voces'), start: 'top bottom', end: 'bottom top', scrub: true },
    }),
  });

  /* ── El vídeo de María se descubre de abajo arriba, como un telón ── */
  gsap.fromTo(uno('.sobre__video .vm'), { clipPath: 'inset(100% 0% 0% 0%)' }, {
    clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out',
    scrollTrigger: { trigger: uno('.sobre__video'), start: 'top 96%', end: 'top 46%', scrub: true },
  });

  /* ── Material formativo: tira horizontal clavada (solo con ratón) ── */
  if (!movil) {
    const mat = uno('.mat');
    const visor = uno('.mat__visor');
    const pista = uno('.mat__pista');
    const recorrido = () => Math.max(0, pista.scrollWidth - visor.clientWidth);
    const medir = () => mat.style.setProperty('--rec', `${recorrido()}px`);
    medir();
    ScrollTrigger.addEventListener('refreshInit', medir);
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: mat, start: 'top top', end: 'bottom bottom', scrub: 0.3, invalidateOnRefresh: true },
    });
    tl.to(pista, { x: () => -recorrido(), duration: 1 }, 0).to(uno('.mat__avance i'), { scaleX: 1, duration: 1 }, 0);
    // El foco: el tema que cruza el centro se enciende; los demás quedan en penumbra.
    const temas = todos('.mat__tema').map((el) => ({ el, pon: gsap.quickSetter(el, 'opacity') as (v: number) => void }));
    const foco = () => {
      const medio = innerWidth * 0.42, ancho = innerWidth * 0.5;
      temas.forEach(({ el, pon }) => {
        const r = el.getBoundingClientRect();
        const d = Math.min(1, Math.abs(r.left + r.width / 2 - medio) / ancho);
        pon(1 - 0.74 * d * d);
      });
    };
    tl.eventCallback('onUpdate', foco);
    ScrollTrigger.addEventListener('refresh', foco);
    foco();
    return () => {
      ScrollTrigger.removeEventListener('refreshInit', medir);
      ScrollTrigger.removeEventListener('refresh', foco);
      temas.forEach(({ el }) => (el.style.opacity = ''));
      mat.style.removeProperty('--rec');
      raiz.classList.remove('d3--vivo', 'd3--tactil', 'd3--raton');
    };
  }

  return () => raiz.classList.remove('d3--vivo', 'd3--tactil', 'd3--raton');
});

// Las reseñas llegan después de cargar: al pintarse, todo lo de más abajo se vuelve a medir.
document.addEventListener('rs:lista', () => {
  lenis?.resize();
  ScrollTrigger.refresh();
});

// El calendario avisa de su altura al cargar y las preguntas se despliegan: cuando
// cambia el alto de la página, las escenas de más abajo se vuelven a medir.
let altoVisto = 0;
let espera = 0;
new ResizeObserver(() => {
  const alto = raiz.offsetHeight;
  if (Math.abs(alto - altoVisto) < 2) return;
  altoVisto = alto;
  clearTimeout(espera);
  espera = window.setTimeout(() => ScrollTrigger.refresh(), 220);
}).observe(raiz);

// Las tipografías cambian las medidas: se recalcula al terminar de cargarlas.
document.fonts?.ready.then(() => ScrollTrigger.refresh());
