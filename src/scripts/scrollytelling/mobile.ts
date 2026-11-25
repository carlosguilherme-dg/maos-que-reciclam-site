/**
 * "O que fazemos" no mobile (< 860px, prefers-reduced-motion: no-preference). SEM pin: o visitante
 * rola normalmente e cada quadro estático da seção ganha movimento local. (Conscientização no mobile
 * é outra experiência: uma narrativa contínua com palco fixo, em ./story.ts.)
 *
 * Cada quadro ([data-motion-frame]) já traz no HTML uma camada `overlay` (aria-hidden) com todas
 * as peças. Um ScrollTrigger por quadro (sem pin, scrub leve) liga a passagem DAQUELE quadro pela
 * viewport a uma faixa do progresso da cena, desenhada por flowScene() (a mesma geometria do
 * desktop). Os capítulos são independentes: o estado depende só da posição do scroll (âncora, voltar
 * a página ou rolar rápido levam direto ao quadro certo).
 *
 * O layout não muda (o quadro estático continua no lugar, só transparente), então âncoras,
 * scroll-spy e o carrossel de Catadores seguem iguais e não há compensação de scroll.
 */
import { bindFlowScene } from './flow';
import type { SceneController } from './pin';
import { all, scrubbed } from './shared';

type Range = readonly [number, number];

/**
 * As quatro etapas e o fechamento do ciclo (mesmos capítulos do desktop). A etapa 04 para em 0.9,
 * com os lotes saindo: "recurso" e o anel fechado ficam só no quadro final.
 */
const FLOW_RANGES: Range[] = [
  [0.02, 0.25],
  [0.25, 0.5],
  [0.5, 0.72],
  [0.72, 0.9],
  [0.9, 1],
];

/** Um quadro avança enquanto atravessa a tela: do topo dele a 85% da viewport até a base a 35%. */
const FRAME = { start: 'top 85%', end: 'bottom 35%' };

type Bind = (scene: HTMLElement) => SceneController | null;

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

function enableSection(id: string, ranges: Range[], bind: Bind): (() => void) | null {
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
  } catch (error) {
    dispose();
    throw error;
  }
  return dispose;
}

export function enableMobileFlow() {
  return enableSection('o-que-fazemos', FLOW_RANGES, bindFlowScene);
}
