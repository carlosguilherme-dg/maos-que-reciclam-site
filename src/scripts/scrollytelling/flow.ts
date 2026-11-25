/**
 * O que fazemos — controlador da cena animada.
 * progresso do scroll → flowScene(progress) (src/lib/scenes.ts) → transform/opacity no DOM que já
 * existe (FlowScene live + FlowMotionStage). Sem montar/desmontar elementos; sem layout por frame.
 */
import { gsap } from 'gsap';
import { flowScene } from '../../lib/scenes';
import { pinScene, type SceneController } from './pin';
import { all, classCache, scaleSetter, segment, setter } from './shared';

/** Distância de scroll do pin, em alturas do palco (~4 telas no total com o próprio palco). */
const SCROLL_SCREENS = 3.2;

/**
 * Liga um FlowScene `live` (o do palco desktop ou a camada `overlay` de um quadro mobile) à
 * geometria de flowScene(): queries e setters uma vez; `render` só escreve transform/opacity e
 * troca a classe de um nó quando o estado dele muda.
 */
export function bindFlowScene(scene: HTMLElement) {
  const pieces = all<HTMLElement>(scene, '[data-flow-piece]');
  const bales = all<HTMLElement>(scene, '[data-flow-bale]');
  const nodes = all<HTMLElement>(scene, '[data-flow-node]');
  const traveler = scene.querySelector<HTMLElement>('[data-flow-traveler]');
  const bag = scene.querySelector<HTMLElement>('[data-flow-bag]');
  const end = scene.querySelector<HTMLElement>('[data-flow-end]');
  if (!traveler || !bag || !end) return null;

  // Origem: o centro de cada peça/lote fica em (0,0) e é movido por x/y em px. x/y entram juntos com
  // o centro: sem isso o GSAP herda do CSS estático uma translação residual e o lote sai do lugar.
  gsap.set([...pieces, ...bales], { x: 0, y: 0, xPercent: -50, yPercent: -50 });

  const pieceSetters = pieces.map((el) => ({
    x: setter(el, 'x', 'px'),
    y: setter(el, 'y', 'px'),
    rotation: setter(el, 'rotation', 'deg'),
    opacity: setter(el, 'opacity'),
  }));
  const baleSetters = bales.map((el) => ({
    x: setter(el, 'x', 'px'),
    y: setter(el, 'y', 'px'),
    opacity: setter(el, 'opacity'),
  }));
  const travelerRotation = setter(traveler, 'rotation', 'deg');
  const travelerOpacity = setter(traveler, 'opacity');
  const bagOpacity = setter(bag, 'opacity');
  const endOpacity = setter(end, 'opacity');
  const nodeState = nodes.map(() => '');

  let width = 1;
  let height = 1;

  return {
    measure() {
      width = scene.clientWidth || 1;
      height = scene.clientHeight || 1;
    },

    /** Desenha o quadro do progresso 0–1 e devolve a cena calculada. */
    render(progress: number) {
      const s = flowScene(progress, { round: false });
      // Ao fechar o ciclo, as últimas peças/lotes que saem da cena somem por completo (sem restos
      // semitransparentes na borda do anel).
      const leaving = 1 - segment(progress, 0.9, 0.97);

      s.pieces.forEach((piece, i) => {
        const set = pieceSetters[i];
        set.x((piece.x * width) / 100);
        set.y((piece.y * height) / 100);
        set.rotation(piece.rot);
        set.opacity(piece.opacity * leaving);
      });
      s.bales.forEach((bale, i) => {
        baleSetters[i].x((bale.x * width) / 100);
        baleSetters[i].y((bale.y * height) / 100);
        baleSetters[i].opacity(bale.opacity * leaving);
      });
      bagOpacity(s.bagOpacity);
      endOpacity(s.endOpacity);

      scene.style.setProperty('--deg', `${s.deg}deg`);
      travelerRotation(s.deg);
      // O ponto dourado fica no topo ao fechar o ciclo (continuidade com o círculo de Catadores).
      travelerOpacity(progress > 0.002 ? 1 : 0);

      s.nodes.forEach((node, k) => {
        if (nodeState[k] !== node.state) {
          nodeState[k] = node.state;
          nodes[k].classList.remove('flow__node--idle', 'flow__node--active', 'flow__node--done');
          nodes[k].classList.add(`flow__node--${node.state}`);
        }
      });
      return s;
    },

    /**
     * Desfaz o que `render` escreveu. Limpa só transform/opacity: o `style` de cada elemento
     * também guarda as variáveis do quadro gerado no build, que precisam continuar lá.
     */
    reset() {
      gsap.set([...pieces, ...bales, traveler], { clearProps: 'transform,opacity' });
      gsap.set([bag, end], { clearProps: 'opacity' });
      scene.style.removeProperty('--deg');
      nodes.forEach((node, k) => {
        node.classList.remove('flow__node--active', 'flow__node--done');
        node.classList.add('flow__node--idle');
        nodeState[k] = '';
      });
    },
  };
}

export type FlowSceneView = NonNullable<ReturnType<typeof bindFlowScene>>;

export function enableFlowScene(): (() => void) | null {
  const section = document.getElementById('o-que-fazemos');
  const pin = section?.querySelector<HTMLElement>(':scope > .motion');
  const scene = pin?.querySelector<HTMLElement>('[data-flow-scene]');
  if (!section || !pin || !scene) return null;

  const steps = all<HTMLElement>(pin, '[data-flow-step]');
  const main = pin.querySelector<HTMLElement>('[data-flow-main]');
  const outro = pin.querySelector<HTMLElement>('[data-flow-outro]');
  const sceneWrap = pin.querySelector<HTMLElement>('[data-flow-scene-wrap]');
  const bar = pin.querySelector<HTMLElement>('[data-flow-bar]');
  if (!main || !outro || !sceneWrap || !bar) return null;
  const view = bindFlowScene(scene);
  if (!view) return null;

  const mainOpacity = setter(main, 'opacity');
  const mainY = setter(main, 'y', 'px');
  const outroOpacity = setter(outro, 'opacity');
  const outroY = setter(outro, 'y', 'px');
  const wrapScale = scaleSetter(sceneWrap);
  const barScale = setter(bar, 'scaleX');

  const stepCurrent = steps.map((el) => classCache(el, 'is-current'));
  const stepDone = steps.map((el) => classCache(el, 'is-done'));

  const controller: SceneController = {
    measure: view.measure,

    render(progress) {
      const s = view.render(progress);

      const current = s.nodes.findIndex((node) => node.state === 'active');
      steps.forEach((_, k) => {
        stepCurrent[k](k === current);
        stepDone[k](s.nodes[k].state === 'done');
      });

      // Texto das etapas cede lugar à frase final; a cena recua um pouco rumo ao círculo de Catadores.
      const main1 = 1 - segment(progress, 0.88, 0.93);
      const outro1 = segment(progress, 0.9, 0.95);
      mainOpacity(main1);
      mainY(-(1 - main1) * 24);
      outroOpacity(outro1);
      outroY((1 - outro1) * 24);
      wrapScale(1 - 0.08 * segment(progress, 0.94, 1));
      barScale(progress);
    },

    reset() {
      view.reset();
      gsap.set([main, outro, sceneWrap, bar], { clearProps: 'all' });
      steps.forEach((_, k) => {
        stepCurrent[k](false);
        stepDone[k](false);
      });
    },
  };

  return pinScene({ section, pin, scrollScreens: SCROLL_SCREENS, controller });
}
