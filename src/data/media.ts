import type { ImageMetadata } from 'astro';

/**
 * Fotos do site (referências centralizadas). Cada espaço mostra um placeholder até receber imagem.
 *
 * Para trocar um placeholder por foto real, sem mexer na seção:
 *   1. salve o arquivo em `src/assets/images/` (formatos e proporções: docs/media-shot-list.md);
 *   2. importe-o aqui, ex.: `import hero from '../assets/images/hero.jpg';`;
 *   3. preencha `image` e `alt` do espaço correspondente.
 * Nunca referencie um arquivo que ainda não existe. Fotos de pessoas e de pontos de coleta ficam no
 * próprio registro (`image` / `imageAlt` em `people` e `collectionPoints`), não aqui.
 */
export interface MediaSlot {
  /** Rótulo e orientação exibidos enquanto não há imagem. */
  label: string;
  hint: string;
  /** Imagem local importada de `src/assets`. */
  image?: ImageMetadata;
  /** Texto alternativo da imagem real (obrigatório ao preencher `image`). */
  alt?: string;
}

export const media: Record<'hero' | 'about' | 'hands' | 'group' | 'videoCover', MediaSlot> = {
  hero: {
    label: 'FOTO HERO',
    hint: 'catadora ou catador em ação, retrato próximo, olhar para a câmera, luz natural',
  },
  about: {
    label: 'FOTO',
    hint: 'associadas e associados em trabalho coletivo',
  },
  hands: {
    label: 'FOTO',
    hint: 'mãos',
  },
  group: {
    label: 'FOTO DE GRUPO',
    hint: 'associadas e associados reunidos, ao ar livre',
  },
  videoCover: {
    label: 'IMAGEM DE CAPA DO VÍDEO',
    hint: '16:9, quadro do vídeo institucional',
  },
};
