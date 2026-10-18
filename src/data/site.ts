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

export const site = {
  name: 'Mãos que Reciclam',
  description:
    'Associação de catadores e recicladores de Uberlândia (MG): reciclagem, valorização profissional e conscientização.',
  locale: 'pt-BR',
  /** Rótulo e destino do CTA principal ("Quero ajudar"). */
  cta: { label: 'Quero ajudar', href: '#como-ajudar' },
} as const;
