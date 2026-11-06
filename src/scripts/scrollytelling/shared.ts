import { gsap } from 'gsap';

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Mesma suavização das cenas (ease in-out cúbico), para janelas de texto. */
export const smooth = (t: number) => {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

/** Progresso suavizado de 0 a 1 entre `a` e `b`. */
export const segment = (p: number, a: number, b: number) => smooth((p - a) / (b - a));

export type Setter = (value: number) => void;

/** quickSetter tipado: escreve uma propriedade GSAP (transform/opacity) sem recalcular layout. */
export const setter = (el: Element, property: string, unit?: string) =>
  gsap.quickSetter(el, property, unit) as Setter;

/** quickSetter não aceita o atalho `scale`: escreve scaleX e scaleY juntos. */
export const scaleSetter = (el: Element): Setter => {
  const x = setter(el, 'scaleX');
  const y = setter(el, 'scaleY');
  return (value) => {
    x(value);
    y(value);
  };
};

/** Alterna uma classe só quando o estado muda (evita escrita no DOM a cada frame). */
export function classCache(el: Element, name: string) {
  let on: boolean | undefined;
  return (next: boolean) => {
    if (next === on) return;
    on = next;
    el.classList.toggle(name, next);
  };
}

export const all = <T extends Element>(root: ParentNode, selector: string) =>
  Array.from(root.querySelectorAll<T>(selector));

/** Faixa do scroll de um gatilho. Funções são reavaliadas a cada refresh (resize, orientação). */
export type ScrollRange = { start: string | (() => string); end: string | (() => string) };

/** Scrub leve: rolagem rápida chega ao quadro certo em ~0,3 s, sem prender nada. */
const SCRUB = 0.3;

/**
 * Liga a passagem de `trigger` pela faixa `range` a `render(t)`, com t de 0 a 1, sem pin. Devolve o
 * cleanup, que mata o trigger e o tween. Usado pelo mobile (sem pin, sem captura de scroll).
 */
export function scrubbed(trigger: Element, range: ScrollRange, render: (t: number) => void, measure?: () => void) {
  const state = { t: 0 };
  const tween = gsap.to(state, {
    t: 1,
    ease: 'none',
    onUpdate: () => render(state.t),
    scrollTrigger: {
      trigger,
      ...range,
      scrub: SCRUB,
      invalidateOnRefresh: true,
      onRefresh: () => {
        measure?.();
        render(state.t);
      },
    },
  });
  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
  };
}
