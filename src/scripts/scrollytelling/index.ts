/**
 * Scrollytelling — ponto de entrada (leve, sem GSAP).
 *
 * As duas cenas (O que fazemos e Conscientização) existem primeiro como HTML estático completo.
 * Este arquivo só decide se vale carregar o motor de animação: prefers-reduced-motion:
 * no-preference, em qualquer largura (desktop >= 860px: pin + scrub; mobile < 860px: sem pin,
 * quadros locais em O que fazemos e uma narrativa com palco sticky em Conscientização). Com reduced-motion ou sem JS o GSAP nunca é baixado e o visitante fica com a
 * sequência estática. Se o carregamento ou a inicialização falhar, o estático também continua (a
 * camada animada só aparece depois de inicializar).
 *
 * O ciclo de vida depois do carregamento (resize, mudança de reduced-motion em runtime) fica com
 * gsap.matchMedia() em ./motion.ts; aqui só observamos o caso "ainda não carregado".
 */
const QUERIES = {
  desktop: '(min-width: 860px) and (prefers-reduced-motion: no-preference)',
  // Complemento exato de min-width: 860px (sem a fresta de larguras fracionárias de max-width: 859px).
  mobile: '(width < 860px) and (prefers-reduced-motion: no-preference)',
  // Narrativa mobile de Conscientização: precisa de um palco fixo + área de leitura; em telas muito
  // baixas (celular deitado) vale a versão estática, que rola normalmente.
  story: '(width < 860px) and (min-height: 521px) and (prefers-reduced-motion: no-preference)',
};

const mql = window.matchMedia('(prefers-reduced-motion: no-preference)');
let requested = false;

// Se o visitante já rolou/interagiu antes do GSAP carregar, não mexemos na posição dele.
let interacted = false;
for (const type of ['wheel', 'touchstart', 'keydown', 'mousedown'] as const) {
  window.addEventListener(type, () => (interacted = true), { once: true, passive: true });
}

// Carga direta com #hash: o navegador faz o próprio scroll suave até a âncora enquanto o layout
// ainda muda (no desktop, a animação liga e as fontes assentam) e o ScrollTrigger mede a página
// (o refresh salva e restaura a posição, o que interromperia um scroll suave em curso, também no
// mobile). Durante essa janela o scroll suave fica desligado para o destino ser exato; `release`
// o devolve ao CSS.
const html = document.documentElement;
const release = () => html.style.removeProperty('scroll-behavior');
if (mql.matches && location.hash.length > 1) {
  html.style.scrollBehavior = 'auto';
  setTimeout(release, 4000); // rede de segurança, se o carregamento falhar
}

function load() {
  if (requested || !mql.matches) return;
  requested = true;
  import('./motion')
    .then(({ initScrollytelling }) =>
      initScrollytelling(QUERIES, { restoreHash: () => !interacted, onSettled: release }),
    )
    .catch((error) => {
      requested = false; // permite nova tentativa se a condição mudar
      release();
      console.warn('[scrollytelling] animação indisponível; mantendo a versão estática.', error);
    });
}

load();
mql.addEventListener('change', load);
