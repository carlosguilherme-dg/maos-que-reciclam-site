/**
 * Motor do scrollytelling (GSAP + ScrollTrigger). Carregado sob demanda por ./index.ts, por isso
 * o GSAP vira um chunk separado que só entra quando as duas cenas realmente serão animadas.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { enableAwarenessScene } from './awareness';
import { enableFlowScene } from './flow';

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

interface InitOptions {
  /** O visitante ainda não interagiu? Só então o destino do #hash é reaplicado. */
  restoreHash: () => boolean;
  /** Chamado quando o layout assentou (devolve o scroll suave ao CSS). */
  onSettled: () => void;
}

export function initScrollytelling(query: string, { restoreHash, onSettled }: InitOptions) {
  if (started) return; // o registro e o matchMedia existem uma única vez
  started = true;
  let firstRun = true;

  // matchMedia cria/destrói a experiência quando a condição muda (resize pelo breakpoint de
  // 860px ou prefers-reduced-motion em runtime). A função devolvida é o cleanup: mata os
  // ScrollTriggers, remove pin-spacers, limpa estilos inline e devolve a versão estática.
  gsap.matchMedia().add(query, () => {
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

    // Carga direta com #hash: o navegador estava rolando (suave) até a âncora quando o layout
    // mudou, e fontes/recursos tardios ainda mudam alturas acima. Reaplica o destino agora e após
    // cada refresh do ScrollTrigger durante uma janela curta de assentamento, a menos que o
    // visitante já tenha começado a rolar.
    if (firstRun) {
      const toHash = () => {
        if (location.hash.length > 1 && restoreHash()) {
          document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' });
        }
      };
      toHash();
      ScrollTrigger.addEventListener('refresh', toHash);
      Promise.all([
        document.fonts?.ready,
        document.readyState === 'complete' ? null : new Promise((done) => addEventListener('load', done, { once: true })),
      ]).then(() => {
        ScrollTrigger.refresh();
        setTimeout(() => {
          ScrollTrigger.removeEventListener('refresh', toHash);
          onSettled();
        }, 1500);
      });
    } else {
      onSettled();
    }
    firstRun = false;

    return () => keepAnchored(() => cleanups.reverse().forEach((cleanup) => cleanup()));
  });
}
