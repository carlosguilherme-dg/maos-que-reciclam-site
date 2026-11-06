/**
 * Conscientização — controlador da cena animada (desktop, pin + scrub).
 * progresso do scroll → awarenessScene(progress, { layout: 'wide' }) (src/lib/scenes.ts) →
 * transform/opacity no DOM que já existe (AwarenessScene live + AwarenessMotionStage).
 *
 * O ritmo dos TEXTOS é desacoplado do ritmo dos RESÍDUOS. O scroll (em "telas", s = u × SCREENS)
 * passa por `SCENE_KEYS`, que leva o progresso da cena de um ponto de repouso (AWARENESS_STOPS) ao
 * seguinte na velocidade aparente de sempre e depois o SEGURA enquanto o painel é lido. Cada painel
 * entra, fica inteiro à vista por ~0,75 tela e só então sai (sem painéis sobrepostos).
 *   0–0,4 intro · 0,4–3,4 três dados (1 tela cada: queda dos resíduos + leitura) · 3,4–4,5 "Fora é
 *   apenas outro lugar." (escuro) · 4,5–5,75 separação · 4,7–6,47 guia · 6,47–6,9 transição para
 *   as ações (o bloco "O que você pode fazer hoje" segue como HTML normal depois do pin).
 */
import { gsap } from 'gsap';
import { AWARENESS_STOPS as STOP, awarenessScene, type AwarenessOptions } from '../../lib/scenes';
import { pinScene, type SceneController } from './pin';
import { all, classCache, scaleSetter, segment, setter } from './shared';

/** Distância de scroll do pin, em alturas do palco (~7,9 telas no total com o próprio palco). */
const SCREENS = 6.9;

/** [tela do scroll, progresso da cena]: sobe nas quedas/separação e fica reto nas leituras. */
const SCENE_KEYS: ReadonlyArray<readonly [number, number]> = [
  [0, STOP.empty],
  [0.4, STOP.empty],
  [0.9, STOP.heap1],
  [1.4, STOP.heap1],
  [1.9, STOP.heap2],
  [2.4, STOP.heap2],
  [2.9, STOP.heap3],
  [3.4, STOP.heap3],
  [3.75, STOP.dark],
  [4.25, STOP.dark],
  [4.55, STOP.sort],
  [5.75, STOP.done],
  [SCREENS, STOP.done],
];

/** Janelas dos painéis, em telas: [início da entrada, entrada completa, início da saída, saída completa]. */
const WINDOWS = {
  intro: [-1, 0, 0.28, 0.4],
  stat1: [0.4, 0.52, 1.28, 1.4],
  stat2: [1.4, 1.52, 2.28, 2.4],
  stat3: [2.4, 2.52, 3.28, 3.4],
  stinger: [3.6, 3.75, 4.13, 4.25],
  guide: [4.7, 4.85, 6.35, 6.47],
  act: [6.47, 6.6, 99, 100],
} as const;

const windowOf = (s: number, [inFrom, inTo, outFrom, outTo]: readonly number[]) =>
  segment(s, inFrom, inTo) * (1 - segment(s, outFrom, outTo));

/** Progresso da cena para a posição do scroll `s` (em telas). */
function sceneProgress(s: number) {
  for (let i = 1; i < SCENE_KEYS.length; i++) {
    const [s1, p1] = SCENE_KEYS[i];
    if (s <= s1) {
      const [s0, p0] = SCENE_KEYS[i - 1];
      return s1 === s0 ? p1 : p0 + ((p1 - p0) * (s - s0)) / (s1 - s0);
    }
  }
  return STOP.done;
}

/**
 * Liga um AwarenessScene `live` (o do palco desktop, layout `wide`, ou o da narrativa mobile, layout
 * `compact`) à geometria de awarenessScene(): queries e setters uma vez; `render` só escreve
 * transform/opacity.
 */
export function bindAwarenessScene(scene: HTMLElement, layout: AwarenessOptions['layout']) {
  const pieces = all<HTMLElement>(scene, '[data-awareness-piece]');
  const columns = all<HTMLElement>(scene, '[data-awareness-col]');
  const groups = all<HTMLElement>(scene, '[data-awareness-group]');

  gsap.set(pieces, { xPercent: -50, yPercent: -50 });

  const pieceSetters = pieces.map((el) => ({
    x: setter(el, 'x', 'px'),
    y: setter(el, 'y', 'px'),
    rotation: setter(el, 'rotation', 'deg'),
    opacity: setter(el, 'opacity'),
  }));
  const columnOpacity = columns.map((el) => setter(el, 'opacity'));
  const groupOpacity = groups.map((el) => setter(el, 'opacity'));

  let width = 1;
  let height = 1;

  return {
    measure() {
      width = scene.clientWidth || 1;
      height = scene.clientHeight || 1;
    },

    /** Desenha o quadro do progresso 0–1 e devolve a cena calculada. */
    render(p: number) {
      // A proporção medida entra na geometria: peças medem % da largura, posições % da altura.
      const s = awarenessScene(p, { layout, aspect: height / width, round: false });

      s.pieces.forEach((piece, i) => {
        const set = pieceSetters[i];
        set.x((piece.x * width) / 100);
        set.y((piece.y * height) / 100);
        set.rotation(piece.rot);
        set.opacity(piece.opacity);
      });
      s.columns.forEach((col) => columnOpacity[col.index](col.opacity));
      s.groups.forEach((group, i) => groupOpacity[i](group.opacity));
      return s;
    },

    /**
     * Desfaz o que `render` escreveu. Limpa só transform/opacity: o `style` de colunas e grupos
     * guarda a posição (variáveis do build), que precisa sobreviver a um ciclo desliga/liga.
     */
    reset() {
      gsap.set(pieces, { clearProps: 'transform,opacity' });
      gsap.set([...columns, ...groups], { clearProps: 'opacity' });
    },
  };
}

export function enableAwarenessScene(): (() => void) | null {
  const section = document.getElementById('conscientizacao');
  const pin = section?.querySelector<HTMLElement>(':scope > .motion');
  const scene = pin?.querySelector<HTMLElement>('[data-awareness-scene]');
  const stage = pin?.querySelector<HTMLElement>('.awareness-motion__stage');
  const darkLayer = pin?.querySelector<HTMLElement>('[data-awareness-dark]');
  const stinger = pin?.querySelector<HTMLElement>('[data-awareness-stinger]');
  const bar = pin?.querySelector<HTMLElement>('[data-awareness-bar]');
  if (!section || !pin || !scene || !stage || !darkLayer || !stinger || !bar) return null;

  const chapters = all<HTMLElement>(pin, '[data-awareness-chapter]');
  const panel = (name: string) => pin.querySelector<HTMLElement>(`[data-awareness-panel="${name}"]`);
  const panelEls = {
    intro: panel('intro'),
    stat1: panel('stat-1'),
    stat2: panel('stat-2'),
    stat3: panel('stat-3'),
    guide: panel('guide'),
    act: panel('act'),
  };
  if (Object.values(panelEls).some((el) => !el)) return null;
  const panels = panelEls as Record<keyof typeof panelEls, HTMLElement>;
  const view = bindAwarenessScene(scene, 'wide');

  const darkOpacity = setter(darkLayer, 'opacity');
  const stingerOpacity = setter(stinger, 'opacity');
  const stingerScale = scaleSetter(stinger);
  const barScale = setter(bar, 'scaleX');
  const panelSetters = Object.fromEntries(
    Object.entries(panels).map(([key, el]) => [key, { opacity: setter(el, 'opacity'), y: setter(el, 'y', 'px') }]),
  ) as Record<keyof typeof panels, { opacity: (v: number) => void; y: (v: number) => void }>;

  const sceneDark = classCache(scene, 'is-dark');
  const stageDark = classCache(stage, 'is-dark');
  const pinDark = classCache(pin, 'is-dark');
  const chapterCurrent = chapters.map((el) => classCache(el, 'is-current'));

  const showPanel = (key: keyof typeof panels, opacity: number) => {
    panelSetters[key].opacity(opacity);
    panelSetters[key].y((1 - opacity) * 18);
  };

  const controller: SceneController = {
    measure: view.measure,

    render(u) {
      const s = u * SCREENS;
      const scene = view.render(sceneProgress(s));

      // Único momento escuro: a camada verde sobe e desce só com opacity; a tinta clara é
      // alternada uma vez ao passar de 50%.
      darkOpacity(scene.dark);
      const dark = scene.dark > 0.5;
      sceneDark(dark);
      stageDark(dark);
      pinDark(dark);

      showPanel('intro', windowOf(s, WINDOWS.intro));
      showPanel('stat1', windowOf(s, WINDOWS.stat1));
      showPanel('stat2', windowOf(s, WINDOWS.stat2));
      showPanel('stat3', windowOf(s, WINDOWS.stat3));
      showPanel('guide', windowOf(s, WINDOWS.guide));
      showPanel('act', windowOf(s, WINDOWS.act));

      const stingerWindow = windowOf(s, WINDOWS.stinger);
      stingerOpacity(stingerWindow);
      stingerScale(0.96 + stingerWindow * 0.04);

      const chapter = s < 3.5 ? 0 : s < 4.5 ? 1 : s < WINDOWS.act[0] ? 2 : 3;
      chapters.forEach((_, i) => chapterCurrent[i](i === chapter));

      barScale(u);
    },

    reset() {
      view.reset();
      gsap.set([...Object.values(panels), darkLayer, stinger, bar], { clearProps: 'all' });
      [sceneDark, stageDark, pinDark, ...chapterCurrent].forEach((set) => set(false));
    },
  };

  return pinScene({ section, pin, scrollScreens: SCREENS, controller });
}
