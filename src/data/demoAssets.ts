import type { MediaSlot } from './media';
import type { Person, CollectionPoint } from './content';
import heroDemo from '../assets/demo/hero-demo.png';
import trabalhoDemo from '../assets/demo/trabalho-demo.png';
import maosDemo from '../assets/demo/maos-demo.png';
import equipeDemo from '../assets/demo/equipe-demo.png';
import pontoColetaDemo from '../assets/demo/ponto-coleta-demo.png';
import mariaDemo from '../assets/demo/catador-maria-demo.png';
import joseDemo from '../assets/demo/catador-jose-demo.png';
import luciaDemo from '../assets/demo/catador-lucia-demo.png';
import antonioDemo from '../assets/demo/catador-antonio-demo.png';
import rosangelaDemo from '../assets/demo/catador-rosangela-demo.png';

/**
 * IMAGENS DEMONSTRATIVAS — geradas por IA, FICTÍCIAS (ver src/assets/demo/README.md).
 * Não mostram pessoas, local ou atividades reais da associação.
 *
 * Este módulo concentra os imports dos PNGs demo. `media.ts` só os expõe com `demoMode` ligado.
 * Para publicar: troque cada referência pela foto real autorizada (em `media.ts` ou nos registros
 * de `content.ts`), desligue `demoMode` e apague `src/assets/demo/` junto com este arquivo (o build
 * publica qualquer arquivo importado, mesmo sem uso).
 */

type DemoPhoto = Pick<MediaSlot, 'image' | 'alt' | 'position' | 'positionWide'>;

/**
 * Fotos demo por espaço (chaves de `media` em `media.ts`). Sem `videoCover`: não há capa de vídeo
 * demo (o bloco de vídeo segue como placeholder até existir uma capa própria).
 *
 * `about` recebe a equipe e `group` (faixa do Contato) recebe a cena de triagem: no desktop o cartão
 * de contato sobrepõe a base da faixa, e as duas pessoas da frente da foto de equipe ficariam
 * escondidas. Uma foto real de grupo para o Contato deve deixar a base do quadro livre.
 */
export const photos: Record<'hero' | 'about' | 'hands' | 'group', DemoPhoto> = {
  hero: {
    image: heroDemo,
    alt: 'Imagem demonstrativa de uma trabalhadora realizando triagem de recicláveis.',
    // Rosto à esquerda: no desktop a coluna é quase quadrada e recorta as laterais.
    position: '30% 30%',
    positionWide: '24% 50%',
  },
  about: {
    image: equipeDemo,
    alt: 'Imagem demonstrativa de uma equipe de trabalhadores da reciclagem.',
    // O espaço é 4:5: mostra os três primeiros da esquerda, com rosto e mãos no material.
    position: '3% 50%',
  },
  hands: {
    image: maosDemo,
    alt: 'Imagem demonstrativa de mãos com luvas separando materiais recicláveis.',
    // Recorte circular: centraliza a mão que segura a garrafa.
    position: '38% 45%',
  },
  group: {
    image: trabalhoDemo,
    alt: 'Imagem demonstrativa de trabalho em triagem de materiais recicláveis.',
    // No desktop o cartão de contato cobre a base à esquerda: a trabalhadora (à direita) e o topo
    // do quadro ficam livres. No mobile a faixa é vertical e recorta as laterais.
    position: '72% 50%',
    positionWide: '50% 15%',
  },
};

/**
 * Retratos dos perfis fictícios (consumidos por `demo.ts`). A relação nome ↔ imagem é puramente
 * demonstrativa. Mesmo formato dos campos de `Person`; o recorte padrão (rosto no terço superior)
 * está em `Catadores.astro`.
 */
const portraitAlt = (name: string) => `Retrato demonstrativo usado no perfil fictício de ${name}.`;

export const portraits = {
  maria: { image: mariaDemo, imageAlt: portraitAlt('Maria') },
  jose: { image: joseDemo, imageAlt: portraitAlt('José') },
  lucia: { image: luciaDemo, imageAlt: portraitAlt('Lúcia') },
  antonio: { image: antonioDemo, imageAlt: portraitAlt('Antônio') },
  rosangela: { image: rosangelaDemo, imageAlt: portraitAlt('Rosângela') },
} satisfies Record<string, Pick<Person, 'image' | 'imageAlt'>>;

/** Foto do ponto de coleta demonstrativo (usada em um só ponto; ver `demo.ts`). */
export const collectionPointPhoto: Pick<CollectionPoint, 'image' | 'imageAlt' | 'imagePosition'> = {
  image: pontoColetaDemo,
  imageAlt: 'Imagem demonstrativa de um ponto de entrega de recicláveis.',
  // O espaço é uma faixa baixa: mantém os rostos (parte de cima do quadro).
  imagePosition: '50% 22%',
};
