/**
 * Geometria das duas cenas ilustrativas (O que fazemos e Conscientização).
 *
 * Funções puras e determinísticas: dado um progresso 0–1, devolvem posições/opacidades em % de uma
 * caixa. São a ÚNICA fonte de geometria das cenas, usada de duas formas:
 *  - no build, para gerar os quadros estáticos (fallback de mobile, reduced-motion e sem JS);
 *  - no navegador, a cada atualização do ScrollTrigger (src/scripts/scrollytelling), com
 *    `round: false` para movimento contínuo.
 * Com as opções padrão a saída é idêntica à dos quadros estáticos.
 *
 * As "peças" são formas genéricas: NÃO representam materiais aceitos nem processos reais da ONG.
 * Portado do protótipo aprovado (Fluxo.dc.html / Consciencia.dc.html).
 */

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Pseudoaleatório determinístico: o mesmo build gera sempre o mesmo desenho. */
const rand = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const roundTenth = (n: number) => Math.round(n * 10) / 10;
const roundHundredth = (n: number) => Math.round(n * 100) / 100;
const identity = (n: number) => n;

export interface SceneOptions {
  /**
   * Arredonda posições a 0,1% e opacidades a 0,01 (padrão). O arredondamento só enxuga o HTML
   * estático; em movimento contínuo ele causaria degraus visíveis, então a animação usa `false`.
   */
  round?: boolean;
}

export interface Piece {
  /** Índice do tipo genérico de peça (define cor/forma no CSS). */
  kind: number;
  x: number;
  y: number;
  rot: number;
  opacity: number;
}

/* ---------------------------------------------------------------- O que fazemos */

export interface FlowScene {
  /** Anel de progresso, em graus. */
  deg: number;
  /** O ponto dourado que percorre o anel só aparece enquanto o ciclo está em curso. */
  travelerVisible: boolean;
  nodes: { num: string; x: number; y: number; state: 'idle' | 'active' | 'done' }[];
  pieces: Piece[];
  /** Lotes (recipientes abertos em cima). `x`/`y` = centro; `w`/`h` = tamanho; tudo em % da caixa. */
  bales: { x: number; y: number; w: number; h: number; opacity: number }[];
  bagOpacity: number;
  endOpacity: number;
}

const FLOW_PIECE_ROT = [0, 0, 0, 45];

/**
 * Geometria dos lotes e das posições das peças DENTRO e ACIMA deles (% da caixa, que é quadrada).
 * Cada tipo tem uma coluna de lote; as peças já separadas esperam em duas colunas (`dx` de cada lado
 * do eixo do lote) logo acima da boca do lote e DESCEM na vertical, mesmo x, até as posições finais.
 * A folga cobre a maior peça (metal: 4,6% de largura; vidro girado 45°: ~2,1% do centro à ponta; ver
 * `--w`/`--ar` das peças em FlowScene.astro). Ao mudar o tamanho das peças, confira `FLOW_BALE`.
 */
export const FLOW_BALE = {
  w: 11.5,
  h: 20,
  /** Centro vertical do lote: a boca fica em y - h/2 e o fundo em y + h/2. */
  y: 60,
  /** Distância horizontal do eixo do lote até cada coluna de peças. */
  dx: 2.7,
  /** Passo vertical entre níveis de peças (3 níveis, 2 colunas = 6 peças por tipo). */
  step: 5.2,
  /** Folga entre o fundo do lote e a borda inferior das peças de baixo. */
  floorPad: 2.7,
  /** Meia altura da maior peça (vidro girado): apoia o nível mais baixo no fundo. */
  halfPiece: 2.1,
};

export function flowScene(progress: number, { round = true }: SceneOptions = {}): FlowScene {
  const r1 = round ? roundTenth : identity;
  const r2 = round ? roundHundredth : identity;
  const p = clamp01(progress);
  const seg = (a: number, b: number) => ease(clamp01((p - a) / (b - a)));
  const exitFade = (x: number) => 1 - clamp01((x - 82) / 8);
  const bale = FLOW_BALE;
  const baleBottomY = bale.y + bale.h / 2 - bale.floorPad - bale.halfPiece;
  /** Saída (lote e conteúdo juntos): mesma curva por tipo, para o conteúdo nunca se separar do lote. */
  const exitOf = (kind: number) => seg(0.72 + (3 - kind) * 0.035, 0.84 + (3 - kind) * 0.035);

  const pieces: Piece[] = [];
  for (let i = 0; i < 24; i++) {
    const kind = i % 4;
    const row = Math.floor(i / 4);
    const col = row % 2;
    const level = Math.floor(row / 2);
    const order = (i * 7) % 24;
    const eCome = seg(0.02 + 0.15 * (order / 23), 0.09 + 0.15 * (order / 23));
    const startY = 18 + rand(i, 1) * 64;
    const theta = rand(i, 2) * Math.PI * 2;
    const radius = 10 * Math.sqrt(rand(i, 3));
    const pileX = 50 + Math.cos(theta) * radius;
    const pileY = 50 + Math.sin(theta) * radius;
    const tSort = 0.25 + 0.14 * (order / 23);
    const eSort = seg(tSort, tSort + 0.08);
    const axisX = 29 + kind * 14;
    const slotX = axisX + (col ? bale.dx : -bale.dx);
    // Espera (já separada): acima da boca do lote. Final: dentro dele, empilhada a partir do fundo.
    const laneY = bale.y - bale.h / 2 - 8 - level * bale.step;
    const slotY = baleBottomY - level * bale.step;
    // Os níveis de baixo descem primeiro; o lote já está visível (aparece antes de começar a descer).
    const ePack = seg(0.5 + kind * 0.02 + level * 0.015, 0.6 + kind * 0.02 + level * 0.015);
    const exit = exitOf(kind);
    // A coluna de espera e a final têm o mesmo x: o empacotamento é uma descida vertical pura.
    const x = lerp(lerp(-8, pileX, eCome), slotX, eSort) + exit * 62;
    const y = lerp(lerp(lerp(startY, pileY, eCome), laneY, eSort), slotY, ePack);
    const rot = (rand(i, 4) - 0.5) * 90 * (1 - eSort) + FLOW_PIECE_ROT[kind];
    pieces.push({
      kind,
      x: r1(x),
      y: r1(y),
      rot: r1(rot),
      // O fade de saída segue o EIXO do lote (não a peça): conteúdo e recipiente somem juntos.
      opacity: r2(exitFade(axisX + exit * 62)),
    });
  }

  const bales = [0, 1, 2, 3].map((m) => {
    const x = 29 + m * 14 + exitOf(m) * 62;
    return { x: r1(x), y: bale.y, w: bale.w, h: bale.h, opacity: r2(seg(0.44, 0.52) * exitFade(x)) };
  });

  const step = p < 0.25 ? 0 : p < 0.5 ? 1 : p < 0.72 ? 2 : 3;
  const nodes = [0, 1, 2, 3].map((k) => {
    const a = ((-90 + k * 90) * Math.PI) / 180;
    const done = k < step || p >= 0.98;
    const active = k === step && p < 0.98;
    return {
      num: `0${k + 1}`,
      x: r1(50 + 44 * Math.cos(a)),
      y: r1(50 + 44 * Math.sin(a)),
      state: active ? ('active' as const) : done ? ('done' as const) : ('idle' as const),
    };
  });

  return {
    deg: r1(p * 360),
    travelerVisible: p > 0.002 && p < 0.998,
    nodes,
    pieces,
    bales,
    bagOpacity: r2(seg(0, 0.06) * (1 - seg(0.27, 0.36))),
    endOpacity: r2(seg(0.88, 0.96)),
  };
}

/* ---------------------------------------------------------------- Conscientização */

/**
 * Pontos de parada da cena de Conscientização (progresso 0–1). A cena é construída para ter
 * "estados de repouso": cada lote de resíduos termina de cair ANTES do ponto de parada seguinte, então
 * quem controla o tempo (palco desktop, narrativa mobile, quadros estáticos) pode segurar o progresso
 * num desses pontos, enquanto o texto é lido, sem deixar peça congelada no ar.
 */
export const AWARENESS_STOPS = {
  /** Cena vazia (antes da primeira peça). */
  empty: 0.04,
  /** Fim do 1º, 2º e 3º lotes de resíduos (a pilha completa é `heap3`). */
  heap1: 0.17,
  heap2: 0.33,
  heap3: 0.49,
  /** Ponto escuro de "Fora é apenas outro lugar." (pilha parada, fundo verde). */
  dark: 0.6,
  /** Começa a separação (fundo já claro). */
  sort: 0.69,
  /** Separação concluída e organizados já esmaecidos: estado final da cena. */
  done: 1,
} as const;

/** Quando cada lote de peças começa a cair (início e fim dos inícios) e quanto dura uma queda. */
const AWARENESS_BATCHES = [
  [0.04, 0.12],
  [0.2, 0.28],
  [0.36, 0.44],
] as const;
const AWARENESS_FALL = 0.04;

export interface AwarenessScene {
  /** Quanto o fundo está escuro (0 = papel, 1 = verde profundo). Só o "ponto de virada" escurece. */
  dark: number;
  /** Linha do chão (a base comum de TODAS as pilhas), em % da altura da caixa. */
  groundY: number;
  /** Topo dos rótulos de coluna (recicláveis), em % da altura da caixa. */
  labelY: number;
  /** Largura-base de uma peça, em % da largura da caixa (multiplicada por `k` do tipo, ver abaixo). */
  pieceWidth: number;
  pieces: Piece[];
  /** Rótulos das colunas de recicláveis (as demais colunas ficam sem rótulo). */
  columns: { x: number; opacity: number; index: number }[];
  /** Linhas de agrupamento do guia de descarte. TODAS têm o mesmo `top` (mesma linha de base). */
  groups: { left: number; width: number; top: number; highlight: boolean; opacity: number; key: 'dry' | 'organic' | 'waste' }[];
}

/** Quantidade de peças por tipo: 0 papel, 1 plástico, 2 metal, 3 vidro, 4 orgânico, 5 rejeito. */
const AWARENESS_COUNTS = [10, 10, 10, 10, 9, 5];
const AWARENESS_ROT = [0, 0, 0, 45, 0, 0];

/**
 * Forma de cada tipo: `k` multiplica a largura-base e `ar` é largura/altura. É a ÚNICA fonte do
 * tamanho das peças (AwarenessScene.astro as aplica como `--k`/`--ar`), usada aqui para empilhar
 * pela base e calcular o passo das linhas. O vidro (girado 45°) ocupa ~1,41× o lado na diagonal.
 */
export const AWARENESS_SHAPES = [
  { k: 1, ar: 1 },
  { k: 1, ar: 1 },
  { k: 1.25, ar: 16 / 9 },
  { k: 0.8, ar: 1 },
  { k: 1, ar: 1 },
  { k: 1, ar: 4 / 3 },
] as const;

/**
 * `compact` (4:3, pilha ao centro): quadros estáticos e narrativa mobile.
 * `wide` (tela cheia, pilha à direita, texto à esquerda): cena animada no desktop. A proporção real
 * (altura/largura) do palco entra por `aspect`, porque as peças medem % da LARGURA e as posições
 * verticais são % da ALTURA.
 */
const AWARENESS_LAYOUTS = {
  compact: { heapX: 50, stepX: 6.4, rowH: 7.2, groundY: 78, colX: [10, 23, 36, 49, 68, 88], colDx: 2.9, itemW: 5.8, aspect: 0.75 },
  wide: { heapX: 67, stepX: 3.5, rowH: 6, groundY: 84, colX: [48, 55.5, 63, 70.5, 81, 90], colDx: 1.75, itemW: 3.1, aspect: 0.58 },
} as const;

export interface AwarenessOptions extends SceneOptions {
  layout?: keyof typeof AWARENESS_LAYOUTS;
  /** Altura/largura da caixa (padrão: a do layout). Só o `wide` varia com a tela. */
  aspect?: number;
}

export function awarenessScene(
  progress: number,
  { layout = 'compact', round = true, aspect: aspectOverride }: AwarenessOptions = {},
): AwarenessScene {
  const r1 = round ? roundTenth : identity;
  const r2 = round ? roundHundredth : identity;
  const p = clamp01(progress);
  const seg = (a: number, b: number) => ease(clamp01((p - a) / (b - a)));

  const list: number[] = [];
  AWARENESS_COUNTS.forEach((c, kind) => {
    for (let j = 0; j < c; j++) list.push(kind);
  });
  const total = list.length;
  const perm = list.map((_, i) => i).sort((a, b) => rand(a, 9) - rand(b, 9));
  const caps = [12, 10, 9, 8, 6, 5, 3, 1];
  const { heapX, stepX, rowH, groundY, colX, colDx, itemW, aspect: layoutAspect } = AWARENESS_LAYOUTS[layout];
  const aspect = aspectOverride && aspectOverride > 0.2 ? aspectOverride : layoutAspect;

  // Altura de cada tipo em % da altura da caixa; as pilhas ordenadas usam um passo único (o da maior
  // peça + folga), então as fileiras se alinham entre colunas e todas apoiam a base no chão.
  const heightOf = (kind: number) => (itemW * AWARENESS_SHAPES[kind].k) / AWARENESS_SHAPES[kind].ar / aspect;
  const pitch = Math.max(...AWARENESS_SHAPES.map((_, kind) => heightOf(kind))) * 1.1;
  /** O vidro girado 45° projeta ~0,21 × a altura abaixo da base: sobe esse tanto para não furar o chão. */
  const tiltLift = (kind: number) => (AWARENESS_ROT[kind] === 45 ? heightOf(kind) * 0.21 : 0);

  const slots: { r: number; j: number; c: number }[] = [];
  caps.forEach((c, r) => {
    for (let j = 0; j < c; j++) slots.push({ r, j, c });
  });

  const seen = [0, 0, 0, 0, 0, 0];
  const dim = seg(0.9, 0.95);
  const batchSize = Math.ceil(total / AWARENESS_BATCHES.length);
  const pieces: Piece[] = [];
  for (let k = 0; k < total; k++) {
    const kind = list[perm[k]];
    const slot = slots[k];
    const idx = seen[kind]++;
    const heapPX = heapX + (slot.j - (slot.c - 1) / 2) * stepX + (rand(k, 1) - 0.5) * stepX * 0.5;
    const heapPY = groundY - 2 - slot.r * rowH + (rand(k, 2) - 0.5) * 1.2;
    const batch = Math.floor(k / batchSize);
    const [from, to] = AWARENESS_BATCHES[batch];
    const inBatch = (k - batch * batchSize) / (batchSize - 1);
    const t0 = from + (to - from) * Math.min(1, inBatch);
    const fall = clamp01((p - t0) / AWARENESS_FALL);
    const yFall = lerp(-10, heapPY, fall * fall);
    const tSort = 0.7 + 0.14 * rand(k, 5);
    const eSort = seg(tSort, tSort + 0.06);
    const cx = colX[kind] + (idx % 2 ? colDx : -colDx);
    // `y` é o CENTRO da peça: centro = chão - folga - metade da altura - fileiras acima.
    const cy = groundY - 0.6 - heightOf(kind) / 2 - tiltLift(kind) - Math.floor(idx / 2) * pitch;
    pieces.push({
      kind,
      x: r1(lerp(heapPX, cx, eSort)),
      y: r1(lerp(yFall, cy, eSort)),
      rot: r1(lerp((rand(k, 3) - 0.5) * 80, 0, eSort) + AWARENESS_ROT[kind]),
      opacity: r2((p < t0 ? 0 : 1) * (kind >= 4 ? 1 - dim * 0.55 : 1)),
    });
  }

  const labelOpacity = seg(0.76, 0.84);
  const groupOpacity = seg(0.8, 0.88);
  // Duas linhas sob o chão, iguais para todos: rótulos de coluna e, abaixo, indicadores de grupo.
  const labelY = groundY + 2;
  const groupTop = groundY + 7;
  const span = (a: number, b: number) => ({ left: r1(a - colDx * 2), width: r1(b - a + colDx * 4) });

  return {
    dark: r2(seg(0.52, 0.57) * (1 - seg(0.64, 0.69))),
    groundY,
    labelY,
    pieceWidth: itemW,
    pieces,
    columns: [0, 1, 2, 3].map((index) => ({ x: colX[index], opacity: r2(labelOpacity), index })),
    groups: [
      { ...span(colX[0], colX[3]), top: groupTop, highlight: true, opacity: r2(groupOpacity), key: 'dry' },
      { ...span(colX[4], colX[4]), top: groupTop, highlight: false, opacity: r2(groupOpacity), key: 'organic' },
      { ...span(colX[5], colX[5]), top: groupTop, highlight: false, opacity: r2(groupOpacity), key: 'waste' },
    ],
  };
}
