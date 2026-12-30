// Base común de las propuestas que animan con GSAP: registra ScrollTrigger y,
// si se pide, pone el scroll suave de Lenis sincronizado con él.
//
// Uso, dentro del <script> de la página:
//   import { gsap, ScrollTrigger, conMovimiento, scrollSuave } from '../components/diseno/gsap-base';
//   scrollSuave();                       // opcional; solo actúa en escritorio
//   conMovimiento(({ movil }) => { … })  // todo lo animado va aquí dentro
//
// `conMovimiento` usa gsap.matchMedia: lo que se crea dentro se deshace solo
// al cambiar de tamaño, y NO se ejecuta con prefers-reduced-motion (la página
// tiene que verse completa y bien sin animación: nada oculto por CSS).
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Ejecuta `f` solo si se acepta movimiento. `movil` = pantalla estrecha o táctil. */
export function conMovimiento(f: (ctx: { movil: boolean }) => void | (() => void)) {
  const mm = gsap.matchMedia();
  mm.add(
    { ok: '(prefers-reduced-motion: no-preference)', movil: '(max-width: 860px), (pointer: coarse)' },
    // matchMedia llama si se cumple CUALQUIERA de las condiciones: sin este
    // corte, un móvil con «reducir movimiento» animaría igual.
    (c) => (c.conditions?.ok ? f({ movil: !!c.conditions?.movil }) : undefined),
  );
  return mm;
}

/** Scroll suave con Lenis, solo en escritorio con ratón (en móvil, el nativo). */
export function scrollSuave(opciones: Record<string, unknown> = {}) {
  if (sinMovimiento() || matchMedia('(max-width: 860px), (pointer: coarse)').matches) return null;
  const lenis = new Lenis({ autoRaf: false, anchors: true, lerp: 0.1, ...opciones });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}
