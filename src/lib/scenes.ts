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
  bales: { x: number; opacity: number }[];
  bagOpacity: number;
  endOpacity: number;
}

const FLOW_PIECE_ROT = [0, 0, 0, 45];

export function flowScene(progress: number, { round = true }: SceneOptions = {}): FlowScene {
  const r1 = round ? roundTenth : identity;
  const r2 = round ? roundHundredth : identity;
  const p = clamp01(progress);
  const seg = (a: number, b: number) => ease(clamp01((p - a) / (b - a)));
  const exitFade = (x: number) => 1 - clamp01((x - 82) / 8);

  const pieces: Piece[] = [];
  for (let i = 0; i < 24; i++) {
    const kind = i % 4;
    const row = Math.floor(i / 4);
    const order = (i * 7) % 24;
    const eCome = seg(0.02 + 0.15 * (order / 23), 0.09 + 0.15 * (order / 23));
    const startY = 18 + rand(i, 1) * 64;
    const theta = rand(i, 2) * Math.PI * 2;
    const radius = 10 * Math.sqrt(rand(i, 3));
    const pileX = 50 + Math.cos(theta) * radius;
    const pileY = 50 + Math.sin(theta) * radius;
    const tSort = 0.25 + 0.14 * (order / 23);
    const eSort = seg(tSort, tSort + 0.08);
    const laneX = 29 + kind * 14;
    const laneY = 64 - row * 6;
    const ePack = seg(0.5 + kind * 0.02, 0.6 + kind * 0.02);
    const baleX = laneX + (row % 2 ? 2 : -2);
    const baleY = 61 - Math.floor(row / 2) * 4.4;
    const eExit = seg(0.72 + (3 - kind) * 0.035, 0.84 + (3 - kind) * 0.035);
    const x = lerp(lerp(lerp(-8, pileX, eCome), laneX, eSort), baleX, ePack) + eExit * 62;
    const y = lerp(lerp(lerp(startY, pileY, eCome), laneY, eSort), baleY, ePack);
    const rot = (rand(i, 4) - 0.5) * 90 * (1 - eSort) + FLOW_PIECE_ROT[kind];
    pieces.push({ kind, x: r1(x), y: r1(y), rot: r1(rot), opacity: r2(exitFade(x)) });
  }

  const bales = [0, 1, 2, 3].map((m) => {
    const eExit = seg(0.72 + (3 - m) * 0.035, 0.84 + (3 - m) * 0.035);
    const x = 29 + m * 14 + eExit * 62;
    return { x: r1(x), opacity: r2(seg(0.55, 0.64) * exitFade(x)) };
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

export interface AwarenessScene {
  /** Quanto o fundo está escuro (0 = papel, 1 = verde profundo). Só o "ponto de virada" escurece. */
  dark: number;
  /** Linha do chão e topo dos rótulos de coluna, em % da altura da caixa. */
  groundY: number;
  labelY: number;
  /** Largura-base de uma peça, em % da largura da caixa (multiplicada por um fator por tipo no CSS). */
  pieceWidth: number;
  pieces: Piece[];
  /** Rótulos das colunas de recicláveis (as demais colunas ficam sem rótulo). */
  columns: { x: number; opacity: number; index: number }[];
  /** Linhas de agrupamento do guia de descarte. */
  groups: { left: number; width: number; top: number; highlight: boolean; opacity: number; key: 'dry' | 'organic' | 'waste' }[];
}

/** Quantidade de peças por tipo: 0 papel, 1 plástico, 2 metal, 3 vidro, 4 orgânico, 5 rejeito. */
const AWARENESS_COUNTS = [10, 10, 10, 10, 9, 5];
const AWARENESS_ROT = [0, 0, 0, 45, 0, 0];

/**
 * `compact` (4:3, pilha ao centro): quadros da sequência estática.
 * `wide` (tela cheia, pilha à direita, texto à esquerda): cena animada no desktop.
 */
const AWARENESS_LAYOUTS = {
  compact: { heapX: 50, stepX: 6.4, rowH: 7.2, groundY: 80, colX: [10, 23, 36, 49, 68, 88], colDx: 2.9, itemW: 5.8, dryTop: 8.5, rowStep: 6 },
  wide: { heapX: 67, stepX: 3.5, rowH: 6, groundY: 86, colX: [48, 55.5, 63, 70.5, 80, 89], colDx: 1.75, itemW: 3.1, dryTop: 7, rowStep: 4.6 },
} as const;

export interface AwarenessOptions extends SceneOptions {
  layout?: keyof typeof AWARENESS_LAYOUTS;
}

export function awarenessScene(
  progress: number,
  { layout = 'compact', round = true }: AwarenessOptions = {},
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
  const { heapX, stepX, rowH, groundY, colX, colDx, itemW, dryTop, rowStep } = AWARENESS_LAYOUTS[layout];

  const slots: { r: number; j: number; c: number }[] = [];
  caps.forEach((c, r) => {
    for (let j = 0; j < c; j++) slots.push({ r, j, c });
  });

  const seen = [0, 0, 0, 0, 0, 0];
  const dim = seg(0.74, 0.8);
  const pieces: Piece[] = [];
  for (let k = 0; k < total; k++) {
    const kind = list[perm[k]];
    const slot = slots[k];
    const idx = seen[kind]++;
    const heapPX = heapX + (slot.j - (slot.c - 1) / 2) * stepX + (rand(k, 1) - 0.5) * stepX * 0.5;
    const heapPY = groundY - 2 - slot.r * rowH + (rand(k, 2) - 0.5) * 1.2;
    const t0 = 0.05 + 0.31 * (k / total);
    const fall = clamp01((p - t0) / 0.045);
    const yFall = lerp(-10, heapPY, fall * fall);
    const tSort = 0.53 + 0.14 * rand(k, 5);
    const eSort = seg(tSort, tSort + 0.06);
    const cx = colX[kind] + (idx % 2 ? colDx : -colDx);
    const cy = groundY - 2 - Math.floor(idx / 2) * rowH * 0.95;
    pieces.push({
      kind,
      x: r1(lerp(heapPX, cx, eSort)),
      y: r1(lerp(yFall, cy, eSort)),
      rot: r1(lerp((rand(k, 3) - 0.5) * 80, 0, eSort) + AWARENESS_ROT[kind]),
      opacity: r2((p < t0 ? 0 : 1) * (kind >= 4 ? 1 - dim * 0.55 : 1)),
    });
  }

  const labelOpacity = seg(0.62, 0.7);
  const groupOpacity = seg(0.66, 0.72);
  const rowTop = (row: number) => groundY + 2.5 + row * rowStep;
  const span = (a: number, b: number) => ({ left: r1(a - colDx * 2), width: r1(b - a + colDx * 4) });

  return {
    dark: r2(seg(0.37, 0.42) * (1 - seg(0.49, 0.54))),
    groundY,
    labelY: groundY + 2.5,
    pieceWidth: itemW,
    pieces,
    columns: [0, 1, 2, 3].map((index) => ({ x: colX[index], opacity: r2(labelOpacity), index })),
    groups: [
      { ...span(colX[0], colX[3]), top: groundY + dryTop, highlight: true, opacity: r2(groupOpacity), key: 'dry' },
      { ...span(colX[4], colX[4]), top: rowTop(0), highlight: false, opacity: r2(groupOpacity), key: 'organic' },
      { ...span(colX[5], colX[5]), top: rowTop(1), highlight: false, opacity: r2(groupOpacity), key: 'waste' },
    ],
  };
}
