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

export function enableFlowScene(): (() => void) | null {
  const section = document.getElementById('o-que-fazemos');
  const pin = section?.querySelector<HTMLElement>(':scope > .motion');
  const scene = pin?.querySelector<HTMLElement>('[data-flow-scene]');
  if (!section || !pin || !scene) return null;

  const pieces = all<HTMLElement>(scene, '[data-flow-piece]');
  const bales = all<HTMLElement>(scene, '[data-flow-bale]');
  const nodes = all<HTMLElement>(scene, '[data-flow-node]');
  const traveler = scene.querySelector<HTMLElement>('[data-flow-traveler]');
  const bag = scene.querySelector<HTMLElement>('[data-flow-bag]');
  const end = scene.querySelector<HTMLElement>('[data-flow-end]');
  const steps = all<HTMLElement>(pin, '[data-flow-step]');
  const main = pin.querySelector<HTMLElement>('[data-flow-main]');
  const outro = pin.querySelector<HTMLElement>('[data-flow-outro]');
  const sceneWrap = pin.querySelector<HTMLElement>('[data-flow-scene-wrap]');
  const bar = pin.querySelector<HTMLElement>('[data-flow-bar]');
  if (!traveler || !bag || !end || !main || !outro || !sceneWrap || !bar) return null;

  // Origem: o centro de cada peça/lote fica em (0,0) e é movido por x/y em px.
  gsap.set([...pieces, ...bales], { xPercent: -50, yPercent: -50 });

  const pieceSetters = pieces.map((el) => ({
    x: setter(el, 'x', 'px'),
    y: setter(el, 'y', 'px'),
    rotation: setter(el, 'rotation', 'deg'),
    opacity: setter(el, 'opacity'),
  }));
  const baleSetters = bales.map((el) => ({ x: setter(el, 'x', 'px'), opacity: setter(el, 'opacity') }));
  const travelerRotation = setter(traveler, 'rotation', 'deg');
  const travelerOpacity = setter(traveler, 'opacity');
  const bagOpacity = setter(bag, 'opacity');
  const endOpacity = setter(end, 'opacity');
  const mainOpacity = setter(main, 'opacity');
  const mainY = setter(main, 'y', 'px');
  const outroOpacity = setter(outro, 'opacity');
  const outroY = setter(outro, 'y', 'px');
  const wrapScale = scaleSetter(sceneWrap);
  const barScale = setter(bar, 'scaleX');

  const nodeState = nodes.map(() => '');
  const stepCurrent = steps.map((el) => classCache(el, 'is-current'));
  const stepDone = steps.map((el) => classCache(el, 'is-done'));

  let width = 1;
  let height = 1;

  const controller: SceneController = {
    measure() {
      width = scene.clientWidth || 1;
      height = scene.clientHeight || 1;
    },

    render(progress) {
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
        baleSetters[i].opacity(bale.opacity * leaving);
      });
      bagOpacity(s.bagOpacity);
      endOpacity(s.endOpacity);

      scene.style.setProperty('--deg', `${s.deg}deg`);
      travelerRotation(s.deg);
      // O ponto dourado fica no topo ao fechar o ciclo (continuidade com o círculo de Catadores).
      travelerOpacity(progress > 0.002 ? 1 : 0);

      let current = -1;
      s.nodes.forEach((node, k) => {
        if (node.state === 'active') current = k;
        if (nodeState[k] !== node.state) {
          nodeState[k] = node.state;
          nodes[k].classList.remove('flow__node--idle', 'flow__node--active', 'flow__node--done');
          nodes[k].classList.add(`flow__node--${node.state}`);
        }
      });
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
      gsap.set(
        [...pieces, ...bales, traveler, bag, end, main, outro, sceneWrap, bar],
        { clearProps: 'all' },
      );
      scene.style.removeProperty('--deg');
      nodes.forEach((node, k) => {
        node.classList.remove('flow__node--active', 'flow__node--done');
        node.classList.add('flow__node--idle');
        nodeState[k] = '';
      });
      steps.forEach((_, k) => {
        stepCurrent[k](false);
        stepDone[k](false);
      });
    },
  };

  return pinScene({ section, pin, scrollScreens: SCROLL_SCREENS, controller });
}
