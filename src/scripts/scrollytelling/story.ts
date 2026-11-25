/**
 * Conscientização no mobile (< 860px, no-preference, altura >= 521px): UMA narrativa vertical
 * contínua, sem pin. Um único palco (ilustração) fica `position: sticky` no topo enquanto o texto
 * segue o fluxo normal do documento logo abaixo dele (AwarenessStory.astro). O scroll nunca é
 * interceptado: o visitante rola a página como sempre.
 *
 * Cada "momento" ([data-story-beat]) leva a cena de um ponto de repouso ao seguinte (STOPS em
 * src/lib/scenes.ts) enquanto o topo dele sobe da base da tela até a linha de leitura (logo abaixo
 * do palco). Quando o texto chega lá, a cena já está no estado que ele descreve. As faixas são
 * contíguas, então o progresso da cena é contínuo e reversível: depende só da posição do scroll
 * (âncora, rolagem rápida ou voltar levam direto ao estado certo).
 */
import { gsap } from 'gsap';
import { AWARENESS_STOPS as STOP } from '../../lib/scenes';
import { bindAwarenessScene } from './awareness';
import { classCache, scaleSetter, scrubbed, segment, setter, type ScrollRange } from './shared';

interface Beat {
  id: string;
  from: number;
  to: number;
  /** `long`: momento alto (o escuro), com faixa de scroll maior, que vai até a base dele. */
  long?: boolean;
}

/** Ordem do documento. Faixas contíguas: o `to` de um é o `from` do próximo. */
const BEATS: Beat[] = [
  { id: 'stat-1', from: STOP.empty, to: STOP.heap1 },
  { id: 'stat-2', from: STOP.heap1, to: STOP.heap2 },
  { id: 'stat-3', from: STOP.heap2, to: STOP.heap3 },
  { id: 'fora', from: STOP.heap3, to: STOP.sort, long: true },
  { id: 'guide', from: STOP.sort, to: STOP.done },
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function enableAwarenessStory(): (() => void) | null {
  const section = document.getElementById('conscientizacao');
  const root = section?.querySelector<HTMLElement>('[data-awareness-story]');
  const stage = root?.querySelector<HTMLElement>('[data-story-stage]');
  const darkLayer = root?.querySelector<HTMLElement>('[data-story-dark]');
  const scene = root?.querySelector<HTMLElement>('[data-awareness-scene]');
  const header = document.querySelector<HTMLElement>('.site-header');
  if (!section || !root || !stage || !darkLayer || !scene) return null;

  const beatEls = BEATS.map((beat) => root.querySelector<HTMLElement>(`[data-story-beat="${beat.id}"]`));
  if (beatEls.some((el) => !el)) return null;
  const beats = beatEls as HTMLElement[];
  const stinger = root.querySelector<HTMLElement>('[data-story-stinger]');
  if (!stinger) return null;

  const view = bindAwarenessScene(scene, 'compact');
  const darkOpacity = setter(darkLayer, 'opacity');
  const sceneDark = classCache(scene, 'is-dark');
  const stageDark = classCache(stage, 'is-dark');
  const rootDark = classCache(root, 'is-dark');
  const stingerOpacity = setter(stinger, 'opacity');
  const stingerScale = scaleSetter(stinger);
  const beatReveal = beats.map((el) => ({ opacity: setter(el, 'opacity'), y: setter(el, 'y', 'px') }));

  const t = BEATS.map(() => 0);
  const render = () => {
    let p: number = STOP.empty;
    BEATS.forEach((beat, i) => {
      if (t[i] > 0) p = lerp(beat.from, beat.to, t[i]);
    });
    const s = view.render(p);
    darkOpacity(s.dark);
    const dark = s.dark > 0.5;
    sceneDark(dark);
    stageDark(dark);
    rootDark(dark);
    beats.forEach((_, i) => {
      // O texto sobe da base e fica inteiro quando chega à linha de leitura (t = 1). Os momentos
      // "longos" são só o cenário: o que aparece nele (a frase) tem entrada própria.
      const e = BEATS[i].long ? 1 : segment(t[i], 0, 0.6);
      beatReveal[i].opacity(e);
      beatReveal[i].y((1 - e) * 16);
    });
    const phrase = segment(t[BEATS.findIndex((b) => b.long)], 0.18, 0.4);
    stingerOpacity(phrase);
    stingerScale(0.94 + 0.06 * phrase);
  };

  // Linha de leitura: logo abaixo do palco fixo. `area` é o espaço de leitura que sobra na tela.
  const metrics = () => {
    const top = (header?.offsetHeight ?? 0) + stage.offsetHeight;
    const area = Math.max(1, window.innerHeight - top);
    return { top, area };
  };
  const rangeOf = (beat: Beat): ScrollRange => ({
    start: () => {
      const { top, area } = metrics();
      return `top top+=${Math.round(top + (beat.long ? 0.85 : 0.6) * area)}`;
    },
    end: () => {
      const { top, area } = metrics();
      // Normal: o topo chega à linha de leitura. Longo: a base chega onde o próximo momento começa.
      return beat.long ? `bottom top+=${Math.round(top + 0.6 * area)}` : `top top+=${Math.round(top)}`;
    },
  });

  const cleanups: Array<() => void> = [];
  const dispose = () => {
    cleanups.reverse().forEach((cleanup) => cleanup());
    cleanups.length = 0;
    view.reset();
    gsap.set([darkLayer, stinger, ...beats], { clearProps: 'transform,opacity' });
    [sceneDark, stageDark, rootDark].forEach((set) => set(false));
    if (section.dataset.motion === 'story') delete section.dataset.motion;
  };

  // Marca ANTES de medir (a camada precisa estar visível). Qualquer falha desfaz tudo no mesmo
  // tick e a versão estática volta sem pintura intermediária.
  section.dataset.motion = 'story';
  try {
    view.measure();
    render();
    BEATS.forEach((beat, i) => {
      cleanups.push(
        scrubbed(
          beats[i],
          rangeOf(beat),
          (value) => {
            t[i] = value;
            render();
          },
          view.measure,
        ),
      );
    });
  } catch (error) {
    dispose();
    throw error;
  }
  return dispose;
}
