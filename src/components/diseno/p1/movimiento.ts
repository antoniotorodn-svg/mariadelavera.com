// Movimiento de la propuesta 1 («La carta»): GSAP + ScrollTrigger + SplitText,
// con el scroll suave de Lenis en escritorio. Todo va dentro de conMovimiento():
// con «reducir movimiento» no corre nada y la página queda quieta y completa.
import { gsap, ScrollTrigger, conMovimiento, scrollSuave } from '../gsap-base';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

const raiz = document.documentElement;
const uno = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const todos = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

scrollSuave({ lerp: 0.095 });

// El nombre ya es el titular: en la cabecera solo aparece al dejar atrás el titular
// (arriba dice el oficio). Es un cambio de estado, así que va también sin movimiento.
const titular = uno('.hero__h1');
if (titular && 'IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => raiz.classList.toggle('d1-pasado', !e.isIntersecting), { rootMargin: '-68px 0px 0px 0px' }).observe(titular);
}

// Las reseñas llegan después de cargar (las pinta su componente): al llegar, la
// sección cambia de composición y hay que volver a medir. Va también sin movimiento.
const cajaResenas = uno('[data-rs]');
const hayResenas = () => !!cajaResenas?.dataset.rsN;
const alLlegarResenas = (f: () => void) => { if (hayResenas()) f(); else document.addEventListener('rs:lista', f, { once: true }); };
alLlegarResenas(() => {
  uno('.voz')?.classList.add('con-resenas');
  requestAnimationFrame(() => ScrollTrigger.refresh());
});

// SplitText necesita la tipografía ya cargada para partir bien las líneas.
const fuentes = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1400))]);

fuentes.then(() => {
  conMovimiento(({ movil }) => {
    const limpiar: Array<() => void> = [];

    // ── Si la página cambia de alto después de cargar (llegan las reseñas, se abre una
    //    pregunta, crece el calendario), ScrollTrigger vuelve a medir: así nada que espere
    //    a su disparador se queda sin entrar ──
    const principal = uno('main');
    if (principal && 'ResizeObserver' in window) {
      let alto = principal.offsetHeight, espera = 0;
      const vigia = new ResizeObserver(() => {
        clearTimeout(espera);
        espera = window.setTimeout(() => { const h = principal.offsetHeight; if (Math.abs(h - alto) > 2) { alto = h; ScrollTrigger.refresh(); } }, 220);
      });
      vigia.observe(principal);
      limpiar.push(() => { vigia.disconnect(); clearTimeout(espera); });
    }

    // ── Cabecera: se retira al bajar y vuelve al subir ──
    const cab = uno('[data-cab]');
    if (cab) {
      ScrollTrigger.create({
        start: 0, end: 'max',
        onUpdate: (s) => cab.classList.toggle('se-va', s.direction === 1 && s.scroll() > 260),
      });
      limpiar.push(() => cab.classList.remove('se-va'));
    }

    // ── Primer pantallazo: el titular entra línea a línea y el plato llega girando ──
    const h1 = uno('.hero__nombre');
    const giroHero = uno('.hero__plato .pl__giro');
    if (h1 && giroHero) {
      const partes = SplitText.create(h1, { type: 'lines', mask: 'lines', linesClass: 'ln', aria: 'none' });
      const entrada = gsap.timeline({ defaults: { ease: 'expo.out' } });
      entrada
        .set(['.hero__h1', '.hero__plato'], { opacity: 1 })
        .from(partes.lines, { yPercent: 142, duration: 1.3, stagger: 0.11 }, 0.05)
        .from('.hero__plato', { xPercent: 26, duration: 1.9 }, 0)
        .from('.hero__plato .pl__giro img', { rotation: -42, duration: 2.1 }, 0)
        .from('.hero__plato .pl__sombra', { opacity: 0, duration: 1.2, ease: 'power2.out' }, 0.5)
        .fromTo('.hero [data-h]', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.08 }, 0.55);
      raiz.classList.remove('d1-mov');

      // …y sigue girando despacio mientras se baja
      gsap.to(giroHero, { rotation: movil ? 55 : 75, ease: 'none', scrollTrigger: { trigger: '.hero', start: 0, end: 'bottom top', scrub: movil ? true : 0.5 } });
      if (!movil) gsap.to('.hero__plato .pl', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 0, end: 'bottom top', scrub: true } });
    } else raiz.classList.remove('d1-mov');

    // ── Titulares: cada uno entra por líneas, enmascarado, al llegar ──
    // (sin `once`: un disparador que se borra a sí mismo mientras se crean los demás
    //  rompe ScrollTrigger si la página se recarga a media altura; el toggleActions
    //  por defecto ya lo reproduce una sola vez)
    todos('.d1 [data-lineas]').forEach((el) => {
      if (el.closest('.proc')) return;   // el del proceso tiene su propia entrada
      SplitText.create(el, {
        type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true,
        onSplit: (s) => gsap.from(s.lines, { yPercent: 142, duration: 1.15, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: el, start: 'top 90%' } }),
      });
    });

    // ── El proceso ──
    const proc = uno('.proc');
    const pasos = todos('.proc .paso');
    const cabeFijo = !movil && innerHeight >= 620;
    if (proc && pasos.length === 3 && cabeFijo) {
      capituloFijo(proc, pasos);
      limpiar.push(() => proc.classList.remove('es-fijo'));
    } else if (proc) {
      // En móvil no se clava nada: cada plato se abre desde el centro al llegar.
      const tit = uno('.proc__h2', proc);
      if (tit) SplitText.create(tit, { type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, onSplit: (s) => gsap.from(s.lines, { yPercent: 142, duration: 1.1, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: tit, start: 'top 90%' } }) });
      pasos.forEach((paso) => {
        const giro = uno('.pl__giro', paso), img = uno('.pl__giro img', paso), num = uno('.paso__n span', paso);
        const tl = gsap.timeline({ scrollTrigger: { trigger: paso, start: 'top 78%' } });
        if (num) tl.from(num, { yPercent: 100, duration: 1.2, ease: 'expo.out' }, 0);
        if (giro) tl.fromTo(giro, { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(50.5% at 50% 50%)', duration: 1.3, ease: 'expo.inOut', clearProps: 'clipPath' }, 0.05);
        if (img) tl.from(img, { scale: 1.3, duration: 1.7, ease: 'expo.out' }, 0.05);
        tl.from(uno('.pl__sombra', paso), { opacity: 0, duration: 0.9 }, 0.8);
        if (giro) gsap.fromTo(giro, { rotation: -14 }, { rotation: 22, ease: 'none', scrollTrigger: { trigger: paso, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    }

    // ── La frase: las palabras se van encendiendo al paso del scroll ──
    const frase = uno('.voz__frase');
    if (frase) {
      const p = SplitText.create(frase, { type: 'words', aria: 'none' });
      gsap.fromTo(p.words, { opacity: 0.14 }, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: frase, start: 'top 82%', end: 'bottom 52%', scrub: movil ? true : 0.4 } });
    }

    // ── Las reseñas entran de una en una (cuando existan: no dependen del arranque) ──
    alLlegarResenas(() => {
      const cartas = todos('.voz .rs__item');
      if (cartas.length) gsap.from(cartas, { opacity: 0, y: 22, duration: 0.9, ease: 'power3.out', stagger: 0.07, scrollTrigger: { trigger: '.voz .rs', start: 'top 86%' } });
    });

    // ── El vídeo de María se descubre con una cortina, de arriba abajo ──
    const video = uno('.sobre__video .vm');
    if (video) gsap.fromTo(video, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: video, start: 'top 86%' } });

    // ── La carta: los puntos corren hasta el precio ──
    todos('.carta .fila').forEach((fila) => {
      const puntos = uno('.fila__p', fila), precio = uno('.fila__e', fila);
      const tl = gsap.timeline({ scrollTrigger: { trigger: fila, start: 'top 88%' } });
      if (puntos) tl.fromTo(puntos, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.3, ease: 'expo.out', clearProps: 'clipPath' }, 0);
      if (precio) tl.from(precio, { opacity: 0, x: -16, duration: 0.8, ease: 'power3.out' }, 0.3);
    });

    // ── Platos que asoman por el borde: giran con el scroll ──
    ([['.porque', -1], ['.fin', 1]] as const).forEach(([sel, lado]) => {
      const sec = uno(sel), giro = sec && uno('.pl__giro', sec), caja = sec && uno(`${sel}__plato`, sec);
      if (!sec || !giro || !caja) return;
      gsap.fromTo(giro, { rotation: -38 * lado }, { rotation: 34 * lado, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: movil ? true : 0.5 } });
      gsap.from(caja, { xPercent: 34 * lado, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 25%', scrub: movil ? true : 0.5 } });
    });

    // ── El cierre, igual que el capítulo verde: un panel que se ensancha hasta ir a sangre ──
    if (!movil) gsap.fromTo('.fin', { clipPath: 'inset(0% 8% 0% 8%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.fin', start: 'top bottom', end: 'top 50%', scrub: true } });

    // ── El mapa se descubre con una cortina ──
    const mapa = uno('.donde__mapa');
    if (mapa) {
      gsap.timeline({ scrollTrigger: { trigger: mapa, start: 'top 82%' } })
        .fromTo(mapa, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.5, ease: 'expo.inOut', clearProps: 'clipPath' }, 0)
        .from('.donde__mapa iframe', { scale: 1.18, duration: 1.9, ease: 'expo.out' }, 0);
    }

    // ── El índice: una foto de plato acompaña al cursor ──
    if (!movil && matchMedia('(hover: hover) and (pointer: fine)').matches) limpiar.push(fotoAlCursor());

    return () => limpiar.forEach((f) => f());
  });
});

/** «El proceso» como capítulo fijo: la sección se clava y, al bajar, cambian a la
 *  vez el número romano, el título, el texto y el plato (que se abre en círculo
 *  desde el centro sobre el anterior). */
function capituloFijo(proc: HTMLElement, pasos: HTMLElement[]) {
  proc.classList.add('es-fijo');
  const marcas = todos('.proc__marcas span', proc);
  const titulo = uno('.proc__h2', proc);
  const piezas = pasos.map((paso) => {
    const h3 = uno('h3', paso)!, p = uno('.paso__txt p', paso)!;
    // (aria 'none' en el párrafo: así los lectores de pantalla lo siguen leyendo entero)
    const t1 = SplitText.create(h3, { type: 'lines', mask: 'lines', linesClass: 'ln' });
    const t2 = SplitText.create(p, { type: 'lines', mask: 'lines', linesClass: 'ln', aria: 'none' });
    return {
      num: uno('.paso__n span', paso)!, lineas: [...t1.lines, ...t2.lines] as HTMLElement[], pie: uno('figcaption', paso)!,
      figura: uno('.paso__plato', paso)!, plato: uno('.pl', paso)!, giro: uno('.pl__giro', paso)!, img: uno('.pl__giro img', paso)!, sombra: uno('.pl__sombra', paso)!,
    };
  });
  const CERRADO = 'circle(0% at 50% 50%)', ABIERTO = 'circle(50.5% at 50% 50%)';

  // Estado de partida: el paso I a la vista, los otros dos recogidos.
  piezas.forEach((z, i) => {
    gsap.set(z.figura, { zIndex: i === 0 ? 2 : 1 });
    if (i === 0) return;
    gsap.set([z.num, ...z.lineas], { yPercent: 148 });
    gsap.set(z.pie, { opacity: 0 });
    gsap.set(z.giro, { clipPath: CERRADO });
    gsap.set(z.sombra, { opacity: 0 });
  });

  let actual = 0, capa = 2, cambio: gsap.core.Timeline | null = null;
  const ir = (n: number) => {
    if (n === actual) return;
    cambio?.progress(1);                       // si venía otro cambio a medias, se da por hecho
    const de = piezas[actual], a = piezas[n], dir = n > actual ? 1 : -1;
    marcas.forEach((m, i) => m.classList.toggle('es-actual', i === n));
    actual = n;
    gsap.set(a.figura, { zIndex: ++capa });
    cambio = gsap.timeline({ defaults: { overwrite: 'auto' } })
      // sale el texto del paso anterior…
      .to([de.num, ...de.lineas], { yPercent: -148 * dir, duration: 0.62, ease: 'power3.in', stagger: 0.022 }, 0)
      .to(de.pie, { opacity: 0, duration: 0.3 }, 0)
      // …el plato nuevo se abre desde el centro sobre el anterior, que se aleja un poco…
      .fromTo(a.giro, { clipPath: CERRADO }, { clipPath: ABIERTO, duration: 1.25, ease: 'expo.inOut' }, 0)
      .fromTo(a.img, { scale: 1.32 }, { scale: 1, duration: 1.7, ease: 'expo.out' }, 0.1)
      .to(de.plato, { scale: 0.94, duration: 1.25, ease: 'expo.inOut' }, 0)
      .to(de.sombra, { opacity: 0, duration: 0.5 }, 0.7)
      .fromTo(a.sombra, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.75)
      .set(de.giro, { clipPath: CERRADO }, 1.3)
      .set(de.plato, { scale: 1 }, 1.3)
      // …y entra el texto del nuevo, línea a línea
      .fromTo([a.num, ...a.lineas], { yPercent: 148 * dir }, { yPercent: 0, duration: 1.05, ease: 'expo.out', stagger: 0.045 }, 0.5)
      .fromTo(a.pie, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power1.out' }, 1);
  };

  // La página verde llega como un panel con márgenes y se ensancha hasta ocupar la pantalla
  gsap.fromTo(proc, { '--rec': '9%' }, { '--rec': '0%', ease: 'none', scrollTrigger: { trigger: proc, start: 'top bottom', end: 'top 46%', scrub: true } });

  // Entrada del capítulo (una vez), cuando ya está a sangre
  const z0 = piezas[0];
  const llegada = gsap.timeline({ scrollTrigger: { trigger: proc, start: 'top 42%' } })
    .from([z0.num, ...z0.lineas], { yPercent: 148, duration: 1.2, ease: 'expo.out', stagger: 0.05 }, 0)
    .fromTo(z0.giro, { clipPath: CERRADO }, { clipPath: ABIERTO, duration: 1.4, ease: 'expo.inOut' }, 0)
    .from(z0.img, { scale: 1.32, duration: 1.9, ease: 'expo.out' }, 0.1)
    .from(z0.sombra, { opacity: 0, duration: 0.7 }, 0.9)
    .from(z0.pie, { opacity: 0, duration: 0.6 }, 1)
    .from(marcas, { opacity: 0, duration: 0.7, stagger: 0.08 }, 0.35);
  if (titulo) {
    const t = SplitText.create(titulo, { type: 'lines', mask: 'lines', linesClass: 'ln' });
    llegada.from(t.lines, { yPercent: 148, duration: 1.1, ease: 'expo.out' }, 0);
  }

  ScrollTrigger.create({
    trigger: proc, start: 'top top', end: '+=230%', pin: true, anticipatePin: 1,
    onUpdate: (s) => {
      llegada.progress() < 1 && s.progress > 0.02 && llegada.progress(1);
      ir(Math.min(2, Math.floor(s.progress * 3)));
    },
  });
  // Mientras el capítulo está en pantalla, los platos giran despacio con el scroll y avanza la regla
  gsap.fromTo(piezas.map((z) => z.giro), { rotation: -24 }, { rotation: 96, ease: 'none', scrollTrigger: { trigger: proc, start: 'top bottom', end: () => `+=${innerHeight * 4.3}`, scrub: 0.5 } });
  gsap.to('.proc__avance', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: proc, start: 'top top', end: '+=230%', scrub: true } });
}

/** Una foto pequeña de un plato sigue al cursor sobre el índice del material. */
function fotoAlCursor() {
  const lista = uno('.indice__lista'), flota = uno('.flota');
  if (!lista || !flota) return () => {};
  const platos = todos('.pl', flota);
  const moverX = gsap.quickTo(flota, 'x', { duration: 0.55, ease: 'power3.out' });
  const moverY = gsap.quickTo(flota, 'y', { duration: 0.55, ease: 'power3.out' });
  const ladear = gsap.quickTo(flota, 'rotation', { duration: 0.8, ease: 'power3.out' });
  let cargadas = false, dentro = false, ultX = 0;
  const cargar = () => {
    if (cargadas) return; cargadas = true;
    todos<HTMLImageElement>('img[data-src]', flota).forEach((i) => { i.src = i.dataset.src!; });
  };
  gsap.set(flota, { '--r': '0%', '--s': 0, xPercent: 12, yPercent: -62 });
  const mover = (e: PointerEvent) => {
    if (!dentro) { gsap.set(flota, { x: e.clientX, y: e.clientY }); ultX = e.clientX; }
    moverX(e.clientX); moverY(e.clientY);
    ladear(gsap.utils.clamp(-14, 14, (e.clientX - ultX) * 0.9)); ultX = e.clientX;
  };
  const entrar = (e: PointerEvent) => {
    cargar(); mover(e); dentro = true;
    gsap.to(flota, { autoAlpha: 1, '--r': '50.5%', '--s': 1, duration: 0.6, ease: 'expo.out', overwrite: 'auto' });
  };
  const salir = () => {
    dentro = false;
    gsap.to(flota, { '--r': '0%', '--s': 0, duration: 0.35, ease: 'power3.in', overwrite: 'auto', onComplete: () => gsap.set(flota, { autoAlpha: 0 }) });
  };
  const sobre = (e: Event) => {
    const li = (e.target as HTMLElement).closest<HTMLElement>('li[data-foto]');
    if (!li) return;
    const n = Number(li.dataset.foto);
    platos.forEach((p, i) => p.classList.toggle('es-esta', i === n));
  };
  lista.addEventListener('pointerenter', entrar);
  lista.addEventListener('pointermove', mover);
  lista.addEventListener('pointerleave', salir);
  lista.addEventListener('pointerover', sobre);
  const alScroll = () => { if (dentro && !lista.matches(':hover')) salir(); };
  addEventListener('scroll', alScroll, { passive: true });
  return () => {
    lista.removeEventListener('pointerenter', entrar); lista.removeEventListener('pointermove', mover);
    lista.removeEventListener('pointerleave', salir); lista.removeEventListener('pointerover', sobre);
    removeEventListener('scroll', alScroll);
  };
}
