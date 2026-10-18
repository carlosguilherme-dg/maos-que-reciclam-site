/**
 * Conscientização — controlador da cena animada.
 * progresso do scroll → awarenessScene(progress, { layout: 'wide' }) (src/lib/scenes.ts) →
 * transform/opacity no DOM que já existe (AwarenessScene live + AwarenessMotionStage).
 *
 * Ritmo (fração do progresso): 0–8 ambiente quase vazio · 8–37 acúmulo e dados · 37–53 "Fora é
 * apenas outro lugar." (único momento escuro) · 53–74 clareia e reorganiza · 74–100 separação,
 * guia e passagem para as ações (que continuam em HTML normal depois do palco).
 */
import { gsap } from 'gsap';
import { awarenessScene, type AwarenessOptions } from '../../lib/scenes';
import { pinScene, type SceneController } from './pin';
import { all, classCache, clamp01, scaleSetter, setter } from './shared';

/** Distância de scroll do pin, em alturas do palco (~6 telas no total com o próprio palco). */
const SCROLL_SCREENS = 5.2;

/** Janela de visibilidade de um painel: entra em ~2% de progresso e sai em ~2%. */
const windowOf = (p: number, from: number, to: number) =>
  Math.min(clamp01((p - from) / 0.02), clamp01((to - p) / 0.02));

/**
 * Liga um AwarenessScene com ganchos (o `live` do palco desktop, layout `wide`, ou a camada
 * `overlay` de um quadro mobile, layout `compact`) à geometria de awarenessScene(): queries e
 * setters uma vez; `render` só escreve transform/opacity.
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
      const s = awarenessScene(p, { layout, round: false });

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
  const dots = all<HTMLElement>(pin, '[data-awareness-dot]');
  const panel = (name: string) => pin.querySelector<HTMLElement>(`[data-awareness-panel="${name}"]`);
  const panelEls = {
    intro: panel('intro'),
    s1: panel('stat-1'),
    s2: panel('stat-2'),
    s3: panel('stat-3'),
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
  const dotOn = dots.map((el) => classCache(el, 'is-on'));

  const showPanel = (key: keyof typeof panels, opacity: number) => {
    panelSetters[key].opacity(opacity);
    panelSetters[key].y((1 - opacity) * 18);
  };

  const controller: SceneController = {
    measure: view.measure,

    render(p) {
      const s = view.render(p);

      // Único momento escuro: a camada verde sobe e desce só com opacity; a tinta clara é
      // alternada uma vez ao passar de 50%.
      darkOpacity(s.dark);
      const dark = s.dark > 0.5;
      sceneDark(dark);
      stageDark(dark);
      pinDark(dark);

      showPanel('intro', p <= 0.06 ? 1 : windowOf(p, -1, 0.08));
      showPanel('s1', windowOf(p, 0.1, 0.19));
      showPanel('s2', windowOf(p, 0.19, 0.28));
      showPanel('s3', windowOf(p, 0.28, 0.37));
      showPanel('guide', windowOf(p, 0.54, 0.73));
      showPanel('act', windowOf(p, 0.75, 9));

      const stingerWindow = windowOf(p, 0.39, 0.51);
      stingerOpacity(stingerWindow);
      stingerScale(0.96 + stingerWindow * 0.04);

      const chapter = p < 0.38 ? 0 : p < 0.53 ? 1 : p < 0.74 ? 2 : 3;
      chapters.forEach((_, i) => chapterCurrent[i](i === chapter));
      dots.forEach((_, i) => dotOn[i](p >= 0.77 + i * 0.045));

      barScale(p);
    },

    reset() {
      view.reset();
      gsap.set([...Object.values(panels), darkLayer, stinger, bar], { clearProps: 'all' });
      [sceneDark, stageDark, pinDark, ...chapterCurrent, ...dotOn].forEach((set) => set(false));
    },
  };

  return pinScene({ section, pin, scrollScreens: SCROLL_SCREENS, controller });
}
