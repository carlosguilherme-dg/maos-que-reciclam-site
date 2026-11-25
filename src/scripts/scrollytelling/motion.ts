/**
 * Motor do scrollytelling (GSAP + ScrollTrigger). Carregado sob demanda por ./index.ts, por isso
 * o GSAP vira um chunk separado que só entra quando as duas cenas realmente serão animadas.
 * Dois modos, cada um num ramo de gsap.matchMedia():
 *  - desktop (>= 860px): palcos fixados com pin + scrub (./flow.ts, ./awareness.ts, ./pin.ts);
 *  - mobile (< 860px): sem pin. "O que fazemos": cada quadro estático anima localmente (./mobile.ts).
 *    Conscientização: narrativa contínua com palco sticky (./story.ts), só com altura >= 521px.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { enableAwarenessScene } from './awareness';
import { enableFlowScene } from './flow';
import { enableMobileFlow } from './mobile';
import { enableAwarenessStory } from './story';

gsap.registerPlugin(ScrollTrigger);

let started = false;

/** Seção que ocupa o topo da viewport (abaixo do header) e onde está o topo dela. */
function sectionAtTop() {
  const header = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0;
  for (const el of document.querySelectorAll('main > section[id]')) {
    const { top, bottom } = el.getBoundingClientRect();
    if (bottom > header + 1) return { el, top };
  }
  return null;
}

/**
 * Ligar/desligar a animação muda a altura das seções acima do visitante. Executa `change` e
 * compensa o scroll para que a seção que estava no topo continue no mesmo lugar.
 */
function keepAnchored(change: () => void) {
  const before = sectionAtTop();
  change();
  if (!before) return;
  const shift = before.el.getBoundingClientRect().top - before.top;
  if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: 'instant' });
}

/** Fontes e recursos tardios (imagens) ainda mudam alturas até aqui. */
const pageSettled = () =>
  Promise.all([
    document.fonts?.ready,
    document.readyState === 'complete' ? null : new Promise((done) => addEventListener('load', done, { once: true })),
  ]);

export interface MotionQueries {
  desktop: string;
  mobile: string;
  /** Mobile com altura suficiente para um palco fixo + área de leitura (narrativa de Conscientização). */
  story: string;
}

interface InitOptions {
  /** O visitante ainda não interagiu? Só então o destino do #hash é reaplicado. */
  restoreHash: () => boolean;
  /** Chamado quando o layout assentou (devolve o scroll suave ao CSS). */
  onSettled: () => void;
}

export function initScrollytelling(queries: MotionQueries, { restoreHash, onSettled }: InitOptions) {
  if (started) return; // o registro e o matchMedia existem uma única vez
  started = true;
  let firstRun = true;
  const mm = gsap.matchMedia();

  // Carga direta com #hash: o navegador estava rolando (suave) até a âncora quando o layout
  // mudou, e fontes/recursos tardios ainda mudam alturas acima. Reaplica o destino agora e após
  // cada refresh do ScrollTrigger durante uma janela curta de assentamento, a menos que o
  // visitante já tenha começado a rolar.
  const settleHash = () => {
    const toHash = () => {
      if (location.hash.length > 1 && restoreHash()) {
        document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' });
      }
    };
    toHash();
    ScrollTrigger.addEventListener('refresh', toHash);
    pageSettled().then(() => {
      ScrollTrigger.refresh();
      setTimeout(() => {
        ScrollTrigger.removeEventListener('refresh', toHash);
        onSettled();
      }, 1500);
    });
  };

  // matchMedia cria/destrói a experiência quando a condição muda (resize pelo breakpoint de
  // 860px ou prefers-reduced-motion em runtime); ao trocar de modo, o ramo que deixou de valer é
  // desfeito ANTES de o outro começar. A função devolvida é o cleanup: mata os ScrollTriggers,
  // remove pin-spacers, limpa estilos inline e devolve a versão estática.
  mm.add(queries.desktop, () => {
    const cleanups: Array<() => void> = [];

    keepAnchored(() => {
      for (const enable of [enableFlowScene, enableAwarenessScene]) {
        const cleanup = enable();
        if (cleanup) cleanups.push(cleanup);
      }
      if (cleanups.length === 0) return;
      // As posições da segunda cena dependem do espaço criado pela primeira.
      ScrollTrigger.refresh();
    });
    if (cleanups.length === 0) return;

    if (firstRun) settleHash();
    else onSettled();
    firstRun = false;

    return () => keepAnchored(() => cleanups.reverse().forEach((cleanup) => cleanup()));
  });

  // Mobile "O que fazemos": sem pin e sem mudança de layout, então não há compensação de scroll nem
  // reaplicação do #hash (o navegador já leva à âncora certa; só o scroll suave fica de fora até
  // assentar).
  mm.add(queries.mobile, () => {
    const cleanups: Array<() => void> = [];
    const disposeAll = () => cleanups.reverse().forEach((cleanup) => cleanup());
    try {
      const cleanup = enableMobileFlow();
      if (cleanup) cleanups.push(cleanup);
    } catch (error) {
      disposeAll();
      throw error;
    }
    if (cleanups.length === 0) return;
    ScrollTrigger.refresh();
    pageSettled().then(() => {
      ScrollTrigger.refresh();
      onSettled();
    });
    return disposeAll;
  });

  // Mobile "Conscientização": a narrativa troca as três cenas estáticas por um palco só, então a
  // altura da seção muda: mesma compensação de scroll e de #hash do desktop.
  let storyFirstRun = true;
  mm.add(queries.story, () => {
    const story: { dispose: (() => void) | null } = { dispose: null };
    keepAnchored(() => {
      story.dispose = enableAwarenessStory();
      if (story.dispose) ScrollTrigger.refresh();
    });
    const { dispose } = story;
    if (!dispose) return;
    if (storyFirstRun) settleHash();
    else onSettled();
    storyFirstRun = false;
    return () => keepAnchored(dispose);
  });
}
