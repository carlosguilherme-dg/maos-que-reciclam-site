import { institution } from './verified';

/** Ordem e âncoras das seções da página. Fonte única para header, menu, footer e scroll-spy. */
export const sections = [
  { id: 'inicio', label: 'Início' },
  { id: 'quem-somos', label: 'Quem somos' },
  { id: 'o-que-fazemos', label: 'O que fazemos' },
  { id: 'catadores', label: 'Catadores' },
  { id: 'conscientizacao', label: 'Conscientização' },
  { id: 'como-ajudar', label: 'Como ajudar' },
  { id: 'contato', label: 'Contato' },
] as const;

export type SectionId = (typeof sections)[number]['id'];

/**
 * MODO DEMONSTRAÇÃO — configuração única.
 * `true`: o site exibe o conteúdo fictício de `src/data/demo.ts` (perfis, pontos de coleta e
 * indicadores de exemplo) e o selo discreto abaixo. `false`: volta ao conteúdo pendente de
 * `src/data/content.ts`, sem selo. Desligue antes de qualquer publicação.
 * Os dados verificados (`src/data/verified.ts`) aparecem nos dois modos e nunca levam marca de demo.
 */
export const demoMode = true;

/** Texto do selo fixo exibido enquanto `demoMode` estiver ativo (ver DemoBadge). */
export const demoBadgeLabel = 'Protótipo · conteúdo demonstrativo';

export const site = {
  name: institution.publicName,
  description:
    'ONG de catadores e recicladores de Uberlândia (MG): reciclagem, valorização profissional e conscientização.',
  locale: 'pt-BR',
  /** Rótulo e destino do CTA principal ("Quero ajudar"). */
  cta: { label: 'Quero ajudar', href: '#como-ajudar' },
} as const;
