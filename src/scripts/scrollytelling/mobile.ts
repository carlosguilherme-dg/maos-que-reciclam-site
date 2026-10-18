/**
 * Scrollytelling mobile (< 860px, prefers-reduced-motion: no-preference). SEM pin: o visitante
 * rola normalmente e cada quadro estático das duas seções ganha movimento local.
 *
 * Cada quadro ([data-motion-frame]) já traz no HTML uma camada `overlay` (aria-hidden) com todas
 * as peças. Um ScrollTrigger por quadro (sem pin, scrub leve) liga a passagem DAQUELE quadro pela
 * viewport a uma faixa do progresso da cena, desenhada por flowScene()/awarenessScene() (a mesma
 * geometria do desktop). Os capítulos são independentes: o estado depende só da posição do scroll
 * (âncora, voltar a página ou rolar rápido levam direto ao quadro certo).
 *
 * O layout não muda (o quadro estático continua no lugar, só transparente), então âncoras,
 * scroll-spy e o carrossel de Catadores seguem iguais e não há compensação de scroll.
 */
import { gsap } from 'gsap';
import { bindAwarenessScene } from './awareness';
import { bindFlowScene } from './flow';
import type { SceneController } from './pin';
import { all, scaleSetter, setter, smooth } from './shared';

type Range = readonly [number, number];

/**
 * O que fazemos: as quatro etapas e o fechamento do ciclo (mesmos capítulos do desktop). A etapa
 * 04 para em 0.9, com os lotes saindo: "recurso" e o anel fechado ficam só no quadro final.
 */
const FLOW_RANGES: Range[] = [
  [0.02, 0.25],
  [0.25, 0.5],
  [0.5, 0.72],
  [0.72, 0.9],
  [0.9, 1],
];

/** Conscientização: A acúmulo · B "Fora é apenas outro lugar." · C reorganização (D: HTML normal). */
const AWARENESS_RANGES: Range[] = [
  [0.05, 0.36],
  [0.37, 0.53],
  [0.53, 0.8],
];

/** Um quadro avança enquanto atravessa a tela: do topo dele a 85% da viewport até a base a 35%. */
const FRAME = { start: 'top 85%', end: 'bottom 35%' };
/** Entrada dos dados e da frase de virada: termina antes de o texto chegar ao meio da tela. */
const REVEAL = { start: 'top 95%', end: 'top 70%' };
const STINGER = { start: 'top 95%', end: 'top 55%' };
/** Scrub leve: rolagem rápida chega ao quadro certo em ~0,3 s, sem prender nada. */
const SCRUB = 0.3;

type Bind = (scene: HTMLElement) => SceneController | null;
type ScrollRange = { start: string; end: string };

/**
 * Liga a passagem de `trigger` pela viewport (start → end) a `render(t)`, com t de 0 a 1.
 * Devolve o cleanup, que mata o trigger e o tween.
 */
function scrubbed(trigger: Element, range: ScrollRange, render: (t: number) => void, measure?: () => void) {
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

/** Quadros de uma seção, cada um com a sua faixa de progresso da cena. */
function frames(section: HTMLElement, ranges: Range[], bind: Bind) {
  const list = all<HTMLElement>(section, '[data-motion-static] [data-motion-frame]').map((frame) => {
    const scene = frame.querySelector<HTMLElement>(':scope > [data-motion-live]');
    return { frame, view: scene ? bind(scene) : null };
  });
  if (list.length !== ranges.length || list.some((item) => !item.view)) {
    list.forEach((item) => item.view?.reset());
    return null;
  }
  return list.map(({ frame, view }, i) => ({ frame, view: view as SceneController, range: ranges[i] }));
}

/** Entrada simples (opacity + deslocamento/escala), ligada ao scroll. Não anima números. */
function reveal(el: HTMLElement, range: ScrollRange, { y = 0, scale = 1 }) {
  const opacity = setter(el, 'opacity');
  const translate = setter(el, 'y', 'px');
  const scaleTo = scale === 1 ? null : scaleSetter(el);
  const kill = scrubbed(el, range, (t) => {
    const e = smooth(t);
    opacity(e);
    translate((1 - e) * y);
    scaleTo?.(scale + (1 - scale) * e);
  });
  return () => {
    kill();
    gsap.set(el, { clearProps: 'transform,opacity' });
  };
}

function enableSection(
  id: string,
  ranges: Range[],
  bind: Bind,
  extras: (section: HTMLElement) => Array<() => void> = () => [],
): (() => void) | null {
  const section = document.getElementById(id);
  if (!section) return null;
  const list = frames(section, ranges, bind);
  if (!list) return null;

  const cleanups: Array<() => void> = [];
  const dispose = () => {
    cleanups.reverse().forEach((cleanup) => cleanup());
    cleanups.length = 0;
    list.forEach(({ view }) => view.reset());
    // Só desfaz a própria marca (nunca a do desktop).
    if (section.dataset.motion === 'mobile') delete section.dataset.motion;
  };

  // Marca ANTES de medir (a camada live precisa estar visível). Qualquer falha daqui em diante
  // desfaz tudo no mesmo tick: o quadro estático volta sem pintura intermediária.
  section.dataset.motion = 'mobile';
  try {
    for (const { frame, view, range } of list) {
      const [from, to] = range;
      view.measure();
      view.render(from);
      cleanups.push(scrubbed(frame, FRAME, (t) => view.render(from + (to - from) * t), view.measure));
    }
    cleanups.push(...extras(section));
  } catch (error) {
    dispose();
    throw error;
  }
  return dispose;
}

export function enableMobileFlow() {
  return enableSection('o-que-fazemos', FLOW_RANGES, bindFlowScene);
}

export function enableMobileAwareness() {
  return enableSection(
    'conscientizacao',
    AWARENESS_RANGES,
    (scene) => bindAwarenessScene(scene, 'compact'),
    // Dados reais: só entrada (sem contador). Frase de virada: entrada com leve escala.
    (section) => [
      ...all<HTMLElement>(section, '[data-motion-reveal]').map((el) => reveal(el, REVEAL, { y: 20 })),
      ...all<HTMLElement>(section, '[data-motion-stinger]').map((el) =>
        reveal(el, STINGER, { y: 24, scale: 0.94 }),
      ),
    ],
  );
}
