import { gsap } from 'gsap';

export interface SceneController {
  /** Mede o palco em px. Chamado no início e a cada refresh do ScrollTrigger (nunca por frame). */
  measure(): void;
  /** Aplica o quadro do progresso 0–1 (só transform/opacity/classes). */
  render(progress: number): void;
  /** Remove estilos inline e classes aplicados pela animação. */
  reset(): void;
}

interface PinOptions {
  section: HTMLElement;
  /** Elemento fixado (o palco `.motion`), filho direto da seção. */
  pin: HTMLElement;
  /** Distância de scroll do pin, em alturas do palco. */
  scrollScreens: number;
  controller: SceneController;
}

/**
 * Fixa o palco e liga o progresso do scroll à cena. O ScrollTrigger só alimenta um proxy de
 * progresso (scrub suaviza levemente); quem desenha é `controller.render`, que usa as funções
 * puras de src/lib/scenes.ts. Devolve o cleanup, que desfaz tudo (trigger, pin-spacer, estilos).
 */
export function pinScene({ section, pin, scrollScreens, controller }: PinOptions): () => void {
  const header = document.querySelector<HTMLElement>('.site-header');
  const headerHeight = () => header?.offsetHeight ?? 0;
  const state = { progress: 0 };
  let tween: gsap.core.Tween | undefined;

  const dispose = () => {
    tween?.scrollTrigger?.kill(true); // revert: remove o pin-spacer
    tween?.kill();
    tween = undefined;
    controller.reset();
    delete section.dataset.motion;
  };

  // Marca a seção ANTES de medir (o palco precisa estar visível). Se algo falhar daqui em
  // diante, `dispose` desfaz e a versão estática volta, no mesmo tick (sem pintura intermediária).
  section.dataset.motion = 'on';
  try {
    controller.measure();
    controller.render(0);
    tween = gsap.to(state, {
      progress: 1,
      ease: 'none',
      onUpdate: () => controller.render(state.progress),
      scrollTrigger: {
        trigger: pin,
        pin: true,
        // O header é fixo: o palco começa logo abaixo dele (igual ao destino das âncoras).
        start: () => `top top+=${headerHeight()}`,
        end: () => `+=${Math.round(pin.offsetHeight * scrollScreens)}`,
        scrub: 0.4,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onRefresh: () => {
          controller.measure();
          controller.render(state.progress);
        },
      },
    });
  } catch (error) {
    dispose();
    throw error;
  }
  return dispose;
}
