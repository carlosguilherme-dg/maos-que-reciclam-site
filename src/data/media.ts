import type { ImageMetadata } from 'astro';
import { demoMode } from './site';
import * as demoModule from './demoAssets';

/**
 * Fotos do site (referências centralizadas). Cada espaço mostra um placeholder até receber imagem.
 *
 * Para trocar um placeholder por foto real, sem mexer na seção:
 *   1. salve o arquivo em `src/assets/images/` (formatos e proporções: docs/media-shot-list.md);
 *   2. importe-o aqui, ex.: `import hero from '../assets/images/hero.jpg';`;
 *   3. preencha `image` e `alt` (e, se o recorte pedir, `position`) do espaço correspondente em
 *      `placeholders` abaixo (a foto real prevalece sobre a demo).
 * Nunca referencie um arquivo que ainda não existe. Fotos de pessoas e de pontos de coleta ficam no
 * próprio registro (`image` / `imageAlt` em `people` e `collectionPoints`), não aqui.
 *
 * IMAGENS DEMONSTRATIVAS: com `demoMode` ligado (src/data/site.ts), os espaços recebem as imagens
 * FICTÍCIAS de `demoAssets.ts` (geradas por IA, de `src/assets/demo/`); com ele desligado voltam ao
 * placeholder.
 */
export interface MediaSlot {
  /** Rótulo e orientação exibidos enquanto não há imagem. */
  label: string;
  hint: string;
  /** Imagem local importada de `src/assets`. */
  image?: ImageMetadata;
  /** Texto alternativo da imagem real (obrigatório ao preencher `image`). */
  alt?: string;
  /** `object-position` do recorte (padrão: centro). Ex.: `'25% 40%'` mantém o rosto à esquerda. */
  position?: string;
  /** Recorte a partir de 860px, quando o contêiner muda de proporção (padrão: igual a `position`). */
  positionWide?: string;
}

type SlotKey = 'hero' | 'about' | 'hands' | 'group' | 'videoCover';

/**
 * Único ponto que liga as imagens demonstrativas ao site: só existem aqui com `demoMode` ligado
 * (`demo.ts` também lê daqui: retratos e ponto de coleta). Atenção: o build do Astro copia para
 * `dist/` todo arquivo importado, mesmo sem uso. Com `demoMode` desligado as fotos demo não
 * aparecem, mas os PNGs de `src/assets/demo/` ainda seriam publicados: antes de publicar, apague
 * `src/assets/demo/` e `demoAssets.ts` (e as referências a `demoAssets` aqui e em `demo.ts`).
 */
export const demoAssets = demoMode ? demoModule : undefined;

const placeholders: Record<SlotKey, MediaSlot> = {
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

/** Foto real (se houver) > foto demo (só com `demoMode`) > placeholder. */
const slot = (key: SlotKey): MediaSlot => {
  const base = placeholders[key];
  if (base.image || key === 'videoCover') return base;
  return { ...base, ...demoAssets?.photos[key] };
};

export const media: Record<SlotKey, MediaSlot> = {
  hero: slot('hero'),
  about: slot('about'),
  hands: slot('hands'),
  group: slot('group'),
  videoCover: slot('videoCover'),
};
