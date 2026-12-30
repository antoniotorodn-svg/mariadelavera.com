// Propuesta 2 · «El plato». La escena clavada: el plato se sirve por sectores
// mientras pasan los tres pasos del proceso y, al llegar al plan, se reduce y
// vuela a su casilla del menú semanal. Todo va sincronizado con el scroll
// (nativo). Con «reducir movimiento» nada de esto se ejecuta y la página se ve
// desplegada (lo decide el CSS: sin la clase p2-mov en <html> no hay escena).
import { gsap, ScrollTrigger, conMovimiento } from '../gsap-base';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);
ScrollTrigger.config({ ignoreMobileResize: true });

// El guion en línea de la página pone p2-mov; aquí se avisa de que el módulo ha
// llegado (si no llega, a los 4 s la página vuelve sola a la versión desplegada).
(window as unknown as { __p2?: boolean }).__p2 = true;
const html = document.documentElement;
const mqMov = matchMedia('(prefers-reduced-motion: no-preference)');
mqMov.addEventListener('change', () => html.classList.toggle('p2-mov', mqMov.matches));

// ── Cabecera: una línea fina en cuanto se baja ─────────────────────────────
const cab = document.querySelector<HTMLElement>('.d2 .cab');
const fin = document.querySelector<HTMLElement>('.d2 .fin');
const titular = document.querySelector<HTMLElement>('.d2 .hero h1');
const zonaTitular = document.querySelector<HTMLElement>('.d2 .hero');
const alBajar = () => {
  if (!cab) return;
  cab.classList.toggle('is-baja', scrollY > 12);
  // El nombre de la cabecera solo sale cuando el titular (que es el nombre) ya no se ve:
  // o se ha ido por arriba, o se ha metido bajo el plato (móvil).
  if (titular && zonaTitular) {
    const tope = Math.max(cab.offsetHeight, zonaTitular.getBoundingClientRect().top);
    cab.classList.toggle('is-fuera', titular.getBoundingClientRect().bottom < tope + 8);
  }
  // Sobre el cierre (la mesa de noche) la cabecera se pone también de noche.
  if (fin) cab.classList.toggle('is-noche', fin.getBoundingClientRect().top + fin.offsetHeight * 0.06 < cab.offsetHeight);
};
addEventListener('scroll', alBajar, { passive: true });
alBajar();

// ── Menú semanal: al pasar por un plato (o tocarlo), se lee cuál es ────────
const pieDia = document.querySelector<HTMLElement>('.d2 [data-pie-dia]');
const pieNombre = document.querySelector<HTMLElement>('.d2 [data-pie-nombre]');
const celdas = Array.from(document.querySelectorAll<HTMLElement>('.d2 .celda'));
const porDefecto = celdas.find((c) => c.hasAttribute('data-vuelo')) ?? celdas[0];
function leer(c: HTMLElement | undefined) {
  if (!c || !pieDia || !pieNombre) return;
  pieDia.textContent = `${c.dataset.dia} · ${c.dataset.toma}`;
  pieNombre.textContent = (c.dataset.cambiado && c.dataset.nombre2) || c.dataset.nombre || '';
  celdas.forEach((x) => x.classList.toggle('is-leida', x === c));
}
celdas.forEach((c) => {
  c.addEventListener('pointerenter', () => leer(c));
  c.addEventListener('focus', () => leer(c));
  c.addEventListener('click', () => leer(c));
});
document.querySelector('.d2 .semana__rej')?.addEventListener('pointerleave', () => leer(porDefecto));

// ── Reseñas de Google: llegan después de cargar. Las cortas se marcan para ponerlas
// en la letra de titulares, y se recalculan las alturas de lo que viene detrás.
function marcarResenas(caja: ParentNode) {
  caja.querySelectorAll<HTMLElement>('.rs__item').forEach((li) => {
    const n = li.querySelector('.rs__texto')?.textContent?.trim().length ?? 0;
    li.dataset.largo = n <= 115 ? 'corta' : 'larga';
  });
}
marcarResenas(document); // por si ya estuvieran pintadas
document.addEventListener('rs:lista', (e) => {
  marcarResenas(e.target as HTMLElement);
  ScrollTrigger.refresh();
});

// Posición de un elemento dentro de `raiz` sin contar transformaciones (para
// que medir a mitad de animación dé siempre lo mismo).
function caja(el: HTMLElement, raiz: HTMLElement) {
  let x = 0, y = 0;
  let e: HTMLElement | null = el;
  while (e && e !== raiz) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent as HTMLElement | null; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

function escena(movil: boolean, estrecho: boolean) {
  const esc = document.querySelector<HTMLElement>('.d2 [data-esc]');
  const fija = esc?.querySelector<HTMLElement>('.esc__fija');
  if (!esc || !fija) return;
  const todos = (s: string) => Array.from(esc.querySelectorAll<HTMLElement>(s));
  const uno = (s: string) => esc.querySelector<HTMLElement>(s)!;

  const capaA = uno('.capa--a'), capaB = uno('.capa--b'), capaC = uno('.capa--c');
  const mesa = uno('.mesa'), sombra = uno('.mesa__sombra');
  // La sombra común espera a que esté la foto de entrada.
  const fotoA = capaA.querySelector('img');
  const conSombra = () => mesa.classList.add('is-ok');
  if (fotoA?.complete) conSombra(); else fotoA?.addEventListener('load', conSombra, { once: true });
  const heroTrozos = todos('.hero > *');
  const pasos = todos('.paso');
  const pies = todos('.mesa__pie span');
  const destino = uno('.celda[data-vuelo]');
  const platoGrande = capaC.querySelector<HTMLElement>('.p2pl')!;
  const platoDestino = destino.querySelector<HTMLElement>(':scope > .p2pl')!;
  const lista = todos('.celda');
  const otros = lista.filter((c) => c !== destino).map((c) => c.querySelector<HTMLElement>(':scope > .p2pl')!);
  // Las demás casillas salen en onda desde la del plato que llega (7 por fila).
  const iDestino = lista.indexOf(destino);
  const lejos = lista.filter((c) => c !== destino).map((c) => {
    const i = lista.indexOf(c);
    return Math.hypot((i % 7) - (iDestino % 7), Math.floor(i / 7) - Math.floor(iDestino / 7));
  });
  const rotulos = todos('.semana__tit, .semana__dia, .semana__toma');
  const pieSemana = uno('.semana__pie');
  const cambios = todos('.celda__cambio');

  // Del sitio del plato grande a su casilla: desplazamiento del centro y escala.
  const geo = { x: 0, y: 0, s: 1 };
  const medir = () => {
    const a = caja(platoGrande, fija), b = caja(platoDestino, fija);
    geo.x = b.x + b.w / 2 - (a.x + a.w / 2);
    geo.y = b.y + b.h / 2 - (a.y + a.h / 2);
    geo.s = b.w / a.w;
  };
  medir();
  ScrollTrigger.addEventListener('refreshInit', medir);

  gsap.set(otros, { autoAlpha: 0, scale: 0.55 });
  gsap.set([platoDestino, pieSemana, ...rotulos], { autoAlpha: 0 });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: esc, start: 'top top', end: 'bottom bottom', scrub: movil ? 0.35 : 0.7, invalidateOnRefresh: true },
  });

  // Servir: el plato que entra se destapa en tres porciones y el que sale se
  // retira por el mismo corte (las dos máscaras comparten ángulo).
  const servir = (entra: HTMLElement, sale: HTMLElement, t: number) => {
    for (let i = 0; i < 3; i++) {
      const hasta = i === 2 ? 360.5 : (i + 1) * 120;
      tl.to(entra, { '--a': hasta, duration: 0.5, ease: 'power2.inOut' }, t + i * 0.58)
        .to(sale, { '--o': hasta, duration: 0.5, ease: 'power2.inOut' }, '<');
    }
  };
  const entraPaso = (i: number, t: number) => {
    const p = pasos[i];
    tl.set(p, { opacity: 1 }, t)
      .fromTo(p.querySelector('.paso__n'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out' }, t)
      .fromTo(p.querySelector('h3 > span'), { yPercent: 108 }, { yPercent: 0, duration: 0.5, ease: 'power3.out' }, t + 0.05)
      .fromTo(p.querySelector('p'), { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, t + 0.25);
  };
  const salePaso = (i: number, t: number) => tl.to(pasos[i], { opacity: 0, y: -26, duration: 0.4, ease: 'power1.in' }, t);
  const cambiaPie = (de: number, a: number, t: number) =>
    tl.to(pies[de], { autoAlpha: 0, duration: 0.2 }, t).fromTo(pies[a], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, t + 0.2);

  // 0 → 1 · Sale el texto de entrada, se sirve el desayuno, entra «Primera consulta».
  let tPaso1 = 1.1;
  if (estrecho) {
    // En móvil el texto de entrada no se desvanece: sube con el dedo, a su paso
    // (1 px por px de scroll), y se mete por debajo del plato, que sigue clavado.
    const hero = uno('.hero');
    const visibles = heroTrozos.filter((e) => e.offsetParent !== null);
    const ultimo = visibles[visibles.length - 1];
    const recorrido = () => ultimo.offsetTop + ultimo.offsetHeight - hero.offsetTop + 28;
    gsap.to(visibles, {
      y: () => -recorrido(), ease: 'none',
      scrollTrigger: { trigger: esc, start: 'top top', end: () => `+=${recorrido()}`, scrub: true, invalidateOnRefresh: true },
    });
    const pxPorUnidad = (esc.offsetHeight - window.innerHeight) / 10;
    tPaso1 = gsap.utils.clamp(1.1, 2.3, recorrido() / pxPorUnidad + 0.05);
    tl.set(visibles, { autoAlpha: 0 }, tPaso1);
  } else {
    tl.to(heroTrozos, { y: -28, autoAlpha: 0, duration: 0.5, stagger: { each: 0.05, from: 'end' }, ease: 'power1.in' }, 0.2)
      // el titular se ha desvanecido sin moverse de sitio: se avisa a la cabecera
      .set(html, { attr: { 'data-p2-hero': 'fuera' } }, 0.8);
  }
  servir(capaB, capaA, 0.6);
  cambiaPie(0, 1, 1.25);
  entraPaso(0, tPaso1);

  // 1 → 2 · Se sirve la comida, entra «Tu plan en 24-72h». La semana se acerca ya
  // a su sitio (todavía sin verse) para que sus fotos vayan llegando.
  tl.set('.d2 .semana', { '--lejos': '0px' }, 2.4);
  salePaso(0, 3.1);
  servir(capaC, capaB, 3.2);
  cambiaPie(1, 2, 3.85);
  entraPaso(1, 3.6);

  // El plato se reduce y vuela a su casilla; el resto de la semana se pone en la mesa.
  tl.to(pies[2], { autoAlpha: 0, duration: 0.2 }, 5.35)
    .set('.d2 .semana', { autoAlpha: 1 }, 5.4)
    .to([sombra, capaC], { x: () => geo.x, y: () => geo.y, scale: () => geo.s, duration: 1.2, ease: 'power2.inOut' }, 5.4)
    .to(rotulos, { autoAlpha: 1, duration: 0.4, stagger: 0.03 }, 5.9)
    .to(otros, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power3.out', stagger: (i: number) => lejos[i] * 0.12 }, 6.0)
    .set(platoDestino, { autoAlpha: 1 }, 6.6)
    .set([sombra, capaC], { autoAlpha: 0 }, 6.6)
    .to(pieSemana, { autoAlpha: 1, duration: 0.3 }, 6.8);

  // 2 → 3 · «Revisiones cada 21 días»: el plan se ajusta y tres platos cambian.
  salePaso(1, 7.6);
  entraPaso(2, 7.9);
  cambios.forEach((c, i) => {
    const celda = c.parentElement as HTMLElement;
    const t = 8.2 + i * 0.3;
    tl.to(c, { '--a': 360.5, duration: 0.6, ease: 'power2.inOut' }, t)
      .set(celda, { attr: { 'data-cambiado': '1' } }, t + 0.3)
      .set(celda.querySelector(':scope > .p2pl'), { autoAlpha: 0 }, t + 0.6);
  });
  tl.to({}, { duration: 0.55 }, 9.45);

  return () => ScrollTrigger.removeEventListener('refreshInit', medir);
}

function resto(movil: boolean) {
  // El lema entra por líneas, una sola vez.
  if (document.querySelector('.d2 .lema__t')) {
    SplitText.create('.d2 .lema__t', {
      type: 'lines', mask: 'lines', autoSplit: true,
      onSplit: (s) => gsap.from(s.lines, {
        yPercent: 106, duration: 1.1, ease: 'expo.out', stagger: 0.09,
        scrollTrigger: { trigger: '.d2 .lema', start: 'top 70%', once: true },
      }),
    });
  }
  // Platos con algo de profundidad: se mueven a otro ritmo que el texto.
  gsap.utils.toArray<HTMLElement>('.d2 [data-fondo]').forEach((el) => {
    const v = Number(el.dataset.fondo) * (movil ? 0.5 : 1);
    gsap.fromTo(el, { yPercent: v }, {
      yPercent: -v, ease: 'none',
      scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

conMovimiento(({ movil }) => {
  // gsap.matchMedia llama a esta función en cuanto se cumple UNA de sus dos
  // condiciones (movimiento aceptado, o pantalla de móvil): en un móvil con
  // «reducir movimiento» también entraría. Aquí no se anima nada en ese caso.
  if (!mqMov.matches) return;
  // En pantallas muy bajas (móvil tumbado) no cabe la escena: se queda desplegada.
  const mm = gsap.matchMedia();
  mm.add({ alto: '(min-height: 521px)', estrecho: '(max-width: 860px)' }, (c) => {
    if (c.conditions?.alto) return escena(movil, !!c.conditions?.estrecho);
  });
  resto(movil);
  return () => mm.revert();
});

document.fonts?.ready.then(() => ScrollTrigger.refresh());
